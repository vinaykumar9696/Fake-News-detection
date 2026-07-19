import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { FaHeart, FaThumbsUp, FaThumbsDown, FaCloud, FaHeartbeat, FaNewspaper, FaSearch, FaLightbulb, FaInfoCircle, FaSyncAlt } from 'react-icons/fa';
import { toast } from 'react-toastify';
import PredictionCard from './PredictionCard';

const Result = ({ result, backendUrl }) => {
  const [feedback, setFeedback] = useState(result.feedback || '');
  const [liveNews, setLiveNews] = useState([]);
  const [isVerifying, setIsVerifying] = useState(false);
  const [activeTab, setActiveTab] = useState('explanation');

  // Extract a short query from keywords to search Google News
  const searchKeywords = result.keywords && result.keywords.length > 0 
    ? result.keywords.slice(0, 3).join(' ') 
    : result.prediction;

  useEffect(() => {
    // Reset feedback for new result
    setFeedback('');
    // Automatically trigger Google News search when result changes
    fetchLiveNews();
  }, [result]);

  const fetchLiveNews = async () => {
    if (!searchKeywords) return;
    setIsVerifying(true);
    try {
      const response = await axios.get(`${backendUrl}/verify-news?query=${encodeURIComponent(searchKeywords)}`);
      if (response.data && response.data.success) {
        setLiveNews(response.data.articles || []);
      }
    } catch (error) {
      console.error("Error fetching live news verification:", error);
    } finally {
      setIsVerifying(false);
    }
  };

  const handleFeedback = async (type) => {
    if (!result.id) {
      toast.error("Feedback cannot be recorded: Prediction ID missing.");
      return;
    }
    
    try {
      const response = await axios.post(`${backendUrl}/feedback`, {
        id: result.id,
        feedback: type
      });
      if (response.data && response.data.success) {
        setFeedback(type);
        toast.success(`Feedback recorded: "${type}"`);
      }
    } catch (error) {
      console.error("Error saving feedback:", error);
      toast.error("Failed to submit feedback to server.");
    }
  };

  return (
    <div className="my-5 fade-in">
      <div className="row g-4">
        {/* Core Prediction Card */}
        <div className="col-lg-12">
          <PredictionCard result={result} />
        </div>

        {/* Feedback Section */}
        <div className="col-lg-12">
          <div className="glass-panel p-4 text-center d-flex flex-column flex-md-row align-items-center justify-content-between gap-3" style={{ background: 'var(--card-bg)' }}>
            <div className="text-md-start">
              <h5 className="mb-1 fw-bold" style={{ color: 'var(--text-color)', fontFamily: 'Outfit' }}>Was this prediction accurate?</h5>
              <p className="small text-muted mb-0">Your feedback helps improve our machine learning models over time.</p>
            </div>
            
            <div className="d-flex align-items-center gap-3">
              <button 
                onClick={() => handleFeedback('Like')}
                className={`btn rounded-pill px-4 py-2 font-weight-600 d-flex align-items-center gap-2 ${feedback === 'Like' ? 'btn-success' : 'btn-outline-success'}`}
                disabled={feedback !== ''}
              >
                <FaThumbsUp />
                <span>{feedback === 'Like' ? 'Liked' : 'Accurate'}</span>
              </button>
              
              <button 
                onClick={() => handleFeedback('Dislike')}
                className={`btn rounded-pill px-4 py-2 font-weight-600 d-flex align-items-center gap-2 ${feedback === 'Dislike' ? 'btn-danger' : 'btn-outline-danger'}`}
                disabled={feedback !== ''}
              >
                <FaThumbsDown />
                <span>{feedback === 'Dislike' ? 'Disliked' : 'Inaccurate'}</span>
              </button>
            </div>
          </div>
        </div>

        {/* Tabs section for advanced ML metrics */}
        <div className="col-lg-12">
          <div className="glass-panel p-4" style={{ background: 'var(--card-bg)' }}>
            <ul className="nav nav-pills nav-fill border-bottom pb-3 mb-4 gap-2">
              <li className="nav-item">
                <button 
                  onClick={() => setActiveTab('explanation')}
                  className={`nav-link px-3 py-2 rounded-pill font-weight-600 transition-all ${activeTab === 'explanation' ? 'active btn-primary' : 'text-muted'}`}
                  style={activeTab !== 'explanation' ? {color: 'var(--text-color)'} : {}}
                >
                  <FaLightbulb className="me-2" />
                  ML Explanation (LIME)
                </button>
              </li>
              <li className="nav-item">
                <button 
                  onClick={() => setActiveTab('sentiment')}
                  className={`nav-link px-3 py-2 rounded-pill font-weight-600 transition-all ${activeTab === 'sentiment' ? 'active btn-primary' : 'text-muted'}`}
                  style={activeTab !== 'sentiment' ? {color: 'var(--text-color)'} : {}}
                >
                  <FaHeartbeat className="me-2" />
                  Sentiment Analysis
                </button>
              </li>
              <li className="nav-item">
                <button 
                  onClick={() => setActiveTab('wordcloud')}
                  className={`nav-link px-3 py-2 rounded-pill font-weight-600 transition-all ${activeTab === 'wordcloud' ? 'active btn-primary' : 'text-muted'}`}
                  style={activeTab !== 'wordcloud' ? {color: 'var(--text-color)'} : {}}
                >
                  <FaCloud className="me-2" />
                  Word Frequency Tag Cloud
                </button>
              </li>
              <li className="nav-item">
                <button 
                  onClick={() => setActiveTab('livenews')}
                  className={`nav-link px-3 py-2 rounded-pill font-weight-600 transition-all ${activeTab === 'livenews' ? 'active btn-primary' : 'text-muted'}`}
                  style={activeTab !== 'livenews' ? {color: 'var(--text-color)'} : {}}
                >
                  <FaNewspaper className="me-2" />
                  Live News Verification
                </button>
              </li>
            </ul>

            {/* Tab content */}
            <div className="tab-content text-start">
              {/* Explanation Tab */}
              {activeTab === 'explanation' && (
                <div className="fade-in">
                  <h5 className="fw-bold mb-3" style={{ color: 'var(--text-color)' }}>
                    Why is this prediction {result.prediction}?
                  </h5>
                  <p className="small text-muted mb-4">
                    The table below shows the words in your text that had the highest influence on the classification decision. Positively-weighted terms push the prediction towards <strong>Real News</strong>, while negatively-weighted terms pull it towards <strong>Fake News</strong>.
                  </p>
                  
                  {result.explanation && result.explanation.length > 0 ? (
                    <div className="table-responsive rounded-4 border">
                      <table className="table table-hover mb-0 align-middle">
                        <thead className="table-light text-uppercase font-weight-700 small" style={{ background: 'var(--border-color)', color: 'var(--text-color)' }}>
                          <tr>
                            <th>Analyzed Word</th>
                            <th>Prediction Influence</th>
                            <th>Weight Score</th>
                            <th>Significance Meter</th>
                          </tr>
                        </thead>
                        <tbody>
                          {result.explanation.map((item, index) => {
                            const isFakeInfluence = item.weight < 0;
                            return (
                              <tr key={index}>
                                <td className="font-weight-600 text-monospace">{item.word}</td>
                                <td>
                                  <span className={`badge rounded-pill px-3 py-1 ${isFakeInfluence ? 'bg-danger bg-opacity-10 text-danger' : 'bg-success bg-opacity-10 text-success'}`}>
                                    {isFakeInfluence ? 'Associated with Fake' : 'Associated with Real'}
                                  </span>
                                </td>
                                <td className="font-weight-600">{item.weight}</td>
                                <td>
                                  <div className="progress" style={{ height: '8px', width: '120px' }}>
                                    <div 
                                      className={`progress-bar ${isFakeInfluence ? 'bg-danger' : 'bg-success'}`}
                                      role="progressbar" 
                                      style={{ width: `${Math.min(item.impact_score * 10, 100)}%` }}
                                      aria-valuenow={item.impact_score}
                                      aria-valuemin="0"
                                      aria-valuemax="100"
                                    ></div>
                                  </div>
                                </td>
                              </tr>
                            );
                          })}
                        </tbody>
                      </table>
                    </div>
                  ) : (
                    <div className="p-4 text-center border rounded-4 text-muted bg-opacity-5">
                      <FaInfoCircle className="fs-3 mb-2 text-primary" />
                      <p className="mb-0">Explainability coefficients are not supported for Tree/Forest models, or no vocabulary words were detected in the input.</p>
                    </div>
                  )}
                </div>
              )}

              {/* Sentiment Tab */}
              {activeTab === 'sentiment' && result.sentiment && (
                <div className="fade-in">
                  <div className="row g-4">
                    <div className="col-md-6">
                      <div className="card h-100 p-4 border rounded-4 bg-light bg-opacity-10">
                        <h6 className="fw-bold text-muted mb-3 text-uppercase">Sentiment Polarities</h6>
                        <h3 className="display-5 font-weight-800 text-primary" style={{ fontFamily: 'Outfit' }}>{result.sentiment.label}</h3>
                        <p className="text-muted small">
                          Polarity score: <strong>{result.sentiment.polarity}</strong>. A score above 0.1 indicates positive messaging, below -0.1 is negative, and in-between is objective/neutral news style.
                        </p>
                      </div>
                    </div>
                    
                    <div className="col-md-6">
                      <div className="card h-100 p-4 border rounded-4 bg-light bg-opacity-10">
                        <h6 className="fw-bold text-muted mb-3 text-uppercase">Subjectivity Level</h6>
                        <h3 className="display-5 font-weight-800 text-info" style={{ fontFamily: 'Outfit' }}>
                          {result.sentiment.subjectivity > 0.5 ? 'Opinionated' : 'Objective'}
                        </h3>
                        <p className="text-muted small">
                          Subjectivity score: <strong>{result.sentiment.subjectivity}</strong> (0.0 to 1.0). Lower values indicate factual, objective reports, while higher values imply opinionated or editorial pieces.
                        </p>
                      </div>
                    </div>

                    <div className="col-md-12">
                      <div className="card p-3 border rounded-4">
                        <div className="d-flex align-items-center gap-2">
                          <FaLightbulb className="text-warning fs-5" />
                          <p className="small mb-0" style={{ color: 'var(--text-color)' }}>
                            <strong>Analysis Hint:</strong> Fake news articles often use highly polarized language and subjective phrasing to trigger emotional reactions, whereas objective journalism focuses on factual reporting.
                          </p>
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
              )}

              {/* Wordcloud Tab */}
              {activeTab === 'wordcloud' && (
                <div className="fade-in">
                  <h5 className="fw-bold mb-3" style={{ color: 'var(--text-color)' }}>Vocabulary Frequencies</h5>
                  <p className="small text-muted mb-4">
                    Visual word tags representing the terms that occur most frequently in the parsed article (excluding standard English stop words).
                  </p>
                  
                  {result.word_frequencies && result.word_frequencies.length > 0 ? (
                    <div className="d-flex flex-wrap align-items-center justify-content-center gap-3 p-4 rounded-4 border" style={{ background: 'rgba(var(--primary-rgb), 0.01)', minHeight: '150px' }}>
                      {result.word_frequencies.map((item, index) => {
                        // Calculate a dynamic font size based on word count value
                        const fontSize = Math.min(Math.max(12 + item.value * 6, 12), 36);
                        const opacity = Math.min(Math.max(0.4 + item.value * 0.15, 0.4), 1);
                        
                        return (
                          <span 
                            key={index} 
                            className="badge bg-primary bg-opacity-10 text-primary font-weight-600 transition-all cursor-pointer hover-bg-opacity"
                            style={{ 
                              fontSize: `${fontSize}px`, 
                              opacity: opacity,
                              border: '1px solid rgba(var(--primary-rgb), 0.15)',
                              padding: '6px 12px',
                              borderRadius: '30px'
                            }}
                            title={`Appears ${item.value} times`}
                          >
                            {item.text}
                            <span className="ms-1 small text-muted font-weight-300">({item.value})</span>
                          </span>
                        );
                      })}
                    </div>
                  ) : (
                    <div className="p-4 text-center border rounded-4 text-muted bg-opacity-5">
                      <p className="mb-0">No frequency data available for short input texts.</p>
                    </div>
                  )}
                </div>
              )}

              {/* Live News Verification Tab */}
              {activeTab === 'livenews' && (
                <div className="fade-in">
                  <div className="d-flex justify-content-between align-items-center mb-3">
                    <div>
                      <h5 className="fw-bold mb-1" style={{ color: 'var(--text-color)' }}>
                        Live Google News Verification
                      </h5>
                      <p className="small text-muted mb-0">
                        We searched Google News for articles containing: <strong>"{searchKeywords}"</strong>. Review the links below to cross-reference this claim.
                      </p>
                    </div>
                    
                    <button 
                      onClick={fetchLiveNews}
                      className={`btn btn-sm btn-outline-primary rounded-circle p-2 ${isVerifying ? 'disabled' : ''}`}
                      title="Refresh Search"
                    >
                      <FaSyncAlt className={isVerifying ? 'spin-animation' : ''} />
                    </button>
                  </div>

                  {isVerifying ? (
                    <div className="text-center py-4 text-muted small">
                      <div className="spinner-border spinner-border-sm text-primary me-2" role="status"></div>
                      Searching Google News RSS feeds...
                    </div>
                  ) : liveNews && liveNews.length > 0 ? (
                    <div className="list-group rounded-4 border overflow-hidden shadow-sm">
                      {liveNews.map((article, idx) => (
                        <a 
                          key={idx}
                          href={article.link}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="list-group-item list-group-item-action p-3 border-secondary border-opacity-10 d-flex flex-column gap-1 transition-all"
                          style={{
                            background: 'var(--card-bg)',
                            color: 'var(--text-color)'
                          }}
                        >
                          <div className="d-flex justify-content-between align-items-center gap-2">
                            <span className="badge bg-primary bg-opacity-10 text-primary rounded px-2 py-1 xsmall">{article.source}</span>
                            <small className="text-muted">{article.pub_date}</small>
                          </div>
                          <h6 className="font-weight-600 mb-0 mt-1" style={{ color: 'var(--text-color)' }}>{article.title}</h6>
                        </a>
                      ))}
                    </div>
                  ) : (
                    <div className="p-4 text-center border rounded-4 text-muted bg-opacity-5">
                      <FaSearch className="fs-3 mb-2 text-primary" />
                      <p className="mb-0">No matching news reports were found on Google News. This might indicate an unverified claim, local event, or highly localized rumor.</p>
                    </div>
                  )}
                </div>
              )}
            </div>
          </div>
        </div>
      </div>

      <style>{`
        .spin-animation {
          animation: spin 1s linear infinite;
        }
        @keyframes spin {
          0% { transform: rotate(0deg); }
          100% { transform: rotate(360deg); }
        }
        .tracking-wider {
          letter-spacing: 1px;
        }
        .xsmall {
          font-size: 0.72rem;
        }
        .hover-bg-opacity:hover {
          background-color: rgba(var(--primary-rgb), 0.2) !important;
          transform: scale(1.05);
        }
        .font-weight-600 {
          font-weight: 600;
        }
        .font-weight-700 {
          font-weight: 700;
        }
      `}</style>
    </div>
  );
};

export default Result;
