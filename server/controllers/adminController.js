const Product = require('../models/Product');
const Order = require('../models/Order');
const User = require('../models/User');

// ==============================
// GET ADMIN DASHBOARD STATS
// ==============================
exports.getDashboardStats = async (req, res) => {
  try {
    // Run multiple DB queries in parallel
    const [
      totalProducts,
      totalOrders,
      totalUsers,
      pendingOrders,
      completedOrders,
      lowStockProducts
    ] = await Promise.all([
      Product.countDocuments(),
      Order.countDocuments(),
      User.countDocuments(),
      Order.countDocuments({ isDelivered: false }),
      Order.countDocuments({ isDelivered: true }),
      Product.countDocuments({ stock: { $lt: 10 } })
    ]);

    // Calculate total revenue using aggregation
    const revenueData = await Order.aggregate([
      {
        $group: {
          _id: null,
          totalRevenue: { $sum: '$totalPrice' }
        }
      }
    ]);

    const totalRevenue =
      revenueData.length > 0 ? revenueData[0].totalRevenue : 0;

    // Send response
    res.json({
      totalProducts,
      totalOrders,
      totalUsers,
      pendingOrders,
      completedOrders,
      lowStockProducts,
      totalRevenue
    });

  } catch (error) {
    console.error('Admin stats error:', error);
    res.status(500).json({ message: 'Server error' });
  }
};

// ==============================
// GET RECENT ORDERS (ADMIN)
// ==============================
exports.getRecentOrders = async (req, res) => {
  try {
    const orders = await Order.find()
      .sort({ createdAt: -1 })
      .limit(10)
      .populate('user', 'name email');

    res.json(orders);

  } catch (error) {
    console.error('Admin recent orders error:', error);
    res.status(500).json({ message: 'Server error' });
  }
};
