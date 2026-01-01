const nodemailer = require('nodemailer');

// Create transporter
const transporter = nodemailer.createTransport({
  host: process.env.SMTP_HOST || 'smtp.gmail.com',
  port: process.env.SMTP_PORT || 587,
  secure: false,
  auth: {
    user: process.env.SMTP_USER,
    pass: process.env.SMTP_PASS
  }
});

// Verify transporter configuration
transporter.verify(function (error, success) {
  if (error) {
    console.error('SMTP configuration error:', error);
  } else {
    console.log('SMTP server is ready to take our messages');
  }
});

// Email templates
const emailTemplates = {
  orderConfirmation: (order, user) => `
    <!DOCTYPE html>
    <html>
    <head>
      <style>
        body { font-family: Arial, sans-serif; line-height: 1.6; color: #333; }
        .container { max-width: 600px; margin: 0 auto; padding: 20px; }
        .header { background: #007bff; color: white; padding: 20px; text-align: center; }
        .content { background: #f9f9f9; padding: 20px; }
        .order-details { background: white; padding: 15px; border-radius: 5px; margin: 15px 0; }
        .footer { text-align: center; padding: 20px; color: #666; font-size: 12px; }
        .product-row { display: flex; justify-content: space-between; margin: 10px 0; }
      </style>
    </head>
    <body>
      <div class="container">
        <div class="header">
          <h1>Order Confirmation</h1>
          <p>Thank you for your purchase!</p>
        </div>
        
        <div class="content">
          <h2>Hello ${user.name},</h2>
          <p>Your order has been confirmed and is being processed.</p>
          
          <div class="order-details">
            <h3>Order Details</h3>
            <p><strong>Order ID:</strong> #${order._id}</p>
            <p><strong>Order Date:</strong> ${new Date(order.createdAt).toLocaleDateString()}</p>
            <p><strong>Payment Method:</strong> ${order.paymentMethod}</p>
            <p><strong>Status:</strong> ${order.isPaid ? 'Paid' : 'Pending Payment'}</p>
            
            <h4>Shipping Address:</h4>
            <p>
              ${order.shippingAddress.street}<br>
              ${order.shippingAddress.city}, ${order.shippingAddress.state}<br>
              ${order.shippingAddress.postalCode}, ${order.shippingAddress.country}
            </p>
            
            <h4>Order Items:</h4>
            ${order.orderItems.map(item => `
              <div class="product-row">
                <span>${item.name} (Qty: ${item.qty})</span>
                <span>₹${(item.price * item.qty).toFixed(2)}</span>
              </div>
            `).join('')}
            
            <hr>
            <div class="product-row">
              <strong>Total Amount:</strong>
              <strong>₹${order.totalPrice.toFixed(2)}</strong>
            </div>
          </div>
          
          <p>You can track your order status from your account dashboard.</p>
          <p>If you have any questions, please contact our support team.</p>
        </div>
        
        <div class="footer">
          <p>&copy; ${new Date().getFullYear()} Your E-Commerce Store. All rights reserved.</p>
        </div>
      </div>
    </body>
    </html>
  `,

  orderShipped: (order, user, trackingNumber) => `
    <!DOCTYPE html>
    <html>
    <head>
      <style>
        body { font-family: Arial, sans-serif; line-height: 1.6; color: #333; }
        .container { max-width: 600px; margin: 0 auto; padding: 20px; }
        .header { background: #28a745; color: white; padding: 20px; text-align: center; }
        .content { background: #f9f9f9; padding: 20px; }
        .tracking-info { background: white; padding: 15px; border-radius: 5px; margin: 15px 0; }
        .footer { text-align: center; padding: 20px; color: #666; font-size: 12px; }
      </style>
    </head>
    <body>
      <div class="container">
        <div class="header">
          <h1>Your Order Has Shipped!</h1>
        </div>
        
        <div class="content">
          <h2>Hello ${user.name},</h2>
          <p>Great news! Your order has been shipped and is on its way to you.</p>
          
          <div class="tracking-info">
            <h3>Shipping Information</h3>
            <p><strong>Order ID:</strong> #${order._id}</p>
            ${trackingNumber ? `<p><strong>Tracking Number:</strong> ${trackingNumber}</p>` : ''}
            <p><strong>Estimated Delivery:</strong> 3-5 business days</p>
          </div>
          
          <p>You can track your order using the tracking number provided above.</p>
          <p>Thank you for shopping with us!</p>
        </div>
        
        <div class="footer">
          <p>&copy; ${new Date().getFullYear()} Your E-Commerce Store. All rights reserved.</p>
        </div>
      </div>
    </body>
    </html>
  `,

  welcomeEmail: (user) => `
    <!DOCTYPE html>
    <html>
    <head>
      <style>
        body { font-family: Arial, sans-serif; line-height: 1.6; color: #333; }
        .container { max-width: 600px; margin: 0 auto; padding: 20px; }
        .header { background: #ff6b6b; color: white; padding: 20px; text-align: center; }
        .content { background: #f9f9f9; padding: 20px; }
        .footer { text-align: center; padding: 20px; color: #666; font-size: 12px; }
      </style>
    </head>
    <body>
      <div class="container">
        <div class="header">
          <h1>Welcome to Our Store!</h1>
        </div>
        
        <div class="content">
          <h2>Hello ${user.name},</h2>
          <p>Thank you for registering with our e-commerce store. We're excited to have you as a customer!</p>
          
          <p>With your account, you can:</p>
          <ul>
            <li>Track your orders</li>
            <li>Save items to your wishlist</li>
            <li>Get exclusive offers and discounts</li>
            <li>Manage your addresses</li>
          </ul>
          
          <p>Start shopping now and discover our amazing products!</p>
          
          <p style="text-align: center;">
            <a href="${process.env.FRONTEND_URL}/shop" style="background: #007bff; color: white; padding: 10px 20px; text-decoration: none; border-radius: 5px;">Start Shopping</a>
          </p>
        </div>
        
        <div class="footer">
          <p>&copy; ${new Date().getFullYear()} Your E-Commerce Store. All rights reserved.</p>
        </div>
      </div>
    </body>
    </html>
  `
};

