// Shared helpers
const STORAGE_KEYS = {
  USERNAME: "sortify_username",
  SCORES: "sortify_scores",
  RANKING: "sortify_ranking",
};

function loadJSON(key, defaultValue) {
  try {
    const raw = localStorage.getItem(key);
    return raw ? JSON.parse(raw) : defaultValue;
  } catch {
    return defaultValue;
  }
}

function saveJSON(key, value) {
  try {
    localStorage.setItem(key, JSON.stringify(value));
  } catch {
    // ignore quota errors in this simple demo
  }
}

function getCurrentUsername() {
  return localStorage.getItem(STORAGE_KEYS.USERNAME) || null;
}

function updateScores(partial) {
  const current = loadJSON(STORAGE_KEYS.SCORES, {});
  const username = getCurrentUsername() || "Guest";
  const userScores = current[username] || {
    bestQuiz: 0,
    bestDrag: 0,
    bestTimed: 0,
  };
  const merged = { ...userScores, ...partial };
  current[username] = merged;
  saveJSON(STORAGE_KEYS.SCORES, current);
  return merged;
}

// Accordion logic (Learn page)
document.addEventListener("click", (e) => {
  const header = e.target.closest(".accordion-header");
  if (!header) return;
  const item = header.parentElement;
  const body = item.querySelector(".accordion-body");
  const isOpen = item.classList.contains("open");
  if (isOpen) {
    body.style.maxHeight = "0px";
    item.classList.remove("open");
    header.querySelector(".accordion-toggle").textContent = "+";
  } else {
    body.style.maxHeight = body.scrollHeight + "px";
    item.classList.add("open");
    header.querySelector(".accordion-toggle").textContent = "−";
  }
});
// Fix header positioning: measure actual header height and apply to body
function fixHeaderPosition() {
  const header = document.querySelector('.site-header');
  if (!header) return;
  const headerHeight = header.offsetHeight;
  document.documentElement.style.setProperty('--site-header-height', headerHeight + 'px');
  document.body.style.paddingTop = headerHeight + 'px';
}


// Highlight current page in nav menu
function highlightCurrentNavLink() {
  const links = Array.from(document.querySelectorAll('.nav-link'));
  // Resolve current pathname basename (strip trailing slash)
  const currentPath = (window.location.pathname || '/').replace(/\/$/, '');
  const currentBase = decodeURIComponent(currentPath.split('/').pop() || 'index.html');

  // Clear any existing active class first
  links.forEach((l) => l.classList.remove('active'));

  // Find the first link whose resolved pathname basename matches current page
  let matched = null;
  for (const link of links) {
    // Resolve the absolute URL of the link using the page origin
    let href = link.getAttribute('href') || '';
    try {
      const url = new URL(href, window.location.origin);
      const linkPath = url.pathname.replace(/\/$/, '');
      const linkBase = decodeURIComponent(linkPath.split('/').pop() || 'index.html');
      if (linkBase === currentBase) {
        matched = link;
        break;
      }
    } catch (e) {
      // fallback simple compare
      const hrefBase = (href + '').split('/').pop().split('?')[0].split('#')[0] || '';
      if (hrefBase === currentBase) {
        matched = link;
        break;
      }
    }
  }

  if (matched) matched.classList.add('active');

  // Add click feedback handler once per link (avoid duplicates)
  links.forEach((link) => {
    if (link.dataset.listenerAttached) return;
    link.addEventListener('click', () => {
      links.forEach((l) => l.classList.remove('active'));
      link.classList.add('active');
    });
    link.dataset.listenerAttached = '1';
  });
}

// Initialize per-page features on DOMContentLoaded
document.addEventListener("DOMContentLoaded", () => {
  highlightCurrentNavLink();
    fixHeaderPosition();
  initQuizGame();
  initDragGame();
  initTimedGame();
  initGameSelection();
  initProfile();
  initRecognitionTool();
  initBackToTop();
  initNavToggle();
  
});

// Recalculate header height on window resize and load
window.addEventListener('resize', fixHeaderPosition);
window.addEventListener('load', fixHeaderPosition);

// Mobile nav toggle
function initNavToggle() {
  const toggles = document.querySelectorAll('.nav-toggle');
  toggles.forEach(btn => {
    btn.addEventListener('click', () => {
      const nav = btn.nextElementSibling;
      if (!nav) return;
      nav.classList.toggle('open');
    });
  });
}

