// Gamification Logic

// Initialize Firebase is handled in auth.js

const XP_MULTIPLIERS = {
    CORRECT_ANSWER: 10,
    PERFECT_BONUS: 50,
    TIME_BONUS: 20,
    STREAK_BONUS: 5
};

const RANK_TIERS = {
    BRONZE: { min: 0, max: 999, name: 'Bronze', class: 'tier-bronze' },
    SILVER: { min: 1000, max: 2999, name: 'Silver', class: 'tier-silver' },
    GOLD: { min: 3000, max: 5999, name: 'Gold', class: 'tier-gold' },
    DIAMOND: { min: 6000, max: Infinity, name: 'Diamond', class: 'tier-diamond' }
};

const BADGES = [
    { id: 'first_quiz', name: 'First Quiz', description: 'Complete your first quiz', icon: '🎯' },
    { id: 'streak_7', name: '7-Day Streak', description: 'Maintain a 7-day study streak', icon: '🔥' },
    { id: 'perfect_score', name: 'Perfect Score', description: 'Get 100% on any quiz', icon: '⭐' },
    { id: 'xp_1000', name: '1K Club', description: 'Reach 1,000 Total XP', icon: '🏆' }
];

let currentUserData = null;

// Mock Data for Preview Environment
const MOCK_LEADERBOARD = [
    { name: 'Maria Santos', totalXP: 8500, level: 9, rankTier: 'Diamond' },
    { name: 'Juan Dela Cruz', totalXP: 4200, level: 5, rankTier: 'Gold' },
    { name: 'Mark Reyes', totalXP: 3100, level: 4, rankTier: 'Gold' },
    { name: 'Ana Lim', totalXP: 2800, level: 3, rankTier: 'Silver' },
    { name: 'Pedro Gomez', totalXP: 1500, level: 2, rankTier: 'Silver' },
    { name: 'Liza Soberano', totalXP: 950, level: 1, rankTier: 'Bronze' },
    { name: 'Enrique Gil', totalXP: 800, level: 1, rankTier: 'Bronze' },
    { name: 'Nadine Lustre', totalXP: 600, level: 1, rankTier: 'Bronze' },
    { name: 'James Reid', totalXP: 450, level: 1, rankTier: 'Bronze' },
    { name: 'Kathryn Bernardo', totalXP: 200, level: 1, rankTier: 'Bronze' }
];

// Initialize Gamification System
async function initGamification() {
    const localUser = localStorage.getItem('user') || sessionStorage.getItem('user');
    if (!localUser) {
        window.location.href = 'index.html';
        return;
    }

    const user = JSON.parse(localUser);
    
    // Load or initialize user gamification data from localStorage (mocking Firestore)
    let gamificationData = localStorage.getItem(`gamification_${user.id || 'dummy-uid'}`);
    
    if (!gamificationData) {
        gamificationData = {
            totalXP: 0,
            level: 1,
            currentStreak: 0,
            longestStreak: 0,
            rankTier: 'Bronze',
            badges: [],
            lastActiveDate: null,
            weeklyQuizzesCompleted: 0,
            weeklyChallengeResetDate: getNextSunday().toISOString()
        };
    } else {
        gamificationData = JSON.parse(gamificationData);
    }

    currentUserData = { ...user, ...gamificationData };
    
    // Process daily login streak
    await processDailyLogin();
    
    // Update UI
    updateUI();
    loadLeaderboard();
    renderBadges();
}

function getNextSunday() {
    const d = new Date();
    d.setDate(d.getDate() + (7 - d.getDay()) % 7);
    d.setHours(23, 59, 59, 999);
    return d;
}

