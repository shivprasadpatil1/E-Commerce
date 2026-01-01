const express = require('express');
const cors = require('cors');
const dotenv = require('dotenv');

// Load env variables
dotenv.config();

// DB connection
const connectDB = require('./config/dbConfig');

const app = express();

/* ---------------- Middleware ---------------- */
app.use(cors());
app.use(express.json());

/* ---------------- Routes ---------------- */
const routes = [
  { path: '/api/auth', file: './routes/authRoutes', name: 'Auth' },
  { path: '/api/products', file: './routes/productRoutes', name: 'Products' },
  { path: '/api/users', file: './routes/cartRoutes', name: 'Carts' },
  { path: '/api/admin', file: './routes/adminRoutes', name: 'Admin' },
  { path: '/api/orders', file: './routes/orderRoutes', name: 'Orders' },
  { path: '/api/resetpass', file: './routes/resetPassRoutes', name: 'ResetPassword' },
];

// Load routes safely
routes.forEach(route => {
  try {
    const routeModule = require(route.file);
    app.use(route.path, routeModule);
    console.log(`✅ ${route.name} routes loaded`);
  } catch (error) {
    console.error(`❌ Failed to load ${route.name} routes:`, error.message);
  }
});

/* ---------------- Base Route ---------------- */
app.get('/', (req, res) => {
  res.json({
    message: 'E-commerce API is running 🚀',
    version: '1.0.0',
    timestamp: new Date().toISOString()
  });
});


const PORT = process.env.PORT || 5000;

connectDB().then(() => {
  app.listen(PORT, () => {
    console.log(`✅ Server running on port ${PORT}`);
  });
});