// Knowledge Test
function initQuizGame() {
  const container = document.getElementById("quiz-container");
  const submitBtn = document.getElementById("quiz-submit");
  const resultEl = document.getElementById("quiz-result");
  if (!container || !submitBtn || !resultEl) return;

  // Pool of 50 prepared questions
  const baseQuestions = [
    {
      text: "Where should an empty plastic bottle go?",
      options: ["General waste bin", "Plastic recycling bin", "Organic compost bin"],
      correctIndex: 1,
    },
    {
      text: "Where should an empty glass bottle go?",
      options: ["Glass recycling bin", "Paper recycling bin", "Organic bin"],
      correctIndex: 0,
    },
    {
      text: "What should you do before recycling a metal can?",
      options: ["Fill it with water", "Crush it and leave food inside", "Rinse it and remove food"],
      correctIndex: 2,
    },
    {
      text: "What type of waste are fruit peels?",
      options: ["Plastic", "Organic", "Hazardous"],
      correctIndex: 1,
    },
    {
      text: "Where should used batteries be taken?",
      options: ["Hazardous waste collection point", "Organic bin", "Plastic bin"],
      correctIndex: 0,
    },
    {
      text: "Where should clean cardboard boxes go?",
      options: ["Paper recycling bin", "Glass bin", "Organic bin"],
      correctIndex: 0,
    },
    {
      text: "Where should old newspapers go?",
      options: ["Paper recycling bin", "Plastic bin", "Hazardous waste"],
      correctIndex: 0,
    },
    {
      text: "Where does a banana peel belong?",
      options: ["Metal bin", "Organic / food waste bin", "Glass bin"],
      correctIndex: 1,
    },
    {
      text: "Where should a broken phone go?",
      options: ["Hazardous / electronics collection", "Metal bin", "Glass bin"],
      correctIndex: 0,
    },
    {
      text: "Where should a clean metal lid from a jar go?",
      options: ["Metal recycling bin", "Glass bin", "Organic bin"],
      correctIndex: 0,
    },
    {
      text: "Where should a plastic shopping bag usually go?",
      options: ["Plastic recycling or store drop‑off", "Glass bin", "Organic bin"],
      correctIndex: 0,
    },
    {
      text: "Where should a greasy pizza box go?",
      options: ["Paper recycling bin", "Organic or general waste (check rules)", "Glass bin"],
      correctIndex: 1,
    },
    {
      text: "Where should a clear glass jar for jam go?",
      options: ["Glass recycling bin", "Metal bin", "Paper bin"],
      correctIndex: 0,
    },
    {
      text: "Where should a metal fork go?",
      options: ["Metal recycling / scrap metal", "Organic bin", "Paper bin"],
      correctIndex: 0,
    },
    {
      text: "Where should expired medicine go?",
      options: ["Back to a pharmacy or hazardous collection", "Organic bin", "Plastic bin"],
      correctIndex: 0,
    },
    {
      text: "Where should a plastic yogurt cup go after rinsing?",
      options: ["Plastic recycling bin", "Organic bin", "Glass bin"],
      correctIndex: 0,
    },
    {
      text: "Where should clean paper envelopes go?",
      options: ["Paper recycling bin", "Glass bin", "Organic bin"],
      correctIndex: 0,
    },
    {
      text: "Where should tea bags without plastic go?",
      options: ["Organic / food waste bin", "Metal bin", "Glass bin"],
      correctIndex: 0,
    },
    {
      text: "Where should broken glass cups go?",
      options: ["Follow local rules for non‑bottle glass", "Paper recycling bin", "Organic bin"],
      correctIndex: 0,
    },
    {
      text: "Where should old paint cans with paint inside go?",
      options: ["Hazardous waste collection point", "Metal bin", "Glass bin"],
      correctIndex: 0,
    },
    {
      text: "Where should aluminum foil that is clean and not greasy go?",
      options: ["Metal recycling bin", "Paper bin", "Organic bin"],
      correctIndex: 0,
    },
    {
      text: "Where should a paper coffee cup with plastic lining usually go?",
      options: ["Check local rules, often general waste", "Glass bin", "Metal bin"],
      correctIndex: 0,
    },
    {
      text: "Where should a cardboard egg carton go if it is clean?",
      options: ["Paper recycling bin", "Metal bin", "Glass bin"],
      correctIndex: 0,
    },
    {
      text: "Where should orange peels go?",
      options: ["Organic / food waste bin", "Glass bin", "Plastic bin"],
      correctIndex: 0,
    },
    {
      text: "Where should food left on a plate go?",
      options: ["Organic / food waste bin", "Paper bin", "Metal bin"],
      correctIndex: 0,
    },
    {
      text: "Where should a plastic toy usually go when it is broken?",
      options: ["General waste or special collection", "Glass bin", "Paper bin"],
      correctIndex: 0,
    },
    {
      text: "Where should garden leaves and grass clippings go?",
      options: ["Organic / green waste bin", "Glass bin", "Plastic bin"],
      correctIndex: 0,
    },
    {
      text: "Where should a fluorescent light tube go?",
      options: ["Hazardous waste collection point", "Glass recycling bin", "Paper bin"],
      correctIndex: 0,
    },
    {
      text: "Where should cooking oil from a pan go?",
      options: ["Collect and take to special collection", "Pour into sink", "Organic bin"],
      correctIndex: 0,
    },
    {
      text: "Where should a tin can of beans go after rinsing?",
      options: ["Metal recycling bin", "Paper bin", "Organic bin"],
      correctIndex: 0,
    },
    {
      text: "Where should a paper milk carton usually go?",
      options: ["Check local rules, often with cartons or paper", "Metal bin", "Organic bin"],
      correctIndex: 0,
    },
    {
      text: "Where should an empty glass perfume bottle go?",
      options: ["Glass recycling bin", "Metal bin", "Organic bin"],
      correctIndex: 0,
    },
    {
      text: "Where should a plastic food tray go after it is rinsed?",
      options: ["Plastic recycling bin", "Paper bin", "Glass bin"],
      correctIndex: 0,
    },
    {
      text: "Where should a used paper tissue usually go?",
      options: ["General waste or organic (check rules)", "Paper recycling bin", "Glass bin"],
      correctIndex: 0,
    },
    {
      text: "Where should an empty aerosol deodorant can go?",
      options: ["Check local rules, usually metal or special collection", "Glass bin", "Organic bin"],
      correctIndex: 0,
    },
    {
      text: "Where should coffee grounds from a filter go?",
      options: ["Organic / food waste bin", "Glass bin", "Plastic bin"],
      correctIndex: 0,
    },
    {
      text: "Where should a clean glass sauce jar go?",
      options: ["Glass recycling bin", "Metal bin", "Paper bin"],
      correctIndex: 0,
    },
    {
      text: "Where should a plastic bottle cap go if your area accepts it?",
      options: ["Plastic recycling bin", "Metal bin", "Organic bin"],
      correctIndex: 0,
    },
    {
      text: "Where should a small electronic device like earbuds go?",
      options: ["Electronics / hazardous collection", "Organic bin", "Glass bin"],
      correctIndex: 0,
    },
    {
      text: "Where should clean office paper go?",
      options: ["Paper recycling bin", "Glass bin", "Organic bin"],
      correctIndex: 0,
    },
    {
      text: "Where should shells from nuts (like peanuts) go?",
      options: ["Organic / food waste bin", "Glass bin", "Metal bin"],
      correctIndex: 0,
    },
    {
      text: "Where should an empty plastic shampoo bottle go after rinsing?",
      options: ["Plastic recycling bin", "Paper bin", "Organic bin"],
      correctIndex: 0,
    },
    {
      text: "Where should an empty glass ketchup bottle go?",
      options: ["Glass recycling bin", "Metal bin", "Organic bin"],
      correctIndex: 0,
    },
    {
      text: "Where should aluminum drink cans go?",
      options: ["Metal recycling bin", "Organic bin", "Paper bin"],
      correctIndex: 0,
    },
    {
      text: "Where should a plastic wrapper that is hard to recycle often go?",
      options: ["General waste (if no special program)", "Glass bin", "Paper bin"],
      correctIndex: 0,
    },
    {
      text: "Where should a cardboard tube from toilet paper go?",
      options: ["Paper recycling bin", "Metal bin", "Organic bin"],
      correctIndex: 0,
    },
    {
      text: "Where should egg shells usually go?",
      options: ["Organic / food waste bin", "Glass bin", "Paper bin"],
      correctIndex: 0,
    },
    {
      text: "Where should a plastic bottle with liquid still inside go?",
      options: ["Empty and then recycle as plastic", "Directly in glass bin", "Leave it in general waste without emptying"],
      correctIndex: 0,
    },
  ];

  // Shuffle base questions and take 10 random ones for this test
  const questions = baseQuestions.slice();
  for (let i = questions.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [questions[i], questions[j]] = [questions[j], questions[i]];
  }
  questions.splice(10); // keep only first 10

  let currentIndex = 0;
  let correctCount = 0;

  function renderQuestion() {
    const q = questions[currentIndex];
    container.innerHTML = "";
    const block = document.createElement("div");
    block.className = "quiz-question";
    block.innerHTML = `
      <p><strong>Question ${currentIndex + 1} of ${questions.length}</strong></p>
      <p>${q.text}</p>
      ${q.options
        .map(
          (opt, i) => `
        <label class="quiz-option">
          <input type="radio" name="q-current" value="${i}" />
          <span>${opt}</span>
        </label>`
        )
        .join("")}
    `;
    container.appendChild(block);
    submitBtn.textContent =
      currentIndex === questions.length - 1 ? "Show result" : "Next question";
  }

  renderQuestion();

  submitBtn.addEventListener("click", () => {
    const selected = container.querySelector(
      'input[name="q-current"]:checked'
    );
    if (!selected) {
      resultEl.textContent = "Please choose an answer before continuing.";
      return;
    }
    const q = questions[currentIndex];
    if (Number(selected.value) === q.correctIndex) {
      correctCount += 1;
    }
    currentIndex += 1;

    if (currentIndex < questions.length) {
      resultEl.textContent = "";
      renderQuestion();
    } else {
      const scorePercent = Math.round(
        (correctCount / questions.length) * 100
      );
      resultEl.textContent = `🎆 You scored ${correctCount} / ${questions.length} (${scorePercent}%). Great job!`;
      // show result box (was hidden initially)
      resultEl.classList.remove('hidden');

      const updated = updateScores({
        bestQuiz: Math.max(
          loadJSON(STORAGE_KEYS.SCORES, {})[getCurrentUsername() || "Guest"]
            ?.bestQuiz || 0,
          scorePercent
        ),
      });

      updateRanking(getCurrentUsername() || "Guest", updated.bestQuiz);
      // Persist to Firebase if available and user is signed in
      try {
        const user = window.auth?.currentUser || (window.firebase && window.firebase.auth?.currentUser);
        if (user && window.firebase && window.firebase.updateDoc) {
          // call updateStats to update Firestore fields and achievements
          updateStats(user, 'quiz', scorePercent);
        }
      } catch (e) {
        console.error('Failed to update firebase stats for quiz', e);
      }
    }
  });
}

