import React, { useState } from 'react';
import { Container, Row, Col, Card, Form, Button, Alert } from 'react-bootstrap';
import { FaPhone, FaEnvelope, FaMapMarkerAlt, FaClock, FaPaperPlane } from 'react-icons/fa';
import { useFormik } from 'formik';
import * as Yup from 'yup';
import './Contact.css';

const Contact = () => {
  const [submitStatus, setSubmitStatus] = useState(null);

  const contactInfo = [
    {
      icon: <FaPhone />,
      title: 'Phone',
      details: '+91 9921328928',
      description: 'Mon to Fri 9am to 6pm'
    },
    {
      icon: <FaEnvelope />,
      title: 'Email',
      details: 'shivprasadpatil398@gmail.com',
      description: 'Send us your query anytime!'
    },
    {
      icon: <FaMapMarkerAlt />,
      title: 'Office',
      details: 'chavdi galli, wadanage',
      description: 'wadanage City, pin 416229'
    },
    {
      icon: <FaClock />,
      title: 'Timing',
      details: '24/7',
      description: ''
    }
  ];

  const faqs = [
    {
      question: 'How can I track my order?',
      answer: 'You can track your order using the tracking number sent to your email. You can also check order status in your account dashboard.'
    },
    {
      question: 'What is your return policy?',
      answer: 'We offer 30-day return policy for all items in original condition. Some items may have specific return conditions.'
    },
    {
      question: 'Do you offer international shipping?',
      answer: 'Currently we ship within India only. We are working on expanding our services internationally.'
    },
    {
      question: 'How can I change my delivery address?',
      answer: 'You can change your delivery address before the order is shipped from your order details page.'
    }
  ];

  const formik = useFormik({
    initialValues: {
      name: '',
      email: '',
      phone: '',
      subject: '',
      message: ''
    },
    validationSchema: Yup.object({
      name: Yup.string().required('Name is required'),
      email: Yup.string().email('Invalid email address').required('Email is required'),
      phone: Yup.string().matches(/^[0-9]+$/, 'Phone number must contain only numbers'),
      subject: Yup.string().required('Subject is required'),
      message: Yup.string().required('Message is required').min(10, 'Message must be at least 10 characters')
    }),
    onSubmit: async (values, { resetForm }) => {
      try {
        // Simulate API call - in real app, you'd send this to your backend
        console.log('Contact form submitted:', values);
        
        // Simulate processing delay
        await new Promise(resolve => setTimeout(resolve, 1000));
        
        setSubmitStatus('success');
        resetForm();
        
        // Reset success message after 5 seconds
        setTimeout(() => setSubmitStatus(null), 5000);
      } catch (error) {
        setSubmitStatus('error');
      }
    }
  });

  return (
    <div className="contact-page">
      {/* Hero Section */}
      <section className="contact-hero py-5">
        <Container>
          <Row className="text-center">
            <Col>
              <h1 className="contact-hero-title">Get In Touch</h1>
              <p className="contact-hero-subtitle">
                We'd love to hear from you. Send us a message and we'll respond as soon as possible.
              </p>
            </Col>
          </Row>
        </Container>
      </section>

      <Container>
        {/* Contact Information */}
        <section className="contact-info-section py-5">
          <Row className="g-4">
            {contactInfo.map((info, index) => (
              <Col lg={3} md={6} key={index}>
                <Card className="contact-info-card text-center h-100">
                  <Card.Body>
                    <div className="contact-icon">
                      {info.icon}
                    </div>
                    <h5 className="contact-info-title">{info.title}</h5>
                    <p className="contact-info-detail">{info.details}</p>
                    <p className="contact-info-description text-muted">{info.description}</p>
                  </Card.Body>
                </Card>
              </Col>
            ))}
          </Row>
        </section>

        <Row className="py-5 justify-content-center">
          {/* Contact Form */}
          <Col lg={10} className="mb-5">
            <Card className="contact-form-card">
              <Card.Header>
                <h3 className="mb-0">Send us a Message</h3>
              </Card.Header>
              <Card.Body>
                {submitStatus === 'success' && (
                  <Alert variant="success" className="mb-4">
                    <strong>Thank you!</strong> Your message has been sent successfully. We'll get back to you soon.
                  </Alert>
                )}

                {submitStatus === 'error' && (
                  <Alert variant="danger" className="mb-4">
                    <strong>Error!</strong> There was a problem sending your message. Please try again.
                  </Alert>
                )}

                <Form onSubmit={formik.handleSubmit}>
                  <Row>
                    <Col md={6}>
                      <Form.Group className="mb-3">
                        <Form.Label>Full Name *</Form.Label>
                        <Form.Control
                          type="text"
                          name="name"
                          placeholder="Enter your full name"
                          value={formik.values.name}
                          onChange={formik.handleChange}
                          onBlur={formik.handleBlur}
                          isInvalid={formik.touched.name && formik.errors.name}
                        />
                        <Form.Control.Feedback type="invalid">
                          {formik.errors.name}
                        </Form.Control.Feedback>
                      </Form.Group>
                    </Col>
                    <Col md={6}>
                      <Form.Group className="mb-3">
                        <Form.Label>Email Address *</Form.Label>
                        <Form.Control
                          type="email"
                          name="email"
                          placeholder="Enter your email"
                          value={formik.values.email}
                          onChange={formik.handleChange}
                          onBlur={formik.handleBlur}
                          isInvalid={formik.touched.email && formik.errors.email}
                        />
                        <Form.Control.Feedback type="invalid">
                          {formik.errors.email}
                        </Form.Control.Feedback>
                      </Form.Group>
                    </Col>
                  </Row>

                  <Row>
                    <Col md={6}>
                      <Form.Group className="mb-3">
                        <Form.Label>Phone Number</Form.Label>
                        <Form.Control
                          type="tel"
                          name="phone"
                          placeholder="Enter your phone number"
                          value={formik.values.phone}
                          onChange={formik.handleChange}
                          onBlur={formik.handleBlur}
                          isInvalid={formik.touched.phone && formik.errors.phone}
                        />
                        <Form.Control.Feedback type="invalid">
                          {formik.errors.phone}
                        </Form.Control.Feedback>
                      </Form.Group>
                    </Col>
                    <Col md={6}>
                      <Form.Group className="mb-3">
                        <Form.Label>Subject *</Form.Label>
                        <Form.Control
                          type="text"
                          name="subject"
                          placeholder="What is this regarding?"
                          value={formik.values.subject}
                          onChange={formik.handleChange}
                          onBlur={formik.handleBlur}
                          isInvalid={formik.touched.subject && formik.errors.subject}
                        />
                        <Form.Control.Feedback type="invalid">
                          {formik.errors.subject}
                        </Form.Control.Feedback>
                      </Form.Group>
                    </Col>
                  </Row>

                  <Form.Group className="mb-4">
                    <Form.Label>Message *</Form.Label>
                    <Form.Control
                      as="textarea"
                      rows={6}
                      name="message"
                      placeholder="Tell us how we can help you..."
                      value={formik.values.message}
                      onChange={formik.handleChange}
                      onBlur={formik.handleBlur}
                      isInvalid={formik.touched.message && formik.errors.message}
                    />
                    <Form.Control.Feedback type="invalid">
                      {formik.errors.message}
                    </Form.Control.Feedback>
                  </Form.Group>

                  <Button 
                    type="submit" 
                    variant="primary" 
                    size="lg"
                    disabled={formik.isSubmitting}
                    className="submit-btn"
                  >
                    {formik.isSubmitting ? (
                      <>
                        <span className="spinner-border spinner-border-sm me-2" role="status" aria-hidden="true"></span>
                        Sending...
                      </>
                    ) : (
                      <>
                        <FaPaperPlane className="me-2" />
                        Send Message
                      </>
                    )}
                  </Button>
                </Form>
              </Card.Body>
            </Card>
          </Col>

         
        </Row>

    {/* Map Section */}
<section className="map-section py-5">
  <Row className="justify-content-center">
    <Col lg={10}>
      <Card>
        <Card.Header>
          <h4 className="mb-0">Find Us Here</h4>
        </Card.Header>

        <Card.Body className="p-0">
          <iframe
            src="https://www.google.com/maps/embed?pb=!1m14!1m12!1m3!1d238.8069463072909!2d74.21733207335159!3d16.73128495083793!2m3!1f0!2f0!3f0!3m2!1i1024!2i768!4f13.1!5e0!3m2!1sen!2sin!4v1766923474066!5m2!1sen!2sin"
            width="100%"
            height="400"
            style={{ border: 0 }}
            allowFullScreen=""
            loading="lazy"
            referrerPolicy="no-referrer-when-downgrade"
            title="Office Location"
          ></iframe>
        </Card.Body>
      </Card>
    </Col>
  </Row>
</section>

      </Container>
    </div>
  );
};

export default Contact;