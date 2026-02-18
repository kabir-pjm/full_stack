import React, { useEffect, useState } from 'react';
import axios from 'axios';
import { useNavigate } from 'react-router-dom';
import Chatbot from '../components/Chatbot';

const StudentDashboard = () => {
    const navigate = useNavigate();
    const [complaints, setComplaints] = useState([]);
    const [newComplaint, setNewComplaint] = useState({
        type: 'electric',
        description: '',
        isEmergency: false,
        roomNumber: ''
    });
    const [submitting, setSubmitting] = useState(false);
    const [lastTriage, setLastTriage] = useState(null);

    useEffect(() => {
        const fetchComplaints = async () => {
            const token = localStorage.getItem('token');
            if (!token) { navigate('/login'); return; }
            try {
                const config = { headers: { 'x-auth-token': token } };
                const res = await axios.get('http://localhost:5000/api/complaints', config);
                setComplaints(res.data);
            } catch (err) {
                console.error(err);
                if (err.response?.status === 401) navigate('/login');
            }
        };
        fetchComplaints();
    }, [navigate]);

    const onSubmit = async (e) => {
        e.preventDefault();
        const token = localStorage.getItem('token');
        setSubmitting(true);
        setLastTriage(null);
        try {
            const config = { headers: { 'x-auth-token': token, 'Content-Type': 'application/json' } };
            const res = await axios.post('http://localhost:5000/api/complaints', newComplaint, config);
            setComplaints([res.data, ...complaints]);
            setLastTriage({
                priority: res.data.ai_priority,
                category: res.data.ai_category,
                sentiment: res.data.ai_sentiment
            });
            setNewComplaint({ type: 'electric', description: '', isEmergency: false, roomNumber: '' });
        } catch (err) {
            console.error(err);
            alert('Error submitting complaint');
        } finally {
            setSubmitting(false);
        }
    };

    const getPriorityClass = (priority) => {
        switch (priority) {
            case 'High': return 'priority-high';
            case 'Medium': return 'priority-medium';
            case 'Low': return 'priority-low';
            default: return '';
        }
    };

    const userName = localStorage.getItem('userName') || 'Student';

    return (
        <div className="container page-container">
            <div className="page-header">
                <div>
                    <h2>Welcome, {userName} 👋</h2>
                    <p className="page-subtitle">Report issues and track their resolution</p>
                </div>
            </div>

            <div className="dashboard-grid" style={{ gridTemplateColumns: '1fr 2fr' }}>
                {/* New Complaint Form */}
                <div className="card">
                    <h3 className="card-title">📝 Report Issue</h3>
                    <form onSubmit={onSubmit} style={{ marginTop: '16px' }}>
                        <div className="form-group">
                            <label>Issue Type</label>
                            <select
                                value={newComplaint.type}
                                onChange={(e) => setNewComplaint({ ...newComplaint, type: e.target.value })}
                            >
                                <option value="electric">Electrical</option>
                                <option value="plumbing">Plumbing</option>
                                <option value="furniture">Furniture</option>
                                <option value="cleaning">Cleaning</option>
                                <option value="internet">Internet</option>
                                <option value="civil">Civil</option>
                                <option value="security">Security</option>
                                <option value="other">Other</option>
                            </select>
                        </div>
                        <div className="form-group">
                            <label>Room Number</label>
                            <input
                                type="text"
                                value={newComplaint.roomNumber}
                                onChange={(e) => setNewComplaint({ ...newComplaint, roomNumber: e.target.value })}
                                placeholder="e.g., 203"
                            />
                        </div>
                        <div className="form-group">
                            <label>Description</label>
                            <textarea
                                rows="4"
                                value={newComplaint.description}
                                onChange={(e) => setNewComplaint({ ...newComplaint, description: e.target.value })}
                                placeholder="Describe the issue in detail..."
                                required
                            ></textarea>
                        </div>
                        <div className="form-group">
                            <label className="checkbox-label">
                                <input
                                    type="checkbox"
                                    checked={newComplaint.isEmergency}
                                    onChange={(e) => setNewComplaint({ ...newComplaint, isEmergency: e.target.checked })}
                                />
                                <span>🚨 Emergency</span>
                            </label>
                        </div>
                        <button type="submit" className="btn btn-primary btn-full" disabled={submitting}>
                            {submitting ? '🤖 AI Analyzing...' : 'Submit Report'}
                        </button>
                    </form>

                    {/* AI Triage Result */}
                    {lastTriage && (
                        <div className="triage-result">
                            <h4>🤖 AI Triage Result</h4>
                            <div className="triage-badges">
                                <span className={`badge ${getPriorityClass(lastTriage.priority)}`}>
                                    Priority: {lastTriage.priority}
                                </span>
                                <span className="badge badge-category">
                                    Category: {lastTriage.category}
                                </span>
                                <span className="badge badge-sentiment">
                                    Sentiment: {lastTriage.sentiment}
                                </span>
                            </div>
                        </div>
                    )}
                </div>

                {/* Complaints List */}
                <div className="card">
                    <h3 className="card-title">📋 My Complaints</h3>
                    <div className="complaints-list" style={{ marginTop: '16px' }}>
                        {complaints.length === 0 ? (
                            <p className="empty-state">No complaints reported yet. Use the form to report an issue.</p>
                        ) : (
                            complaints.map(c => (
                                <div key={c._id} className={`complaint-card ${getPriorityClass(c.ai_priority)}`}>
                                    <div className="complaint-header">
                                        <div className="complaint-meta">
                                            <span className={`badge ${getPriorityClass(c.ai_priority)}`}>{c.ai_priority}</span>
                                            <span className="badge badge-category">{c.ai_category}</span>
                                            {c.roomNumber && <span className="badge badge-neutral">Room {c.roomNumber}</span>}
                                        </div>
                                        <span className={`status-badge status-${c.status}`}>{c.status}</span>
                                    </div>
                                    <p className="complaint-description">{c.description}</p>
                                    <div className="complaint-footer">
                                        <span className="complaint-date">📅 {new Date(c.dateReported).toLocaleDateString()}</span>
                                        {c.isEmergency && <span className="badge priority-high">🚨 Emergency</span>}
                                    </div>
                                </div>
                            ))
                        )}
                    </div>
                </div>
            </div>

            {/* Chatbot FAB */}
            <Chatbot />
        </div>
    );
};

export default StudentDashboard;
