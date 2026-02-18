import React, { useEffect, useState } from 'react';
import axios from 'axios';
import { Chart as ChartJS, ArcElement, Tooltip, Legend, CategoryScale, LinearScale, BarElement } from 'chart.js';
import { Doughnut, Bar } from 'react-chartjs-2';
import { useNavigate } from 'react-router-dom';

ChartJS.register(ArcElement, Tooltip, Legend, CategoryScale, LinearScale, BarElement);

const WardenDashboard = () => {
    const navigate = useNavigate();
    const [complaints, setComplaints] = useState([]);
    const [loading, setLoading] = useState(true);
    const [filter, setFilter] = useState('all');

    useEffect(() => {
        const fetchData = async () => {
            const token = localStorage.getItem('token');
            if (!token) { navigate('/login'); return; }

            try {
                const config = { headers: { 'x-auth-token': token } };
                const res = await axios.get('http://localhost:5000/api/complaints/all', config);
                setComplaints(res.data);
            } catch (err) {
                console.error(err);
                if (err.response?.status === 401 || err.response?.status === 403) navigate('/login');
            } finally {
                setLoading(false);
            }
        };
        fetchData();
    }, [navigate]);

    const updateStatus = async (id, status) => {
        const token = localStorage.getItem('token');
        try {
            const config = { headers: { 'x-auth-token': token, 'Content-Type': 'application/json' } };
            await axios.patch(`http://localhost:5000/api/complaints/${id}/status`, { status }, config);
            setComplaints(complaints.map(c => c._id === id ? { ...c, status } : c));
        } catch (err) {
            alert('Error updating status');
        }
    };

    // Stats
    const total = complaints.length;
    const highCount = complaints.filter(c => c.ai_priority === 'High').length;
    const pendingCount = complaints.filter(c => c.status === 'pending').length;
    const resolvedCount = complaints.filter(c => c.status === 'resolved').length;

    // Category chart
    const categoryCounts = {};
    complaints.forEach(c => { categoryCounts[c.ai_category] = (categoryCounts[c.ai_category] || 0) + 1; });

    const categoryData = {
        labels: Object.keys(categoryCounts),
        datasets: [{
            data: Object.values(categoryCounts),
            backgroundColor: ['#ef4444', '#3b82f6', '#f59e0b', '#10b981', '#8b5cf6', '#ec4899', '#6366f1', '#14b8a6'],
            borderWidth: 0
        }]
    };

    // Priority chart
    const priorityData = {
        labels: ['High', 'Medium', 'Low'],
        datasets: [{
            label: 'Complaints',
            data: [
                complaints.filter(c => c.ai_priority === 'High').length,
                complaints.filter(c => c.ai_priority === 'Medium').length,
                complaints.filter(c => c.ai_priority === 'Low').length
            ],
            backgroundColor: ['#ef4444', '#f59e0b', '#10b981'],
            borderRadius: 8,
            borderWidth: 0
        }]
    };

    const filteredComplaints = filter === 'all' ? complaints : complaints.filter(c => c.ai_priority === filter);

    const getPriorityClass = (priority) => {
        switch (priority) {
            case 'High': return 'priority-high';
            case 'Medium': return 'priority-medium';
            case 'Low': return 'priority-low';
            default: return '';
        }
    };

    const getSentimentIcon = (sentiment) => {
        switch (sentiment) {
            case 'Panic': return '🚨';
            case 'Angry': return '😠';
            case 'Frustrated': return '😤';
            case 'Neutral': return '😐';
            default: return '📝';
        }
    };

    if (loading) {
        return (
            <div className="container page-container">
                <div className="loading-state">
                    <div className="spinner"></div>
                    <p>Loading dashboard...</p>
                </div>
            </div>
        );
    }

    return (
        <div className="container page-container">
            <div className="page-header">
                <div>
                    <h2>Warden Dashboard</h2>
                    <p className="page-subtitle">AI-Powered Complaint Management & Analytics</p>
                </div>
            </div>

            {/* Stats Row */}
            <div className="stats-grid">
                <div className="card stat-card stat-blue">
                    <h3 className="stat-number">{total}</h3>
                    <p>Total Complaints</p>
                </div>
                <div className="card stat-card stat-red">
                    <h3 className="stat-number">{highCount}</h3>
                    <p>High Priority</p>
                </div>
                <div className="card stat-card stat-yellow">
                    <h3 className="stat-number">{pendingCount}</h3>
                    <p>Pending</p>
                </div>
                <div className="card stat-card stat-green">
                    <h3 className="stat-number">{resolvedCount}</h3>
                    <p>Resolved</p>
                </div>
            </div>

            {/* Charts */}
            <div className="charts-grid">
                <div className="card">
                    <h3 className="card-title">AI Category Distribution</h3>
                    <div className="chart-container">
                        <Doughnut data={categoryData} options={{ plugins: { legend: { position: 'bottom' } }, cutout: '60%' }} />
                    </div>
                </div>
                <div className="card">
                    <h3 className="card-title">Priority Breakdown</h3>
                    <div className="chart-container">
                        <Bar data={priorityData} options={{
                            plugins: { legend: { display: false } },
                            scales: { y: { beginAtZero: true, ticks: { stepSize: 1 } } }
                        }} />
                    </div>
                </div>
            </div>

            {/* Complaints List */}
            <div className="card" style={{ marginTop: '24px' }}>
                <div className="card-header-row">
                    <h3 className="card-title">All Complaints</h3>
                    <div className="filter-group">
                        {['all', 'High', 'Medium', 'Low'].map(f => (
                            <button
                                key={f}
                                className={`filter-btn ${filter === f ? 'active' : ''}`}
                                onClick={() => setFilter(f)}
                            >
                                {f === 'all' ? 'All' : f}
                            </button>
                        ))}
                    </div>
                </div>

                <div className="complaints-list">
                    {filteredComplaints.length === 0 ? (
                        <p className="empty-state">No complaints found.</p>
                    ) : (
                        filteredComplaints.map(c => (
                            <div key={c._id} className={`complaint-card ${getPriorityClass(c.ai_priority)}`}>
                                <div className="complaint-header">
                                    <div className="complaint-meta">
                                        <span className={`badge ${getPriorityClass(c.ai_priority)}`}>{c.ai_priority}</span>
                                        <span className="badge badge-category">{c.ai_category}</span>
                                        <span className="badge badge-sentiment" title={c.ai_sentiment}>
                                            {getSentimentIcon(c.ai_sentiment)} {c.ai_sentiment}
                                        </span>
                                    </div>
                                    <span className={`status-badge status-${c.status}`}>{c.status}</span>
                                </div>
                                <p className="complaint-description">{c.description}</p>
                                <div className="complaint-footer">
                                    <div className="complaint-info">
                                        <span>👤 {c.studentId?.name || 'Unknown'}</span>
                                        <span>📧 {c.studentId?.email || ''}</span>
                                        <span>🏢 Block {c.studentId?.hostelBlock || 'N/A'}</span>
                                        <span>📅 {new Date(c.dateReported).toLocaleDateString()}</span>
                                    </div>
                                    <div className="complaint-actions">
                                        {c.status !== 'resolved' && (
                                            <>
                                                {c.status === 'pending' && (
                                                    <button className="btn btn-sm btn-warning" onClick={() => updateStatus(c._id, 'in-progress')}>
                                                        Mark In-Progress
                                                    </button>
                                                )}
                                                <button className="btn btn-sm btn-success" onClick={() => updateStatus(c._id, 'resolved')}>
                                                    Mark Resolved
                                                </button>
                                            </>
                                        )}
                                    </div>
                                </div>
                            </div>
                        ))
                    )}
                </div>
            </div>
        </div>
    );
};

export default WardenDashboard;
