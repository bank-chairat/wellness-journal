import React, { useEffect, useState } from 'react';
const APP_URL = process.env.REACT_APP_SERVER_URL || 'http://127.0.0.1:5001'; 

function EmotionSummary({ user }) { 
  const [journals, setJournals] = useState([])
  const [loading, setLoading] = useState(true);
  
  useEffect(() => {
    if (user) fetchJournals(user);
  }, [user]);

  const fetchJournals =  async (user) => {
    if (!user.id) return;
    setLoading(true);
   
    try {
      const response = await fetch(`${APP_URL}/archive?user_id=${user.id}`);
      const data = await response.json();
      console.log('Data:', data)
      
      setJournals(data);

    } catch (error) {
      console.error('Error during fetch', error);

    } finally {
      setLoading(false);
    }
  };

  const positiveEmotions = ['joy', 'happiness', 'love', 'surprise', 'excitement', 'happy', 'proud', 'relief', 'relieved', 'hopeful'];
  const negativeEmotions = ['anger', 'sadness', 'fear', 'disgust', 'frustration', 'frustrated', 'melancholy', 'sad'];

  const calculateEmotionStats = () => {
    let happy = 0, sad = 0, neutral = 0, other = 0;

    journals.forEach((journal) => {
      const e = journal.emotion_label.trim().toLowerCase();

      if (positiveEmotions.includes(e)) happy++;
      else if (negativeEmotions.includes(e)) sad++;
      else if (e === 'neutral') neutral++;
      else other++;

    });

    const total = happy + sad + neutral + other;
    return { happy, sad, neutral, other, total };
  };
  const { happy, sad, neutral, other, total } = calculateEmotionStats();

  const PixelProgressBar = ({ count, totalCount }) => {
    const maxPixels = 10;
    // how many unit of count is 1 pixel (at least 1)
    const scaleFactor = Math.max(Math.floor(totalCount / maxPixels), 1); 
    // how many pixel should be green (at most maxPixels)
    const filledPixels = Math.min(Math.floor(count / scaleFactor), maxPixels);

    // create array-like object with 10 undefined values
    // arrary.from(arrayLike, mapFunction)
    // (element, index) -- (_, i) is for each undefined element index at i
    const pixels = Array.from({ length: maxPixels }, (_, i) => (
      <div key={i} style={{ width: '20px', height: '20px', margin: '2px',
        backgroundColor: i < filledPixels ? '#4caf50' : '#e0e0e0', }}
      />
    ));

    return (
      <div style={{ display: 'flex', flexWrap: 'wrap' }}>
        {pixels}
      </div>
    );
  };

  return (
    <div style={{ backgroundColor: 'white', padding: 5, }}>
      <p style={{ margin: 5}}>Happy: {happy}</p>
      <PixelProgressBar count={happy} totalCount={total} />
      <p style={{ margin: 5}}>Sad: {sad}</p>
      <PixelProgressBar count={sad} totalCount={total} />
      <p style={{ margin: 5}}>Neutral: {neutral}</p>
      <PixelProgressBar count={neutral} totalCount={total} />
      <p style={{ margin: 5}}>Other: {other}</p>
      <PixelProgressBar count={other} totalCount={total} />
    </div>
  );
}

export default EmotionSummary;
