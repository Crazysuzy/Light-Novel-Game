# Anime Visual Novel

## Overview
This project is an interactive visual novel that combines storytelling with character interactions and gameplay elements. Players navigate through various scenes, engage in dialogues, and face challenges represented by the seven deadly sins.

## Project Structure
- **public/**
  - `index.html`: The main HTML structure for the visual novel.
  - `styles.css`: CSS styles defining the visual appearance of the novel.
  - `script.js`: JavaScript logic for scene management, dialogue display, and character interactions, including save/load functionality.

- **assets/**
  - **backgrounds/**: Contains background images used in the visual novel.
  - **characters/**: Contains character images used in the visual novel.
  - **sins/**: Contains images representing the sins featured in the visual novel.

- **src/**
  - `storage.js`: Handles saving and loading of game state using local storage or JSON files.

- **data/**
  - `save.json`: Stores the saved game state in JSON format.

- **package.json**: Configuration file for npm, listing dependencies and scripts.

- **.gitignore**: Specifies files and directories to be ignored by Git.

## Features
- Interactive storytelling with multiple scenes and character dialogues.
- Save and load functionality to persist game state between sessions.
- Restart button to reset the game and start from the beginning.

## Setup Instructions
1. Clone the repository to your local machine.
2. Navigate to the project directory.
3. Install dependencies using npm:
   ```
   npm install
   ```
4. Open `public/index.html` in a web browser to start the visual novel.

## Usage
- Use the "Next" button to progress through the story.
- The game will automatically save your progress, allowing you to continue from where you left off.
- Click the "Restart" button to reset the game and start over.

## Contributing
Contributions are welcome! Please submit a pull request or open an issue for any suggestions or improvements.

## License
This project is licensed under the MIT License.