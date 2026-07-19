import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { FaTrash, FaDownload, FaFilePdf, FaSearch, FaInfoCircle, FaChartLine, FaHistory, FaCheckCircle, FaExclamationCircle } from 'react-icons/fa';
import { toast } from 'react-toastify';
import AccuracyChart from '../components/AccuracyChart';

const Dashboard = ({ backendUrl }) => {
  const [history, setHistory] = useState([]);
  const [modelInfo, setModelInfo] = useState(null);
  const [searchQuery, setSearchQuery] = useState('');
  const [isLoadingHistory, setIsLoadingHistory] = useState(false);
  const [isLoadingModel, setIsLoadingModel] = useState(false);

  useEffect(() => {
    fetchHistory();
    fetchModelInfo();
  }, []);

  const fetchHistory = async (search = '') => {
    setIsLoadingHistory(true);
    try {
      const response = await axios.get(`${backendUrl}/history?search=${encodeURIComponent(search)}`);
      setHistory(response.data || []);
    } catch (error) {
      console.error("Error fetching history:", error);
      toast.error("Failed to load news history log.");
    } finally {
      setIsLoadingHistory(false);
    }
  };

  const fetchModelInfo = async () => {
    setIsLoadingModel(true);
    try {
      const response = await axios.get(`${backendUrl}/model-info`);
      setModelInfo(response.data);
    } catch (error) {
      console.error("Error fetching model info:", error);
    } finally {
      setIsLoadingModel(false);
    }
  };

  const handleSearchSubmit = (e) => {
    e.preventDefault();
    fetchHistory(searchQuery);
  };

  const handleDeleteItem = async (id) => {
    if (!window.confirm("Are you sure you want to delete this prediction log?")) return;
    
    try {
      const response = await axios.delete(`${backendUrl}/history/${id}`);
      if (response.data && response.data.success) {
        toast.success("Prediction record deleted.");
        fetchHistory(searchQuery);
      }
    } catch (error) {
      console.error("Error deleting item:", error);
      toast.error("Failed to delete record.");
    }
  };

  const handleClearHistory = async () => {
    if (!window.confirm("WARNING: This will permanently delete ALL prediction history. Are you sure?")) return;
    
    try {
      const response = await axios.delete(`${backendUrl}/history/clear`);
      if (response.data && response.data.success) {
        toast.success("All history cleared successfully.");
        setHistory([]);
      }
    } catch (error) {
      console.error("Error clearing history:", error);
      toast.error("Failed to clear history database.");
    }
  };

  // Export history to CSV
  const handleExportCSV = () => {
    if (history.length === 0) {
      toast.warn("No history records to export.");
      return;
    }

    const headers = ["ID", "Scanned Text Snippet", "Prediction Output", "Confidence Level (%)", "Date/Time", "User Feedback"];
    const rows = history.map(item => [
      item.id,
      `"${item.news_text.replace(/"/g, '""').substring(0, 150)}..."`,
      item.prediction,
      item.confidence,
      item.date,
      item.feedback || 'None'
    ]);

    const csvContent = "data:text/csv;charset=utf-8," 
      + [headers.join(','), ...rows.map(e => e.join(','))].join('\n');
    
    const encodedUri = encodeURI(csvContent);
    const link = document.createElement("a");
    link.setAttribute("href", encodedUri);
    link.setAttribute("download", `VeriFact_Detection_History_${new Date().toISOString().slice(0,10)}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    toast.success("CSV export downloaded successfully!");
  };

  // Export History PDF: print-oriented layout triggers standard browser pdf printer
  const handleExportPDF = () => {
    window.print();
  };

  // Metrics for highlighted summary cards
  const activeModel = modelInfo?.best_model || "Passive Aggressive";
  const totalScans = history.length;
  const activeModelMetrics = modelInfo?.performance?.[activeModel] || { accuracy: 92.5, f1_score: 92.5 };

  return (
    <div className="container py-4 fade-in">
      <div className="d-flex flex-column flex-md-row justify-content-between align-items-md-center gap-3 mb-4">
        <div>
          <h2 className="fw-black mb-1" style={{ color: 'var(--text-color)', fontFamily: 'Outfit', fontSize: '2.2rem' }}>
            System Analytics & History
          </h2>
          <p className="text-muted small mb-0">Monitor classifier benchmarks and evaluate previous predictions logs.</p>
        </div>

        <div className="d-flex gap-2">
          <button onClick={handleExportCSV} className="btn btn-light border rounded-pill d-flex align-items-center gap-2 px-3 py-2 text-dark font-weight-600">
            <FaDownload className="text-primary" />
            <span>Export CSV</span>
          </button>
          <button onClick={handleExportPDF} className="btn btn-light border rounded-pill d-flex align-items-center gap-2 px-3 py-2 text-dark font-weight-600">
            <FaFilePdf className="text-danger" />
            <span>Export PDF</span>
          </button>
        </div>
      </div>

      {/* Overview Cards Row */}
      <div className="row g-3 mb-4">
        <div className="col-12 col-md-4">
          <div className="card glass-panel p-4 h-100 d-flex flex-row align-items-center justify-content-between" style={{ background: 'var(--card-bg)' }}>
            <div>
              <small className="text-muted text-uppercase font-weight-600">Active Classifier</small>
              <h3 className="mb-0 mt-1 fw-bold text-primary" style={{ fontFamily: 'Outfit' }}>{activeModel}</h3>
            </div>
            <div className="p-3 bg-primary bg-opacity-10 text-primary rounded-circle">
              <FaChartLine className="fs-3" />
            </div>
          </div>
        </div>

        <div className="col-12 col-md-4">
          <div className="card glass-panel p-4 h-100 d-flex flex-row align-items-center justify-content-between" style={{ background: 'var(--card-bg)' }}>
            <div>
              <small className="text-muted text-uppercase font-weight-600">Model F1-Score</small>
              <h3 className="mb-0 mt-1 fw-bold text-success" style={{ fontFamily: 'Outfit' }}>{activeModelMetrics.f1_score}%</h3>
            </div>
            <div className="p-3 bg-success bg-opacity-10 text-success rounded-circle">
              <FaCheckCircle className="fs-3" />
            </div>
          </div>
        </div>

        <div className="col-12 col-md-4">
          <div className="card glass-panel p-4 h-100 d-flex flex-row align-items-center justify-content-between" style={{ background: 'var(--card-bg)' }}>
            <div>
              <small className="text-muted text-uppercase font-weight-600">Database Scans</small>
              <h3 className="mb-0 mt-1 fw-bold text-info" style={{ fontFamily: 'Outfit' }}>{totalScans} items</h3>
            </div>
            <div className="p-3 bg-info bg-opacity-10 text-info rounded-circle">
              <FaHistory className="fs-3" />
            </div>
          </div>
        </div>
      </div>

      {/* Visual Analytics Charts Section */}
      <div className="mb-5">
        <AccuracyChart modelData={modelInfo} historyData={history} />
      </div>

      {/* History Database List Logs */}
      <div className="card glass-panel p-4 my-4" style={{ background: 'var(--card-bg)' }}>
        <div className="d-flex flex-column flex-md-row justify-content-between align-items-md-center gap-3 mb-4">
          <h4 className="fw-bold mb-0" style={{ color: 'var(--text-color)', fontFamily: 'Outfit' }}>
            Prediction Logs Logbook
          </h4>

          <div className="d-flex flex-column flex-md-row align-items-md-center gap-2">
            {/* Search Bar */}
            <form onSubmit={handleSearchSubmit} className="d-flex align-items-center position-relative">
              <input 
                type="text" 
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search history text..."
                className="form-control rounded-pill px-3 py-2 pr-5"
                style={{
                  background: 'rgba(var(--primary-rgb), 0.02)',
                  borderColor: 'var(--border-color)',
                  color: 'var(--text-color)',
                  width: '240px',
                  fontSize: '0.9rem'
                }}
              />
              <button 
                type="submit" 
                className="position-absolute btn border-0 p-2 rounded-circle d-flex align-items-center justify-content-center text-primary"
                style={{ right: '5px', top: '50%', transform: 'translateY(-50%)', background: 'transparent' }}
              >
                <FaSearch />
              </button>
            </form>

            <button 
              onClick={handleClearHistory} 
              className="btn btn-outline-danger btn-sm rounded-pill px-3 py-2 font-weight-600"
              disabled={history.length === 0}
            >
              Clear Logbook
            </button>
          </div>
        </div>

        {/* History Table */}
        {isLoadingHistory ? (
          <div className="text-center py-5 text-muted">
            <div className="spinner-border text-primary spinner-border-sm me-2" role="status"></div>
            Loading database prediction records...
          </div>
        ) : history.length > 0 ? (
          <div className="table-responsive rounded-4 border">
            <table className="table table-hover align-middle mb-0 text-start">
              <thead className="table-light text-uppercase font-weight-700 small" style={{ background: 'var(--border-color)', color: 'var(--text-color)' }}>
                <tr>
                  <th style={{ width: '60px' }}>ID</th>
                  <th>Article Contents</th>
                  <th style={{ width: '130px' }}>Output</th>
                  <th style={{ width: '110px' }}>Confidence</th>
                  <th style={{ width: '160px' }}>Analysis Date</th>
                  <th style={{ width: '120px' }}>Feedback</th>
                  <th style={{ width: '60px' }} className="text-center">Action</th>
                </tr>
              </thead>
              <tbody>
                {history.map((item) => {
                  const isReal = item.prediction === "Real News";
                  return (
                    <tr key={item.id}>
                      <td className="font-weight-600 text-monospace text-muted">#{item.id}</td>
                      <td>
                        <div 
                          className="text-truncate font-weight-500" 
                          style={{ maxWidth: '350px', color: 'var(--text-color)' }}
                          title={item.news_text}
                        >
                          {item.news_text}
                        </div>
                      </td>
                      <td>
                        <span className={`badge rounded-pill px-3 py-1 font-weight-600 d-inline-flex align-items-center gap-1 ${isReal ? 'bg-success bg-opacity-10 text-success' : 'bg-danger bg-opacity-10 text-danger'}`}>
                          {isReal ? <FaCheckCircle /> : <FaExclamationCircle />}
                          {item.prediction}
                        </span>
                      </td>
                      <td className="font-weight-600" style={{ color: 'var(--text-color)' }}>{item.confidence}%</td>
                      <td className="text-muted small">{item.date}</td>
                      <td>
                        {item.feedback ? (
                          <span className={`badge px-2 py-1 ${item.feedback === 'Like' ? 'bg-success bg-opacity-10 text-success' : 'bg-danger bg-opacity-10 text-danger'}`}>
                            {item.feedback === 'Like' ? 'Accurate' : 'Inaccurate'}
                          </span>
                        ) : (
                          <span className="text-muted small italic">None</span>
                        )}
                      </td>
                      <td className="text-center">
                        <button 
                          onClick={() => handleDeleteItem(item.id)} 
                          className="btn btn-outline-danger btn-sm rounded-circle p-2 border-0"
                          title="Delete prediction"
                        >
                          <FaTrash />
                        </button>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        ) : (
          <div className="p-5 text-center text-muted border rounded-4 bg-opacity-5">
            <FaInfoCircle className="fs-3 mb-2 text-primary animate-pulse" />
            <h6 className="font-weight-600">No predictions found in logbook</h6>
            <p className="small mb-0">Use the home tab to analyze some news text first.</p>
          </div>
        )}
      </div>

      {/* Hide this print-only block during normal display, show during browser printing */}
      <style dangerouslySetInnerHTML={{__html: `
        @media print {
          body {
            background: white !important;
            color: black !important;
          }
          nav, footer, button, form, .d-flex.gap-2, .glass-panel.h-100.p-4 {
            display: none !important;
          }
          .glass-panel {
            box-shadow: none !important;
            border: none !important;
            backdrop-filter: none !important;
            background: transparent !important;
          }
          .table-responsive {
            overflow: visible !important;
          }
          .table {
            width: 100% !important;
            border-collapse: collapse !important;
          }
          .table th, .table td {
            border: 1px solid #ccc !important;
            padding: 8px !important;
          }
        }
      `}} />
    </div>
  );
};

export default Dashboard;
