import { Container, Row, Col } from 'react-bootstrap';
import { Link } from 'react-router-dom';
import { 
  FaFacebookF, 
  FaTwitter, 
  FaInstagram, 
  FaLinkedinIn,
  FaPhone,
  FaEnvelope,
  FaMapMarkerAlt,
  FaHeart
} from 'react-icons/fa';
import './Footer.css';

const Footer = () => {
  const currentYear = new Date().getFullYear();

  const quickLinks = [
    { name: 'Home', path: '/' },
    { name: 'Shop', path: '/shop' },
    { name: 'About Us', path: '/about' },
    { name: 'Contact', path: '/contact' },
    { name: 'Privacy Policy', path: '/privacy' },
    { name: 'Terms of Service', path: '/terms' }
  ];

  const categories = [
    { name: "Men's Fashion", path: '/shop/men' },
    { name: "Women's Fashion", path: '/shop/women' },
    { name: "Kids Collection", path: '/shop/kids' },
    { name: "Electronics", path: '/shop/electronics' },
    { name: "Home & Living", path: '/shop/home' },
    { name: "Accessories", path: '/shop/accessories' }
  ];

  const customerService = [
    { name: 'Shipping Info', path: '/shipping' },
    { name: 'Returns', path: '/returns' },
    { name: 'Size Guide', path: '/size-guide' },
    { name: 'FAQs', path: '/faqs' },
    { name: 'Track Order', path: '/track-order' },
    { name: 'My Account', path: '/profile' }
  ];

  const socialLinks = [
    { icon: <FaFacebookF />, url: 'https://facebook.com', name: 'Facebook' },
    { icon: <FaTwitter />, url: 'https://twitter.com', name: 'Twitter' },
    { icon: <FaInstagram />, url: 'https://instagram.com', name: 'Instagram' },
    { icon: <FaLinkedinIn />, url: 'https://linkedin.com', name: 'LinkedIn' }
  ];

  return (
    <footer className="footer">
      {/* Main Footer */}
      <div className="footer-main py-5">
        <Container>
          <Row>
            {/* Company Info */}
            <Col lg={4} md={6} className="mb-4">
              <div className="footer-brand mb-3">
                <h4 className="brand-text">StyleCart</h4>
              </div>
              <p className="footer-description">
                Your one-stop destination for the latest fashion trends and quality products. 
                We're committed to providing the best shopping experience with fast delivery 
                and excellent customer service.
              </p>
              <div className="contact-info">
                <div className="contact-item">
                  <FaMapMarkerAlt className="" />
                  <span>cavdi galli, vadanage city, pin 416229</span>
                </div>
                <div className="contact-item">
                  <FaPhone className="" />
                  <span>+91 9921328928</span>
                </div>
                <div className="contact-item">
                  <FaEnvelope className="" />
                  <span>shivprasadpatil398@gmail.com</span>
                </div>
              </div>
            </Col>

            {/* Quick Links */}
            <Col lg={2} md={6} className="mb-4">
              <h5 className="footer-title">Quick Links</h5>
              <ul className="footer-links">
                {quickLinks.map((link, index) => (
                  <li key={index}>
                    <Link to={link.path} className="footer-link">
                      {link.name}
                    </Link>
                  </li>
                ))}
              </ul>
            </Col>

            {/* Categories */}
            <Col lg={2} md={6} className="mb-4">
              <h5 className="footer-title">Categories</h5>
              <ul className="footer-links">
                {categories.map((category, index) => (
                  <li key={index}>
                    <Link to={category.path} className="footer-link">
                      {category.name}
                    </Link>
                  </li>
                ))}
              </ul>
            </Col>

            {/* Customer Service */}
            <Col lg={2} md={6} className="mb-4">
              <h5 className="footer-title">Customer Service</h5>
              <ul className="footer-links">
                {customerService.map((service, index) => (
                  <li key={index}>
                    <Link to={service.path} className="footer-link">
                      {service.name}
                    </Link>
                  </li>
                ))}
              </ul>
            </Col>

            {/* Newsletter */}
            <Col lg={2} md={6} className="mb-4">
              <h5 className="footer-title">Stay Updated</h5>
            
              
              <div className="social-links mt-3">
                <p className="social-title fw-1">Follow Us to our for the latest updates and offers.</p>
                <div className="social-icons">
                  {socialLinks.map((social, index) => (
                    <a 
                      key={index}
                      href={social.url} 
                      target="_blank" 
                      rel="noopener noreferrer"
                      className="social-icon"
                      aria-label={social.name}
                    >
                      {social.icon}
                    </a>
                  ))}
                </div>
              </div>
            </Col>
          </Row>
        </Container>
      </div>

      {/* Footer Bottom */}
      <div className="footer-bottom py-3">
        <Container>
          <Row className="align-items-center justify-content-center">
           
              <p className="copyright mb-0 align-items-center justify-content-center ">
                &copy; {currentYear} StyleCart. Made with <FaHeart className="heart-icon" /> for amazing shopping experience.
              </p>
            
          </Row>
        </Container>
      </div>
    </footer>
  );
};

export default Footer;