import React, { useEffect, useState } from 'react';
//{ refetch, setRefetch }
function Prompt() {
  const [latestEntry, setLatestEntry] = useState(null);
  const [prompt, setPrompt] = useState('');

  useEffect(() => {
    // if (!refetch) return; // Only refetch if refetch state is true

    fetch('https://emotion-ai-01-server.onrender.com/get_results')
      .then((response) => response.json())
      .then((data) => {
        if (data.length > 0) {
          const latest = data[0]; // Most recent entry
          setLatestEntry(latest);
          const summary = latest.summary_text;

          const negativeEmotions = ['anger', 'sadness', 'fear', 'disgust'];
          const hasNegativeEmotions = latest.emotions.some(emotion => negativeEmotions.includes(emotion.toLowerCase()));

          if (hasNegativeEmotions) {
            setPrompt(`It seems like you've been facing a tough time. 😔 Based on last journal summary, "${summary}", would you like to explore what caused these feelings, or focus on ways to shift your mood? I'm here to help.`);
          } else {
            setPrompt(`It sounds like you've been doing so good so far! 😊 Based on last journal summary, "${summary}", what do you think brought on these good vibes? Want to dive deeper or keep the positivity going?`);
          }
        }
      })
      .catch((error) => {
        console.error('Error fetching journal data:', error);
      })
      .finally(() => {
        // setRefetch(false);  // Reset refetch after data is fetched
      });
  }, []); // Trigger refetch only when refetch changes
  //[refetch, setRefetch]
  return (
    <div className="page link3">
      {latestEntry ? (
        <div>{prompt}</div>
      ) : (
        <p></p>
      )}
    </div>
  );
}

export default Prompt;
