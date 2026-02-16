import React from 'react';
import { Container, Row, Col } from 'react-bootstrap';
import { FaBus } from "react-icons/fa6";
import './Footer.css';

const BRAND_RED = "#D32F2F"; 

export default function Footer() {
  return (
    <footer className="footer-wrapper">
        <Container>
           <Row>
             <Col md={4} className="mb-4">
                <div className="footer-brand">
                  <FaBus className="me-2" /> TravelSync
                </div>
                <p className="footer-text">
                  @ 2026 TravelSync. All Right Reserved <br /> privacy / Terms
                </p>
             </Col>
             <Col md={2} className="mb-3">
                <h6 className="footer-heading">Product</h6>
                <ul className="footer-list">
                   <li>Live Tracking</li>
                   <li>ETA prediction</li>
                   <li>Tickets</li>
                </ul>
             </Col>
             <Col md={2} className="mb-3">
                <h6 className="footer-heading">Company</h6>
                <ul className="footer-list">
                   <li>About us</li>
                   <li>Careers</li>
                   <li>Blog</li>
                </ul>
             </Col>
             <Col md={2} className="mb-3">
                <h6 className="footer-heading">Support</h6>
                <ul className="footer-list">
                   <li>Help Center</li>
                   <li>FAQs</li>
                   <li>Contact us</li>
                </ul>
             </Col>
             <Col md={2} className="mb-3">
                <h6 className="footer-heading">Legal</h6>
                <ul className="footer-list">
                   <li>Privacy Policy</li>
                   <li>Terms of service</li>
                   <li>Cookies policy</li>
                </ul>
             </Col>
           </Row>
           <hr className="footer-divider" />
           <div className="footer-bottom">
              <span></span>
              <span>privacy 2 | Terms</span>
           </div>
        </Container>
      </footer>
  );
}