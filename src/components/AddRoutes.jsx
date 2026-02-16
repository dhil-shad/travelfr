import React, { useState, useEffect } from 'react';
import { Container, Row, Col, Card, Form, Button, ListGroup, InputGroup, Modal } from 'react-bootstrap';
import { FaBus, FaMapMarkerAlt, FaRoad, FaTrash, FaPlus } from 'react-icons/fa';
import { useNavigate } from 'react-router-dom';
import { toast } from 'react-toastify';
import { addRouteAPI, getTemplateViasAPI } from '../api/fetchApi';
import './AddRoutes.css';

const BRAND_RED = "#D32F2F";

export default function AddRoutes() {
    const navigate = useNavigate();

    const [startLoc, setStartLoc] = useState('');
    const [endLoc, setEndLoc] = useState('');
    const [viaRoute, setViaRoute] = useState('');
    const [viaOptions, setViaOptions] = useState([]);

    const [isStartValid, setIsStartValid] = useState(false);
    const [isEndValid, setIsEndValid] = useState(false);

    const [startTime, setStartTime] = useState('');
    const [endTime, setEndTime] = useState('');

    const [suggestions, setSuggestions] = useState([]);
    const [activeField, setActiveField] = useState(null);

    // --- NEW ROUTE MODAL STATE ---
    const [showModal, setShowModal] = useState(false);
    const [manualVia, setManualVia] = useState('');
    const [manualStops, setManualStops] = useState([]);
    const [newStopName, setNewStopName] = useState('');
    const [stopSuggestions, setStopSuggestions] = useState([]);

    // --- DEBUGGING LOGIC HERE ---
    useEffect(() => {
        const fetchVias = async () => {
            // Log status to console
            console.log(`Checking Vias for: ${startLoc} -> ${endLoc} | Valid? ${isStartValid && isEndValid}`);

            if (isStartValid && isEndValid && startLoc && endLoc) {
                try {
                    const response = await getTemplateViasAPI(startLoc, endLoc);
                    console.log("API Response:", response); // <--- CHECK THIS IN CONSOLE

                    if (response.status === 200 && response.data.length > 0) {
                        console.log("Found Vias:", response.data);
                        setViaOptions(response.data);
                        setViaRoute(response.data[0].via);
                        setShowModal(false);
                    } else {
                        console.warn("No 'Via' options found in DB for this route.");
                        setViaOptions([]);
                        setViaRoute('');
                        setShowModal(true);
                    }
                } catch (error) {
                    console.error("API Error fetching vias:", error);
                }
            } else {
                setViaOptions([]);
            }
        };

        const timeoutId = setTimeout(fetchVias, 500);
        return () => clearTimeout(timeoutId);

    }, [startLoc, endLoc, isStartValid, isEndValid]);
    // ---------------------------

    // Debounce ref to prevent excessive API calls
    const debounceTimeout = React.useRef(null);

    const fetchSuggestions = (value, setSuggestionsFunc) => {
        if (debounceTimeout.current) {
            clearTimeout(debounceTimeout.current);
        }

        if (value.length < 3) {
            setSuggestionsFunc([]);
            return;
        }

        debounceTimeout.current = setTimeout(async () => {
            try {
                // Fetch from Photon API (better autocomplete)
                // lat=10.8505&lon=76.2711 biases results towards Kerala
                // limit=20 to get enough candidates before filtering
                const response = await fetch(`https://photon.komoot.io/api/?q=${encodeURIComponent(value)}&lat=10.8505&lon=76.2711&limit=20`);
                const data = await response.json();

                if (data.features && data.features.length > 0) {
                    // Filter for India ONLY
                    const indianLocations = data.features.filter(f => f.properties.country === "India");

                    const simpleSuggestions = indianLocations.map(feature => {
                        return feature.properties.name;
                    });

                    // Remove duplicates using Set and take top 5
                    setSuggestionsFunc([...new Set(simpleSuggestions)].slice(0, 5));
                } else {
                    setSuggestionsFunc([]);
                }
            } catch (error) {
                console.error("Error fetching location:", error);
                setSuggestionsFunc([]);
            }
        }, 500); // 500ms debounce
    }

    const handleInputChange = (value, field) => {
        if (field === 'start') {
            setStartLoc(value);
            setIsStartValid(false);
            setActiveField('start');
        } else {
            setEndLoc(value);
            setIsEndValid(false);
            setActiveField('end');
        }
        fetchSuggestions(value, setSuggestions);
    };

    const handleSelectSuggestion = (placeName) => {
        if (activeField === 'start') {
            setStartLoc(placeName);
            setIsStartValid(true);
        } else {
            setEndLoc(placeName);
            setIsEndValid(true);
        }
        setSuggestions([]);
    };

    // --- MANUAL ROUTE HANDLERS ---
    const handleStopInputChange = (value) => {
        setNewStopName(value);
        fetchSuggestions(value, setStopSuggestions);
    }

    const handleAddStop = () => {
        if (newStopName.trim()) {
            setManualStops([...manualStops, newStopName]);
            setNewStopName('');
        }
    };

    const handleRemoveStop = (index) => {
        const newStops = [...manualStops];
        newStops.splice(index, 1);
        setManualStops(newStops);
    };

    const handleModalClose = () => {
        setViaOptions([]);
        setShowModal(false);
    };

    const handleModalSave = () => {
        if (!manualVia.trim()) {
            toast.error("Please enter a Via/Route Name.");
            return;
        }
        // Append new manual via if it doesn't exist
        const exists = viaOptions.some(opt => opt.via === manualVia);
        if (!exists) {
            setViaOptions(prev => [...prev, { via: manualVia, stops: manualStops }]);
        }
        setViaRoute(manualVia);
        setShowModal(false);
        toast.success("New Path Details Added!");
    };

    const handleSave = async (e) => {
        e.preventDefault();

        if (!isStartValid || !isEndValid) {
            toast.error("Please select valid locations.");
            return;
        }
        if (startLoc.trim().toLowerCase() === endLoc.trim().toLowerCase()) {
            toast.error("Start and End cannot be the same!");
            return;
        }

        const finalVia = viaOptions.length > 0 ? viaRoute : "";

        const payload = {
            start_location: startLoc,
            end_location: endLoc,
            via: finalVia,
            stops: manualStops,
            trips: [{ start_time: startTime, end_time: endTime }]
        };

        try {
            const response = await addRouteAPI(payload);
            if (response && response.status === 201) {
                toast.success("Route Saved!");
                setTimeout(() => navigate('/bus-panel'), 1500);
            } else {
                toast.error("Failed to save.");
            }
        } catch (error) {
            toast.error("Server error.");
        }
    };

    return (
        <div className="add-route-wrapper">

            <div className="ar-header">
                <div className="ar-brand">
                    <div className="ar-brand-icon">
                        <FaBus />
                    </div>
                    Bus Operator Panel
                </div>
                <Button variant="outline-secondary" size="sm" onClick={() => navigate('/bus-panel')}>Dashboard</Button>
            </div>

            <Container className="flex-grow-1 d-flex align-items-center justify-content-center mb-5">
                <Card className="ar-card">
                    <div className="text-center mb-4">
                        <h2 className="fw-bold">Add Bus Route</h2>
                        <p className="text-muted">Select Start, End, and Path.</p>
                    </div>

                    <Form onSubmit={handleSave}>
                        <Row className="mb-3">
                            <Col md={6} className="position-relative mb-3 mb-md-0">
                                <Form.Label className="fw-bold small">Start Location</Form.Label>
                                <InputGroup>
                                    <InputGroup.Text className="ar-input-group-text"><FaMapMarkerAlt className={isStartValid ? "text-success" : "text-muted"} /></InputGroup.Text>
                                    <Form.Control type="text" placeholder="Type..." className={`ar-input ${isStartValid ? "is-valid" : ""}`} value={startLoc} onChange={(e) => handleInputChange(e.target.value, 'start')} />
                                </InputGroup>
                                {activeField === 'start' && suggestions.length > 0 && (
                                    <ListGroup className="position-absolute w-100 shadow mt-1" style={{ zIndex: 1000 }}>
                                        {suggestions.map((p, i) => <ListGroup.Item key={i} action onClick={() => handleSelectSuggestion(p)}>{p}</ListGroup.Item>)}
                                    </ListGroup>
                                )}
                            </Col>

                            <Col md={6} className="position-relative">
                                <Form.Label className="fw-bold small">End Location</Form.Label>
                                <InputGroup>
                                    <InputGroup.Text className="ar-input-group-text"><FaMapMarkerAlt className={isEndValid ? "text-success" : "text-muted"} /></InputGroup.Text>
                                    <Form.Control type="text" placeholder="Type..." className={`ar-input ${isEndValid ? "is-valid" : ""}`} value={endLoc} onChange={(e) => handleInputChange(e.target.value, 'end')} />
                                </InputGroup>
                                {activeField === 'end' && suggestions.length > 0 && (
                                    <ListGroup className="position-absolute w-100 shadow mt-1" style={{ zIndex: 1000 }}>
                                        {suggestions.map((p, i) => <ListGroup.Item key={i} action onClick={() => handleSelectSuggestion(p)}>{p}</ListGroup.Item>)}
                                    </ListGroup>
                                )}
                            </Col>
                        </Row>

                        {/* --- DROPDOWN SECTION --- */}
                        {viaOptions.length > 0 && (
                            <div className="mb-4 ar-via-box">
                                <Form.Label className="fw-bold small text-dark">
                                    <FaRoad className="me-2 text-warning" />
                                    Select Route Path (Via)
                                </Form.Label>
                                <Form.Select
                                    className="border-0 shadow-sm"
                                    value={viaRoute}
                                    onChange={(e) => {
                                        if (e.target.value === "ADD_NEW_VIA_OPTION") {
                                            setManualVia('');
                                            setManualStops([]);
                                            setShowModal(true);
                                        } else {
                                            setViaRoute(e.target.value);
                                        }
                                    }}
                                >
                                    {viaOptions.map((opt, idx) => (
                                        <option key={idx} value={opt.via}>{opt.via}</option>
                                    ))}
                                    <option value="ADD_NEW_VIA_OPTION" className="fw-bold text-success">+ Add New Via Route</option>
                                </Form.Select>

                                {/* DISPLAY STOPS FOR SELECTED ROUTE */}
                                {viaRoute && viaRoute !== "ADD_NEW_VIA_OPTION" && (
                                    <div className="mt-3">
                                        <small className="text-muted fw-bold">Intermediate Stops:</small>
                                        <div className="d-flex flex-wrap gap-2 mt-1">
                                            {(() => {
                                                const selectedOpt = viaOptions.find(o => o.via === viaRoute);
                                                const stopsDisplay = selectedOpt?.stops || manualStops;

                                                if (!stopsDisplay || stopsDisplay.length === 0) return <small className="text-muted">Direct Route (No intermediate stops)</small>;

                                                return stopsDisplay.map((stop, i) => (
                                                    <span key={i} className="badge bg-secondary opacity-75 rounded-pill px-3 py-2 fw-normal">
                                                        {i + 1}. {stop}
                                                    </span>
                                                ));
                                            })()}
                                        </div>
                                    </div>
                                )}

                                {/* PREVIEW FOR MANUAL ADD */}
                                {viaRoute === manualVia && manualVia !== '' && !viaOptions.some(o => o.via === manualVia) && (
                                    <div className="mt-2">
                                        <small className="text-muted d-block offset-1">Stops: {manualStops.join(' -> ')}</small>
                                    </div>
                                )}
                            </div>
                        )}

                        <hr className="my-4 opacity-25" />

                        <h5 className="fw-bold mb-3">Trip Times</h5>
                        <Row className="mb-4 bg-light p-3 rounded-3">
                            <Col md={6}><Form.Label className="small fw-bold">Start</Form.Label><Form.Control type="time" className="rounded-pill border-0 shadow-sm" value={startTime} onChange={(e) => setStartTime(e.target.value)} required /></Col>
                            <Col md={6}><Form.Label className="small fw-bold">End</Form.Label><Form.Control type="time" className="rounded-pill border-0 shadow-sm" value={endTime} onChange={(e) => setEndTime(e.target.value)} required /></Col>
                        </Row>

                        <Button type="submit" className="ar-save-btn" style={{ backgroundColor: isStartValid && isEndValid ? BRAND_RED : '#ccc', color: 'white' }} disabled={!isStartValid || !isEndValid}>
                            Save Route
                        </Button>
                    </Form>
                </Card>
            </Container>

            {/* --- NEW ROUTE MODAL --- */}
            <Modal show={showModal} onHide={handleModalClose} centered backdrop="static" keyboard={false}>
                <Modal.Header>
                    <Modal.Title className="fw-bold fs-5">New Path Detected</Modal.Title>
                </Modal.Header>
                <Modal.Body>
                    <p className="text-muted small">
                        This route (<strong>{startLoc}</strong> to <strong>{endLoc}</strong>) is not in our database yet.
                        Please add the stops and the route name (Via).
                    </p>

                    <Form.Group className="mb-3">
                        <Form.Label className="fw-bold small">Route Name / Via</Form.Label>
                        <Form.Control
                            type="text"
                            placeholder="e.g. NH66, Main Road"
                            value={manualVia}
                            onChange={(e) => setManualVia(e.target.value)}
                        />
                    </Form.Group>

                    <Form.Label className="fw-bold small">Intermediate Stops</Form.Label>
                    <ListGroup className="mb-2">
                        {manualStops.map((stop, index) => (
                            <ListGroup.Item key={index} className="d-flex justify-content-between align-items-center py-1">
                                <span className="small">{index + 1}. {stop}</span>
                                <Button variant="link" size="sm" className="text-danger p-0" onClick={() => handleRemoveStop(index)}>
                                    <FaTrash size={12} />
                                </Button>
                            </ListGroup.Item>
                        ))}
                    </ListGroup>

                    <div className="position-relative">
                        <InputGroup size="sm">
                            <Form.Control
                                type="text"
                                placeholder="Add stop..."
                                value={newStopName}
                                onChange={(e) => handleStopInputChange(e.target.value)}
                            />
                            <Button variant="outline-primary" onClick={handleAddStop} disabled={!newStopName}>
                                <FaPlus />
                            </Button>
                        </InputGroup>
                        {stopSuggestions.length > 0 && (
                            <ListGroup className="position-absolute w-100 shadow mt-1" style={{ zIndex: 1000 }}>
                                {stopSuggestions.map((p, i) => <ListGroup.Item key={i} action onClick={() => handleSelectStopSuggestion(p)}>{p}</ListGroup.Item>)}
                            </ListGroup>
                        )}
                    </div>

                </Modal.Body>
                <Modal.Footer>
                    <Button variant="secondary" size="sm" onClick={handleModalClose}>Cancel</Button>
                    <Button variant="danger" size="sm" onClick={handleModalSave}>Save Path Details</Button>
                </Modal.Footer>
            </Modal>

        </div>
    );
}