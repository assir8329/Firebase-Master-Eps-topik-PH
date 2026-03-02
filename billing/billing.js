import { initializeApp } from "https://www.gstatic.com/firebasejs/10.8.0/firebase-app.js";
import { getAuth, onAuthStateChanged } from "https://www.gstatic.com/firebasejs/10.8.0/firebase-auth.js";
import { getFirestore, doc, getDoc, setDoc, updateDoc, collection, addDoc, query, where, getDocs, serverTimestamp, Timestamp } from "https://www.gstatic.com/firebasejs/10.8.0/firebase-firestore.js";
import { getStorage, ref, uploadBytes, getDownloadURL } from "https://www.gstatic.com/firebasejs/10.8.0/firebase-storage.js";

/**
 * FIREBASE CONFIGURATION
 * Replace these placeholders with your actual Firebase project credentials.
 * You can find these in your Firebase Console -> Project Settings.
 */
const firebaseConfig = {
    apiKey: "YOUR_API_KEY",
    authDomain: "your-app.firebaseapp.com",
    projectId: "your-app",
    storageBucket: "your-app.appspot.com",
    messagingSenderId: "123456789",
    appId: "1:123456789:web:abcdef"
};

// Initialize Firebase
const app = initializeApp(firebaseConfig);
const auth = getAuth(app);
const db = getFirestore(app);
const storage = getStorage(app);

// Global State
let currentUser = null;
let userData = null;

// --- MEMBERSHIP LOGIC ---

/**
 * Check and update membership status based on expiry dates
 */
async function checkMembershipStatus(userDoc, userRef) {
    const now = new Date();
    let updated = false;
    const data = userDoc.data();

    // 1. Lifetime Access: Skip all expiry checks
    if (data.membershipType === 'premium_lifetime' || data.lifetimeAccess === true) {
        return userDoc;
    }

    // 2. Check Trial Expiry
    if (data.membershipType === 'trial' || (data.membershipType === 'free' && data.trialExpiry)) {
        const trialExpiry = data.trialExpiry.toDate();
        if (now > trialExpiry && data.membershipType === 'trial') {
            await updateDoc(userRef, {
                membershipType: 'free'
            });
            updated = true;
        }
    }

    // 3. Check Premium Monthly Expiry
    if (data.membershipType === 'premium_monthly' && data.membershipExpiry) {
        const membershipExpiry = data.membershipExpiry.toDate();
        if (now > membershipExpiry) {
            // Downgrade to free
            await updateDoc(userRef, {
                membershipType: 'free',
                role: 'free'
            });
            updated = true;
            console.log("Monthly membership expired. Downgraded to FREE.");
        }
    }

    return updated ? (await getDoc(userRef)) : userDoc;
}

/**
 * Initialize or Fetch User Data
 */
async function initUser(user) {
    const userRef = doc(db, "users", user.uid);
    let userDoc = await getDoc(userRef);

    if (!userDoc.exists()) {
        // New User Signup Logic
        const signupDate = new Date();
        const trialExpiry = new Date();
        trialExpiry.setDate(signupDate.getDate() + 7);

        const newUserData = {
            name: user.displayName || "User",
            email: user.email,
            role: "free",
            membershipType: "trial",
            trialStart: serverTimestamp(),
            trialExpiry: Timestamp.fromDate(trialExpiry),
            membershipStart: null,
            membershipExpiry: null,
            lifetimeAccess: false,
            createdAt: serverTimestamp()
        };

        await setDoc(userRef, newUserData);
        userDoc = await getDoc(userRef);
    } else {
        // Existing User: Check Expiry
        userDoc = await checkMembershipStatus(userDoc, userRef);
    }

    userData = userDoc.data();
    renderBillingUI();
    
    if (userData.role === 'admin') {
        renderAdminPanel();
    }
}

// --- UI RENDERING ---

