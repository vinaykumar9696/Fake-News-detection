import os
import re
import json
import joblib
import pandas as pd
import numpy as np
import nltk
from nltk.corpus import stopwords
from nltk.stem.porter import PorterStemmer
from sklearn.model_selection import train_test_split
from sklearn.feature_extraction.text import TfidfVectorizer
from sklearn.linear_model import LogisticRegression, PassiveAggressiveClassifier
from sklearn.ensemble import RandomForestClassifier
from sklearn.tree import DecisionTreeClassifier
from sklearn.naive_bayes import MultinomialNB
from sklearn.metrics import accuracy_score, precision_score, recall_score, f1_score

# Ensure NLTK resources are available
try:
    nltk.download('stopwords', quiet=True)
    nltk.download('punkt', quiet=True)
    stop_words = set(stopwords.words('english'))
except Exception as e:
    print(f"NLTK download failed, using fallback stopwords list. Error: {e}")
    # Fallback basic English stopwords list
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

ps = PorterStemmer()

def generate_mock_data():
    """Generates a synthetic dataset of fake and real news for bootstrapping and fallback."""
    print("Generating synthetic news dataset...")
    
    real_news_samples = [
        "The scientific community confirmed today that the new Mars rover has successfully collected soil samples. NASA scientists expressed optimism that these core samples could contain microscopic fossil evidence of ancient Martian life, dating back billions of years.",
        "The central bank announced a minor interest rate cut of 25 basis points in response to cooling inflation numbers. Economists predict this move will support housing markets and stabilize consumer spending over the next fiscal quarter.",
        "The local city council approved a multi-million dollar budget for public parks expansion and green infrastructure. The project aims to add 15 new community gardens and upgrade bicycle lanes in downtown areas over the next two years.",
        "A major breakthrough in renewable energy was published in Nature today. Researchers developed a high-efficiency solar cell using perovskite materials, achieving a record-breaking 31% efficiency rating under standard laboratory conditions.",
        "Health officials have confirmed that the seasonal flu vaccination campaign has successfully reached over 70% of high-risk populations, leading to a marked decrease in early winter hospitalizations compared to the previous year.",
        "The tech company unveiled its latest open-source artificial intelligence model, focusing on energy efficiency and localized execution on mobile devices, promising enhanced user privacy without relying on cloud servers.",
        "International climate talks concluded with a joint agreement between 40 nations to accelerate the transition away from fossil fuels, focusing on expanding offshore wind energy and sharing battery storage technologies.",
        "The national museum opened its new historical exhibition today, featuring recently restored artifacts from the Roman Empire, including a complete set of bronze armor and gold coins unearthed in northern England.",
        "Researchers at the medical center have completed phase two clinical trials for a new immunotherapy drug targeting skin cancer, showing promising survival rates and minimal side effects for patients.",
        "A local school district implemented a new comprehensive digital literacy curriculum, teaching middle school students how to verify online sources, identify phishing scams, and understand algorithm bias."
    ] * 25 # Multiply to get 250 real news samples
    
    fake_news_samples = [
        "EXCLUSIVE: Secret documents leaked online prove that the moon is actually an artificial hollow structure built by aliens. Top space agency scientists have been silenced by government officials for over fifty years to hide the shocking truth.",
        "ALERT: Doctors warn that the government is secretly testing a new mind-control chemical through city tap water. Residents are urged to buy bottled water immediately to avoid experiencing sudden memory loss and obedience symptoms.",
        "BREAKING NEWS: A major tech billionaire has bought all agricultural land in North America and plans to replace all crops with synthetic meat factories. Experts warn this will lead to a total ban on fresh organic vegetables.",
        "SHOCKING: Scientists discover that eating raw onions can cure all major illnesses, including chronic diseases and viral infections, in less than twenty-four hours. Big pharma corporations are actively trying to ban this viral report.",
        "URGENT: A massive asteroid is heading directly toward Earth and will impact within three days. High-ranking politicians have already evacuated to deep underground bunkers, leaving the general public completely unaware of the threat.",
        "CONFIRMED: The latest smartphones contain a hidden camera under the screen that scans your retinas and sends your neural thoughts straight to global marketing firms to display targeted advertisements while you sleep.",
        "LEAKED: The presidential election was completely controlled by a supercomputer named Goliath located in an undisclosed deep-sea facility. Voting counts were automatically rewritten in real-time to favor the secret global coalition.",
        "WOW: A local man successfully developed a water-powered car that runs indefinitely on tap water. He was arrested hours after posting the video online, and his workshop was burned down by oil company representatives.",
        "WARNING: Bananas imported this month have been injected with a highly dangerous tropical venom that causes immediate hair loss and loss of balance. Discard all bananas from your home immediately.",
        "REVEALED: The ancient pyramids were actually massive wireless energy transmitters designed to power flying chariots. Archeologists found secret schematics hidden behind a false wall in the Sphinx."
    ] * 25 # Multiply to get 250 fake news samples

    real_df = pd.DataFrame({'text': real_news_samples, 'label': 1}) # 1 for Real
    fake_df = pd.DataFrame({'text': fake_news_samples, 'label': 0}) # 0 for Fake
    
    # Combine and shuffle
    df = pd.concat([real_df, fake_df]).sample(frac=1, random_state=42).reset_index(drop=True)
    
    # Ensure directory exists
    os.makedirs('dataset', exist_ok=True)
    df.to_csv('dataset/train.csv', index=False)
    df.to_csv('dataset/test.csv', index=False)
    print("Mock dataset generated successfully at dataset/train.csv and dataset/test.csv.")