function updateRanking(username, bestQuizScore) {
  let ranking = loadJSON(STORAGE_KEYS.RANKING, []);
  const existingIndex = ranking.findIndex((r) => r.username === username);
  if (existingIndex >= 0) {
    ranking[existingIndex].bestQuiz = bestQuizScore;
  } else {
    ranking.push({ username, bestQuiz: bestQuizScore });
  }
  ranking.sort((a, b) => b.bestQuiz - a.bestQuiz);
  saveJSON(STORAGE_KEYS.RANKING, ranking);
}

// Drag and Drop Game
function initDragGame() {
  const container = document.getElementById("drag-items");
  const bins = document.querySelectorAll(".drop-bin");
  const resetBtn = document.getElementById("drag-reset");
  const resultEl = document.getElementById("drag-result");
  if (!container || !resetBtn || !resultEl) return;

  const itemsData = [
    { label: "Water bottle", type: "plastic" },
    { label: "Newspaper", type: "paper" },
    { label: "Apple core", type: "organic" },
    { label: "Glass jar", type: "glass" },
    { label: "Cardboard box", type: "paper" },
    { label: "Yogurt cup", type: "plastic" },
  ];

  function renderItems() {
    container.innerHTML = "";
    itemsData.forEach((item, idx) => {
      const el = document.createElement("div");
      el.className = "drag-item";
      el.textContent = item.label;
      el.draggable = true;
      el.dataset.type = item.type;
      el.dataset.index = idx.toString();
      container.appendChild(el);
    });
  }

  renderItems();

  let correctDrops = 0;

  document.addEventListener("dragstart", (e) => {
    const target = e.target;
    if (target && target.classList.contains("drag-item")) {
      e.dataTransfer.setData("text/plain", target.dataset.type || "");
      e.dataTransfer.effectAllowed = "move";
    }
  });

  bins.forEach((bin) => {
    bin.addEventListener("dragover", (e) => {
      e.preventDefault();
      bin.classList.add("over");
    });
    bin.addEventListener("dragleave", () => {
      bin.classList.remove("over");
    });
    bin.addEventListener("drop", (e) => {
      e.preventDefault();
      bin.classList.remove("over");
      const type = e.dataTransfer.getData("text/plain");
      const expected = bin.dataset.bin;
      if (!type) return;
      const dragged = document.querySelector(
        `.drag-item[data-type="${CSS.escape(type)}"]`
      );
      if (!dragged) return;
      dragged.remove();
      if (type === expected) {
        correctDrops += 1;
        resultEl.textContent = `Nice! You sorted ${correctDrops} correctly so far.`;
      } else {
        resultEl.textContent =
          "Oops, that item does not belong in this bin. Keep trying!";
      }
      if (!container.children.length) {
        resultEl.textContent += " 🎆 All items sorted! Excellent work!";
        resultEl.classList.remove('hidden');
        updateScores({
          bestDrag: Math.max(
            loadJSON(STORAGE_KEYS.SCORES, {})[
              getCurrentUsername() || "Guest"
            ]?.bestDrag || 0,
            correctDrops
          ),
        });
        // Persist drag results to Firebase if available
        try {
          const user = window.auth?.currentUser || (window.firebase && window.firebase.auth?.currentUser);
          if (user && window.firebase && window.firebase.updateDoc) {
            updateStats(user, 'drag', correctDrops);
          }
        } catch (e) {
          console.error('Failed to update firebase stats for drag', e);
        }
      }
    });
  });

  resetBtn.addEventListener("click", () => {
    correctDrops = 0;
    renderItems();
    resultEl.textContent = "Items reset. Try again!";
    resultEl.classList.remove('hidden');
  });
}

