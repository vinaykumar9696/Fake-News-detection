import os
import re
import time
import json
import joblib
import numpy as np
from bs4 import BeautifulSoup
from nltk.corpus import stopwords
from nltk.stem.porter import PorterStemmer

# Try importing textblob for sentiment analysis, fall back if not available
try:
    from textblob import TextBlob
    HAS_TEXTBLOB = True
except ImportError:
    HAS_TEXTBLOB = False

# Try importing file parsers, fall back if not available
try:
    from pypdf import PdfReader
    HAS_PYPDF = True
except ImportError:
    HAS_PYPDF = False

try:
    from docx import Document
    HAS_DOCX = True
except ImportError:
    HAS_DOCX = False

# Load stopwords and stemmer
ps = PorterStemmer()
try:
    import nltk
    stop_words = set(stopwords.words('english'))
except Exception:
    stop_words = set([
        "i", "me", "my", "myself", "we", "our", "ours", "ourselves", "you", "your", "yours", "yourself", "yourselves",
        "he", "him", "his", "himself", "she", "her", "hers", "herself", "it", "its", "itself", "they", "them", "their",
        "theirs", "themselves", "what", "which", "who", "whom", "this", "that", "these", "those", "am", "is", "are",
        "was", "were", "be", "been", "being", "have", "has", "had", "having", "do", "does", "did", "doing", "a", "an",
        "the", "and", "but", "if", "or", "because", "as", "until", "while", "of", "at", "by", "for", "with", "about",
        "against", "between", "into", "through", "during", "before", "after", "above", "below", "to", "from", "up",
        "down", "in", "out", "on", "off", "over", "under", "again", "further", "then", "once", "here", "there", "when",
        "where", "why", "how", "all", "any", "both", "each", "few", "more", "most", "other", "some", "such", "no", "nor",
        "not", "only", "own", "same", "so", "than", "too", "very", "s", "t", "can", "will", "just", "don", "should", "now"
    ])

def clean_text(text):
    """Cleans input news text (removes URLs, HTML, numbers, special characters, stopwords, stemming)."""
    if not isinstance(text, str):
        return ""
    # HTML tag removal
    text = re.sub(r'<[^>]*>', '', text)
    # URL removal
    text = re.sub(r'https?://\S+|www\.\S+', '', text)
    # Number removal
    text = re.sub(r'\d+', '', text)
    # Special character removal (keep alphabets)
    text = re.sub(r'[^a-zA-Z\s]', ' ', text)
    text = text.lower()
    words = text.split()
    cleaned = [ps.stem(word) for word in words if word not in stop_words]
    return ' '.join(cleaned)

