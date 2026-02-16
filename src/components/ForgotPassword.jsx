import React, { useState } from 'react';
import { Container, Card, Form, Button } from 'react-bootstrap';
import { toast } from 'react-toastify';
import { forgotPasswordAPI } from '../api/fetchApi';

export default function ForgotPassword() {
    const [email, setEmail] = useState('');
    const [loading, setLoading] = useState(false);

    const handleSubmit = async (e) => {
        e.preventDefault();
        setLoading(true);
        try {
            await forgotPasswordAPI(email);
            toast.success("Reset link sent! Check your inbox.");
        } catch (error) {
            toast.error("Something went wrong. Try again.");
        } finally {
            setLoading(false);
        }
    };

    return (
        <Container className="d-flex justify-content-center align-items-center" style={{ minHeight: '80vh' }}>
            <Card className="p-4 shadow-sm border-0" style={{ width: '400px' }}>
                <h3 className="text-center fw-bold mb-3 text-danger">Forgot Password?</h3>
                <p className="text-muted small text-center mb-4">Enter your email and we'll send you a reset link.</p>
                <Form onSubmit={handleSubmit}>
                    <Form.Group className="mb-3">
                        <Form.Control
                            type="email"
                            placeholder="Enter your email"
                            value={email}
                            onChange={(e) => setEmail(e.target.value)}
                            required
                        />
                    </Form.Group>
                    <Button variant="danger" type="submit" className="w-100 fw-bold" disabled={loading}>
                        {loading ? 'Sending...' : 'Send Reset Link'}
                    </Button>
                </Form>
            </Card>
        </Container>
    );
}
