import React, { useEffect, useState } from 'react';
import Assigned from '../../Component/Assigned';
import './../../Styling/Profile.css'
import { useAuth } from '../../Contexts/AuthContext';

function Link3() {
  const [emotionResults, setEmotionResults] = useState([]);

  const { user } = useAuth();
  
  // Ensure all emotion strings are lowercase for comparison
  const positiveEmotions = ['joy', 'happiness', 'love', 'surprise', 'excitement', 'happy', 'proud', 'relief', 'relieved', 'hopeful'];
  const negativeEmotions = ['anger', 'sadness', 'fear', 'disgust', 'frustration', 'frustrated', 'melancholy'];

  const fetchAllJournals = async (userId) => {
      try {
        const response = await fetch(`https://emotion-ai-01-server.onrender.com/get_results?user_id=${userId}`);
        if (!response.ok) {
          throw new Error('Failed to fetch the journals');
        }
        const data = await response.json();
        setEmotionResults(data.map((entry) => ({
          text: entry.summary_text,
          emotions: entry.emotions,
          extractedNouns: entry.extracted_nouns,
          createdAt: entry.created_at,
        })));
      } catch (error) {
        console.error('Error fetching all journals:', error);
      }
    };
  
  useEffect(() => {
    if (user) {
      fetchAllJournals(user.id); 
    } 
  }, [user]);

  const calculateEmotionStats = () => {
    let happyCount = 0;
    let sadCount = 0;
    let neutralCount = 0;
    let otherCount = 0;
  
    emotionResults.forEach((result) => {
      result.emotions.forEach((emotion) => {
        // Convert emotion to lowercase for case-insensitive comparison
        const emotionLower = emotion.toLowerCase();
        
        if (positiveEmotions.includes(emotionLower)) {
          happyCount++;
        } else if (negativeEmotions.includes(emotionLower)) {
          sadCount++;
        } else if (emotionLower === 'neutral') {
          neutralCount++;
        } else {
          otherCount++;
        }
      });
    });
  
    const totalEmotions = happyCount + sadCount + neutralCount + otherCount;
  
    return { happyCount, sadCount, neutralCount, otherCount, totalEmotions };
  };

  const getEmotionImage = () => {
    const { happyCount, sadCount, neutralCount, otherCount } = calculateEmotionStats();
    const maxEmotion = Math.max(happyCount, sadCount, neutralCount, otherCount);
  
    if (maxEmotion === happyCount) {
      return 'dog-happy.png'; 
    } else if (maxEmotion === sadCount) {
      return 'dog-sad.png';
    } else {
      return 'dog-neutral.png'; //neutral or others
    }
  };

  const PixelProgressBar = ({ count, totalCount, label }) => {
    const maxPixels = 10; // Fixed number of pixels for the progress bar
    
    // Calculate the scaling factor based on the total count
    const scaleFactor = Math.max(Math.floor(totalCount / maxPixels), 1); // Ensure scaleFactor is at least 1
    
    // Determine the number of green pixels to fill
    const filledPixels = Math.min(Math.floor(count / scaleFactor), maxPixels); // Limit filled pixels to 10
  
    const pixels = [];
    for (let i = 0; i < maxPixels; i++) {
      pixels.push(
        <div
          key={i}
          style={{
            width: '20px', // Each "pixel" is 10px wide
            height: '20px', // Each "pixel" is 10px tall
            backgroundColor: i < filledPixels ? '#4caf50' : '#e0e0e0', // Green for filled, light grey for empty
            margin: '2px', // Space between pixels
          }}
        />
      );
    }
  
    return (
      <div style={{ marginBottom: 10 }}>
        <p>{label}</p>
        <div style={{ display: 'flex', flexWrap: 'wrap', width: '', height: '20px', }}>
          {pixels}
        </div>
      </div>
    );
  };
  
  const { happyCount, sadCount, neutralCount, otherCount, totalEmotions } = calculateEmotionStats();
  const emotionLabel = 
  happyCount > sadCount && happyCount > neutralCount && happyCount > otherCount
    ? 'Happy'
    : sadCount > happyCount && sadCount > neutralCount && sadCount > otherCount
    ? 'Sad'
    : 'Neutral';

  const calculateFrequencyOfCauses = () => {
    const nounCounts = {};
    emotionResults.forEach((result) => {
      if (result.extractedNouns) {
        const nouns = result.extractedNouns.split(', ');
        nouns.forEach((noun) => {
          // Exclude 'No potential causes available'
          if (noun !== 'No potential causes available') {
            nounCounts[noun] = (nounCounts[noun] || 0) + 1;
          }
        });
      }
    });
  
    const sortedNouns = Object.entries(nounCounts)
      .sort((a, b) => b[1] - a[1]) // Sort by frequency
      .slice(0, 5);
  
    return sortedNouns.map(([noun, count]) => ({ noun, count }));
  };
    
  
  const happyPercentage = ((happyCount / totalEmotions) * 100).toFixed(2);
  const sadPercentage = ((sadCount / totalEmotions) * 100).toFixed(2);
  const neutralPercentage = ((neutralCount / totalEmotions) * 100).toFixed(2);
  const otherPercentage = ((otherCount / totalEmotions) * 100).toFixed(2);

  const topCauses = calculateFrequencyOfCauses();

  const totalEntries = emotionResults.length;
  const firstEntryDate = emotionResults[0]?.createdAt ? new Date(emotionResults[0].createdAt) : null;
  const lastEntryDate = emotionResults[emotionResults.length - 1]?.createdAt
    ? new Date(emotionResults[emotionResults.length - 1].createdAt)
    : null;

  const dateRange = firstEntryDate && lastEntryDate
    ? `${firstEntryDate.toLocaleDateString()} to ${lastEntryDate.toLocaleDateString()}`
    : 'No date range available';

  const neutralAndOthers = parseFloat(neutralPercentage) + parseFloat(otherPercentage)
  
  return (
    
    <div style={{ overflow: 'hidden' }}>

      {user ? (
        <>
        <div style={{ position: 'fixed', left: 100, top: 70, height: 50, backgroundColor: 'white', width: '100%', zIndex: 500 }}>
        <p style={{ padding: 10, marginLeft: 10, fontSize: 20}}><strong>Overall Report :) (static)</strong></p>
        </div>
        <div className="profile-flex">

        <div style={{ maxWidth: 500, display: 'flex', justifyContent: 'start', backgroundColor: '', flex: 3, height: '100%'}}>
          <div style={{ width: '100%', display: 'flex', backgroundColor: 'rgba(0, 0, 0, 0.05)', marginBottom: 10, justifyContent: '', alignItems: '', padding: 10, paddingLeft: 22}}>
            {/* <div style={{}}>
            <img style={{ width: '100%', height: '100%', objectFit: 'contain', }} 
              src={getEmotionImage()} alt="dog" />
            </div> */}
            {/** gamification later */}

            <div style={{ marginTop: 0, }}>
              {/* <p><strong>You dog is a {emotionLabel} dog</strong></p> */}
              <img src="/tree-green.gif"/>
              <p><strong>Your emotion is mostly {emotionLabel.toLowerCase()}</strong></p>
              <p>Happy: {happyCount}</p>
              <PixelProgressBar count={happyCount} totalCount={totalEmotions}  />
              <p>Sad: {sadCount}</p>
              <PixelProgressBar count={sadCount} totalCount={totalEmotions}  />
              <p>Neutral: {neutralCount}</p>
              <PixelProgressBar count={neutralCount} totalCount={totalEmotions}  />
              <p>Other: {otherCount}</p>
              <PixelProgressBar count={otherCount} totalCount={totalEmotions}  />
            </div>
          </div>
        </div> 
        
        <div className="margin-to-fix" style={{ backgroundColor: 'rgba(0, 0, 0, 0.05)', flex: 1, maxHeight: 340, }}>
          {/* <p>username: @{user?.email}</p> */}
          {/* <p>report: </p> */}
          <span>
            ... You have written journals in the total amounts of <strong>{totalEntries}</strong> entries, started from <strong>{dateRange}</strong>.
            Across all the journals you have written, our model points out that your emotions are mainly classified as <strong>{emotionLabel}</strong>. 
            For in-depth detail, you had happy mood <strong>{happyCount}</strong> times, sad mood <strong>{sadCount}</strong> times, neutral and others <strong>{neutralCount + otherCount}</strong> times, 
            which is <strong>{happyPercentage}%</strong>, <strong>{sadPercentage}%</strong>, and <strong>{neutralAndOthers}%</strong> respectively. 
            <br/><br/>
            ... The model suggested that the top 5 frequent potential causes of your daily emotion are{' '}
            <strong>{topCauses.map((cause) => cause.noun).join(', ')}</strong>, 
            which appear across the journals <strong>{topCauses.map((cause) => cause.count).join(', ')}</strong> times respectively.
          </span>
        </div>
        </div>
        </>
        ) : ( 
          <p className="error-message">Please log in</p>
        )}
      
    </div>
  );
}

export default Link3;
