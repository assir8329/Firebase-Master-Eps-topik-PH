// Firebase configuration
const firebaseConfig = {
  apiKey: "AIzaSyChPTMhrSF-CxmluClxka3CCZiFOC6qap4",
  authDomain: "master-eps-topik-ph.firebaseapp.com",
  projectId: "master-eps-topik-ph",
  storageBucket: "master-eps-topik-ph.firebasestorage.app",
  messagingSenderId: "374705521095",
  appId: "1:374705521095:web:d2ddfa0c46332d28edd9e2",
  measurementId: "G-R2XY1SYGCM"
};

// Initialize Firebase
if (!firebase.apps.length) {
  firebase.initializeApp(firebaseConfig);
}

const auth = firebase.auth();
const db = firebase.firestore();


// =============================
// AUTH STATE OBSERVER (UPGRADED)
// =============================
auth.onAuthStateChanged(async (user) => {

  const currentPath = window.location.pathname;
  const isAuthPage = currentPath === '/' || currentPath === '/index.html';

  if (!user) {
    if (!isAuthPage) {
      window.location.href = '/';
    }
    return;
  }

  const userRef = db.collection("users").doc(user.uid);
  let userDoc = await userRef.get();

  // =============================
  // CREATE USER IF NOT EXISTS
  // =============================
  if (!userDoc.exists) {

    const now = firebase.firestore.Timestamp.now();

    await userRef.set({
      name: user.displayName || "Student",
      email: user.email,

      role: "user",               // user | admin
      plan: "free",               // free | trial | pro | lifetime

      subscriptionActive: false,
      subscriptionExpiresAt: null,

      createdAt: now,

      lessonsCompleted: 0,
      mockTestsTaken: 0,
      vocabularyCount: 0
    });

    console.log("🔥 New user profile created.");

    userDoc = await userRef.get();
  }

  const userData = userDoc.data();

  // =============================
  // AUTO CHECK EXPIRATION
  // =============================
  if (
    userData.subscriptionActive &&
    userData.subscriptionExpiresAt &&
    userData.subscriptionExpiresAt.toDate() < new Date()
  ) {

    await userRef.update({
      plan: "free",
      subscriptionActive: false,
      subscriptionExpiresAt: null
    });

    console.log("⚠ Subscription expired → downgraded to FREE.");
  }

  // =============================
  // ADMIN REDIRECT
  // =============================
  if (userData.role === "admin") {
    if (!currentPath.startsWith('/admin/')) {
      window.location.href = '/admin/index.html';
      return;
    }
  }

  // =============================
  // LOGIN PAGE REDIRECT
  // =============================
  if (isAuthPage) {
    window.location.href = '/dashboard.html';
  }

});


// =============================
// LOGOUT FUNCTION
// =============================
function handleLogout() {
  auth.signOut()
    .then(() => {
      window.location.href = '/';
    })
    .catch((error) => {
      console.error("Logout error:", error);
    });
}


// =============================
// PLAN ACTIVATION FUNCTIONS
// =============================

// 7-Day Trial
async function activateTrial(userId) {
  const trialEnd = new Date();
  trialEnd.setDate(trialEnd.getDate() + 7);

  await db.collection("users").doc(userId).update({
    plan: "trial",
    subscriptionActive: true,
    subscriptionExpiresAt: firebase.firestore.Timestamp.fromDate(trialEnd)
  });
}


// 30-Day Pro
async function activatePro(userId) {
  const proEnd = new Date();
  proEnd.setDate(proEnd.getDate() + 30);

  await db.collection("users").doc(userId).update({
    plan: "pro",
    subscriptionActive: true,
    subscriptionExpiresAt: firebase.firestore.Timestamp.fromDate(proEnd)
  });
}


// Lifetime
async function activateLifetime(userId) {
  await db.collection("users").doc(userId).update({
    plan: "lifetime",
    subscriptionActive: true,
    subscriptionExpiresAt: null
  });
}