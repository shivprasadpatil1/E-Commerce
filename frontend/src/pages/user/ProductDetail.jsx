import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { Container, Row, Col, Button, Image, Form, Alert, Spinner, Badge, Card } from 'react-bootstrap';
import API from '../../services/api';
import { useCart } from '../../context/CartContext';
import { useWishlist } from '../../context/WishlistContext';
import { useAuth } from '../../context/AuthContext';

const ProductDetail = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const [product, setProduct] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [quantity, setQuantity] = useState(1);
  const [selectedImage, setSelectedImage] = useState(0);

  const { addToCart } = useCart();
  const { addToWishlist, wishlist, removeFromWishlist } = useWishlist();
  const { user } = useAuth();

  useEffect(() => {
    fetchProduct();
  }, [id]);

  const fetchProduct = async () => {
    try {
      setLoading(true);
      const res = await API.get(`/products/${id}`);
      setProduct(res.data);
    } catch (err) {
      setError('Product not found');
      console.error('Fetch product error:', err);
    } finally {
      setLoading(false);
    }
  };

  const handleAddToCart = () => {
    addToCart(product, quantity);
  };

  const handleWishlistToggle = () => {
    if (isInWishlist) {
      removeFromWishlist(product._id);
    } else {
      addToWishlist(product);
    }
  };

  const isInWishlist = wishlist.some(item => item._id === product?._id);

  if (loading) {
    return (
      <Container className="my-5 text-center">
        <Spinner animation="border" role="status">
          <span className="visually-hidden">Loading...</span>
        </Spinner>
      </Container>
    );
  }

  if (error || !product) {
    return (
      <Container className="my-5">
        <Alert variant="danger">{error || 'Product not found'}</Alert>
        <Button onClick={() => navigate('/shop')}>Back to Shop</Button>
      </Container>
    );
  }

  const images = [product.image, ...(product.images || [])];

  return (
    <Container className="my-5">
      <Row>
        <Col md={6}>
          {/* Main Image */}
          <div className="mb-3">
            <Image 
              src={images[selectedImage]} 
              fluid 
              style={{ width: '100%', height: '400px', objectFit: 'cover' }}
            />
          </div>
          
          {/* Thumbnail Images */}
          {images.length > 1 && (
            <Row>
              {images.map((img, index) => (
                <Col key={index} xs={3}>
                  <Image
                    src={img}
                    fluid
                    style={{ 
                      cursor: 'pointer',
                      height: '80px',
                      objectFit: 'cover',
                      border: selectedImage === index ? '2px solid #007bff' : '1px solid #ddd'
                    }}
                    onClick={() => setSelectedImage(index)}
                    className="mb-2"
                  />
                </Col>
              ))}
            </Row>
          )}
        </Col>

        <Col md={6}>
          <div className="product-info">
            <h1>{product.name}</h1>
            
            <div className="mb-3">
              <Badge bg="secondary">{product.category}</Badge>
              {product.brand && <Badge bg="light" text="dark" className="ms-2">{product.brand}</Badge>}
              {product.featured && <Badge bg="warning" className="ms-2">Featured</Badge>}
            </div>

            <div className="price-section mb-3">
              <h2 className="text-primary">₹{product.price}</h2>
              {product.oldPrice && (
                <h4 className="text-muted text-decoration-line-through d-inline ms-2">
                  ₹{product.oldPrice}
                </h4>
              )}
            </div>

            <div className="rating mb-3">
              <span className="text-warning">
                {'★'.repeat(Math.floor(product.averageRating))}
                {'☆'.repeat(5 - Math.floor(product.averageRating))}
              </span>
              <span className="ms-2">({product.ratings?.length || 0} reviews)</span>
            </div>

            <p className="text-muted mb-4">{product.description}</p>

            <div className="stock-info mb-3">
              <strong>
                {product.stock > 0 ? (
                  <span className="text-success">In Stock ({product.stock} available)</span>
                ) : (
                  <span className="text-danger">Out of Stock</span>
                )}
              </strong>
            </div>

            {product.stock > 0 && (
              <Form.Group className="mb-3">
                <Form.Label><strong>Quantity:</strong></Form.Label>
                <Form.Control
                  type="number"
                  value={quantity}
                  onChange={(e) => setQuantity(Math.max(1, Math.min(product.stock, parseInt(e.target.value) || 1)))}
                  min="1"
                  max={product.stock}
                  style={{ width: '100px' }}
                />
              </Form.Group>
            )}

            <div className="d-flex gap-3 mb-4">
              <Button 
                variant="primary" 
                size="lg"
                onClick={handleAddToCart}
                disabled={product.stock === 0}
              >
                Add to Cart
              </Button>
              
              <Button
                variant={isInWishlist ? "success" : "outline-primary"}
                size="lg"
                onClick={handleWishlistToggle}
                disabled={!user}
              >
                {isInWishlist ? 'In Wishlist' : 'Add to Wishlist'}
              </Button>
            </div>

            {!user && (
              <Alert variant="info">
                Please <a href="/login">login</a> to add items to wishlist
              </Alert>
            )}

            <div className="product-meta">
              <p><strong>Category:</strong> {product.category}</p>
              {product.brand && <p><strong>Brand:</strong> {product.brand}</p>}
              {product.subcategory && <p><strong>Subcategory:</strong> {product.subcategory}</p>}
            </div>
          </div>
        </Col>
      </Row>

      {/* Reviews Section */}
      {product.ratings && product.ratings.length > 0 && (
        <Row className="mt-5">
          <Col>
            <h3>Customer Reviews</h3>
            {product.ratings.map((rating, index) => (
              <Card key={index} className="mb-3">
                <Card.Body>
                  <div className="d-flex justify-content-between">
                    <div>
                      <strong>User {rating.user?.name || 'Anonymous'}</strong>
                      <div className="text-warning">
                        {'★'.repeat(rating.rating)}
                        {'☆'.repeat(5 - rating.rating)}
                      </div>
                    </div>
                    <small className="text-muted">
                      {new Date(rating.createdAt).toLocaleDateString()}
                    </small>
                  </div>
                  {rating.comment && <p className="mt-2 mb-0">{rating.comment}</p>}
                </Card.Body>
              </Card>
            ))}
          </Col>
        </Row>
      )}
    </Container>
  );
};

export default ProductDetail;