import React, { useState } from 'react';
import Prompt from './Prompt';
import { useAuth } from './../Contexts/AuthContext'


const Emotion = ({ user_id }) => {
  const [textInput, setTextInput] = useState('');
  const [emotionResults, setEmotionResults] = useState([]);
  const [loading, setLoading] = useState(false);
  const [refetch, setRefetch] = useState(false);  // Lifted refetch state, used this in Prompt.js
  
  const { user } = useAuth();


  const formatDate = (dateString) => {
    const date = new Date(dateString);
    const options = { year: 'numeric', month: 'long', day: 'numeric' };
    return date.toLocaleDateString('en-US', options);  // Format like 'March 25, 2025'
  };

  const handleTextInputChange = (e) => {
    setTextInput(e.target.value);
  };

  const handleSummarizeAndClassify = async () => {
    setLoading(true);
    try {
      console.log('Sending request to summarize and classify emotion...');
      const response = await fetch('https://emotion-ai-01-server.onrender.com/analyze', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ 
          journal_entry: textInput,
          user_id: user?.id
        }),
      });

      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.error || 'Something went wrong');
      }

      const data = await response.json();
      console.log('Data received from API:', data);

      const finalResult = {
        originalText: textInput,
        summaryText: data.summary_text,
        emotions: Array.isArray(data.emotion_label) ? data.emotion_label : [data.emotion_label],
        extractedNouns: data.extracted_nouns,
        date: new Date().toISOString()
      };
      
      setEmotionResults((prevResults) => [finalResult, ...prevResults]);
      

    } catch (error) {
      console.error('Error during fetch:', error);
      alert(`Error: ${error.message}`);
    }
    setLoading(false);
  };

  const handleNewEntry = () => {
    setTextInput('');
    setEmotionResults([]);
    setRefetch(true);  // Trigger refetch when new entry is created
  };

  return (
    <div className='dd'>
        <div style={{ backgroundColor: '', display: 'flex', justifyContent: 'center'}}>
          {emotionResults.length === 0 ? (
            <>
            <div style={{ backgroundColor: ''}}>
              <h1>How have you been today?</h1>
              {/* Pass refetch and setRefetch as props to Prompt */}
              <div style={{ maxWidth: 1000}}>
              <Prompt refetch={refetch} setRefetch={setRefetch} />
              </div>
              <h2>{' '}</h2>
              <div style={{ backgroundColor: '', maxWidth: 600, justifySelf: 'center'}}>
                <textarea
                  value={textInput}
                  onChange={handleTextInputChange}
                  placeholder="today is a good day ..."
                  rows="8"
                  cols="50"
                  style={{ 
                    borderWidth: 0,
                    // borderRadius: 10,
                    boxShadow: '0 0 1px rgba(0, 0, 0, 0.5)',
                    backgroundImage:
                      'linear-gradient(white 95%, rgba(0, 0, 0, 0.1) 5%)', 
                    backgroundSize: '100% 30px',
                    resize: 'none',
                    padding: 10,
                    minHeight: 300,
                    width: '100%',
                    maxWidth: 600
                  }}
                />
                <br />
                <button style={{ }} onClick={handleSummarizeAndClassify} disabled={loading}>
                  {loading ? 'Summarizing..' : 'Summarize 📊'}
                </button>
              </div>
              </div>
            </>
          ) : (
            <div style={{
              display: 'flex', textAlign: 'start', backgroundColor: 'rgba(0, 0, 0, 0.05)', padding: 20, borderRadius: 0, minHeight: 250, width: '50vw',
              position: 'relative',
            }}>
              {emotionResults.map((result, index) => (
                <div key={index}>
                  <p><strong>Date Log:</strong> {formatDate(result.date)}</p> 
                  <p><strong>Journal Summary:</strong> {result.summaryText}</p>
                  <p><strong>Emotion Prediction:</strong> {result.emotions.join(', ')}</p>
                  <p><strong>Potential Causes:</strong> {result.extractedNouns}</p>
                  <button style={{ minWidth: 150, backgroundColor: 'transparent', color: 'gray', position: 'absolute', right: 0, bottom: 20}} onClick={handleNewEntry}>{'> '}New Entry ✍️</button>
                </div>
              ))}
              
            </div>
          )}
        </div>
      </div>

  );
};

export default Emotion;
