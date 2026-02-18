import React, { useEffect, useState } from 'react';
import axios from 'axios';
import { Chart as ChartJS, ArcElement, Tooltip, Legend } from 'chart.js';
import { Pie, Doughnut } from 'react-chartjs-2';
import { useNavigate } from 'react-router-dom';

ChartJS.register(ArcElement, Tooltip, Legend);

const AdminDashboard = () => {
    const navigate = useNavigate();
    const [stats, setStats] = useState({
        total: 0,
        resolved: 0,
        pending: 0,
        typeCounts: {},
        resolutionRate: 0
    });

    useEffect(() => {
        const fetchData = async () => {
            const token = localStorage.getItem('token');
            if (!token) {
                navigate('/login');
                return;
            }

            try {
                const config = { headers: { 'x-auth-token': token } };
                // Fetch complaints
                const res = await axios.get('http://localhost:5000/api/complaints', config);
                processData(res.data);
            } catch (err) {
                console.error(err);
                if (err.response?.status === 401) navigate('/login');
            }
        };
        fetchData();
    }, [navigate]);

    const processData = (complaints) => {
        const total = complaints.length;
        const resolved = complaints.filter(c => c.status === 'resolved').length;
        const pending = total - resolved;
        const typeCounts = {};

        complaints.forEach(c => {
            typeCounts[c.type] = (typeCounts[c.type] || 0) + 1;
        });

        setStats({
            total,
            resolved,
            pending,
            typeCounts,
            resolutionRate: total === 0 ? 0 : ((resolved / total) * 100).toFixed(1)
        });
    };

    const pieData = {
        labels: Object.keys(stats.typeCounts),
        datasets: [
            {
                label: '# of Issues',
                data: Object.values(stats.typeCounts),
                backgroundColor: [
                    'rgba(255, 99, 132, 0.2)',
                    'rgba(54, 162, 235, 0.2)',
                    'rgba(255, 206, 86, 0.2)',
                    'rgba(75, 192, 192, 0.2)',
                    'rgba(153, 102, 255, 0.2)',
                ],
                borderColor: [
                    'rgba(255, 99, 132, 1)',
                    'rgba(54, 162, 235, 1)',
                    'rgba(255, 206, 86, 1)',
                    'rgba(75, 192, 192, 1)',
                    'rgba(153, 102, 255, 1)',
                ],
                borderWidth: 1,
            },
        ],
    };

    const statusData = {
        labels: ['Resolved', 'Pending'],
        datasets: [
            {
                data: [stats.resolved, stats.pending],
                backgroundColor: ['#4caf50', '#ff9800'],
            },
        ],
    };

    return (
        <div class="container" style={{ padding: '60px 0' }}>
            <h2>Admin Dashboard</h2>

            <div class="dashboard-grid" style={{ marginBottom: '40px', marginTop: '30px' }}>
                <div class="card stat-card">
                    <h3 class="stat-number">{stats.total}</h3>
                    <p>Total Issues</p>
                </div>
                <div class="card stat-card">
                    <h3 class="stat-number">{stats.resolutionRate}%</h3>
                    <p>Resolution Rate</p>
                </div>
                <div class="card stat-card">
                    <h3 class="stat-number">{stats.pending}</h3>
                    <p>Pending Issues</p>
                </div>
            </div>

            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '30px' }}>
                <div class="card">
                    <h3 style={{ marginBottom: '20px', textAlign: 'center' }}>Issues by Type</h3>
                    <div style={{ height: '300px', display: 'flex', justifyContent: 'center' }}>
                        <Pie data={pieData} />
                    </div>
                </div>
                <div class="card">
                    <h3 style={{ marginBottom: '20px', textAlign: 'center' }}>Status Distribution</h3>
                    <div style={{ height: '300px', display: 'flex', justifyContent: 'center' }}>
                        <Doughnut data={statusData} />
                    </div>
                </div>
            </div>
        </div>
    );
};

export default AdminDashboard;
