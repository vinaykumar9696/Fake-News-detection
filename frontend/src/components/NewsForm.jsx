import React, { useState, useRef } from 'react';
import { FaPaperPlane, FaEraser, FaMicrophone, FaMicrophoneSlash, FaFileAlt, FaCloudUploadAlt, FaLink, FaLanguage } from 'react-icons/fa';
import { toast } from 'react-toastify';

const NewsForm = ({ onSubmit, isLoading }) => {
  const [text, setText] = useState('');
  const [activeTab, setActiveTab] = useState('text'); // 'text' or 'file'
  const [file, setFile] = useState(null);
  const [isListening, setIsListening] = useState(false);
  const fileInputRef = useRef(null);
  
  // Speech Recognition Setup
  const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;
  const recognition = SpeechRecognition ? new SpeechRecognition() : null;

  if (recognition) {
    recognition.continuous = true;
    recognition.interimResults = false;
    recognition.lang = 'en-US';

    recognition.onresult = (event) => {
      const transcript = event.results[event.results.length - 1][0].transcript;
      setText((prevText) => prevText + (prevText ? ' ' : '') + transcript);
    };

    recognition.onerror = (event) => {
      console.error("Speech recognition error:", event.error);
      toast.error(`Voice input error: ${event.error}`);
      setIsListening(false);
    };

    recognition.onend = () => {
      setIsListening(false);
    };
  }

  const toggleListening = () => {
    if (!recognition) {
      toast.warn("Voice input is not supported in this browser. Please try Chrome, Edge, or Safari.");
      return;
    }

    if (isListening) {
      recognition.stop();
      setIsListening(false);
      toast.info("Voice dictation stopped.");
    } else {
      recognition.start();
      setIsListening(true);
      toast.success("Listening... Speak now!");
    }
  };

  const handleFileChange = (e) => {
    const selectedFile = e.target.files[0];
    if (selectedFile) {
      const validExtensions = ['.txt', '.pdf', '.docx'];
      const extension = selectedFile.name.substring(selectedFile.name.lastIndexOf('.')).toLowerCase();
      
      if (!validExtensions.includes(extension)) {
        toast.error("Unsupported file format. Please upload .txt, .pdf, or .docx.");
        setFile(null);
        return;
      }
      setFile(selectedFile);
      toast.success(`File "${selectedFile.name}" selected!`);
    }
  };

  const handleDragOver = (e) => {
    e.preventDefault();
  };

  const handleDrop = (e) => {
    e.preventDefault();
    const droppedFile = e.dataTransfer.files[0];
    if (droppedFile) {
      const validExtensions = ['.txt', '.pdf', '.docx'];
      const extension = droppedFile.name.substring(droppedFile.name.lastIndexOf('.')).toLowerCase();
      
      if (!validExtensions.includes(extension)) {
        toast.error("Unsupported file format. Please upload .txt, .pdf, or .docx.");
        return;
      }
      setFile(droppedFile);
      toast.success(`File "${droppedFile.name}" dropped!`);
    }
  };

  const handleClear = () => {
    setText('');
    setFile(null);
    if (fileInputRef.current) {
      fileInputRef.current.value = '';
    }
    if (isListening && recognition) {
      recognition.stop();
      setIsListening(false);
    }
    toast.info("Cleared inputs.");
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    if (activeTab === 'text') {
      if (!text.trim()) {
        toast.error("Please enter some news text or a news URL to verify.");
        return;
      }
      onSubmit({ type: 'text', value: text });
    } else {
      if (!file) {
        toast.error("Please upload a document (.txt, .pdf, or .docx) to verify.");
        return;
      }
      onSubmit({ type: 'file', value: file });
    }
  };

  return (
    <div className="card glass-panel p-4 p-md-5 my-4" id="news-form-container" style={{ border: '1px solid var(--card-border)' }}>
      <h3 className="text-center mb-4 font-weight-bold" style={{ color: 'var(--text-color)', fontFamily: 'Outfit' }}>
        Start News Verification
      </h3>

      {/* Tabs */}
      <div className="d-flex justify-content-center gap-3 mb-4">
        <button
          onClick={() => setActiveTab('text')}
          className={`btn px-4 py-2 rounded-pill font-weight-600 transition-all ${activeTab === 'text' ? 'btn-primary btn-gradient' : 'btn-light border text-dark'}`}
        >
          <FaLink className="me-2" />
          Text / URL
        </button>
        <button
          onClick={() => setActiveTab('file')}
          className={`btn px-4 py-2 rounded-pill font-weight-600 transition-all ${activeTab === 'file' ? 'btn-primary btn-gradient' : 'btn-light border text-dark'}`}
        >
          <FaFileAlt className="me-2" />
          Document File
        </button>
      </div>

      <form onSubmit={handleSubmit}>
        {activeTab === 'text' ? (
          <div className="position-relative mb-4">
            <textarea
              value={text}
              onChange={(e) => setText(e.target.value)}
              placeholder="Paste the news article text here, or enter a news website URL (e.g. https://bbc.com/news/...)"
              className="form-control rounded-4 p-3 pr-5 shadow-sm"
              rows={8}
              style={{
                background: 'rgba(var(--primary-rgb), 0.02)',
                borderColor: 'var(--border-color)',
                color: 'var(--text-color)',
                resize: 'vertical',
                fontSize: '1rem',
                lineHeight: 1.5
              }}
              disabled={isLoading}
            />

            {/* Voice Input Trigger */}
            <button
              type="button"
              onClick={toggleListening}
              className={`position-absolute btn border-0 p-2 rounded-circle d-flex align-items-center justify-content-center transition-all ${isListening ? 'btn-danger pulse-glow' : 'btn-outline-primary'}`}
              style={{
                bottom: '15px',
                right: '15px',
                width: '42px',
                height: '42px',
                zIndex: 5
              }}
              title={isListening ? "Stop listening" : "Start Voice Input"}
              disabled={isLoading}
            >
              {isListening ? <FaMicrophoneSlash className="fs-5 text-white" /> : <FaMicrophone className="fs-5" />}
            </button>
          </div>
        ) : (
          <div 
            onDragOver={handleDragOver}
            onDrop={handleDrop}
            onClick={() => fileInputRef.current.click()}
            className="border-dashed border-2 rounded-4 p-5 text-center mb-4 cursor-pointer hover-bg-opacity transition-all"
            style={{
              borderColor: 'var(--primary)',
              borderStyle: 'dashed',
              background: 'rgba(var(--primary-rgb), 0.02)',
              cursor: 'pointer',
            }}
          >
            <input 
              type="file" 
              ref={fileInputRef} 
              onChange={handleFileChange}
              accept=".txt,.pdf,.docx" 
              className="d-none"
              disabled={isLoading}
            />
            <FaCloudUploadAlt className="display-4 text-primary mb-3 float-animation" />
            <h5 className="font-weight-600 mb-1" style={{ color: 'var(--text-color)' }}>
              {file ? file.name : "Drag & Drop news document here"}
            </h5>
            <p className="small text-muted mb-0">
              Supports TXT, PDF, and DOCX files (Max size 16MB)
            </p>
          </div>
        )}

        <div className="d-flex justify-content-between align-items-center gap-3">
          <div className="d-flex align-items-center gap-2 text-muted small">
            <FaLanguage className="fs-5 text-primary" />
            <span>Supported: English, Hindi, Urdu</span>
          </div>
          
          <div className="d-flex gap-3">
            <button
              type="button"
              onClick={handleClear}
              className="btn btn-outline-secondary px-4 py-2 rounded-pill font-weight-600 d-flex align-items-center gap-2"
              disabled={isLoading}
              style={{ borderColor: 'var(--border-color)', color: 'var(--text-color)' }}
            >
              <FaEraser />
              <span>Clear</span>
            </button>
            <button
              type="submit"
              className="btn btn-primary btn-gradient px-4 py-2 rounded-pill font-weight-600 d-flex align-items-center gap-2"
              disabled={isLoading}
            >
              <FaPaperPlane />
              <span>{isLoading ? "Verifying..." : "Verify"}</span>
            </button>
          </div>
        </div>
      </form>
    </div>
  );
};

export default NewsForm;
