import React, { useState, useEffect, useRef } from 'react';
import Draggable from 'react-draggable';

import './../App.css'
import CurrentDateTime from '../Component/Calendar';
import Status from '../Component/Status'; 

// for cleaner code
import Tip from '../Component/WritingOptions/Tip';
import Icons from '../Component/WritingOptions/Icons';

import FreeWriting from '../Component/WritingOptions/FreeWriting';
import PromptWriting from '../Component/WritingOptions/PrompWriting';
import AiWriting from '../Component/WritingOptions/AiWriting';

const APP_URL = process.env.REACT_APP_SERVER_URL || 'http://127.0.0.1:5001'; 

// might add time-dependent sky color later
function Home({ user, setUser }) {
  const [isMobile, setIsMobile] = useState(window.innerWidth < 600);
  const [openComponents, setOpenComponents] = useState(['FreeWriting']); //option that is being opened 
  const toggleComponent = (component) => {
    setOpenComponents((prevComponents) => 
      prevComponents.includes(component) 
        ? prevComponents                 // do nothing if already open
        : [...prevComponents, component] // add if not open
    );
  };

  const [showHelp, setShowHelp] = useState(() => {
    const today = new Date().toLocaleDateString();
    const dismissedDate = localStorage.getItem('helpDismissedDate');
    return dismissedDate !== today;  // True (show) if dismissed date is not today
  });
  const handleDismissHelp = () => {
    const today = new Date().toLocaleDateString();
    localStorage.setItem('helpDismissedDate', today);
    setShowHelp(false); 
  };

  // will make this (including form) a component later
  // const [user, setUser] = useState('')
  const [username, setUsername] = useState('')

  const createGuestUser = async (e) => {
    e.preventDefault(); // prevent page reload

    try {
      const response = await fetch(`${APP_URL}/guest`, { 
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ username })
      })

      const data = await response.json()
      console.log(data)

      if (response.ok) {
        setUser(data.user)
        localStorage.setItem('guest_user', JSON.stringify(data.user));
        setUsername(''); // Clear input
      } else {
        console.error('Server error:', data.error);
      }
    } catch (error) {
      console.error('Guest creation failed:', error);
    }
  };

  useEffect(() => {
    const storedUser = localStorage.getItem('guest_user');
    if (storedUser) setUser(JSON.parse(storedUser));
  }, [])

  // detect screen size
  useEffect(() => {
    const handleResize = () => {
      setIsMobile(window.innerWidth < 600);
    };

    window.addEventListener('resize', handleResize);
    return () => window.removeEventListener('resize', handleResize);
  }, []);

  return (
    <div style={{ position: 'relative', backgroundImage: "url('/sky.gif')", backgroundSize: 'cover', backgroundRepeat: 'no-repeat', backgroundPosition: 'bottom center', height: '100vh', overflow: 'hidden', }}>
      <div style={{ position: 'absolute', top: 0, left: 0, width: '100%', height: '100%', backgroundImage: "url('/nature.png')", backgroundSize: 'cover', backgroundRepeat: 'no-repeat', backgroundPosition: 'bottom center'}}>
        <div style={{ marginLeft: 90, marginTop: 10}}>
          {user ? (
            <>
              {/* Date - Greeting - Streak */}
              <div style={{marginTop: 24, display: 'flex', justifyContent: 'space-between', alignItems: 'start', backgroundColor: ''}}>
                <div style={{}}>
                  <CurrentDateTime />
                  {/* Greeting Message & Daily Checking-in  */}
                  <p> Hi {user.username}, how are you today?</p>
                  {/* <div style={{ backgroundColor: 'white', width: 150, display: 'flex', justifyContent: 'center'}}>1 2 3 4 5 6 7 8 9</div> */}
                  {isMobile && <Status user={user} />}
                </div>
                {!isMobile && <Status user={user} />}
              </div>
            
              {/* Icons: Free Writing - Prompt Writing -  AI Assistant - Show Tip (Help) */}
              
              {!(showHelp && isMobile) && (
                <div style={{ position: 'fixed', right: 15, marginTop: 15, bottom: 0 }}>
                  <Icons toggleComponent={toggleComponent} isMobile={isMobile} setShowHelp={setShowHelp} />
                </div>
              )}
          

              {/* Suggestion/Help/Tip */}
              {showHelp && ( <Tip handleDismissHelp={handleDismissHelp}/>)}

              {/* Components that are being shown */} 
              {openComponents.map((type, index) => {
                // only allow AiWriting for bigger screen
                if ((isMobile) && type === 'AiWriting') return null; 

                const Component = {
                  FreeWriting: FreeWriting,
                  PromptWriting: PromptWriting,
                  AiWriting: AiWriting
                }[type];

                return (
                  <Draggable key={type} >
                    <div
                      style={{
                        cursor: 'grab',
                        position: 'absolute',   borderRadius: 15, backgroundColor: 'rgba(255, 255, 255, 0.5)', padding: 5, marginBottom: 10, backdropFilter: 'blur(3px)',
                        top: isMobile ? 180 + index * 15 : 140 + index * 15,
                        left: showHelp ?  520 + index * 15 : 90 + index * 15,
                        width: type == 'AiWriting'  
                          ? 1000
                          : (isMobile ? 300 : 500),
                        zIndex: 100 + index, 
                      }}
                    >
                      <button
                        onClick={() => setOpenComponents((prev) => prev.filter((item) => item !== type))}
                        style={{ position: 'absolute', right: 0, top: 0, background: 'transparent', border: 'none', fontSize: '1.2rem', fontWeight: 'bold', color: '#444', cursor: 'pointer', marginRight: 5, }}
                      >
                          －
                      </button>
                      <Component user={user} isMobile={isMobile}/>
                    </div>
                  </Draggable>
                );
              })} 
            </>
          ) : (
            // before creating a guest user id
            <div style={{ display: 'flex', height: '86vh', justifyContent: 'center', alignItems: 'center'}}>
              <form onSubmit={createGuestUser}>
                <input
                  style={{  backgroundColor: 'rgba(255, 255, 255, 0.5)', padding: 8, width: 300 }}
                  type="text"
                  placeholder="What?"
                  value={username}
                  onChange={(e) => setUsername(e.target.value)}
                  required
                />
                <button type="submit" 
                  style={{borderRadius: 0}}
                >
                  is my name
                </button>
              </form>
            </div>
          )} 

        </div>
      </div>
    </div>
  );
}

export default Home;


// import EmotionSummary from '../../Component/EmotionSummary';