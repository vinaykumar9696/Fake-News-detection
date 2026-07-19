import React from 'react';
import { FaGithub, FaLinkedin, FaShieldAlt, FaEnvelope } from 'react-icons/fa';

const Footer = () => {
  return (
    <footer className="mt-auto py-4 border-top" style={{
      background: 'var(--navbar-bg)',
      borderTop: '1px solid var(--border-color)',
      color: 'var(--text-muted)'
    }}>
      <div className="container">
        <div className="row align-items-center justify-content-between g-3">
          <div className="col-12 col-md-4 text-center text-md-start">
            <div className="d-flex align-items-center justify-content-center justify-content-md-start gap-2" style={{ color: 'var(--text-color)', fontWeight: 700, fontFamily: 'Outfit' }}>
              <FaShieldAlt className="text-primary" />
              <span>VeriFact</span>
            </div>
            <p className="small mt-1 mb-0">Combatting misinformation through Machine Learning.</p>
          </div>
          
          <div className="col-12 col-md-4 text-center">
            <p className="small mb-0">© {new Date().getFullYear()} VeriFact. All rights reserved.</p>
            <p className="small text-muted mb-0">Developed with ❤️ by Ashok Kumar</p>
          </div>

          <div className="col-12 col-md-4 text-center text-md-end">
            <div className="d-flex align-items-center justify-content-center justify-content-md-end gap-3">
              <a 
                href="https://github.com" 
                target="_blank" 
                rel="noopener noreferrer" 
                className="text-muted hover-primary transition-all fs-5"
                title="GitHub"
              >
                <FaGithub style={{ color: 'var(--text-color)' }} />
              </a>
              <a 
                href="https://linkedin.com" 
                target="_blank" 
                rel="noopener noreferrer" 
                className="text-muted hover-primary transition-all fs-5"
                title="LinkedIn"
              >
                <FaLinkedin style={{ color: 'var(--text-color)' }} />
              </a>
              <a 
                href="mailto:contact@verifact.com" 
                className="text-muted hover-primary transition-all fs-5"
                title="Contact Email"
              >
                <FaEnvelope style={{ color: 'var(--text-color)' }} />
              </a>
            </div>
          </div>
        </div>
      </div>
    </footer>
  );
};

export default Footer;