// Timed Challenge
function initTimedGame() {
  const startBtn = document.getElementById("timed-start");
  const itemEl = document.getElementById("timed-item");
  const scoreEl = document.getElementById("timed-score");
  const timeEl = document.getElementById("time-remaining");
  const resultEl = document.getElementById("timed-result");
  const choiceButtons = document.querySelectorAll(".timed-choice");
  if (!startBtn || !itemEl || !scoreEl || !timeEl || !resultEl) return;

  const items = [
    { label: "Plastic bottle", bin: "plastic" },
    { label: "Newspaper", bin: "paper" },
    { label: "Metal can", bin: "metal" },
    { label: "Glass bottle", bin: "glass" },
    { label: "Banana peel", bin: "organic" },
    { label: "Broken phone", bin: "hazardous" },
  ];

  let currentItem = null;
  let timeLeft = 30;
  let score = 0;
  let timerId = null;
  let active = false;

  function nextItem() {
    currentItem = items[Math.floor(Math.random() * items.length)];
    itemEl.textContent = currentItem.label;
  }

  function endGame() {
    active = false;
    clearInterval(timerId);
    timerId = null;
    resultEl.textContent = `🎆 Time's up! You scored ${score} points. Well done!`;
    resultEl.classList.remove('hidden');
    const updated = updateScores({
      bestTimed: Math.max(
        loadJSON(STORAGE_KEYS.SCORES, {})[getCurrentUsername() || "Guest"]
          ?.bestTimed || 0,
        score
      ),
    });
    // timed game does not affect ranking directly (quiz only)
    // Persist timed result to Firebase if available
    try {
      const user = window.auth?.currentUser || (window.firebase && window.firebase.auth?.currentUser);
      if (user && window.firebase && window.firebase.updateDoc) {
        updateStats(user, 'timed', score);
      }
    } catch (e) {
      console.error('Failed to update firebase stats for timed game', e);
    }
  }

  startBtn.addEventListener("click", () => {
    if (active) return;
    active = true;
    timeLeft = 30;
    score = 0;
    scoreEl.textContent = "0";
    timeEl.textContent = String(timeLeft);
    resultEl.textContent = "";
    nextItem();
    timerId = setInterval(() => {
      timeLeft -= 1;
      timeEl.textContent = String(timeLeft);
      if (timeLeft <= 0) {
        endGame();
      }
    }, 1000);
  });

  choiceButtons.forEach((btn) => {
    btn.addEventListener("click", () => {
      if (!active || !currentItem) return;
      const chosen = btn.dataset.bin;
      if (chosen === currentItem.bin) {
        score += 1;
        scoreEl.textContent = String(score);
      }
      nextItem();
    });
  });
}

// Game selection (Games page)
function initGameSelection() {
  const buttons = document.querySelectorAll(".game-select-btn");
  if (!buttons.length) return;

  const quizSection = document.getElementById("quiz-game");
  const dragSection = document.getElementById("drag-game");
  const timedSection = document.getElementById("timed-game");
  const sections = {
    quiz: quizSection,
    drag: dragSection,
    timed: timedSection,
  };

  buttons.forEach((btn) => {
    btn.addEventListener("click", () => {
      const game = btn.dataset.game;
      Object.values(sections).forEach((sec) => {
        if (sec) sec.classList.add("hidden");
      });
      Object.keys(sections).forEach((key) => {
        if (key === game && sections[key]) {
          sections[key].classList.remove("hidden");
        }
      });
    });
  });
}

// Profile page
function initProfile() {
  const usernameInput = document.getElementById("username-input");
  const signinBtn = document.getElementById("signin-btn");
  const signinMsg = document.getElementById("signin-message");
  const profileDetails = document.getElementById("profile-details");
  const signinCard = document.getElementById("profile-signin-card");
  const profileUser = document.getElementById("profile-username");
  const bestQuizEl = document.getElementById("profile-best-quiz");
  const bestDragEl = document.getElementById("profile-best-drag");
  const bestTimedEl = document.getElementById("profile-best-timed");
  const rankingList = document.getElementById("ranking-list");
  const achievementList = document.getElementById("achievement-list");

  if (
    !usernameInput ||
    !signinBtn ||
    !signinMsg ||
    !profileDetails ||
    !profileUser ||
    !bestQuizEl ||
    !bestDragEl ||
    !bestTimedEl ||
    !rankingList ||
    !achievementList
  ) {
    return;
  }

  function refreshProfile() {
    const username = getCurrentUsername() || "Guest";
    profileUser.textContent = username;
    const allScores = loadJSON(STORAGE_KEYS.SCORES, {});
    const userScores = allScores[username] || {
      bestQuiz: 0,
      bestDrag: 0,
      bestTimed: 0,
    };
    bestQuizEl.textContent = userScores.bestQuiz;
    bestDragEl.textContent = userScores.bestDrag;
    bestTimedEl.textContent = userScores.bestTimed;

    const ranks = loadJSON(STORAGE_KEYS.RANKING, []);
    rankingList.innerHTML = "";
    ranks.forEach((r, index) => {
      const li = document.createElement("li");
      li.textContent = `${index + 1}. ${r.username} — ${r.bestQuiz}%`;
      rankingList.appendChild(li);
    });

    achievementList.innerHTML = "";
    const achievements = [];
    if (userScores.bestQuiz >= 60) achievements.push("Recycling Rookie (60%+ quiz)");
    if (userScores.bestQuiz >= 80) achievements.push("Sorting Pro (80%+ quiz)");
    if (userScores.bestQuiz === 100) achievements.push("Waste Wizard (100% quiz)");
    if (userScores.bestTimed >= 10) achievements.push("Speed Sorter (10+ timed points)");
    if (userScores.bestDrag >= 4) achievements.push("Bin Master (4+ correct drags)");

    if (!achievements.length) {
      const li = document.createElement("li");
      li.textContent = "Play some games to unlock achievements!";
      achievementList.appendChild(li);
    } else {
      achievements.forEach((a) => {
        const li = document.createElement("li");
        li.textContent = a;
        achievementList.appendChild(li);
      });
    }
  }

  const storedUser = getCurrentUsername();
  if (storedUser) {
    usernameInput.value = storedUser;
    profileDetails.classList.remove("hidden");
    if (signinCard) signinCard.classList.add("hidden");
    refreshProfile();
  } else {
    profileDetails.classList.add("hidden");
    if (signinCard) signinCard.classList.remove("hidden");
  }

  // signin button handled by global BUTTON LOGIC to centralize behavior
}

