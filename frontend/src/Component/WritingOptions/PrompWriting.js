import React, { useState } from "react";
import sections from "../../Data/journalSections";
const APP_URL = process.env.REACT_APP_SERVER_URL || 'http://127.0.0.1:5001'; 

function PromptWriting({ user, isMobile }) {
  const [responses, setResponses] = useState({});  
  const [emotionResults, setEmotionResults] = useState({}); 
  const [openSection, setOpenSection] = useState("self");       // default section
  const [selectedPromptKey, setSelectedPromptKey] = useState(null);
  const [loading, setLoading] = useState(false);
 
  const formatDate = (dateString) => {
    const date = new Date(dateString);
    return date.toLocaleDateString("en-US", {
      year: "numeric",
      month: "long",
      day: "numeric",
    });
  };

  // what will be shown when user click the prompt
  const handlePromptClick = (section, index) => {
    const key = `${section}-${index}`; // generate key for each (something like self-1)
    setSelectedPromptKey(key);
    if (!responses[key]) {  
      const starter = sections[section].prompts[index].starter;  // get starter from that prompt if user hasn't started writing 
      setResponses((prev) => ({
        ...prev,
        [key]: starter,
      }));
    }
  };

  const handleChange = (value) => {
    if (selectedPromptKey) {
      setResponses((prev) => ({
        ...prev,
        [selectedPromptKey]: value,
      }));
    }
  };

  const handleSummarize = async () => {
    if (!selectedPromptKey || !responses[selectedPromptKey]) return;
    setLoading(true);

    try {
      const response = await fetch(`${APP_URL}/analyze`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          original_text: responses[selectedPromptKey],
          user_id: user.id,
        }),
      });
      
      if (!response.ok) console.log('Something went wrong')

      const data = await response.json();
      console.log('Data:', data);

      const finalResult = {
        original_text: data.original_text,
        summary_text: data.summary_text,
        emotion_label: Array.isArray(data.emotion_label) ? data.emotion_label : [data.emotion_label],
        emotion_causes: data.emotion_causes,
        created_at: data.created_at,
      };
      setEmotionResults((prevResult) => ({ ...prevResult, [selectedPromptKey]: finalResult}));
   
    } catch (error) {
      console.error('Error during fetch:', error.message);
    } finally {
      setLoading(false);
    }
  };

  const handleNewEntry = () => {
    setResponses({})
    setEmotionResults([]); 
    setSelectedPromptKey(null)
  };
  
  return (
    <div>
      {/* Selectors */}
      <p style={{ marginLeft: 10, marginBottom: 5, color: 'rgba(0, 0, 0, 0.5)'}}>
        Predefined Prompts Collections
      </p>
      <div style={{ marginBottom: 10, marginTop: 0, backgroundColor: '',  alignItems: 'center'}}>
        <div style={{ display: "flex", gap: 12, overflowX: "auto", }}>
          {Object.entries(sections).map(([key, section]) => (
            <div
              key={key}
              onClick={() => {
                setOpenSection(key);
                setSelectedPromptKey(null);
              }}
              style={{ display: "flex", alignItems: "center", justifyContent: "center", textAlign: "center", backgroundColor: openSection === key ? "#007bff" : "#f0f0f0", color: openSection === key ? "#fff" : "#000", borderRadius: 8, cursor: "pointer", flexShrink: 0, padding: 10, boxShadow: openSection === key ? "0 0 10px rgba(0,0,0,0.2)" : "none",}}
            >
              <span style={{ fontWeight: 500, fontSize: 14 }}>{section.title}</span>
            </div>
          ))}
        </div>
      </div>

      {/* Titile */}
      <h1 style={{ marginBottom: 10, textTransform: "capitalize", backgroundColor: '' }}>
        {sections[openSection].title} 
      </h1>

      {/* Prompts */}
      {!emotionResults[selectedPromptKey] ? (
        <div style={{ display: "flex", gap: 5, marginTop: 10, width: isMobile ? 280 : 480, backgroundColor: '', height: 310 }}>
          {/* Prompt List */}
          <div style={{ flex: 1, height: 310, overflowY: "auto", backgroundColor: '', borderRadius: 10, }}>
            {sections[openSection].prompts.map((prompt, index) => {
              const key = `${openSection}-${index}`;
              return (
                <div key={key} style={{ marginBottom: 8}}>
                  <p
                    onClick={() => handlePromptClick(openSection, index)}
                    style={{ cursor: "pointer", padding: "10px 12px", backgroundColor: selectedPromptKey === key ? "#d0e6ff" : "#f0f0f0", borderRadius: 6, margin: 0}}
                  >
                    Q: {prompt.question}
                  </p>
                </div>
              );
            })}
          </div>

          {/* Text Response Area  */}
          <div style={{ flex: 2, }}>
            <textarea
              value={responses[selectedPromptKey] || ""}
              onChange={(e) => handleChange(e.target.value)}
              placeholder={
                selectedPromptKey
                  ? ""
                  : "Explore predefined prompts and begin your journal now..."
              }
              style={{ width: "100%", height: 300, padding: 10, paddingBottom: 0, border: "1px solid #ccc", borderRadius: 10, fontSize: "15px", resize: 'none', fontFamily: "Roboto Mono", }}
            />
            <button style={{ fontFamily: 'Roboto Mono', position: 'absolute', right: 10, bottom: 10, color: 'gray', borderRadius: 0, backgroundColor: 'white', borderTopLeftRadius: 10, borderBottomRightRadius: 10 }}
              onClick={handleSummarize} disabled={loading}>
              {loading ? 'Summarizing..' : 'Summarize 📊'}
            </button>
          </div>

        </div>
        ) : (
          // Results
          <div style={{
            textAlign: 'start', backgroundColor: 'white', padding: 20, borderRadius: 0, minHeight: 250, width: '100%', 
            borderBottomLeftRadius: 10, borderBottomRightRadius: 10, position: 'relative',
          }}>
              <p><strong>Date Log:</strong> {formatDate(emotionResults[selectedPromptKey].created_at)}</p>
              <p><strong>Journal Summary:</strong> {emotionResults[selectedPromptKey].summary_text}</p>
              <p><strong>Emotion Prediction:</strong> {emotionResults[selectedPromptKey].emotion_label.join(', ')}</p>
              <p><strong>Potential Causes:</strong> {emotionResults[selectedPromptKey].emotion_causes}</p>
              <button
                onClick={handleNewEntry}
                style={{  minWidth: 150, backgroundColor: 'transparent', color: 'gray', position: 'absolute', right: 0, bottom: 10, }}
              >
                {'> '}New Entry ✍️
              </button>
          </div>
        )}

    </div>
  );
}

export default PromptWriting;