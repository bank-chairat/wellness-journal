import React, { useState, useEffect } from "react";
import { Link } from "react-router-dom";
import { FaBars, FaTimes } from "react-icons/fa";
import "./Sidebar.css"; 
import { useAuth } from './../Contexts/AuthContext'

const Sidebar = () => {
  const [isOpen, setIsOpen] = useState(false);
  const [showColorDropdown, setShowColorDropdown] = useState(false);
  const [showFontDropdown, setShowFontDropdown] = useState(false);
  const [selectedColor, setSelectedColor] = useState("B-on-W"); // default color theme
  const [selectedFont, setSelectedFont] = useState("Monospace");

  const { user } = useAuth();

  const toggleSidebar = () => {
    setIsOpen(!isOpen);
  };

  useEffect(() => {
    document.body.style.fontFamily = selectedFont; 
  }, [selectedColor, selectedFont]);
  
  
  return (
    <>
      {/* Sidebar Header */}
      <div style={{ backgroundColor: 'white', height: '50px', width: '100%', zIndex: 1000, position: 'fixed', top: 0, left: 0 }}>
        <img src='logo-1.png' alt='banner' style={{ height: '90px', position: 'absolute', top: -16, left: -16 }} /> 
        <div style={{ height: '50px', width: '200px', zIndex: 1000, position: 'absolute', right: 0, display: 'inline-flex', justifyContent: 'space-around', alignItems: 'center' }}>
          
          <Link to="/link4" className="top-bt" style={{ textDecoration: "none" }}>
           Contact
          </Link>

          <Link to="/link5" className="top-bt" style={{ textDecoration: "none" }}>
           {user ? 'Profile' : 'Sign in'}
          </Link>

        </div>  

      </div>
        <div style={{ backgroundColor: 'white', height: '20px', width: '100%', zIndex: 1000, position: 'fixed', top: '50px', left: 0, borderBottom: '1px solid rgba(0, 0, 0, 0.1)' }}>
        <div style={{ backgroundColor: 'rgba(0, 0, 0, 0.05)', height: '20px', width: '100%', zIndex: 1000, position: 'fixed', top: '50px', left: 0, borderBottom: '1px solid rgba(0, 0, 0, 0.1)' }}>
      </div>

      </div>

    

      {/* Sidebar Menu */}
      <div className={`sidebar ${isOpen ? "open" : ""}`}>
      <ul className="sidebar-menu">
        {/* User's screen */}
        {user && user.user_metadata && user.user_metadata.role === 'doctor' ? (
          <>
            <li><Link to="/link8" onClick={toggleSidebar}>User</Link></li>
            <li><Link to="/link7" onClick={toggleSidebar}>Chat</Link></li>
          </>
        ) : (
          <>
            <li><Link to="/" onClick={toggleSidebar}>Home</Link></li>
            <li><Link to="/link2" onClick={toggleSidebar}>Archive</Link></li>
            <li><Link to="/link6" onClick={toggleSidebar}>Game</Link></li>
            <li><Link to="/link3" onClick={toggleSidebar}>---</Link></li>
          </>
        )}
      </ul>
      </div>

    </>
  );
};

export default Sidebar;
