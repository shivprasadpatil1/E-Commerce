import React from 'react';
import { Container, Row, Col, Nav, Card } from 'react-bootstrap';
import { Link, useLocation, Outlet } from 'react-router-dom';

const AdminLayout = () => {
  const location = useLocation();

  return (
    <Container fluid>
      <Row>
        <Col md={2} className="bg-light vh-100 p-3">
          <h4>Admin Panel</h4>
          <Nav className="flex-column">
            <Link  to="/admin" className={location.pathname === '/admin' ? 'active' : ''}>
              Dashboard
            </Link>
            <Link  to="/admin/products" className={location.pathname === '/admin/products' ? 'active' : ''}>
              Products
            </Link>
            <Link  to="/admin/orders" className={location.pathname === '/admin/orders' ? 'active' : ''}>
              Orders
            </Link>
            <Link  to="/admin/users" className={location.pathname === '/admin/users' ? 'active' : ''}>
              Users
            </Link>
          </Nav>
        </Col>
        <Col md={10} className="p-4">
          <Outlet />
        </Col>
      </Row>
    </Container>
  );
};

export default AdminLayout;