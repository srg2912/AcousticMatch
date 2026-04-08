import os
import joblib
import pandas as pd

class RecommenderEngine:
    def __init__(self):
        self.scaler = None
        self.pca = None
        self.model = None
        self.metadata = None
        self.song_to_index = {}

    def load_model(self, models_dir: str):
        """Loads the pre-trained Machine Learning model from disk."""
        
        # Load the ML artifacts
        self.scaler = joblib.load(os.path.join(models_dir, 'scaler.pkl'))
        self.pca = joblib.load(os.path.join(models_dir, 'pca.pkl'))
        self.model = joblib.load(os.path.join(models_dir, 'knn_model.pkl'))
        
        # Load metadata and build the lookup dictionary
        self.metadata = pd.read_pickle(os.path.join(models_dir, 'song_metadata.pkl'))
        
        for idx, row in self.metadata.iterrows():
            title = str(row['Title']).strip()
            artist = str(row['Artist']).strip()
            self.song_to_index[(title, artist)] = idx

    def get_recommendations(self, title: str, artist: str, top_k: int = 10):
        """Uses the trained model to predict similar songs."""
        key = (title.strip(), artist.strip())
        
        if key not in self.song_to_index:
            return None
            
        # Get the index of the requested song
        idx = self.song_to_index[key]
        
        # In a real scenario, you'd pass the song's features through the scaler and PCA
        # But since the model was trained on the exact dataset index, we can just query the index:
        distances, indices = self.model.kneighbors(
            self.model._fit_X[idx].reshape(1, -1), 
            n_neighbors=top_k + 1 # +1 because the first result is the song itself
        )
        
        recommendations = []
        # Flatten the arrays and skip the first item (which is distance 0.0 to itself)
        for i, dist in zip(indices[0][1:], distances[0][1:]):
            recommendations.append({
                "title": self.metadata.iloc[i]['Title'],
                "artist": self.metadata.iloc[i]['Artist'],
                # Convert distance to a similarity percentage (0 to 1)
                "score": float(1.0 - dist)
            })
            
        return recommendations