// Recognition tool
function initRecognitionTool() {
  const uploadInput = document.getElementById("waste-image");
  const cameraInput = document.getElementById("waste-camera");
  const manualSelect = document.getElementById("manual-type");
  const setApiKeyBtn = document.getElementById("set-api-key-btn");
  const aiSuggestBtn = document.getElementById("ai-suggest-btn");
  const aiSuggestionsEl = document.getElementById("ai-suggestions");
  const methodRadios = document.querySelectorAll('input[name="method"]');
  const recognizeBtn = document.getElementById("recognize-btn");
  const previewEl = document.getElementById("image-preview");
  const resultEl = document.getElementById("recognition-result");
  const methodUploadPanel = document.getElementById("method-upload");
  const methodCameraPanel = document.getElementById("method-camera");
  const methodTypePanel = document.getElementById("method-type");

  if (
    !uploadInput ||
    !cameraInput ||
    !manualSelect ||
    !methodRadios.length ||
    !recognizeBtn ||
    !previewEl ||
    !resultEl ||
    !methodUploadPanel ||
    !methodCameraPanel ||
    !methodTypePanel
  ) {
    return;
  }

  function updatePreviewFromFile(file) {
    if (!file) {
      previewEl.textContent = "No image selected";
      return;
    }
    const reader = new FileReader();
    reader.onload = (e) => {
      previewEl.innerHTML = `<img src="${e.target.result}" alt="Selected waste image" />`;
    };
    reader.readAsDataURL(file);
  }

  uploadInput.addEventListener("change", () => {
    const file = uploadInput.files && uploadInput.files[0];
    updatePreviewFromFile(file);
    if (file) previewEl.classList.remove('hidden');
  });

  cameraInput.addEventListener("change", () => {
    const file = cameraInput.files && cameraInput.files[0];
    updatePreviewFromFile(file);
    if (file) previewEl.classList.remove('hidden');
  });

  methodRadios.forEach((radio) => {
    radio.addEventListener("change", () => {
      const value = radio.value;
      methodUploadPanel.classList.toggle("hidden", value !== "upload");
      methodCameraPanel.classList.toggle("hidden", value !== "camera");
      methodTypePanel.classList.toggle("hidden", value !== "type");
      resultEl.textContent =
        "Provide input for the selected method and click “Show suggestion”.";
      // hide preview until a file is chosen for upload or camera
      if (value !== 'upload' && value !== 'camera') {
        previewEl.classList.add('hidden');
      }
    });
  });

  function classify(text) {
    const t = text.toLowerCase();
    if (t.includes("bottle") && t.includes("glass")) {
      return "glass";
    }
    if (t.includes("bottle") || t.includes("plastic")) {
      return "plastic";
    }
    if (t.includes("paper") || t.includes("cardboard") || t.includes("box")) {
      return "paper";
    }
    if (t.includes("can") || t.includes("metal") || t.includes("tin")) {
      return "metal";
    }
    if (
      t.includes("food") ||
      t.includes("banana") ||
      t.includes("apple") ||
      t.includes("scraps") ||
      t.includes("peel")
    ) {
      return "organic";
    }
    if (
      t.includes("battery") ||
      t.includes("phone") ||
      t.includes("electronics") ||
      t.includes("chemical")
    ) {
      return "hazardous";
    }
    return "unknown";
  }

  function binMessage(type) {
    switch (type) {
      case "plastic":
        return "This seems to be plastic → put it in the plastic recycling bin.";
      case "paper":
        return "This seems to be paper or cardboard → put it in the paper recycling bin.";
      case "glass":
        return "This seems to be glass → put it in the glass recycling bin.";
      case "metal":
        return "This seems to be metal → put it in the metal recycling bin.";
      case "organic":
        return "This seems to be organic waste → put it in the organic / compost bin.";
      case "hazardous":
        return "This seems to be hazardous waste → take it to a special hazardous waste collection point.";
      default:
        return "Not sure what this is. Ask your local recycling guide or an adult for help.";
    }
  }

  recognizeBtn.addEventListener("click", () => {
    const selectedMethod = Array.from(methodRadios).find((r) => r.checked);
    if (!selectedMethod) {
      resultEl.textContent =
        "Please select one method first (upload photo, take photo, or choose type).";
      return;
    }

    const method = selectedMethod.value;
    let description = "";

    if (method === "upload") {
      const file = uploadInput.files && uploadInput.files[0];
      if (!file) {
        resultEl.textContent = "Please upload a photo before requesting a suggestion.";
        return;
      }
      description = "photo of a waste item";
    } else if (method === "camera") {
      const file = cameraInput.files && cameraInput.files[0];
      if (!file) {
        resultEl.textContent = "Please take a photo before requesting a suggestion.";
        return;
      }
      description = "camera photo of a waste item";
    } else if (method === "type") {
      const manual = manualSelect.value;
      if (!manual) {
        resultEl.textContent = "Please choose an item type from the list.";
        return;
      }
      description = manual;
    }

    // If an OpenAI API key is provided in localStorage under 'openai_key', use AI
    const apiKey = localStorage.getItem('openai_key');
    if (apiKey) {
      resultEl.textContent = 'Checking with AI...';
      resultEl.classList.remove('hidden');
      // build a concise prompt
      const prompt = `You are an assistant that suggests which recycling bin an item should go into. Provide a short recommendation (one sentence) and the bin type label. Item: ${description}`;
      fetch('https://api.openai.com/v1/chat/completions', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': 'Bearer ' + apiKey,
        },
        body: JSON.stringify({
          model: 'gpt-4o-mini',
          messages: [{ role: 'user', content: prompt }],
          max_tokens: 150,
        }),
      })
        .then((r) => r.json())
        .then((data) => {
          const text = data?.choices?.[0]?.message?.content || data?.choices?.[0]?.text || '';
          if (text) {
            resultEl.textContent = text.trim();
          } else {
            const type = classify(description);
            resultEl.textContent = binMessage(type);
          }
        })
        .catch(() => {
          const type = classify(description);
          resultEl.textContent = binMessage(type);
        });
    } else {
      const type = classify(description);
      resultEl.textContent = binMessage(type);
      resultEl.classList.remove('hidden');
    }
  });

  // API key setter (stores to localStorage) and AI suggestion flow
  if (setApiKeyBtn) {
    setApiKeyBtn.addEventListener('click', () => {
      const current = localStorage.getItem('openai_key') || '';
      const key = prompt('Enter your OpenAI API key (it will be saved to localStorage):', current || '');
      if (key === null) return; // cancelled
      const trimmed = key.trim();
      if (trimmed) {
        localStorage.setItem('openai_key', trimmed);
        alert('API key saved locally. Use Get AI suggestion to query the AI.');
      } else {
        localStorage.removeItem('openai_key');
        alert('API key removed. The local fallback classifier will be used.');
      }
    });
  }

  async function askAIForSuggestion(description) {
    const apiKey = localStorage.getItem('openai_key');
    if (!apiKey) {
      return null;
    }
    try {
      const prompt = `You are an assistant that suggests which recycling bin an item should go into. Provide a very short recommendation (one sentence) and the bin type label. Item: ${description}`;
      const resp = await fetch('https://api.openai.com/v1/chat/completions', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': 'Bearer ' + apiKey,
        },
        body: JSON.stringify({
          model: 'gpt-3.5-turbo',
          messages: [{ role: 'user', content: prompt }],
          max_tokens: 150,
        }),
      });
      const data = await resp.json();
      const text = data?.choices?.[0]?.message?.content || data?.choices?.[0]?.text || '';
      return text ? text.trim() : null;
    } catch (e) {
      return null;
    }
  }

  if (aiSuggestBtn) {
    aiSuggestBtn.addEventListener('click', async () => {
      const selectedMethod = Array.from(methodRadios).find((r) => r.checked);
      if (!selectedMethod) {
        alert('Please select a method first.');
        return;
      }
      const method = selectedMethod.value;
      let description = '';

      if (method === 'upload') {
        const file = uploadInput.files && uploadInput.files[0];
        if (!file) {
          alert('Please upload a photo first.');
          return;
        }
        description = 'photo of a waste item';
      } else if (method === 'camera') {
        const file = cameraInput.files && cameraInput.files[0];
        if (!file) {
          alert('Please take a photo first.');
          return;
        }
        description = 'camera photo of a waste item';
      } else if (method === 'type') {
        const manual = manualSelect.value;
        if (!manual) {
          alert('Please choose an item type from the list.');
          return;
        }
        description = manual;
      }

      if (aiSuggestionsEl) {
        aiSuggestionsEl.classList.remove('hidden');
        aiSuggestionsEl.textContent = 'Checking with AI...';
      }

      const aiText = await askAIForSuggestion(description);
      if (aiText) {
        if (aiSuggestionsEl) aiSuggestionsEl.textContent = aiText;
      } else {
        // fallback to local classifier
        const type = classify(description);
        const msg = binMessage(type);
        if (aiSuggestionsEl) aiSuggestionsEl.textContent = msg + ' (local fallback)';
      }
    });
  }
}

