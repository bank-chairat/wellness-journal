import React, { useEffect, useState, useRef } from 'react';
import '../Styling/Archive.css';
import { FaSearch } from 'react-icons/fa';
const APP_URL = process.env.REACT_APP_SERVER_URL || 'http://127.0.0.1:5001'; 

function Archive({ user }) {
  const [journals, setJournals] = useState([]);
  const [causes, setCauses] = useState([]);
  const [selectedJournal, setSelectedJournal] = useState(null);
  const [loading, setLoading] = useState(true);
  // sorting mechanism
  const [topN, setTopN] = useState(5); 
  const [sortedJournals, setSortedJournals] = useState([]);
  const [showStarred, setShowStarred] = useState(false); 
  const [sortByDate, setSortByDate] = useState('latest'); 
  const [activeShow, setActiveShow] = useState('showAll'); 
  const [activeSort, setActiveSort] = useState('latest'); 
  // search mechanism
  const [isSearchVisible, setIsSearchVisible] = useState(false);
  const [searchQuery, setSearchQuery] = useState("")

  // user-selected colors for low, medium, and high frequencies
  const [lowColor, setLowColor] = useState(colorOptions[3]);   // Default: Green
  const [mediumColor, setMediumColor] = useState(colorOptions[2]); // Default: Yellow
  const [highColor, setHighColor] = useState(colorOptions[0]); // Default: Red
  
  // fetch journals by showStarred or showAll
  const handleShowChange = (view) => {
    setActiveShow(view);
    setShowStarred(view === 'showStarred');  
  };

  // fetch journals by lastest or oldest
  const handleSortChange = (order) => {
    setSortByDate(order);
    setActiveSort(order); 
  };

  const toggleSearchBar = () => {
    setIsSearchVisible(!isSearchVisible);
  };

  const handleFocus = () => {
    setIsSearchVisible(true);
  };

  // Hide the search bar when the user clicks outside the search bar
  const searchInputRef = useRef(null);
  useEffect(() => {
    const handleClickOutside = (e) => {
      if (searchInputRef.current && !searchInputRef.current.contains(e.target)) {
        if (searchQuery.trim() === '') {
          setIsSearchVisible(false);
        }
      }
    };

    document.addEventListener('mousedown', handleClickOutside);

    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
    };
  }, [searchQuery]); 

  const fetchJournals =  async (user) => {
    if (!user.id) return;
    setLoading(true);
   
    try {
      const response = await fetch(`${APP_URL}/archive?user_id=${user.id}`);
      const data = await response.json();
      // console.log('Data:', data)
      
      setJournals(data);

    } catch (error) {
      console.error('Error during fetch', error);

    } finally {
      setLoading(false);
    }
  };

  const fetchFrequentCauses = async (n, user) => {
    if (!user.id) return;
    setLoading(true);
   
    try {
      const response = await fetch(`${APP_URL}/frequency_cause/${n}?user_id=${user.id}`);
      const data = await response.json();
      // console.log('Data:', data)
      
      setCauses(data);

    } catch (error) {
      console.error('Error during fetch:', error);

    } finally {
      setLoading(false);
    }
  };

  const toggleStarred = async (journal_id) => {
    if (!user.id) return;
    setLoading(true);
   
    try {
      const response = await fetch(`${APP_URL}/starred/${journal_id}?user_id=${user.id}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ journal_id }),
      });
      const data = await response.json();

      if (data.starred !== undefined) {
        setJournals(
          journals.map((journal) =>
            journal.id === journal_id ? { ...journal, starred: data.starred } : journal
          )
        );
      }
    } catch (error) {
      console.error('Error during fetch:', error);
    } finally {
      setLoading(false);
    }
  }; 
  
  const deleteJournal = async (journal_id, user) => {
    if (!user.id) return;
    setLoading(true);

    try {
      const response = await fetch(`${APP_URL}/delete/${journal_id}?user_id=${user.id}`, {
        method: 'DELETE',
      });
      const data = await response.json();
      setJournals((prev) => prev.filter((journal) => journal.id !== journal_id));

    } catch (error) {
      console.log('Error during fetch', error);
    } finally {
      setLoading(false);
    }
  };

  // fetch journals & frequency causes
  useEffect(() => {
    if (user) {
      fetchJournals(user); 
      fetchFrequentCauses(topN, user); 
    } 
  }, [user]);

  // fliter journals to show
  useEffect(() => {
    // filter by search
    const filteredJournals = journals.filter((journal) =>
      journal.original_text.toLowerCase().includes(searchQuery.toLowerCase())
    );

    // filter by starred status
    const starFilteredJournals = showStarred
      ? filteredJournals.filter((journal) => journal.starred)
      : filteredJournals;

    // filter by date
    const sorted = starFilteredJournals.sort((a, b) => {
      if (sortByDate === 'latest') {
        return new Date(b.created_at) - new Date(a.created_at); // Sort by latest
      } else {
        return new Date(a.created_at) - new Date(b.created_at); // Sort by oldest
      }
    });

    setSortedJournals(sorted);
  }, [journals, sortByDate, searchQuery, showStarred]);
  

  //fix this later
  if (loading) {
    return (
      <div>
        <p className="error-message">Loading ...
          <br /> * in case something went wrong, please try to re- log in
          {/* {user.id} */}
        </p>
      </div>
      )
    }


  return (
    <div style={{ backgroundColor: '',}}>
      {/* Header Sections */}
      <div className="top" style={{ marginLeft: 90, marginTop: 12,backgroundColor: '',  }}>
        {/* Header */}
        {isSearchVisible ? (
          <div style={{ backgroundColor: 'white', width: '100%', }}>
            <input
              type="text"
              placeholder="Search"
              value={searchQuery}
              ref={searchInputRef}
              onChange={(e) => setSearchQuery(e.target.value)}
              onFocus={handleFocus}
              style={{ width: '45%', caretColor: 'transparent', borderRadius: 20, padding: 5, paddingLeft: 10 }}
            />
          </div>
        ) : (
          <div style={{ display: 'flex', alignItems: 'center', }}>
            <p style={{ fontWeight: 500, fontSize: 20, margin: 0}}>
              All Journals ({journals.length})
            </p>
            <FaSearch style={{ fontSize: 18, marginLeft: 12 }} onClick={toggleSearchBar} />
          </div>
        )}

        {/* Sorting Options */}
        <div style={{ display: 'flex', marginTop: 8}}>
          <button 
            style={colorActiveButton(activeShow === 'showAll')}  
            onClick={() => handleShowChange('showAll')}>  
            Show All
          </button>
          <button 
            style={colorActiveButton(activeShow === 'showStarred')}  
            onClick={() => handleShowChange('showStarred')}>  
            Show Starred
          </button>
          <button 
            style={colorActiveButton(activeSort === 'latest')}
            onClick={() => handleSortChange('latest')}>Sort by Latest</button>
          <button 
            style={colorActiveButton(activeSort === 'oldest')}
            onClick={() => handleSortChange('oldest')}>Sort by Oldest</button>
        </div>
 
      </div>

      {/* Main Sections */}
      <div style={{ display: 'flex', height: '100vh',}}>
        {/* Journals Sections */}
        <div style={{ backgroundColor: '', flex: 1, padding: 10, overflowY: 'scroll', }}>    
          {sortedJournals.length > 0 ? (
            <div className="journal-grid" >
              {sortedJournals.map((journal) => (
                // individual jounal is pressable
                <button 
                  className="journal-card"
                  style={{ position: 'relative', color: 'black'}}
                  key={journal.id}
                  onClick={() => setSelectedJournal(journal)}
                >
                  <div>
                    {/* Journal Text (max at 150 words) */}
                    <p style={{ marginRight: 20}}><strong>{new Date(journal.created_at).toLocaleString()}</strong></p> 
                    {journal.original_text.length > 150 
                      ? <p>{journal.original_text.slice(0, 150)} ... </p>
                      : <p>{journal.original_text}</p>}
                    {/* Star */}
                    <div style={{ position: 'absolute', right: 2, top: 2}}>
                      <button style={{ background: 'transparent', color: journal.starred ? 'gold' : 'gray', fontSize: 18, border: 'none' }} 
                        onClick={(e) =>  {
                          e.stopPropagation();
                          toggleStarred(journal.id)}
                        }>★
                      </button>
                    </div>
                    {/* Delete */}
                    <div style={{ position: 'absolute', right: 2, bottom: 2}}>
                      <button style={{ background: 'transparent', color: 'gray', fontSize: 14,}} 
                        onClick={(e) =>{ 
                          e.stopPropagation();
                          deleteJournal(journal.id, user)}
                        }
                      >discard
                      </button>
                    </div>

                  </div>
                  
                </button>
              ))}
            </div>
          ) : (
            <div style={{ marginLeft: 85, marginTop: 8}}><p>Enter your first journal now 📝</p></div>
          )}
          
          {/* Overlay when press journal */}
          {selectedJournal && (
            <div className="overlay" >
              <button 
                style={{ position:'absolute', right: 4, top: 4, backgroundColor: 'black', borderRadius: 0, color: 'white', fontSize: '0.9rem' }} 
                onClick={() => setSelectedJournal(null)}
              >
                close
              </button>

              {/* Journal Content */}
              <p><strong>{'(date)'}</strong></p> 
              <p>{new Date(selectedJournal.created_at).toLocaleString()}</p> 
              {selectedJournal.original_text == selectedJournal.summary_text ? <>
                  <p><strong>{'(original_text)'}</strong></p>
                  <p>{selectedJournal.original_text}</p> 
                </>
                : <>
                  <p><strong>{'(original text)'}</strong></p>
                  <p>{selectedJournal.original_text}</p>
                  <p><strong>{'(summary)'}</strong></p>
                  <p>{selectedJournal.summary_text}</p>
                </>
              }
              <p><strong>{'(detected emotions)'}</strong></p>
              <p>{Array.isArray(selectedJournal.emotion_label) ? selectedJournal.emotion_label.join(", ") : selectedJournal.emotion_label}</p>
              <p><strong>{'(potential causes)'}</strong></p>
              <p>{selectedJournal.emotion_causes|| "No potential causes is detected"}</p>
            </div>
          )}

        </div>

        {/* Emotion Causes Section*/}
        <div style={{ backgroundColor: 'rgba(0, 0, 0, 0.08)', width: 200, padding: 5, marginRight: 10, overflowY: 'scroll', boxShadow: '0 4px 12px rgba(0,0,0,0.1)', borderRadius: 12}}>
          <p style={{ fontSize: '0.9rem', marginTop: 0, backgroundColor: 'black', color: 'white', borderRadius: 6, padding: '6px 8px' }}>
            Frequent potential emotion causes
          </p>
          <label htmlFor="causes-select" style={{ fontFamily: 'Roboto Mono', fontSize: '0.85rem' }}>
            How many causes to show? (maximum 5)
          </label>{' '}
          <p style={{ marginBottom: 12, fontSize: '0.85rem'}}>
            &gt; top{' '}
            {
              <input
              type="number"
              id="causes-select"
              min="1"
              max="5"
              value={topN}
              onChange={(e) => {
                const value = Number(e.target.value);
                if (value <= 10) {
                  setTopN(value);
                }
              }}
              style={{ width: 50, padding: '4px 6px', borderRadius: 4, border: '1px solid #ccc', backgroundColor: 'rgba(0, 0, 0, 0.03)', fontSize: '0.85rem', textAlign: 'center' }}
            />
            }{' '}
            frequent causes
          </p>

          <p style={{ fontSize: '0.9rem', marginTop: 0, backgroundColor: 'black', color: 'white', borderRadius: 6, padding: '6px 8px' }}>
            Colors for frequency ranges
          </p>
          <p style={{ marginBottom: 12, fontSize: '0.85rem' }}>What colors do you like to show?</p>
          
          <div style={{ display: 'flex', marginBottom: 16, justifyContent: 'space-around', gap: 10}}>
            <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center'}}>
              <label style={{ fontSize: '0.8rem' }}>Low</label>
              <ColorDropdown selectedColor={lowColor} onChange={setLowColor} />
            </div>

            <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center'}}>
              <label style={{ fontSize: '0.8rem' }}>Medium</label>
              <ColorDropdown selectedColor={mediumColor} onChange={setMediumColor} />
            </div>

            <div style={{  display: 'flex', flexDirection: 'column', alignItems: 'center'}}>
              <label style={{ fontSize: '0.8rem' }}>High</label>
              <ColorDropdown selectedColor={highColor} onChange={setHighColor} />
            </div>
          </div>
    
          <ul style={{ paddingLeft: 18, marginTop: 10 }}>
          {causes
            .slice(0, topN)
            .map((causesData, index) => (
              <li
                key={index}
                style={{
                  color: getColor(causesData.count, causes, lowColor, mediumColor, highColor),
                  fontFamily: 'Roboto Mono', fontSize: '0.85rem', marginBottom: 6, transition: 'color 0.2s',
                }}
              >
                {causesData.cause}: {causesData.count}
              </li>
          ))}
          </ul>
        
        </div>
        
      </div>

    </div>
  );
}

export default Archive;

// constant
const colorOptions = [
  "#FF5733",  // Red
  "#FF8D1A",  // Orange
  "#FFDA1A",  // Yellow
  "#4CAF50",  // Green
  "#2196F3",  // Blue
  "#9C27B0",  // Purple
];

// helper functions
// (1) Function to calculate color based on frequency
const getColor = (count, causes, lowColor, mediumColor, highColor) => {
  if (!causes || causes.length === 0) return lowColor; 
  
  const counts = causes.map((causeData) => causeData.count); // use count
  const minCount = Math.min(...counts);
  const maxCount = Math.max(...counts);
  
  const percentage = (count - minCount) / ((maxCount - minCount) || 1); 
  
  if (percentage < 0.33) return lowColor;
  if (percentage < 0.66) return mediumColor;
  return highColor;
};

// (2) this doesn't have to be a function -- just ui styling
const colorActiveButton = (active) => {
  return active ? { color: 'black', fontWeight: 'bold' } : {}; 
};
// (3) Dropdown Color
const ColorDropdown = ({ selectedColor, onChange }) => {
  const [isOpen, setIsOpen] = useState(false);
  const toggleDropdown = () => setIsOpen(!isOpen);

  return (
    <div>
      <div 
        onClick={toggleDropdown} 
        style={{ marginTop: 4, backgroundColor: selectedColor, width: 24, height: 24, borderRadius: 4, cursor: 'pointer', boxShadow: '0 0 3px rgba(0, 0, 0, 0.2)',}}
      />
     
      {isOpen && (
        <div style={{ position: 'absolute', zIndex: 10,  }}>
          {colorOptions.map((color, index) => (
            <div
              key={index}
              onClick={() => { 
                onChange(color); 
                setIsOpen(false); 
              }}
              style={{ backgroundColor: color, color: color === selectedColor ? 'white' : 'black', width: 24, height: 24, cursor: 'pointer',
                border: color === selectedColor ? '2px solid white' : '',
              }}>
            </div>
          ))}
        </div>
      )}

    </div>
  );
}