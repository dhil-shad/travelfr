import React, { useEffect, useState } from 'react';
import { useSearchParams, useNavigate } from 'react-router-dom';
import { FaBus, FaClock, FaLongArrowAltRight } from 'react-icons/fa';
import { searchBusAPI } from '../api/fetchApi';
import Header from './Header'; 
import Footer from './Footer'; 
import './SearchResults.css';

const BRAND_RED = "#D32F2F";

export default function SearchResults() {
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();
  
  const fromQuery = searchParams.get('from');
  const toQuery = searchParams.get('to');

  const [buses, setBuses] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showModal, setShowModal] = useState(false);
  const [selectedRoute, setSelectedRoute] = useState(null);
  const [timelineData, setTimelineData] = useState([]);

  useEffect(() => {
    fetchBuses();
  }, [fromQuery, toQuery]);

  const fetchBuses = async () => {
    setLoading(true);
    try {
        const response = await searchBusAPI(fromQuery, toQuery);
        if (response.status === 200) {
            setBuses(response.data);
        }
    } catch (error) {
        console.error("Search failed", error);
    } finally {
        setLoading(false);
    }
  };

  const handleShowTimeline = (route) => {
    setSelectedRoute(route);
    const start = { name: route.start_location, type: 'start', time: route.trips[0]?.start_time?.slice(0,5) };
    const intermediates = (route.stop_list || []).map(stop => ({
        name: stop.location_name,
        type: 'stop',
        time: '' 
    }));
    const end = { name: route.end_location, type: 'end', time: route.trips[0]?.end_time?.slice(0,5) };

    setTimelineData([start, ...intermediates, end]);
    setShowModal(true);
  };

  return (
    <div className="search-results-page">
      <Header />

      <div className="search-summary-bar">
        <div className="custom-container">
            <h5 className="search-summary-title">
                Results: <span className="location-text">{fromQuery}</span> 
                <FaLongArrowAltRight className="arrow-icon" /> 
                <span className="location-text">{toQuery}</span>
            </h5>
        </div>
      </div>

      <div className="custom-container main-content">
        {loading ? (
            <div className="loader-container">
                <div className="custom-spinner"></div>
            </div>
        ) : buses.length > 0 ? (
            <div className="bus-list">
                {buses.map((route) => (
                    <div className="bus-card-custom" key={route.id}>
                        <div className="bus-info-grid">
                            {/* Bus Name Section */}
                            <div className="bus-name-section">
                                <h5 className="bus-name-title">{route.bus_name}</h5>
                                <small className="route-id">Route ID: #{route.id}</small>
                            </div>

                            {/* Journey Visual Section */}
                            <div className="journey-visual-section">
                                <div className="journey-stop text-left">
                                    <div className="location-display">{route.start_location}</div>
                                    <small className="text-muted">{route.trips[0]?.start_time?.slice(0,5)}</small>
                                </div>

                                <div className="bus-icon-wrapper-custom">
                                    <div className="visual-separator"></div>
                                    <FaBus className="bus-icon" />
                                </div>

                                <div className="journey-stop text-right">
                                    <div className="location-display">{route.end_location}</div>
                                    <small className="text-muted">{route.trips[0]?.end_time?.slice(0,5)}</small>
                                </div>
                            </div>

                            {/* Button Section */}
                            <div className="action-section">
                                <button 
                                    className="live-timeline-btn-custom"
                                    onClick={() => handleShowTimeline(route)}
                                >
                                    Live Timeline
                                </button>
                                
                            </div>
                        </div>

                        {/* Schedules */}
                        <div className="schedules-footer">
                            <small className="schedule-label">Schedules:</small>
                            <div className="badge-group">
                                {route.trips.map((t, i) => (
                                    <span key={i} className="schedule-badge-custom">
                                        <FaClock /> {t.start_time?.slice(0,5)}
                                    </span>
                                ))}
                            </div>
                        </div>
                    </div>
                ))}
            </div>
        ) : (
            <div className="no-results">
                <FaBus className="empty-icon" />
                <h4>No buses found.</h4>
                <button className="back-btn" onClick={() => navigate('/home')}>Go Back</button>
            </div>
        )}
      </div>
      
      {/* Custom Modal */}
      {showModal && (
        <div className="modal-overlay" onClick={() => setShowModal(false)}>
            <div className="modal-content-custom" onClick={e => e.stopPropagation()}>
                <div className="modal-header-custom">
                    <h5>{selectedRoute?.bus_name} <small>Route Timeline</small></h5>
                    <button className="close-btn" onClick={() => setShowModal(false)}>&times;</button>
                </div>
                <div className="modal-body-custom">
                    {timelineData.map((stop, index) => (
                        <div key={index} className="timeline-item">
                            <div className="timeline-visual">
                                <div className="dot" style={{ 
                                    backgroundColor: stop.type === 'start' ? 'green' : stop.type === 'end' ? BRAND_RED : '#6c757d'
                                }}></div>
                                {index !== timelineData.length - 1 && <div className="line"></div>}
                            </div>
                            <div className="timeline-text">
                                <div className={`stop-name ${stop.type === 'stop' ? 'secondary' : ''}`}>{stop.name}</div>
                                {stop.time && <small className="stop-time"><FaClock /> {stop.time}</small>}
                            </div>
                        </div>
                    ))}
                </div>
                <div className="modal-footer-custom">
                    <button className="btn-secondary-custom" onClick={() => setShowModal(false)}>Close</button>
                    <button className="btn-primary-custom">Track on Map</button>
                </div>
            </div>
        </div>
      )}

      <Footer />
    </div>
  );
}