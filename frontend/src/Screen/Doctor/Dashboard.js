import React, { useState, useEffect } from 'react';
import { supabase } from '../../supabaseClient';
import { FaSearch } from 'react-icons/fa';
import './Dashboard.css'

function Dashboard() {
  const [users, setUsers] = useState([]);
  const [selectedUser, setSelectedUser] = useState(null);
  const [userJournals, setUserJournals] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  const [searchQuery, setSearchQuery] = useState('');
  const [sortByDate, setSortByDate] = useState('latest');
  const [showStarred, setShowStarred] = useState(false);

  // Fetch users that the doctor is associated with
  useEffect(() => {
    const fetchUsers = async () => {
      const { data: { user }, error: userError } = await supabase.auth.getUser();

      if (userError || !user) {
        console.error('Auth error:', userError);
        return;
      }

      const { data, error: linksError } = await supabase
        .from('user_doctor_links')
        .select('user_id')
        .eq('doctor_id', user.id);

      if (linksError) {
        console.error('Error fetching linked users:', linksError);
        return;
      }

      setUsers(data);
    };

    fetchUsers();
  }, []);

  // Fetch journals when a user is selected
  const handleUserSelect = (userId) => {
    setSelectedUser(userId);
    setUserJournals([]);
    setSearchQuery('');
    setShowStarred(false);
    setSortByDate('latest');
    fetchJournals(userId);
  };

  const fetchJournals = (userId) => {
    if (!userId) return;

    setLoading(true);
    fetch(`https://emotion-ai-01-server.onrender.com/get_results?user_id=${userId}`)
      .then(res => res.json())
      .then(data => {
        setUserJournals(data);
        setLoading(false);
      })
      .catch(err => {
        setError(err.message);
        setLoading(false);
      });
  };

  const filteredAndSortedJournals = userJournals
    .filter(j => j.original_text.toLowerCase().includes(searchQuery.toLowerCase()))
    .filter(j => !showStarred || j.starred)
    .sort((a, b) =>
      sortByDate === 'latest'
        ? new Date(b.created_at) - new Date(a.created_at)
        : new Date(a.created_at) - new Date(b.created_at)
    );

  const colorActiveButton = (active) => ({
    fontWeight: active ? 'bold' : 'normal',
    color: active ? 'black' : 'gray',
    backgroundColor: 'transparent',
    border: 'none',
    marginRight: 10,
    cursor: 'pointer'
  });

  return (
    <div  style={{  marginLeft: 110, overflow: 'hidden'}}>
      {/* Sidebar */}
      <div className='user-left' style={{ width: 200, borderRight: '1px solid #ddd', padding: 20, position: 'fixed', height: '100%', }}>
        <h4 style={{ marginBottom: 20 }}>Users</h4>
        {users.length === 0 ? (
          <p>No users</p>
        ) : (
          users.map((u, i) => (
            <button
              key={u.user_id}
              onClick={() => handleUserSelect(u.user_id)}
              style={{
                display: 'block',
                marginBottom: 10,
                backgroundColor: selectedUser === u.user_id ? '#e0e0e0' : 'white',
                border: '1px solid #ccc',
                padding: 8,
                width: '100%',
                textAlign: 'left',
                cursor: 'pointer',
         
                
              }}
            >
              User {i + 1}
            </button>
          ))
        )}
      </div>

      {/* Main Content */}
      <div className='default' style={{  }}>
      {!selectedUser && (
        <>
         <p style={{ fontSize: 18, marginBottom: 10 }}>Please select a user to view journals:</p>
        <div className='dropbox'>
          <div>
          <select
            onChange={(e) => handleUserSelect(e.target.value)}
            defaultValue=""
            style={{
              padding: '10px',
              fontSize: '16px',
              borderRadius: '4px',
              border: '1px solid #ccc',
              width: '200px'
            }}
          >
            <option value="" disabled>Select a user</option>
            {users.slice(0, 2).map((u, i) => (
              <option key={u.user_id} value={u.user_id}>
                User {i + 1}
              </option>
            ))}
          </select>
          </div>
        </div>
        </>
      )}
    </div>


      <div 
        className='user-inner' 
        style={{ 
         padding: 30,  backgroundColor: '',
          marginTop: 80,
          height: 'calc(100vh - 120px)', //fix the ui overlay, scrollbar issue
          overflowY: 'auto', position: 'fixed', 
          
        
        }}>
        {selectedUser && (
          <>
            <div className='top-user' style={{ }}>
              <div style={{ height: 50, backgroundColor: '', justifyContent: 'space-between'}}>
                <div style={{ marginBottom: 20 }}>
                  <label htmlFor="userSelect" style={{ marginRight: 10, fontWeight: 'bold', fontSize: 18 }}>Journals of user:</label>
                  <select
                    id="userSelect"
                    value={selectedUser || ''}
                    onChange={(e) => handleUserSelect(e.target.value)}
                    style={{
                    
                      borderRadius: 4,
                      border: '0px solid #ccc',
                      width: 100,
                    }}
                  >
                    <option value="" disabled>Select a user</option>
                    {users.map((u, i) => (
                      <option key={u.user_id} value={u.user_id}>
                        * User {i + 1}
                      </option>
                    ))}
                  </select>
                </div>

     
              </div>
              {/* Search and Filter Row */}
              <div style={{ display: 'flex', alignItems: 'flex-start', height: 50, backgroundColor: 'white', marginBottom: 20 }}>
                  <div style={{ position: 'relative', marginRight: 20 }}>
             
                    <FaSearch  style={{ position: 'absolute', top: 8, left: 8, color: 'gray' }} />
                   
                    <input
                      type="text"
                      placeholder="Search journals..."
                      value={searchQuery}
                      onChange={(e) => setSearchQuery(e.target.value)}
                      style={{
                      paddingLeft: 30,
                      height: 30,
                      borderRadius: 5,
                      border: '1px solid #ccc',
                    
                    }}
                    className='search'
                  />
                 
                  </div>
                <div className='user-button' style={{  }} >
                <button
                  style={colorActiveButton(showStarred)}
                  onClick={() => setShowStarred(!showStarred)}
                >
                  {showStarred ? 'Show All' : 'Show Starred'}
                </button>

                <button
                  style={colorActiveButton(sortByDate === 'latest')}
                  onClick={() => setSortByDate('latest')}
                >
                  Sort by Latest
                </button>
                <button
                  style={colorActiveButton(sortByDate === 'oldest')}
                  onClick={() => setSortByDate('oldest')}
                >
                  Sort by Oldest
                </button>
                </div>
              </div>
            </div>

            {/* Journal List */}
            
            <div className='user-inner' style={{ 
              // backgroundColor: 'blue',
              // marginTop: 150, //just for ui
              // overflowY: 'scroll'
            }}>
              {loading ? (
                <p>Loading journals...</p>
                ) : filteredAndSortedJournals.length === 0 ? (
                  <div style={{ marginLeft: 5}}><p>* No journals found.</p></div>
                ) : (
                  <div>
                    {filteredAndSortedJournals.map((journal, index) => (
                      <div
                        key={index}
                        style={{
                          border: '1px solid #eee',
                          padding: 15,
                          borderRadius: 5,
                          marginBottom: 15,
                          position: 'relative',
                          backgroundColor: '#fafafa',
                        }}
                      >
                        <p><strong>{new Date(journal.created_at).toLocaleString()}</strong></p>
                        <p>{journal.original_text.length > 150 ? `${journal.original_text.slice(0, 150)}...` : journal.original_text}</p>
                        <p><strong>Summary:</strong> {journal.summary_text}</p>
                        <p><strong>Emotions:</strong> {Array.isArray(journal.emotions) ? journal.emotions.join(', ') : journal.emotion_label}</p>
                        <p><strong>Potential causes:</strong> {journal.extracted_nouns || 'None'}</p>
                        <div style={{ position: 'absolute', top: 10, right: 10 }}>
                          <button
                        
                            style={{ background: 'none', border: 'none', fontSize: 20, color: journal.starred ? 'gold' : 'gray', cursor: 'pointer' }}
                          >
                            ★
                          </button>
    
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              
            </div> 
            
          </>
        )}
      </div>
    </div>
  );
}

export default Dashboard;
