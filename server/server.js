
import express from "express";
import cors from "cors";
import dotenv from "dotenv";
import multer from "multer";
import path from "path";
import fs from "fs";

import {
  register,
  login,
  refresh,
  logout,
  authenticateToken,
} from "./auth.js";

dotenv.config();

const app = express();
const PORT = 5000;

app.use(cors());
app.use(express.json());

// ========================================
// SERVER-SENT EVENTS (LIVE ORDER UPDATES)
// ========================================

const sseClients = new Set();

function broadcastOrderUpdate(event, data) {
  const message = `event: ${event}\ndata: ${JSON.stringify(data)}\n\n`;

  for (const client of sseClients) {
    if (!client.response.writableEnded &&
        !client.response.destroyed) {
      try {
        client.response.write(message);
      } catch (error) {
        console.error("SSE broadcast error:", error.message);
        sseClients.delete(client);
      }
    } else {
      sseClients.delete(client);
    }
  }
}

// ========================================
// AUTHENTICATION ROUTES
// ========================================

app.post("/api/auth/register", register);
app.post("/api/auth/login", login);
app.post("/api/auth/refresh", refresh);
app.post("/api/auth/logout", logout);

// Protected profile
app.get("/api/auth/profile", authenticateToken, (req, res) => {
  res.json({
    message: "Authenticated successfully",
    user: req.user,
  });
});

// ========================================
// HEALTH CHECK
// ========================================

app.get("/health", (req, res) => {
  res.json({
    status: "OK",
    message: "Server is running",
  });
});

// ========================================
// AUTHENTICATED SSE CONNECTION
// ========================================

app.get("/api/events", authenticateToken, (req, res) => {
  res.setHeader("Content-Type", "text/event-stream");
  res.setHeader("Cache-Control", "no-cache, no-transform");
  res.setHeader("Connection", "keep-alive");
  res.flushHeaders();

  const client = {
    response: res,
    userId: req.user.id,
  };

  sseClients.add(client);

  res.write(
    `event: connected\ndata: ${JSON.stringify({
      message: "Connected to live updates",
    })}\n\n`
  );

  const heartbeat = setInterval(() => {
    if (!res.writableEnded && !res.destroyed) {
      res.write(": heartbeat\n\n");
    }
  }, 20000);

  req.on("close", () => {
    clearInterval(heartbeat);
    sseClients.delete(client);
  });
});

// ========================================
// FILE UPLOAD CONFIGURATION
// ========================================

const uploadDirectory = path.join(process.cwd(), "uploads");

if (!fs.existsSync(uploadDirectory)) {
  fs.mkdirSync(uploadDirectory, { recursive: true });
}

const storage = multer.diskStorage({
  destination: (req, file, callback) => {
    callback(null, uploadDirectory);
  },

  filename: (req, file, callback) => {
    const safeName = `${Date.now()}-${path
      .basename(file.originalname)
      .replace(/[^a-zA-Z0-9._-]/g, "_")}`;

    callback(null, safeName);
  },
});

const allowedTypes = [
  "image/jpeg",
  "image/png",
  "application/pdf",
];

const upload = multer({
  storage,
  limits: {
    fileSize: 5 * 1024 * 1024,
  },
  fileFilter: (req, file, callback) => {
    if (allowedTypes.includes(file.mimetype)) {
      callback(null, true);
    } else {
      callback(
        new Error("Only JPG, PNG and PDF files are allowed.")
      );
    }
  },
});

// ========================================
// PROTECTED FILE UPLOAD
// ========================================

app.post(
  "/api/upload",
  authenticateToken,
  upload.single("file"),
  (req, res) => {
    if (!req.file) {
      return res.status(400).json({
        message: "Please select a file.",
      });
    }

    res.status(201).json({
      message: "File uploaded successfully.",
      filename: req.file.filename,
      originalName: req.file.originalname,
      size: req.file.size,
      mimetype: req.file.mimetype,
    });
  }
);

