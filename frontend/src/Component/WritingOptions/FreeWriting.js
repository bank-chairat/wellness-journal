import React, { useState } from 'react';
const APP_URL = process.env.REACT_APP_SERVER_URL || 'http://127.0.0.1:5001'; 

const FreeWriting = ({ user, isMobile }) => {
  const [textInput, setTextInput] = useState(''); 
  const [emotionResults, setEmotionResults] = useState([]);
  const [loading, setLoading] = useState(false);      // wait for ai to analyze

  const formatDate = (dateString) => {
    const date = new Date(dateString);
    const options = { year: 'numeric', month: 'long', day: 'numeric' };
    return date.toLocaleDateString('en-US', options);
  };

  const handleTextInputChange = (e) => {
    setTextInput(e.target.value);
  };

  const handleSummarize = async () => {
    setLoading(true);
    
    try {
      const response = await fetch(`${APP_URL}/analyze`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          original_text: textInput,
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
      setEmotionResults((prevResults) => [finalResult, ...prevResults]);

    } catch (error) {
      console.error('Error during fetch:', error.message);
    } finally {
      setLoading(false);
    }
  };

  const handleNewEntry = () => {
    setTextInput('');
    setEmotionResults([]);
  };

  return (
    <div style={{marginBottom: -5,}}>
      <p style={{ color: 'rgba(0, 0, 0, 0.5)', marginBottom: 0,  }}>
        Free Writing
      </p>
      {/* Input */}
      {emotionResults.length === 0 ? (
        <div>
          <textarea
            value={textInput}
            onChange={handleTextInputChange}
            placeholder="What's on your mind?"
            rows="8"
            cols="50"
            style={{ borderWidth: 0, resize: 'none', padding: 10, height: 315, width: isMobile ? 280 : 480, fontFamily: 'Roboto Mono', borderRadius: 15, }}
          />
          <button style={{ fontFamily: 'Roboto Mono', position: 'absolute', right: 10, bottom: 10, color: 'gray', borderRadius: 0, backgroundColor: 'rgba(0, 0, 0, 0.0)', borderTopLeftRadius: 10, borderBottomRightRadius: 10 }}
            onClick={handleSummarize} disabled={loading}>
            {loading ? 'Summarizing..' : 'Summarize'}
          </button>
        </div>
      ) : (
        // Results. This could be better being component 
        <div style={{ borderWidth: 0, resize: 'none', padding: 10, height: 310, fontFamily: 'Roboto Mono', borderRadius: 15, backgroundColor: 'white', marginBottom: 5 }}>
          {emotionResults.map((result, index) => (
            <div key={index}>
              <p><strong>Date Log:</strong> {formatDate(result.created_at)}</p>
              <p><strong>Journal Summary:</strong> {result.summary_text}</p>
              <p><strong>Emotion Prediction:</strong> {result.emotion_label}</p>
              <p><strong>Potential Causes:</strong> {result.emotion_causes}</p>
              <button
                style={{ minWidth: 150, backgroundColor: 'transparent', color: 'gray', position: 'absolute', right: 0, bottom: 10, }}
                onClick={handleNewEntry}
              >
                {'> '}New Entry
              </button>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

export default FreeWriting;
