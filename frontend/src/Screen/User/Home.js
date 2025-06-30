import React, { useState, useEffect, useRef } from 'react';
import { Container, Button } from 'react-bootstrap';
import Emotion from '../../Component/Emotion';
import Assigned from '../../Component/Assigned';
import './../../App.css'

function Home() {
  const [isFreeWriting, setIsFreeWriting] = useState(true); 
  const [isActive, setIsActive] = useState(false); 

  const emotionRef = useRef(null);  // Reference to the Emotion component

  const handleSwitch = () => {
    setIsFreeWriting(!isFreeWriting); 
  };

  // Intersection Observer setup to track the visibility of the Emotion component
  useEffect(() => {
    const observer = new IntersectionObserver(
      (entries) => {
        const entry = entries[0];
        // When the Emotion component is in view, set isActive to true
        if (entry.isIntersecting) {
          setIsActive(true);
        } else {
          setIsActive(false);
        }
      },
      {
        threshold: 0.5, // The Emotion component needs to be 50% visible before triggering the callback
      }
    );

    if (emotionRef.current) {
      observer.observe(emotionRef.current);
    }

    return () => {
      if (emotionRef.current) {
        observer.unobserve(emotionRef.current);
      }
    };
  }, []);

  return (
    <div className="my-5 text-center">
      <Button
        variant="secondary"
        onClick={handleSwitch}
        style={{ position: 'absolute', right: 10, top: 80}}
      >
        {isFreeWriting ? "Switch to Prompt Writing" : "Switch to Free Writing"}
      </Button>
      
      <div
        ref={emotionRef} // Attach the reference to the Emotion box
        className={`emotion-box ${isActive ? "active" : ""}`}
      >
        {isFreeWriting ? <Emotion /> : <Assigned />}
      </div>
    </div>
  );
}

export default Home;
