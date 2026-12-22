import React from 'react';
import { Link, NavLink, useNavigate } from 'react-router-dom';
import "../css/navbar.css";
import logo from "../asset/logo-icon.png";

const Navbar = ({ setIsAuthenticated }) => {
  const navigate = useNavigate();

  const handleLogout = () => {
    localStorage.removeItem('token');
    setIsAuthenticated(false);
    navigate('/login');
  };

  return (
    <header className="navbar">
      <Link to="/students" className="nav-brand">
        <img src={logo} alt="" className="nav-logo" />
        <span>Student Management System</span>
      </Link>

      <nav className="nav-links">
        {/* NavLink adds the "active" class to the link of the current page */}
        <NavLink to="/students" className="nav-link">Students</NavLink>
        <NavLink to="/add-student" className="nav-link">Add Student</NavLink>
        <button onClick={handleLogout} className="btn btn-outline btn-sm">Logout</button>
      </nav>
    </header>
  );
};

export default Navbar;
