import React from 'react';
import { Card, Button, Badge } from 'react-bootstrap';
import { Link } from 'react-router-dom';
import { useCart } from '../../context/CartContext';
import { useWishlist } from '../../context/WishlistContext';
import { useAuth } from '../../context/AuthContext';
import './ProductCard.css';

const ProductCard = ({ product }) => {
  const { addToCart } = useCart();
  const { addToWishlist, removeFromWishlist, isInWishlist } = useWishlist();
  const { user } = useAuth();

  const handleAddToCart = () => {
    addToCart(product);
  };

  const handleWishlistToggle = () => {
    if (isInWishlist(product._id)) {
      removeFromWishlist(product._id);
    } else {
      addToWishlist(product);
    }
  };

  const isProductInWishlist = isInWishlist(product._id);

  return (
    <Card className="product-card h-100">
      <Link to={`/product/${product._id}`}>
        <Card.Img 
          variant="top" 
          src={product.image} 
          className="product-image"
        />
      </Link>
      
      <Card.Body className="d-flex flex-column">
        <div className="mb-2">
          <Badge bg="secondary" className="mb-2">{product.category}</Badge>
          {product.featured && (
            <Badge bg="warning" className="ms-1">Featured</Badge>
          )}
        </div>

        <Link to={`/product/${product._id}`} className="text-decoration-none">
          <Card.Title className="product-title">{product.name}</Card.Title>
        </Link>

        <Card.Text className="text-muted small flex-grow-1">
          {product.description.length > 100 
            ? `${product.description.substring(0, 100)}...` 
            : product.description
          }
        </Card.Text>

        <div className="mt-auto">
          <div className="price-section mb-3">
            <span className="current-price">₹{product.price}</span>
            {product.oldPrice && (
              <span className="old-price">₹{product.oldPrice}</span>
            )}
          </div>

          <div className="stock-info mb-3">
            {product.stock > 0 ? (
              <span className="text-success">
                {product.stock > 10 ? 'In Stock' : `Only ${product.stock} left`}
              </span>
            ) : (
              <span className="text-danger">Out of Stock</span>
            )}
          </div>

          <div className="actions d-flex gap-2">
            <Button
              variant="primary"
              size="sm"
              className="flex-fill"
              onClick={handleAddToCart}
              disabled={product.stock === 0}
            >
              {product.stock === 0 ? 'Out of Stock' : 'Add to Cart'}
            </Button>
            
            <Button
              variant={isProductInWishlist ? "danger" : "outline-secondary"}
              size="sm"
              onClick={handleWishlistToggle}
              disabled={!user}
              title={user ? "Add to wishlist" : "Login to add to wishlist"}
            >
              ♥
            </Button>
          </div>

          {!user && (
            <small className="text-muted d-block mt-2">
              Login to use wishlist
            </small>
          )}
        </div>
      </Card.Body>
    </Card>
  );
};

export default ProductCard;