import React, { useState, useEffect, useRef } from 'react';

function Chat() {
  const [user, setUser] = useState({ id: "1" }); // Static user, mock login
  const [journals, setJournals] = useState([]);
  const [loading, setLoading] = useState(true);
  const [messages, setMessages] = useState([]); // Combined history + new messages
  const [history, setHistory] = useState([]); // Raw chat history from backend
  const [error, setError] = useState(null);

  const userId1 = '0999553d-3991-42c9-97ff-e89fc89bcecf';
  const userId2 = '3fdb3fe4-2eea-45fb-a125-27962dc26b4a';
  const doctorId = '02ca6aaa-f1a0-4782-8fab-0c04dfcc4650';

  const userMap = {
    [userId1]: 'User 1',
    [userId2]: 'User 2',
  };

  const [selectedUserId, setSelectedUserId] = useState(userId1);

  // Fetch journal entries
  const fetchJournals = (userId) => {
    fetch(`https://emotion-ai-01-server.onrender.com/get_results?user_id=${userId}`)
      .then((res) => res.json())
      .then((data) => {
        setJournals(data);
        setLoading(false);
      })
      .catch((err) => {
        setError(err.message);
        setLoading(false);
      });
  };

  // Fetch saved chat history
  const fetchChatHistory = () => {
    fetch(`https://emotion-ai-01-server.onrender.com/chat_history?user_id=${selectedUserId}&doctor_id=${doctorId}`)
      .then((res) => res.json())
      .then((data) => {
        setHistory(data);
        setMessages(data.map(msg => ({
          id: msg.id,
          text: msg.text,
          sender: msg.sender
        })));
      })
      .catch((err) => console.error(err));
  };
  
  const deleteChatHistory = () => {
    fetch(`https://emotion-ai-01-server.onrender.com/chat_history/${selectedUserId}?doctor_id=${doctorId}`, {
        method: 'DELETE',
        headers: {
            'Content-Type': 'application/json',
        },
    })
    .then((res) => {
        if (!res.ok) {
            return res.json().then((data) => {
                console.error('Delete failed:', data);
                throw new Error(data.error || 'Failed to delete chat history');
            });
        }
        return res.json();
    })
    .then((data) => {
        console.log('Success:', data.message);
        alert(data.message);
        setHistory([]);
        setMessages([]);
    })
    .catch((err) => {
        console.error('Error:', err);
        alert(`An error occurred while trying to delete chat history: ${err.message}`);
    });
};

  // Send message
  const handleSendMessage = async (text) => {
    const newMessage = { id: Date.now(), text, sender: "doctor" };
    setMessages((prev) => [...prev, newMessage]);

    const response = await fetch('https://emotion-ai-01-server.onrender.com/chat', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        doctor_id: doctorId,
        user_id: selectedUserId,
        message: text,
        journals: journals,
      }),
    });

    const data = await response.json();
    const aiReply = { text: data.response, sender: "ai" };
    setMessages((prev) => [...prev, aiReply]);
  };

  // Load journals and chat history on mount or when selected user changes
  useEffect(() => {
    setMessages([]);  // Clear previous messages when selectedUserId changes
    fetchJournals(selectedUserId);
    fetchChatHistory(selectedUserId);
  }, [selectedUserId]);

  const dropdownRef = useRef(null);
  const [showDropdown, setShowDropdown] = useState(false);

  // Close dropdown on outside click
  useEffect(() => {
    const handleClickOutside = (event) => {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target)) {
        setShowDropdown(false);
      }
    };
    document.addEventListener("mousedown", handleClickOutside);
    return () => {
      document.removeEventListener("mousedown", handleClickOutside);
    };
  }, []);

  return (
    <div style={{ 
      backgroundColor: 'red', marginLeft: 110, marginRight: 10, marginTop: 40
    }}>
      <div ref={dropdownRef} style={{ backgroundColor: 'rgba(0, 0, 0, 0.05)', position: 'fixed', top: 70, left: 100, right: 0, height: 30 }}>
        <button 
          onClick={() => setShowDropdown(prev => !prev)} 
          style={{ padding: 0, backgroundColor: '', height: 30, position: 'absolute', marginLeft: 10}}
        >
          <p>{userMap[selectedUserId]}</p>
        </button>
        <button style={{ marginRight: 10 }} onClick={deleteChatHistory}>Start new</button>

        {showDropdown && (
          <div style={{ backgroundColor: 'white', marginTop: 0, borderBottom: '1px solid #ccc'}}>
            {Object.entries(userMap).map(([id, name]) => (
              <div 
                key={id}
                style={{ cursor: 'pointer',  }}
                onClick={() => { setSelectedUserId(id); setShowDropdown(false); }}
              >
                * {name} *
              </div>
            ))}
          </div>
        )}
      </div>

      <div style={{ 
         overflowY: 'auto', 
         marginTop: 30, 
         maxHeight: 'calc(100vh - 150px)',
         backgroundColor: 'white', 
         marginBottom: 40, 
         display: 'flex',
         flexDirection: 'column'
      }}>
        {messages.length === 0 ? (
          <p style={{ color: '#999' }}>Start the chat now</p>
        ) : (
          messages.map((message) => (
            <div
              key={message.id}
              style={{
                marginBottom: '15px',
                display: 'flex',
                justifyContent: message.sender === 'doctor' ? 'flex-end' : 'flex-start',
              }}
            >
              <div style={{
                backgroundColor: message.sender === 'doctor' ? 'rgba(0, 0, 0, 1)' : 'rgba(0, 0, 0, 0.05)',
                color: message.sender === 'doctor' ? 'white' : 'black',
                borderRadius: 20,
                padding: 10,
                maxWidth: message.sender === 'doctor' ? '100%' : '70%',
              }}>
                <p style={{ margin: 0 }}>{message.text}</p>
              </div>
            </div>
          ))
        )}
      </div>

      <div style={{ display: 'flex', position: 'fixed', bottom: 0, right: 0, left: 100, backgroundColor: 'white', padding: 10 }}>
        <input
          type="text"
          placeholder="Type your message..."
          style={{ flexGrow: 1, padding: '10px', border: '1px solid #ccc', borderRadius: '5px', marginRight: '10px' }}
          onKeyDown={(e) => {
            if (e.key === 'Enter' && e.target.value.trim()) {
              handleSendMessage(e.target.value.trim());
              e.target.value = '';
            }
          }}
        />
        <button
          style={{ padding: '10px' }}
          onClick={() => {
            const input = document.querySelector('input');
            if (input && input.value.trim()) {
              handleSendMessage(input.value.trim());
              input.value = '';
            }
          }}
        >
          Send
        </button>
      </div>
    </div>
  );
}

export default Chat;
