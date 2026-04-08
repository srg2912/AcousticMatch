// Mock dataset for demonstration - Replace this with actual data from your dataset.csv
// In production, load this from the backend or include the full dataset here
let DATASET = [];

fetch('/api/songs')
    .then(response => response.json())
    .then(data => {
        DATASET = data.songs;
        console.log(`Successfully loaded ${DATASET.length} songs from the backend.`);
    })
    .catch(error => {
        console.error('Error fetching dataset from backend:', error);
    });

// State management
let selectedSong = null;
let suggestions = [];

// DOM Elements
const songInput = document.getElementById('song-input');
const suggestionsList = document.getElementById('suggestions-list');
const selectionDisplay = document.getElementById('selection-display');
const selectedTitle = document.getElementById('selected-title');
const selectedArtist = document.getElementById('selected-artist');
const clearBtn = document.getElementById('clear-selection');
const recommendBtn = document.getElementById('recommend-btn');
const btnText = recommendBtn.querySelector('.btn-text');
const loadingSpinner = recommendBtn.querySelector('.loading-spinner');
const resultsSection = document.getElementById('results-section');
const resultsList = document.getElementById('results-list');
const errorDisplay = document.getElementById('error-display');
const errorText = errorDisplay.querySelector('.error-text');

// Event Listeners
songInput.addEventListener('input', handleInput);
songInput.addEventListener('focus', () => {
    if (songInput.value.trim().length > 0) showSuggestions();
});
document.addEventListener('click', (e) => {
    if (!e.target.closest('.autocomplete-wrapper')) {
        hideSuggestions();
    }
});
clearBtn.addEventListener('click', clearSelection);
recommendBtn.addEventListener('click', getRecommendations);

// Handle input changes
function handleInput(e) {
    const query = e.target.value.trim().toLowerCase();
    
    if (query.length === 0) {
        hideSuggestions();
        return;
    }
    
    // Filter dataset based on title only (as per requirements)
    suggestions = DATASET.filter(song => 
        song.title.toLowerCase().includes(query)
    ).slice(0, 10); // Limit to 10 suggestions
    
    renderSuggestions();
}

// Render autocomplete dropdown
function renderSuggestions() {
    if (suggestions.length === 0) {
        suggestionsList.innerHTML = '<div class="no-results">No songs found in dataset</div>';
        suggestionsList.classList.remove('hidden');
        return;
    }
    
    suggestionsList.innerHTML = suggestions.map((song, index) => `
        <div class="suggestion-item" data-index="${index}">
            <span class="suggestion-title">${highlightMatch(song.title)}</span>
            <span class="suggestion-artist">${song.artist}</span>
        </div>
    `).join('');
    
    suggestionsList.classList.remove('hidden');
    
    // Add click handlers
    document.querySelectorAll('.suggestion-item').forEach(item => {
        item.addEventListener('click', () => {
            const index = parseInt(item.dataset.index);
            selectSong(suggestions[index]);
        });
    });
}

// Highlight matching text
function highlightMatch(text) {
    const query = songInput.value.trim();
    if (!query) return text;
    
    const regex = new RegExp(`(${escapeRegex(query)})`, 'gi');
    return text.replace(regex, '<mark style="background: rgba(29, 185, 84, 0.3); color: inherit; border-radius: 2px; padding: 0 2px;">$1</mark>');
}

// Escape regex special characters
function escapeRegex(string) {
    return string.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

// Hide suggestions
function hideSuggestions() {
    suggestionsList.classList.add('hidden');
}

// Show suggestions
function showSuggestions() {
    if (suggestions.length > 0 || songInput.value.trim().length > 0) {
        suggestionsList.classList.remove('hidden');
    }
}

// Select a song
function selectSong(song) {
    selectedSong = song;
    songInput.value = '';
    hideSuggestions();
    
    selectedTitle.textContent = song.title;
    selectedArtist.textContent = song.artist;
    selectionDisplay.classList.remove('hidden');
    recommendBtn.disabled = false;
    
    // Hide previous results/error
    resultsSection.classList.add('hidden');
    errorDisplay.classList.add('hidden');
}

// Clear selection
function clearSelection() {
    selectedSong = null;
    songInput.value = '';
    songInput.focus();
    selectionDisplay.classList.add('hidden');
    recommendBtn.disabled = true;
    resultsSection.classList.add('hidden');
    hideSuggestions();
}

// Get recommendations from API
async function getRecommendations() {
    if (!selectedSong) return;
    
    setLoading(true);
    hideError();
    
    try {
        const response = await fetch('/api/recommend', {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
            },
            body: JSON.stringify({
                title: selectedSong.title,
                artist: selectedSong.artist
            })
        });
        
        if (!response.ok) {
            throw new Error('Failed to fetch recommendations');
        }
        
        const data = await response.json();
        displayResults(data.recommendations);
        
    } catch (error) {
        showError('Unable to get recommendations. Please ensure the backend server is running.');
        console.error('API Error:', error);
        
        // For demonstration: Show mock results if backend is not available
        showMockResults();
    } finally {
        setLoading(false);
    }
}

