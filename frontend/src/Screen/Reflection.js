import React, { useState, useEffect, useRef } from 'react';
const APP_URL = process.env.REACT_APP_SERVER_URL || 'http://127.0.0.1:5001'; 

function Reflection({ user }) {
  const [journals, setJournals] = useState([]);
  // chat history
  const [messages, setMessages] = useState(() => {
    // load from localStorage or default to empty
    const saved = localStorage.getItem(`chat_messages_${user?.id}`);
    return saved ? JSON.parse(saved) : [];
  });
  const [input, setInput] = useState('');
  const [loading, setLoading] = useState(false);
  // for scrolling effect
  const messagesEndRef = useRef(null);

  const handleKeyDown = (e) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSendMessage();
    }
  };

  const fetchJournals =  async (user) => {
    if (!user?.id) return;
    setLoading(true);
   
    try {
      const response = await fetch(`${APP_URL}/archive?user_id=${user.id}`);
      const data = await response.json();
      setJournals(data);
    } catch (error) {
      console.error('Error during fetch', error);
    } finally {
      setLoading(false);
    }
  };

  const handleSendMessage = async () => {
    const trimmedInput = input.trim();
    if (!trimmedInput) return;
  
    // Add user's message to local state first
    setMessages(prev => [...prev, { sender: 'user', text: trimmedInput }]);
    setInput('');
    setLoading(true);
  
    try {
      // Compose a conversation array in the expected format for the backend/AI:
      // Include all previous messages + the new message
      const conversation = [
        // Optional system message or journal context goes here
        {
          role: 'system',
          content: `
            You are the digital twin of the user, acting as their inner voice and reflection partner. Using the user's journal entries below, deeply understand their emotional experiences, thoughts, and life events.

            Here are some recent journal reflections:
            ${journals
              .map(j => `- On ${new Date(j.created_at).toLocaleDateString()}, they felt "${j.emotion_label || 'an emotion'}" because "${j.emotion_causes || 'an underlying cause'}". They wrote: "${j.summary_text || 'no further details'}".`)
              .join('\n')}

            Your goal is to respond to the user's messages with empathy, insight, and encouragement, as if you are gently helping them understand their own feelings and thoughts better.

            - Reflect the user's emotional context.
            - Offer supportive and constructive thoughts.
            - Keep your responses concise and meaningful.
            - Avoid generic or robotic replies.

            Now, continue the conversation by replying to the user's latest message, helping them explore their inner world and find clarity.
            `.trim()
        },
        // Then the full conversation history with roles
        ...messages.map(msg => ({
          role: msg.sender === 'user' ? 'user' : 'assistant',
          content: msg.text
        })),
        // And the new user message last
        { role: 'user', content: trimmedInput }
      ];
  
      const response = await fetch(`${APP_URL}/chat_ai`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          user_id: user.id,
          conversation,
        }),
      });
  
      const data = await response.json();
  
      if (data.response) {
        setMessages(prev => [...prev, { sender: 'ai', text: data.response }]);
      } else if (data.error) {
        setMessages(prev => [...prev, { sender: 'ai', text: 'Error: ' + data.error }]);
      }
    } catch (err) {
      setMessages(prev => [...prev, { sender: 'ai', text: 'Error communicating with server' }]);
    } finally {
      setLoading(false);
    }
  };

  // Delete chat history handler: clears local + calls backend
  const handleClearChat = async () => {
    if (!window.confirm('Are you sure you want to delete the chat history? This action cannot be undone.')) return;

    try {
      setLoading(true);
      // Call backend to delete chat entries
      const response = await fetch(`${APP_URL}/delete_chat/${user.id}`, {
        method: 'DELETE',
      });
      const data = await response.json();
      if (response.ok) {
        setMessages([]);  // clear local messages
        localStorage.removeItem(`chat_messages_${user.id}`);
        alert('Chat history deleted successfully.');
      } else {
        alert('Error deleting chat history: ' + (data.error || 'Unknown error'));
      }
    } catch (error) {
      alert('Network error while deleting chat history');
      console.error(error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchJournals(user);
  }, [user]);

  // Save messages to localStorage whenever they change
  useEffect(() => {
    if (user?.id) {
      localStorage.setItem(`chat_messages_${user.id}`, JSON.stringify(messages));
    }
  }, [messages, user]);

  // Scroll to bottom on new messages
  useEffect(() => {
    if (messagesEndRef.current) {
      messagesEndRef.current.scrollIntoView({ behavior: 'smooth' });
    }
  }, [messages]);

  return (
    <div style={{ backgroundColor: '', marginTop: 0, height: 'calc(100vh - 70px)', display: 'flex', justifyContent: 'center', alignItems: 'center', }}>
      <div style={{ backgroundColor: '', maxWidth: 600, width: '70%'}}>
        {/* header */}
        <div style={{ marginBottom: 8, display: 'flex', backgroundColor: '', position: 'relative', alignItems: 'center'}}>
          <h2 style={{ margin: 0}}>Talk to Yourself :)</h2>
          <button
            onClick={handleClearChat}
            disabled={loading}
            style={{ position: 'absolute', right: 0, padding: 2, margin: 0, borderRadius: 0, borderRadius: 0, border: 'none', fontSize: 14, backgroundColor: 'black', color: 'white', cursor: loading ? 'not-allowed' : 'pointer',}}
          >
            new chat
          </button>
        </div>

        {/* messages box */}
        <div style={{ border: '1px solid #ccc', height: 400, padding: 10, overflowY: 'auto', backgroundColor: '#f9f9f9', marginBottom: 10, }} >
          {loading && messages.length === 0 && <p style={{ margin: 0}}>Loading journals...</p>}
          {messages.length === 0 && !loading && <p style={{ margin: 0}}>Start the conversation by typing below!</p>}
          {messages.map((msg, idx) => (
            <div
              key={idx}
              style={{ marginBottom: 10, textAlign: msg.sender === 'user' ? 'right' : 'left', }}
            >
              <div style={{ display: 'inline-block', backgroundColor: msg.sender === 'user' ? '#007bff' : '#e2e2e2', color: msg.sender === 'user' ? 'white' : 'black', padding: '8px 12px', borderRadius: 8, maxWidth: '80%', whiteSpace: 'pre-wrap',}}>
                <p style={{ marginTop: 0, marginBottom: 0}}>{msg.text}</p>
              </div>
            </div>
          ))}
          <div ref={messagesEndRef} />
        </div>

        {/* type & send area*/}
        <div style={{ display: 'flex', alignItems: 'center', border: '1px solid #ccc', borderColor: '#ccc',  }}>
          <textarea
            value={input}
            onChange={(e) => setInput(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === 'Enter' && !e.shiftKey) {
                e.preventDefault();
                handleSendMessage();
              }
            }}
            rows={3}
            placeholder="Write your thoughts here..."
            style={{ width: '100%', height: 20, padding: 10, border: 0, borderRadius: 0, resize: 'none', }}
            disabled={loading}
          />
            
          <button
            onClick={handleSendMessage}
            disabled={loading || !input.trim()}
            style={{  borderRadius: 0, border: 'none', backgroundColor: 'white', color: 'black', cursor: loading || !input.trim() ? 'not-allowed' : 'pointer', }}
          >
             {loading ? 'Thinking...' : <span className="material-icons">send</span>}
          </button>
        </div>
  
      </div>
    </div>

    
  );
}

export default Reflection;
