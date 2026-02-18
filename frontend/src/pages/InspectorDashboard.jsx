import React, { useState } from 'react';
import axios from 'axios';
import { useNavigate } from 'react-router-dom';

const InspectorDashboard = () => {
    const navigate = useNavigate();
    const [formData, setFormData] = useState({
        location: 'Room',
        items: '', // Comma separated for simplicity in this MVP
        rating: 5
    });

    const onSubmit = async (e) => {
        e.preventDefault();
        const token = localStorage.getItem('token');
        if (!token) {
            navigate('/login');
            return;
        }

        try {
            const config = { headers: { 'x-auth-token': token, 'Content-Type': 'application/json' } };
            // Parse items string into objects
            const itemObjects = formData.items.split(',').map(item => ({
                name: item.trim(),
                status: 'Needs Inspection' // Default status
            }));

            const body = {
                location: formData.location,
                rating: parseInt(formData.rating),
                items: itemObjects
            };

            await axios.post('http://localhost:5000/api/inspections', body, config);
            alert('Inspection Report Submitted');
            setFormData({ location: 'Room', items: '', rating: 5 });

        } catch (err) {
            console.error(err);
            alert('Error submitting report. Ensure you are logged in as Inspector.');
        }
    };

    return (
        <div class="container" style={{ padding: '60px 0' }}>
            <h2>Inspector Dashboard</h2>
            <div class="card" style={{ maxWidth: '600px', margin: '30px auto' }}>
                <h3>New Inspection Report</h3>
                <form onSubmit={onSubmit} style={{ marginTop: '20px' }}>
                    <div class="form-group">
                        <label>Location</label>
                        <select
                            value={formData.location}
                            onChange={e => setFormData({ ...formData, location: e.target.value })}
                        >
                            <option value="Room">Room</option>
                            <option value="Corridor">Corridor</option>
                            <option value="Washroom">Washroom</option>
                            <option value="Mess">Mess</option>
                        </select>
                    </div>
                    <div class="form-group">
                        <label>Items to Inspect (Comma separated)</label>
                        <textarea
                            value={formData.items}
                            onChange={e => setFormData({ ...formData, items: e.target.value })}
                            placeholder="e.g. Fan, Light, Table"
                            rows="3"
                        ></textarea>
                    </div>
                    <div class="form-group">
                        <label>Overall Rating (1-5)</label>
                        <input
                            type="number"
                            min="1"
                            max="5"
                            value={formData.rating}
                            onChange={e => setFormData({ ...formData, rating: e.target.value })}
                        />
                    </div>
                    <button type="submit" class="btn btn-primary" style={{ width: '100%' }}>Submit Report</button>
                </form>
            </div>
        </div>
    );
};

export default InspectorDashboard;
