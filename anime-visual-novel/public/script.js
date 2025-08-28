document.addEventListener("DOMContentLoaded", () => {
  let overlay = document.getElementById("overlay");
  if (!overlay) {
    overlay = document.createElement("div");
    overlay.id = "overlay";
    overlay.style.position = "fixed";
    overlay.style.left = 0;
    overlay.style.top = 0;
    overlay.style.width = "100%";
    overlay.style.height = "100%";
    overlay.style.display = "none";
    overlay.style.alignItems = "center";
    overlay.style.justifyContent = "center";
    overlay.style.zIndex = 9999;
    overlay.style.background = "rgba(0,0,0,0.6)";
    document.body.appendChild(overlay);
  }

  const scenes = [
    // ... (existing scene data)
  ];

  const backgroundEl = document.getElementById("background");
  const characterEl = document.getElementById("char1");
  const characterNameEl = document.getElementById("character-name");
  const dialogueTextEl = document.getElementById("dialogue-text");
  const dialogueBoxEl = document.getElementById("dialogue-box");
  const nextBtn = document.getElementById("next-btn");
  const restartBtn = document.createElement("button");
  restartBtn.innerText = "Restart";
  document.body.appendChild(restartBtn);

  function createFallback(id, tag = "div") {
    const el = document.createElement(tag);
    el.id = id;
    document.body.appendChild(el);
    return el;
  }

  const bg = backgroundEl || createFallback("background", "img");
  const char = characterEl || createFallback("char1", "img");
  const charName = characterNameEl || createFallback("character-name", "div");
  const dialogueText = dialogueTextEl || createFallback("dialogue-text", "div");
  const dialogueBox = dialogueBoxEl || createFallback("dialogue-box", "div");
  const nextButton = nextBtn || createFallback("next-btn", "button");

  let currentScene = 0;
  let typing = false;
  let reiIsDead = false;
  let awaitingBattleResult = false;

  function saveGame() {
    const gameState = {
      currentScene,
      reiIsDead,
      // Add any other state variables you want to save
    };
    localStorage.setItem("visualNovelState", JSON.stringify(gameState));
  }

  function loadGame() {
    const savedState = localStorage.getItem("visualNovelState");
    if (savedState) {
      const { currentScene: savedScene, reiIsDead: savedReiIsDead } = JSON.parse(savedState);
      currentScene = savedScene;
      reiIsDead = savedReiIsDead;
    }
  }

  async function typeText(element, text, speed = 30) {
    // ... (existing typing effect logic)
  }

  function setImage(el, src) {
    // ... (existing image loader logic)
  }

  function startBattle(sinFileName, meta = {}) {
    // ... (existing battle placeholder logic)
  }

  function advanceSceneAfterBattle(won, meta = {}) {
    // ... (existing scene advancement logic)
  }

  async function runScene(index) {
    // ... (existing scene running logic)
    saveGame(); // Save game state after running a scene
  }

  nextButton.addEventListener("click", async () => {
    await runScene(currentScene);
  });

  restartBtn.addEventListener("click", () => {
    localStorage.removeItem("visualNovelState"); // Clear saved state
    currentScene = 0; // Reset to the first scene
    reiIsDead = false; // Reset any other state variables
    runScene(currentScene); // Start the game from the beginning
  });

  loadGame(); // Load game state on startup
  runScene(currentScene); // Start the VN
});