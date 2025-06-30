import React, { use, useState } from 'react';
import './../Styling/Home.css';
import { useAuth } from '../Contexts/AuthContext';

const Assigned = () => {
  const [textInput, setTextInput] = useState('');
  const [emotionResults, setEmotionResults] = useState([]);
  const [loading, setLoading] = useState(false);
  const [selectedEmoji, setSelectedEmoji] = useState(null);
  const [selectedEmotion, setSelectedEmotion] = useState('');
  const [showAll, setShowAll] = useState(false);
  const [selectedPrompt, setSelectedPrompt] = useState(null); 
  const [showEmojiSelection, setShowEmojiSelection] = useState(false); 
  const [emojiSaveStatus, setEmojiSaveStatus] = useState(null); 

  const { user } = useAuth();

  const emojis = ['😀', '🙂', '😐', '😞', '😡'];

  const emotionPrompts = {
    happy: [
      'Today I felt very happy because...',
      'I’m feeling joyful today because...',
      'I’m grateful today because...',
      'I’m excited about the future because...'
    ],
    content: [
      'I had a peaceful day today because...',
      'I’m feeling content because...',
      'I feel at ease today because...'
    ],
    neutral: [
      'It was an average day because...',
      'I’m not sure how to feel because...',
      'I don’t have strong emotions today because...'
    ],
    sad: [
      'I felt down today because...',
      'I’m feeling sad because...',
      'I’m missing something today because...'
    ],
    angry: [
      'I’m upset today because...',
      'I’m frustrated because...',
      'I feel angry because...'
    ]
  };

  const preAssignedPrompts = [
    'Today I felt very happy because...',
    'I had a stressful day because...',
    'This morning I was feeling optimistic about...',
    'I’m frustrated because...',
    'I felt overwhelmed when...'
  ];

  const handleEmojiClick = (emoji) => {
    setSelectedEmoji(emoji);
  };

  const handleSelectPrompt = (prompt) => {
    setTextInput(prompt);
    setSelectedPrompt(prompt); 
  };

  const handleEmotionSelection = (emotion) => {
    setSelectedEmotion(emotion);
    setShowAll(false);  
  };

  const handleShowAllPrompts = () => {
    setShowAll(true); 
  };

  const combinedPrompts = showAll
    ? [...preAssignedPrompts, ...Object.values(emotionPrompts).flat()]
    : selectedEmotion
    ? emotionPrompts[selectedEmotion]
    : preAssignedPrompts;

  const handleNewEntry = () => {
    setTextInput('');
    setEmotionResults([]); 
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

  const emojiToEmotion = async (emoji) => {
    const emojiEmotionMap = {
      '😀': 'happy',
      '🙂': 'content',
      '😐': 'neutral',
      '😞': 'sad',
      '😡': 'angry',
    };
  
    const emotion = emojiEmotionMap[emoji];
    const currentDate = new Date().toISOString();
  
    setEmojiSaveStatus('loading'); 
  
    try {
      console.log('Sending emoji and emotion to the server...');
      const response = await fetch('https://emotion-ai-01-server.onrender.com/saveEmotion', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          text: `${emoji} (quick emotion entry)`,
          emotion: emotion,
          extractedNouns: [],
          date: currentDate,
          user_id: user?.id
        }),
      });
  
      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.error || 'Something went wrong');
      }
  
      const data = await response.json();
      console.log('Emotion data successfully saved:', data);
  
      // Optionally, update state to affect UI immediately
      setEmotionResults([
        ...emotionResults,
        { text: emoji, emotions: emotion, extractedNouns: [], date: currentDate },
      ]);
  
      setEmojiSaveStatus('success'); 
    } catch (error) {
      console.error('Error during emoji-to-emotion save:', error);
      setEmojiSaveStatus('error'); 
      alert(`Error: ${error.message}`);
    }
  };
  
  

  const formatDate = (dateString) => {
    const date = new Date(dateString);
    const options = { year: 'numeric', month: 'long', day: 'numeric' };
    return date.toLocaleDateString('en-US', options);  // Format like 'March 25, 2025'
  };

  return (
    <div className="dd">
      {/* Button to toggle between emoji selection and regular text area */}
        <button 
          style={{ borderRadius: 5, marginTop: 5}}
          onClick={() => setShowEmojiSelection(!showEmojiSelection)}>
          {showEmojiSelection ? 'Switch to Writing' : 'Press here if you don\'t want to write'}
        </button>
  

      {/* Conditionally Render Emoji Selection or Text Area */}
      {showEmojiSelection ? (
        <div  style={{display: 'flex', justifyContent: 'center', }}>
          <div style={{ backgroundColor: 'rgba(0, 0, 0, 0.05)', borderRadius: 0, width: 380, height: 100, marginTop: 10 }}>
            <p>How happy are you today?</p>
            <div style={{ display: 'flex', justifySelf: 'center', alignSelf: 'center', height: 30, marginTop: -30 }}>
              {emojis.map((emoji, index) => (
                <button
                  key={index}
                  onClick={() => handleEmojiClick(emoji)}
                  style={{
                    background: 'transparent',
                    fontSize: selectedEmoji === emoji ? '1.75em' : '1.5em',
                    width: 70,
                    height: 70,
                    borderRadius: 50,
                    padding: 0,
                    marginTop: 10
                  }}
                >
                  {emoji}
                </button>
              ))}
            </div>
            {selectedEmoji && (
              <div style={{ marginTop: 30 }}>
                <button 
                  onClick={() => emojiToEmotion(selectedEmoji)} 
                  style={{ fontSize: 14 }}
                  disabled={emojiSaveStatus === 'loading' || emojiSaveStatus === 'success'} // Disable when loading or success
                >
                  {emojiSaveStatus === 'loading' ? 'Saving...' : emojiSaveStatus === 'success' ? 'Saved ✅' : 'Quick Entry'}
                </button>
              </div>
            )}
          </div>
        </div>
      ) : (
        <div>
          {/* Emotion Selection */}
          <div className="top-emotion" style={{ }}>
            {Object.keys(emotionPrompts).map((emotion) => (
              <button
                key={emotion}
                onClick={() => handleEmotionSelection(emotion)}
                style={{
                  backgroundColor: 'transparent',
                  margin: '5px',
                  color: selectedEmotion === emotion ? 'black' : 'gray',
                  backgroundColor: selectedEmotion === emotion ? 'white' : 'transparent', // Color logic here
                }}
              >
                {emotion.charAt(0).toUpperCase() + emotion.slice(1)}
              </button>
            ))}
            <button onClick={handleShowAllPrompts} style={{ margin: '5px', borderRadius: '8px', backgroundColor: 'transparent', color: 'gray' }}>
              {/* Show All Prompts */}
            </button>
          </div>

          {/* Display Prompts */}
          <div style={{  display: 'flex', backgroundColor: '', borderRadius: 20 }}>
            <div style={{ display: 'flex', overflowX: 'auto', backgroundColor: 'rgba(0, 0, 0, 0.05)', width: '100%', marginTop: 10}}>
              {combinedPrompts.map((prompt, index) => (
                <button
                  key={index}
                  onClick={() => handleSelectPrompt(prompt)}
                  style={{
                    background: 'transparent',
                    color: selectedPrompt === prompt ? 'gray' : 'gray', // Color logic based on selected prompt
                   
                    minWidth: 120,
                    margin: '5px',
                    minHeight: 50,
                    
                  }}
                >
                  {prompt}
                </button>
              ))}
            </div>
          </div>

          {/* Text Area for Writing */}
          <div className="textarea-container slide-in-out" style={{ display: 'flex', flexDirection: 'row', backgroundColor: '', justifyContent: 'center' }}>
            <div style={{ padding: 5, marginTop: 0, minWidth: '300px', maxWidth: '500px' }}>
              {emotionResults.length === 0 ? (
                <>
                  <div style={{ backgroundColor: '' }}>     
                    <h2>{' '}</h2>
                    <textarea
                      value={textInput}
                      onChange={(e) => setTextInput(e.target.value)}
                      placeholder="select your prompt ..."
                      rows="8"
                      cols="50"
                      style={{ 
                        borderWidth: 0,
                        boxShadow: '0 0 1px rgba(0, 0, 0, 0.5)',
                        backgroundImage: 'linear-gradient(white 95%, rgba(0, 0, 0, 0.1) 5%)', 
                        backgroundSize: '100% 30px',
                        resize: 'none',
                        padding: 10,
                        minHeight: 300,
                        width: '100%',
                        maxWidth: 600
                      }}
                    />
                    <br />
                    <button onClick={handleSummarizeAndClassify} disabled={loading}>
                      {loading ? 'Summarizing..' : 'Summarize 📊'}
                    </button>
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
                      <p><strong>Journal Summary:</strong> {result.text}</p>
                      <p><strong>Emotion Prediction:</strong> {result.emotions.join(', ')}</p>
                      <p><strong>Potential Causes:</strong> {result.extractedNouns}</p>
                      <button style={{ minWidth: 150, backgroundColor: 'transparent', color: 'gray', position: 'absolute', right: 0, bottom: 20}} onClick={handleNewEntry}>{'> '}New Entry ✍️</button>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default Assigned;
