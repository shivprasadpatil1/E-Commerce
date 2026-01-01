import React, { useState, useEffect } from 'react';
import { Container, Row, Col, Card, Button, Form, Spinner, Alert } from 'react-bootstrap';
import { useParams, Link } from 'react-router-dom';
import API from '../../services/api';
import { useCart } from '../../context/CartContext';
import { useWishlist } from '../../context/WishlistContext';

const Shop = () => {
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [filters, setFilters] = useState({
    category: '',
    search: '',
    minPrice: '',
    maxPrice: '',
    sort: 'createdAt',
    page: 1
  });

  const { category } = useParams();
  const { addToCart } = useCart();
  const { addToWishlist, wishlist } = useWishlist();

  useEffect(() => {
    fetchProducts();
  }, [filters, category]);

  const fetchProducts = async () => {
    try {
      setLoading(true);
      const params = { ...filters };
      if (category) params.category = category;
      
      const res = await API.get('/products', { params });
      setProducts(res.data.products);
    } catch (err) {
      setError('Failed to fetch products');
      console.error('Fetch products error:', err);
    } finally {
      setLoading(false);
    }
  };

  const handleFilterChange = (key, value) => {
    setFilters(prev => ({ ...prev, [key]: value, page: 1 }));
  };

  const isInWishlist = (productId) => {
    return wishlist.some(item => item._id === productId);
  };

  if (loading) {
    return (
      <Container className="my-5 text-center">
        <Spinner animation="border" role="status">
          <span className="visually-hidden">Loading...</span>
        </Spinner>
      </Container>
    );
  }

  return (
    <Container className="my-5">
      <Row>
        <Col md={3}>
          {/* Filters Sidebar */}
          <Card className="mb-4">
            <Card.Header>
              <h5>Filters</h5>
            </Card.Header>
            <Card.Body>
              <Form.Group className="mb-3">
                <Form.Label>Category</Form.Label>
                <Form.Select 
                  value={filters.category} 
                  onChange={(e) => handleFilterChange('category', e.target.value)}
                >
                  <option value="">All Categories</option>
                  <option value="men">Men</option>
                  <option value="women">Women</option>
                  <option value="kids">Kids</option>
                  <option value="electronics">Electronics</option>
                  <option value="home">Home</option>
                </Form.Select>
              </Form.Group>

              <Form.Group className="mb-3">
                <Form.Label>Price Range</Form.Label>
                <Row>
                  <Col>
                    <Form.Control
                      type="number"
                      placeholder="Min"
                      value={filters.minPrice}
                      onChange={(e) => handleFilterChange('minPrice', e.target.value)}
                    />
                  </Col>
                  <Col>
                    <Form.Control
                      type="number"
                      placeholder="Max"
                      value={filters.maxPrice}
                      onChange={(e) => handleFilterChange('maxPrice', e.target.value)}
                    />
                  </Col>
                </Row>
              </Form.Group>

              <Form.Group className="mb-3">
                <Form.Label>Sort By</Form.Label>
                <Form.Select
                  value={filters.sort}
                  onChange={(e) => handleFilterChange('sort', e.target.value)}
                >
                  <option value="createdAt">Newest</option>
                  <option value="price_asc">Price: Low to High</option>
                  <option value="price_desc">Price: High to Low</option>
                  <option value="name">Name</option>
                  <option value="rating">Rating</option>
                </Form.Select>
              </Form.Group>
            </Card.Body>
          </Card>
        </Col>

        <Col md={9}>
          {/* Search Bar */}
          <Form.Group className="mb-4">
            <Form.Control
              type="text"
              placeholder="Search products..."
              value={filters.search}
              onChange={(e) => handleFilterChange('search', e.target.value)}
            />
          </Form.Group>

          {error && <Alert variant="danger">{error}</Alert>}

          {/* Products Grid */}
          <Row>
            {products.map(product => (
              <Col key={product._id} sm={6} md={4} lg={3} className="mb-4">
                <Card className="h-100 product-card">
                  <Link to={`/product/${product._id}`} style={{ textDecoration: 'none', color: 'inherit' }}>
                    <Card.Img 
                      variant="top" 
                      src={product.image} 
                      style={{ height: '200px', objectFit: 'cover' }}
                    />
                  </Link>
                  <Card.Body className="d-flex flex-column">
                    <Link to={`/product/${product._id}`} style={{ textDecoration: 'none', color: 'inherit' }}>
                      <Card.Title className="h6">{product.name}</Card.Title>
                    </Link>
                    <div className="mt-auto">
                      <div className="d-flex justify-content-between align-items-center mb-2">
                        <span className="h5 text-primary">₹{product.price}</span>
                        {product.oldPrice && (
                          <span className="text-muted text-decoration-line-through">
                            ₹{product.oldPrice}
                          </span>
                        )}
                      </div>
                      <div className="d-flex gap-2">
                        <Button 
                          variant="primary" 
                          size="sm"
                          onClick={() => addToCart(product)}
                          disabled={product.stock === 0}
                          className="flex-fill"
                        >
                          {product.stock === 0 ? 'Out of Stock' : 'Add to Cart'}
                        </Button>
                        <Button
                          variant={isInWishlist(product._id) ? "success" : "outline-secondary"}
                          size="sm"
                          onClick={() => addToWishlist(product)}
                          disabled={isInWishlist(product._id)}
                        >
                          ♥
                        </Button>
                      </div>
                    </div>
                  </Card.Body>
                </Card>
              </Col>
            ))}
          </Row>

          {products.length === 0 && !loading && (
            <div className="text-center my-5">
              <h4>No products found</h4>
              <p>Try adjusting your filters</p>
            </div>
          )}
        </Col>
      </Row>
    </Container>
  );
};

export default Shop;