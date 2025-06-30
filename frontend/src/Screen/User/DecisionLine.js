import React, { useState } from 'react';
import { useAuth } from '../../Contexts/AuthContext';

function DecisionLine() {
  return (
    <div style={{ marginLeft: 120, marginTop: 20 }}>
      <h2>About us</h2>
      <p>We are a small passionate team committed to bringing innovative solutions to the world. 
        Our goal is to make life easier with cutting-edge technology and customer-centric approaches. 
        We value quality, creativity, and collaboration in everything we do.  
      </p>
      <p>(random generared text from GPT)</p>
      
      
      <h3>Contact Information</h3>
      <ul>
        <li><strong>Email:</strong> support@example.com</li>
        <li><strong>Phone:</strong> +1 (123) 456-7890</li>
        <li><strong>Address:</strong> 123 Help St, Support City, ST 12345</li>
      </ul>

      {/* <h3>Send us a message</h3>
      <form>
        <div style={{ marginBottom: '1rem' }}>
          <label htmlFor="name">Name</label><br />
          <input type="text" id="name" name="name" style={{ width: '100%' }} required />
        </div>
        <div style={{ marginBottom: '1rem' }}>
          <label htmlFor="email">Email</label><br />
          <input type="email" id="email" name="email" style={{ width: '100%' }} required />
        </div>
        <div style={{ marginBottom: '1rem' }}>
          <label htmlFor="message">Message</label><br />
          <textarea id="message" name="message" rows="5" style={{ width: '100%' }} required />
        </div>
        <button type="submit">Send</button>
      </form> */}
    </div>
  );
}


export default DecisionLine;
