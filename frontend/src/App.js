import React, {  } from 'react';
import { Navbar, Container, } from 'react-bootstrap';
import 'bootstrap/dist/css/bootstrap.min.css';
import { BrowserRouter as Router, Route, Routes, } from 'react-router-dom'; 
import './App.css';

//Default screens
//none 

//User's screens
import Home from './Screen/User/Home';
import Link2 from './Screen/User/Link2'; 
import Link3 from './Screen/User/Link3'; 
import DecisionLine from './Screen/User/DecisionLine';
import Login from './Screen/User/Login';
import Sidebar from './Component/Sidebar';
import Playground from './Screen/User/Playground'

//Doctor's screens
import Chat from './Screen/Doctor/Chat';
import Dashboard from './Screen/Doctor/Dashboard';



function App() {
  return (
    <div className="App">
      <Router>

        
        <Sidebar />
        <Navbar variant="dark" expand="lg" className="navbar">
          <Container fluid>
          </Container>
        </Navbar>

        <Routes>
          <Route path="/" element={<Home />} />
          <Route path="/link2" element={<Link2 />} />
          <Route path="/link3" element={<Link3 />} />
          <Route path="/link4" element={<DecisionLine/>} /> 
          <Route path="/link5" element={<Login/>} />
          <Route path="/link6" element={<Playground/>} />
          
          <Route path="/link7" element={<Chat/>} />
          <Route path="/link8" element={<Dashboard/>} />
        </Routes>

      </Router>
    </div>
  );
}

export default App;
