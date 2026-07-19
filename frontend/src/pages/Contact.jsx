import React from 'react';
import ContactComponent from '../components/Contact';

const Contact = () => {
  return (
    <div className="container py-4">
      <div className="mb-4 text-start">
        <h2 className="fw-black mb-1" style={{ color: 'var(--text-color)', fontFamily: 'Outfit', fontSize: '2.2rem' }}>
          Contact Engineering Support
        </h2>
        <p className="text-muted small">Reach out to our developers for feedback, questions, or API credentials.</p>
      </div>
      
      <ContactComponent />
    </div>
  );
};

export default Contact;
