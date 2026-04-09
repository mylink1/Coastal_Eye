// src/components/Navbar.jsx
import React from 'react';
import { NavLink } from 'react-router-dom';
import { Info, Thermometer, Wind, Home } from 'lucide-react';

const Navbar = ({ weather }) => {
    return (
        <nav className="navbar">
            <div className="navbar-logo">
                <img src="https://i.ibb.co/SXB6ph0K/preview.png" alt="logo" />
            </div>
            
                {weather ? (
                    <div className="navbar-weather">
                        <span className="location">{weather.name}</span>
                        <div className="weather-item">
                            <Thermometer size={16} />
                            <span>{Math.round(weather.main.temp)}°C</span>
                        </div>
                        <div className="weather-item">
                            <Wind size={16} />
                            <span>{weather.wind.speed} m/s</span>
                        </div>
                        <span className="description">({weather.weather[0].description})</span>
                    </div>
                ) : (
                    <div className="navbar-weather">Loading weather...</div>
                )}
                <div className="navbar-links">
                    <NavLink to="/" end><Home size={18} /> Home</NavLink>
                    <NavLink to="/about"><Info size={18} /> Guidelines</NavLink>
                </div>
        </nav>
    );
};

export default Navbar;
