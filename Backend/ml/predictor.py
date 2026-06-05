import os
import pickle
import numpy as np
from lime.lime_text import LimeTextExplainer
import matplotlib.pyplot as plt

class EmotionPredictor:
    def __init__(self):
        self.model_path = os.path.join(os.path.dirname(__file__), 'emotion_model.pkl')
        self.pipeline = None
        self.explainer = LimeTextExplainer(class_names=self._get_classes())
        self._load_model()
        
    def _load_model(self):
        if not os.path.exists(self.model_path):
            raise FileNotFoundError("Model file not found. Please train the model first.")
        with open(self.model_path, 'rb') as f:
            self.pipeline = pickle.load(f)
            
    def _get_classes(self):
        # We need this for LIME init before loading the model dynamically in a real app,
        # but for this simple version, let's just attempt to load or hardcode
        try:
            with open(os.path.join(os.path.dirname(__file__), 'emotion_model.pkl'), 'rb') as f:
                model = pickle.load(f)
                return model.classes_
        except:
            return ['Anxiety', 'Depression', 'Neutral', 'Stress']

    def predict(self, text):
        """Returns the predicted emotion string."""
        emotion = self.pipeline.predict([text])[0]
        probabilities = self.pipeline.predict_proba([text])[0]
        prob_dict = {cls: prob for cls, prob in zip(self.pipeline.classes_, probabilities)}
        return emotion, prob_dict
        
    def explain(self, text, num_features=6):
        """Returns a matplotlib figure object of the LIME explanation."""
        predicted_idx = self.pipeline.classes_.tolist().index(self.predict(text)[0])
        exp = self.explainer.explain_instance(
            text, 
            self.pipeline.predict_proba, 
            num_features=num_features,
            labels=[predicted_idx]
        )
        # Returns a matplotlib figure
        fig = exp.as_pyplot_figure(label=predicted_idx)
        return fig

    def explain_json(self, text, num_features=6):
        """Returns LIME explanation weights as a list of dicts: [{'word': w, 'weight': wt}]."""
        predicted_emotion = self.predict(text)[0]
        classes_list = self.pipeline.classes_.tolist()
        predicted_idx = classes_list.index(predicted_emotion)
        exp = self.explainer.explain_instance(
            text, 
            self.pipeline.predict_proba, 
            num_features=num_features,
            labels=[predicted_idx]
        )
        weights = exp.as_list(label=predicted_idx)
        return [{"word": w, "weight": float(wt)} for w, wt in weights]

