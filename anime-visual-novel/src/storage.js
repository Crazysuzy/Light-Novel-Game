// filepath: anime-visual-novel/src/storage.js
// This file handles the saving and loading of game state using local storage.

const STORAGE_KEY = 'anime_visual_novel_save';

// Function to save the current game state
function saveGame(state) {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
}

// Function to load the saved game state
function loadGame() {
    const savedState = localStorage.getItem(STORAGE_KEY);
    return savedState ? JSON.parse(savedState) : null;
}

// Function to clear the saved game state
function clearGame() {
    localStorage.removeItem(STORAGE_KEY);
}

// Exporting the functions for use in other modules
export { saveGame, loadGame, clearGame };