// Back to top button
function initBackToTop() {
  const btn = document.getElementById("back-to-top");
  if (!btn) return;

  window.addEventListener("scroll", () => {
    if (window.scrollY > 5) {
      btn.style.display = "block";
    } else {
      btn.style.display = "none";
    }
  });

  btn.addEventListener("click", () => {
    window.scrollTo({ top: 0, behavior: "smooth" });
  });
}

// ---------------------
// Modal Elements (guarded)
// ---------------------
const modal = document.getElementById("modal");
const modalOverlay = document.getElementById("modal-overlay");
const modalTitle = document.getElementById("modal-title");
const modalInput = document.getElementById("modal-input");
const modalCancel = document.getElementById("modal-cancel");
const modalSave = document.getElementById("modal-save");

let activeField = null; // username or bio

function openModal(title, initialValue, field) {
  if (!modal || !modalTitle || !modalInput || !modalOverlay) return;
  modalTitle.textContent = title;
  modalInput.value = initialValue || "";
  activeField = field;

  modal.classList.remove("hidden");
  modalOverlay.classList.remove("hidden");
  modalInput.focus();
}

function closeModal() {
  if (!modal || !modalOverlay) return;
  modal.classList.add("hidden");
  modalOverlay.classList.add("hidden");
  activeField = null;
}

// Only attach modal event handlers when elements exist on the page
if (modal && modalOverlay && modalCancel && modalSave && modalTitle && modalInput) {
  modalCancel.addEventListener("click", closeModal);
  modalOverlay.addEventListener("click", closeModal);

  modalSave.addEventListener("click", () => {
    const value = modalInput.value.trim();
    if (!value) return;

    // usernameDisplay and bioText may not exist on every page; guard them
    const usernameDisplay = document.getElementById("profile-username");
    const bioText = document.getElementById("profile-bio");

    if (activeField === "username" && usernameDisplay) {
      usernameDisplay.textContent = value;
      localStorage.setItem("sortify-username", value);
    }

    if (activeField === "bio" && bioText) {
      bioText.textContent = value;
      localStorage.setItem("sortify-bio", value);
    }

    closeModal();
  });
}

// ---------------------
// BUTTON LOGIC
// ---------------------
const signinBtn = document.getElementById("signin-btn");
const editBioBtn = document.getElementById("edit-bio-btn");