async function processDailyLogin() {
    const today = new Date().toISOString().split('T')[0];
    const lastActive = currentUserData.lastActiveDate;

    if (lastActive !== today) {
        if (lastActive) {
            const lastDate = new Date(lastActive);
            const currentDate = new Date(today);
            const diffTime = Math.abs(currentDate - lastDate);
            const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));

            if (diffDays === 1) {
                // Consecutive day
                currentUserData.currentStreak += 1;
            } else if (diffDays > 1) {
                // Streak broken
                currentUserData.currentStreak = 1;
            }
        } else {
            // First login
            currentUserData.currentStreak = 1;
        }

        if (currentUserData.currentStreak > currentUserData.longestStreak) {
            currentUserData.longestStreak = currentUserData.currentStreak;
        }

        currentUserData.lastActiveDate = today;
        
        // Check 7-day streak badge
        if (currentUserData.currentStreak >= 7 && !currentUserData.badges.includes('streak_7')) {
            currentUserData.badges.push('streak_7');
            showNotification('Achievement Unlocked: 7-Day Streak! 🔥');
        }

        saveGamificationData();
    }
}

function calculateLevel(xp) {
    // Simple level formula: Level = floor(sqrt(XP / 100)) + 1
    // Level 1: 0-99 XP
    // Level 2: 100-399 XP
    // Level 3: 400-899 XP
    // Level 4: 900-1599 XP
    return Math.floor(Math.sqrt(xp / 100)) + 1;
}

function getXPForLevel(level) {
    return Math.pow(level - 1, 2) * 100;
}

function getRankTier(xp) {
    if (xp >= RANK_TIERS.DIAMOND.min) return RANK_TIERS.DIAMOND;
    if (xp >= RANK_TIERS.GOLD.min) return RANK_TIERS.GOLD;
    if (xp >= RANK_TIERS.SILVER.min) return RANK_TIERS.SILVER;
    return RANK_TIERS.BRONZE;
}

// Exported function to be called from quiz pages
function addQuizXP(correctAnswers, totalQuestions, timeRemainingSecs) {
    if (!currentUserData) return;

    let earnedXP = correctAnswers * XP_MULTIPLIERS.CORRECT_ANSWER;
    
    const isPerfect = correctAnswers === totalQuestions && totalQuestions > 0;
    if (isPerfect) {
        earnedXP += XP_MULTIPLIERS.PERFECT_BONUS;
        if (!currentUserData.badges.includes('perfect_score')) {
            currentUserData.badges.push('perfect_score');
            showNotification('Achievement Unlocked: Perfect Score! ⭐');
        }
    }

    if (timeRemainingSecs > 0) {
        earnedXP += XP_MULTIPLIERS.TIME_BONUS;
    }

    if (currentUserData.currentStreak > 0) {
        earnedXP += (currentUserData.currentStreak * XP_MULTIPLIERS.STREAK_BONUS);
    }

    // First quiz badge
    if (!currentUserData.badges.includes('first_quiz')) {
        currentUserData.badges.push('first_quiz');
        showNotification('Achievement Unlocked: First Quiz! 🎯');
    }

    // Weekly Challenge
    const now = new Date();
    const resetDate = new Date(currentUserData.weeklyChallengeResetDate);
    if (now > resetDate) {
        currentUserData.weeklyQuizzesCompleted = 0;
        currentUserData.weeklyChallengeResetDate = getNextSunday().toISOString();
    }
    
    if (currentUserData.weeklyQuizzesCompleted < 5) {
        currentUserData.weeklyQuizzesCompleted += 1;
        if (currentUserData.weeklyQuizzesCompleted === 5) {
            earnedXP += 500; // Weekly challenge reward
            showNotification('Weekly Challenge Completed! +500 XP 🏆');
        }
    }

    addXP(earnedXP);
}

function addXP(amount) {
    currentUserData.totalXP += amount;
    
    // Check level up
    const newLevel = calculateLevel(currentUserData.totalXP);
    if (newLevel > currentUserData.level) {
        currentUserData.level = newLevel;
        showNotification(`Level Up! You are now Level ${newLevel} 🎉`);
    }

    // Check tier up
    const newTier = getRankTier(currentUserData.totalXP);
    if (newTier.name !== currentUserData.rankTier) {
        currentUserData.rankTier = newTier.name;
        showNotification(`Rank Up! You reached ${newTier.name} Tier 🌟`);
    }

    // Check XP milestone badge
    if (currentUserData.totalXP >= 1000 && !currentUserData.badges.includes('xp_1000')) {
        currentUserData.badges.push('xp_1000');
        showNotification('Achievement Unlocked: 1K Club! 🏆');
    }

    saveGamificationData();
    if (window.location.pathname.includes('gamification.html')) {
        updateUI();
    }
}

