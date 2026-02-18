import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import axios from 'axios';

const Signup = () => {
    const navigate = useNavigate();
    const [formData, setFormData] = useState({
        name: '',
        email: '',
        password: '',
        role: 'student',
        hostelBlock: ''
    });
    const [loading, setLoading] = useState(false);

    const { name, email, password, role, hostelBlock } = formData;

    const onChange = e => setFormData({ ...formData, [e.target.name]: e.target.value });

    const onSubmit = async e => {
        e.preventDefault();
        setLoading(true);
        try {
            const config = {
                headers: { 'Content-Type': 'application/json' }
            };
            const body = JSON.stringify({ name, email, password, role, hostelBlock });
            await axios.post('http://localhost:5000/api/auth/register', body, config);

            alert('Registration Successful! Please login.');
            navigate('/login');

        } catch (err) {
            console.error(err.response?.data);
            alert('Signup failed: ' + (err.response?.data?.msg || 'Error'));
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="auth-container">
            <div className="card auth-card">
                <div className="auth-header">
                    <div className="auth-icon">🏠</div>
                    <h2 className="auth-title">Create Account</h2>
                    <p className="auth-subtitle">Join the Intelligent Hostel System</p>
                </div>
                <form onSubmit={onSubmit}>
                    <div className="form-group">
                        <label>Full Name</label>
                        <input
                            type="text"
                            name="name"
                            value={name}
                            onChange={onChange}
                            placeholder="John Doe"
                            required
                        />
                    </div>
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
                            placeholder="Min. 6 characters"
                            required
                        />
                    </div>
                    <div className="form-group">
                        <label>Role</label>
                        <select name="role" value={role} onChange={onChange}>
                            <option value="student">Student</option>
                            <option value="warden">Warden</option>
                            <option value="admin">Admin</option>
                        </select>
                    </div>
                    {role === 'student' && (
                        <div className="form-group">
                            <label>Hostel Block</label>
                            <select name="hostelBlock" value={hostelBlock} onChange={onChange}>
                                <option value="">Select Block</option>
                                <option value="A">Block A</option>
                                <option value="B">Block B</option>
                                <option value="C">Block C</option>
                                <option value="D">Block D</option>
                            </select>
                        </div>
                    )}
                    <button type="submit" className="btn btn-primary btn-full" disabled={loading}>
                        {loading ? 'Creating Account...' : 'Create Account'}
                    </button>
                    <p className="auth-footer">
                        Already have an account? <Link to="/login" className="auth-link">Sign In</Link>
                    </p>
                </form>
            </div>
        </div>
    );
};

export default Signup;
