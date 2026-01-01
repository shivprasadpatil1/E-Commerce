import React, { useState, useEffect } from "react";
import {
  Container,
  Row,
  Col,
  Card,
  Table,
  Button,
  Badge,
  Form,
  Modal,
  Alert,
} from "react-bootstrap";
import { Formik, Field, ErrorMessage } from "formik";
import * as Yup from "yup";
import API from "../../services/api";

const AdminProducts = () => {
  const [products, setProducts] = useState([]);
  const [showModal, setShowModal] = useState(false);
  const [editingProduct, setEditingProduct] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  useEffect(() => {
    fetchProducts();
  }, []);

  const fetchProducts = async () => {
    try {
      setLoading(true);
      const res = await API.get("/products?limit=1000");
      setProducts(res.data.products);
    } catch (error) {
      setError("Failed to fetch products");
    } finally {
      setLoading(false);
    }
  };

  const productSchema = Yup.object().shape({
    name: Yup.string().required("Product name is required"),
    description: Yup.string().required("Description is required"),
    price: Yup.number()
      .positive("Price must be positive")
      .required("Price is required"),
    oldPrice: Yup.number().positive("Price must be positive").nullable(),
    category: Yup.string().required("Category is required"),
    image: Yup.string()
      .url("Must be a valid URL")
      .required("Image URL is required"),
    stock: Yup.number().integer().min(0).required("Stock is required"),
    brand: Yup.string(),
    featured: Yup.boolean(),
  });

  const handleSubmit = async (values, { setSubmitting, resetForm }) => {
    try {
      setError("");
      setSuccess("");

      if (editingProduct) {
        await API.put(`/products/${editingProduct._id}`, values);
        setSuccess("Product updated successfully");
      } else {
        await API.post("/products", values);
        setSuccess("Product created successfully");
      }

      resetForm();
      setShowModal(false);
      setEditingProduct(null);
      fetchProducts();
    } catch (error) {
      setError(error.response?.data?.message || "Failed to save product");
    } finally {
      setSubmitting(false);
    }
  };

  const handleEdit = (product) => {
    setEditingProduct(product);
    setShowModal(true);
  };

  const handleDelete = async (productId) => {
    if (window.confirm("Are you sure you want to delete this product?")) {
      try {
        await API.delete(`/products/${productId}`);
        setSuccess("Product deleted successfully");
        fetchProducts();
      } catch (error) {
        setError("Failed to delete product");
      }
    }
  };

  const handleCloseModal = () => {
    setShowModal(false);
    setEditingProduct(null);
  };

  const categories = ["men", "women", "kids", "electronics", "home"];

  return (
    <Container fluid className="p-4">
      <Row className="mb-4">
        <Col>
          <h2>Products Management</h2>
        </Col>
        <Col className="text-end">
          <Button onClick={() => setShowModal(true)}>
            <i className="fas fa-plus me-2"></i>
            Add Product
          </Button>
        </Col>
      </Row>

      {error && <Alert variant="danger">{error}</Alert>}
      {success && <Alert variant="success">{success}</Alert>}

      <Card>
        <Card.Body>
          {loading ? (
            <div className="text-center py-4">Loading products...</div>
          ) : (
            <div className="table-responsive">
              <Table striped hover>
                <thead>
                  <tr>
                    <th>Image</th>
                    <th>Name</th>
                    <th>Category</th>
                    <th>Price</th>
                    <th>Stock</th>
                    <th>Status</th>
                    <th>Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {products.map((product) => (
                    <tr key={product._id}>
                      <td>
                        <img
                          src={product.image}
                          alt={product.name}
                          style={{
                            width: "50px",
                            height: "50px",
                            objectFit: "cover",
                          }}
                          className="rounded"
                        />
                      </td>
                      <td>
                        <div>
                          <strong>{product.name}</strong>
                          {product.featured && (
                            <Badge bg="warning" className="ms-2">
                              Featured
                            </Badge>
                          )}
                        </div>
                        <small className="text-muted">{product.brand}</small>
                      </td>
                      <td>
                        <Badge bg="secondary">{product.category}</Badge>
                      </td>
                      <td>
                        <div>₹{product.price}</div>
                        {product.oldPrice && (
                          <small className="text-muted text-decoration-line-through">
                            ₹{product.oldPrice}
                          </small>
                        )}
                      </td>
                      <td>
                        <Badge
                          bg={
                            product.stock > 10
                              ? "success"
                              : product.stock > 0
                              ? "warning"
                              : "danger"
                          }
                        >
                          {product.stock} in stock
                        </Badge>
                      </td>
                      <td>
                        <Badge bg={product.active ? "success" : "secondary"}>
                          {product.active ? "Active" : "Inactive"}
                        </Badge>
                      </td>
                      <td>
                        <div className="d-flex gap-2">
                          <Button
                            variant="outline-primary"
                            size="sm"
                            onClick={() => handleEdit(product)}
                          >
                            <i className="fas fa-edit"></i>
                          </Button>
                          <Button
                            variant="outline-danger"
                            size="sm"
                            onClick={() => handleDelete(product._id)}
                          >
                            <i className="fas fa-trash"></i>
                          </Button>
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

      {/* Product Modal */}
      <Modal show={showModal} onHide={handleCloseModal} size="lg">
        <Modal.Header closeButton>
          <Modal.Title>
            {editingProduct ? "Edit Product" : "Add New Product"}
          </Modal.Title>
        </Modal.Header>
        <Formik
          initialValues={{
            name: editingProduct?.name || "",
            description: editingProduct?.description || "",
            price: editingProduct?.price || "",
            oldPrice: editingProduct?.oldPrice || "",
            category: editingProduct?.category || "",
            image: editingProduct?.image || "",
            images: editingProduct?.images || [],
            stock: editingProduct?.stock || 0,
            brand: editingProduct?.brand || "",
            featured: editingProduct?.featured || false,
            active: editingProduct?.active ?? true,
          }}
          validationSchema={productSchema}
          onSubmit={handleSubmit}
          enableReinitialize
        >
          {({ handleSubmit, isSubmitting, values, setFieldValue }) => (
            <Form onSubmit={handleSubmit}>
              <Modal.Body>
                <Row>
                  <Col md={6}>
                    <Form.Group className="mb-3">
                      <Form.Label>Product Name *</Form.Label>
                      <Field name="name" as={Form.Control} />
                      <ErrorMessage
                        name="name"
                        component="div"
                        className="text-danger small"
                      />
                    </Form.Group>
                  </Col>
                  <Col md={6}>
                    <Form.Group className="mb-3">
                      <Form.Label>Brand</Form.Label>
                      <Field name="brand" as={Form.Control} />
                    </Form.Group>
                  </Col>
                </Row>

                <Form.Group className="mb-3">
                  <Form.Label>Description *</Form.Label>
                  <Field name="description">
                    {({ field }) => (
                      <Form.Control as="textarea" rows={3} {...field} />
                    )}
                  </Field>
                  <ErrorMessage
                    name="description"
                    component="div"
                    className="text-danger small"
                  />
                </Form.Group>

                <Row>
                  <Col md={4}>
                    <Form.Group className="mb-3">
                      <Form.Label>Price (₹) *</Form.Label>
                      <Field name="price" type="number" as={Form.Control} />
                      <ErrorMessage
                        name="price"
                        component="div"
                        className="text-danger small"
                      />
                    </Form.Group>
                  </Col>
                  <Col md={4}>
                    <Form.Group className="mb-3">
                      <Form.Label>Old Price (₹)</Form.Label>
                      <Field name="oldPrice" type="number" as={Form.Control} />
                    </Form.Group>
                  </Col>
                  <Col md={4}>
                    <Form.Group className="mb-3">
                      <Form.Label>Stock *</Form.Label>
                      <Field name="stock" type="number" as={Form.Control} />
                      <ErrorMessage
                        name="stock"
                        component="div"
                        className="text-danger small"
                      />
                    </Form.Group>
                  </Col>
                </Row>

                <Row>
                  <Col md={6}>
                    <Form.Group className="mb-3">
                      <Form.Label>Category *</Form.Label>
                      <Field
                        name="category"
                        as="select"
                        className="form-control"
                      >
                        <option value="">Select Category</option>
                        {categories.map((cat) => (
                          <option key={cat} value={cat}>
                            {cat.charAt(0).toUpperCase() + cat.slice(1)}
                          </option>
                        ))}
                      </Field>
                      <ErrorMessage
                        name="category"
                        component="div"
                        className="text-danger small"
                      />
                    </Form.Group>
                  </Col>
                  <Col md={6}>
                    <Form.Group className="mb-3">
                      <Form.Label>Image URL *</Form.Label>
                      <Field name="image" as={Form.Control} />
                      <ErrorMessage
                        name="image"
                        component="div"
                        className="text-danger small"
                      />
                    </Form.Group>
                  </Col>
                </Row>

                <Row>
                  <Col md={6}>
                    <Form.Group className="mb-3">
                      <Field
                        name="featured"
                        type="checkbox"
                        as={Form.Check}
                        label="Featured Product"
                      />
                    </Form.Group>
                  </Col>
                  <Col md={6}>
                    <Form.Group className="mb-3">
                      <Field
                        name="active"
                        type="checkbox"
                        as={Form.Check}
                        label="Active Product"
                      />
                    </Form.Group>
                  </Col>
                </Row>
              </Modal.Body>
              <Modal.Footer>
                <Button variant="secondary" onClick={handleCloseModal}>
                  Cancel
                </Button>
                <Button variant="primary" type="submit" disabled={isSubmitting}>
                  {isSubmitting
                    ? "Saving..."
                    : editingProduct
                    ? "Update Product"
                    : "Create Product"}
                </Button>
              </Modal.Footer>
            </Form>
          )}
        </Formik>
      </Modal>
    </Container>
  );
};

export default AdminProducts;
