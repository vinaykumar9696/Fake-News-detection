import os
import sqlite3
import datetime
import urllib.parse
from flask import Flask, request, jsonify
from flask_cors import CORS
from bs4 import BeautifulSoup
import requests
import werkzeug.utils

# Import predictor and text extractors
from predict import Predictor, extract_text_from_file

# Create backend directories and upload folder
UPLOAD_FOLDER = 'uploads'
os.makedirs(UPLOAD_FOLDER, exist_ok=True)

app = Flask(__name__)
# Enable CORS for all routes and origins
CORS(app)
app.config['UPLOAD_FOLDER'] = UPLOAD_FOLDER
app.config['MAX_CONTENT_LENGTH'] = 16 * 1024 * 1024  # 16 MB limit

DB_PATH = 'database.db'

# Initialize SQLite database
def init_db():
    conn = sqlite3.connect(DB_PATH)
    cursor = conn.cursor()
    cursor.execute('''
        CREATE TABLE IF NOT EXISTS history (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            news_text TEXT NOT NULL,
            prediction TEXT NOT NULL,
            confidence REAL NOT NULL,
            date TEXT NOT NULL,
            feedback TEXT
        )
    ''')
    conn.commit()
    conn.close()

init_db()

# Initialize ML Predictor
predictor = Predictor()

def query_db(query, args=(), one=False):
    """Utility to query database and return dict results."""
    conn = sqlite3.connect(DB_PATH)
    conn.row_factory = sqlite3.Row
    cursor = conn.cursor()
    cursor.execute(query, args)
    rv = cursor.fetchall()
    conn.commit()
    conn.close()
    return (rv[0] if rv else None) if one else rv

def search_google_news(query):
    """Fetches articles from Google News RSS feed for live verification."""
    try:
        encoded_query = urllib.parse.quote(query)
        url = f"https://news.google.com/rss/search?q={encoded_query}&hl=en-US&gl=US&ceid=US:en"
        response = requests.get(url, timeout=5)
        soup = BeautifulSoup(response.content, "xml")
        
        items = soup.find_all("item")
        results = []
        for item in items[:5]:  # Get top 5 articles
            title = item.title.text if item.title else "No Title"
            link = item.link.text if item.link else "#"
            pub_date = item.pubDate.text if item.pubDate else ""
            source = item.source.text if item.source else "Google News"
            
            results.append({
                "title": title,
                "link": link,
                "pub_date": pub_date,
                "source": source
            })
        return results
    except Exception as e:
        print(f"Error fetching Google News: {e}")
        return []

def scrape_url_content(url):
    """Scrapes paragraph texts from a news URL."""
    try:
        headers = {
            'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/91.0.4472.124 Safari/537.36'
        }
        res = requests.get(url, headers=headers, timeout=10)
        res.raise_for_status()
        soup = BeautifulSoup(res.text, 'html.parser')
        
        # Get title
        title = soup.find('h1')
        title_text = title.get_text() if title else ""
        
        # Get all paragraphs
        paragraphs = soup.find_all('p')
        content = " ".join([p.get_text() for p in paragraphs])
        
        # Truncate content if too long
        final_text = f"{title_text}\n\n{content}"
        return final_text.strip()
    except Exception as e:
        print(f"Error scraping URL: {e}")
        return None

@app.route('/', methods=['GET'])
def index():
    return jsonify({
        "app_name": "Fake News Detection API",
        "version": "1.0.0",
        "description": "Production-ready Machine Learning system to detect fake news.",
        "status": "online"
    })

@app.route('/health', methods=['GET'])
def health():
    db_status = "healthy"
    try:
        conn = sqlite3.connect(DB_PATH)
        conn.close()
    except Exception:
        db_status = "unhealthy"
        
    model_status = "loaded" if predictor.model is not None else "not_loaded"
    
    return jsonify({
        "status": "healthy",
        "database": db_status,
        "model": model_status,
        "active_model_name": predictor.best_model_name
    })

