export default function Tip ({ handleDismissHelp }) {
  return (
    <div style={{ backgroundColor: 'white', paddingLeft: 12, position: 'fixed', textAlign: 'left', width: 365, marginTop: 16 }}>
      {/* Hide Tip Messages */}
      <button 
        onClick={handleDismissHelp}
        style={{ borderRadius: 0, fontFamily: 'Roboto Mono', position: 'absolute', color: 'white', backgroundColor: '#0400ff'}}
      >
          Got it!
      </button>

      {/* Tip Messages */}
      <h1>Free Writing</h1>
      <p>
        SafeSpace is where{' '}
        <span style={{ backgroundColor: '#ffff99' }}>your emotions are heard.</span>
        You write, and let our AI gently guides you toward understanding. 
      </p>

      <h1>Prompt Writing</h1>
      <p>
      <span style={{ backgroundColor: '#ccffcc'}}>Not sure where to begin?</span>
        {' '}Let our prompts lead the way when words are hard to find. 
        They’re designed to support your emotional journey.
      </p>

      <h1>Happiness Recipe</h1>
      <p>
        Make your own recipe for happiness.{' '}
        <span style={{ backgroundColor: '#d0f0fd  '}}>Set small, meaningful goals</span>{' '}that fit your life, and let SafeSpace support your journey.
      </p>


    </div>
  )
}