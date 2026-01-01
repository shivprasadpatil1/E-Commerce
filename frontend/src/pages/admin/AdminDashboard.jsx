import React, { useState, useEffect } from 'react';
import { Container, Row, Col, Card, Table, Button, Badge, Form, Modal, Alert } from 'react-bootstrap';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer, PieChart, Pie, Cell } from 'recharts';
import API from '../../../services/api';
import { useAuth } from '../../../context/AuthContext';

const COLORS = ['#0088FE', '#00C49F', '#FFBB28', '#FF8042', '#8884D8'];

const AdminDashboard = () => {
  const { user } = useAuth();
  const [stats, setStats] = useState({});
  const [recentOrders, setRecentOrders] = useState([]);
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showProductModal, setShowProductModal] = useState(false);
  const [editingProduct, setEditingProduct] = useState(null);

  useEffect(() => {
    fetchDashboardData();
  }, []);

  const fetchDashboardData = async () => {
    try {
      setLoading(true);
      const [statsRes, ordersRes, productsRes] = await Promise.all([
        API.get('/admin/stats'),
        API.get('/admin/orders/recent'),
        API.get('/products?limit=100')
      ]);

      setStats(statsRes.data);
      setRecentOrders(ordersRes.data);
      setProducts(productsRes.data.products);
    } catch (error) {
      console.error('Failed to fetch dashboard data:', error);
    } finally {
      setLoading(false);
    }
  };

  const salesData = [
    { name: 'Jan', sales: 4000 },
    { name: 'Feb', sales: 3000 },
    { name: 'Mar', sales: 2000 },
    { name: 'Apr', sales: 2780 },
    { name: 'May', sales: 1890 },
    { name: 'Jun', sales: 2390 },
  ];

  const categoryData = [
    { name: 'Men', value: 35 },
    { name: 'Women', value: 40 },
    { name: 'Kids', value: 15 },
    { name: 'Electronics', value: 10 },
  ];

  const handleUpdateOrderStatus = async (orderId, status) => {
    try {
      if (status === 'delivered') {
        await API.put(`/orders/${orderId}/deliver`);
      }
      fetchDashboardData();
    } catch (error) {
      console.error('Failed to update order:', error);
    }
  };

  const getStatusBadge = (order) => {
    if (order.isDelivered) return <Badge bg="success">Delivered</Badge>;
    if (order.isPaid) return <Badge bg="primary">Shipped</Badge>;
    return <Badge bg="warning">Processing</Badge>;
  };

  if (loading) {
    return (
      <Container className="my-5 text-center">
        <div>Loading Dashboard...</div>
      </Container>
    );
  }

  return (
    <Container fluid className="p-4">
      <Row className="mb-4">
        <Col>
          <h2>Admin Dashboard</h2>
          <p className="text-muted">Welcome back, {user?.name}</p>
        </Col>
      </Row>

      {/* Stats Cards */}
      <Row className="mb-4">
        <Col xl={3} lg={6} className="mb-3">
          <Card className="stat-card">
            <Card.Body>
              <div className="d-flex justify-content-between">
                <div>
                  <h6 className="card-title">Total Revenue</h6>
                  <h3 className="text-primary">₹{stats.totalRevenue?.toLocaleString()}</h3>
                </div>
                <div className="stat-icon">
                  <i className="fas fa-rupee-sign fa-2x text-primary"></i>
                </div>
              </div>
              <p className="text-muted mb-0">+12% from last month</p>
            </Card.Body>
          </Card>
        </Col>

        <Col xl={3} lg={6} className="mb-3">
          <Card className="stat-card">
            <Card.Body>
              <div className="d-flex justify-content-between">
                <div>
                  <h6 className="card-title">Total Orders</h6>
                  <h3 className="text-success">{stats.totalOrders}</h3>
                </div>
                <div className="stat-icon">
                  <i className="fas fa-shopping-bag fa-2x text-success"></i>
                </div>
              </div>
              <p className="text-muted mb-0">+8% from last month</p>
            </Card.Body>
          </Card>
        </Col>

        <Col xl={3} lg={6} className="mb-3">
          <Card className="stat-card">
            <Card.Body>
              <div className="d-flex justify-content-between">
                <div>
                  <h6 className="card-title">Total Products</h6>
                  <h3 className="text-info">{stats.totalProducts}</h3>
                </div>
                <div className="stat-icon">
                  <i className="fas fa-cube fa-2x text-info"></i>
                </div>
              </div>
              <p className="text-muted mb-0">{stats.lowStockProducts} low stock</p>
            </Card.Body>
          </Card>
        </Col>

        <Col xl={3} lg={6} className="mb-3">
          <Card className="stat-card">
            <Card.Body>
              <div className="d-flex justify-content-between">
                <div>
                  <h6 className="card-title">Total Customers</h6>
                  <h3 className="text-warning">{stats.totalUsers}</h3>
                </div>
                <div className="stat-icon">
                  <i className="fas fa-users fa-2x text-warning"></i>
                </div>
              </div>
              <p className="text-muted mb-0">+15 new this month</p>
            </Card.Body>
          </Card>
        </Col>
      </Row>

      {/* Charts */}
      <Row className="mb-4">
        <Col xl={8} className="mb-4">
          <Card>
            <Card.Header>
              <h5 className="mb-0">Sales Overview</h5>
            </Card.Header>
            <Card.Body>
              <ResponsiveContainer width="100%" height={300}>
                <BarChart data={salesData}>
                  <CartesianGrid strokeDasharray="3 3" />
                  <XAxis dataKey="name" />
                  <YAxis />
                  <Tooltip />
                  <Legend />
                  <Bar dataKey="sales" fill="#8884d8" name="Monthly Sales" />
                </BarChart>
              </ResponsiveContainer>
            </Card.Body>
          </Card>
        </Col>

        <Col xl={4} className="mb-4">
          <Card>
            <Card.Header>
              <h5 className="mb-0">Sales by Category</h5>
            </Card.Header>
            <Card.Body>
              <ResponsiveContainer width="100%" height={300}>
                <PieChart>
                  <Pie
                    data={categoryData}
                    cx="50%"
                    cy="50%"
                    labelLine={false}
                    label={({ name, percent }) => `${name} ${(percent * 100).toFixed(0)}%`}
                    outerRadius={80}
                    fill="#8884d8"
                    dataKey="value"
                  >
                    {categoryData.map((entry, index) => (
                      <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                    ))}
                  </Pie>
                  <Tooltip />
                </PieChart>
              </ResponsiveContainer>
            </Card.Body>
          </Card>
        </Col>
      </Row>

      {/* Recent Orders & Products */}
      <Row>
        <Col xl={8} className="mb-4">
          <Card>
            <Card.Header className="d-flex justify-content-between align-items-center">
              <h5 className="mb-0">Recent Orders</h5>
              <Button variant="outline-primary" size="sm">
                View All
              </Button>
            </Card.Header>
            <Card.Body>
              <div className="table-responsive">
                <Table striped hover>
                  <thead>
                    <tr>
                      <th>Order ID</th>
                      <th>Customer</th>
                      <th>Date</th>
                      <th>Amount</th>
                      <th>Status</th>
                      <th>Action</th>
                    </tr>
                  </thead>
                  <tbody>
                    {recentOrders.map(order => (
                      <tr key={order._id}>
                        <td>#{order._id.slice(-8).toUpperCase()}</td>
                        <td>{order.user?.name || 'Guest'}</td>
                        <td>{new Date(order.createdAt).toLocaleDateString()}</td>
                        <td>₹{order.totalPrice}</td>
                        <td>{getStatusBadge(order)}</td>
                        <td>
                          {!order.isDelivered && (
                            <Button
                              variant="outline-success"
                              size="sm"
                              onClick={() => handleUpdateOrderStatus(order._id, 'delivered')}
                            >
                              Mark Delivered
                            </Button>
                          )}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </Table>
              </div>
            </Card.Body>
          </Card>
        </Col>

        <Col xl={4} className="mb-4">
          <Card>
            <Card.Header className="d-flex justify-content-between align-items-center">
              <h5 className="mb-0">Low Stock Products</h5>
              <Button variant="outline-primary" size="sm">
                View All
              </Button>
            </Card.Header>
            <Card.Body>
              {products.filter(p => p.stock < 10).slice(0, 5).map(product => (
                <div key={product._id} className="d-flex align-items-center mb-3 p-2 border rounded">
                  <img
                    src={product.image}
                    alt={product.name}
                    style={{ width: '40px', height: '40px', objectFit: 'cover' }}
                    className="me-3"
                  />
                  <div className="flex-grow-1">
                    <h6 className="mb-1">{product.name}</h6>
                    <small className="text-muted">Stock: {product.stock}</small>
                  </div>
                  <Badge bg={product.stock < 5 ? "danger" : "warning"}>
                    {product.stock < 5 ? "Very Low" : "Low"}
                  </Badge>
                </div>
              ))}
              {products.filter(p => p.stock < 10).length === 0 && (
                <p className="text-muted text-center">No low stock products</p>
              )}
            </Card.Body>
          </Card>
        </Col>
      </Row>
    </Container>
  );
};

export default AdminDashboard;