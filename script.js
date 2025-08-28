// script.js
// Visual Novel core + placeholder "quiz/battle" stubs integrated with the full story-line.
// NOTE: This file assumes the HTML contains elements with IDs:
// #background, #char1, #character-name, #dialogue-text, #dialogue-box, #next-btn
// and a container element <div id="overlay"></div> for modal/quiz overlays (if not present, it's created).

document.addEventListener("DOMContentLoaded", () => {
  /******************************
   * Utility: ensure overlay exists
   ******************************/
  let overlay = document.getElementById("overlay");
  if (!overlay) {
    overlay = document.createElement("div");
    overlay.id = "overlay";
    // minimal inline styles so it's visible even if CSS not yet provided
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

  /******************************
   * Scene data (expanded per user's story-line)
   *
   * Each scene object fields:
   *  - background: path to background image
   *  - character: path to character image (can be null)
   *  - characterName: name shown in name box
   *  - dialogue: text to type
   *  - meta: optional object:
   *      - type: "dialogue" (default), "battle", "action"
   *      - sin: filename (for battle scenes) e.g. "gluttony.png"
   *      - spawnAll: boolean (for scenes where all 4 appear)
   *      - hideCharacter: boolean to hide main char (used for Rei's death)
   ******************************/
  const scenes = [
    // Scene 0..16 -> initial conversation (kept / updated from original)
    { background: "backgrounds/bg1.jpg", character: "assets/Katagiri/Katagiri_happy.png", characterName: "Katagiri", dialogue: "Alright everyone, let us get started on today's project." },
    { background: "backgrounds/bg1.jpg", character: "assets/Kyousuke/Kyousuke_happy.png", characterName: "Kyousuke", dialogue: "Sure! I will take care of the data entry." },
    { background: "backgrounds/bg1.jpg", character: "assets/Hinami/Hinami_worried.png", characterName: "Hinami", dialogue: "Don't rush it too much, Kyousuke. Accuracy is important too." },
    { background: "backgrounds/bg1.jpg", character: "assets/Kyousuke/Kyousuke_happy.png", characterName: "Kyousuke", dialogue: "Of course! But maybe I can grab a snack while working…" },
    { background: "backgrounds/bg1.jpg", character: "assets/Rei/Rei.png", characterName: "Rei", dialogue: "You really think of nothing but food, huh?" },
    { background: "backgrounds/bg1.jpg", character: "assets/Kyousuke/Kyousuke_happy.png", characterName: "Kyousuke", dialogue: "Hey! Snacks keep me energized!" },
    { background: "backgrounds/bg1.jpg", character: "assets/Hinami/Hinami_worried.png", characterName: "Hinami", dialogue: "Excuses as usual I see..." },
    { background: "backgrounds/bg1.jpg", character: "assets/Katagiri/Katagiri_happy.png", characterName: "Katagiri", dialogue: "Rei, don't be too harsh. He might run off if you scold him too much." },
    { background: "backgrounds/bg1.jpg", character: "assets/Rei/Rei_blushing.png", characterName: "Rei", dialogue: "Ugh… fine, but someone has to keep him in check!" },
    { background: "backgrounds/bg1.jpg", character: "assets/Katagiri/Katagiri_happy.png", characterName: "Katagiri", dialogue: "By the way, Rei… you really focus well. It's impressive." },
    { background: "backgrounds/bg1.jpg", character: "assets/Rei/Rei_blushing.png", characterName: "Rei", dialogue: "K-Katagiri… stop noticing me like that!" },
    { background: "backgrounds/bg1.jpg", character: "assets/Kyousuke/Kyousuke.png", characterName: "Kyousuke", dialogue: "See, I'm not the only one who notices. Pretty serious, huh?" },
    { background: "backgrounds/bg1.jpg", character: "assets/Rei/Rei.png", characterName: "Rei", dialogue: "Hmph! Both of you are impossible!" },
    { background: "backgrounds/bg1.jpg", character: "assets/Hinami/Hinami_worried.png", characterName: "Hinami", dialogue: "Let's try to finish the tasks before lunch… everyone focus!" },
    { background: "backgrounds/bg1.jpg", character: "assets/Kyousuke/Kyousuke_happy.png", characterName: "Kyousuke", dialogue: "Fine… but I'm keeping the last chocolate for myself!" },
    { background: "backgrounds/bg1.jpg", character: "assets/Katagiri/Katagiri.png", characterName: "Katagiri", dialogue: "Kyousuke… seriously?" },
    { background: "backgrounds/bg1.jpg", character: "assets/Rei/Rei.png", characterName: "Rei", dialogue: "I give up…!" },

    // Scene 17 -> finish scene 1 where prophecy is revealed and everyone has mixed feelings.
    {
      background: "backgrounds/bg1.jpg",
      character: "assets/Katagiri/Katagiri.png",
      characterName: "Narrator",
      dialogue: "Suddenly, an old parchment appears — a prophecy. Seven shall wake when the moon bleeds red, their hunger unending, their whispers widespread. Four will be chosen, their fates intertwined, to shatter the darkness or be swallowed in kind. Yet know this truth, carved deep in the stone: even if victors, they’ll stand all alone.t speaks of seven deadly sins awakening and a group chosen to face them.",
    },
    {
      background: "backgrounds/bg1.jpg",
      character: "assets/Rei/Rei_worried.png",
      characterName: "Rei",
      dialogue: "A prophecy? This feels like an omen... I don't like this at all.",
    },
    {
      background: "backgrounds/bg1.jpg",
      character: "assets/Hinami/Hinami_worried.png",
      characterName: "Hinami",
      dialogue: "I've a bad feeling too... what if it's real?",
    },
    {
      background: "backgrounds/bg1.jpg",
      character: "assets/Katagiri/Katagiri_reassure.png",
      characterName: "Katagiri",
      dialogue: "Everyone, calm down. It's probably a joke or someone trying to scare us. Let's not jump to conclusions.",
    },

    // Scene 21 -> Scene 2: Rei overthinking in her room (bg2.jpg)
    {
      background: "backgrounds/bg2.jpg",
      character: "assets/Rei/Rei_worried.png",
      characterName: "Rei",
      dialogue: "(thinking) I can't stop worrying... and... I'm out of coffee? I should go out and get some.",
    },

    // Scene 22 -> Scene 3: Rei goes out for late night snack and runs into Katagiri (bg3.jpeg)
    {
      background: "backgrounds/bg3.jpeg",
      character: "assets/Rei/Rei_worried.png",
      characterName: "Rei",
      dialogue: "The streets are quieter than usual... my mind keeps replaying the prophecy.",
    },
    {
      background: "backgrounds/bg3.jpeg",
      character: "assets/Katagiri/Katagiri.png",
      characterName: "Katagiri",
      dialogue: "Rei? You shouldn't be out so late. Are you alright?",
    },
    {
      background: "backgrounds/bg3.jpeg",
      character: "assets/Rei/Rei_blushing.png",
      characterName: "Rei",
      dialogue: "Oh! Katagiri... I couldn't sleep. The prophecy has me shaken.",
    },
    {
      background: "backgrounds/bg3.jpeg",
      character: "assets/Katagiri/Katagiri_happy.png",
      characterName: "Katagiri",
      dialogue: "Come, I'll walk you a bit. You're not alone.",
    },
    {
      background: "backgrounds/bg3.jpeg",
      character: "assets/Rei/Rei_very_happy.png",
      characterName: "Rei",
      dialogue: "thank you, Katagiri. That means a lot.",
    },

    // Scene 26 -> Scene 4: all 4 spawn, they realize they need to fight the 7 deadly sins (bg4.jpg)
    {
      background: "backgrounds/bg4.jpg",
      character: "assets/null.png",
      characterName: "Narrator",
      dialogue: "The four of them gather, the night air thick with tension. The prophecy's words echo: 'Seven shall wake when the moon bleeds red, their hunger unending, their whispers widespread. Four will be chosen, their fates intertwined, to shatter the darkness or be swallowed in kind. Yet know this truth, carved deep in the stone: even if victors, they’ll stand all alone.'",
      meta: { spawnAll: true }
    },
    {
      background: "backgrounds/bg4.jpg",
      character: "assets/sins/gluttony.png",
      characterName: "Gluttony",
      dialogue: "Welcome my filthy servants, are you here to give me-The almighty- King of hunger- Gluttony, a delicious delicious meal!!! Why resist? Indulgence is freedom. I only ask you taste it. if you resist. you die.",
      meta: { type: "battle", sin: "gluttony.png" }
    },

    // After gluttony, envy appears
    {
      background: "backgrounds/bg4.jpg",
      character: "assets/sins/envy.png",
      characterName: "Envy",
      dialogue: "You covet what others have. Isn't it natural to want more? I only make desire honest. I am the whisper in your heart that twists admiration into resentment, the shadow that grows with every glance at what you lack. You call me a sin, but I am the fire that drives ambition, the mirror that reveals your truest self. Deny me, and you deny your own hunger for greatness. Stand before me, and know: every wish, every longing, every ache to possess what is not yours—these are my gifts. Will you embrace them, or be consumed?",
      meta: { type: "battle", sin: "envy.png" }
    },

    // Greed and Sloth follow
    {
      background: "backgrounds/bg4.jpg",
      character: "assets/sins/greed.png", 
      characterName: "Greed",
      dialogue: "Gold, jewels, riches beyond measure - all that glitters belongs in MY treasury! Every coin you've ever earned, every precious thing you've ever touched, I claim them all. For what is life without endless wealth? What is power without the means to take everything? Hoard, take, never give - this is the only truth I respect. Now, shall we discuss the price of your soul?",
      meta: { type: "battle", sin: "greed.png" }
    },
    {
      background: "backgrounds/bg4.jpg",
      character: "assets/sins/sloth.png",
      characterName: "Sloth",
      dialogue: "Why fight? Why struggle against the inevitable flow of time? Rest here with me in perfect stillness. Let your burdens melt away, let your dreams fade to peaceful nothing. The world will turn without you - isn't that peace preferable to this endless striving? In my embrace, there is only quiet, only rest. No more pain, no more effort, no more futile hopes. Sleep now, dream forever, and let everything else... drift... away...",
      meta: { type: "battle", sin: "sloth.png" }
    },

    // After these fights, Kyousuke explodes in anger with Rei -> argument with Hinami & Katagiri
    {
      background: "backgrounds/bg4.jpg",
      character: "assets/Kyousuke/Kyousuke_angry.png",
      characterName: "Kyousuke",
      dialogue: "Why did you interfere, Rei!? That was my fight!",
    },
    {
      background: "backgrounds/bg4.jpg",
      character: "assets/Hinami/Hinami_worried.png",
      characterName: "Hinami",
      dialogue: "Kyousuke's right—this was his chance to prove himself as the strongest!",
    },
    {
      background: "backgrounds/bg4.jpg",
      character: "assets/Katagiri/Katagiri.png",
      characterName: "Katagiri",
      dialogue: "Enough. Rei did what she thought was right. Don't turn on her.",
    },
     {
      background: "backgrounds/bg4.jpg",
      character: "assets/Kyousuke/Kyousuke_angry.png",
      characterName: "Kyousuke",
      dialogue: "SHUT UP KATAGIRI! You always take her side! I'm sick of it! I'm the one who should be leading this group! I'm the strongest here! mind you business and stay out of this!",
    },
    {
      background: "backgrounds/bg4.jpg",
      character: "assets/Katagiri/Katagiri.png",
      characterName: "Katagiri",
      dialogue: "I said enough is enough Kyousuke. Any futher threats shall not be tolerated",
    },
     {
      background: "backgrounds/bg4.jpg",
      character: "assets/Katagiri/Katagiri.png",
      characterName: "Katagiri",
      dialogue: "We need to work together if we're going to survive this. Fighting amongst ourselves will only make things worse. Let's focus on the real threat—the sins. Lets search around for any clues",
    },

    // Scene 34 -> Scene 5 (bg5.jpg) Katagiri goes left, Kyousuke+Hinami right, Rei rests
    {
      background: "backgrounds/bg5.jpg",
      character: "assets/Katagiri/Katagiri.png",
      characterName: "Katagiri",
      dialogue: "I'll search the left side for any clues about where they come from.",
    },
    {
      background: "backgrounds/bg5.jpg",
      character: "assets/Kyousuke/Kyousuke.png",
      characterName: "Kyousuke",
      dialogue: "Hinami, come with me. The right side looks promising.",
    },
    {
      background: "backgrounds/bg5.jpg",
      character: "assets/Rei/Rei_worried.png",
      characterName: "Rei",
      dialogue: "I'll rest here a bit... I need to collect myself.",
    },
    {
      background: "backgrounds/bg5.jpg",
      character: "assets/Katagiri/Katagiri.png",
      characterName: "Katagiri",
      dialogue: "Rei, if anything happens, call out to me. I'll be nearby. please stay safe, okay?",
    },
    {
      background: "backgrounds/bg5.jpg",
      character: "assets/Rei/Rei.png",
      characterName: "Rei",
      dialogue: "Okay, you be safe too... you will always be in my prayers. Come back to me safe and sound, please",
    },

    // Scene 37 -> Scene 6 (bg6.jpg): lust convinces Hinami and Kyousuke
    {
      background: "backgrounds/bg6.jpg",
      character: "assets/sins/lust.png",
      characterName: "Lust",
      dialogue: "Ah, such delightful subjects before me. I am Lust, the embodiment of desire, the queen of beauty and power. Look at me—am I not perfection itself? None should dare claim beauty or strength above mine. But you, Kyousuke... I see the fire in your eyes, the hunger for supremacy. Why let anyone stand in your way? And sweet Hinami... wouldn't you love to be worshipped as I am? Give me one small favor—remove that plain, ordinary Rei. She holds you back, dims your radiance with her mediocrity. Kill her, and I'll grant you everything—power beyond measure, glory eternal, worship undying. You'll become gods among insects, perfect and supreme. Together, we'll create a world where only the truly magnificent may rule. What is one insignificant life compared to such divine ascension?",
      meta: { type: "manipulate", sin: "lust.png" }
    },

    // Scene 38 -> Scene 7 (bg5.jpg): Hinami & Kyousuke argue and tragically kill Rei
    {
      background: "backgrounds/bg5.jpg",
      character: "assets/Kyousuke/Kyousuke_angry.png",
      characterName: "Kyousuke",
      dialogue: "We deserve more... she'll be in the way.",
    },
    {
      background: "backgrounds/bg5.jpg",
      character: "assets/Hinami/Hinami_worried.png",
      characterName: "Hinami",
      dialogue: "I... I can't turn back now.",
    },
    {
      background: "backgrounds/bg5.jpg",
      character: "assets/Rei/Rei_crying.png ",
      characterName: "Narrator",
      dialogue: "A struggle. A scream. Rei falls. The two flee into the dark, leaving a shattered silence.",
    },

    // Scene 41 -> Scene 8 (bg6.jpg): Katagiri fights lust, wrath, pride (quizzes)
    {
      background: "backgrounds/Rei_death.png",
      character: "assets/Katagiri/Katagiri_crying.png",
      characterName: "Katagiri",
      dialogue: "No... REI! Blood... there's so much blood. Your hand is still warm... why? WHY?! *picks up Kyousuke's knife, stained crimson* Your favorite knife, Kyousuke... how fitting. I'll return it to you, straight through your heart. My mind feels like it's shattering... everything's going dark. Only revenge remains. Only your death will satisfy this rage. Rei... wait for me... I'll paint this world red for you.",
    },
    // Lust battle - quiz placeholder
    
    { background: "backgrounds/bg6.jpg", character: "assets/sins/wrath.png", characterName: "Wrath", dialogue: "Ahh… Katagiri. That fire… I see it burning in your eyes. So raw, so untamed… it’s magnificent. You seethe with rage, and I adore it. Don’t you feel it? That heat crawling under your skin, begging to be unleashed? Give in to it. Let it consume you. Let it shape you into what you were always meant to be! I am Wrath—the embodiment of that very fury—and I will not simply fight you… I will draw out every drop of hatred you carry, until the world itself drowns in your flames!", meta: { type: "battle", sin: "wrath.png" } },
    // Pride battle
    { background: "backgrounds/bg6.jpg", character: "assets/sins/pride.png", characterName: "Pride", dialogue: "Kneel, mortal, for you stand before perfection itself. I am Pride—flawless, eternal, above gods and men alike. To even look upon me is a privilege you do not deserve.", meta: { type: "battle", sin: "pride.png" } },

    { background: "backgrounds/bg6.jpg", character: "assets/sins/lust.png", characterName: "Lust", dialogue: "Ah, poor little Katagiri... Your precious Rei lies bleeding, and there's nothing you can do to save her. Isn't it delicious? The way her life slipped away, the look of betrayal in her eyes? You should have seen how beautifully she broke when your friends chose power over her worthless existence. But please, by all means, fight me in your grief. Your tears only make this sweeter.", meta: { type: "battle", sin: "lust.png" } },
    // Wrath battle
    // Right before Lust's death: tells him to check on Rei and dies laughing
    {
      background: "backgrounds/bg6.jpg",
      character: "assets/sins/lust.png",
      characterName: "Lust",
      dialogue: "Nothing but pain and loss awaits you, Katagiri. But before I go, a small favor—check on your precious Rei. See how truly insignificant she is. Farewell, dear Katagiri. May your sorrow be as endless as my beauty.",
      meta: { type: "action" }
    },

    // Scene 45 -> Scene 9 (bg5.jpg): Katagiri cries, vows revenge
    {
      background: "backgrounds/bg5.jpg",
      character: "assets/Katagiri/Katagiri_crying.png",
      characterName: "Katagiri",
      dialogue: "Rei... I'm sorry I couldn't protect you. I swear — I'll get justice. I will hunt them down, no matter what it takes. Your death won't be in vain. I promise you that.",
    },

    // Scene 46 -> Scene 10: Kyousuke enters another form (god mode)
    {
      background: "backgrounds/bg5.jpg",
      character: "assets/Kyousuke/Kyousuke_villain.png",
      characterName: "Narrator",
      dialogue: "A dark power takes Kyousuke. He becomes something else... a promise of blood. an evil that the world hasnt seen, he is no longer human. He is a god now, and he will not stop until all are dead.",
    },
    {
      background: "backgrounds/katagiri_background.jpg",
      character: "assets/null.png",
      characterName: "Katagiri",
      dialogue: "Blood for blood.. and bone for bone.",
    },

    // Scene 48 -> Final confrontation (bg7.jpg)
    {
      background: "backgrounds/bg7.jpg",
      character: "assets/Kyousuke/Kyousuke_villain.png",
      characterName: "Kyousuke",
      dialogue: "We tasted the power of killing her. We will be gods.",
    },
    {
      background: "backgrounds/bg7.jpg",
      character: "assets/Hinami/Hinami_villain.png",
      characterName: "Hinami",
      dialogue: "The fragile are meant to be crushed. We'll finish this.",
    },
    {
      background: "backgrounds/bg7.jpg",
      character: "assets/Katagiri/Katagiri_god_mode.png",
      characterName: "Katagiri",
      dialogue: "Today is your last day, you greedy devils.",
    },

    // Final quiz/battle (final boss)
    { background: "backgrounds/bg7.jpg", character: "assets/Katagiri/Katagiri_god_mode.png", characterName: "Narrator", dialogue: "The battle for everything begins...", meta: { type: "battle", sin: "final_boss.png", final: true } },

    // Ending after victory
    {
      background: "backgrounds/Katagiri_final.png",
      character: "assets/null.png",
      characterName: "Katagiri",
      dialogue: "\"There is no reason for this world to exist without her.\"",
      meta: { type: "ending" }
    }
  ];

  /******************************
   * DOM elements (expected in HTML)
   ******************************/
  const backgroundEl = document.getElementById("background");
  const characterEl = document.getElementById("char1");
  const characterNameEl = document.getElementById("character-name");
  const dialogueTextEl = document.getElementById("dialogue-text");
  const dialogueBoxEl = document.getElementById("dialogue-box");
  const nextBtn = document.getElementById("next-btn");

  // Fallback safety if some elements are missing create minimal ones (so script doesn't crash).
  function createFallback(id, tag = "div") {
    let el = document.getElementById(id);
    if (!el) {
      el = document.createElement(tag);
      el.id = id;
      if (tag === "img") {
        el.alt = id;
      }
      document.body.appendChild(el);
    }
    return el;
  }
  const bg = backgroundEl || createFallback("background", "img");
  const char = characterEl || createFallback("char1", "img");
  const charName = characterNameEl || createFallback("character-name", "div");
  const dialogueText = dialogueTextEl || createFallback("dialogue-text", "div");
  const dialogueBox = dialogueBoxEl || createFallback("dialogue-box", "div");
  const nextButton = nextBtn || createFallback("next-btn", "button");
  if (!nextBtn) nextButton.textContent = "Next";

  /******************************
   * State variables
   ******************************/
  let currentScene = 0;
  let typing = false;
  let reiIsDead = false; // track Rei's fate
  let awaitingBattleResult = false;

  // Persistence key
  const SAVE_KEY = "anime_vn_save_v1";

  function saveState() {
    try {
      const state = {
        currentScene,
        reiIsDead,
        awaitingBattleResult,
        timestamp: Date.now()
      };
      localStorage.setItem(SAVE_KEY, JSON.stringify(state));
    } catch (e) {
      console.warn("Failed to save VN state:", e);
    }
  }

  function loadState() {
    try {
      const raw = localStorage.getItem(SAVE_KEY);
      if (!raw) return;
      const state = JSON.parse(raw);
      if (typeof state.currentScene === "number") {
        currentScene = Math.max(0, Math.min(state.currentScene, scenes.length - 1));
      }
      if (typeof state.reiIsDead === "boolean") reiIsDead = state.reiIsDead;
      if (typeof state.awaitingBattleResult === "boolean") awaitingBattleResult = state.awaitingBattleResult;
      console.log("Loaded VN state:", state);
    } catch (e) {
      console.warn("Failed to load VN state:", e);
    }
  }

  function clearSave() {
    try { localStorage.removeItem(SAVE_KEY); } catch (e) { /* ignore */ }
  }

  // safer setter that persists and runs scene
  function setSceneIndex(i) {
    currentScene = i;
    saveState();
    runScene(currentScene);
  }
 
  /******************************
   * Typing effect
   ******************************/
  async function typeText(element, text, speed = 30) {
    element.textContent = "";
    typing = true;
    for (let i = 0; i < text.length; i++) {
      if (!typing) {
        // If typing was cancelled, show full text immediately
        element.textContent = text;
        break;
      }
      element.textContent += text.charAt(i);
      await new Promise(r => setTimeout(r, speed));
    }
    typing = false;
    // persist after dialogue finishes (keeps last scene saved)
    saveState();
  }

  /******************************
   * Image loader with fade-in & error resilience
   ******************************/
  function setImage(el, src) {
    return new Promise((resolve) => {
      if (!el) return resolve(false);
      el.style.opacity = 0;
      // small timeout to ensure transition applies
      setTimeout(() => {
        el.style.transition = "opacity 0.4s ease";
      }, 10);
      const onLoadOrError = () => {
        try { el.style.opacity = 1; } catch (e) {}
        resolve(true);
      };
      el.onload = onLoadOrError;
      el.onerror = () => {
        console.warn("Image failed to load:", src);
        // fallback: still resolve so flow continues
        onLoadOrError();
      };
      el.src = src || "";
      // if src is empty, still resolve after tiny delay
      if (!src) setTimeout(() => resolve(false), 50);
    });
  }

  /******************************
   * Quiz / Battle implementation
   ******************************/
  // --- Question pools (expand as needed) ---
  const HIRAGANA_POOL = [
    { char: "あ", answer: "a" }, { char: "い", answer: "i" }, { char: "う", answer: "u" },
    { char: "え", answer: "e" }, { char: "お", answer: "o" }, { char: "か", answer: "ka" },
    { char: "き", answer: "ki" }, { char: "く", answer: "ku" }, { char: "け", answer: "ke" },
    { char: "こ", answer: "ko" }, { char: "さ", answer: "sa" }, { char: "し", answer: "shi" },
    { char: "す", answer: "su" }, { char: "せ", answer: "se" }, { char: "そ", answer: "so" }
  ];
  const KATAKANA_POOL = [
    { char: "ア", answer: "a" }, { char: "イ", answer: "i" }, { char: "ウ", answer: "u" },
    { char: "エ", answer: "e" }, { char: "オ", answer: "o" }, { char: "カ", answer: "ka" },
    { char: "キ", answer: "ki" }, { char: "ク", answer: "ku" }, { char: "ケ", answer: "ke" },
    { char: "コ", answer: "ko" }
  ];
  const KANJI_POOL = [
    { char: "日", answer: "にち / ひ" }, { char: "人", answer: "ひと" },
    { char: "水", answer: "みず" }, { char: "火", answer: "ひ" },
    { char: "山", answer: "やま" }, { char: "川", answer: "かわ" },
    { char: "木", answer: "き" }, { char: "金", answer: "きん" },
    { char: "土", answer: "つち" }, { char: "天", answer: "てん" }
  ];

  // --- small utilities ---
  function shuffle(arr) {
    const a = arr.slice();
    for (let i = a.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [a[i], a[j]] = [a[j], a[i]];
    }
    return a;
  }

  function showBloodSplash(x = window.innerWidth/2, y = window.innerHeight/2) {
    const bs = document.createElement("div");
    bs.className = "blood-splash";
    bs.style.left = `${x}px`;
    bs.style.top = `${y}px`;
    document.body.appendChild(bs);
    setTimeout(() => { try { bs.remove(); } catch (e) {} }, 1000);
  }

  function showFullDeathScreen(restartScene = 0) {
  if (overlay) overlay.style.display = "none";
  let f = document.getElementById("full-death-screen");
  if (!f) {
    f = document.createElement("div");
    f.id = "full-death-screen";
    Object.assign(f.style, {
      position: "fixed", inset: "0", background: "#000", color: "#fff",
      display: "flex", alignItems: "center", justifyContent: "center",
      flexDirection: "column", zIndex: 14000, padding: "24px", textAlign: "center"
    });
    const msg = document.createElement("div");
    msg.style.fontSize = "22px";
    msg.style.maxWidth = "900px";
    msg.style.marginBottom = "20px";
    msg.textContent = "You died, you let everyone die, you were not the chosen one after all...";
    f.appendChild(msg);
    const btn = document.createElement("button");
    btn.textContent = "Restart";
    Object.assign(btn.style, { padding: "12px 18px", borderRadius: "8px", cursor: "pointer" });
    btn.onclick = () => {
      clearSave();
      setSceneIndex(restartScene);
      f.style.display = "none";
    };
    f.appendChild(btn);
    document.body.appendChild(f);
  }
  f.style.display = "flex";
}

  /**
   * Reusable quiz function
   * questionPool: array of {char, answer}
   * numQuestions: number
   * timeLimitMs: ms per question
   * allowedMistakes: integer (allowed wrongs; fail if wrongs > allowedMistakes)
   * returns Promise<{passed:Boolean, wrongCount:Number}>
   */
  function quiz(questionPool, numQuestions = 5, timeLimitMs = 7000, allowedMistakes = 1) {
    return new Promise((resolve) => {
      overlay.innerHTML = "";
      overlay.style.display = "flex";
      overlay.style.alignItems = "center";
      overlay.style.justifyContent = "center";
      overlay.style.background = "rgba(6,2,2,0.86)";

      const modal = document.createElement("div");
      modal.className = "quiz-modal";
      overlay.appendChild(modal);

      const title = document.createElement("h3");
      title.textContent = "Quiz Challenge";
      modal.appendChild(title);

      const glyph = document.createElement("div");
      glyph.className = "quiz-char";
      modal.appendChild(glyph);

      const timerEl = document.createElement("div");
      timerEl.className = "quiz-timer";
      modal.appendChild(timerEl);

      const opts = document.createElement("div");
      opts.className = "quiz-opts";
      modal.appendChild(opts);

      const status = document.createElement("div");
      status.className = "quiz-status";
      modal.appendChild(status);

      const shuffledPool = shuffle(questionPool);
      let qCount = 0;
      let wrong = 0;
      let curTimer = null;

      function end(passed) {
        clearInterval(curTimer);
        overlay.style.display = "none";
        resolve({ passed: !!passed, wrongCount: wrong });
      }

      function nextQuestion() {
        if (qCount >= numQuestions) return end(true);
        // pick a correct from pool (rotate through shuffledPool to avoid repeats)
        const correct = shuffledPool[qCount % shuffledPool.length];
        // build distractors
        const other = shuffle(questionPool.filter(x => x !== correct)).slice(0, 3);
        const choices = shuffle([correct, ...other]);

        glyph.textContent = correct.char;
        opts.innerHTML = "";
        status.textContent = `Question ${qCount + 1}/${numQuestions} — Wrong: ${wrong}/${allowedMistakes}`;

        let timeLeft = Math.ceil(timeLimitMs / 1000);
        timerEl.textContent = `Time: ${timeLeft}s`;
        if (curTimer) clearInterval(curTimer);
        curTimer = setInterval(() => {
          timeLeft--;
          timerEl.textContent = `Time: ${timeLeft}s`;
          if (timeLeft <= 0) {
            clearInterval(curTimer);
            wrong++;
            showBloodSplash(window.innerWidth/2 + (Math.random()*120-60), window.innerHeight/2 + (Math.random()*60-30));
            if (wrong > allowedMistakes) return end(false);
            qCount++;
            setTimeout(nextQuestion, 350);
          }
        }, 1000);

        choices.forEach(ch => {
          const b = document.createElement("button");
          b.textContent = ch.answer;
          b.onclick = () => {
            clearInterval(curTimer);
            if (ch.answer === correct.answer) {
              qCount++;
              setTimeout(nextQuestion, 250);
            } else {
              wrong++;
              showBloodSplash(window.innerWidth/2 + (Math.random()*120-60), window.innerHeight/2 + (Math.random()*60-30));
              if (wrong > allowedMistakes) return end(false);
              qCount++;
              setTimeout(nextQuestion, 350);
            }
          };
          opts.appendChild(b);
        });
      }

      // start quiz
      nextQuestion();
    });
  }

  /**
   * startBattle replaced to run real quiz per boss rules.
   * sinFileName: string like "gluttony.png"
   */
  async function startBattle(sinFileName, meta = {}) 
  {
    awaitingBattleResult = true;
    saveState();

    // determine boss key
    const boss = (sinFileName || "").toLowerCase();

    // default parameters
    let pool = HIRAGANA_POOL;
    let questions = 5;
    let timePerQ = 7000;
    let allowedMistakes = 1;

    // Boss rules
    if (boss.includes("gluttony") || boss.includes("greed") || boss.includes("sloth") || boss.includes("envy")) {
      // Bosses 1-4: Hiragana, 5 questions, 7s, allowedMistakes = 1 (fail if >1 wrong)
      pool = HIRAGANA_POOL;
      questions = 5;
      timePerQ = 7000;
      allowedMistakes = 1;
    } else if (boss.includes("wrath") || boss.includes("pride") || boss.includes("lust")) {
      // Bosses 5-7: mix hiragana+katakana, 5q, 5s, allowedMistakes = 2 (die if >2)
      pool = shuffle(HIRAGANA_POOL.concat(KATAKANA_POOL));
      questions = 5;
      timePerQ = 5000;
      allowedMistakes = 2;
    } else if (boss.includes("final_boss") || meta.final || boss.includes("kyousuke")) {
      // Final boss: Kanji only, 10q, allowedMistakes = 2
      pool = KANJI_POOL;
      questions = 10;
      timePerQ = 6000;
      allowedMistakes = 2;
    }

    const result = await quiz(pool, questions, timePerQ, allowedMistakes);
    awaitingBattleResult = false;
    saveState();

    
if (result.passed) {
      // advance story
      advanceSceneAfterBattle(true, meta);
      return;
    }

    // FAILURE handling
    // Boss 1–4: reset to story beginning
    if (boss.includes("gluttony") || boss.includes("greed") || boss.includes("sloth") || boss.includes("envy")) {
      showFullDeathScreen(0);
      return;
    }

    // Boss 5–7: restart from previous boss
    if (boss.includes("wrath") || boss.includes("pride") || boss.includes("lust")) {
      const prevScene = Math.max(0, currentScene - 1);
      showFullDeathScreen(prevScene);
      return;
    }

    // Final Boss: restart from beginning only
    if (boss.includes("final_boss") || meta.final || boss.includes("kyousuke")) {
      showFullDeathScreen(0);
      return;
    }
  }

  // advanceSceneAfterBattle: keep simple, moves to next scene on success
  function advanceSceneAfterBattle(won, meta = {}) {
    if (won) {
      setTimeout(() => setSceneIndex(currentScene + 1), 400);
    } else {
      // failures handled inside startBattle
    }
  }

  /******************************
   * Core: show/run a scene index
   ******************************/
  async function runScene(index) {
    // guard
    if (index < 0 || index >= scenes.length) {
      console.log("No more scenes.");
      dialogueText.textContent = "The End.";
      nextButton.style.display = "none";
      return;
    }

    const scene = scenes[index];
    console.log("Running scene", index, scene);

    // If Rei died previously and scene tries to show Rei, replace with no-character or corpse state
    if (reiIsDead && scene.character && scene.character.includes("Rei")) {
      // hide Rei character for rest of scenes (unless it's a flashback)
      await setImage(char, ""); // clear
    } else {
      await setImage(bg, scene.background || "");
      // If scene hides character (used when Rei dies), handle it
      if (scene.meta && scene.meta.hideCharacter) {
        // Don't show char
        await setImage(char, "");
      } else {
        await setImage(char, scene.character || "");
      }
    }

    // If the scene marks Rei's death, set flag
    if (scene.meta && scene.meta.reiDead) {
      reiIsDead = true;
      saveState();
    }

    // Spawn All: you may want to show all characters (this requires HTML to support multiple char slots)
    if (scene.meta && scene.meta.spawnAll) {
      // Best-effort: if your HTML has other img slots like #char2, #char3, #char4, show them; else we just change main char to blank
      const char2 = document.getElementById("char2");
      const char3 = document.getElementById("char3");
      const char4 = document.getElementById("char4");
      if (char2) await setImage(char2, "assets/Kyousuke/Kyousuke.png");
      if (char3) await setImage(char3, "assets/Hinami/Hinami_worried.png");
      if (char4) await setImage(char4, "assets/Rei/Rei.png");
    }

    // Show name with fade (best-effort)
    charName.style.opacity = 0;
    charName.textContent = scene.characterName || "";
    setTimeout(() => { charName.style.transition = "opacity 0.25s ease"; charName.style.opacity = 1; }, 50);

    // If scene is a battle-type, show sin dialogue then launch battle
    if (scene.meta && scene.meta.type === "battle") {
      // First show the sin speaking (done by the normal dialogue typing)
      await typeText(dialogueText, scene.dialogue || "");
      // THEN launch the placeholder quiz/battle UI
      // Determine sin filename from meta or from character path
      let sinFile = scene.meta.sin || null;
      if (!sinFile && scene.character) {
        const match = String(scene.character).match(/([^/]+\.png)$/i);
        sinFile = match ? match[1] : null;
      }
      // Launch battle placeholder
      startBattle(sinFile || "unknown.png", { final: !!scene.meta.final, sinName: scene.characterName });
      // Wait until overlay is closed and awaitingBattleResult is false.
      // The overlay handlers will call advanceSceneAfterBattle which increments currentScene and calls runScene again.
      // So we should not auto-advance here. Just set a flag and return.
      return;
    }

    // If it's a "manipulate" scene (Lust convincing), just play dialogue
    if (scene.meta && scene.meta.type === "manipulate") {
      // show text and then continue normally
      await typeText(dialogueText, scene.dialogue || "");
      return;
    }

    // For action / ending / normal dialogues:
    await typeText(dialogueText, scene.dialogue || "");
  }

  /******************************
   * Next button handler
   ******************************/
  nextButton.addEventListener("click", async () => {
    // If a battle overlay is active, don't progress (player must use simulate buttons)
    if (overlay.style.display === "flex" || awaitingBattleResult) {
      // Keep the overlay active — do nothing. (The overlay provides its own buttons.)
      return;
    }

    if (typing) {
      // if typing, finish it immediately
      typing = false;
      const scene = scenes[currentScene];
      dialogueText.textContent = scene ? scene.dialogue : "";
      return;
    }

    // Advance to next scene
    if (currentScene + 1 < scenes.length) {
      setSceneIndex(currentScene + 1);
    } else {
      dialogueText.textContent = "The End.";
      nextButton.style.display = "none";
      saveState();
    }
  });

  /******************************
   * Start the VN
   ******************************/
  // Load save (if any) and start at saved scene
  loadState();
  // If we were awaiting a battle when saved, re-run the scene and battle overlay will show.
  runScene(currentScene);

  /******************************
   * Restart button (clear save + restart)
  *****
    * Helpful dev/test functions exposed on window (optional)
    ******************************/
   window._vn = {
    goToScene(i) { setSceneIndex(i); },
    simulateBattleWin() { advanceSceneAfterBattle(true, {}); },
    simulateBattleLose() { advanceSceneAfterBattle(false, {}); },
    isReiDead() { return reiIsDead; },
    saveState,
    loadState,
    clearSave
   };

   console.log("Visual Novel engine loaded. Scenes:", scenes.length);
 });
