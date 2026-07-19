import React from 'react';
import { FaCopy, FaVolumeUp, FaVolumeMute, FaRegClock, FaInfoCircle, FaCheckCircle, FaExclamationCircle } from 'react-icons/fa';
import { toast } from 'react-toastify';

const PredictionCard = ({ result }) => {
  const { prediction, confidence, probability_fake, probability_real, processing_time, model_name, id } = result;

  const isReal = prediction === "Real News";
  
  const handleCopy = () => {
    const shareText = `VeriFact AI News Verification:
Prediction: ${prediction}
Confidence: ${confidence}%
Model Used: ${model_name}
Analysis Time: ${processing_time}
Verify news online using VeriFact.`;

    navigator.clipboard.writeText(shareText);
    toast.success("Result copied to clipboard!");
  };

  const handleSpeak = () => {
    if ('speechSynthesis' in window) {
      window.speechSynthesis.cancel(); // Cancel any ongoing speech
      
      const speechText = `The news has been classified as ${prediction === "Real News" ? "Real News" : "Fake News"} with a confidence level of ${confidence} percent, processed in ${processing_time} by our ${model_name} model.`;
      const utterance = new SpeechSynthesisUtterance(speechText);
      utterance.rate = 1.0;
      utterance.pitch = 1.0;
      
      window.speechSynthesis.speak(utterance);
      toast.success("Speaking prediction result...");
    } else {
      toast.warn("Text-to-speech is not supported in this browser.");
    }
  };

  return (
    <div className={`card glass-panel border border-2 overflow-hidden fade-in shadow-lg`} style={{
      borderColor: isReal ? 'rgba(25, 135, 84, 0.25)' : 'rgba(220, 53, 69, 0.25)',
      background: 'var(--card-bg)'
    }}>
      {/* Top Banner Accent */}
      <div style={{
        height: '6px',
        background: isReal ? 'var(--success)' : 'var(--danger)'
      }}></div>

      <div className="card-body p-4 p-md-5">
        <div className="d-flex flex-column flex-md-row align-items-center justify-content-between gap-4 mb-4">
          <div className="d-flex align-items-center gap-3 text-center text-md-start">
            <div className={`p-3 rounded-circle d-flex align-items-center justify-content-center ${isReal ? 'bg-success bg-opacity-10 text-success' : 'bg-danger bg-opacity-10 text-danger'}`} style={{ width: '64px', height: '64px' }}>
              {isReal ? <FaCheckCircle className="fs-1" /> : <FaExclamationCircle className="fs-1" />}
            </div>
            <div>
              <span className="small text-muted font-weight-600 text-uppercase tracking-wider">Classification Output</span>
              <h2 className={`display-6 mb-0 fw-black ${isReal ? 'text-success' : 'text-danger'}`} style={{ fontFamily: 'Outfit', fontWeight: 800 }}>
                {prediction}
              </h2>
            </div>
          </div>

          <div className="d-flex gap-2">
            <button 
              onClick={handleSpeak}
              className="btn btn-light border rounded-pill d-flex align-items-center gap-2 px-3 py-2 text-dark"
              title="Listen to prediction"
            >
              <FaVolumeUp className="text-primary" />
              <span>Listen</span>
            </button>
            
            <button 
              onClick={handleCopy}
              className="btn btn-light border rounded-pill d-flex align-items-center gap-2 px-3 py-2 text-dark"
              title="Copy result text"
            >
              <FaCopy className="text-primary" />
              <span>Copy</span>
            </button>
          </div>
        </div>

        {/* Prediction Probabilities Meter */}
        <div className="mb-4">
          <div className="d-flex justify-content-between align-items-center mb-2">
            <span className="font-weight-600 text-capitalize" style={{ color: 'var(--text-color)' }}>Fake news probability meter</span>
            <span className="fw-bold fs-5" style={{ color: isReal ? 'var(--success)' : 'var(--danger)' }}>
              {confidence}% {isReal ? 'Real' : 'Fake'}
            </span>
          </div>

          <div className="progress shadow-sm rounded-pill" style={{ height: '18px', background: 'rgba(0,0,0,0.06)' }}>
            <div 
              className={`progress-bar rounded-pill transition-all ${isReal ? 'bg-success' : 'bg-danger'}`}
              role="progressbar" 
              style={{ width: `${confidence}%` }} 
              aria-valuenow={confidence} 
              aria-valuemin="0" 
              aria-valuemax="100"
            ></div>
          </div>

          <div className="d-flex justify-content-between mt-2 small text-muted font-weight-500">
            <span>0% (100% Real)</span>
            <span>50% (Uncertain)</span>
            <span>100% (100% Fake)</span>
          </div>
        </div>

        {/* Micro analysis metadata info */}
        <div className="row g-3 pt-3 border-top border-secondary border-opacity-10 text-start">
          <div className="col-12 col-md-4">
            <div className="d-flex align-items-center gap-2 text-muted">
              <FaRegClock className="text-primary" />
              <div>
                <small className="d-block text-uppercase font-weight-600 xsmall">Processing Time</small>
                <span className="font-weight-600 text-dark-theme-support" style={{ color: 'var(--text-color)' }}>{processing_time}</span>
              </div>
            </div>
          </div>
          
          <div className="col-12 col-md-4">
            <div className="d-flex align-items-center gap-2 text-muted">
              <FaInfoCircle className="text-primary" />
              <div>
                <small className="d-block text-uppercase font-weight-600 xsmall">Active Model</small>
                <span className="font-weight-600 text-dark-theme-support" style={{ color: 'var(--text-color)' }}>{model_name}</span>
              </div>
            </div>
          </div>

          <div className="col-12 col-md-4">
            <div className="d-flex align-items-center gap-2 text-muted">
              <div className="p-1 rounded bg-secondary bg-opacity-10 text-primary">
                <FaRegClock className="fs-6" />
              </div>
              <div>
                <small className="d-block text-uppercase font-weight-600 xsmall">Database ID</small>
                <span className="font-weight-600 text-dark-theme-support" style={{ color: 'var(--text-color)' }}>#{id || 'N/A'}</span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default PredictionCard;
