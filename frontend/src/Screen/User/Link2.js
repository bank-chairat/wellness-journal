import React, { useEffect, useState, useRef } from 'react';
import './../../Styling/History.css';
import { FaSearch } from 'react-icons/fa';
import { Button } from 'react-bootstrap';
import { useAuth } from '../../Contexts/AuthContext';

function Link2() {
  const [journals, setJournals] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [selectedJournal, setSelectedJournal] = useState(null);
  const [nouns, setNouns] = useState([]);
  const [topN, setTopN] = useState(5);
  const [isSearchVisible, setIsSearchVisible] = useState(false);
  const [searchQuery, setSearchQuery] = useState("")

  const [sortedJournals, setSortedJournals] = useState([]);
  const [showStarred, setShowStarred] = useState(false); 
  const [sortByDate, setSortByDate] = useState('latest'); 
  const [activeShow, setActiveShow] = useState('showAll'); 
  const [activeSort, setActiveSort] = useState('latest'); 

  const handleShowChange = (view) => {
    setActiveShow(view);
    setShowStarred(view === 'showStarred');  // Show starred journals if 'showStarred', otherwise show all
  };
  const handleSortChange = (order) => {
    setSortByDate(order);
    setActiveSort(order); 
  };

  const toggleSearchBar = () => {
    setIsSearchVisible(!isSearchVisible);
  };

  const searchInputRef = useRef(null);

  // Hide the search bar when the user clicks outside the search bar
  useEffect(() => {
    const handleClickOutside = (e) => {
      // If the click is outside the search bar, hide the search bar
      if (searchInputRef.current && !searchInputRef.current.contains(e.target)) {
        if (searchQuery.trim() === '') {
          setIsSearchVisible(false);
        }
      }
    };

    // Adding the event listener to the document
    document.addEventListener('mousedown', handleClickOutside);

    // Clean up the event listener when the component is unmounted
    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
    };
  }, [searchQuery]); // Dependency on searchQuery ensures we only hide when the query is empty

  const handleFocus = () => {
    // Show the search bar when the input is focused
    setIsSearchVisible(true);
  };

  const journalCount = sortedJournals.length;

  const colorOptions = [
    "#FF5733",  
    "#FF8D1A",  
    "#FFDA1A",  
    "#4CAF50",  
    "#2196F3",  
    "#9C27B0",  
  ];

  // States for user-selected colors for low, medium, and high frequencies
  const [lowColor, setLowColor] = useState(colorOptions[3]);   // Default: Green
  const [mediumColor, setMediumColor] = useState(colorOptions[2]); // Default: Yellow
  const [highColor, setHighColor] = useState(colorOptions[0]); // Default: Red

  // Calculate the min and max frequencies
  const frequencies = nouns.map((nounData) => nounData.frequency);
  const minFreq = Math.min(...frequencies);
  const maxFreq = Math.max(...frequencies);

  // Function to calculate color based on frequency
  const getColor = (freq) => {
    const percentage = (freq - minFreq) / (maxFreq - minFreq); // Normalize to a 0-1 scale
    
    // Low frequency
    if (percentage < 0.33) {
      return lowColor;
    }
    
    // Medium frequency
    if (percentage < 0.66) {
      return mediumColor;
    }
    
    // High frequency
    return highColor;
  };

  const ColorDropdown = ({ selectedColor, onChange }) => {
    const [isOpen, setIsOpen] = useState(false);
    const toggleDropdown = () => setIsOpen(!isOpen);

    return (
      <div>
        <div 
          onClick={toggleDropdown} 
          style={{
            backgroundColor: selectedColor,
            width: 20,
            height: 20,
            
            // textAlign: 'center',
      
          }}
        />
       
        {isOpen && (
          <div style={{
            border: '1px solid #ccc',
            backgroundColor: 'black',
            position: 'absolute',
            zIndex: 10
          }}>
            {colorOptions.map((color, index) => (
              <div
                key={index}
                onClick={() => { onChange(color); setIsOpen(false); }}
                style={{
                  // display: 'flex',
                  backgroundColor: color,
                  color: color === selectedColor ? 'white' : 'black',
                  width: 20,
                  height: 20,
                  marginRight: 0,
                  marginLeft: 0,
                }}
              >
              </div>
            ))}
          </div>
        )}
      </div>
    );
  };

  const { user } = useAuth();

  const toggleStarred = (id) => {
    const userId = user?.id;
    fetch(`https://emotion-ai-01-server.onrender.com/toggle_starred/${id}?user_id=${userId}`, {
      method: 'PATCH',
    })
      .then((response) => response.json())
      .then((data) => {
        if (data.starred !== undefined) {
          // Update the UI to reflect the change in starred status
          setJournals(
            journals.map((journal) =>
              journal.id === id ? { ...journal, starred: data.starred } : journal
            )
          );
          
        }
      })
      .catch((error) => console.error('Error updating starred status:', error));
  }; 


  const fetchJournals = (userId) => {
    // Make sure the userId is not empty
    if (!userId) {
      setError('User ID is required');
      setLoading(false);
      return;
    }
  
    // Fetch data from the backend, passing user_id as a query parameter
    fetch(`https://emotion-ai-01-server.onrender.com/get_results?user_id=${userId}`)
      .then((response) => {
        if (!response.ok) {
          throw new Error('Failed to fetch journals');
        }
        return response.json();
      })
      .then((data) => {
        setJournals(data);
        setLoading(false);
      })
      .catch((error) => {
        setError(error.message);
        setLoading(false);
      });
  };
  
  const fetchFrequentNouns = (n, userId) => {
    fetch(`https://emotion-ai-01-server.onrender.com/get_frequency_cause/${n}?user_id=${userId}`)
      .then((response) => {
        if (!response.ok) {
          throw new Error('Failed to fetch frequent nouns');
        }
        return response.json();
      })
      .then((data) => {
        setNouns(data);
        setLoading(false);
      })
      .catch((error) => {
        console.error('Error fetching frequent nouns:', error);
        setLoading(false);
      });
  };
  
  const deleteJournal = (id, userId) => {
    if (!id || !userId) {
      console.error("Invalid journal id or user id:", id, userId);
      return;
    }

    fetch(`https://emotion-ai-01-server.onrender.com/delete_result/${id}?user_id=${userId}`, { method: 'DELETE' })
      .then((response) => {
        if (!response.ok) {
          throw new Error(`Failed to delete journal. Status: ${response.status}`);
        }
        return response.json();
      })
      .then((data) => {
        if (data.message === 'Journal deleted successfully') {
          setTimeout(() => fetchJournals(userId), 500);
          // setJournals(journals.filter((journal) => journal.id !== id));
          // fetchJournals();

        }
      })
      .catch((error) => console.error('Error deleting journal:', error));
  };


  useEffect(() => {
    if (user) {
      fetchJournals(user.id); 
      fetchFrequentNouns(topN, user.id); 
    } 
  }, [user, topN, loading]);

  useEffect(() => {
    const filteredJournals = journals.filter((journal) =>
      journal.original_text.toLowerCase().includes(searchQuery.toLowerCase())
    );

    const starFilteredJournals = showStarred
      ? filteredJournals.filter((journal) => journal.starred)
      : filteredJournals;

    const sorted = starFilteredJournals.sort((a, b) => {
      if (sortByDate === 'latest') {
        return new Date(b.created_at) - new Date(a.created_at); // Sort by latest
      } else {
        return new Date(a.created_at) - new Date(b.created_at); // Sort by oldest
      }
    });

    setSortedJournals(sorted);
  }, [journals, sortByDate, searchQuery, showStarred]);

  const colorActiveButton = (active) => {
    return active ? { color: 'black', fontWeight: 'bold' } : {}; 
  };

  //fix this later
  if (loading) {
    return (
      <div>
        {/* <p className="error-message">Please log in with <br/>
          <strong>gmail</strong>: emotion.ai.tester0001@gmail.com <br/>
          <strong>password</strong>: ilovetotest
        </p> */}
        <p className="error-message">Loading ...
          <br /> * in case something went wrong, please try to re- log in
        </p>
      </div>
      )
    }


  return (
    <div>

      <div style={{ display: 'flex', color: '',  height: '80vh', }}>
     {/*section2 */}
        <div style={{ flex: 1, color: '', backgroundColor: '', padding: 10, marginRight: 200, overflowY: 'scroll', maxHeight: '100vh',}}>
          
          <div className="top" style={{color: '',  marginLeft: 100, display: 'flex', backgroundColor: 'white', position: 'fixed', zIndex: 10, width: '100%', top: 70, height: 80}}>
            <p style={{ color: '', fontWeight: 500, fontSize: 20, paddingTop: 15,}}>All Journals ({journalCount})</p>
            <div style={{ display: 'flex', position: 'absolute', top: 50, left: -5, backgroundColor: ''}}>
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
            <div style={{ }}>
            {!isSearchVisible && (
              <FaSearch onClick={toggleSearchBar} style={{ position: 'absolute', top: 21, left: 210 }} />
            )}
            {/* Search Input */}
            {isSearchVisible && (
              <div style={{ position: 'absolute', top: 10,left: 0, zIndex: 10, backgroundColor: 'white', width: 400,}}>
              <input
                type="text"
                placeholder="Search"
                value={searchQuery}
                ref={searchInputRef}
                onChange={(e) => setSearchQuery(e.target.value)}
                onFocus={handleFocus}
                style={{
                  width: '90%',
                  caretColor: 'transparent',
                  borderRadius: 20,
                  marginBottom: 10,
                  padding: 5,
                  paddingLeft: 10
                  
          
                }}
              />
              </div>
            )}
            </div>
          </div>

          {sortedJournals.length > 0 ? (
            <div className="journal-grid" style={{ marginTop: 80}}>
              {sortedJournals.map((journal) => (
                <button 
                
                  style={{ padding: 0, color: 'white', }} 
                  onClick={() => setSelectedJournal(journal)}>
                
                <div key={journal.id} className="journal-card" style={{ position: 'relative', color: 'black'}}>
                  <p style={{ marginRight: 20}}><strong>{new Date(journal.created_at).toLocaleString()}</strong></p> 
                  {journal.original_text.length > 150 ? (
                    <p>{journal.original_text.slice(0, 150)} ...</p>
                  ) : (
                    <p style={{ backgroundColor: ''}}>{journal.original_text}</p>
                  )}
                  <div style={{ position: 'absolute', right: 0, top: 10}}>
                    <button style={{ background: 'transparent', color: journal.starred ? 'gold' : 'gray', fontSize: 18, border: 'none' }} 
                      onClick={(e) =>  {
                        e.stopPropagation();
                        toggleStarred(journal.id)}
                      }>★</button>
                  </div>
                  <div style={{ position: 'absolute', right: 0, bottom: 10}}>
                    <button style={{ background: 'transparent', color: 'gray', fontSize:14,}} 
                      onClick={(e) =>{ 
                        e.stopPropagation();
                        deleteJournal(journal.id, user.id)}
                      }>discard</button>
                  </div>
                </div>
                </button>
              ))}
            </div>
          ) : (
            <div className="" style={{ marginLeft: 100, marginTop: 80}}>Enter your first journal now 📝</div>
          )}
          

          {selectedJournal && (
            <div className="overlay" style={{ backgroundColor: '', marginLeft: 10, marginRight: 200,}}>
              <div className="overlay-content" style={{ }}>
                <button style={{ position:'absolute', right: 10, top: 10, backgroundColor: 'transparent',
                 color: 'gray'
                }} 
                onClick={() => setSelectedJournal(null)}>
                  close
                </button>

                <p><strong>{'(date)'}</strong></p> 
                <p>{new Date(selectedJournal.created_at).toLocaleString()}</p> 
                <p><strong>{'(original text)'}</strong></p>
                <p>{selectedJournal.original_text}</p>
                <p><strong>{'(summary)'}</strong></p>
                <p>{selectedJournal.summary_text}</p>
                <p><strong>{'(detected emotions)'}</strong></p>
                <p>{Array.isArray(selectedJournal.emotions) ? selectedJournal.emotions.join(", ") : selectedJournal.emotion_label}</p>
                <p><strong>{'(potential causes)'}</strong></p>
                <p>{selectedJournal.extracted_nouns || "No potential causes is detected"}</p>
              </div>
            </div>
          )}
        </div>

        {/*section1 */}
        <div className="section2" style={{ zIndex: 20, backgroundColor: '', width: 200, padding: 20, position: 'fixed', right: 0, top: 80, bottom: 0, overflowY: 'scroll', maxHeight: '100vh', }}>
        <div style={{ }}>
          </div>
            <p><strong>{'Frequent potential emotion causes'}</strong></p>
            <label htmlFor="nouns-select">
              How many <strong>causes</strong> to show? {'(max 20)'}
            </label>{' '}
            <p>
              -- top{' '}
              {
                <input
                type="number"
                id="nouns-select"
                min="1"
                max="20"
                value={topN}
                onChange={(e) => {
                  const value = Number(e.target.value);
                  if (value <= 20) {
                    setTopN(value);
                  }
                }}
                style={{
                backgroundColor: 'rgba(0, 0, 0, 0.05)',
                border: 'none'
                }}
              />
              }{' '}
              frequent causes
            </p>
              <p><strong>Colors for frequency ranges</strong></p>
              <p>What <strong>colors</strong> do you like to show?</p>
              <div style={{ display: 'flex', backgroundColor: '', justifyContent: 'center', gap: 12}}>
                <div style={{ marginBottom: '10px', display: 'flex', flexDirection: 'column', alignItems: 'center'}}>
                  <label>Low </label>
                  <ColorDropdown selectedColor={lowColor} onChange={setLowColor} />
                </div>

                <div style={{ marginBottom: '10px', display: 'flex', flexDirection: 'column', alignItems: 'center'}}>
                  <label>Medium </label>
                  <ColorDropdown selectedColor={mediumColor} onChange={setMediumColor} />
                </div>

                <div style={{ marginBottom: '10px', display: 'flex', flexDirection: 'column', alignItems: 'center'}}>
                  <label>High </label>
                  <ColorDropdown selectedColor={highColor} onChange={setHighColor} />
                </div>
              </div>
          
                <ul>
                  {nouns
                    .slice(0, topN) // Limit to top N results
                    .map((nounData, index) => (
                      <li
                        key={index}
                        style={{
                          color: getColor(nounData.frequency),  // Apply selected color
                        }}
                      >
                        {nounData.noun}: {nounData.frequency}
                      </li>
                    ))}
                </ul>
        
        </div>

      </div>
    </div>
  );
}

export default Link2;
