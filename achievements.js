/**
 * Achievements System for Sortify
 * Manages all achievement logic, validation, and persistence
 */

// Achievement definitions with icons and descriptions
const ACHIEVEMENTS = {
  'Eco Starter': {
    icon: '🌱',
    description: 'Complete your first game or quiz'
  },
  'Triple Perfectionist': {
    icon: '🏆',
    description: 'Score 100% in all three game types (Knowledge Test, Drag & Drop, Timed Test)'
  },
  'Speed Sorter': {
    icon: '⏱️',
    description: 'Sort 15 items correctly in the timed test in under 30 seconds'
  },
  'Ten-Time Winner': {
    icon: '🎮',
    description: 'Complete 10 different games with a perfect 100% score'
  },
  'Eco Champion': {
    icon: '👑',
    description: 'Unlock all other achievements'
  }
};

/**
 * Check and update all achievements for a user based on current stats
 * @param {Object} userData - User data object with game stats
 * @returns {Array} Updated achievements array
 */
function checkAchievements(userData) {
  if (!userData) return [];

  const achievements = userData.achievements || [];
  const newAchievements = [...achievements];

  // Initialize tracking fields if not present
  if (!userData.perfectGames) userData.perfectGames = 0;
  if (!userData.gameAttempts) userData.gameAttempts = 0;

  // Achievement 1: Eco Starter — Complete your first game or quiz
  if (newAchievements.length === 0 || !newAchievements.includes('Eco Starter')) {
    if (userData.gameAttempts > 0 || userData.bestQuiz > 0 || userData.bestDrag > 0 || userData.bestTimed > 0) {
      if (!newAchievements.includes('Eco Starter')) {
        newAchievements.push('Eco Starter');
      }
    }
  }

  // Achievement 2: Triple Perfectionist — 100% in all three game types
  const hasQuizPerfect = userData.bestQuiz === 100;
  const hasDragPerfect = userData.bestDrag >= 6; // All 6 items correct (max in drag game)
  const hasTimedPerfect = userData.bestTimed >= 90; // Near-perfect in timed challenge
  
  if (hasQuizPerfect && hasDragPerfect && hasTimedPerfect && !newAchievements.includes('Triple Perfectionist')) {
    newAchievements.push('Triple Perfectionist');
  }

  // Achievement 3: Speed Sorter — Sort 15 items correctly in timed test under 30 seconds
  // This is tracked during game play - we check if the flag is set
  if (userData.speedSorterUnlocked && !newAchievements.includes('Speed Sorter')) {
    newAchievements.push('Speed Sorter');
  }

  // Achievement 4: Ten-Time Winner — Complete 10 different games with 100% score
  if (userData.perfectGames >= 10 && !newAchievements.includes('Ten-Time Winner')) {
    newAchievements.push('Ten-Time Winner');
  }

  // Achievement 5: Eco Champion — Unlock all other achievements
  const requiredForChampion = ['Eco Starter', 'Triple Perfectionist', 'Speed Sorter', 'Ten-Time Winner'];
  const hasAllRequired = requiredForChampion.every(ach => newAchievements.includes(ach));
  
  if (hasAllRequired && !newAchievements.includes('Eco Champion')) {
    newAchievements.push('Eco Champion');
  }

  return newAchievements;
}

/**
 * Update achievements in Firestore after game completion
 * @param {string} userId - Firebase user ID
 * @param {string} gameType - Type of game ('quiz', 'drag', 'timed')
 * @param {number} score - Score or percentage achieved
 * @param {number} timeSeconds - Time taken in seconds (for speed challenges)
 */
