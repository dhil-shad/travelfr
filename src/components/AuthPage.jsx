import { useState, useEffect } from 'react';
import { FaBusAlt, FaMapMarkerAlt, FaEye, FaEyeSlash } from 'react-icons/fa';
import { useNavigate } from 'react-router-dom';
import { toast } from 'react-toastify';
import { Container, Row, Col, Card, Form, Button, InputGroup } from 'react-bootstrap';

// IMPORT API FUNCTIONS
import { loginAPI, registerAPI } from '../api/fetchApi';

const BRAND_RED = "#D32F2F"; 

import './AuthPage.css';

export default function AuthPage() {
  const [isLogin, setIsLogin] = useState(true);
  const navigate = useNavigate();
  
  // Form States
  const [formData, setFormData] = useState({
    username: '',      
    email: '',         
    password: '',
    confirmPassword: '' 
  });
  const [showPassword, setShowPassword] = useState(false);
  const [rememberMe, setRememberMe] = useState(false);

  // --- Load Remembered Email ---
  useEffect(() => {
    const remembered = localStorage.getItem('rememberedEmail');
    if (remembered) {
        setFormData(prev => ({ ...prev, email: remembered }));
        setRememberMe(true);
    }
  }, []);

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const handleForgotPassword = () => {
    if (!formData.email) {
        toast.warning("Please enter your email first.");
        return;
    }
    toast.info(`Password reset link sent to ${formData.email} (Mock)`);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    
    // 1. Validation for Signup
    if (!isLogin && formData.password !== formData.confirmPassword) {
        toast.error("Passwords do not match!");
        return;
    }

    // Remember Me Logic
    if (isLogin && rememberMe) {
        localStorage.setItem('rememberedEmail', formData.email);
    } else {
        localStorage.removeItem('rememberedEmail');
    }

    try {
      let result;

      // 2. Call the correct API function
      if (isLogin) {
          result = await loginAPI(formData);
      } else {
          result = await registerAPI(formData);
      }

      // 3. Check Status (200 OK or 201 Created)
      if (result.status === 200 || result.status === 201) {
          const data = result.data;
          
          // Save token and role
          if (data.token) {
              localStorage.setItem('token', data.token);
              if (data.role) localStorage.setItem('role', data.role);
              
              // Correctly access username from nesting if it exists, or fallback to formData
              const nameToStore = data.user?.username || data.username || formData.username;
              localStorage.setItem('user_name', nameToStore);

              toast.success(isLogin ? "Welcome back!" : "Account created successfully!");
              
              // Dynamic Redirect
              setTimeout(() => {
                 if (data.role === 'bus') {
                     navigate('/bus-panel');
                 } else {
                     navigate('/');
                 }
              }, 1500);
          }
      } else {
          // This block is for non-200/201 success codes if axios doesn't throw
          toast.error("Request failed with status: " + result.status);
      }
      
    } catch (error) {
      console.error("Login Error:", error);
      // Handle Axios Error specifically to show backend message
      const errorMsg = error.response?.data?.error || error.response?.data?.message || "An unexpected error occurred.";
      toast.error(typeof errorMsg === 'object' ? JSON.stringify(errorMsg) : errorMsg);
    }
  };

  return (
    <div className="auth-wrapper">
      <Container>
        <Row className="justify-content-center">
          <Col md={10} lg={9}>
            <Card className="auth-card shadow-lg">
              <Row className="g-0">
                
                {/* LEFT SIDE */}
                <Col md={6} className="auth-brand-section">
                    <div className="auth-brand-icon-wrapper">
                        <FaBusAlt /> 
                        <FaMapMarkerAlt />
                    </div>
                    <h1 className="auth-brand-title">TravelSync</h1>
                    <p className="auth-brand-subtitle">Your journey, perfectly synced.</p>
                </Col>

                {/* RIGHT SIDE */}
                <Col md={6} className="auth-form-section">
                  <h2 className="auth-form-title">
                    {isLogin ? 'LOGIN' : 'SIGN UP'}
                  </h2>
                  
                  <Form onSubmit={handleSubmit}>
                    
                    {!isLogin && (
                       <Form.Group className="mb-3">
                         <Form.Label className="fw-bold small">Username</Form.Label>
                         <Form.Control type="text" name="username" placeholder="Daniel Gallego" className="auth-input" onChange={handleChange} required />
                       </Form.Group>
                    )}

                    <Form.Group className="mb-3">
                      <Form.Label className="fw-bold small">Email Address</Form.Label>
                      <Form.Control type="email" name="email" value={formData.email} placeholder="john@gmail.com" className="auth-input" onChange={handleChange} required />
                    </Form.Group>

                    <Form.Group className="mb-3">
                      <Form.Label className="fw-bold small">Password</Form.Label>
                      <InputGroup>
                        <Form.Control 
                            type={showPassword ? "text" : "password"} 
                            name="password" 
                            placeholder="********" 
                            className="auth-input" 
                            onChange={handleChange} 
                            required 
                            style={{borderTopRightRadius: 0, borderBottomRightRadius: 0}}
                        />
                        <InputGroup.Text 
                            onClick={() => setShowPassword(!showPassword)} 
                            style={{ cursor: 'pointer', background: '#f8f9fa', border: 'none', borderTopRightRadius: '50px', borderBottomRightRadius: '50px' }}
                        >
                            {showPassword ? <FaEyeSlash /> : <FaEye />}
                        </InputGroup.Text>
                      </InputGroup>
                    </Form.Group>

                    {!isLogin && (
                      <Form.Group className="mb-3">
                        <Form.Label className="fw-bold small">Confirm Password</Form.Label>
                        <Form.Control type="password" name="confirmPassword" placeholder="********" className="auth-input" onChange={handleChange} required  />
                      </Form.Group>
                    )}

                    {isLogin && (
                        <div className="d-flex justify-content-between small mb-4">
                            <Form.Check 
                                type="checkbox" 
                                label="Remember Me" 
                                checked={rememberMe}
                                onChange={(e) => setRememberMe(e.target.checked)}
                            />
                            <span className="auth-link" onClick={handleForgotPassword}>Forgot Password?</span>
                        </div>
                    )}

                    <Button type="submit" className="auth-btn">
                      {isLogin ? 'Log in' : 'Create Account'}
                    </Button>
                  </Form>

                  <p className="text-center mt-4 small">
                    {isLogin ? "Don't have an account? " : "Already have an account? "}
                    <span className="auth-link" onClick={() => setIsLogin(!isLogin)}>
                      {isLogin ? 'Sign up' : 'Log in'}
                    </span>
                  </p>
                  
                  {isLogin && (
                    <p className="text-center small mt-2 fw-bold text-secondary" style={{cursor: 'pointer'}} onClick={() => navigate('/bus-register')}>
                        Register your Bus
                    </p>
                  )}

                </Col>
              </Row>
            </Card>
          </Col>
        </Row>
      </Container>
    </div>
  );
}