function renderBillingUI() {
    const statusSection = document.getElementById('membership-status');
    const premiumSection = document.getElementById('premium-plans');
    const userInfo = document.getElementById('user-info');

    if (!userData) return;

    // Top Bar User Info
    userInfo.innerHTML = `
        <div class="text-right hidden sm:block">
            <p class="text-sm font-bold text-primary">${userData.name}</p>
            <p class="text-[10px] text-black/40 uppercase tracking-widest">${userData.role}</p>
        </div>
        <div class="w-10 h-10 rounded-full bg-primary/10 flex items-center justify-center border border-primary/20">
            <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="#0F4D4C" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M19 21v-2a4 4 0 0 0-4-4H9a4 4 0 0 0-4 4v2"/><circle cx="12" cy="7" r="4"/></svg>
        </div>
    `;

    // Membership Status Card
    const type = userData.membershipType;
    const isLifetime = type === 'premium_lifetime' || userData.lifetimeAccess;
    const isMonthly = type === 'premium_monthly';
    const isTrial = type === 'trial';
    const isFree = type === 'free';
    
    let planName = 'FREE';
    let badgeClass = 'badge-free';
    let badgeText = 'Free Tier';
    let expiryText = 'Limited access to lessons.';
    
    if (isLifetime) {
        planName = 'LIFETIME';
        badgeClass = 'badge-premium bg-amber-100 text-amber-700 border-amber-200';
        badgeText = '💎 Lifetime Member';
        expiryText = 'Unlimited Access. No Expiration.';
    } else if (isMonthly) {
        planName = 'PREMIUM MONTHLY';
        badgeClass = 'badge-premium';
        badgeText = 'Premium Member';
        const expiryDate = userData.membershipExpiry.toDate();
        const daysLeft = Math.ceil((expiryDate - new Date()) / (1000 * 60 * 60 * 24));
        expiryText = `Expires on: ${expiryDate.toLocaleDateString()} (${daysLeft > 0 ? daysLeft : 0} days remaining)`;
    } else if (isTrial) {
        planName = '7-DAY TRIAL';
        badgeClass = 'badge-free bg-orange-100 text-orange-700 border-orange-200';
        badgeText = 'Trial Active';
        const expiryDate = userData.trialExpiry.toDate();
        const daysLeft = Math.ceil((expiryDate - new Date()) / (1000 * 60 * 60 * 24));
        expiryText = `Trial ends on: ${expiryDate.toLocaleDateString()} (${daysLeft > 0 ? daysLeft : 0} days remaining)`;
    }

    statusSection.innerHTML = `
        <div class="flex flex-col md:flex-row items-center justify-between gap-8">
            <div class="space-y-4 text-center md:text-left">
                <div class="flex flex-col md:flex-row items-center gap-3">
                    <h3 class="text-2xl font-bold text-primary">Current Plan: ${planName}</h3>
                    <span class="badge ${badgeClass}">${badgeText}</span>
                </div>
                <div class="space-y-1">
                    <p class="text-black/60 font-medium">${expiryText}</p>
                </div>
            </div>
            
            ${(isFree || isTrial) ? `
                <button onclick="document.getElementById('premium-plans').scrollIntoView({behavior:'smooth'})" class="px-8 py-4 bg-primary text-white font-bold rounded-2xl hover:bg-primary/90 transition-all shadow-lg shadow-primary/20">
                    Upgrade Now
                </button>
            ` : isMonthly ? `
                <button onclick="document.getElementById('premium-plans').scrollIntoView({behavior:'smooth'})" class="px-8 py-4 bg-accent text-primary font-bold rounded-2xl hover:bg-white transition-all shadow-lg shadow-black/20">
                    Get Lifetime Access
                </button>
            ` : `
                <div class="flex items-center gap-2 text-emerald-600 font-bold">
                    <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"><polyline points="20 6 9 17 4 12"/></svg>
                    Full Access Active
                </div>
            `}
        </div>
    `;

    // Hide upgrade section if already lifetime
    if (isLifetime) {
        premiumSection.classList.add('hidden');
    } else {
        premiumSection.classList.remove('hidden');
    }
}

// --- PAYMENT SUBMISSION ---

const paymentForm = document.getElementById('payment-form');
if (paymentForm) {
    paymentForm.addEventListener('submit', async (e) => {
        e.preventDefault();
        
        if (!currentUser) {
            alert("Please log in to submit payment.");
            return;
        }

        const submitBtn = document.getElementById('submit-btn');
        const refNumber = document.getElementById('ref-number').value;
        const method = document.getElementById('payment-method-select').value;
        const file = document.getElementById('screenshot-upload').files[0];

        if (!file) return;
        if (file.size > 2 * 1024 * 1024) {
            alert("File size must be less than 2MB.");
            return;
        }

        try {
            submitBtn.disabled = true;
            submitBtn.innerHTML = '<div class="animate-spin rounded-full h-5 w-5 border-b-2 border-white"></div> Submitting...';

            // 1. Upload Screenshot to Storage
            const storageRef = ref(storage, `receipts/${currentUser.uid}_${Date.now()}_${file.name}`);
            const uploadResult = await uploadBytes(storageRef, file);
            const downloadURL = await getDownloadURL(uploadResult.ref);

            // 2. Save to Firestore
            await addDoc(collection(db, "paymentSubmissions"), {
                userId: currentUser.uid,
                name: userData.name,
                email: userData.email,
                amount: window.selectedAmount || 299,
                planType: window.selectedPlan || 'monthly',
                method: method,
                referenceNumber: refNumber,
                screenshotURL: downloadURL,
                status: "pending",
                submittedAt: serverTimestamp()
            });

            // 3. Show Success
            document.getElementById('success-modal').classList.remove('hidden');
            document.getElementById('success-modal').classList.add('flex');
            paymentForm.reset();
            document.getElementById('file-name').innerText = 'Click or drag receipt here';

        } catch (error) {
            console.error("Submission error:", error);
            alert("Error submitting payment. Please try again.");
        } finally {
            submitBtn.disabled = false;
            submitBtn.innerText = 'Submit Payment Proof';
        }
    });
}

