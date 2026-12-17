
import express from "express";
import cors from "cors";

const app = express();
const PORT = 5000;

app.use(cors());
app.use(express.json());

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

app.get("/health", (req, res) => {
  res.json({ status: "OK", message: "Server is running" });
});

app.get("/api/orders", (req, res) => {
  const { q = "", page = 1, limit = 10 } = req.query;

  const filteredOrders = orders.filter((order) =>
    order.name.toLowerCase().includes(q.toLowerCase())
  );

  const start = (Number(page) - 1) * Number(limit);
  const results = filteredOrders.slice(
    start,
    start + Number(limit)
  );

  res.json({
    items: results,
    total: filteredOrders.length,
    page: Number(page),
    limit: Number(limit),
  });
});

app.get("/api/orders/:id", (req, res) => {
  const order = orders.find(
    (item) => item.id === Number(req.params.id)
  );

  if (!order) {
    return res.status(404).json({ message: "Order not found" });
  }

  res.json(order);
});

app.post("/api/orders", (req, res) => {
  const { name, status = "Active" } = req.body;

  if (!name || !name.trim()) {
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
  res.status(201).json(newOrder);
});

app.put("/api/orders/:id", (req, res) => {
  const index = orders.findIndex(
    (item) => item.id === Number(req.params.id)
  );

  if (index === -1) {
    return res.status(404).json({ message: "Order not found" });
  }

  orders[index] = { ...orders[index], ...req.body };
  res.json(orders[index]);
});

app.delete("/api/orders/:id", (req, res) => {
  const originalLength = orders.length;

  orders = orders.filter(
    (item) => item.id !== Number(req.params.id)
  );

  if (orders.length === originalLength) {
    return res.status(404).json({ message: "Order not found" });
  }

  res.json({ message: "Order deleted successfully" });
});

app.listen(PORT, () => {
  console.log(`Backend running at http://localhost:${PORT}`);
});
