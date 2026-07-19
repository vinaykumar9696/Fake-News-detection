import React, { useState, useRef } from 'react';
import axios from 'axios';
import { toast } from 'react-toastify';
import Hero from '../components/Hero';
import NewsForm from '../components/NewsForm';
import Loader from '../components/Loader';
import Result from '../components/Result';

const Home = ({ backendUrl }) => {
  const [isLoading, setIsLoading] = useState(false);
  const [result, setResult] = useState(null);
  const formRef = useRef(null);

  const scrollToForm = () => {
    if (formRef.current) {
      formRef.current.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  };

  const handleVerify = async (inputData) => {
    setIsLoading(true);
    setResult(null);

    try {
      if (inputData.type === 'text') {
        const response = await axios.post(`${backendUrl}/predict`, {
          text: inputData.value
        });
        if (response.data && response.data.success) {
          setResult(response.data);
          toast.success("News verification completed successfully!");
        } else {
          toast.error(response.data?.error || "Verification failed. Check text and try again.");
        }
      } else {
        // File upload requires FormData
        const formData = new FormData();
        formData.append('file', inputData.value);

        const response = await axios.post(`${backendUrl}/predict-file`, formData, {
          headers: {
            'Content-Type': 'multipart/form-data'
          }
        });
        if (response.data && response.data.success) {
          setResult(response.data);
          toast.success("Document verification completed successfully!");
        } else {
          toast.error(response.data?.error || "Failed to process the uploaded file.");
        }
      }
    } catch (error) {
      console.error("Verification API error:", error);
      const errMsg = error.response?.data?.error || "Error connecting to the ML backend server. Ensure it is running.";
      toast.error(errMsg);
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="container py-4 fade-in">
      {/* Hero Landing Section */}
      <Hero scrollToForm={scrollToForm} />

      {/* Form Ref Anchor */}
      <div ref={formRef} className="pt-2">
        <NewsForm onSubmit={handleVerify} isLoading={isLoading} />
      </div>

      {/* Loading State Spinner */}
      {isLoading && (
        <div className="my-5 p-5 glass-panel rounded-4">
          <Loader />
        </div>
      )}

      {/* Results Analysis */}
      {result && !isLoading && (
        <Result result={result} backendUrl={backendUrl} />
      )}

      {/* Info Section: How it Works */}
      <div className="py-5 mt-4" id="how-it-works">
        <h3 className="text-center mb-5 fw-bold" style={{ color: 'var(--text-color)', fontFamily: 'Outfit' }}>
          Verification Pipeline Architecture
        </h3>
        
        <div className="row g-4 text-center">
          <div className="col-md-4">
            <div className="glass-panel p-4 h-100" style={{ background: 'var(--card-bg)' }}>
              <div className="bg-primary bg-opacity-10 text-primary rounded-circle d-flex align-items-center justify-content-center mx-auto mb-3" style={{ width: '56px', height: '56px' }}>
                <span className="fs-4 font-weight-700">1</span>
              </div>
              <h5 className="font-weight-600 mb-2" style={{ color: 'var(--text-color)' }}>NLP Cleaning</h5>
              <p className="small text-muted mb-0">
                Text content undergoes HTML stripping, regex URL cleaning, and NLTK stemming to extract normalized root-word tokens.
              </p>
            </div>
          </div>
          
          <div className="col-md-4">
            <div className="glass-panel p-4 h-100" style={{ background: 'var(--card-bg)' }}>
              <div className="bg-primary bg-opacity-10 text-primary rounded-circle d-flex align-items-center justify-content-center mx-auto mb-3" style={{ width: '56px', height: '56px' }}>
                <span className="fs-4 font-weight-700">2</span>
              </div>
              <h5 className="font-weight-600 mb-2" style={{ color: 'var(--text-color)' }}>TF-IDF Weighting</h5>
              <p className="small text-muted mb-0">
                A Term Frequency-Inverse Document Frequency matrix converts vocabulary words into weighted numeric feature vectors.
              </p>
            </div>
          </div>

          <div className="col-md-4">
            <div className="glass-panel p-4 h-100" style={{ background: 'var(--card-bg)' }}>
              <div className="bg-primary bg-opacity-10 text-primary rounded-circle d-flex align-items-center justify-content-center mx-auto mb-3" style={{ width: '56px', height: '56px' }}>
                <span className="fs-4 font-weight-700">3</span>
              </div>
              <h5 className="font-weight-600 mb-2" style={{ color: 'var(--text-color)' }}>ML Classification</h5>
              <p className="small text-muted mb-0">
                The active Passive Aggressive (or best performing) model generates prediction confidence labels, cross-checked with Google News feeds.
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Home;