// --- ADMIN LOGIC ---

async function renderAdminPanel() {
    const adminSection = document.getElementById('admin-panel');
    adminSection.classList.remove('hidden');
    
    refreshSubmissions();
}

window.refreshSubmissions = async function() {
    const list = document.getElementById('submissions-list');
    list.innerHTML = '<div class="col-span-full text-center py-12 text-black/40">Loading submissions...</div>';

    try {
        const q = query(collection(db, "paymentSubmissions"), where("status", "==", "pending"));
        const querySnapshot = await getDocs(q);

        if (querySnapshot.empty) {
            list.innerHTML = '<div class="col-span-full text-center py-12 text-black/40 italic">No pending submissions.</div>';
            return;
        }

        list.innerHTML = '';
        querySnapshot.forEach((docSnap) => {
            const data = docSnap.data();
            const card = document.createElement('div');
            card.className = 'submission-card space-y-4';
            card.innerHTML = `
                <div class="flex justify-between items-start">
                    <div>
                        <p class="font-bold text-primary">${data.name}</p>
                        <p class="text-xs text-black/40">${data.email}</p>
                    </div>
                    <div class="text-right">
                        <span class="px-2 py-1 bg-blue-100 text-blue-600 text-[10px] font-bold rounded uppercase">${data.method}</span>
                        <p class="text-[10px] font-bold text-accent uppercase mt-1">${data.planType || 'monthly'}</p>
                    </div>
                </div>
                <div class="space-y-1">
                    <p class="text-xs font-bold text-black/40 uppercase">Ref: ${data.referenceNumber}</p>
                    <p class="text-xs text-black/40">Amount: ₱${data.amount}</p>
                </div>
                <a href="${data.screenshotURL}" target="_blank" class="block w-full h-32 bg-offwhite rounded-xl overflow-hidden border border-black/5 hover:border-primary transition-all">
                    <img src="${data.screenshotURL}" class="w-full h-full object-cover" referrerPolicy="no-referrer">
                </a>
                <div class="grid grid-cols-2 gap-3">
                    <button onclick="approvePayment('${docSnap.id}', '${data.userId}', '${data.planType || 'monthly'}')" class="py-2 bg-emerald-600 text-white text-xs font-bold rounded-lg hover:bg-emerald-700 transition-all">Approve</button>
                    <button onclick="rejectPayment('${docSnap.id}')" class="py-2 bg-red-100 text-red-600 text-xs font-bold rounded-lg hover:bg-red-200 transition-all">Reject</button>
                </div>
            `;
            list.appendChild(card);
        });
    } catch (error) {
        console.error("Admin fetch error:", error);
        list.innerHTML = '<div class="col-span-full text-center py-12 text-red-500">Error loading submissions.</div>';
    }
};

window.approvePayment = async function(submissionId, userId, planType) {
    if (!confirm(`Approve this ${planType} payment and grant access?`)) return;

    try {
        // 1. Update Submission Status
        await updateDoc(doc(db, "paymentSubmissions", submissionId), {
            status: "approved"
        });

        // 2. Update User Membership
        const userRef = doc(db, "users", userId);
        const now = new Date();
        
        const updateData = {
            membershipStart: serverTimestamp()
        };

        if (planType === 'lifetime') {
            updateData.membershipType = "premium_lifetime";
            updateData.role = "premium";
            updateData.membershipExpiry = null;
            updateData.lifetimeAccess = true;
        } else {
            const expiry = new Date();
            expiry.setDate(now.getDate() + 30);
            updateData.membershipType = "premium_monthly";
            updateData.role = "premium";
            updateData.membershipExpiry = Timestamp.fromDate(expiry);
            updateData.lifetimeAccess = false;
        }

        await updateDoc(userRef, updateData);

        alert(`Payment approved! User is now ${planType.toUpperCase()}.`);
        refreshSubmissions();
    } catch (error) {
        console.error("Approval error:", error);
        alert("Error approving payment.");
    }
};

window.rejectPayment = async function(submissionId) {
    if (!confirm("Reject this payment submission?")) return;

    try {
        await updateDoc(doc(db, "paymentSubmissions", submissionId), {
            status: "rejected"
        });
        alert("Payment rejected.");
        refreshSubmissions();
    } catch (error) {
        console.error("Rejection error:", error);
        alert("Error rejecting payment.");
    }
};

// --- AUTH LISTENER ---

onAuthStateChanged(auth, (user) => {
    if (user) {
        currentUser = user;
        initUser(user);
    } else {
        // Redirect to welcome if not logged in (optional, depends on app flow)
        // window.location.href = 'welcome.html';
        
        // For demo purposes, we'll use a mock user if no one is logged in
        console.log("No user logged in. Using demo mode.");
        currentUser = { uid: "demo_user", email: "demo@example.com", displayName: "Demo User" };
        initUser(currentUser);
    }
});
