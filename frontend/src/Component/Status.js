import React, { useState, useEffect} from 'react';
const APP_URL = process.env.REACT_APP_SERVER_URL || 'http://127.0.0.1:5001'; 

function Status({ user }) {
  // fetch all journals
  const [journals, setJournals] = useState([]);
  useEffect(() => {
    const fetchJournals = async () => {
      if (!user.id) return;

      try {
        const response = await fetch(`${APP_URL}/archive?user_id=${user.id}`);
        const data = await response.json();
        console.log('Data:', data)
        
        setJournals(data);
      } catch (error) {
        console.error('Error fetching journal data:', error);
      }
    };

    fetchJournals();
  }, [user]);

  // calculate streak
  const journalDates = journals.map(j => j.created_at); // extracts all the date logs
  const getStreak = (journalDates) => {
    if (journalDates.length === 0) return 0;

    // remove the time part in date
    // set = remove duplicate days and put it back in array
    const dates = [...new Set(journalDates.map(date => new Date(date).toDateString()))]
      .map(d => new Date(d))  // convert each string back to date
      .sort((a, b) => b - a); // sort descending  
    // --> [ Oct 11 2025, Oct 10 2025, Oct 08 2025 ]

    let streak = 0;
    let currentDate = new Date(); // start from today and move back

    for (let i = 0; i < dates.length; i++) {
      const diffDays = Math.floor((currentDate - dates[i]) / (1000 * 60 * 60 * 24)); // calculate day apart

      if (diffDays === 0 || diffDays === 1) {
        streak++;
        currentDate.setDate(currentDate.getDate() - 1); // move one day back
      } else {
        break; // break streak if more than 1 day is skipped
      }
    }

    return streak;
  };
  const streak = getStreak(journalDates);

  // count words (regualar, k+, or M+)
  const formatWordCount = (count) => {
    if (count >= 1000000) {
      return `${Math.floor(count / 1000000)}M+`;
    } else if (count >= 1000) {
      return `${Math.floor(count / 1000)}k+`;
    } else {
      return count.toLocaleString(); // format the number with commas
    }
  };
  const wordCount = journals.reduce((total, journal) => {
    const words = journal.original_text.match(/\w+/g) // find all words
    return total + words.length;
  }, 0); // reduce = accumulate words by iterates over each item in the journals array

  return (
    <div style={{ display: 'inline-flex', }}>
      <StatCard iconName="calendar_today" value={streak} label="day streak" />
      <StatCard iconName="note" value={journals.length} label="entries" />
      <StatCard iconName="edit" value={formatWordCount(wordCount)} label="words" />
    </div>
  );
}

export default Status;

function StatCard({ iconName, value, label }) {
  return (
    <div 
      style={{ borderRadius: 10, textAlign: 'left', width: 100, backgroundColor: 'rgba(255, 255, 255, 0.5)', padding: 5, boxShadow: '1px 1px 1px rgba(0, 0, 0, 0.2)',  marginRight: 15,
      transform: 'perspective(600px) rotateX(5deg) rotateY(-5deg)', transition: 'all 0.3s ease',}}
      onMouseEnter={e => {
        e.currentTarget.style.backgroundColor = 'rgba(255, 255, 255, 0.7)';
        e.currentTarget.style.transform = 'perspective(600px) rotateX(5deg) rotateY(-5deg) scale(1.02)';
      }}
      onMouseLeave={e => {
        e.currentTarget.style.backgroundColor = 'rgba(255, 255, 255, 0.6)';
        e.currentTarget.style.transform = 'perspective(600px) rotateX(5deg) rotateY(-5deg)';
      }}
    >
      <h2 style={{ fontWeight: 'bolder', fontFamily: 'Rubik Doodle Shadow, cursive', marginBottom: 0, marginTop: 0}}>
        <span className="material-icons" style={{ color: 'rgba(0, 0, 0, 0.8)', verticalAlign: 'middle', marginRight: 5 }}>
          {iconName}
        </span> 
        {value}
      </h2>
      <p style={{ margin: 0}}>{label}</p>
    </div>
  );
}