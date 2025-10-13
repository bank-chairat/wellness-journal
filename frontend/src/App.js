import React, { useState } from 'react';
import { Navbar} from 'react-bootstrap';
import { BrowserRouter as Router, Route, Routes, } from 'react-router-dom'; 
import './App.css';

import Sidebar from './Component/Sidebar'// SideBar
import Home from './Screen/Home';                  // Journal
import Archive from './Screen/Archive';             // Archive
import Goal from './Screen/Goal'               // Goals 

// NavBar
import Reflection from './Screen/Reflection'              // will be Chat with AI  
import Contact from './Screen/Contact';  // Contact/About us
import Dashboard from './Screen/Dashboard';
           

function App() {
  const [user, setUser] = useState(null)
  // console.log(user.id)
  return (
    <div className="App">
      <Router>
        <Navbar variant="dark" expand="lg" className="navbar"></Navbar>
        <Sidebar />
        <Routes>
           {/* SideBar */}
          <Route path="/" element={<Home user={user} setUser={setUser}/>} />
          <Route path="/archive" element={<Archive user={user} />} />   
          <Route path="/goals" element={<Goal user={user}/>} />
          
          {/* NavBar */}
          <Route path="/reflection" element={<Reflection user={user}/>} />
          <Route path="/dashboard" element={<Dashboard user={user}/>} />
          <Route path="/contact" element={<Contact/>} /> 
        </Routes>
      </Router>
    </div>
  );
}

export default App;
