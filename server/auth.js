
import "dotenv/config";
import jwt from "jsonwebtoken";
import bcrypt from "bcryptjs";

const JWT_SECRET = process.env.JWT_SECRET;

if (!JWT_SECRET) {
  throw new Error("JWT_SECRET environment variable is required");
}

const users = [];
const refreshTokens = new Set();

function createTokens(user) {
  const payload = {
    id: user.id,
    email: user.email,
  };

  const accessToken = jwt.sign(
    { ...payload, tokenType: "access" },
    JWT_SECRET,
    { expiresIn: "15m" }
  );

  const refreshToken = jwt.sign(
    { ...payload, tokenType: "refresh" },
    JWT_SECRET,
    { expiresIn: "7d" }
  );

  refreshTokens.add(refreshToken);

  return { accessToken, refreshToken };
}

export async function register(req, res) {
  try {
    const { email, password } = req.body;

    if (
      !email ||
      typeof email !== "string" ||
      !password ||
      typeof password !== "string" ||
      password.length < 8
    ) {
      return res.status(400).json({
        message: "Valid email and password (minimum 8 characters) are required",
      });
    }

    const normalizedEmail = email.trim().toLowerCase();

    const existingUser = users.find(
      (user) => user.email === normalizedEmail
    );

    if (existingUser) {
      return res.status(409).json({
        message: "Email already registered",
      });
    }

    const hashedPassword = await bcrypt.hash(password, 12);

    const user = {
      id: users.length + 1,
      email: normalizedEmail,
      password: hashedPassword,
    };

    users.push(user);

    res.status(201).json({
      message: "Registration successful",
      user: { id: user.id, email: user.email },
    });
  } catch {
    res.status(500).json({ message: "Registration failed" });
  }
}

export async function login(req, res) {
  try {
    const { email, password } = req.body;

    const user = users.find(
      (item) => item.email === email?.trim().toLowerCase()
    );

    if (!user || !(await bcrypt.compare(password || "", user.password))) {
      return res.status(401).json({
        message: "Invalid email or password",
      });
    }

    const tokens = createTokens(user);

    res.json({
      message: "Login successful",
      ...tokens,
      user: { id: user.id, email: user.email },
    });
  } catch {
    res.status(500).json({ message: "Login failed" });
  }
}

export function refresh(req, res) {
  const { refreshToken } = req.body;

  if (!refreshToken || !refreshTokens.has(refreshToken)) {
    return res.status(401).json({
      message: "Invalid refresh token",
    });
  }

  try {
    const decoded = jwt.verify(refreshToken, JWT_SECRET);

    if (decoded.tokenType !== "refresh") {
      return res.status(401).json({
        message: "Invalid token type",
      });
    }

    refreshTokens.delete(refreshToken);

    const user = users.find((item) => item.id === decoded.id);

    if (!user) {
      return res.status(401).json({
        message: "User not found",
      });
    }

    const tokens = createTokens(user);

    res.json({
      message: "Token refreshed successfully",
      ...tokens,
    });
  } catch {
    refreshTokens.delete(refreshToken);

    res.status(401).json({
      message: "Refresh token expired or invalid",
    });
  }
}

export function logout(req, res) {
  const { refreshToken } = req.body;

  if (refreshToken) {
    refreshTokens.delete(refreshToken);
  }

  res.json({ message: "Logged out successfully" });
}

export function authenticateToken(req, res, next) {
  const authHeader = req.headers.authorization;
  const token = authHeader?.split(" ")[1];

  if (!token) {
    return res.status(401).json({
      message: "Authentication required",
    });
  }

  try {
    const decoded = jwt.verify(token, JWT_SECRET);

    if (decoded.tokenType !== "access") {
      return res.status(401).json({
        message: "Access token required",
      });
    }

    req.user = decoded;
    next();
  } catch {
    res.status(401).json({
      message: "Invalid or expired token",
    });
  }
}
