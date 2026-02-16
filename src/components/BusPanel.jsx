import React, { useState, useEffect } from 'react';
import { Container, Card, Table, Button, Badge, Spinner } from 'react-bootstrap';
import { FaBus, FaPlus, FaClock, FaArrowRight, FaMapMarkerAlt, FaTicketAlt } from 'react-icons/fa';
import { useNavigate } from 'react-router-dom';
import { toast } from 'react-toastify';
import { getRoutesAPI, deleteRouteAPI } from '../api/fetchApi'; 
import './BusPanel.css';

export default function BusPanel() {
  const navigate = useNavigate();
  
  // State
  const [routes, setRoutes] = useState([]);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState('my-routes');

  // --- 1. FETCH DATA ---
  useEffect(() => {
    fetchRoutes();
  }, []);

  const fetchRoutes = async () => {
    setLoading(true);
    try {
      const response = await getRoutesAPI();
      if (response.status === 200) {
        setRoutes(response.data);
      }
    } catch (error) {
      console.error("Error fetching routes:", error);
    } finally {
      setLoading(false);
    }
  };

  // --- 2. DELETE FUNCTION ---
  const handleDelete = async (routeId) => {
    if (!window.confirm("Are you sure you want to delete this route?")) {
        return;
    }

    try {
        const response = await deleteRouteAPI(routeId);
        
        if (response.status === 200) {
            toast.success("Route deleted successfully");
            setRoutes(routes.filter(route => route.id !== routeId));
        } else {
            toast.error("Failed to delete route.");
        }
    } catch (error) {
        console.error("Delete error:", error);
        toast.error("Server error while deleting.");
    }
  };

  // --- 3. FIX: LOGOUT FUNCTION ---
  const handleLogout = () => {
      // Clear all auth data
      localStorage.removeItem('token');
      localStorage.removeItem('user_name');
      localStorage.removeItem('role');
      
      toast.success("Logged out successfully");
      navigate('/login'); // Redirect to login page
  };

  return (
    <div className="panel-wrapper">
      
      {/* Header */}
      <div className="panel-header">
        <Container className="py-3">
            <div className="panel-header-content">
                <h4 className="panel-title">
                    <span className="text-danger me-2"><FaBus /></span> 
                    Bus Operator Panel
                </h4>
                
                {/* --- Buttons --- */}
                <div className="panel-controls">
                    <Button 
                        variant="outline-primary" 
                        size="sm" 
                        className="me-2 fw-bold"
                        onClick={() => navigate('/bus-tickets')} 
                    >
                        <FaTicketAlt className="me-1"/> Tickets & Payments
                    </Button>
                    
                    {/* FIXED LOGOUT BUTTON */}
                    <Button 
                        variant="outline-dark" 
                        size="sm" 
                        onClick={handleLogout}
                    >
                        Logout
                    </Button>
                </div>
            </div>

            {/* Tabs */}
            <div className="d-flex justify-content-center">
                <div className="tabs-container shadow-sm">
                    <Button 
                        variant={activeTab === 'dashboard' ? 'white' : 'light'} 
                        className={`tab-btn ${activeTab === 'dashboard' ? 'tab-btn-active' : 'text-muted'}`}
                        onClick={() => setActiveTab('dashboard')}
                    >
                        Dashboard Overview
                    </Button>
                    <Button 
                        variant={activeTab === 'my-routes' ? 'primary' : 'light'} 
                        className={`tab-btn ${activeTab === 'my-routes' ? 'bg-primary text-white shadow-sm' : 'text-muted'}`}
                        onClick={() => setActiveTab('my-routes')}
                    >
                        My Routes ({routes.length})
                    </Button>
                </div>
            </div>
        </Container>
      </div>

      <Container className="pb-5">
        
        <div className="d-flex justify-content-between align-items-center mb-4">
            <h4 className="fw-bold text-secondary mb-0">Managed Routes</h4>
            <Button 
                variant="outline-danger" 
                className="rounded-pill px-4 fw-bold"
                onClick={() => navigate('/add-bus-routes')} 
            >
                <FaPlus className="me-2" /> Add Route
            </Button>
        </div>

        {loading ? (
            <div className="text-center py-5">
                <Spinner animation="border" variant="danger" />
                <p className="text-muted mt-2">Loading your routes...</p>
            </div>
        ) : routes.length > 0 ? (
            
            <Card className="routes-card">
                <Table hover responsive className="mb-0 align-middle">
                    <thead className="bg-light">
                        <tr>
                            <th className="py-3 ps-4 border-0">Route Info</th>
                            <th className="py-3 border-0 text-center">Trip Timings</th>
                            <th className="py-3 border-0 text-center">Status</th>
                            <th className="py-3 pe-4 border-0 text-end">Actions</th>
                        </tr>
                    </thead>
                    <tbody>
                        {routes.map((route) => (
                            <tr key={route.id} style={{ borderBottom: '1px solid #f0f0f0' }}>
                                
                                <td className="ps-4 py-3">
                                    <div className="d-flex align-items-center">
                                        <div className="bg-light rounded-circle p-2 me-3 text-danger">
                                            <FaMapMarkerAlt />
                                        </div>
                                        <div>
                                            <div className="fw-bold text-dark" style={{ fontSize: '1.05rem' }}>
                                                {route.start_location} <FaArrowRight className="mx-1 text-muted small" /> {route.end_location}
                                            </div>
                                            {route.via && (
                                                <div className="text-info small fw-bold">
                                                    Via: {route.via}
                                                </div>
                                            )}
                                            <div className="text-muted small opacity-75">Route ID: #{route.id}</div>
                                        </div>
                                    </div>
                                </td>

                                <td className="text-center">
                                    {route.trips.map((trip, idx) => (
                                        <Badge key={idx} bg="light" text="dark" className="border px-3 py-2 rounded-pill fw-normal">
                                            <FaClock className="text-danger me-2" />
                                            {trip.start_time?.slice(0,5)} - {trip.end_time?.slice(0,5)}
                                        </Badge>
                                    ))}
                                </td>

                                <td className="text-center">
                                    <Badge bg="success" className="px-3 py-2 rounded-pill fw-normal">
                                        Active
                                    </Badge>
                                </td>

                                <td className="text-end pe-4">
                                    <Button 
                                        variant="light" 
                                        size="sm" 
                                        className="text-danger fw-bold px-3 border-0"
                                        style={{ backgroundColor: '#fff5f5' }}
                                        onClick={() => handleDelete(route.id)}
                                    >
                                        Delete
                                    </Button>
                                </td>
                            </tr>
                        ))}
                    </tbody>
                </Table>
            </Card>

        ) : (
            <div className="text-center py-5">
                <div className="display-1 text-muted opacity-25 mb-3"><FaBus /></div>
                <h4 className="text-muted">No Routes Added Yet</h4>
                <p className="text-muted small">Start by adding your first bus route.</p>
                <Button variant="danger" onClick={() => navigate('/add-bus-routes')}>Add New Route</Button>
            </div>
        )}

      </Container>
    </div>
  );
}