import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import axios from 'axios';

const Login = () => {
    const navigate = useNavigate();
    const [formData, setFormData] = useState({
        email: '',
        password: ''
    });
    const [loading, setLoading] = useState(false);

    const { email, password } = formData;

    const onChange = e => setFormData({ ...formData, [e.target.name]: e.target.value });

    const onSubmit = async e => {
        e.preventDefault();
        setLoading(true);
        try {
            const config = {
                headers: { 'Content-Type': 'application/json' }
            };
            const body = JSON.stringify({ email, password });
            const res = await axios.post('http://localhost:5000/api/auth/login', body, config);

            // Save token and user info
            localStorage.setItem('token', res.data.token);
            localStorage.setItem('userRole', res.data.user.role);
            localStorage.setItem('userName', res.data.user.name);
            localStorage.setItem('userId', res.data.user.id);

            // Redirect based on role
            const role = res.data.user.role;
            if (role === 'student') navigate('/student');
            else if (role === 'warden') navigate('/warden');
            else if (role === 'admin') navigate('/admin');
            else if (role === 'inspector') navigate('/inspector');
            else navigate('/');

        } catch (err) {
            console.error(err.response?.data);
            alert('Login failed: ' + (err.response?.data?.msg || 'Error'));
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="auth-container">
            <div className="card auth-card">
                <div className="auth-header">
                    <div className="auth-icon">🔐</div>
                    <h2 className="auth-title">Welcome Back</h2>
                    <p className="auth-subtitle">Sign in to your hostel account</p>
                </div>
                <form onSubmit={onSubmit}>
                    <div className="form-group">
                        <label>Email Address</label>
                        <input
                            type="email"
                            name="email"
                            value={email}
                            onChange={onChange}
                            placeholder="you@university.edu"
                            required
                        />
                    </div>
                    <div className="form-group">
                        <label>Password</label>
                        <input
                            type="password"
                            name="password"
                            value={password}
                            onChange={onChange}
                            placeholder="••••••••"
                            required
                        />
                    </div>
                    <button type="submit" className="btn btn-primary btn-full" disabled={loading}>
                        {loading ? 'Signing in...' : 'Sign In'}
                    </button>
                    <p className="auth-footer">
                        Don't have an account? <Link to="/signup" className="auth-link">Create Account</Link>
                    </p>
                </form>
            </div>
        </div>
    );
};

export default Login;
