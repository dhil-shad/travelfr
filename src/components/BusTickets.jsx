import React, { useState, useEffect } from 'react';
import { Container, Row, Col, Card, Form, Button } from 'react-bootstrap';
import { FaArrowLeft, FaQrcode, FaWallet, FaCheckCircle, FaCamera, FaRupeeSign, FaLock } from 'react-icons/fa';
import { useNavigate } from 'react-router-dom';
import { toast, ToastContainer } from 'react-toastify';
import 'react-toastify/dist/ReactToastify.css'; 

// Ensure you have added toggleBookingStatusAPI to your fetchApi.js as discussed
import { updateUpiAPI, getBusProfileAPI, verifyTicketAPI, toggleBookingStatusAPI } from '../api/fetchApi'; 
import './BusTickets.css';

export default function BusTickets() {
  const navigate = useNavigate();
  
  // State
  const [upiId, setUpiId] = useState('');
  const [earnings, setEarnings] = useState(0);
  const [isBookingOpen, setIsBookingOpen] = useState(false);
  const [manualTicketId, setManualTicketId] = useState('');
  const [isScannerOpen, setIsScannerOpen] = useState(false);

  // --- 1. FETCH PROFILE ON LOAD ---
  useEffect(() => {
    loadProfile();
  }, []);

  const loadProfile = async () => {
    try {
        const res = await getBusProfileAPI();
        if(res.status === 200) {
            setUpiId(res.data.upi_id || '');
            setEarnings(res.data.total_earnings || 0);
            // Ensure backend sends this boolean field
            setIsBookingOpen(res.data.is_booking_open); 
        }
    } catch (err) {
        console.error("Profile load error", err);
    }
  };

  // --- 2. TOGGLE BOOKING STATUS ---
  const handleToggleStatus = async () => {
    try {
        const res = await toggleBookingStatusAPI();
        if(res.status === 200) {
            setIsBookingOpen(res.data.status);
            if(res.data.status) {
                toast.success("Online Booking ENABLED 🟢");
            } else {
                toast.warn("Online Booking DISABLED 🔴");
            }
        }
    } catch (err) {
        toast.error("Failed to update status");
    }
  };

  // --- 3. LINK UPI ID ---
  const handleSaveUPI = async (e) => {
    e.preventDefault();
    if (!upiId.includes('@')) {
        toast.error("Invalid UPI ID format (e.g. name@bank)");
        return;
    }
    try {
        const res = await updateUpiAPI(upiId);
        if(res.status === 200) {
            toast.success("UPI ID Linked Successfully!");
        }
    } catch (err) {
        toast.error("Failed to link UPI. Try again.");
    }
  };

  // --- 4. VERIFY TICKET ---
  const handleVerifyTicket = async (e) => {
    e.preventDefault();
    if(manualTicketId.length < 5) {
        toast.error("Invalid Ticket ID");
        return;
    }

    try {
        const res = await verifyTicketAPI(manualTicketId);
        
        if (res.status === 200) {
            toast.success("✅ Verified Successfully!");
            toast.info(res.data.transfer_msg, {
                position: "top-center",
                autoClose: 4000
            });
            setManualTicketId('');
            loadProfile(); 
        } else {
             const msg = res.response?.data?.error || "Verification Failed";
             toast.error("⚠️ " + msg);
        }
    } catch (error) {
        const errMsg = error.response?.data?.error || "Verification Failed";
        toast.error("❌ " + errMsg);
    }
  };

  const toggleScanner = () => {
    setIsScannerOpen(!isScannerOpen);
    if (!isScannerOpen) {
        toast.info("Camera started... (Simulation)");
    }
  };

  return (
    <div className="tickets-wrapper">
      
      <ToastContainer position="top-right" autoClose={3000} />

      {/* Header */}
      <div className="tickets-header">
        <Container className="py-3 tickets-header-content">
            <div className="header-left-section">
                <Button variant="light" className="me-3 rounded-circle shadow-sm" onClick={() => navigate('/bus-panel')}>
                    <FaArrowLeft />
                </Button>
                <div>
                    <h4 className="fw-bold mb-0 text-dark">Ticket Management</h4>
                    
                    {/* TOGGLE SWITCH */}
                    <div className="d-flex align-items-center mt-1">
                        <Form.Check 
                            type="switch"
                            id="booking-switch"
                            checked={isBookingOpen}
                            onChange={handleToggleStatus}
                            label={
                                <span className={`small fw-bold ${isBookingOpen ? 'text-success' : 'text-danger'}`}>
                                    {isBookingOpen ? 'Booking Active' : 'Booking Paused'}
                                </span>
                            }
                        />
                    </div>
                </div>
            </div>
            
            {/* Earnings Badge */}
            <div className="earnings-badge">
                <small className="opacity-75 d-block" style={{fontSize: '0.7em', textTransform: 'uppercase', letterSpacing: '1px'}}>Total Earnings</small>
                <div className="fw-bold fs-5"><FaRupeeSign size={16} className="mb-1"/> {earnings}</div>
            </div>
        </Container>
      </div>

      <Container className="pb-5" style={{ maxWidth: '800px' }}>
        
        {/* --- SECTION 1: PAYMENT SETUP --- */}
        <Card className="ticket-card">
            <Card.Body className="p-4">
                <div className="d-flex align-items-center mb-4">
                    <div className="bg-light p-3 rounded-circle text-success me-3">
                        <FaWallet size={24} />
                    </div>
                    <div>
                        <h5 className="fw-bold mb-1">Link UPI</h5>
                        <small className="text-muted">Required to receive ticket payments.</small>
                    </div>
                </div>

                <Form onSubmit={handleSaveUPI}>
                    <Form.Group>
                        <Form.Label className="fw-bold small">Your UPI ID</Form.Label>
                        <div className="d-flex gap-3">
                            <Form.Control 
                                type="text" 
                                placeholder="e.g. bus@okicici" 
                                value={upiId}
                                onChange={(e) => setUpiId(e.target.value)}
                                className="bg-light border-0 py-2 shadow-sm"
                                style={{ flex: 1 }}
                            />
                            <Button variant="success" type="submit" className="px-4 fw-bold shadow-sm">
                                Link ID
                            </Button>
                        </div>
                    </Form.Group>
                </Form>

                {upiId && (
                    <div className="alert alert-success d-flex align-items-center py-2 mt-3 mb-0 rounded-3 border-0 shadow-sm">
                        <FaCheckCircle className="me-2"/> 
                        <span>Receiving funds at: <strong>{upiId}</strong></span>
                    </div>
                )}
            </Card.Body>
        </Card>

        {/* --- SECTION 2: TICKET VERIFICATION --- */}
        <Card className="ticket-card">
            <Card.Body className="p-4">
                <div className="d-flex align-items-center mb-4">
                    <div className={`bg-light p-3 rounded-circle me-3 ${!upiId ? 'text-muted' : 'text-primary'}`}>
                        {!upiId ? <FaLock size={24} /> : <FaQrcode size={24} />}
                    </div>
                    <div>
                        <h5 className={`fw-bold mb-1 ${!upiId ? 'text-muted' : ''}`}>Scan & Earn</h5>
                        <small className="text-muted">Verify passenger QR to release funds.</small>
                    </div>
                </div>

                {!upiId ? (
                    // LOCKED STATE
                    <div className="text-center py-5 bg-light rounded-3 border border-dashed text-muted">
                        <FaLock size={30} className="mb-3 opacity-25" />
                        <h6 className="fw-bold text-muted">Feature Locked</h6>
                        <p className="small text-muted mb-0">Link your UPI ID above to unlock the scanner.</p>
                    </div>
                ) : (
                    // ACTIVE STATE
                    <Row>
                        <Col md={12} className="mb-3">
                            <div 
                                className="scanner-box" 
                                onClick={toggleScanner}
                            >
                                {!isScannerOpen ? (
                                    <>
                                        <FaCamera size={40} className="mb-2 opacity-50" />
                                        <span>Tap to Activate Scanner</span>
                                    </>
                                ) : (
                                    <>
                                        <div className="spinner-border text-light mb-2" role="status"></div>
                                        <small>Scanning...</small>
                                    </>
                                )}
                            </div>
                        </Col>
                        
                        <Col md={12}>
                            <Form onSubmit={handleVerifyTicket}>
                                <Form.Label className="fw-bold small">Manual Verification</Form.Label>
                                <div className="d-flex gap-3">
                                    <Form.Control 
                                        placeholder="Enter Ticket ID (e.g. TKT-8842)" 
                                        className="ticket-input"
                                        value={manualTicketId}
                                        onChange={(e) => setManualTicketId(e.target.value)}
                                        style={{ flex: 1 }}
                                    />
                                    <Button variant="primary" type="submit" className="fw-bold shadow-sm px-4">
                                        Verify
                                    </Button>
                                </div>
                            </Form>
                        </Col>
                    </Row>
                )}
            </Card.Body>
        </Card>
      </Container>
    </div>
  );
}