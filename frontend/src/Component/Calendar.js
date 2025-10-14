import React from "react";

function CurrentDateTime() {
  const currentTime = new Date 

  const formatDateWithOrdinal = (date) => {
    const day = date.getDate();
    const ordinal = (n) => {
      if (n > 3 && n < 21) return 'th';
      switch (n % 10) {
        case 1: return 'st';
        case 2: return 'nd';
        case 3: return 'rd';
        default: return 'th';
      }
    };
  
    const formattedDate = date.toLocaleDateString('en-US', {
      weekday: 'long',
      month: 'long',
      day: 'numeric'  
    });

    const parts = formattedDate.split(' ');
    parts.pop();
  
    return `${parts.join(' ')} ${day}${ordinal(day)}`;
  };
  
  return (
    <p style={{ marginBottom: 0, marginTop: 0, fontSize: '1.2rem', fontWeight: ''}}>
      {formatDateWithOrdinal(currentTime)}
    </p>
  );
}

export default CurrentDateTime;
