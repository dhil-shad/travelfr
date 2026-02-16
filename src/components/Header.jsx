import React, { useState, useEffect } from 'react';
import { Navbar, Nav, Container, Button, Form, Modal, InputGroup, ListGroup } from 'react-bootstrap';
import { FaMapMarkerAlt, FaUserCircle } from 'react-icons/fa';
import { useNavigate ,Link} from 'react-router-dom';
import { toast } from 'react-toastify'; 
// --- NEW IMPORTS ---
import { getSuggestionsAPI, getCurrentUserAPI } from '../api/fetchApi'; 

import TravelSyncLogo from '../assets/images/TravelSyncLogo.png';

import './Header.css';

const BRAND_RED = "#D32F2F"; 

export default function Header() {
  const navigate = useNavigate();

  // --- STATE ---
  const [showSearch, setShowSearch] = useState(false);
  const [fromLoc, setFromLoc] = useState('');
  const [toLoc, setToLoc] = useState('');
  const [suggestions, setSuggestions] = useState([]);
  const [activeField, setActiveField] = useState(null);
  const [inputValue, setInputValue] = useState("");
  
  // --- USER STATE ---
  const [user, setUser] = useState(null);

  // --- 1. FETCH USER (On Mount) ---
  useEffect(() => {
    const fetchUser = async () => {
        const token = localStorage.getItem('token');
        if (!token) return;

        try {
            // Updated to use the generic 'me' endpoint
            const res = await getCurrentUserAPI();
            if (res.status === 200) {
                setUser({ name: res.data.username });
            } 
        } catch (err) {
            console.error("Session check failed:", err);
            // Optional: If you want to auto-logout on error
            // localStorage.clear();
            // setUser(null);
        }
    };

    fetchUser();
  }, []);

  // --- 2. LOGOUT FUNCTION ---
  const handleLogout = () => {
    localStorage.removeItem('token');
    localStorage.removeItem('user_name');
    setUser(null);
    toast.success("Logged out successfully");
    navigate('/login');
  };

  // --- 3. DEBOUNCED SEARCH ---
  useEffect(() => {
    const timer = setTimeout(() => {
        if (inputValue.length > 1) {
            getSuggestionsAPI(inputValue)
                .then(res => { if (res.status === 200) setSuggestions(res.data); })
                .catch(err => console.error(err));
        }
    }, 300);
    return () => clearTimeout(timer);
  }, [inputValue]);

  const handleInputChange = (value, field) => {
    if (field === 'from') setFromLoc(value);
    else setToLoc(value);
    
    setActiveField(field);
    setInputValue(value);
  };

  const handleSelectSuggestion = (placeName) => {
    if (activeField === 'from') setFromLoc(placeName);
    else setToLoc(placeName);
    setSuggestions([]); 
    setActiveField(null);
    setInputValue("");
  };

  const handleSearchSubmit = (e) => {
    e.preventDefault();
    setShowSearch(false);
    navigate(`/tickets?from=${fromLoc}&to=${toLoc}`);
  };

  const handleShowSearch = () => {
    const token = localStorage.getItem('token');
    if (!token) {
        toast.info("🔒 Please Login to search & book tickets");
        navigate('/login');
        return;
    }
    setShowSearch(true); 
  };

  return (
    <>
      <Navbar expand="lg" className="py-3 custom-navbar" sticky="top" variant="dark">
        <Container>
          <Navbar.Brand href="/" className="brand-wrapper">
            <div className="brand-logo-wrapper">
              <img src={TravelSyncLogo} alt="TravelSync logo" className="brand-logo" />
            </div>
            <span className="brand-text text-white">TravelSync</span>
          </Navbar.Brand>
          <Navbar.Toggle aria-controls="basic-navbar-nav" />
          <Navbar.Collapse id="basic-navbar-nav">
            <Nav className="mx-auto fw-medium">
              <Nav.Link href="/" className="nav-link-custom">Home</Nav.Link>
              {/* <Nav.Link href="#routes" className="nav-link-custom">Routes</Nav.Link> */}
              {/* <Nav.Link href="#tracking" className="nav-link-custom">Live Tracking</Nav.Link> */}
              <Nav.Link className="nav-link-custom" style={{ cursor: 'pointer' }} onClick={handleShowSearch}>
                Tickets
              </Nav.Link>
              <Nav.Link><Link to={'/chatbot'} className="nav-link-custom text-decoration-none">AI-Assistant</Link></Nav.Link>
            </Nav>

            <div className="header-controls">
              {localStorage.getItem('token') ? (
                <div className="d-flex align-items-center gap-3">
                    <span className="user-badge  fw-bold pe-2">
                        <FaUserCircle className="me-1 text-white " size={23}/> 
                        {/* Use fetched name or fallback */}
                        {user ? user.name : "Loading..."}
                    </span>
                    <Button 
                        variant="outline-light" 
                        className="logout-btn btn-sm" 
                        onClick={handleLogout}
                    >
                        Logout
                    </Button>
                </div>
              ) : (
                <>
                    <Button 
                      variant="outline-light" 
                      className="header-auth-btn header-ghost-btn fw-bold me-2 " 
                      onClick={() => navigate('/login')}
                    >
                        Login
                    </Button>
                </>
              )}
            </div>

          </Navbar.Collapse>
        </Container>
      </Navbar>
      
      {/* --- SEARCH MODAL --- */}
      <Modal show={showSearch} onHide={() => setShowSearch(false)} centered>
         <Modal.Header closeButton className="border-0"><Modal.Title className="fw-bold">Find Bus Tickets</Modal.Title></Modal.Header>
         <Modal.Body className="p-4">
            <Form onSubmit={handleSearchSubmit}>
                
                {/* FROM INPUT */}
                <div className="position-relative mb-3">
                    <InputGroup>
                        <InputGroup.Text className="modal-input-group-text"><FaMapMarkerAlt className="text-danger"/></InputGroup.Text>
                        <Form.Control 
                            placeholder="From" 
                            className="modal-input" 
                            value={fromLoc} 
                            onChange={(e) => handleInputChange(e.target.value, 'from')} 
                            required 
                        />
                    </InputGroup>
                    {activeField === 'from' && suggestions.length > 0 && (
                        <ListGroup className="position-absolute w-100 shadow mt-1" style={{ zIndex: 1050, maxHeight: '200px', overflowY: 'auto' }}>
                            {suggestions.map((p, i) => (
                                <ListGroup.Item key={i} action onClick={() => handleSelectSuggestion(p)}>{p}</ListGroup.Item>
                            ))}
                        </ListGroup>
                    )}
                </div>

                <div className="text-center my-2 text-muted">↓</div>

                {/* TO INPUT */}
                <div className="position-relative mb-4">
                    <InputGroup>
                        <InputGroup.Text className="modal-input-group-text"><FaMapMarkerAlt className="text-success"/></InputGroup.Text>
                        <Form.Control 
                            placeholder="To" 
                            className="modal-input" 
                            value={toLoc} 
                            onChange={(e) => handleInputChange(e.target.value, 'to')} 
                            required 
                        />
                    </InputGroup>
                    {activeField === 'to' && suggestions.length > 0 && (
                        <ListGroup className="position-absolute w-100 shadow mt-1" style={{ zIndex: 1050, maxHeight: '200px', overflowY: 'auto' }}>
                            {suggestions.map((p, i) => (
                                <ListGroup.Item key={i} action onClick={() => handleSelectSuggestion(p)}>{p}</ListGroup.Item>
                            ))}
                        </ListGroup>
                    )}
                </div>

                <Button type="submit" className="modal-search-btn">
                    Search Buses
                </Button>
            </Form>
         </Modal.Body>
      </Modal>
    </>
  );
}