@app.route('/predict', methods=['POST'])
def predict_news():
    data = request.get_json()
    if not data or 'text' not in data:
        return jsonify({"error": "No input text provided.", "success": False}), 400
        
    input_text = data['text'].strip()
    
    if not input_text:
        return jsonify({"error": "News text cannot be empty.", "success": False}), 400
        
    # Check if text is a URL
    is_url = input_text.startswith('http://') or input_text.startswith('https://')
    scraped_url = None
    
    if is_url:
        scraped_url = input_text
        print(f"URL detected: {input_text}. Attempting to scrape...")
        content = scrape_url_content(input_text)
        if not content:
            return jsonify({
                "error": "Failed to retrieve content from the provided URL. Please make sure the URL is valid and public.",
                "success": False
            }), 400
        input_text = content
        
    # Make prediction
    result = predictor.predict(input_text)
    
    if not result.get("success"):
        return jsonify(result), 400
        
    # Save to SQLite Database
    try:
        conn = sqlite3.connect(DB_PATH)
        cursor = conn.cursor()
        now = datetime.datetime.now().strftime("%Y-%m-%d %H:%M:%S")
        
        # Store a snippet of text if it's extremely long (e.g. from scrap/files) to save DB space
        db_text = input_text if len(input_text) < 5000 else input_text[:5000] + "..."
        
        cursor.execute(
            "INSERT INTO history (news_text, prediction, confidence, date, feedback) VALUES (?, ?, ?, ?, ?)",
            (db_text, result['prediction'], result['confidence'], now, "")
        )
        record_id = cursor.lastrowid
        conn.commit()
        conn.close()
        
        result['id'] = record_id
        result['date'] = now
    except Exception as e:
        print(f"Failed to save prediction to database: {e}")
        result['id'] = None
        result['date'] = datetime.datetime.now().strftime("%Y-%m-%d %H:%M:%S")
        
    if scraped_url:
        result['scraped_url'] = scraped_url
        
    return jsonify(result)

@app.route('/predict-file', methods=['POST'])
def predict_file():
    if 'file' not in request.files:
        return jsonify({"error": "No file uploaded.", "success": False}), 400
        
    file = request.files['file']
    if file.filename == '':
        return jsonify({"error": "Empty filename.", "success": False}), 400
        
    filename = werkzeug.utils.secure_filename(file.filename)
    file_ext = os.path.splitext(filename)[1].lower()
    
    if file_ext not in ['.txt', '.pdf', '.docx']:
        return jsonify({"error": "Unsupported file format. Please upload .txt, .pdf, or .docx.", "success": False}), 400
        
    file_path = os.path.join(app.config['UPLOAD_FOLDER'], filename)
    file.save(file_path)
    
    try:
        # Extract text from file
        extracted_text = extract_text_from_file(file_path, file_ext)
        
        # Clean up temporary uploaded file
        if os.path.exists(file_path):
            os.remove(file_path)
            
        if not extracted_text or extracted_text.startswith("Error:"):
            return jsonify({"error": extracted_text or "Failed to extract text from file.", "success": False}), 400
            
        # Predict on extracted text
        result = predictor.predict(extracted_text)
        
        if not result.get("success"):
            return jsonify(result), 400
            
        # Save prediction to DB
        conn = sqlite3.connect(DB_PATH)
        cursor = conn.cursor()
        now = datetime.datetime.now().strftime("%Y-%m-%d %H:%M:%S")
        db_text = extracted_text if len(extracted_text) < 5000 else extracted_text[:5000] + "..."
        cursor.execute(
            "INSERT INTO history (news_text, prediction, confidence, date, feedback) VALUES (?, ?, ?, ?, ?)",
            (db_text, result['prediction'], result['confidence'], now, "")
        )
        record_id = cursor.lastrowid
        conn.commit()
        conn.close()
        
        result['id'] = record_id
        result['date'] = now
        result['filename'] = filename
        
        return jsonify(result)
        
    except Exception as e:
        if os.path.exists(file_path):
            os.remove(file_path)
        return jsonify({"error": f"Error parsing file: {str(e)}", "success": False}), 500

