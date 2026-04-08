# AcousticMatch: ML Music Recommender

![App Screenshot](screenshot.png)

AcousticMatch is a full-stack, machine learning-powered music recommendation engine. Rather than relying on collaborative filtering (what other users listen to), this application analyzes the actual "sonic DNA" of a track using Spotify's audio features (like Danceability, Energy, Acousticness, and Tempo). By applying dimensionality reduction and nearest-neighbor algorithms, the engine bridges the semantic gap to find songs with a genuinely similar vibe and acoustic profile.

## 🚀 How to Run Locally

### Prerequisites
* Python 3.10 or higher
* `pip` (Python package installer)

### Installation & Setup

1. **Clone the repository** (or extract the project folder):
   ```bash
   git clone https://github.com/srg2912/AcousticMatch.git
   cd song-recommender
   ```

2. **Create and activate a virtual environment** (Recommended):
   ```bash
   # On macOS/Linux
   python3 -m venv .venv
   source .venv/bin/activate
   
   # On Windows
   python -m venv .venv
   .venv\Scripts\activate
   ```

3. **Install dependencies**:
   ```bash
   cd server
   pip install -r requirements.txt
   ```

4. **Start the FastAPI Server**:
   ```bash
   python server/main.py
   ```

5. **Open the App**:
   Open your web browser and navigate to `http://localhost:8000`.
   You can also set a `.env` file with `PORT=(YOUR_DESIRED_PORT)`

## 🛠️ Technologies & Concepts Used

### Technologies
* **Backend:** Python, FastAPI, Uvicorn (ASGI server), Pydantic (Data validation).
* **Machine Learning:** Scikit-learn, Pandas, NumPy, Joblib (Model serialization).
* **Frontend:** HTML5, CSS3, Vanilla JavaScript (Fetch API, DOM manipulation).

### Applied Knowledge & Concepts
* **Unsupervised Machine Learning:** Utilizing the **K-Nearest Neighbors (KNN)** algorithm with cosine distance metrics to find cluster similarities without labeled target variables.
* **Dimensionality Reduction:** Applying **Principal Component Analysis (PCA)** to compress feature space and identify hidden, non-linear correlations in the audio data.
* **Feature Engineering:** Using `StandardScaler` to normalize disparate data scales (e.g., preventing Tempo from overpowering Acousticness metrics).
* **RESTful API Design:** Decoupling the frontend from the machine learning engine using modern, asynchronous API endpoints.

## 🙏 Acknowledgements

Special thanks to **Sanjana Chaudhari** for aggregating and providing the [Spotify Dataset](https://www.kaggle.com/datasets/sanjanchaudhari/spotify-dataset) on Kaggle, which powers the machine learning features of this application.

## 📄 License

**MIT License**

Copyright (c) 2024

Permission is hereby granted, free of charge, to any person obtaining a copy
of this software and associated documentation files (the "Software"), to deal
in the Software without restriction, including without limitation the rights
to use, copy, modify, merge, publish, distribute, sublicense, and/or sell
copies of the Software, and to permit persons to whom the Software is
furnished to do so, subject to the following conditions:

The above copyright notice and this permission notice shall be included in all
copies or substantial portions of the Software.

THE SOFTWARE IS PROVIDED "AS IS", WITHOUT WARRANTY OF ANY KIND, EXPRESS OR
IMPLIED, INCLUDING BUT NOT LIMITED TO THE WARRANTIES OF MERCHANTABILITY,
FITNESS FOR A PARTICULAR PURPOSE AND NONINFRINGEMENT. IN NO EVENT SHALL THE
AUTHORS OR COPYRIGHT HOLDERS BE LIABLE FOR ANY CLAIM, DAMAGES OR OTHER
LIABILITY, WHETHER IN AN ACTION OF CONTRACT, TORT OR OTHERWISE, ARISING FROM,
OUT OF OR IN CONNECTION WITH THE SOFTWARE OR THE USE OR OTHER DEALINGS IN THE
SOFTWARE.