function saveGamificationData() {
    const uid = currentUserData.id || 'dummy-uid';
    const dataToSave = {
        totalXP: currentUserData.totalXP,
        level: currentUserData.level,
        currentStreak: currentUserData.currentStreak,
        longestStreak: currentUserData.longestStreak,
        rankTier: currentUserData.rankTier,
        badges: currentUserData.badges,
        lastActiveDate: currentUserData.lastActiveDate,
        weeklyQuizzesCompleted: currentUserData.weeklyQuizzesCompleted,
        weeklyChallengeResetDate: currentUserData.weeklyChallengeResetDate
    };
    localStorage.setItem(`gamification_${uid}`, JSON.stringify(dataToSave));
    
    // In a real app, we would also save to Firestore here
    // await setDoc(doc(db, 'users', uid), dataToSave, { merge: true });
}

function updateUI() {
    if (!document.getElementById('user-name')) return;

    document.getElementById('user-name').textContent = currentUserData.name || 'User';
    document.getElementById('user-level').textContent = currentUserData.level;
    document.getElementById('user-xp').textContent = currentUserData.totalXP.toLocaleString();
    document.getElementById('header-xp').textContent = `${currentUserData.totalXP.toLocaleString()} XP`;
    
    const tier = getRankTier(currentUserData.totalXP);
    document.getElementById('user-tier').textContent = `${tier.name} Tier`;
    
    // Update Tier Card Class
    const tierCard = document.getElementById('tier-card');
    tierCard.className = `lg:col-span-2 rounded-3xl p-8 relative overflow-hidden shadow-lg ${tier.class}`;

    // Progress Bar
    const currentLevelXP = getXPForLevel(currentUserData.level);
    const nextLevelXP = getXPForLevel(currentUserData.level + 1);
    const xpIntoLevel = currentUserData.totalXP - currentLevelXP;
    const xpRequired = nextLevelXP - currentLevelXP;
    const progressPercent = Math.min(100, Math.max(0, (xpIntoLevel / xpRequired) * 100));
    
    document.getElementById('xp-progress').style.width = `${progressPercent}%`;
    document.getElementById('current-level-xp').textContent = `${currentUserData.totalXP} XP`;
    document.getElementById('next-level-xp').textContent = `${nextLevelXP} XP to Level ${currentUserData.level + 1}`;

    // Streak
    document.getElementById('current-streak').textContent = currentUserData.currentStreak;
    document.getElementById('longest-streak').textContent = currentUserData.longestStreak;

    // Weekly Challenge
    const weeklyProgress = (currentUserData.weeklyQuizzesCompleted / 5) * 100;
    document.getElementById('weekly-progress-bar').style.width = `${Math.min(100, weeklyProgress)}%`;
    document.getElementById('weekly-progress-text').textContent = `${currentUserData.weeklyQuizzesCompleted}/5`;
}

function renderBadges() {
    const container = document.getElementById('badges-container');
    if (!container) return;
    
    container.innerHTML = '';
    
    BADGES.forEach(badge => {
        const isUnlocked = currentUserData.badges.includes(badge.id);
        const badgeHTML = `
            <div class="badge-card bg-offwhite rounded-2xl p-4 border border-gray-100 flex flex-col items-center text-center ${isUnlocked ? '' : 'badge-locked'}">
                <div class="text-4xl mb-2">${badge.icon}</div>
                <h4 class="font-bold text-sm text-gray-800 mb-1">${badge.name}</h4>
                <p class="text-[10px] text-gray-500 leading-tight">${badge.description}</p>
            </div>
        `;
        container.innerHTML += badgeHTML;
    });
}

