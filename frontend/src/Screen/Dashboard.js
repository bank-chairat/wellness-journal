import React, { useState, useEffect } from 'react';
import EmotionSummary from '../Component/SummaryComponents/EmotionSummary';
import MoodChart from '../Component/SummaryComponents/MoodChart';

const Personalization = ({ user }) => {
  // Styling
  const sectionStyle = {
    marginBottom: 5,
    backgroundColor: '#fff',
    padding: '6px 8px',
    borderRadius: '8px',
    boxShadow: '0 1px 3px rgba(0, 0, 0, 0.1)',
  };
  const sectionHeaderStyle = {
    cursor: 'pointer',
    display: 'flex',
    justifyContent: 'space-between',
  };

  // Personalization Options
  const [showPersonal, setShowPersonal] = useState(true);
  const [theme, setTheme] = useState('Light');

  const [showEmotion, setShowEmotion] = useState(true);
  const [aiSummary, setAiSummary] = useState(true)
  const [graphView, setGraphView] = useState('Weekly Summary');
  const [positiveTrends, setPositiveTrends] = useState(true);
  
  const [showNotification, setShowNotification] = useState(true);
  const [emailReminders, setEmailReminders] = useState(true);
  const [checkInTime, setCheckInTime] = useState('9:00 AM');
  
  return (
    <div style={{ padding: 5,}}>
    
      {/* Theme Sections */}
      <div style={sectionStyle}>
        <div style={sectionHeaderStyle} onClick={() => setShowPersonal(!showPersonal)}>
          <span>🎨 Personalization</span>
          <span>{showPersonal ? '▾' : '▸'}</span>
        </div>
        {showPersonal && (
          <div>
            <p><strong>Theme:</strong>
              <select value={theme} onChange={(e) => setTheme(e.target.value)} style={{ marginLeft: 10 }}>
                <option value="Light">🌞 Morning</option>
                <option value="Dark">🌚 Night</option>
              </select>
            </p>
            <p><strong>Font:</strong> Roboto Mono</p>
          </div>
        )}
      </div>

      {/* Summary Setting Sections*/}
      <div style={sectionStyle}>
        <div style={sectionHeaderStyle} onClick={() => setShowEmotion(!showEmotion)}>
          <span>📊 Emotion Summary</span>
          <span>{showEmotion ? '▾' : '▸'}</span>
        </div>
        {showEmotion && (
          <div>
            <p><strong>AI Summary:</strong>
              <label style={{ marginLeft: 10 }}>
                <input type="checkbox" checked={aiSummary} onChange={() => setAiSummary(!aiSummary)} />
                <span style={{ marginLeft: 6 }}>On</span>
              </label>
            </p>
            <p><strong>Progress View:</strong>
              <select value={graphView} onChange={(e) => setGraphView(e.target.value)} style={{ marginLeft: 10 }}>
                <option value="Weekly Summary">Weekly</option>
                <option value="Monthly Summary">Monthly</option>
                <option value="Yearly Summary">Yearly</option>
              </select>
            </p>
            <p><strong>Highlight Positivity:</strong>
              <label style={{ marginLeft: 10 }}>
                <input type="checkbox" checked={positiveTrends} onChange={() => setPositiveTrends(!positiveTrends)} />
                <span style={{ marginLeft: 6 }}>On</span>
              </label>
            </p>
          </div>
        )}
      </div>

      {/* Notification Sections */}
      <div style={sectionStyle}>
        <div style={sectionHeaderStyle} onClick={() => setShowNotification(!showNotification)}>
          <span>🔔 Notifications</span>
          <span>{showNotification ? '▾' : '▸'}</span>
        </div>
        {showNotification && (
          <div>
            <p><strong>Email Reminders:</strong>
              <label style={{ marginLeft: 10 }}>
                <input type="checkbox" checked={emailReminders} onClick={() => setEmailReminders(!emailReminders)} />
                <span style={{ marginLeft: 6 }}>On</span>
              </label>
            </p>
            <p><strong>Check-in Time:</strong>
              <input type="time" value={checkInTime} onChange={(e) => setCheckInTime(e.target.value)} style={{ marginLeft: 10 }} />
            </p>
            <p><strong>AI Updates:</strong> Subscribed</p>
          </div>
        )}  
      </div>
    </div>
  );
};
const TextSummary = ({ user }) => {
  return (
    <div style={{ backgroundColor: '', height: 250, overflow: 'scroll', margin: 5}}>
      <div style={{ backgroundColor: 'white', padding: 5,  }}>
        <p><strong>🧠 Smart AI User Summary:</strong> Based on your recent journaling and check-ins, your emotional resilience is improving. You tend to express more positivity in the mornings and show a balanced emotional tone overall. Gratitude entries and personal reflections have increased in depth, indicating strong emotional insight and growth.</p>
      </div>

      <div style={{ backgroundColor: 'white', padding: 5,  }}>
        <p><strong>📊 Statistical User Summary:</strong> Your average mood rating this month is <strong>6.8</strong>. Peaks typically occur on Fridays and Sundays, while lower scores are more frequent mid-week. You've logged 22 entries, with 68% expressing positive or neutral sentiment. Your mood trend line shows a slight upward curve over the past two weeks.</p>
      </div>
    </div>
  )
};

