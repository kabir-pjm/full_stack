import React from 'react';
import { Link } from 'react-router-dom';

const Home = () => {
    return (
        <main className="container">
            <section className="hero">
                <div className="hero-badge">AI-Powered Hostel Management</div>
                <h1>Intelligent Hostel<br /><span className="hero-highlight">Management System</span></h1>
                <p>
                    An advanced platform with AI-powered complaint triage, role-based access control,
                    and a RAG-based policy chatbot for seamless hostel operations.
                </p>
                <div className="hero-buttons">
                    <Link to="/login" className="btn btn-primary">Get Started</Link>
                    <a href="#features" className="btn btn-secondary">Explore Features</a>
                </div>
            </section>

            <section id="features" className="features-section">
                <h2 className="section-title">Platform Features</h2>
                <div className="dashboard-grid">
                    <div className="card feature-card">
                        <div className="feature-icon">🤖</div>
                        <h3>AI Complaint Triage</h3>
                        <p>Gemini AI automatically classifies priority, category, and sentiment of every complaint in real-time.</p>
                    </div>
                    <div className="card feature-card">
                        <div className="feature-icon">🔐</div>
                        <h3>Role-Based Access</h3>
                        <p>Students, Wardens, and Admins each get tailored dashboards with appropriate permissions and views.</p>
                    </div>
                    <div className="card feature-card">
                        <div className="feature-icon">💬</div>
                        <h3>Policy Chatbot (RAG)</h3>
                        <p>Ask any hostel policy question and get instant answers using Retrieval-Augmented Generation.</p>
                    </div>
                    <div className="card feature-card">
                        <div className="feature-icon">📊</div>
                        <h3>Analytics Dashboard</h3>
                        <p>Wardens get real-time analytics on complaint trends, resolution rates, and priority distributions.</p>
                    </div>
                </div>
            </section>

            <section className="tech-section">
                <h2 className="section-title">System Architecture</h2>
                <div className="tech-grid">
                    <div className="tech-item">
                        <span className="tech-label">Frontend</span>
                        <span className="tech-value">React + Vite</span>
                    </div>
                    <div className="tech-item">
                        <span className="tech-label">Backend</span>
                        <span className="tech-value">Node.js + Express</span>
                    </div>
                    <div className="tech-item">
                        <span className="tech-label">Database</span>
                        <span className="tech-value">MongoDB + Mongoose</span>
                    </div>
                    <div className="tech-item">
                        <span className="tech-label">AI Engine</span>
                        <span className="tech-value">Google Gemini API</span>
                    </div>
                    <div className="tech-item">
                        <span className="tech-label">Auth</span>
                        <span className="tech-value">JWT + RBAC</span>
                    </div>
                    <div className="tech-item">
                        <span className="tech-label">Search</span>
                        <span className="tech-value">Cosine Similarity RAG</span>
                    </div>
                </div>
            </section>
        </main>
    );
};

export default Home;