const usernameDisplay = document.getElementById("profile-username");
const bioText = document.getElementById("profile-bio");

// Sign In → open modal
if (signinBtn) {
  // If firebase helpers are available, use email/password sign-in, otherwise fall back to username modal
  if (window.firebase && window.firebase.signInWithEmailAndPassword) {
    signinBtn.addEventListener('click', async () => {
      const email = prompt('Enter your email for sign-in / registration:');
      if (!email) return;
      const password = prompt('Enter your password:');
      if (!password) return;
      try {
        // Try signing in
        const cred = await window.firebase.signInWithEmailAndPassword(email, password);
        alert('Signed in successfully.');
        // Load profile from Firestore
        if (window.firebase && window.firebase.getDoc) {
          await loadProfileFromFirebase(cred.user);
        }
      } catch (err) {
        // If user not found, offer to register
        const msg = (err && err.code) || err.message || String(err);
        if (msg.includes('user-not-found') || msg.includes('auth/user-not-found')) {
          if (confirm('No user found. Create an account with these credentials?')) {
            try {
              const reg = await window.firebase.createUserWithEmailAndPassword(email, password);
              alert('Account created. Loading profile.');
              await loadProfileFromFirebase(reg.user);
            } catch (re) {
              alert('Registration failed: ' + (re.message || re));
            }
          }
        } else {
          alert('Sign-in failed: ' + (err.message || err));
        }
      }
    });

    // Observe auth state and load profile when available
    if (window.firebase && window.firebase.onAuthStateChanged) {
      window.firebase.onAuthStateChanged(async (user) => {
        if (user) {
          await loadProfileFromFirebase(user);
        } else {
          // clear UI to Guest
          if (usernameDisplay) usernameDisplay.textContent = 'Guest';
          if (bioText) bioText.textContent = 'Your bio is empty. Add something!';
        }
      });
    }
  } else if (usernameDisplay) {
    // fallback behavior (local username via inline input if present, otherwise modal)
    signinBtn.addEventListener("click", () => {
      const usernameInputEl = document.getElementById('username-input');
      if (usernameInputEl && usernameInputEl.value && usernameInputEl.value.trim()) {
        // store and reload so initProfile refreshes UI
        localStorage.setItem(STORAGE_KEYS.USERNAME, usernameInputEl.value.trim());
        location.reload();
      } else {
        openModal("Choose a Username", usernameDisplay.textContent, "username");
      }
    });
  }
}

// Edit Bio → open modal
if (editBioBtn && bioText) {
  editBioBtn.addEventListener("click", () => {
    openModal("Edit Bio", bioText.textContent, "bio");
  });
}

// Load saved values
window.addEventListener("DOMContentLoaded", () => {
  const savedName = localStorage.getItem("sortify-username");
  if (savedName && usernameDisplay) usernameDisplay.textContent = savedName;

  const savedBio = localStorage.getItem("sortify-bio");
  if (savedBio && bioText) bioText.textContent = savedBio;
});

// Load profile from Firestore (modular helpers expected on window.firebase)
async function loadProfileFromFirebase(user) {
  if (!user) return;
  const uid = user.uid || (user && user.uid);
  if (!uid || !window.firebase || !window.firebase.doc) return;
  try {
    const userDocRef = window.firebase.doc('users', uid);
    const snap = await window.firebase.getDoc(userDocRef);
    let data;
    if (!snap.exists()) {
      data = {
        username: user.email ? user.email.split('@')[0] : 'User',
        bio: '',
        bestQuiz: 0,
        bestDrag: 0,
        bestTimed: 0,
        achievements: []
      };
      await window.firebase.setDoc(userDocRef, data);
    } else {
      data = snap.data();
    }

    if (usernameDisplay) usernameDisplay.textContent = data.username || (user.email || 'User');
    if (bioText) bioText.textContent = data.bio || 'Your bio is empty. Add something!';
    // stats
    const bestQuizEl = document.getElementById('profile-best-quiz');
    const bestDragEl = document.getElementById('profile-best-drag');
    const bestTimedEl = document.getElementById('profile-best-timed');
    if (bestQuizEl) bestQuizEl.textContent = data.bestQuiz || 0;
    if (bestDragEl) bestDragEl.textContent = data.bestDrag || 0;
    if (bestTimedEl) bestTimedEl.textContent = data.bestTimed || 0;

    // Display achievements using new system from achievements.js
    if (typeof displayAchievements === 'function') {
      displayAchievements(data.achievements || []);
    }

    // ranking
    const rankingList = document.getElementById('ranking-list');
    if (rankingList) {
      const total = (data.bestQuiz||0) + (data.bestDrag||0) + (data.bestTimed||0);
      rankingList.innerHTML = `<li>${total} points</li>`;
    }

  } catch (e) {
    console.error('loadProfileFromFirebase error', e);
  }
}

// Update stats and achievements in Firestore for a user
async function updateStats(user, gameType, score, timeSeconds = null) {
  if (!user || !window.firebase || !window.firebase.doc) return;
  try {
    const uid = user.uid;
    const userRef = window.firebase.doc('users', uid);
    const snap = await window.firebase.getDoc(userRef);
    let data = snap.exists() ? snap.data() : {};

    data.bestQuiz = data.bestQuiz || 0;
    data.bestDrag = data.bestDrag || 0;
    data.bestTimed = data.bestTimed || 0;
    data.achievements = data.achievements || [];
    data.perfectGames = data.perfectGames || 0;
    data.gameAttempts = data.gameAttempts || 0;

    // Update best scores
    if (gameType === 'quiz') {
      if (score > data.bestQuiz) data.bestQuiz = score;
      if (score === 100) {
        data.perfectGames = (data.perfectGames || 0) + 1;
      }
    }
    if (gameType === 'drag') {
      if ((score || 0) > (data.bestDrag || 0)) data.bestDrag = score;
      if (score >= 6) {
        data.perfectGames = (data.perfectGames || 0) + 1;
      }
    }
    if (gameType === 'timed') {
      if (score > data.bestTimed) data.bestTimed = score;
      // Check for Speed Sorter: 15 items under 30 seconds
      if (score >= 15 && timeSeconds && timeSeconds <= 30) {
        data.speedSorterUnlocked = true;
      }
      if (score === 100) {
        data.perfectGames = (data.perfectGames || 0) + 1;
      }
    }

    // Increment game attempts
    data.gameAttempts = (data.gameAttempts || 0) + 1;

    // Use achievements.js function if available, otherwise use inline logic
    if (typeof checkAchievements === 'function') {
      data.achievements = checkAchievements(data);
    }

    // Write back to Firestore
    await window.firebase.updateDoc(userRef, {
      bestQuiz: data.bestQuiz,
      bestDrag: data.bestDrag,
      bestTimed: data.bestTimed,
      achievements: data.achievements,
      perfectGames: data.perfectGames,
      gameAttempts: data.gameAttempts,
      speedSorterUnlocked: data.speedSorterUnlocked || false
    });

    // Refresh local profile UI
    await loadProfileFromFirebase(user);
  } catch (e) {
    console.error('updateStats error', e);
  }
}