// Upload error handler
app.use((err, req, res, next) => {
  if (err instanceof multer.MulterError) {
    const status =
      err.code === "LIMIT_FILE_SIZE" ? 413 : 400;

    return res.status(status).json({
      message:
        err.code === "LIMIT_FILE_SIZE"
          ? "File size must be less than 5 MB."
          : err.message,
    });
  }

  if (err) {
    return res.status(400).json({
      message: err.message || "Upload failed.",
    });
  }

  next();
});

// ========================================
// ORDERS DATA
// ========================================

let orders = [
  { id: 1, name: "Order 1001", status: "Active" },
  { id: 2, name: "Order 1002", status: "Completed" },
  { id: 3, name: "Order 1003", status: "Active" },
  { id: 4, name: "Order 1004", status: "Active" },
  { id: 5, name: "Delayed Order 1005", status: "Active" },
  { id: 6, name: "Order 1006", status: "Completed" },
  { id: 7, name: "Delayed Order 1007", status: "Active" },
  { id: 8, name: "Order 1008", status: "Completed" },
];

const idempotencyStore = new Map();

// Protect all order endpoints
app.use("/api/orders", authenticateToken);

// ========================================
// GET ORDERS WITH SEARCH AND PAGINATION
// ========================================

app.get("/api/orders", (req, res) => {
  const { q = "", page = 1, limit = 10 } = req.query;

  const filteredOrders = orders.filter((order) =>
    order.name
      .toLowerCase()
      .includes(String(q).toLowerCase())
  );

  const currentPage = Math.max(1, Number(page) || 1);
  const pageLimit = Math.max(1, Number(limit) || 10);
  const start = (currentPage - 1) * pageLimit;

  res.json({
    items: filteredOrders.slice(start, start + pageLimit),
    total: filteredOrders.length,
    page: currentPage,
    limit: pageLimit,
  });
});

// ========================================
// GET ONE ORDER
// ========================================

app.get("/api/orders/:id", (req, res) => {
  const order = orders.find(
    (item) => item.id === Number(req.params.id)
  );

  if (!order) {
    return res.status(404).json({
      message: "Order not found",
    });
  }

  res.json(order);
});

// ========================================
// CREATE ORDER WITH IDEMPOTENCY
// ========================================

app.post("/api/orders", (req, res) => {
  const idempotencyKey = req.get("Idempotency-Key");

  if (!idempotencyKey) {
    return res.status(400).json({
      message: "Idempotency-Key header is required",
    });
  }

  if (idempotencyStore.has(idempotencyKey)) {
    return res.status(200).json(
      idempotencyStore.get(idempotencyKey)
    );
  }

  const { name, status = "Active" } = req.body;

  if (!name || typeof name !== "string" || !name.trim()) {
    return res.status(400).json({
      message: "Order name is required",
    });
  }

  const newOrder = {
    id: Date.now(),
    name: name.trim(),
    status,
  };

  orders.push(newOrder);
  idempotencyStore.set(idempotencyKey, newOrder);

  broadcastOrderUpdate("order-created", newOrder);

  res.status(201).json(newOrder);
});

// ========================================
// UPDATE ORDER
// ========================================

app.put("/api/orders/:id", (req, res) => {
  const index = orders.findIndex(
    (item) => item.id === Number(req.params.id)
  );

  if (index === -1) {
    return res.status(404).json({
      message: "Order not found",
    });
  }

  orders[index] = {
    ...orders[index],
    ...req.body,
  };

  broadcastOrderUpdate("order-updated", orders[index]);

  res.json(orders[index]);
});

// ========================================
// DELETE ORDER
// ========================================

app.delete("/api/orders/:id", (req, res) => {
  const originalLength = orders.length;

  const deletedOrder = orders.find(
    (item) => item.id === Number(req.params.id)
  );

  orders = orders.filter(
    (item) => item.id !== Number(req.params.id)
  );

  if (orders.length === originalLength) {
    return res.status(404).json({
      message: "Order not found",
    });
  }

  broadcastOrderUpdate("order-deleted", deletedOrder);

  res.json({
    message: "Order deleted successfully",
  });
});

// ========================================
// START SERVER
// ========================================

app.listen(PORT, () => {
  console.log(`Backend running at http://localhost:${PORT}`);
});