def clean_text(text):
    """Cleans the input news text by removing HTML, URLs, special characters, and performing stemming."""
    if not isinstance(text, str):
        return ""
    # Remove HTML tags
    text = re.sub(r'<[^>]*>', '', text)
    # Remove URLs
    text = re.sub(r'https?://\S+|www\.\S+', '', text)
    # Remove Numbers
    text = re.sub(r'\d+', '', text)
    # Remove Special Characters and Keep only alphabets
    text = re.sub(r'[^a-zA-Z\s]', ' ', text)
    # Convert to lowercase
    text = text.lower()
    # Tokenize and Stem
    words = text.split()
    cleaned_words = [ps.stem(word) for word in words if word not in stop_words]
    return ' '.join(cleaned_words)

def train_and_evaluate():
    # Check if dataset exists, if not generate mock data
    if not os.path.exists('dataset/train.csv') and not (os.path.exists('dataset/Fake.csv') and os.path.exists('dataset/True.csv')):
        generate_mock_data()
        
    # Load dataset
    if os.path.exists('dataset/Fake.csv') and os.path.exists('dataset/True.csv'):
        print("Loading Fake.csv and True.csv...")
        fake_df = pd.read_csv('dataset/Fake.csv')
        true_df = pd.read_csv('dataset/True.csv')
        fake_df['label'] = 0
        true_df['label'] = 1
        # Use first 5000 of each for training to avoid huge memory/time in dev environment
        df = pd.concat([fake_df.head(5000), true_df.head(5000)]).sample(frac=1, random_state=42).reset_index(drop=True)
    else:
        print("Loading train.csv...")
        df = pd.read_csv('dataset/train.csv')
        
    print(f"Dataset shape: {df.shape}")
    
    # Preprocess text
    print("Preprocessing text dataset... This might take a moment...")
    # Make sure text column exists
    text_col = 'text' if 'text' in df.columns else df.columns[0]
    label_col = 'label' if 'label' in df.columns else df.columns[-1]
    
    df['cleaned_text'] = df[text_col].apply(clean_text)
    
    X = df['cleaned_text']
    y = df[label_col]
    
    # Train-test split
    X_train, X_test, y_train, y_test = train_test_split(X, y, test_size=0.2, random_state=42)
    
    # TF-IDF Vectorization
    print("Vectorizing text using TF-IDF...")
    vectorizer = TfidfVectorizer(max_features=5000)
    X_train_vectorized = vectorizer.fit_transform(X_train)
    X_test_vectorized = vectorizer.transform(X_test)
    
    # Models to train
    models = {
        "Passive Aggressive": PassiveAggressiveClassifier(max_iter=50, random_state=42),
        "Logistic Regression": LogisticRegression(random_state=42),
        "Random Forest": RandomForestClassifier(n_estimators=100, random_state=42),
        "Decision Tree": DecisionTreeClassifier(random_state=42),
        "Naive Bayes": MultinomialNB()
    }
    
    model_performance = {}
    best_model_name = None
    best_f1 = 0
    trained_models = {}
    
    print("Training models...")
    for name, model in models.items():
        print(f"Training {name}...")
        model.fit(X_train_vectorized, y_train)
        y_pred = model.predict(X_test_vectorized)
        
        # Calculate metrics
        acc = accuracy_score(y_test, y_pred)
        prec = precision_score(y_test, y_pred, zero_division=0)
        rec = recall_score(y_test, y_pred, zero_division=0)
        f1 = f1_score(y_test, y_pred, zero_division=0)
        
        model_performance[name] = {
            "accuracy": round(acc * 100, 2),
            "precision": round(prec * 100, 2),
            "recall": round(rec * 100, 2),
            "f1_score": round(f1 * 100, 2)
        }
        
        trained_models[name] = model
        print(f"{name} - Accuracy: {acc:.4f}, F1: {f1:.4f}")
        
        # Select best model based on F1 Score
        if f1 > best_f1:
            best_f1 = f1
            best_model_name = name
            
    print(f"\nBest Model selected: {best_model_name} (F1 Score: {best_f1 * 100:.2f}%)")
    
    # Save the best model and vectorizer
    print("Saving model and vectorizer...")
    joblib.dump(trained_models[best_model_name], 'model.pkl')
    joblib.dump(vectorizer, 'vectorizer.pkl')
    
    # Save performance metadata
    metadata = {
        "best_model": best_model_name,
        "performance": model_performance,
        "total_records": len(df)
    }
    
    with open('model_comparison.json', 'w') as f:
        json.dump(metadata, f, indent=4)
        
    print("Training completed! Files saved: model.pkl, vectorizer.pkl, model_comparison.json")

if __name__ == "__main__":
    train_and_evaluate()