// Test buttons (profile page) — attach handlers safely
const finishQuizBtn = document.getElementById('finish-quiz-btn');
if (finishQuizBtn) {
  finishQuizBtn.addEventListener('click', async () => {
    // Prefer Firebase-authenticated user if available
    const user = window.auth?.currentUser || (window.firebase && window.firebase.auth && window.firebase.auth.currentUser);
    if (user && window.firebase && window.firebase.updateDoc) {
      try {
        await updateStats(user, 'quiz', 100);
        alert('Recorded 100% quiz score to your profile.');
      } catch (e) {
        console.error('Failed to record firebase test score', e);
        alert('Failed to update remote profile.');
      }
    } else {
      // Local fallback: update local scores
      const updated = updateScores({
        bestQuiz: Math.max(
          loadJSON(STORAGE_KEYS.SCORES, {})[getCurrentUsername() || 'Guest']?.bestQuiz || 0,
          100
        ),
      });
      updateRanking(getCurrentUsername() || 'Guest', updated.bestQuiz);
      alert('Recorded local test quiz score.');
    }
  });
}
const finishDragBtn = document.getElementById('finish-drag-btn');
if (finishDragBtn) {
  finishDragBtn.addEventListener('click', async () => {
    const user = window.auth?.currentUser || (window.firebase && window.firebase.auth && window.firebase.auth.currentUser);
    if (user && window.firebase && window.firebase.updateDoc) {
      try {
        // record 80 correct drops as a test
        await updateStats(user, 'drag', 80);
        alert('Recorded drag test score to your profile.');
      } catch (e) {
        console.error('Failed to record firebase drag test score', e);
        alert('Failed to update remote profile.');
      }
    } else {
      const updated = updateScores({
        bestDrag: Math.max(
          loadJSON(STORAGE_KEYS.SCORES, {})[getCurrentUsername() || 'Guest']?.bestDrag || 0,
          80
        ),
      });
      alert('Recorded local test drag score.');
    }
  });
}

const finishTimedBtn = document.getElementById('finish-timed-btn');
if (finishTimedBtn) {
  finishTimedBtn.addEventListener('click', async () => {
    const user = window.auth?.currentUser || (window.firebase && window.firebase.auth && window.firebase.auth.currentUser);
    if (user && window.firebase && window.firebase.updateDoc) {
      try {
        await updateStats(user, 'timed', 90);
        alert('Recorded timed test score to your profile.');
      } catch (e) {
        console.error('Failed to record firebase timed test score', e);
        alert('Failed to update remote profile.');
      }
    } else {
      const updated = updateScores({
        bestTimed: Math.max(
          loadJSON(STORAGE_KEYS.SCORES, {})[getCurrentUsername() || 'Guest']?.bestTimed || 0,
          90
        ),
      });
      alert('Recorded local test timed score.');
    }
  });
}

// === Achievements System ===
const achievements = [
  {
    icon: "🌱",
    name: "Eco Starter",
    desc: "Complete your first game or quiz",
    unlocked: true
  },
  {
    icon: "🏆",
    name: "Triple Perfectionist",
    desc: "Score 100% in all three game types (Knowledge Test, Drag & Drop, Timed Test)",
    unlocked: false
  },
  {
    icon: "⏱️",
    name: "Speed Sorter",
    desc: "Sort 15 items correctly in the timed test in under 30 seconds",
    unlocked: false
  },
  {
    icon: "🎮",
    name: "Ten-Time Winner",
    desc: "Complete 10 different games with a perfect 100% score",
    unlocked: false
  },
  {
    icon: "👑",
    name: "Eco Champion",
    desc: "Unlock all other achievements",
    unlocked: false
  }
];

// Insert achievements into HTML
const achievementList = document.querySelector(".achievement-list");

if (achievementList) {
  achievementList.innerHTML = "";

  achievements.forEach(a => {
    const li = document.createElement("li");
    li.classList.add(a.unlocked ? "unlocked" : "locked");
    li.innerHTML = `${a.icon} <strong>${a.name}</strong> — ${a.desc}`;
    achievementList.appendChild(li);
  });
}

// FEEDBACK MODAL LOGIC
const openFB = document.getElementById("open-feedback");
const closeFB = document.getElementById("close-feedback");
const modalFB = document.getElementById("feedback-modal");
const sendFB = document.getElementById("send-feedback");

openFB.addEventListener("click", () => {
  modalFB.style.display = "flex";
});

closeFB.addEventListener("click", () => {
  modalFB.style.display = "none";
});

// CLOSE ON BACKGROUND CLICK
modalFB.addEventListener("click", (e) => {
  if (e.target === modalFB) {
    modalFB.style.display = "none";
  }
});

// SEND EMAIL
sendFB.addEventListener("click", () => {
  const name = document.getElementById("fb-name").value;
  const email = document.getElementById("fb-email").value;
  const message = document.getElementById("fb-message").value;

  if (!name || !email || !message) {
    alert("Please fill out all fields!");
    return;
  }

  const mailtoLink =
    `mailto:developers@sortify.com` +
    `?subject=Sortify Feedback from ${encodeURIComponent(name)}` +
    `&body=Name: ${encodeURIComponent(name)}%0A` +
    `Email: ${encodeURIComponent(email)}%0A%0A` +
    `Message:%0A${encodeURIComponent(message)}`;

  window.location.href = mailtoLink;
});