const Dashboard = ({ user }) => {
  // In response to small screen
  const [isMobile, setIsMobile] = useState(window.innerWidth < 600);
  const [showEmotionSummary, setShowEmotionSummary] = useState(true);
  const [showMoodChart, setShowMoodChart] = useState(true);
  const [showTextSummary, setShowTextSummary] = useState(true);
  const [showSettingsDropdown, setShowSettingsDropdown] = useState(false);
  
  useEffect(() => {
    const handleResize = () => {
      setIsMobile(window.innerWidth < 600);
    };

    window.addEventListener('resize', handleResize);
    return () => window.removeEventListener('resize', handleResize);
  }, []);

  return (
    <div style={{ display: isMobile ? '' : 'flex', }}>
      {/* User Summary Sections */}
      <div style={{ flex: 3, backgroundImage: "url('/sky.gif')", backgroundSize: 'cover', backgroundRepeat: 'no-repeat',  height: '100vh', marginLeft: 40, }}>
        <div style={{width: '100%', height: 'calc(100% - 60px)', backgroundImage: "url('/nature.png')", backgroundSize: 'cover', backgroundRepeat: 'no-repeat', backgroundPosition: 'bottom center', overflowY: 'auto',}}> 
          {/* Mobile Setting Button */}
          {isMobile && (
            <div style={{ backgroundColor: '', marginTop: 5 }}>
              <button
                onClick={() => setShowSettingsDropdown(!showSettingsDropdown)}
                style={{  borderRadius: 0, backgroundColor: 'transparent', }}
              >
                <span className="material-icons" >settings</span>  
              </button>
            </div>
          )}
          {isMobile && showSettingsDropdown && (
            <div style={{ position: 'fixed', top: 100, right: 5, left: 55, bottom: 10, padding: 20, zIndex: 9999, overflowY: 'auto', backgroundImage: "url('/sky.gif')",}} >
              <Personalization />
            </div>
          )} 
          
          {/* Overall and Quick */}
          <div style={{ marginLeft: 30, marginRight: 20, marginTop: 20, gap: 20, display: 'flex', flexDirection: isMobile ? 'column' : 'row', }}>
            
            <div style={{ flex: isMobile ? 1 : '', width: isMobile ? '' : 250,  borderRadius: 8,  }} >
              {/* Dropdown options */}
              <div
                onClick={() => setShowEmotionSummary(!showEmotionSummary)}
                style={{ border: '1px solid #ddd',  backgroundColor: 'rgba(255,255,255,0.9)', cursor: 'pointer', fontWeight: '600', padding: 10, borderBottom: '1px solid #ccc', display: 'flex', justifyContent: 'space-between',}}
              >
                <span>Emotion Counts</span>
                <span>{showEmotionSummary ? '▾' : '▸'}</span>
              </div>
              {/* Content */}
              {showEmotionSummary && <EmotionSummary user={user} />}
            </div>

            <div style={{ flex: 1, minWidth: 250,  }} >
              {/* Dropdown options */}
              <div
                onClick={() => setShowMoodChart(!showMoodChart)}
                style={{ border: '1px solid #ddd', backgroundColor: 'rgba(255,255,255,0.9)', cursor: 'pointer', fontWeight: '600', padding: 10, borderBottom: '1px solid #ccc', display: 'flex', justifyContent: 'space-between',}}
              >
                <span>Quick Check-in</span>
                <span>{showMoodChart ? '▾' : '▸'}</span>
              </div>
              {/* Content */}
              {showMoodChart && <MoodChart user={user} />}
            </div>
          </div>
      
          {/* Text Summary */}
          <div style={{ marginLeft: 30, marginTop: 20,  marginRight: 20,  border: '1px solid #ddd',  backgroundColor: 'rgba(255,255,255,0.9)', marginBottom: isMobile ? 10 : 0, }} >
              {/* Dropdown options */}
              <div
                onClick={() => setShowTextSummary(!showTextSummary)}
                style={{ cursor: 'pointer', fontWeight: '600', padding: 10, borderBottom: '1px solid #ccc', display: 'flex', justifyContent: 'space-between',}}
              >
                <span>User Summary</span>
                <span>{showTextSummary ? '▾' : '▸'}</span>
              </div>
              {/* Content */}
              {showTextSummary && <TextSummary user={user} />}
          </div>

        </div>

      </div>
      {/*Personalization Setting Sections */} 
      <div style={{ flex: 1, marginTop: 20}}>
        {!isMobile && <Personalization user={user} />} 
      </div>
  
    </div>  
  )
};

export default Dashboard;
