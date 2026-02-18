import React, { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';

const Navbar = () => {
    const navigate = useNavigate();
    const [isLoggedIn, setIsLoggedIn] = useState(false);
    const [role, setRole] = useState('');
    const [userName, setUserName] = useState('');

    useEffect(() => {
        const token = localStorage.getItem('token');
        const userRole = localStorage.getItem('userRole');
        const name = localStorage.getItem('userName');
        if (token) {
            setIsLoggedIn(true);
            setRole(userRole || '');
            setUserName(name || '');
        }
    }, []);

    const getDashboardLink = () => {
        switch (role) {
            case 'student': return '/student';
            case 'warden': return '/warden';
            case 'admin': return '/admin';
            case 'inspector': return '/inspector';
            default: return '/';
        }
    };

    const handleLogout = () => {
        localStorage.removeItem('token');
        localStorage.removeItem('userRole');
        localStorage.removeItem('userName');
        localStorage.removeItem('userId');
        setIsLoggedIn(false);
        navigate('/');
    };

    return (
        <header className="header">
            <div className="container header-content">
                <Link to="/" className="logo">IHMS</Link>
                <nav className="nav-links">
                    {isLoggedIn ? (
                        <>
                            <span className="nav-user-info">
                                <span className="nav-role-badge">{role}</span>
                                {userName}
                            </span>
                            <Link to={getDashboardLink()} className="btn btn-secondary btn-sm">Dashboard</Link>
                            <button onClick={handleLogout} className="btn btn-danger btn-sm">Logout</button>
                        </>
                    ) : (
                        <>
                            <Link to="/login" className="btn btn-secondary btn-sm">Login</Link>
                            <Link to="/signup" className="btn btn-primary btn-sm">Sign Up</Link>
                        </>
                    )}
                </nav>
            </div>
        </header>
    );
};

export default Navbar;
