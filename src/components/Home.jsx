import React, { useState, useRef, useEffect } from "react";
import {
  Container,
  Row,
  Col,
  Button,
  Form,
  Spinner,
  ListGroup,
  Modal,
} from "react-bootstrap";
import {
  FaSearch,
  FaMapMarkerAlt,
  FaBus,
  FaTicketAlt,
  FaRobot,
  FaCrosshairs,
} from "react-icons/fa";
import { useNavigate } from "react-router-dom";

// Import the internal API function
import { getRoutesAPI, getSuggestionsAPI } from "../api/fetchApi";

import Header from "./Header";
import Footer from "./Footer";

import heroMap from "../assets/images/TravelSyncMap.jpeg";
import heroBus from "../assets/images/busImage.png";

import "./Home.css";

const BRAND_RED = "#D32F2F";

export default function Home() {
  const navigate = useNavigate();

  // UI State
  const [isExpanded, setIsExpanded] = useState(false);
  const searchRef = useRef(null);

  // Search Data State
  const [fromLocation, setFromLocation] = useState("");
  const [toLocation, setToLocation] = useState("");
  const [isLoadingLocation, setIsLoadingLocation] = useState(false);

  // Suggestions State
  const [suggestions, setSuggestions] = useState([]);
  const [activeField, setActiveField] = useState(null); // 'from' or 'to'

  // Debounce State
  const [inputValue, setInputValue] = useState("");

  // Routes Modal State
  const [showRoutesModal, setShowRoutesModal] = useState(false);
  const [allRoutes, setAllRoutes] = useState([]);
  const [loadingRoutes, setLoadingRoutes] = useState(false);

  // --- 1. DEBOUNCED SEARCH EFFECT ---
  useEffect(() => {
    const timer = setTimeout(() => {
      if (inputValue.length > 1) {
        getSuggestionsAPI(inputValue)
          .then((res) => {
            if (res.status === 200) setSuggestions(res.data);
          })
          .catch((err) => console.error("Suggestion Error:", err));
      }
    }, 400);

    return () => clearTimeout(timer);
  }, [inputValue]);

  // Close dropdowns if clicking outside
  useEffect(() => {
    function handleClickOutside(event) {
      if (searchRef.current && !searchRef.current.contains(event.target)) {
        setIsExpanded(false);
        setSuggestions([]);
      }
    }
    document.addEventListener("mousedown", handleClickOutside);
    return () => {
      document.removeEventListener("mousedown", handleClickOutside);
    };
  }, [searchRef]);

  const handleInputChange = (value, field) => {
    if (field === "from") setFromLocation(value);
    else setToLocation(value);

    setActiveField(field);
    setInputValue(value);

    if (value.length < 1) setSuggestions([]);
  };

  const handleSelectSuggestion = (placeName) => {
    if (activeField === "from") {
      setFromLocation(placeName);
    } else {
      setToLocation(placeName);
    }
    setSuggestions([]);
    setInputValue("");
    if (activeField === "from") setIsExpanded(true);
  };

  const detectLocation = () => {
    if (!navigator.geolocation) {
      alert("Geolocation not supported");
      return;
    }
    setIsLoadingLocation(true);
    setFromLocation("Locating...");
    setIsExpanded(true);

    navigator.geolocation.getCurrentPosition(
      async (position) => {
        const { latitude, longitude } = position.coords;
        try {
          const response = await fetch(
            `https://nominatim.openstreetmap.org/reverse?format=json&lat=${latitude}&lon=${longitude}`,
          );
          const data = await response.json();
          const city =
            data.address.city ||
            data.address.town ||
            data.address.village ||
            "Current Location";
          setFromLocation(city);
        } catch (error) {
          setFromLocation("");
          console.error("Location Error:", error);
        } finally {
          setIsLoadingLocation(false);
        }
      },
      () => {
        setIsLoadingLocation(false);
        setFromLocation("");
      },
    );
  };

  const handleSearch = () => {
    if (!fromLocation || !toLocation) {
      alert("Please enter both Start and End locations.");
      return;
    }
    navigate(
      `/search-results?from=${encodeURIComponent(fromLocation)}&to=${encodeURIComponent(toLocation)}`,
    );
  };

  const handleViewRoutes = async () => {
    setShowRoutesModal(true);
    setLoadingRoutes(true);
    try {
      const res = await getRoutesAPI();
      if (res.status === 200) {
        setAllRoutes(res.data);
      }
    } catch (err) {
      console.error("Failed to fetch routes", err);
    } finally {
      setLoadingRoutes(false);
    }
  };

  return (
    <div className="home-container">
      <Header />

      {/* ================= HERO SECTION (Updated Height) ================= */}
      <div className="hero-section d-flex align-items-center">
        <Container>
          <Row className="align-items-center justify-content-center">
            <Col lg={6} className="mb-4 mb-lg-0 text-center text-lg-start">
              <h1 className="hero-title">
                Track Your Bus <br /> Travel Smarter.
              </h1>
              <p className="hero-subtitle mx-auto mx-lg-0 ">
                Real-time bus tracking, ETA, tickets & AI assistance.
              </p>

              {/* === SEARCH BAR === */}
              <div
                ref={searchRef}
                className="search-bar-container mx-auto mx-lg-0"
                style={{
                  borderRadius: isExpanded ? "24px" : "50px",
                  maxWidth: "450px",
                  /* Padding logic: Expand aakumpol mathram bottom padding 20px, 
       allathaappol top/bottom equal (10px).
    */
                  padding: isExpanded ? "10px 14px 20px 14px" : "10px 14px",
                  overflow: "visible",
                }}
              >
                <div className="search-input-wrapper">
                  <FaSearch className="ms-2 text-muted" style={{fontSize:'20px'}} />
                  <Form.Control
                    type="text"
                    placeholder="From..."
                    className="search-input"
                    value={fromLocation}
                    onChange={(e) => handleInputChange(e.target.value, "from")}
                    onFocus={() => {
                      setIsExpanded(true);
                      setActiveField("from");
                    }}
                    autoComplete="off"
                  />

                  {isLoadingLocation ? (
                    <Spinner
                      animation="border"
                      size="sm"
                      variant="danger"
                      className="mx-2"
                      
                    />
                  ) : (
                    <FaCrosshairs
                      className="text-muted mx-2"
                      style={{ cursor: "pointer" ,fontSize:'22px'}}
                      onClick={detectLocation}
                    />
                  )}

                  {!isExpanded && (
                    <Button
                      className="search-btn"
                      onClick={() => setIsExpanded(true)}
                    >
                      Search
                    </Button>
                  )}

                  {activeField === "from" && suggestions.length > 0 && (
                    <ListGroup
                      className="position-absolute shadow-lg w-100"
                      style={{ zIndex: 9999, top: "100%", left: 0 }}
                    >
                      {suggestions.map((place, idx) => (
                        <ListGroup.Item
                          key={idx}
                          action
                          onClick={() => handleSelectSuggestion(place)}
                          className="border-0 border-bottom small"
                        >
                          <FaMapMarkerAlt className="text-muted me-2" /> {place}
                        </ListGroup.Item>
                      ))}
                    </ListGroup>
                  )}
                </div>

                {/* EXPANSION SECTION */}
                <div
                  style={{
                    /* Closed state-il 0 height and 0 opacity. 
           Margin top ozhivakki, pakaram expansion div-inu ullail 
           gap adjust cheyyan HR margin upayogikkunnu.
        */
                    maxHeight: isExpanded ? "500px" : "0",
                    opacity: isExpanded ? 1 : 0,
                    overflow: isExpanded ? "visible" : "hidden",
                    transition: "all 0.4s cubic-bezier(0.4, 0, 0.2, 1)",
                    pointerEvents: isExpanded ? "all" : "none",
                  }}
                >
                  {/* HR margin control cheyyunnu - Top 0 aakkiyaal alignment clear aakum */}
                  <hr className="mt-2 mb-3 text-muted opacity-25" />

                  <div className="search-input-wrapper mb-3">
                    <FaMapMarkerAlt className="ms-2 text-danger" />
                    <Form.Control
                      type="text"
                      placeholder="To..."
                      className="search-input"
                      value={toLocation}
                      onChange={(e) => handleInputChange(e.target.value, "to")}
                      onFocus={() => setActiveField("to")}
                      autoComplete="off"
                    />

                    {activeField === "to" && suggestions.length > 0 && (
                      <ListGroup
                        className="position-absolute shadow-lg w-100"
                        style={{ zIndex: 9999, top: "100%", left: 0 }}
                      >
                        {suggestions.map((place, idx) => (
                          <ListGroup.Item
                            key={idx}
                            action
                            onClick={() => handleSelectSuggestion(place)}
                            className="border-0 border-bottom small"
                          >
                            <FaMapMarkerAlt className="text-danger me-2" />{" "}
                            {place}
                          </ListGroup.Item>
                        ))}
                      </ListGroup>
                    )}
                  </div>

                  <Button
                    className="w-100 search-btn py-2"
                    onClick={handleSearch}
                  >
                    Search Buses
                  </Button>
                </div>
              </div>
            </Col>

            <Col
              lg={6}
              className="text-center position-relative hero-image-wrapper mt-4 mt-lg-0"
            >
              <div className="hero-visual">
                <img
                  src={heroMap}
                  alt="Map"
                  className="hero-map-image img-fluid"
                />
                <img
                  src={heroBus}
                  alt="Bus"
                  className="hero-bus-image img-fluid"
                />
              </div>
            </Col>
          </Row>
        </Container>
      </div>

      {/* ================= FEATURES SECTION ================= */}
      <div className="features-section" id="routes">
        <Container className="text-center">
          <h2 className="mb-4 fw-bold">what we offer</h2>
          <Row>
            {[
              {
                icon: <FaMapMarkerAlt />,
                title: "Live Bus Tracking",
                desc: "Track your bus in real-time with live updates.",
              },
              {
                icon: <FaBus />,
                title: "ETA prediction",
                desc: "Get accurate estimated arrival time for your trip.",
              },
              {
                icon: <FaTicketAlt />,
                title: "Digital Tickets",
                desc: "Purchase and store bus tickets digitally.",
              },
              {
                icon: <FaRobot />,
                title: "AI Travel Assistant",
                desc: "Ask our AI-assistant for help with routes.",
              },
            ].map((f, i) => (
              <Col md={3} sm={6} key={i} className="mb-4">
                <div className="feature-box">
                  <div className="feature-icon">{f.icon}</div>
                  <h5 className="fw-bold">{f.title}</h5>
                  <p className="small opacity-75">{f.desc}</p>
                </div>
              </Col>
            ))}
          </Row>
        </Container>
      </div>

      {/* ================= LOWER SECTION ================= */}
      <div className="lower-section" id="tracking">
        <Container className="py-5">
          <Row className="align-items-center">
            <Col lg={4} className="mb-4">
              <h2 className="fw-bold mb-3">Live Bus Tracking</h2>
              <p className="text-muted">
                Discover all available bus routes and track them in real-time.
              </p>
              <button
                className="search-btn btn btn-primary"
                onClick={handleViewRoutes}
              >
                View Available Routes
              </button>
            </Col>
            <Col lg={8} className="text-center">
              <div
                style={{
                  position: "relative",
                  display: "inline-block",
                  width: "100%",
                  maxWidth: "500px",
                  height: "300px",
                }}
              >
                <img
                  src={heroMap}
                  alt="Map"
                  style={{
                    width: "100%",
                    height: "100%",
                    objectFit: "cover",
                    borderRadius: "20px",
                    boxShadow: "0 10px 30px rgba(0,0,0,0.1)",
                  }}
                />
                <img
                  src={heroBus}
                  alt="Bus"
                  style={{
                    position: "absolute",
                    bottom: "-10%",
                    right: "-5%",
                    width: "60%",
                    animation: "float 5.5s ease-in-out infinite",
                  }}
                />
              </div>
            </Col>
          </Row>
        </Container>
      </div>

      {/* --- ALL ROUTES MODAL --- */}
      <Modal
        show={showRoutesModal}
        onHide={() => setShowRoutesModal(false)}
        size="lg"
        centered
      >
        <Modal.Header closeButton>
          <Modal.Title className="fw-bold text-danger">
            Available Bus Routes
          </Modal.Title>
        </Modal.Header>
        <Modal.Body style={{ maxHeight: "60vh", overflowY: "auto" }}>
          {loadingRoutes ? (
            <div className="text-center py-5">
              <Spinner animation="border" variant="danger" />
            </div>
          ) : (
            <div className="table-responsive">
              <table className="table table-hover">
                <thead>
                  <tr>
                    <th>Bus Name</th>
                    <th>Start</th>
                    <th>End</th>
                    <th>Trips</th>
                  </tr>
                </thead>
                <tbody>
                  {allRoutes.map((route, i) => (
                    <tr key={i}>
                      <td className="fw-bold">{route.bus_name}</td>
                      <td>{route.start_location}</td>
                      <td>{route.end_location}</td>
                      <td>
                        {route.trips?.map((t, idx) => (
                          <span key={idx} className="badge bg-secondary me-1">
                            {t.start_time?.slice(0, 5)}
                          </span>
                        ))}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </Modal.Body>
        <Modal.Footer>
          <Button variant="secondary" onClick={() => setShowRoutesModal(false)}>
            Close
          </Button>
        </Modal.Footer>
      </Modal>

      <Footer />
    </div>
  );
}
