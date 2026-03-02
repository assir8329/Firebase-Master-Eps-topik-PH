/* sidebar.js */
document.addEventListener('DOMContentLoaded', () => {
    const sidebarContainer = document.getElementById('sidebar');
    if (!sidebarContainer) return;

    // Determine base path for links
    const isSubPage = window.location.pathname.includes('/lessons/') || 
                     window.location.pathname.includes('/flashcards/') ||
                     window.location.pathname.includes('/billing/');
    const basePath = isSubPage ? '../../' : '';
    const lessonsPath = isSubPage ? '../index.html' : 'lessons/index.html';
    const flashcardsPath = isSubPage ? '../index.html' : 'flashcards/index.html';
    const billingPath = isSubPage ? '../index.html' : 'billing/index.html';
    
    // Correct paths based on actual structure
    const getPath = (target) => {
        const path = window.location.pathname;
        if (path.includes('/lessons/book')) return `../../${target}`;
        if (path.includes('/lessons/') || path.includes('/flashcards/') || path.includes('/billing/') || path.includes('/skill-test/')) return `../${target}`;
        return target;
    };

    // Inject Sidebar HTML
    sidebarContainer.innerHTML = `
        <div class="sidebar-logo">
            <div class="logo-icon">M</div>
            <div class="logo-text">
                <h1 class="font-bold text-lg leading-tight text-white">MASTER EPS</h1>
                <p class="text-[10px] text-white/50 tracking-widest uppercase">TOPIK PH</p>
            </div>
        </div>

        <nav class="sidebar-nav">
            <a href="${getPath('dashboard.html')}" class="sidebar-item" data-title="Dashboard">
                <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect width="7" height="9" x="3" y="3" rx="1"/><rect width="7" height="5" x="14" y="3" rx="1"/><rect width="7" height="9" x="14" y="12" rx="1"/><rect width="7" height="5" x="3" y="16" rx="1"/></svg>
                <span class="nav-text">Dashboard</span>
            </a>
            <a href="${getPath('lessons/index.html')}" class="sidebar-item" data-title="Lessons">
                <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M4 19.5v-15A2.5 2.5 0 0 1 6.5 2H20v20H6.5a2.5 2.5 0 0 1-2.5-2.5Z"/><path d="M8 7h6"/><path d="M8 11h8"/></svg>
                <span class="nav-text">Lessons</span>
            </a>
            <a href="${getPath('library.html')}" class="sidebar-item" data-title="Library">
                <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="m16 6 4 14"/><path d="M12 6v14"/><path d="M8 8v12"/><path d="M4 4v16"/></svg>
                <span class="nav-text">Library</span>
            </a>
            <a href="${getPath('flashcards/index.html')}" class="sidebar-item" data-title="Flashcards">
                <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M2 9V5a2 2 0 0 1 2-2h3.9a2 2 0 0 1 1.69.9l.81 1.2a2 2 0 0 0 1.67.9H20a2 2 0 0 1 2 2v10a2 2 0 0 1-2 2H4a2 2 0 0 1-2-2v-1Z"/><path d="M2 9h20"/></svg>
                <span class="nav-text">Flashcards</span>
            </a>
            <a href="${getPath('quiz.html')}" class="sidebar-item" data-title="Quiz">
                <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M12 2a10 10 0 1 0 10 10 10 10 0 0 0-10-10zM12 16v-1M12 8v4"/></svg>
                <span class="nav-text">Quiz</span>
            </a>
            <a href="${getPath('skill-test.html')}" class="sidebar-item" data-title="Skill Test">
                <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M14.5 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V7.5L14.5 2z"/><polyline points="14 2 14 8 20 8"/><line x1="16" y1="13" x2="8" y2="13"/><line x1="16" y1="17" x2="8" y2="17"/><line x1="10" y1="9" x2="8" y2="9"/></svg>
                <span class="nav-text">Skill Test</span>
            </a>
            <a href="${getPath('gamification.html')}" class="sidebar-item" data-title="Leaderboard">
                <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M6 9H4.5a2.5 2.5 0 0 1 0-5H6"/><path d="M18 9h1.5a2.5 2.5 0 0 0 0-5H18"/><path d="M4 22h16"/><path d="M10 14.66V17c0 .55-.47.98-.97 1.21C7.85 18.75 7 20.24 7 22"/><path d="M14 14.66V17c0 .55.47.98.97 1.21C16.15 18.75 17 20.24 17 22"/><path d="M18 2H6v7a6 6 0 0 0 12 0V2Z"/></svg>
                <span class="nav-text">Leaderboard</span>
            </a>
            <a href="${getPath('billing/index.html')}" class="sidebar-item" data-title="Billing">
                <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect width="20" height="14" x="2" y="5" rx="2"/><line x1="2" y1="10" x2="22" y2="10"/></svg>
                <span class="nav-text">Billing</span>
            </a>
            <a href="${getPath('profile.html')}" class="sidebar-item" data-title="Profile">
                <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M19 21v-2a4 4 0 0 0-4-4H9a4 4 0 0 0-4 4v2"/><circle cx="12" cy="7" r="4"/></svg>
                <span class="nav-text">Profile</span>
            </a>
        </nav>

        <div class="sidebar-premium">
            <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="#E9BC32" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" class="mb-3"><path d="m2 4 3 12h14l3-12-6 7-4-7-4 7-6-7zm3 16h14"/></svg>
            <h3 class="font-bold text-sm mb-1 text-white">Go Premium</h3>
            <p class="text-xs text-white/60 mb-4">Unlock 50+ Mock Tests & Advanced Lessons</p>
            <button class="upgrade-btn w-full py-2 bg-accent text-primary font-bold text-xs rounded-lg hover:bg-white transition-colors">
                <span>Upgrade Now</span>
            </button>
        </div>
    `;

    const mainContent = document.querySelector('.main-content') || document.getElementById('main-content');
    const toggleBtn = document.getElementById('sidebarToggle') || document.getElementById('sidebar-toggle');
    
    // Create overlay if it doesn't exist
    let sidebarOverlay = document.getElementById('sidebarOverlay');
    if (!sidebarOverlay) {
        sidebarOverlay = document.createElement('div');
        sidebarOverlay.id = 'sidebarOverlay';
        sidebarOverlay.className = 'sidebar-overlay';
        document.body.appendChild(sidebarOverlay);
    }

    // Load saved state
    const isCollapsed = localStorage.getItem('sidebarCollapsed') === 'true' || localStorage.getItem('sidebar-collapsed') === 'true';
    if (isCollapsed && window.innerWidth > 768) {
        sidebarContainer.classList.add('collapsed');
        if (mainContent) mainContent.classList.add('expanded');
    }

    function toggleSidebar() {
        if (window.innerWidth <= 768) {
            sidebarContainer.classList.toggle('active');
            sidebarOverlay.classList.toggle('active');
        } else {
            const collapsing = sidebarContainer.classList.toggle('collapsed');
            if (mainContent) {
                if (collapsing) mainContent.classList.add('expanded');
                else mainContent.classList.remove('expanded');
            }
            localStorage.setItem('sidebarCollapsed', collapsing);
            localStorage.setItem('sidebar-collapsed', collapsing);
        }
    }

    if (toggleBtn) {
        toggleBtn.addEventListener('click', (e) => {
            e.stopPropagation();
            toggleSidebar();
        });
    }

    if (sidebarOverlay) {
        sidebarOverlay.addEventListener('click', () => {
            sidebarContainer.classList.remove('active');
            sidebarOverlay.classList.remove('active');
        });
    }

    // Close sidebar on mobile when clicking a link
    const navLinks = sidebarContainer.querySelectorAll('.sidebar-item');
    navLinks.forEach(link => {
        link.addEventListener('click', () => {
            if (window.innerWidth <= 768) {
                sidebarContainer.classList.remove('active');
                sidebarOverlay.classList.remove('active');
            }
        });
    });

    // Handle window resize
    window.addEventListener('resize', () => {
        if (window.innerWidth > 768) {
            sidebarContainer.classList.remove('active');
            sidebarOverlay.classList.remove('active');
            
            const shouldBeCollapsed = localStorage.getItem('sidebarCollapsed') === 'true';
            if (shouldBeCollapsed) {
                sidebarContainer.classList.add('collapsed');
                if (mainContent) mainContent.classList.add('expanded');
            } else {
                sidebarContainer.classList.remove('collapsed');
                if (mainContent) mainContent.classList.remove('expanded');
            }
        } else {
            sidebarContainer.classList.remove('collapsed');
            if (mainContent) mainContent.classList.remove('expanded');
        }
    });

    // Set active link based on current URL
    const currentPath = window.location.pathname;
    navLinks.forEach(link => {
        const href = link.getAttribute('href');
        if (href && currentPath.includes(href.replace('../', '').replace('../../', '')) && href !== '#' && href !== '/' && href !== '') {
            link.classList.add('active');
        }
    });

    // Global Upgrade Button Logic
    document.querySelectorAll(".upgrade-btn").forEach(btn => {
        btn.addEventListener("click", (e) => {
            if (!btn.closest('a') || !btn.closest('a').getAttribute('href').includes('billing')) {
                e.preventDefault();
                document.body.style.opacity = "0.5";
                const billingTarget = getPath('billing/index.html');
                setTimeout(() => {
                    window.location.href = billingTarget;
                }, 200);
            }
        });
    });
});
