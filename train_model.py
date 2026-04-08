# train_model.py
import pandas as pd
import joblib
from sklearn.preprocessing import StandardScaler
from sklearn.decomposition import PCA
from sklearn.neighbors import NearestNeighbors

# 1. Load Data
print("Loading data...")
df = pd.read_csv('data/dataset.csv')
df = df.drop_duplicates(subset=['Title', 'Artist']).reset_index(drop=True)

# Select features
features = [
    'Danceability', 'Energy', 'Loudness', 'Speechiness', 
    'Acousticness', 'Instrumentalness', 'Liveness', 
    'Valence', 'Tempo', 'Duration_min'
]
X = df[features].fillna(0)

# 2. Preprocess & Feature Engineering
print("Training preprocessors...")
scaler = StandardScaler()
X_scaled = scaler.fit_transform(X)

# Optional: Use PCA to compress features and find hidden correlations
pca = PCA(n_components=0.95) # Keep 95% of the variance
X_pca = pca.fit_transform(X_scaled)

# 3. Train the Machine Learning Model
print("Training Nearest Neighbors model...")
# Using 'cosine' metric, or you could experiment with 'euclidean' or 'manhattan'
model = NearestNeighbors(n_neighbors=11, algorithm='brute', metric='cosine')
model.fit(X_pca)

# 4. Save (Export) the trained models and mappings for production
print("Exporting models to /server/models/ ...")
import os
os.makedirs('server/models', exist_ok=True)

# Save the ML models
joblib.dump(scaler, 'server/models/scaler.pkl')
joblib.dump(pca, 'server/models/pca.pkl')
joblib.dump(model, 'server/models/knn_model.pkl')

# Save the dataset reference so the API knows what song is at what index
df[['Title', 'Artist']].to_pickle('server/models/song_metadata.pkl')

print("✅ Model successfully trained and saved for production!")