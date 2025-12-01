import React from 'react';
import { NavLink } from 'react-router-dom';

export default function Navbar() {
  const navHeaderStyle = {
    backgroundColor: '#fff',
    padding: '0 20px',
    borderBottom: '1px solid #e2e8f0',
    display: 'flex',
    alignItems: 'center',
    height: '50px' // Fixed height for layout calculations
  };

  const navStyle = {
    display: 'flex',
    gap: '20px'
  };

  const linkStyle = {
    color: '#6b7280',
    textDecoration: 'none',
    fontSize: '16px',
    padding: '15px 5px',
    fontWeight: '500',
  };

  const activeLinkStyle = {
    fontWeight: '700',
    color: '#000',
    borderBottom: '2px solid #2563eb',
  };

  return (
    <header style={navHeaderStyle}>
      <nav style={navStyle}>
        <NavLink
          to="/"
          style={({ isActive }) => (isActive ? { ...linkStyle, ...activeLinkStyle } : linkStyle)}
        >
          Instructions
        </NavLink>
        <NavLink
          to="/app"
          style={({ isActive }) => (isActive ? { ...linkStyle, ...activeLinkStyle } : linkStyle)}
        >
          Analysis
        </NavLink>
      </nav>
    </header>
  );
}