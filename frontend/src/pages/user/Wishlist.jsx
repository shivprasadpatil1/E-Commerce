import React from 'react';
import { Container, Row, Col, Card, Button, Alert } from 'react-bootstrap';
import { Link } from 'react-router-dom';
import { useWishlist } from '../../context/WishlistContext';
import { useCart } from '../../context/CartContext';

const Wishlist = () => {
  const { wishlist, removeFromWishlist, clearWishlist } = useWishlist();
  const { addToCart } = useCart();

  const handleAddToCart = (product) => {
    addToCart(product);
  };

  const handleMoveAllToCart = () => {
    wishlist.forEach(product => {
      addToCart(product);
    });
  };

  if (wishlist.length === 0) {
    return (
      <Container className="my-5">
        <Alert variant="info" className="text-center">
          <h4>Your wishlist is empty</h4>
          <p>Start adding products to your wishlist!</p>
          <Button as={Link} to="/shop" variant="primary">
            Continue Shopping
          </Button>
        </Alert>
      </Container>
    );
  }

  return (
    <Container className="my-5">
      <Row className="mb-4">
        <Col>
          <div className="d-flex justify-content-between align-items-center">
            <h2>My Wishlist</h2>
            <div>
              <Button 
                variant="outline-primary" 
                className="me-2"
                onClick={handleMoveAllToCart}
              >
                Move All to Cart
              </Button>
              <Button 
                variant="outline-danger" 
                onClick={clearWishlist}
              >
                Clear Wishlist
              </Button>
            </div>
          </div>
          <p className="text-muted">{wishlist.length} items in wishlist</p>
        </Col>
      </Row>

      <Row>
        {wishlist.map(product => (
          <Col key={product._id} md={6} lg={4} className="mb-4">
            <Card className="h-100">
              <Row className="g-0">
                <Col md={4}>
                  <Card.Img 
                    src={product.image} 
                    style={{ 
                      height: '150px', 
                      objectFit: 'cover',
                      width: '100%'
                    }}
                  />
                </Col>
                <Col md={8}>
                  <Card.Body className="d-flex flex-column h-100">
                    <Card.Title className="h6">
                      <Link 
                        to={`/product/${product._id}`}
                        className="text-decoration-none"
                      >
                        {product.name}
                      </Link>
                    </Card.Title>
                    
                    <div className="price-section mb-2">
                      <strong className="text-primary">₹{product.price}</strong>
                      {product.oldPrice && (
                        <small className="text-muted text-decoration-line-through ms-2">
                          ₹{product.oldPrice}
                        </small>
                      )}
                    </div>

                    <div className="mt-auto">
                      <div className="d-flex gap-2">
                        <Button
                          variant="primary"
                          size="sm"
                          onClick={() => handleAddToCart(product)}
                          disabled={product.stock === 0}
                          className="flex-fill"
                        >
                          {product.stock === 0 ? 'Out of Stock' : 'Add to Cart'}
                        </Button>
                        <Button
                          variant="outline-danger"
                          size="sm"
                          onClick={() => removeFromWishlist(product._id)}
                        >
                          Remove
                        </Button>
                      </div>
                    </div>
                  </Card.Body>
                </Col>
              </Row>
            </Card>
          </Col>
        ))}
      </Row>
    </Container>
  );
};

export default Wishlist;