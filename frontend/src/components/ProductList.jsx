// frontend/src/components/ProductList.jsx
import React, { useState, useEffect } from "react";
import { Container, Row, Col, Card, Button, Form, Spinner, Alert } from "react-bootstrap";
import API from "../services/api";

const ProductList = ({ category }) => {
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [totalPages, setTotalPages] = useState(1);

  // ALL filters + pagination stored here
  const [filters, setFilters] = useState({
    category: category || "",
    search: "",
    sort: "createdAt",
    page: 1,
    limit: 12,
  });

  // Update filters when category changes
  useEffect(() => {
    setFilters((prev) => ({ ...prev, category: category || "", page: 1 }));
  }, [category]);

  // Fetch products
  useEffect(() => {
    fetchProducts();
  }, [filters]);

  const fetchProducts = async () => {
    try {
      setLoading(true);

      const res = await API.get("/products", {
        params: filters,
      });

      setProducts(res.data.products || []);
      setTotalPages(res.data.totalPages || 1);
    } catch (err) {
      setError("Failed to load products");
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const handleFilterChange = (key, value) => {
    setFilters((prev) => ({
      ...prev,
      [key]: value,
      page: 1,
    }));
  };

  const handlePageChange = (newPage) => {
    if (newPage < 1 || newPage > totalPages) return;
    setFilters((prev) => ({ ...prev, page: newPage }));
  };

  return (
    <Container className="my-5">
      {/* Search Bar */}
      <Form.Group className="mb-4">
        <Form.Control
          type="text"
          placeholder="Search products..."
          value={filters.search}
          onChange={(e) => handleFilterChange("search", e.target.value)}
        />
      </Form.Group>

      <Row>
        {/* Sidebar */}
        <Col md={3}>
          <Card className="mb-4">
            <Card.Header>
              <h5>Filters</h5>
            </Card.Header>

            <Card.Body>
              {/* Category */}
              <Form.Group className="mb-3">
                <Form.Label>Category</Form.Label>
                <Form.Select
                  value={filters.category}
                  onChange={(e) => handleFilterChange("category", e.target.value)}
                >
                  <option value="">All</option>
                  <option value="men">Men</option>
                  <option value="women">Women</option>
                  <option value="kids">Kids</option>
                  <option value="electronics">Electronics</option>
                  <option value="home">Home</option>
                </Form.Select>
              </Form.Group>

              {/* Sort */}
              <Form.Group className="mb-3">
                <Form.Label>Sort By</Form.Label>
                <Form.Select
                  value={filters.sort}
                  onChange={(e) => handleFilterChange("sort", e.target.value)}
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

        {/* Products */}
        <Col md={9}>
          {error && <Alert variant="danger">{error}</Alert>}
          {loading ? (
            <div className="text-center">
              <Spinner animation="border" />
            </div>
          ) : (
            <Row>
              {products.length === 0 && <h4>No products found</h4>}

              {products.map((product) => (
                <Col key={product._id} sm={6} md={4} lg={3} className="mb-4">
                  <Card className="h-100">
                    <Card.Img
                      variant="top"
                      src={product.image}
                      style={{ height: "200px", objectFit: "cover" }}
                    />

                    <Card.Body className="d-flex flex-column">
                      <Card.Title>{product.name}</Card.Title>

                      <div className="mt-auto">
                        <div className="d-flex justify-content-between mb-2">
                          <span className="h5 text-primary">₹{product.price}</span>
                          {product.oldPrice && (
                            <span className="text-muted text-decoration-line-through">
                              ₹{product.oldPrice}
                            </span>
                          )}
                        </div>

                        <Button variant="primary" size="sm">
                          Add to Cart
                        </Button>
                      </div>
                    </Card.Body>
                  </Card>
                </Col>
              ))}
            </Row>
          )}

          {/* Pagination */}
          {!loading && totalPages > 1 && (
            <div className="d-flex justify-content-center mt-4 gap-3">
              <Button
                variant="secondary"
                disabled={filters.page === 1}
                onClick={() => handlePageChange(filters.page - 1)}
              >
                Previous
              </Button>

              <span className="align-self-center">
                Page {filters.page} of {totalPages}
              </span>

              <Button
                variant="secondary"
                disabled={filters.page === totalPages}
                onClick={() => handlePageChange(filters.page + 1)}
              >
                Next
              </Button>
            </div>
          )}
        </Col>
      </Row>
    </Container>
  );
};

export default ProductList;
