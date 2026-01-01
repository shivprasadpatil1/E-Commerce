import React, { useState, useEffect } from 'react';
import { Container, Row, Col, Card, Button, Form, Alert, Steps } from 'react-bootstrap';
import { useNavigate } from 'react-router-dom';
import { useCart } from '../../../context/CartContext';
import { useAuth } from '../../../context/AuthContext';
import API from '../../../services/api';

const Checkout = () => {
  const { cart, getCartTotal, clearCart } = useCart();
  const { user } = useAuth();
  const navigate = useNavigate();

  const [step, setStep] = useState(1);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  // Form states
  const [shippingAddress, setShippingAddress] = useState({
    street: '',
    city: '',
    state: '',
    postalCode: '',
    country: 'India'
  });

  const [paymentMethod, setPaymentMethod] = useState('razorpay');
  const [order, setOrder] = useState(null);

  const itemsPrice = getCartTotal();
  const taxPrice = itemsPrice * 0.18;
  const shippingPrice = itemsPrice > 500 ? 0 : 50;
  const totalPrice = itemsPrice + taxPrice + shippingPrice;

  // Load Razorpay script
  useEffect(() => {
    const loadRazorpay = () => {
      return new Promise((resolve) => {
        const script = document.createElement('script');
        script.src = 'https://checkout.razorpay.com/v1/checkout.js';
        script.onload = () => resolve(true);
        script.onerror = () => resolve(false);
        document.body.appendChild(script);
      });
    };

    loadRazorpay();
  }, []);

  const handlePayment = async () => {
    setLoading(true);
    setError('');

    try {
      // First create the order in our system
      const orderData = {
        orderItems: cart.map(item => ({
          product: item.product._id,
          name: item.product.name,
          qty: item.quantity,
          price: item.product.price,
          image: item.product.image
        })),
        shippingAddress,
        paymentMethod: 'razorpay',
        itemsPrice,
        taxPrice,
        shippingPrice,
        totalPrice
      };

      const orderResponse = await API.post('/orders', orderData);
      const createdOrder = orderResponse.data;

      // Create Razorpay order
      const paymentResponse = await API.post('/payment/create-order', {
        amount: totalPrice,
        receipt: `order_${createdOrder._id}`
      });

      const { order_id, amount, currency, key } = paymentResponse.data;

      // Razorpay options
      const options = {
        key: key,
        amount: amount,
        currency: currency,
        name: 'Your E-Commerce Store',
        description: `Order #${createdOrder._id}`,
        image: '/logo.png',
        order_id: order_id,
        handler: async function (response) {
          try {
            // Verify payment on our server
            const verifyResponse = await API.post('/payment/verify-payment', {
              razorpay_order_id: response.razorpay_order_id,
              razorpay_payment_id: response.razorpay_payment_id,
              razorpay_signature: response.razorpay_signature,
              orderId: createdOrder._id
            });

            if (verifyResponse.data.success) {
              setOrder(verifyResponse.data.order);
              clearCart();
              setStep(3);
            } else {
              setError('Payment verification failed. Please contact support.');
            }
          } catch (error) {
            console.error('Payment verification error:', error);
            setError('Payment verification failed. Please contact support.');
          }
        },
        prefill: {
          name: user.name,
          email: user.email,
          contact: '' // You can add phone number to user model
        },
        notes: {
          address: 'E-Commerce Store',
          order_id: createdOrder._id
        },
        theme: {
          color: '#3399cc'
        },
        modal: {
          ondismiss: function() {
            setLoading(false);
            setError('Payment was cancelled. Please try again.');
          }
        }
      };

      const razorpay = new window.Razorpay(options);
      razorpay.open();
      
    } catch (error) {
      console.error('Payment error:', error);
      setError(error.response?.data?.message || 'Payment failed. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  const handleCashOnDelivery = async () => {
    setLoading(true);
    setError('');

    try {
      const orderData = {
        orderItems: cart.map(item => ({
          product: item.product._id,
          name: item.product.name,
          qty: item.quantity,
          price: item.product.price,
          image: item.product.image
        })),
        shippingAddress,
        paymentMethod: 'cod',
        itemsPrice,
        taxPrice,
        shippingPrice,
        totalPrice
      };

      const response = await API.post('/orders', orderData);
      setOrder(response.data);
      clearCart();
      setStep(3);
    } catch (error) {
      setError(error.response?.data?.message || 'Failed to create order');
    } finally {
      setLoading(false);
    }
  };

  const handlePaymentSubmit = async (e) => {
    e.preventDefault();
    
    if (paymentMethod === 'razorpay') {
      await handlePayment();
    } else if (paymentMethod === 'cod') {
      await handleCashOnDelivery();
    }
  };

  // ... rest of the component remains same until payment method section

  return (
    <Container className="my-5">
      <Row className="justify-content-center">
        <Col lg={10}>
          {/* Progress Steps */}
          <Card className="mb-4">
            <Card.Body>
              <Steps current={step - 1}>
                <Steps.Step title="Shipping" />
                <Steps.Step title="Payment" />
                <Steps.Step title="Confirmation" />
              </Steps>
            </Card.Body>
          </Card>

          <Row>
            {/* Checkout Form */}
            <Col md={8}>
              <Card>
                <Card.Body>
                  {/* Step 1: Shipping Address - Same as before */}

                  {/* Step 2: Payment Method - Updated */}
                  {step === 2 && (
                    <div>
                      <h4>Payment Method</h4>
                      <Form onSubmit={handlePaymentSubmit}>
                        <Form.Group className="mb-4">
                          <Form.Check
                            type="radio"
                            id="razorpay"
                            name="paymentMethod"
                            label="Credit/Debit Card / UPI / Net Banking"
                            value="razorpay"
                            checked={paymentMethod === 'razorpay'}
                            onChange={(e) => setPaymentMethod(e.target.value)}
                            className="mb-3 p-3 border rounded"
                          />
                          
                          <Form.Check
                            type="radio"
                            id="cod"
                            name="paymentMethod"
                            label="Cash on Delivery"
                            value="cod"
                            checked={paymentMethod === 'cod'}
                            onChange={(e) => setPaymentMethod(e.target.value)}
                            className="p-3 border rounded"
                          />
                        </Form.Group>

                        {paymentMethod === 'razorpay' && (
                          <div className="border p-3 rounded mb-4 bg-light">
                            <h6>Secure Payment</h6>
                            <p className="text-muted mb-0">
                              You will be redirected to Razorpay's secure payment gateway to complete your payment.
                            </p>
                          </div>
                        )}

                        {paymentMethod === 'cod' && (
                          <div className="border p-3 rounded mb-4 bg-light">
                            <h6>Cash on Delivery</h6>
                            <p className="text-muted mb-0">
                              Pay when your order is delivered. Additional ₹20 COD charges may apply.
                            </p>
                          </div>
                        )}

                        <div className="d-flex gap-2">
                          <Button 
                            variant="outline-secondary" 
                            onClick={() => setStep(1)}
                          >
                            Back
                          </Button>
                          <Button 
                            type="submit" 
                            variant="primary" 
                            size="lg"
                            disabled={loading}
                          >
                            {loading ? 'Processing...' : 
                             paymentMethod === 'cod' ? `Place Order (₹${totalPrice.toFixed(2)})` : 
                             `Pay ₹${totalPrice.toFixed(2)}`}
                          </Button>
                        </div>
                      </Form>
                    </div>
                  )}

                  {/* Step 3: Order Confirmation - Same as before */}

                  {error && (
                    <Alert variant="danger" className="mt-3">
                      {error}
                    </Alert>
                  )}
                </Card.Body>
              </Card>
            </Col>

            {/* Order Summary - Same as before */}
          </Row>
        </Col>
      </Row>
    </Container>
  );
};

export default Checkout;