class Predictor:
    def __init__(self):
        self.model = None
        self.vectorizer = None
        self.best_model_name = "Unknown"
        self.load_model()
        
    def load_model(self):
        """Loads trained model, vectorizer, and performance metadata."""
        try:
            if os.path.exists('model.pkl') and os.path.exists('vectorizer.pkl'):
                self.model = joblib.load('model.pkl')
                self.vectorizer = joblib.load('vectorizer.pkl')
                print("Model and Vectorizer loaded successfully.")
                
                # Check for comparison file to identify active model name
                if os.path.exists('model_comparison.json'):
                    with open('model_comparison.json', 'r') as f:
                        meta = json.load(f)
                        self.best_model_name = meta.get("best_model", "Unknown")
            else:
                print("Model files not found. Please run train_model.py first.")
        except Exception as e:
            print(f"Error loading model files: {e}")

    def predict(self, text):
        """Predicts whether the text is Real or Fake, returns rich prediction dictionary."""
        start_time = time.time()
        
        if not self.model or not self.vectorizer:
            return {
                "error": "Model files not loaded. Please run model training first.",
                "success": False
            }
            
        cleaned = clean_text(text)
        if not cleaned.strip():
            return {
                "error": "Input text is too short or empty after data cleaning.",
                "success": False
            }
            
        # Vectorize text
        vectorized_text = self.vectorizer.transform([cleaned])
        
        # Predict label (0: Fake, 1: Real)
        prediction_val = int(self.model.predict(vectorized_text)[0])
        prediction_label = "Real News" if prediction_val == 1 else "Fake News"
        
        # Calculate Confidence Score & Probabilities
        prob_fake = 0.5
        prob_real = 0.5
        confidence = 50.0
        
        # Check if model supports predict_proba
        if hasattr(self.model, "predict_proba"):
            try:
                probs = self.model.predict_proba(vectorized_text)[0]
                prob_fake = float(probs[0])
                prob_real = float(probs[1])
                confidence = prob_real * 100 if prediction_val == 1 else prob_fake * 100
            except Exception:
                pass
        # Fallback to decision_function (e.g. for Passive Aggressive)
        elif hasattr(self.model, "decision_function"):
            try:
                decision_val = float(self.model.decision_function(vectorized_text)[0])
                # Apply sigmoid to map decision boundary distance to [0, 1] range
                prob_real = 1 / (1 + np.exp(-decision_val))
                prob_fake = 1 - prob_real
                confidence = prob_real * 100 if prediction_val == 1 else prob_fake * 100
            except Exception:
                pass
                
        processing_time = f"{time.time() - start_time:.4f} sec"
        
        # 1. Sentiment Analysis
        sentiment = self.analyze_sentiment(text)
        
        # 2. Key Terms & Word Cloud Data
        keywords, word_freqs = self.extract_keywords_and_frequencies(text, cleaned)
        
        # 3. LIME-style Explainability
        explanation = self.explain_prediction(cleaned, prediction_val)
        
        # 4. Multi-language Detection (Basic Heuristic)
        language = self.detect_language(text)
        
        return {
            "success": True,
            "prediction": prediction_label,
            "confidence": round(confidence, 2),
            "probability_fake": round(prob_fake, 4),
            "probability_real": round(prob_real, 4),
            "processing_time": processing_time,
            "sentiment": sentiment,
            "keywords": keywords,
            "word_frequencies": word_freqs,
            "explanation": explanation,
            "language": language,
            "model_name": self.best_model_name
        }

    def analyze_sentiment(self, text):
        """Analyzes polarity and subjectivity of text."""
        if HAS_TEXTBLOB:
            blob = TextBlob(text)
            polarity = blob.sentiment.polarity
            subjectivity = blob.sentiment.subjectivity
            if polarity > 0.1:
                label = "Positive"
            elif polarity < -0.1:
                label = "Negative"
            else:
                label = "Neutral"
        else:
            # Fallback simple scoring
            words = text.lower().split()
            pos_words = {'good', 'great', 'excellent', 'true', 'scientific', 'trust', 'verified', 'benefit', 'safe', 'healthy', 'win', 'success'}
            neg_words = {'bad', 'worst', 'fake', 'venom', 'scam', 'conspiracy', 'arrest', 'warning', 'lie', 'illegal', 'danger', 'death'}
            pos_count = sum(1 for w in words if w in pos_words)
            neg_count = sum(1 for w in words if w in neg_words)
            
            total = pos_count + neg_count
            polarity = (pos_count - neg_count) / max(total, 1)
            subjectivity = total / max(len(words), 1) * 10.0 # simple scaling
            subjectivity = min(subjectivity, 1.0)
            
            if polarity > 0.05:
                label = "Positive"
            elif polarity < -0.05:
                label = "Negative"
            else:
                label = "Neutral"
                
        return {
            "polarity": round(polarity, 2),
            "subjectivity": round(subjectivity, 2),
            "label": label
        }

    def extract_keywords_and_frequencies(self, text, cleaned):
        """Extracts top words and frequencies for the text."""
        words = cleaned.split()
        if not words:
            return [], []
            
        # Raw count frequencies
        freq = {}
        for w in words:
            if len(w) > 2: # Ignore very short stems
                freq[w] = freq.get(w, 0) + 1
                
        # Sort and get top frequencies
        sorted_freq = sorted(freq.items(), key=lambda x: x[1], reverse=True)
        word_freqs = [{"text": pair[0], "value": pair[1]} for pair in sorted_freq[:20]]
        
        # TF-IDF scores based on vectorizer vocab
        keywords_list = []
        try:
            feature_names = self.vectorizer.get_feature_names_out()
            transformed = self.vectorizer.transform([cleaned]).toarray()[0]
            non_zero_indices = transformed.nonzero()[0]
            words_scores = [(feature_names[i], transformed[i]) for i in non_zero_indices]
            # Sort by TF-IDF score
            words_scores = sorted(words_scores, key=lambda x: x[1], reverse=True)
            keywords_list = [w for w, score in words_scores[:10]]
        except Exception:
            # Fallback to frequent words
            keywords_list = [pair[0] for pair in sorted_freq[:10]]
            
        return keywords_list, word_freqs

    def explain_prediction(self, cleaned_text, prediction_val):
        """Generates a text explainability report mapping words to model coefficients."""
        explanation = []
        words = list(set(cleaned_text.split()))
        
        if not words:
            return explanation
            
        try:
            # Check if model has linear coefficients (Logistic Regression or Passive Aggressive)
            if hasattr(self.model, "coef_"):
                coefs = self.model.coef_[0]
                feature_names = self.vectorizer.get_feature_names_out()
                vocab = self.vectorizer.vocabulary_
                
                word_weights = []
                for word in words:
                    if word in vocab:
                        idx = vocab[word]
                        weight = float(coefs[idx])
                        # weight > 0 indicates REAL news association in our labeling (label 1: Real, 0: Fake)
                        word_weights.append((word, weight))
                
                # Sort weights
                # Positive weight favors REAL, Negative weight favors FAKE
                word_weights = sorted(word_weights, key=lambda x: x[1])
                
                # Format response
                for word, weight in word_weights:
                    explanation.append({
                        "word": word,
                        "weight": round(weight, 4),
                        "influence": "Real News" if weight > 0 else "Fake News",
                        "impact_score": abs(round(weight * 10, 2))
                    })
            else:
                # Tree-based model explanation: use TF-IDF score as a simple importance metric
                feature_names = self.vectorizer.get_feature_names_out()
                vocab = self.vectorizer.vocabulary_
                transformed = self.vectorizer.transform([cleaned_text]).toarray()[0]
                
                # We can list TF-IDF scores as impact score
                for word in words:
                    if word in vocab:
                        idx = vocab[word]
                        score = float(transformed[idx])
                        if score > 0:
                            # Heuristic: associate frequent terms with current prediction impact
                            explanation.append({
                                "word": word,
                                "weight": round(score, 4),
                                "influence": "Prediction Factor",
                                "impact_score": round(score * 100, 2)
                            })
                            
                # Sort by impact score
                explanation = sorted(explanation, key=lambda x: x["impact_score"], reverse=True)
        except Exception as e:
            print(f"Error in explainability calculation: {e}")
            
        # Return top 8 contributing factors
        return explanation[:10]

    def detect_language(self, text):
        """Detects if text is English, Hindi, Urdu, or other based on basic Unicode patterns."""
        # Clean text from spaces
        text_no_space = re.sub(r'\s+', '', text)
        if not text_no_space:
            return "English"
            
        # Count letters in different scripts
        devanagari_count = len(re.findall(r'[\u0900-\u097F]', text_no_space)) # Hindi
        arabic_persian_count = len(re.findall(r'[\u0600-\u06FF]', text_no_space)) # Urdu/Arabic
        latin_count = len(re.findall(r'[a-zA-Z]', text_no_space))
        
        total = devanagari_count + arabic_persian_count + latin_count
        if total == 0:
            return "English"
            
        if devanagari_count / total > 0.3:
            return "Hindi"
        elif arabic_persian_count / total > 0.3:
            return "Urdu"
        else:
            return "English"

def extract_text_from_file(file_path, file_extension):
    """Utility to extract text from pdf, docx, or txt files."""
    text = ""
    if file_extension == '.txt':
        with open(file_path, 'r', encoding='utf-8', errors='ignore') as f:
            text = f.read()
    elif file_extension == '.pdf':
        if HAS_PYPDF:
            reader = PdfReader(file_path)
            for page in reader.pages:
                text_page = page.extract_text()
                if text_page:
                    text += text_page + "\n"
        else:
            text = "Error: PyPDF library is not installed on server."
    elif file_extension == '.docx':
        if HAS_DOCX:
            doc = Document(file_path)
            for para in doc.paragraphs:
                text += para.text + "\n"
        else:
            text = "Error: python-docx library is not installed on server."
    return text
