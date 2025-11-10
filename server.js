import express from "express";
import cors from "cors";
import fs from "fs";
import crypto from "crypto"; // for unique IDs

const app = express();
const PORT = process.env.PORT || 5000;

// Middleware
app.use(cors());
app.use(express.json());

// --- Utility functions ---
const loadProducts = () => {
  try {
    const data = fs.readFileSync("./products.json", "utf-8");
    return JSON.parse(data);
  } catch (err) {
    console.error("❌ Error reading products.json:", err);
    return [];
  }
};

const saveProducts = (products) => {
  fs.writeFileSync("./products.json", JSON.stringify(products, null, 2));
};

// --- Routes ---

// ✅ Get all products
app.get("/api/products", (req, res) => {
  const products = loadProducts();
  res.json(products);
});

// ✅ Get product by ID
app.get("/api/products/:id", (req, res) => {
  const products = loadProducts();
  const product = products.find((p) => p.id === req.params.id);
  if (!product) return res.status(404).json({ message: "Product not found" });
  res.json(product);
});

// ✅ Add new product
app.post("/api/products", (req, res) => {
  const { name, price, image, description } = req.body;
  if (!name || !price || !image || !description) {
    return res.status(400).json({ message: "Missing fields" });
  }

  const products = loadProducts();
  const newProduct = {
    id: crypto.randomUUID(),
    name,
    price,
    image,
    description,
  };

  products.push(newProduct);
  saveProducts(products);

  res.status(201).json(newProduct);
});

// ✅ Update existing product
app.put("/api/products/:id", (req, res) => {
  const { name, price, image, description } = req.body;
  const products = loadProducts();
  const index = products.findIndex((p) => p.id === req.params.id);

  if (index === -1) return res.status(404).json({ message: "Product not found" });

  // Update only fields that are provided
  products[index] = {
    ...products[index],
    name: name ?? products[index].name,
    price: price ?? products[index].price,
    image: image ?? products[index].image,
    description: description ?? products[index].description,
  };

  saveProducts(products);
  res.json(products[index]);
});

// ✅ Delete product
app.delete("/api/products/:id", (req, res) => {
  let products = loadProducts();
  const product = products.find((p) => p.id === req.params.id);

  if (!product) return res.status(404).json({ message: "Product not found" });

  products = products.filter((p) => p.id !== req.params.id);
  saveProducts(products);

  res.json({ message: "Product deleted successfully" });
});

// --- Start server ---
app.listen(PORT, () => {
  console.log(`✅ API running at http://localhost:${PORT}`);
});
