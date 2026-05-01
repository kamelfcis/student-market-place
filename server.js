/**
 * Main entry: starts Express, connects routes, serves Swagger UI at /api-docs.
 */
require("dotenv").config();
const express = require("express");
const cors = require("cors");
const { setupSwagger } = require("./swagger");

const authRoutes = require("./routes/authRoutes");
const userRoutes = require("./routes/userRoutes");
const productRoutes = require("./routes/productRoutes");
const categoryRoutes = require("./routes/categoryRoutes");
const messageRoutes = require("./routes/messageRoutes");
const ratingRoutes = require("./routes/ratingRoutes");
const favoriteRoutes = require("./routes/favoriteRoutes");
const orderRoutes = require("./routes/orderRoutes");

const app = express();
const PORT = process.env.PORT || 3000;

// Allow browser calls from your Vite dev server (or any origin in dev) when using full API URLs.
// When using Vite proxy (/api), the browser only talks to Vite — but this helps Postman + direct calls.
app.use(
  cors({
    origin: true,
    credentials: true,
  })
);
app.use(express.json());

app.get("/", (req, res) => {
  res.json({
    success: true,
    data: {
      message: "Student Marketplace API",
      docs: "/api-docs",
    },
  });
});

app.use("/api/auth", authRoutes);
app.use("/api/users", userRoutes);
app.use("/api/products", productRoutes);
app.use("/api/categories", categoryRoutes);
app.use("/api/messages", messageRoutes);
app.use("/api/ratings", ratingRoutes);
app.use("/api/favorites", favoriteRoutes);
app.use("/api/orders", orderRoutes);

setupSwagger(app);

// Simple 404
app.use((req, res) => {
  res.status(404).json({ success: false, message: "Route not found" });
});

// Last-resort error handler
app.use((err, req, res, next) => {
  console.error(err);
  res.status(500).json({ success: false, message: "Server error" });
});

const server = app.listen(PORT, () => {
  console.log(`Server running at http://localhost:${PORT}`);
  console.log(`Swagger UI: http://localhost:${PORT}/api-docs`);
});

// Avoid cryptic "Unhandled error" when port is taken (e.g. old `npm run dev` still running)
server.on("error", (err) => {
  if (err.code === "EADDRINUSE") {
    const alt = Number(PORT) === 3000 ? 3001 : Number(PORT) + 1;
    console.error(
      `\nPort ${PORT} is already in use. Either:\n` +
        `  • Stop the other server (Ctrl+C in that terminal, or close it), or\n` +
        `  • Windows: netstat -ano | findstr :${PORT}  then  taskkill /PID <pid> /F\n` +
        `  • Or use another free port in .env (e.g. PORT=${alt})\n`
    );
    process.exit(1);
  }
  throw err;
});
