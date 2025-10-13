import React from "react";
import { Link } from "react-router-dom";
import "../Styling/Sidebar.css"

const Sidebar = () => {
  return (
    <>
      {/* NavBar */}
      <div style={{ backgroundColor: 'white', height: '50px', width: '100%', zIndex: 1000, position: 'fixed', top: 0, left: 0, backgroundColor: ''}}>
        <img src='logo-1.png' alt='banner' style={{ height: '90px', position: 'absolute', top: -16, left: -16 }} /> 
        <div style={{ height: '50px', width: '400px', zIndex: 1000, position: 'absolute', right: 0, display: 'inline-flex', justifyContent: 'space-around', alignItems: 'center', backgroundColor: '' }}>
          <Link to="/reflection" className="top-bt" style={{ textDecoration: "none" }}>
           Reflection
          </Link>

          <Link to="/dashboard" className="top-bt" style={{ textDecoration: "none" }}>
           Dashboard
          </Link>

          <Link to="/contact" className="top-bt" style={{ textDecoration: "none" }}>
           Contact
          </Link>
        </div>  
        <div style={{ backgroundColor: 'rgba(0, 0, 0, 0.05)', height: '20px', width: '100%', zIndex: 1000, position: 'fixed', top: '50px', left: 0, borderBottom: '1px solid rgba(0, 0, 0, 0.1)' }}></div>
      </div>    

      {/* SideBar */}
      <div className='sidebar'>
        <ul className="sidebar-menu">
          <li><Link to="/" >Journal</Link></li>
          <li><Link to="/archive" >Archive</Link></li>
          {/* <li><Link to="/goals" >Goals</Link></li> */}
        </ul>
      </div>
    </>
  );
};

export default Sidebar;