// Email sending functions
const sendEmail = async (to, subject, html) => {
  try {
    const mailOptions = {
      from: `"E-Commerce Store" <${process.env.SMTP_USER}>`,
      to,
      subject,
      html
    };

    const result = await transporter.sendMail(mailOptions);
    console.log('Email sent successfully:', result.messageId);
    return { success: true, messageId: result.messageId };
  } catch (error) {
    console.error('Email sending error:', error);
    return { success: false, error: error.message };
  }
};

const sendOrderConfirmation = async (order, user) => {
  const subject = `Order Confirmation - #${order._id}`;
  const html = emailTemplates.orderConfirmation(order, user);
  return await sendEmail(user.email, subject, html);
};

const sendOrderShipped = async (order, user, trackingNumber = null) => {
  const subject = `Your Order Has Shipped - #${order._id}`;
  const html = emailTemplates.orderShipped(order, user, trackingNumber);
  return await sendEmail(user.email, subject, html);
};

const sendWelcomeEmail = async (user) => {
  const subject = 'Welcome to Our E-Commerce Store!';
  const html = emailTemplates.welcomeEmail(user);
  return await sendEmail(user.email, subject, html);
};

const sendPasswordResetEmail = async (user, resetToken) => {
  const resetUrl = `${process.env.FRONTEND_URL}/reset-password?token=${resetToken}`;
  
  const html = `
    <!DOCTYPE html>
    <html>
    <head>
      <style>
        body { font-family: Arial, sans-serif; line-height: 1.6; color: #333; }
        .container { max-width: 600px; margin: 0 auto; padding: 20px; }
        .header { background: #dc3545; color: white; padding: 20px; text-align: center; }
        .content { background: #f9f9f9; padding: 20px; }
        .footer { text-align: center; padding: 20px; color: #666; font-size: 12px; }
      </style>
    </head>
    <body>
      <div class="container">
        <div class="header">
          <h1>Password Reset Request</h1>
        </div>
        
        <div class="content">
          <h2>Hello ${user.name},</h2>
          <p>You requested to reset your password. Click the button below to create a new password:</p>
          
          <p style="text-align: center;">
            <a href="${resetUrl}" style="background: #007bff; color: white; padding: 10px 20px; text-decoration: none; border-radius: 5px; display: inline-block;">
              Reset Password
            </a>
          </p>
          
          <p>This link will expire in 1 hour for security reasons.</p>
          <p>If you didn't request this reset, please ignore this email.</p>
        </div>
        
        <div class="footer">
          <p>&copy; ${new Date().getFullYear()} Your E-Commerce Store. All rights reserved.</p>
        </div>
      </div>
    </body>
    </html>
  `;

  return await sendEmail(user.email, 'Password Reset Request', html);
};

module.exports = {
  sendEmail,
  sendOrderConfirmation,
  sendOrderShipped,
  sendWelcomeEmail,
  sendPasswordResetEmail
};