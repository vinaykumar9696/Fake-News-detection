import React, { useState, useEffect } from 'react';

const Loader = ({ message }) => {
  const defaultMessages = [
    "Analyzing text structure...",
    "Removing stop words and HTML tags...",
    "Extracting key terms using TF-IDF Vectorizer...",
    "Evaluating against Passive Aggressive classifier...",
    "Running Logistic Regression & Random Forest models...",
    "Calculating class prediction confidence matrices...",
    "Performing live Google News verification...",
    "Mapping model coefficients for explainable LIME report..."
  ];

  const [currentMessage, setCurrentMessage] = useState(message || defaultMessages[0]);
  const [index, setIndex] = useState(0);

  useEffect(() => {
    if (message) {
      setCurrentMessage(message);
      return;
    }

    const interval = setInterval(() => {
      setIndex((prevIndex) => {
        const nextIndex = (prevIndex + 1) % defaultMessages.length;
        setCurrentMessage(defaultMessages[nextIndex]);
        return nextIndex;
      });
    }, 1500);

    return () => clearInterval(interval);
  }, [message]);

  return (
    <div className="d-flex flex-column align-items-center justify-content-center py-5 text-center fade-in">
      {/* Premium glowing spinner */}
      <div className="position-relative mb-4" style={{ width: '80px', height: '80px' }}>
        <div 
          className="position-absolute border border-4 rounded-circle" 
          style={{
            inset: 0,
            borderColor: 'rgba(var(--primary-rgb), 0.1)',
          }}
        />
        <div 
          className="position-absolute border border-4 rounded-circle border-top-0 border-end-0" 
          style={{
            inset: 0,
            borderColor: 'var(--primary)',
            animation: 'spin 1.2s cubic-bezier(0.5, 0, 0.5, 1) infinite',
          }}
        />
        <div 
          className="position-absolute rounded-circle bg-primary bg-opacity-10 d-flex align-items-center justify-content-center"
          style={{
            inset: '12px',
          }}
        >
          <div className="bg-primary rounded-circle pulse-glow" style={{ width: '12px', height: '12px' }}></div>
        </div>
      </div>

      <h5 className="mb-2 fw-bold" style={{ color: 'var(--text-color)', fontFamily: 'Outfit' }}>Analyzing News Authenticity</h5>
      <p className="text-muted small" style={{ minHeight: '24px', transition: 'all 0.3s' }}>
        {currentMessage}
      </p>

      {/* CSS Keyframe for Spin (locally defined or globally supported) */}
      <style>{`
        @keyframes spin {
          0% { transform: rotate(0deg); }
          100% { transform: rotate(360deg); }
        }
      `}</style>
    </div>
  );
};

export default Loader;