async function loadLeaderboard() {
    const container = document.getElementById('leaderboard-container');
    if (!container) return;

    // In a real app, fetch from Firestore:
    // const q = query(collection(db, "users"), orderBy("totalXP", "desc"), limit(10));
    // const querySnapshot = await getDocs(q);
    // let leaderboardData = [];
    // querySnapshot.forEach((doc) => { leaderboardData.push(doc.data()); });

    // Using Mock Data + Current User for Preview
    let leaderboardData = [...MOCK_LEADERBOARD];
    
    // Check if current user should be in leaderboard
    const userInLeaderboard = leaderboardData.find(u => u.name === currentUserData.name);
    if (!userInLeaderboard) {
        leaderboardData.push({
            name: currentUserData.name || 'You',
            totalXP: currentUserData.totalXP,
            level: currentUserData.level,
            rankTier: currentUserData.rankTier,
            isCurrentUser: true
        });
    } else {
        userInLeaderboard.totalXP = currentUserData.totalXP;
        userInLeaderboard.level = currentUserData.level;
        userInLeaderboard.rankTier = currentUserData.rankTier;
        userInLeaderboard.isCurrentUser = true;
    }

    // Sort and limit to 10
    leaderboardData.sort((a, b) => b.totalXP - a.totalXP);
    leaderboardData = leaderboardData.slice(0, 10);

    container.innerHTML = '';

    leaderboardData.forEach((user, index) => {
        const tier = Object.values(RANK_TIERS).find(t => t.name === user.rankTier) || RANK_TIERS.BRONZE;
        const isTop3 = index < 3;
        const rankColor = index === 0 ? 'text-yellow-500' : index === 1 ? 'text-gray-400' : index === 2 ? 'text-amber-700' : 'text-gray-400';
        
        const itemHTML = `
            <div class="flex items-center justify-between p-3 rounded-xl ${user.isCurrentUser ? 'bg-primary/5 border border-primary/20' : 'hover:bg-offwhite border border-transparent'} transition-colors">
                <div class="flex items-center gap-4">
                    <div class="w-8 text-center font-black ${isTop3 ? rankColor + ' text-xl' : 'text-gray-400 text-sm'}">
                        ${index + 1}
                    </div>
                    <div class="w-10 h-10 rounded-full ${tier.class} flex items-center justify-center text-xs font-bold shadow-sm">
                        Lvl ${user.level}
                    </div>
                    <div>
                        <h4 class="font-bold text-sm text-gray-800 ${user.isCurrentUser ? 'text-primary' : ''}">${user.name} ${user.isCurrentUser ? '(You)' : ''}</h4>
                        <p class="text-xs text-gray-500">${user.rankTier}</p>
                    </div>
                </div>
                <div class="text-right">
                    <span class="font-bold text-primary">${user.totalXP.toLocaleString()}</span>
                    <span class="text-xs text-gray-500">XP</span>
                </div>
            </div>
        `;
        container.innerHTML += itemHTML;
    });
}

function showNotification(message) {
    // Simple toast notification
    const toast = document.createElement('div');
    toast.className = 'fixed bottom-4 right-4 bg-primary text-white px-6 py-3 rounded-xl shadow-2xl font-bold text-sm z-50 transform transition-all duration-300 translate-y-20 opacity-0';
    toast.textContent = message;
    
    document.body.appendChild(toast);
    
    // Animate in
    setTimeout(() => {
        toast.classList.remove('translate-y-20', 'opacity-0');
    }, 10);
    
    // Animate out
    setTimeout(() => {
        toast.classList.add('translate-y-20', 'opacity-0');
        setTimeout(() => toast.remove(), 300);
    }, 3000);
}

// Initialize if on gamification page
if (window.location.pathname.includes('gamification.html')) {
    document.addEventListener('DOMContentLoaded', initGamification);
} else {
    // Just initialize data silently for other pages
    initGamification();
}

// Make addQuizXP available globally for inline scripts
window.addQuizXP = addQuizXP;
