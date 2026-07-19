import React from 'react';
import { FaShieldAlt, FaArrowDown, FaCheckCircle, FaExclamationTriangle } from 'react-icons/fa';

const Hero = ({ scrollToForm }) => {
  return (
    <div className="position-relative overflow-hidden py-5 my-3">
      {/* Background decoration elements */}
      <div 
        className="position-absolute rounded-circle" 
        style={{
          top: '-10%',
          right: '-5%',
          width: '300px',
          height: '300px',
          background: 'radial-gradient(circle, rgba(13, 110, 253, 0.15) 0%, rgba(255,255,255,0) 70%)',
          zIndex: -1,
          filter: 'blur(40px)'
        }}
      />
      <div 
        className="position-absolute rounded-circle" 
        style={{
          bottom: '-10%',
          left: '-5%',
          width: '350px',
          height: '350px',
          background: 'radial-gradient(circle, rgba(0, 210, 255, 0.1) 0%, rgba(255,255,255,0) 70%)',
          zIndex: -1,
          filter: 'blur(50px)'
        }}
      />

      <div className="container">
        <div className="row align-items-center g-5 py-3">
          <div className="col-lg-7 text-center text-lg-start">
            <div className="d-inline-flex align-items-center gap-2 px-3 py-1 rounded-pill mb-4" style={{
              background: 'rgba(var(--primary-rgb), 0.08)',
              border: '1px solid rgba(var(--primary-rgb), 0.15)',
              color: 'var(--primary)',
              fontWeight: 600,
              fontSize: '0.85rem',
              letterSpacing: '0.5px'
            }}>
              <span className="d-inline-block rounded-circle bg-primary" style={{ width: '6px', height: '6px' }}></span>
              AI-POWERED NEWS INTEGRITY VERIFICATION
            </div>
            
            <h1 className="display-4 fw-extrabold mb-3 text-capitalize" style={{ fontFamily: 'Outfit', lineHeight: 1.15 }}>
              Verify the Truth with <span className="gradient-text">Machine Learning</span>
            </h1>
            
            <p className="lead mb-4" style={{ color: 'var(--text-muted)', fontSize: '1.15rem', lineHeight: 1.6 }}>
              Instantly scan news articles, text documents, or live URLs. Our multi-classifier model compares predictions across 5 advanced models to deliver immediate, explainable news verification.
            </p>
            
            <div className="d-flex flex-wrap justify-content-center justify-content-lg-start gap-3 mb-5">
              <button 
                onClick={scrollToForm} 
                className="btn btn-primary btn-lg btn-gradient px-4 py-3 rounded-pill d-flex align-items-center gap-2"
              >
                <span>Verify News Now</span>
                <FaArrowDown className="fs-6" />
              </button>
              
              <a 
                href="#how-it-works" 
                className="btn btn-outline-secondary btn-lg px-4 py-3 rounded-pill"
                style={{ 
                  borderColor: 'var(--border-color)', 
                  color: 'var(--text-color)',
                  background: 'rgba(255, 255, 255, 0.05)',
                  backdropFilter: 'blur(5px)'
                }}
              >
                Learn More
              </a>
            </div>

            {/* Micro Trust Stats */}
            <div className="d-flex flex-wrap justify-content-center justify-content-lg-start gap-4">
              <div className="d-flex align-items-center gap-2">
                <FaCheckCircle className="text-success fs-5" />
                <span className="small font-weight-500" style={{ color: 'var(--text-color)' }}>93.8% PAC Accuracy</span>
              </div>
              <div className="d-flex align-items-center gap-2">
                <FaCheckCircle className="text-success fs-5" />
                <span className="small font-weight-500" style={{ color: 'var(--text-color)' }}>SQLite History Log</span>
              </div>
              <div className="d-flex align-items-center gap-2">
                <FaCheckCircle className="text-success fs-5" />
                <span className="small font-weight-500" style={{ color: 'var(--text-color)' }}>Explainable NLP Metrics</span>
              </div>
            </div>
          </div>
          
          <div className="col-lg-5 d-none d-lg-block text-center position-relative">
            {/* Visual Glass Box Card floating */}
            <div className="glass-panel p-4 float-animation mx-auto text-start pulse-glow" style={{ maxWidth: '380px', border: '1px solid rgba(var(--primary-rgb), 0.15)' }}>
              <div className="d-flex justify-content-between align-items-center mb-3">
                <span className="badge bg-danger bg-opacity-10 text-danger rounded-pill px-3 py-1 border border-danger border-opacity-25">Misinformation Alert</span>
                <small style={{ color: 'var(--text-muted)' }}>Analyzed: 0.08s ago</small>
              </div>
              
              <h5 className="mb-2" style={{ color: 'var(--text-color)' }}>Alien Hollow Moon Rumor</h5>
              <p className="small mb-3" style={{ color: 'var(--text-muted)', display: '-webkit-box', WebKitLineClamp: 3, WebKitBoxParagraphLimit: 3, WebKitBoxOrient: 'vertical', overflow: 'hidden' }}>
                "Secret documents leaked online prove that the moon is actually an artificial hollow structure built by aliens to monitor humanity..."
              </p>
              
              <div className="pt-3 border-top border-secondary border-opacity-10">
                <div className="d-flex justify-content-between align-items-center">
                  <div className="d-flex align-items-center gap-2 text-danger">
                    <FaExclamationTriangle />
                    <span className="small fw-bold">98.7% Fake</span>
                  </div>
                  <span className="small text-muted font-weight-500">Confidence Score</span>
                </div>
                <div className="progress mt-2" style={{ height: '6px', background: 'rgba(0,0,0,0.05)' }}>
                  <div className="progress-bar bg-danger" role="progressbar" style={{ width: '98%' }} aria-valuenow="98" aria-valuemin="0" aria-valuemax="100"></div>
                </div>
              </div>
            </div>
            
            {/* Secondary Floating Card */}
            <div className="glass-panel p-3 text-start position-absolute" style={{
              top: '60%',
              left: '-20px',
              maxWidth: '220px',
              transform: 'rotate(-5deg)',
              background: 'var(--card-bg)',
              zIndex: 2
            }}>
              <div className="d-flex align-items-center gap-2">
                <div className="bg-success bg-opacity-10 text-success p-2 rounded-circle">
                  <FaShieldAlt className="fs-5" />
                </div>
                <div>
                  <h6 className="mb-0 text-success fw-bold">Verified Real</h6>
                  <small className="text-muted">Science Breaking News</small>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Hero;
