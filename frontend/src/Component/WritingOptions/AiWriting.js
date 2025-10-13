import React, { useState } from "react";
import { getPromptsFromInput } from "../../Data/randomPrompts";
const APP_URL = process.env.REACT_APP_SERVER_URL || 'http://127.0.0.1:5001'; 

function AiWriting({ user }) {
  // input text ("type your message" box) 
  const [input, setInput] = useState("");
  const [messages, setMessages] = useState([
    {
      sender: "ai",
      text: "Hey there—ready to start journaling? Tell me what’s on your mind, or I can offer a prompt.",
    },
  ]);
  
  // seleted prompt (from 3 suggested prompts) & input text in journal box
  const [selectedPrompt, setSelectedPrompt] = useState("");
  const [journalEntry, setJournalEntry] = useState("");   

  // saved draft to send to backend & results
  const [savedJournal, setSavedJournal] = useState([]);
  const [summaryResults, setSummaryResults] = useState(null);
  const [loading, setLoading] = useState(false);

  const handleSelectPrompt = (prompt) => {
    setSelectedPrompt(prompt);
    setJournalEntry(""); // Clear the journal entry area when a new prompt is selected
  };
  
  // send messages to get prompt suggestions
  const handleSend = async () => {
    if (!input.trim()) return;
    setLoading(true);
  
    // clear text box
    const userMessage = { sender: "user", text: input };
    setMessages((prev) => [...prev, userMessage]);
    setInput("");
  
    try {
      const res = await fetch('http://127.0.0.1:5001/prompts_ai', {
        method: "POST",
        headers: { "Content-Type": "application/json"},
        body: JSON.stringify({ message: input }),
      });
  
      const data = await res.json();
      console.log('Data:', data);
  
      if (res.ok) {
        const aiReply = {
          sender: "ai",
          text: `Here are some prompts based on what you wrote:`,
          suggestions: data.prompts,
        };
        setMessages((prev) => [...prev, aiReply]);

      } else {
        console.log('Something went wrong')
      }
    } catch (error) {
      // if error, get fallback prompts
      console.error('Error during fetch:', error.message);

      const fallbackPrompts = getPromptsFromInput(input);
      const aiReply = {
        sender: "ai",
        text: "Oops, something went wrong with the AI response. Here are some prompts to help you get started:",
        suggestions: fallbackPrompts,
      };
      setMessages((prev) => [...prev, aiReply]);
    } finally {
      setLoading(false);
    }
  };

  // Save the current journal as a draft, excluding the AI prompt
  const saveDraft = () => {
    if (journalEntry.trim()) {
      setSavedJournal((prev) => [
        ...prev,
        { entry: journalEntry },
      ]);
    }
    setJournalEntry(""); // Clear the current journal entry
  };
  
  // Get more ideas based on current journal content (saved one), 
  // It's literally the same logic as handleSend
  const getMoreIdeas = async () => {
    // Combine the saved journal entries into a single string
    const currentJournalContent = savedJournal.map((entry) => `${entry.entry}`).join("\n");
  
    // Show the current journal as a message before getting AI response (just for better UI)
    const journalMessage = {
      sender: "user",
      text: "[current journal]",
    };
    setMessages((prev) => [...prev, journalMessage]);
  
    try {
      const res = await fetch(`${APP_URL}/prompts_ai`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ message: currentJournalContent }),
      });
  
      const data = await res.json();
      console.log('Data:', data);
  
      if (res.ok) {
        const aiReply = {
          sender: "ai",
          text: "Here are some more prompts based on your journal:",
          suggestions: data.prompts,
        };
        setMessages((prev) => [...prev, aiReply]);

      } else {
        console.log('Something went wrong')
      }
    } catch (error) {
      // if error, get fallback prompts
      console.error('Error during fetch:', error.message);

      const fallbackPrompts = getPromptsFromInput(input);
      const aiReply = {
        sender: "ai",
        text: "Oops, something went wrong with the AI response. Here are some prompts to help you get started:",
        suggestions: fallbackPrompts,
      };
      setMessages((prev) => [...prev, aiReply]);

    } finally {
      setLoading(false);
    }
  };
  
  const handleSummarize = async () => {
    setLoading(true);
    const combinedEntry = savedJournal.map(entry => entry.entry).join("\n\n");
    if (!combinedEntry.trim()) return;
  
    try {
      const response = await fetch(`${APP_URL}http://127.0.0.1:5001/analyze`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          original_text: combinedEntry,
          user_id: user.id,
        }),
      });
  
      if (!response.ok) console.log('Something went wrong')
  
      const data = await response.json();
      console.log('Data:', data);

      const finalResult = {
        original_text: data.original_text,
        summary_text: data.summary_text,
        emotion_label: Array.isArray(data.emotion_label) ? data.emotion_label : [data.emotion_label], // in case there are multiple possibly emotions
        emotion_causes: data.emotion_causes,
        created_at: data.created_at,
      };
      setSummaryResults(finalResult);

    } catch (error) {
      console.error('Error during fetch:', error.message);
    } finally {
      setLoading(false);
    }
  };
  
  const handleNewEntry = () => {
    setSavedJournal([]);
    setSummaryResults(null);
    setJournalEntry("");
    setSelectedPrompt("");    
    setInput("");            
  };
  
  return (
    <div style={{ backgroundColor: '', }}>
      <p style={{ color: 'rgba(0, 0, 0, 0.5)', marginBottom: 0, marginLeft: 5}}>
        AI Journal Assistant
      </p>
      {/* It might be possible (and should) make them a component since they're basically the same */}
      <div style={{ height: "80vh", display: "flex", border: "1px solid #ccc", borderRadius: 12, overflow: "hidden", fontFamily: "Roboto Mono, monospace", boxShadow: "0 4px 12px rgba(0, 0, 0, 0.05)", margin: '0 auto', }}> 
        
        {/* Chat Section */}
        <div style={{ flex: 1, display: "flex", flexDirection: "column", borderRight: "1px solid #ddd",backgroundColor: "#fdfdfd",}}>
          {/* Header */}
          <div style={{ padding: "16px", borderBottom: "1px solid #eee",fontSize: "18px", fontWeight: "bold", textAlign: "center", backgroundColor: "#ffffff",}}>
            Smart Journal Assistant
          </div>

          {/* Messages */}
          <div style={{ flex: 1, padding: "16px", overflowY: "auto", backgroundColor: "#fafafa", }}>
            {messages.map((msg, index) => (
              <div
                key={index}
                style={{
                  display: "flex", flexDirection: "column", marginBottom: 10,
                  alignItems: 
                    msg.sender === "user" ? "flex-end" : "flex-start",
                }}
              >
                {/* Text Bubble */}
                <div
                  style={{ 
                    borderRadius: 16, maxWidth: "80%", padding: "10px 14px", fontSize: "14px", boxShadow: "0 1px 3px rgba(0,0,0,0.1)", wordBreak: "break-word",
                    backgroundColor:
                      msg.sender === "user" ? "#007bff" : "#e6e6e6",
                    color: msg.sender === "user" ? "#fff" : "#000",
                  }}
                >
                  <strong style={{ fontSize: 12 }}>{msg.sender === "user" ? "You" : "AI"}</strong>
                  <div style={{ marginTop: 4, minWidth: 60 }}>{msg.text}</div>
                </div>
                
                {/* Suggested Prompts */}
                {msg.suggestions && (
                  <div style={{ marginTop: 10, marginLeft: 20 }}>
                    {msg.suggestions.map((suggestion, i) => (
                      <div
                        key={i}
                        style={{ backgroundColor: "#fff", border: "1px solid #ccc", padding: "6px 10px", borderRadius: 6, marginTop: 6, cursor: "pointer", maxWidth: 400, fontSize: 13, transition: "background-color 0.2s",}}
                        onClick={() => handleSelectPrompt(suggestion)}
                        onMouseEnter={(e) => (e.currentTarget.style.backgroundColor = "#f0f0f0") }
                        onMouseLeave={(e) => (e.currentTarget.style.backgroundColor = "#fff")}
                      >
                        ➤ {suggestion}
                      </div>
                    ))}
                  </div>
                )}
                  
              </div>
            ))}
          </div>

          {/* Input Bar */}
          <div style={{ display: "flex", padding: "12px", borderTop: "1px solid #eee", backgroundColor: "#fff", gap: 8, }}>
            <input
              value={input}
              placeholder="Type your message..."
              onChange={(e) => setInput(e.target.value)}
              onKeyDown={(e) => e.key === "Enter" && handleSend()}
              style={{ flex: 1, padding: "10px", borderRadius: 6, border: "1px solid #ccc", fontSize: "14px", }}
            />
            <button
              style={{ backgroundColor: "#007bff", color: "#fff", padding: "8px 16px", border: "none", borderRadius: 6, fontSize: "14px", cursor: "pointer", display: "flex", alignItems: "center", justifyContent: "center", transition: "background-color 0.2s",}}
              onClick={handleSend}
              onMouseEnter={(e) => (e.currentTarget.style.backgroundColor = "#0056b3")}
              onMouseLeave={(e) => (e.currentTarget.style.backgroundColor = "#007bff")}
            >
              Send
            </button>
          </div>

        </div>

        {/* Journal Entry Section */}
        <div style={{ flex: 1, padding: "20px", backgroundColor: "#f5f5f5", display: "flex", flexDirection: "column", }}>
          
          {/* Header */}
          <div style={{ fontSize: "18px", fontWeight: "bold", textAlign: "center", paddingBottom: "12px", }}>
            Journal Entry
          </div>

          {/* show selected prompt */}
          {selectedPrompt && (
            <div style={{ backgroundColor: "#fff", padding: "12px", borderRadius: 6, margin: "16px 0 12px", fontSize: "15px", }}>
              {selectedPrompt}
            </div>
          )}
          
          {/* Journal Entry Box */}
          <textarea
            value={journalEntry}
            onChange={(e) => setJournalEntry(e.target.value)}
            placeholder="Start writing your thoughts here..."
            style={{ flex: 1, padding: "12px", fontSize: "14px", fontFamily: "Roboto Mono", borderRadius: 6, border: "1px solid #ccc", resize: "vertical", height: "300px", backgroundColor: "#fff",}}
          />
          
          {/* Save & More buttons */}
          <div style={{display: "flex", justifyContent: "flex-end", marginTop: "12px", gap: 10 }}>
            <button
              style={{ backgroundColor: "#e0e0e0", color: "#000", padding: "6px 16px", border: "1px solid #ccc", borderRadius: 4, fontSize: "14px", cursor: "pointer", transition: "background-color 0.2s" }}
              onClick={saveDraft}
              onMouseEnter={(e) => (e.currentTarget.style.backgroundColor = "#d0d0d0")}
              onMouseLeave={(e) => (e.currentTarget.style.backgroundColor = "#e0e0e0")}
            >
              Save Draft 
            </button>
            <button
              style={{ 
                backgroundColor: "#e0e0e0", color: "#000", padding: "6px 16px", border: "1px solid #ccc", borderRadius: 4, fontSize: "14px", cursor: "pointer", transition: "background-color 0.2s",
                cursor: 
                  savedJournal && savedJournal.length > 0 ? "pointer" : "not-allowed", 
                opacity: 
                  savedJournal && savedJournal.length > 0 ? 1 : 0.6,
               }}
              onClick={saveDraft}
              onMouseEnter={(e) => (e.currentTarget.style.backgroundColor = "#d0d0d0")}
              onMouseLeave={(e) => (e.currentTarget.style.backgroundColor = "#e0e0e0")}
              disabled={!savedJournal || savedJournal.length === 0 || loading}
            >
              Get More Ideas
            </button>
          </div>

        </div>

        {/* Current Journal (Saved Entry) Section */}
        <div style={{ flex: 1, paddingTop: 0, padding: "20px", backgroundColor: "#f5f5f5", borderLeft: "1px solid #ddd", }} >
          
          {/* Header */}
          <div style={{ paddingBottom: "12px", fontSize: "18px", fontWeight: "bold", textAlign: "center",}} >
            Current Journal
          </div>
          
          {/* Either show saved journal or result if pressed analyze */}
          {summaryResults ? (
            <>
              <div style={{ backgroundColor: "#fff", padding: "12px", borderRadius: 8, border: "1px solid #ccc", fontSize: 14, maxHeight: 400,height: 400}}>
                <p><strong>Date:</strong> {new Date(summaryResults.created_at).toLocaleDateString()}</p>
                <p><strong>Summary:</strong> {summaryResults.summary_text}</p>
                <p><strong>Emotions:</strong> {summaryResults.emotion_label.join(', ')}</p>
                <p><strong>Potential Causes:</strong> {summaryResults.emotion_causes}</p>
              </div>
              <button
                style={{ backgroundColor: "#e0e0e0", color: "#000", padding: "6px 16px", border: "1px solid #ccc", borderRadius: 4, fontSize: "14px", cursor: "pointer", transition: "background-color 0.2s", position: 'absolute', bottom: 26, right: 30 }}
                onClick={handleNewEntry}
                onMouseEnter={(e) => (e.currentTarget.style.backgroundColor = "#d0d0d0")}
                onMouseLeave={(e) => (e.currentTarget.style.backgroundColor = "#e0e0e0")}
              >
                {'> '}New Entry ✍️
              </button>
            </>
          ) : (
            <>
              <div style={{ backgroundColor: "#fff", padding: 10, borderRadius: 8, border: "1px solid #e0e0e0", fontSize: 14, minHeight: 390 }} >
                {/* show saved entry, each in new line */}
                {savedJournal && savedJournal.length > 0 ? (
                  savedJournal.map((entry, index) => (
                    <p key={index} style={{ marginBottom: 5, }}>
                      {entry.entry}
                    </p>
                  ))
                ) : (
                  <p style={{ color: 'rgba(0, 0, 0, 0.5)', fontSize: 14}}>
                    Your journal will appear here.
                  </p>
                )}
              </div> 
              <button
                style={{ 
                  marginTop: "12px", backgroundColor: "#e0e0e0", color: "#000", padding: "6px 16px", border: "1px solid #ccc", borderRadius: 4,fontSize: "14px", transition: "background-color 0.2s",
                  cursor: 
                    savedJournal && savedJournal.length > 0 ? "pointer" : "not-allowed", 
                  opacity: 
                    savedJournal && savedJournal.length > 0 ? 1 : 0.6,
                 }}
                onClick={handleSummarize}
                onMouseEnter={(e) => (e.currentTarget.style.backgroundColor = "#d0d0d0")}
                onMouseLeave={(e) => (e.currentTarget.style.backgroundColor = "#e0e0e0")}
                disabled={!savedJournal || savedJournal.length === 0 || loading}
              >
                {loading ? "Summarizing..." : "Summarize 📊"}
              </button>
            </>
          )}

        </div> 
        
      </div>
    </div>
  );
}

export default AiWriting;