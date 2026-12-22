import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import api, { errorMessage } from '../api';
import logo from "../asset/logo-icon.png";
import "../css/login.css";

const Login = ({ setIsAuthenticated }) => {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const navigate = useNavigate();

  const handleLogin = async (e) => {
    e.preventDefault();
    setError('');
    try {
      const res = await api.post('/login', { email, password });
      localStorage.setItem('token', res.data.token);
      setIsAuthenticated(true);
      navigate('/students');
    } catch (err) {
      setError(errorMessage(err, 'Login failed'));
    }
  };

  return (
    <main className="login-page">
      <form className="login-card card" onSubmit={handleLogin}>
        <img src={logo} alt="" className="login-logo" />
        <h1>Admin Login</h1>
        <p className="login-subtitle">Sign in to manage student records</p>

        {error && <p className="error-message" role="alert">{error}</p>}

        <div className="field">
          <label htmlFor="email">Email</label>
          <input id="email" className="input" type="email" placeholder="admin@college.edu"
            value={email} onChange={(e) => setEmail(e.target.value)} autoComplete="username" required />
        </div>

        <div className="field">
          <label htmlFor="password">Password</label>
          <input id="password" className="input" type="password" placeholder="Enter your password"
            value={password} onChange={(e) => setPassword(e.target.value)} autoComplete="current-password" required />
        </div>

        <button type="submit" className="btn btn-primary login-button">Login</button>
      </form>
    </main>
  );
};

export default Login;
