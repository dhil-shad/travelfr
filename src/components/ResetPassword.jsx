import React, { useState } from 'react';
import { Container, Card, Form, Button } from 'react-bootstrap';
import { useParams, useNavigate } from 'react-router-dom';
import { toast } from 'react-toastify';
import { resetPasswordAPI } from '../api/fetchApi';

export default function ResetPassword() {
    const { uid, token } = useParams(); // Get from URL
    const navigate = useNavigate();

    const [password, setPassword] = useState('');
    const [confirmPassword, setConfirmPassword] = useState('');

    const handleSubmit = async (e) => {
        e.preventDefault();
        if (password !== confirmPassword) return toast.error("Passwords do not match");

        try {
            const res = await resetPasswordAPI({ password, uidb64: uid, token });
            if (res.status === 200) {
                toast.success("Password Reset Successful! Login now.");
                navigate('/login');
            }
        } catch (error) {
            toast.error("Invalid or Expired Link.");
        }
    };

    return (
        <Container className="d-flex justify-content-center align-items-center" style={{ minHeight: '80vh' }}>
            <Card className="p-4 shadow-sm border-0" style={{ width: '400px' }}>
                <h3 className="text-center fw-bold mb-3 text-danger">New Password</h3>
                <Form onSubmit={handleSubmit}>
                    <Form.Group className="mb-3">
                        <Form.Control type="password" placeholder="New Password" onChange={(e) => setPassword(e.target.value)} required />
                    </Form.Group>
                    <Form.Group className="mb-3">
                        <Form.Control type="password" placeholder="Confirm Password" onChange={(e) => setConfirmPassword(e.target.value)} required />
                    </Form.Group>
                    <Button variant="danger" type="submit" className="w-100 fw-bold">Reset Password</Button>
                </Form>
            </Card>
        </Container>
    );
}
