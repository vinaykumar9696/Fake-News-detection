import React from 'react';
import { Chart as ChartJS, CategoryScale, LinearScale, BarElement, Title, Tooltip, Legend, ArcElement } from 'chart.js';
import { Bar, Doughnut } from 'react-chartjs-2';

// Register ChartJS modules
ChartJS.register(
  CategoryScale,
  LinearScale,
  BarElement,
  Title,
  Tooltip,
  Legend,
  ArcElement
);

const AccuracyChart = ({ modelData, historyData }) => {
  // 1. Bar Chart: Model Comparison
  const modelNames = modelData && modelData.performance 
    ? Object.keys(modelData.performance) 
    : ["Passive Aggressive", "Logistic Regression", "Random Forest", "Decision Tree", "Naive Bayes"];

  const performance = modelData && modelData.performance 
    ? modelData.performance 
    : {
        "Passive Aggressive": { accuracy: 92.5, precision: 91.2, recall: 93.8, f1_score: 92.5 },
        "Logistic Regression": { accuracy: 91.0, precision: 90.5, recall: 91.5, f1_score: 91.0 },
        "Random Forest": { accuracy: 89.5, precision: 90.0, recall: 89.0, f1_score: 89.5 },
        "Decision Tree": { accuracy: 85.0, precision: 84.5, recall: 85.5, f1_score: 85.0 },
        "Naive Bayes": { accuracy: 88.0, precision: 89.0, recall: 87.0, f1_score: 88.0 }
      };

  const barChartData = {
    labels: modelNames,
    datasets: [
      {
        label: 'Accuracy (%)',
        data: modelNames.map(name => performance[name]?.accuracy || 0),
        backgroundColor: 'rgba(13, 110, 253, 0.75)',
        borderColor: 'rgba(13, 110, 253, 1)',
        borderWidth: 1,
        borderRadius: 6
      },
      {
        label: 'F1 Score (%)',
        data: modelNames.map(name => performance[name]?.f1_score || 0),
        backgroundColor: 'rgba(0, 210, 255, 0.75)',
        borderColor: 'rgba(0, 210, 255, 1)',
        borderWidth: 1,
        borderRadius: 6
      },
      {
        label: 'Precision (%)',
        data: modelNames.map(name => performance[name]?.precision || 0),
        backgroundColor: 'rgba(25, 135, 84, 0.75)',
        borderColor: 'rgba(25, 135, 84, 1)',
        borderWidth: 1,
        borderRadius: 6
      }
    ]
  };

  const barChartOptions = {
    responsive: true,
    maintainAspectRatio: false,
    plugins: {
      legend: {
        position: 'top',
        labels: {
          color: 'var(--text-color)',
          font: { family: 'Inter', weight: 500 }
        }
      },
      tooltip: {
        padding: 10,
        cornerRadius: 8
      }
    },
    scales: {
      x: {
        grid: { display: false },
        ticks: { 
          color: 'var(--text-color)',
          font: { family: 'Inter', size: 11 }
        }
      },
      y: {
        grid: { color: 'rgba(0,0,0,0.05)' },
        min: 0,
        max: 100,
        ticks: { 
          color: 'var(--text-color)',
          font: { family: 'Inter' }
        }
      }
    }
  };

  // 2. Doughnut Chart: History Distribution (Real vs Fake)
  let realCount = 0;
  let fakeCount = 0;
  
  if (historyData && historyData.length > 0) {
    historyData.forEach(item => {
      if (item.prediction === "Real News") realCount++;
      else fakeCount++;
    });
  } else {
    // Default fallback mock counts for display
    realCount = 12;
    fakeCount = 8;
  }

  const doughnutChartData = {
    labels: ['Real News', 'Fake News'],
    datasets: [
      {
        data: [realCount, fakeCount],
        backgroundColor: [
          'rgba(25, 135, 84, 0.75)',  // green
          'rgba(220, 53, 69, 0.75)'   // red
        ],
        borderColor: [
          'rgba(25, 135, 84, 1)',
          'rgba(220, 53, 69, 1)'
        ],
        borderWidth: 1
      }
    ]
  };

  const doughnutChartOptions = {
    responsive: true,
    maintainAspectRatio: false,
    plugins: {
      legend: {
        position: 'bottom',
        labels: {
          color: 'var(--text-color)',
          font: { family: 'Inter', weight: 500 }
        }
      },
      tooltip: {
        padding: 10,
        cornerRadius: 8
      }
    },
    cutout: '65%'
  };

  return (
    <div className="row g-4">
      {/* Model Performance Comparison Bar Chart */}
      <div className="col-lg-8">
        <div className="card glass-panel h-100 p-4" style={{ background: 'var(--card-bg)' }}>
          <h5 className="fw-bold mb-1 text-start" style={{ color: 'var(--text-color)', fontFamily: 'Outfit' }}>
            Classifier Model Performance Comparison
          </h5>
          <p className="small text-muted text-start mb-4">
            Side-by-side metrics representing training evaluations across 5 different algorithms.
          </p>
          <div style={{ height: '320px', position: 'relative' }}>
            <Bar data={barChartData} options={barChartOptions} />
          </div>
        </div>
      </div>

      {/* Database Distribution Doughnut Chart */}
      <div className="col-lg-4">
        <div className="card glass-panel h-100 p-4" style={{ background: 'var(--card-bg)' }}>
          <h5 className="fw-bold mb-1 text-start" style={{ color: 'var(--text-color)', fontFamily: 'Outfit' }}>
            Detection History Distribution
          </h5>
          <p className="small text-muted text-start mb-4">
            Proportion of real vs fake news scanned on this system.
          </p>
          <div style={{ height: '240px', position: 'relative' }}>
            <Doughnut data={doughnutChartData} options={doughnutChartOptions} />
          </div>
          <div className="d-flex justify-content-around mt-3 small font-weight-600 text-center">
            <div>
              <span className="d-inline-block rounded-circle bg-success me-1" style={{ width: '8px', height: '8px' }}></span>
              <span style={{ color: 'var(--text-color)' }}>Real: {realCount}</span>
            </div>
            <div>
              <span className="d-inline-block rounded-circle bg-danger me-1" style={{ width: '8px', height: '8px' }}></span>
              <span style={{ color: 'var(--text-color)' }}>Fake: {fakeCount}</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default AccuracyChart;
