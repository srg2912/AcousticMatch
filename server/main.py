import os
from contextlib import asynccontextmanager
from fastapi import FastAPI, HTTPException
from fastapi.staticfiles import StaticFiles
from fastapi.responses import FileResponse
from pydantic import BaseModel
from dotenv import load_dotenv
import uvicorn

from utils import RecommenderEngine

# Load environment variables
load_dotenv()
PORT = int(os.getenv("PORT", 8000))

# Path configurations relative to this file
BASE_DIR = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
DATA_PATH = os.path.join(BASE_DIR, "data", "dataset.csv")
CLIENT_DIR = os.path.join(BASE_DIR, "client")
MODELS_DIR = os.path.join(BASE_DIR, "server", "models")

# Initialize Machine Learning Engine
engine = RecommenderEngine()

# Lifespan manager to execute logic strictly before the server starts accepting requests
@asynccontextmanager
async def lifespan(app: FastAPI):
    if not os.path.exists(MODELS_DIR):
        print(f"ERROR: Trained models not found at {MODELS_DIR}. Run train_model.py first!")
    else:
        print("Loading trained Machine Learning model...")
        engine.load_model(MODELS_DIR)
        engine.index_to_song = engine.metadata.rename(columns={"Title": "title", "Artist": "artist"}).to_dict('records')
        
        print("Model engine ready!")
    yield

# Initialize API App
app = FastAPI(title="Acoustic Match API", lifespan=lifespan)

# Define expected input schema
class SongRequest(BaseModel):
    title: str
    artist: str

# API endpoint for predictions
@app.post("/api/recommend")
async def get_recommendations(request: SongRequest):
    # FIX: Check if the ML model is loaded instead of the old similarity_matrix
    if engine.model is None:
        raise HTTPException(
            status_code=503, 
            detail="Model is currently unavailable. Did you run train_model.py?"
        )
        
    recommendations = engine.get_recommendations(request.title, request.artist)
    
    if recommendations is None:
        raise HTTPException(status_code=404, detail="Song not found in the dataset.")
        
    return {"recommendations": recommendations}

# ================================
# NEW: API endpoint to feed the frontend the actual dataset
# ================================
@app.get("/api/songs")
async def get_songs():
    if not engine.index_to_song:
         raise HTTPException(status_code=503, detail="Dataset not loaded yet.")
    return {"songs": engine.index_to_song}

# ================================
# Static File Serving (Frontend)
# ================================

# Define root route to specifically serve the index.html
@app.get("/")
async def serve_index():
    return FileResponse(os.path.join(CLIENT_DIR, "index.html"))

# Mount the rest of the client directory (style.css, script.js) to the root directory
if os.path.exists(CLIENT_DIR):
    app.mount("/", StaticFiles(directory=CLIENT_DIR), name="static")

# Entrypoint
if __name__ == "__main__":
    print(f"Starting server on port {PORT}...")
    uvicorn.run("main:app", host="0.0.0.0", port=PORT, reload=True)