async function updateAchievements(userId, gameType, score, timeSeconds = null) {
  if (!userId || !window.firebase || !window.firebase.doc) {
    console.warn('updateAchievements: Firebase not available');
    return;
  }

  try {
    const userRef = window.firebase.doc('users', userId);
    const snap = await window.firebase.getDoc(userRef);
    let data = snap.exists() ? snap.data() : {};

    // Initialize fields
    data.bestQuiz = data.bestQuiz || 0;
    data.bestDrag = data.bestDrag || 0;
    data.bestTimed = data.bestTimed || 0;
    data.perfectGames = data.perfectGames || 0;
    data.gameAttempts = data.gameAttempts || 0;
    data.achievements = data.achievements || [];

    // Update best scores
    if (gameType === 'quiz' && score > data.bestQuiz) {
      data.bestQuiz = score;
      // Track perfect quiz games
      if (score === 100) {
        data.perfectGames = (data.perfectGames || 0) + 1;
      }
    }

    if (gameType === 'drag' && score > data.bestDrag) {
      data.bestDrag = score;
      // Track perfect drag games (all 6 items correct)
      if (score >= 6) {
        data.perfectGames = (data.perfectGames || 0) + 1;
      }
    }

    if (gameType === 'timed') {
      if (score > data.bestTimed) {
        data.bestTimed = score;
      }
      // Check for Speed Sorter achievement: 15 items in under 30 seconds
      if (score >= 15 && timeSeconds && timeSeconds <= 30) {
        data.speedSorterUnlocked = true;
        if (score === 100) {
          data.perfectGames = (data.perfectGames || 0) + 1;
        }
      }
    }

    // Increment game attempts
    data.gameAttempts = (data.gameAttempts || 0) + 1;

    // Run achievement validation
    data.achievements = checkAchievements(data);

    // Write updated data to Firestore
    await window.firebase.updateDoc(userRef, {
      bestQuiz: data.bestQuiz,
      bestDrag: data.bestDrag,
      bestTimed: data.bestTimed,
      achievements: data.achievements,
      perfectGames: data.perfectGames,
      gameAttempts: data.gameAttempts,
      speedSorterUnlocked: data.speedSorterUnlocked || false
    });

    console.log('Achievements updated:', data.achievements);
    return data.achievements;

  } catch (error) {
    console.error('Error updating achievements:', error);
  }
}

/**
 * Load and display achievements on profile page
 * @param {Array} userAchievements - Array of unlocked achievement names
 */
function displayAchievements(userAchievements = []) {
  const achievementList = document.getElementById('achievement-list');
  if (!achievementList) return;

  achievementList.innerHTML = '';

  // Display all achievements (unlocked with green, locked in gray)
  Object.entries(ACHIEVEMENTS).forEach(([name, details]) => {
    const li = document.createElement('li');
    const isUnlocked = userAchievements.includes(name);

    // Set locked/unlocked class
    li.className = isUnlocked ? 'unlocked' : 'locked';

    // Create achievement item with icon, name, and description
    li.innerHTML = `
      <strong>${details.icon} ${name}</strong>
      <small>${details.description}</small>
    `;

    achievementList.appendChild(li);
  });

  // Show encouraging message if no achievements yet
  if (userAchievements.length === 0) {
    const li = document.createElement('li');
    li.className = 'locked';
    li.innerHTML = '<em>Play games to unlock achievements!</em>';
    achievementList.appendChild(li);
  }
}

/**
 * Fetch achievements from Firestore and display them
 * @param {string} userId - Firebase user ID
 */
async function loadAchievementsFromFirestore(userId) {
  if (!userId || !window.firebase || !window.firebase.doc) {
    displayAchievements([]);
    return;
  }

  try {
    const userRef = window.firebase.doc('users', userId);
    const snap = await window.firebase.getDoc(userRef);

    if (snap.exists()) {
      const data = snap.data();
      displayAchievements(data.achievements || []);
    } else {
      displayAchievements([]);
    }
  } catch (error) {
    console.error('Error loading achievements:', error);
    displayAchievements([]);
  }
}

/**
 * Get achievement details by name
 * @param {string} name - Achievement name
 * @returns {Object} Achievement details {icon, description}
 */
function getAchievementDetails(name) {
  return ACHIEVEMENTS[name] || null;
}

/**
 * Get all achievements
 * @returns {Object} All achievements with details
 */
function getAllAchievements() {
  return ACHIEVEMENTS;
}