// Display results
function displayResults(recommendations) {
    if (!recommendations || recommendations.length === 0) {
        showError('No recommendations found for this song.');
        return;
    }
    
    resultsList.innerHTML = recommendations.map((rec, index) => `
        <div class="result-item" style="animation-delay: ${index * 0.05}s">
            <div class="result-rank">${index + 1}</div>
            <div class="result-info">
                <div class="result-title">${escapeHtml(rec.title)}</div>
                <div class="result-artist">${escapeHtml(rec.artist)}</div>
            </div>
            <div class="similarity-badge">
                <div class="similarity-score">${(rec.score * 100).toFixed(1)}%</div>
                <div class="similarity-label">Match</div>
            </div>
        </div>
    `).join('');
    
    resultsSection.classList.remove('hidden');
    resultsSection.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
}

// Mock results for demonstration when backend is unavailable
function showMockResults() {
    const mockResults = [
        { title: "We Will Rock You", artist: "Queen", score: 0.92 },
        { title: "Don't Stop Me Now", artist: "Queen", score: 0.88 },
        { title: "Under Pressure", artist: "Queen", score: 0.85 },
        { title: "Another One Bites the Dust", artist: "Queen", score: 0.82 },
        { title: "Somebody to Love", artist: "Queen", score: 0.79 },
        { title: "Killer Queen", artist: "Queen", score: 0.76 },
        { title: "Radio Ga Ga", artist: "Queen", score: 0.74 },
        { title: "I Want to Break Free", artist: "Queen", score: 0.71 }
    ];
    
    displayResults(mockResults);
    
    // Add a note that these are mock results
    const note = document.createElement('div');
    note.style.cssText = 'text-align: center; color: var(--text-muted); font-size: 0.875rem; margin-top: 1rem; font-style: italic;';
    note.textContent = 'Showing demo results (backend not connected)';
    resultsList.appendChild(note);
}

// Set loading state
function setLoading(loading) {
    if (loading) {
        btnText.classList.add('hidden');
        loadingSpinner.classList.remove('hidden');
        recommendBtn.disabled = true;
    } else {
        btnText.classList.remove('hidden');
        loadingSpinner.classList.add('hidden');
        recommendBtn.disabled = false;
    }
}

// Show error
function showError(message) {
    errorText.textContent = message;
    errorDisplay.classList.remove('hidden');
    resultsSection.classList.add('hidden');
}

// Hide error
function hideError() {
    errorDisplay.classList.add('hidden');
}

// Escape HTML to prevent XSS
function escapeHtml(text) {
    const div = document.createElement('div');
    div.textContent = text;
    return div.innerHTML;
}

// Keyboard navigation for accessibility
songInput.addEventListener('keydown', (e) => {
    const items = document.querySelectorAll('.suggestion-item');
    let activeIndex = Array.from(items).findIndex(item => item.classList.contains('active'));
    
    if (e.key === 'ArrowDown') {
        e.preventDefault();
        if (activeIndex < items.length - 1) {
            if (activeIndex >= 0) items[activeIndex].classList.remove('active');
            items[activeIndex + 1].classList.add('active');
        }
    } else if (e.key === 'ArrowUp') {
        e.preventDefault();
        if (activeIndex > 0) {
            items[activeIndex].classList.remove('active');
            items[activeIndex - 1].classList.add('active');
        }
    } else if (e.key === 'Enter') {
        e.preventDefault();
        if (activeIndex >= 0) {
            items[activeIndex].click();
        }
    } else if (e.key === 'Escape') {
        hideSuggestions();
    }
});