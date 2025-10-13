export default function Icons ({ toggleComponent, isMobile, setShowHelp}) {
  return (
    <> 
      <div 
        style={iconContainerStyle}
        onMouseEnter={onMouseEnter}
        onMouseLeave={onMouseLeave}
        onClick={() => toggleComponent('FreeWriting')}
      >
        <img 
          src="/icons/icon-free-pixel.png" 
          alt="Free Writing" 
          style={{ width: 50, height: 50, borderRadius: 10, objectFit: 'contain' }}
        />
        <p style={{fontSize: 14, color: 'white'}}>Free Writing</p>
      </div>

      <div 
        style={iconContainerStyle}
        onMouseEnter={onMouseEnter}
        onMouseLeave={onMouseLeave}
        onClick={() => toggleComponent('PromptWriting')}
      >
        <img 
          src="/icons/icon-prompt-pixel.png" 
          alt="Prompt Writing" 
          style={{ width: 50, height: 50, borderRadius: 10, objectFit: 'contain' }}
        />
        <p style={{fontSize: 14, color: 'white'}}>Prompt</p>
      </div>

      {!isMobile &&
      <div 
        style={iconContainerStyle}
        onMouseEnter={onMouseEnter}
        onMouseLeave={onMouseLeave}
        onClick={() => toggleComponent('AiWriting')}
      >
        <img 
          src="/icons/icon-ai-pixel.png" 
          alt="Assistant" 
          style={{ width: 50, height: 50, borderRadius: 10,objectFit: 'contain' }}
        />
        <p style={{fontSize: 14, color: 'white' }}>Assistant</p>
      </div>
      }
      
      <div
        style={iconContainerStyle}
        onMouseEnter={onMouseEnter}
        onMouseLeave={onMouseLeave}
        onClick={() => setShowHelp(true)}
      >
        <img 
          src="/icons/icon-tip-pixel.png" 
          alt="Assistant" 
          style={{ width: 50, height: 50, borderRadius: 10,objectFit: 'contain' }}
        />
        <p style={{fontSize: 14, color: 'white' }}>Show Tip</p>
      </div>
    </>
  )
}

const iconContainerStyle = {
  display: 'flex',
  flexDirection: 'column',
  alignItems: 'center',
  borderRadius: 10,
  padding: 0,
  transition: 'background-color 0.3s ease, transform 0.3s ease',
  cursor: 'pointer',  
};

const onMouseEnter = (e) => {
  // e.currentTarget.style.backgroundColor = 'rgba(255, 255, 255, 0.1)';
  e.currentTarget.style.transform = 'scale(1.05)';
};

const onMouseLeave = (e) => {
  // e.currentTarget.style.backgroundColor = 'transparent';
  e.currentTarget.style.transform = 'scale(1)';
};