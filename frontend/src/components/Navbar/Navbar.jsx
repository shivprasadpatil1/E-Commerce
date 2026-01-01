import React from 'react';
import { Navbar, Nav, Container, Badge, NavDropdown } from 'react-bootstrap';
import { LinkContainer } from 'react-router-bootstrap';
import { FaShoppingCart, FaHeart, FaUser } from 'react-icons/fa';
import { useCart } from '../../context/CartContext';
import { useWishlist } from '../../context/WishlistContext';
import { useAuth } from '../../context/AuthContext';
import logo from '../../assets/images/logo.png';

const NavigationBar = () => {
  const { getCartItemsCount } = useCart();
  const { wishlist } = useWishlist();
  const { user, logout } = useAuth();

  const cartItemsCount = getCartItemsCount();
  const wishlistCount = wishlist.length;

  return (
    <Navbar bg="light" expand="lg" sticky="top" className="shadow-sm px-3">
      <Container>
        {/* ✅ Logo */}
        <LinkContainer to="/">
          <Navbar.Brand>
            <img
              src={logo}
              alt="Logo"
              style={{ height: '40px', marginRight: '10px' }}
            />
            E-Commerce
          </Navbar.Brand>
        </LinkContainer>

        <Navbar.Toggle aria-controls="navbar-nav" />
        <Navbar.Collapse id="navbar-nav">
          {/* ✅ Main Links */}
          <Nav className="me-auto">
            <LinkContainer to="/" exact>
              <Nav.Link>Home</Nav.Link>
            </LinkContainer>
            <LinkContainer to="/men">
              <Nav.Link>Men</Nav.Link>
            </LinkContainer>
            <LinkContainer to="/women">
              <Nav.Link>Women</Nav.Link>
            </LinkContainer>
            <LinkContainer to="/kids">
              <Nav.Link>Kids</Nav.Link>
            </LinkContainer>
            <LinkContainer to="/contact">
              <Nav.Link>Contact</Nav.Link>
            </LinkContainer>

            {/* ✅ Admin Dropdown */}
            {user?.role === 'admin' && (
              <NavDropdown title="Admin" id="admin-dropdown">
                <LinkContainer to="/admin">
                  <NavDropdown.Item>Dashboard</NavDropdown.Item>
                </LinkContainer>
                <LinkContainer to="/admin/products">
                  <NavDropdown.Item>Products</NavDropdown.Item>
                </LinkContainer>
                <LinkContainer to="/admin/orders">
                  <NavDropdown.Item>Orders</NavDropdown.Item>
                </LinkContainer>
              </NavDropdown>
            )}
          </Nav>

          {/* ✅ Right Icons */}
          <Nav>
            {/* Wishlist */}
            <LinkContainer to="/wishlist">
              <Nav.Link>
                <FaHeart size={18} className="me-1" />
                {wishlistCount > 0 && (
                  <Badge bg="danger">{wishlistCount}</Badge>
                )}
              </Nav.Link>
            </LinkContainer>

            {/* Cart */}
            <LinkContainer to="/cart">
              <Nav.Link>
                <FaShoppingCart size={18} className="me-1" />
                {cartItemsCount > 0 && (
                  <Badge bg="primary">{cartItemsCount}</Badge>
                )}
              </Nav.Link>
            </LinkContainer>

            {/* User / Login */}
            {user ? (
              <>
                <LinkContainer to="/profile">
                  <Nav.Link>
                    <FaUser size={18} className="me-1" /> {user.name}
                  </Nav.Link>
                </LinkContainer>
                <Nav.Link onClick={logout}>Logout</Nav.Link>
              </>
            ) : (
              <LinkContainer to="/login">
                <Nav.Link>
                  <FaUser size={18} className="me-1" /> Login
                </Nav.Link>
              </LinkContainer>
            )}
          </Nav>
        </Navbar.Collapse>
      </Container>
    </Navbar>
  );
};

export default NavigationBar;
