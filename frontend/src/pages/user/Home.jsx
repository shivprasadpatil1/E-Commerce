import React, { useState, useEffect } from 'react';
import { Container, Row, Col, Card, Button, Carousel, Badge } from 'react-bootstrap';
import { Link } from 'react-router-dom';
import { FaShoppingBag, FaShippingFast, FaShieldAlt, FaHeadset, FaArrowRight, FaHeart } from 'react-icons/fa';
import API from '../../services/api';
import { useCart } from '../../context/CartContext';
import { useWishlist } from '../../context/WishlistContext';
import { useAuth } from '../../context/AuthContext';
import './Home.css';

const Home = () => {
  const [featuredProducts, setFeaturedProducts] = useState([]);
  const [newArrivals, setNewArrivals] = useState([]);
  const [loading, setLoading] = useState(true);
  const { addToCart } = useCart();
  const { addToWishlist, isInWishlist, removeFromWishlist } = useWishlist();
  const { user } = useAuth();

  useEffect(() => {
    fetchHomeData();
  }, []);

  const fetchHomeData = async () => {
    try {
      setLoading(true);
      const [featuredRes, newArrivalsRes] = await Promise.all([
        API.get('/products?featured=true&limit=8'),
        API.get('/products?sort=createdAt&limit=6')
      ]);

      setFeaturedProducts(featuredRes.data.products || []);
      setNewArrivals(newArrivalsRes.data.products || []);
    } catch (error) {
      console.error('Failed to fetch home data:', error);
    } finally {
      setLoading(false);
    }
  };

  const heroSlides = [
    {
      id: 1,
      title: "Summer Collection 2024",
      subtitle: "Discover the latest trends in fashion",
      image: "https://images.unsplash.com/photo-1441986300917-64674bd600d8?w=1200",
      buttonText: "Shop Now",
      link: "/shop"
    },
    {
      id: 2,
      title: "Up to 50% Off",
      subtitle: "Special discounts on selected items",
      image: "https://images.unsplash.com/photo-1607082350899-7e105aa886ae?w=1200",
      buttonText: "View Deals",
      link: "/shop?discount=true"
    },
    {
      id: 3,
      title: "New Arrivals",
      subtitle: "Fresh styles just for you",
      image: "https://images.unsplash.com/photo-1558769132-cb25c5c2b241?w=1200",
      buttonText: "Explore",
      link: "/shop?new=true"
    }
  ];

  const features = [
    {
      icon: <FaShippingFast />,
      title: "Free Shipping",
      description: "Free delivery on orders above ₹499"
    },
    {
      icon: <FaShieldAlt />,
      title: "Secure Payment",
      description: "100% secure payment processing"
    },
    {
      icon: <FaHeadset />,
      title: "24/7 Support",
      description: "Round-the-clock customer support"
    },
    {
      icon: <FaShoppingBag />,
      title: "Easy Returns",
      description: "30-day return policy"
    }
  ];

  const categories = [
    {
      name: "Men's Fashion",
      image: "https://images.unsplash.com/photo-1617137968427-85924c800a22?w=400",
      link: "/shop/men",
      items: "100+ Products"
    },
    {
      name: "Women's Fashion",
      image: "https://images.unsplash.com/photo-1487412720507-e7ab37603c6f?w=400",
      link: "/shop/women",
      items: "150+ Products"
    },
    {
      name: "Kids Collection",
      image: "https://images.unsplash.com/photo-1581338834647-b0fb40704e21?w=400",
      link: "/shop/kids",
      items: "80+ Products"
    },
    {
      name: "Electronics",
      image: "https://images.unsplash.com/photo-1565849904461-04a58ad377e0?w=400",
      link: "/shop/electronics",
      items: "50+ Products"
    }
  ];

  const handleAddToCart = (product) => {
    addToCart(product);
  };

  const handleWishlistToggle = (product) => {
    if (isInWishlist(product._id)) {
      removeFromWishlist(product._id);
    } else {
      addToWishlist(product);
    }
  };

  const ProductCard = ({ product }) => (
    <Card className="product-card h-100">
      <div className="product-image-container">
        <Link to={`/product/${product._id}`}>
          <Card.Img 
            variant="top" 
            src={product.image} 
            className="product-image"
          />
        </Link>
        <div className="product-actions">
          <Button
            variant="outline-primary"
            size="sm"
            className="action-btn"
            onClick={() => handleAddToCart(product)}
            disabled={product.stock === 0}
          >
            <FaShoppingBag />
          </Button>
          <Button
            variant={isInWishlist(product._id) ? "danger" : "outline-secondary"}
            size="sm"
            className="action-btn"
            onClick={() => handleWishlistToggle(product)}
            disabled={!user}
          >
            <FaHeart />
          </Button>
        </div>
        {product.featured && (
          <Badge bg="warning" className="featured-badge">Featured</Badge>
        )}
      </div>
      
      <Card.Body className="d-flex flex-column">
        <div className="mb-2">
          <Badge bg="light" text="dark" className="category-badge">
            {product.category}
          </Badge>
        </div>

        <Link to={`/product/${product._id}`} className="text-decoration-none">
          <Card.Title className="product-title">{product.name}</Card.Title>
        </Link>

        <Card.Text className="text-muted small flex-grow-1">
          {product.description.length > 80 
            ? `${product.description.substring(0, 80)}...` 
            : product.description
          }
        </Card.Text>

        <div className="mt-auto">
          <div className="price-section mb-2">
            <span className="current-price">₹{product.price}</span>
            {product.oldPrice && (
              <span className="old-price">₹{product.oldPrice}</span>
            )}
          </div>

          <div className="rating mb-2">
            <span className="text-warning">
              {'★'.repeat(Math.floor(product.averageRating || 4))}
              {'☆'.repeat(5 - Math.floor(product.averageRating || 4))}
            </span>
            <small className="text-muted ms-1">({product.ratings?.length || 0})</small>
          </div>

          <Button
            variant="primary"
            size="sm"
            className="w-100"
            onClick={() => handleAddToCart(product)}
            disabled={product.stock === 0}
          >
            {product.stock === 0 ? 'Out of Stock' : 'Add to Cart'}
          </Button>
        </div>
      </Card.Body>
    </Card>
  );

  if (loading) {
    return (
      <Container className="my-5 text-center">
        <div className="spinner-border text-primary" role="status">
          <span className="visually-hidden">Loading...</span>
        </div>
      </Container>
    );
  }

  return (
    <div className="home-page">
      {/* Hero Carousel */}
      <section className="hero-section">
        <Carousel fade controls indicators className="hero-carousel">
          {heroSlides.map((slide) => (
            <Carousel.Item key={slide.id}>
              <div 
                className="hero-slide"
                style={{ backgroundImage: `url(${slide.image})` }}
              >
                <div className="hero-overlay">
                  <Container>
                    <Row className="align-items-center min-vh-60">
                      <Col lg={6}>
                        <div className="hero-content">
                          <h1 className="hero-title">{slide.title}</h1>
                          <p className="hero-subtitle">{slide.subtitle}</p>
                          <Button 
                            as={Link} 
                            to={slide.link}
                            variant="primary" 
                            size="lg"
                            className="hero-btn"
                          >
                            {slide.buttonText}
                            <FaArrowRight className="ms-2" />
                          </Button>
                        </div>
                      </Col>
                    </Row>
                  </Container>
                </div>
              </div>
            </Carousel.Item>
          ))}
        </Carousel>
      </section>

      {/* Features Section */}
      <section className="features-section py-5">
        <Container>
          <Row className="g-4">
            {features.map((feature, index) => (
              <Col md={3} sm={6} key={index}>
                <div className="feature-item text-center">
                  <div className="feature-icon">
                    {feature.icon}
                  </div>
                  <h5 className="feature-title">{feature.title}</h5>
                  <p className="feature-description text-muted">{feature.description}</p>
                </div>
              </Col>
            ))}
          </Row>
        </Container>
      </section>

      {/* Categories Section */}
      <section className="categories-section py-5 bg-light">
        <Container>
          <Row className="mb-5">
            <Col>
              <div className="section-header text-center">
                <h2 className="section-title">Shop by Category</h2>
                <p className="section-subtitle text-muted">
                  Discover products from different categories
                </p>
              </div>
            </Col>
          </Row>
          <Row className="g-4">
            {categories.map((category, index) => (
              <Col lg={3} md={6} key={index}>
                <Card className="category-card h-100">
                  <Link to={category.link}>
                    <Card.Img 
                      variant="top" 
                      src={category.image} 
                      className="category-image"
                    />
                  </Link>
                  <Card.Body className="text-center">
                    <Card.Title>{category.name}</Card.Title>
                    <Card.Text className="text-muted">{category.items}</Card.Text>
                    <Button 
                      as={Link} 
                      to={category.link}
                      variant="outline-primary" 
                      size="sm"
                    >
                      Shop Now
                    </Button>
                  </Card.Body>
                </Card>
              </Col>
            ))}
          </Row>
        </Container>
      </section>

      {/* Featured Products */}
      <section className="featured-products py-5">
        <Container>
          <Row className="mb-5">
            <Col>
              <div className="section-header text-center">
                <h2 className="section-title">Featured Products</h2>
                <p className="section-subtitle text-muted">
                  Handpicked items just for you
                </p>
              </div>
            </Col>
          </Row>
          <Row className="g-4">
            {featuredProducts.map(product => (
              <Col xl={3} lg={4} md={6} key={product._id}>
                <ProductCard product={product} />
              </Col>
            ))}
          </Row>
          {featuredProducts.length === 0 && (
            <div className="text-center py-4">
              <p className="text-muted">No featured products available</p>
              <Button as={Link} to="/shop" variant="primary">
                Browse All Products
              </Button>
            </div>
          )}
        </Container>
      </section>

      {/* New Arrivals */}
      <section className="new-arrivals py-5 bg-light">
        <Container>
          <Row className="mb-5">
            <Col className="d-flex justify-content-between align-items-center">
              <div>
                <h2 className="section-title">New Arrivals</h2>
                <p className="section-subtitle text-muted mb-0">
                  Fresh products added recently
                </p>
              </div>
              <Button as={Link} to="/shop?sort=createdAt" variant="outline-primary">
                View All <FaArrowRight className="ms-1" />
              </Button>
            </Col>
          </Row>
          <Row className="g-4">
            {newArrivals.map(product => (
              <Col xl={2} lg={3} md={4} sm={6} key={product._id}>
                <ProductCard product={product} />
              </Col>
            ))}
          </Row>
        </Container>
      </section>

      {/* CTA Section */}
      <section className="cta-section py-5 text-white">
        <Container>
          <Row className="align-items-center">
            <Col lg={8}>
              <h3 className="cta-title">Ready to Start Shopping?</h3>
              <p className="cta-subtitle mb-0">
                Join thousands of satisfied customers and discover amazing products
              </p>
            </Col>
            <Col lg={4} className="text-lg-end">
              <Button 
                as={Link} 
                to="/shop" 
                variant="light" 
                size="lg"
                className="cta-btn"
              >
                Start Shopping Now
              </Button>
            </Col>
          </Row>
        </Container>
      </section>
    </div>
  );
};

export default Home;