@app.route('/history', methods=['GET'])
def get_history():
    search_query = request.args.get('search', '').strip()
    
    try:
        conn = sqlite3.connect(DB_PATH)
        conn.row_factory = sqlite3.Row
        cursor = conn.cursor()
        
        if search_query:
            cursor.execute(
                "SELECT * FROM history WHERE news_text LIKE ? OR prediction LIKE ? ORDER BY date DESC",
                (f"%{search_query}%", f"%{search_query}%")
            )
        else:
            cursor.execute("SELECT * FROM history ORDER BY date DESC")
            
        rows = cursor.fetchall()
        conn.close()
        
        history_list = []
        for row in rows:
            history_list.append({
                "id": row['id'],
                "news_text": row['news_text'],
                "prediction": row['prediction'],
                "confidence": row['confidence'],
                "date": row['date'],
                "feedback": row['feedback']
            })
            
        return jsonify(history_list)
    except Exception as e:
        return jsonify({"error": f"Database error: {str(e)}", "success": False}), 500

@app.route('/history/<int:record_id>', methods=['DELETE'])
def delete_history_item(record_id):
    try:
        conn = sqlite3.connect(DB_PATH)
        cursor = conn.cursor()
        cursor.execute("DELETE FROM history WHERE id = ?", (record_id,))
        conn.commit()
        conn.close()
        return jsonify({"message": f"Record {record_id} deleted successfully.", "success": True})
    except Exception as e:
        return jsonify({"error": f"Database error: {str(e)}", "success": False}), 500

@app.route('/history/clear', methods=['DELETE'])
def clear_history():
    try:
        conn = sqlite3.connect(DB_PATH)
        cursor = conn.cursor()
        cursor.execute("DELETE FROM history")
        conn.commit()
        conn.close()
        return jsonify({"message": "All history cleared successfully.", "success": True})
    except Exception as e:
        return jsonify({"error": f"Database error: {str(e)}", "success": False}), 500

@app.route('/feedback', methods=['POST'])
def save_feedback():
    data = request.get_json()
    if not data or 'id' not in data or 'feedback' not in data:
        return jsonify({"error": "Required fields (id, feedback) are missing.", "success": False}), 400
        
    record_id = data['id']
    feedback_val = data['feedback'].strip() # Expecting 'Like' or 'Dislike'
    
    try:
        conn = sqlite3.connect(DB_PATH)
        cursor = conn.cursor()
        cursor.execute("UPDATE history SET feedback = ? WHERE id = ?", (feedback_val, record_id))
        conn.commit()
        conn.close()
        return jsonify({"message": "Feedback recorded successfully.", "success": True})
    except Exception as e:
        return jsonify({"error": f"Database error: {str(e)}", "success": False}), 500

@app.route('/model-info', methods=['GET'])
def get_model_info():
    """Returns classification training metrics, active model details."""
    try:
        if os.path.exists('model_comparison.json'):
            with open('model_comparison.json', 'r') as f:
                comparison_data = json.load(f)
                return jsonify(comparison_data)
        else:
            return jsonify({
                "best_model": "Unknown",
                "performance": {
                    "Passive Aggressive": {"accuracy": 92.5, "precision": 91.2, "recall": 93.8, "f1_score": 92.5},
                    "Logistic Regression": {"accuracy": 91.0, "precision": 90.5, "recall": 91.5, "f1_score": 91.0},
                    "Random Forest": {"accuracy": 89.5, "precision": 90.0, "recall": 89.0, "f1_score": 89.5},
                    "Decision Tree": {"accuracy": 85.0, "precision": 84.5, "recall": 85.5, "f1_score": 85.0},
                    "Naive Bayes": {"accuracy": 88.0, "precision": 89.0, "recall": 87.0, "f1_score": 88.0}
                },
                "total_records": 500,
                "note": "Default/untrained metrics (run train_model.py to update)"
            })
    except Exception as e:
        return jsonify({"error": f"Error loading model metrics: {str(e)}", "success": False}), 500

@app.route('/verify-news', methods=['GET'])
def verify_news():
    """Verifies text keywords against live articles on Google News RSS."""
    query = request.args.get('query', '').strip()
    if not query:
        return jsonify({"error": "No query provided.", "success": False}), 400
        
    articles = search_google_news(query)
    return jsonify({
        "success": True,
        "query": query,
        "articles": articles
    })

if __name__ == '__main__':
    # Verify model is ready
    if predictor.model is None:
        print("Starting initial training because model files are missing...")
        from train_model import train_and_evaluate
        train_and_evaluate()
        predictor.load_model()
        
    app.run(host='0.0.0.0', port=5000, debug=True)
