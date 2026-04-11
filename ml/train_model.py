import pandas as pd
import pickle
import os
from sklearn.feature_extraction.text import TfidfVectorizer
from sklearn.linear_model import LogisticRegression
from sklearn.pipeline import make_pipeline

def train_and_save_model():
    print("Starting training script...")
    data_path = os.path.join(os.path.dirname(__file__), '../data/emotion_dataset.csv')
    model_path = os.path.join(os.path.dirname(__file__), 'emotion_model.pkl')
    
    print(f"Loading dataset from {data_path}")
    # Load dataset
    df = pd.read_csv(data_path)
    print(f"Dataset loaded, shape: {df.shape}")
    X = df['text']
    y = df['label']
    
    # Create a pipeline that extracts features from text and then trains Logistic Regression
    # We use logistic regression because it provides probabilities which is great for LIME
    pipeline = make_pipeline(
        TfidfVectorizer(stop_words='english'),
        LogisticRegression(max_iter=1000, random_state=42)
    )
    
    # Train the model
    pipeline.fit(X, y)
    
    # Save the model
    with open(model_path, 'wb') as f:
        pickle.dump(pipeline, f)
        
    print(f"Model successfully trained and saved to {model_path}")
    print(f"Classes found: {pipeline.classes_}")

if __name__ == '__main__':
    train_and_save_model()
