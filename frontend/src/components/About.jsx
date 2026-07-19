import React from 'react';
import { FaGraduationCap, FaBrain, FaFilter, FaChartPie, FaGlobe, FaShieldAlt } from 'react-icons/fa';

const About = () => {
  return (
    <div className="fade-in text-start">
      {/* Introduction Card */}
      <div className="card glass-panel p-4 p-md-5 mb-4" style={{ background: 'var(--card-bg)' }}>
        <div className="row align-items-center g-4">
          <div className="col-md-8">
            <h3 className="fw-black mb-3" style={{ color: 'var(--text-color)', fontFamily: 'Outfit' }}>
              Combatting Misinformation with ML
            </h3>
            <p className="lead text-primary mb-3 font-weight-600">
              The spread of fake news is one of the greatest challenges of the digital information era.
            </p>
            <p className="text-muted" style={{ lineHeight: 1.6 }}>
              Misinformation can sway political elections, cause financial market instability, and compromise public health initiatives. VeriFact uses natural language processing (NLP) and supervised machine learning classifiers to analyze text vocabulary distributions and output probability predictions on whether a news article is factual or fabricated.
            </p>
          </div>
          <div className="col-md-4 text-center d-none d-md-block float-animation">
            <FaShieldAlt className="display-1 text-primary opacity-75" />
          </div>
        </div>
      </div>

      {/* Grid of Steps */}
      <h4 className="fw-bold mb-4 mt-5" style={{ color: 'var(--text-color)', fontFamily: 'Outfit' }}>
        The NLP Verification Pipeline
      </h4>
      
      <div className="row g-4 mb-5">
        <div className="col-md-4">
          <div className="card glass-panel p-4 h-100" style={{ background: 'var(--card-bg)' }}>
            <div className="bg-primary bg-opacity-10 text-primary p-3 rounded-circle d-inline-block mb-3" style={{ width: 'fit-content' }}>
              <FaFilter className="fs-4" />
            </div>
            <h5 className="font-weight-600 mb-2" style={{ color: 'var(--text-color)' }}>Text Cleaning</h5>
            <p className="small text-muted mb-0" style={{ lineHeight: 1.5 }}>
              Raw news text contains noise like HTML formatting, hyperlinks, special characters, and numbers. The system strips all markup and converts text to lowercase, retaining only basic alphabetic characters.
            </p>
          </div>
        </div>
        
        <div className="col-md-4">
          <div className="card glass-panel p-4 h-100" style={{ background: 'var(--card-bg)' }}>
            <div className="bg-primary bg-opacity-10 text-primary p-3 rounded-circle d-inline-block mb-3" style={{ width: 'fit-content' }}>
              <FaGraduationCap className="fs-4" />
            </div>
            <h5 className="font-weight-600 mb-2" style={{ color: 'var(--text-color)' }}>NLTK Stemming</h5>
            <p className="small text-muted mb-0" style={{ lineHeight: 1.5 }}>
              Standard English stop words (like "the", "is", "at") are removed. The remaining words are stemmed using the Porter Stemmer, reducing terms to their base forms (e.g., "scientific" and "science" map to "scienc").
            </p>
          </div>
        </div>

        <div className="col-md-4">
          <div className="card glass-panel p-4 h-100" style={{ background: 'var(--card-bg)' }}>
            <div className="bg-primary bg-opacity-10 text-primary p-3 rounded-circle d-inline-block mb-3" style={{ width: 'fit-content' }}>
              <FaBrain className="fs-4" />
            </div>
            <h5 className="font-weight-600 mb-2" style={{ color: 'var(--text-color)' }}>TF-IDF Extraction</h5>
            <p className="small text-muted mb-0" style={{ lineHeight: 1.5 }}>
              Term Frequency-Inverse Document Frequency calculations score terms relative to their prevalence in the dataset, creating a vocabulary feature vector representing mathematical word frequencies.
            </p>
          </div>
        </div>
      </div>

      {/* Model Descriptions */}
      <h4 className="fw-bold mb-4" style={{ color: 'var(--text-color)', fontFamily: 'Outfit' }}>
        Trained Classification Algorithms
      </h4>
      
      <div className="list-group rounded-4 border overflow-hidden shadow-sm mb-4">
        <div className="list-group-item p-4 border-secondary border-opacity-10" style={{ background: 'var(--card-bg)', color: 'var(--text-color)' }}>
          <h5 className="font-weight-600 text-primary mb-1">Passive Aggressive Classifier</h5>
          <p className="small text-muted mb-0" style={{ lineHeight: 1.5 }}>
            Passive-Aggressive algorithms are online learning techniques. They remain passive when predictions are correct, but adjust aggressively (updating weights to correct classification boundaries) when encountering incorrect predictions. Highly effective for massive text classifications.
          </p>
        </div>

        <div className="list-group-item p-4 border-secondary border-opacity-10" style={{ background: 'var(--card-bg)', color: 'var(--text-color)' }}>
          <h5 className="font-weight-600 text-primary mb-1">Logistic Regression</h5>
          <p className="small text-muted mb-0" style={{ lineHeight: 1.5 }}>
            A statistical classifier modeling binary variables. It calculates the logistic probability boundary for vocabulary weights, mapping words to coefficient scores indicating their association with real or fake classes.
          </p>
        </div>

        <div className="list-group-item p-4 border-secondary border-opacity-10" style={{ background: 'var(--card-bg)', color: 'var(--text-color)' }}>
          <h5 className="font-weight-600 text-primary mb-1">Random Forest Classifier</h5>
          <p className="small text-muted mb-0" style={{ lineHeight: 1.5 }}>
            An ensemble learning technique utilizing bagging. It constructs dozens of decision tree estimators during training, voting on predictions to reduce overfitting and provide robust, non-linear classification rules.
          </p>
        </div>

        <div className="list-group-item p-4 border-secondary border-opacity-10" style={{ background: 'var(--card-bg)', color: 'var(--text-color)' }}>
          <h5 className="font-weight-600 text-primary mb-1">Decision Tree Classifier</h5>
          <p className="small text-muted mb-0" style={{ lineHeight: 1.5 }}>
            A flowchart-like structure splitting vocabulary nodes based on Gini impurity or information gain criteria, creating clear recursive splitting decision rules.
          </p>
        </div>

        <div className="list-group-item p-4 border-secondary border-opacity-10" style={{ background: 'var(--card-bg)', color: 'var(--text-color)' }}>
          <h5 className="font-weight-600 text-primary mb-1">Multinomial Naive Bayes</h5>
          <p className="small text-muted mb-0" style={{ lineHeight: 1.5 }}>
            A probabilistic classifier based on Bayes' theorem. It estimates conditional word probabilities given the target class, assuming terms occur independently. Excellent baseline for text classification models.
          </p>
        </div>
      </div>
    </div>
  );
};

export default About;
