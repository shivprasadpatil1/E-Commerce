import React, { useState, useEffect } from 'react';
import { Container, Row, Col, Card, Table, Button, Badge, Form, Modal } from 'react-bootstrap';
import API from '../../services/api';

const AdminOrders = () => {
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(false);
  const [selectedOrder, setSelectedOrder] = useState(null);
  const [showDetailModal, setShowDetailModal] = useState(false);

  useEffect(() => {
    fetchOrders();
  }, []);

  const fetchOrders = async () => {
    try {
      setLoading(true);
      const res = await API.get('/orders');
      setOrders(res.data);
    } catch (error) {
      console.error('Failed to fetch orders:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleStatusUpdate = async (orderId, status) => {
    try {
      if (status === 'delivered') {
        await API.put(`/orders/${orderId}/deliver`);
      } else if (status === 'paid') {
        await API.put(`/orders/${orderId}/pay`, {
          id: 'admin_manual',
          status: 'completed',
          update_time: new Date().toISOString()
        });
      }
      fetchOrders();
    } catch (error) {
      console.error('Failed to update order:', error);
    }
  };

  const getStatusBadge = (order) => {
    if (order.isDelivered) return <Badge bg="success">Delivered</Badge>;
    if (order.isPaid) return <Badge bg="primary">Shipped</Badge>;
    return <Badge bg="warning">Processing</Badge>;
  };

  const viewOrderDetails = (order) => {
    setSelectedOrder(order);
    setShowDetailModal(true);
  };

  const getTotalRevenue = () => {
    return orders.reduce((total, order) => total + order.totalPrice, 0);
  };

  return (
    <Container fluid className="p-4">
      <Row className="mb-4">
        <Col>
          <h2>Orders Management</h2>
          <p className="text-muted">Total Revenue: ₹{getTotalRevenue().toLocaleString()}</p>
        </Col>
      </Row>

      <Row className="mb-4">
        <Col md={3}>
          <Card className="text-center">
            <Card.Body>
              <h5>Total Orders</h5>
              <h3 className="text-primary">{orders.length}</h3>
            </Card.Body>
          </Card>
        </Col>
        <Col md={3}>
          <Card className="text-center">
            <Card.Body>
              <h5>Pending</h5>
              <h3 className="text-warning">
                {orders.filter(o => !o.isPaid && !o.isDelivered).length}
              </h3>
            </Card.Body>
          </Card>
        </Col>
        <Col md={3}>
          <Card className="text-center">
            <Card.Body>
              <h5>Shipped</h5>
              <h3 className="text-info">
                {orders.filter(o => o.isPaid && !o.isDelivered).length}
              </h3>
            </Card.Body>
          </Card>
        </Col>
        <Col md={3}>
          <Card className="text-center">
            <Card.Body>
              <h5>Delivered</h5>
              <h3 className="text-success">
                {orders.filter(o => o.isDelivered).length}
              </h3>
            </Card.Body>
          </Card>
        </Col>
      </Row>

      <Card>
        <Card.Body>
          {loading ? (
            <div className="text-center py-4">Loading orders...</div>
          ) : (
            <div className="table-responsive">
              <Table striped hover>
                <thead>
                  <tr>
                    <th>Order ID</th>
                    <th>Customer</th>
                    <th>Date</th>
                    <th>Items</th>
                    <th>Amount</th>
                    <th>Status</th>
                    <th>Payment</th>
                    <th>Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {orders.map(order => (
                    <tr key={order._id}>
                      <td>#{order._id.slice(-8).toUpperCase()}</td>
                      <td>
                        <div>
                          <strong>{order.user?.name}</strong>
                          <br />
                          <small className="text-muted">{order.user?.email}</small>
                        </div>
                      </td>
                      <td>{new Date(order.createdAt).toLocaleDateString()}</td>
                      <td>{order.orderItems.length} items</td>
                      <td>₹{order.totalPrice}</td>
                      <td>{getStatusBadge(order)}</td>
                      <td>
                        <Badge bg={order.isPaid ? "success" : "warning"}>
                          {order.isPaid ? 'Paid' : 'Pending'}
                        </Badge>
                      </td>
                      <td>
                        <div className="d-flex gap-2">
                          <Button
                            variant="outline-primary"
                            size="sm"
                            onClick={() => viewOrderDetails(order)}
                          >
                            View
                          </Button>
                          {!order.isPaid && (
                            <Button
                              variant="outline-success"
                              size="sm"
                              onClick={() => handleStatusUpdate(order._id, 'paid')}
                            >
                              Mark Paid
                            </Button>
                          )}
                          {order.isPaid && !order.isDelivered && (
                            <Button
                              variant="outline-info"
                              size="sm"
                              onClick={() => handleStatusUpdate(order._id, 'delivered')}
                            >
                              Mark Delivered
                            </Button>
                          )}
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </Table>
            </div>
          )}
        </Card.Body>
      </Card>

      {/* Order Detail Modal */}
      <Modal show={showDetailModal} onHide={() => setShowDetailModal(false)} size="lg">
        <Modal.Header closeButton>
          <Modal.Title>Order Details - #{selectedOrder?._id.slice(-8).toUpperCase()}</Modal.Title>
        </Modal.Header>
        <Modal.Body>
          {selectedOrder && (
            <Row>
              <Col md={6}>
                <h6>Customer Information</h6>
                <p>
                  <strong>Name:</strong> {selectedOrder.user?.name}<br />
                  <strong>Email:</strong> {selectedOrder.user?.email}<br />
                  <strong>Order Date:</strong> {new Date(selectedOrder.createdAt).toLocaleString()}
                </p>

                <h6>Shipping Address</h6>
                <p>
                  {selectedOrder.shippingAddress.street}<br />
                  {selectedOrder.shippingAddress.city}, {selectedOrder.shippingAddress.state}<br />
                  {selectedOrder.shippingAddress.postalCode}, {selectedOrder.shippingAddress.country}
                </p>
              </Col>

              <Col md={6}>
                <h6>Order Summary</h6>
                <Table size="sm">
                  <tbody>
                    <tr>
                      <td>Items Total:</td>
                      <td className="text-end">₹{selectedOrder.itemsPrice}</td>
                    </tr>
                    <tr>
                      <td>Tax:</td>
                      <td className="text-end">₹{selectedOrder.taxPrice}</td>
                    </tr>
                    <tr>
                      <td>Shipping:</td>
                      <td className="text-end">₹{selectedOrder.shippingPrice}</td>
                    </tr>
                    <tr>
                      <td><strong>Total:</strong></td>
                      <td className="text-end"><strong>₹{selectedOrder.totalPrice}</strong></td>
                    </tr>
                  </tbody>
                </Table>

                <h6>Payment Method</h6>
                <p>{selectedOrder.paymentMethod}</p>

                <h6>Order Status</h6>
                <div className="d-flex gap-2 mb-3">
                  <Badge bg={selectedOrder.isPaid ? "success" : "warning"}>
                    Payment: {selectedOrder.isPaid ? 'Paid' : 'Pending'}
                  </Badge>
                  <Badge bg={selectedOrder.isDelivered ? "success" : "warning"}>
                    Delivery: {selectedOrder.isDelivered ? 'Delivered' : 'Pending'}
                  </Badge>
                </div>
              </Col>

              <Col md={12}>
                <h6>Order Items</h6>
                <Table striped size="sm">
                  <thead>
                    <tr>
                      <th>Product</th>
                      <th>Price</th>
                      <th>Quantity</th>
                      <th>Total</th>
                    </tr>
                  </thead>
                  <tbody>
                    {selectedOrder.orderItems.map((item, index) => (
                      <tr key={index}>
                        <td>
                          <div className="d-flex align-items-center">
                            <img
                              src={item.image}
                              alt={item.name}
                              style={{ width: '40px', height: '40px', objectFit: 'cover' }}
                              className="me-2"
                            />
                            <div>
                              <strong>{item.name}</strong>
                            </div>
                          </div>
                        </td>
                        <td>₹{item.price}</td>
                        <td>{item.qty}</td>
                        <td>₹{(item.price * item.qty).toFixed(2)}</td>
                      </tr>
                    ))}
                  </tbody>
                </Table>
              </Col>
            </Row>
          )}
        </Modal.Body>
        <Modal.Footer>
          <Button variant="secondary" onClick={() => setShowDetailModal(false)}>
            Close
          </Button>
        </Modal.Footer>
      </Modal>
    </Container>
  );
};

export default AdminOrders;