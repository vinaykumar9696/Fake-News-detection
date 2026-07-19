import React from 'react';
import AboutComponent from '../components/About';

const About = () => {
  return (
    <div className="container py-4">
      <div className="mb-4 text-start">
        <h2 className="fw-black mb-1" style={{ color: 'var(--text-color)', fontFamily: 'Outfit', fontSize: '2.2rem' }}>
          About the Project
        </h2>
        <p className="text-muted small">Learn about the NLP Pipeline, ML training methodologies, and classifiers.</p>
      </div>
      
      <AboutComponent />
    </div>
  );
};

export default About;
