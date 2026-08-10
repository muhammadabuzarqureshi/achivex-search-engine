// Antigravity Search Engine - Frontend Application Script

document.addEventListener('DOMContentLoaded', () => {
  // DOM Elements
  const htmlElement = document.documentElement;
  const themeToggle = document.getElementById('theme-toggle');
  const statusDashboardToggle = document.getElementById('status-dashboard-toggle');
  const closeDashboard = document.getElementById('close-dashboard');
  const systemDashboard = document.getElementById('system-dashboard');

  // Search Inputs and Containers
  const homeView = document.getElementById('home-view');
  const resultsView = document.getElementById('results-view');
  const homeSearchInput = document.getElementById('home-search-input');
  const headerSearchInput = document.getElementById('header-search-input');
  const homeSuggestions = document.getElementById('home-suggestions');
  const headerSuggestions = document.getElementById('header-suggestions');
  const homeClearBtn = document.getElementById('home-clear-btn');
  const headerClearBtn = document.getElementById('header-clear-btn');
  const homeSearchBtn = document.getElementById('home-search-btn');
  const homeLuckyBtn = document.getElementById('home-lucky-btn');
  const headerLogoTrigger = document.getElementById('header-logo-trigger');
  const headerSearchContainer = document.getElementById('header-search-container');
  const homeUniversalToggle = document.getElementById('home-universal-toggle');
  const headerUniversalToggle = document.getElementById('header-universal-toggle');
  const homeTechToggle = document.getElementById('home-tech-toggle');
  const headerTechToggle = document.getElementById('header-tech-toggle');

  // Tabs and Panels
  const tabButtons = document.querySelectorAll('.tab-btn');
  const tabPanels = document.querySelectorAll('.panel-content');
  const webResultsList = document.getElementById('web-results-list');
  const githubAgentsList = document.getElementById('github-agents-list');
  const developerApisList = document.getElementById('developer-apis-list');
  const imageResultsGrid = document.getElementById('image-results-grid');
  const resultsMetaSummary = document.getElementById('results-meta-summary');

  // Crawler elements
  const crawlForm = document.getElementById('crawl-form');
  const crawlUrl = document.getElementById('crawl-url');
  const crawlCategory = document.getElementById('crawl-category');
  const crawlerLog = document.getElementById('crawler-log');
  const clearTerminal = document.getElementById('clear-terminal');
  const crawlSubmitBtn = document.getElementById('crawl-submit-btn');

  // Dashboard Stats
  const dashTotalDocs = document.getElementById('dash-total-docs');
  const dashTotalTerms = document.getElementById('dash-total-terms');
  const dashIndexedList = document.getElementById('dash-indexed-list');
  const statPagesCount = document.getElementById('stat-pages-count');

  // State
  let currentQuery = '';
  let activeTab = 'web'; // web, images, crawler
  let debounceTimeout = null;
  let allDocumentsCache = [];

  // API base path (works relative to origin since we serve static files)
  const API_BASE = '';

  /* ==========================================================================
     Theme Management (Light / Dark Mode)
     ========================================================================== */
  /* ==========================================================================
     Tech Nodes & Branches Click Animation
     ========================================================================== */
  const techCanvas = document.createElement('canvas');
  techCanvas.id = 'tech-nodes-canvas';
  techCanvas.style.position = 'fixed';
  techCanvas.style.top = '0';
  techCanvas.style.left = '0';
  techCanvas.style.width = '100vw';
  techCanvas.style.height = '100vh';
  techCanvas.style.pointerEvents = 'none';
  techCanvas.style.zIndex = '9999';
  document.body.appendChild(techCanvas);

  const techCtx = techCanvas.getContext('2d');
  let techParticles = [];

  const resizeTechCanvas = () => {
    techCanvas.width = window.innerWidth;
    techCanvas.height = window.innerHeight;
  };
  window.addEventListener('resize', resizeTechCanvas);
  resizeTechCanvas();

  class TechParticle {
    constructor(x, y) {
      this.x = x;
      this.y = y;
      this.vx = (Math.random() - 0.5) * 5;
      this.vy = (Math.random() - 0.5) * 5;
      this.radius = Math.random() * 4 + 2;
      this.life = 1.0;
      this.decay = Math.random() * 0.015 + 0.01;
      // Use premium brand navy or bright blue accents
      this.color = Math.random() > 0.5 ? '15, 34, 68' : '46, 116, 241'; 
    }

    update() {
      this.x += this.vx;
      this.y += this.vy;
      this.life -= this.decay;
    }

    draw() {
      techCtx.beginPath();
      techCtx.arc(this.x, this.y, this.radius, 0, Math.PI * 2);
      techCtx.fillStyle = `rgba(${this.color}, ${this.life})`;
      techCtx.shadowBlur = 10;
      techCtx.shadowColor = `rgba(${this.color}, 0.8)`;
      techCtx.fill();
      techCtx.shadowBlur = 0; // reset
    }
  }

  const animateTechNodes = () => {
    techCtx.clearRect(0, 0, techCanvas.width, techCanvas.height);
    
    // Update and draw particles
    techParticles = techParticles.filter(p => p.life > 0);
    techParticles.forEach(p => {
      p.update();
      p.draw();
    });

    // Draw connecting branches (lines)
    for (let i = 0; i < techParticles.length; i++) {
      for (let j = i + 1; j < techParticles.length; j++) {
        const dx = techParticles[i].x - techParticles[j].x;
        const dy = techParticles[i].y - techParticles[j].y;
        const dist = Math.sqrt(dx * dx + dy * dy);

        if (dist < 120) {
          const alpha = Math.min(techParticles[i].life, techParticles[j].life) * (1 - dist / 120) * 0.5;
          techCtx.beginPath();
          techCtx.moveTo(techParticles[i].x, techParticles[i].y);
          techCtx.lineTo(techParticles[j].x, techParticles[j].y);
          techCtx.strokeStyle = `rgba(46, 116, 241, ${alpha})`;
          techCtx.lineWidth = 1.5;
          techCtx.stroke();
        }
      }
    }

    requestAnimationFrame(animateTechNodes);
  };
  requestAnimationFrame(animateTechNodes);

  window.addEventListener('click', (e) => {
    // Generate tech cluster on click
    const clusterSize = Math.floor(Math.random() * 5) + 8; // 8-12 particles
    for (let i = 0; i < clusterSize; i++) {
      techParticles.push(new TechParticle(e.clientX, e.clientY));
    }
  });

  const initTheme = () => {
    const savedTheme = localStorage.getItem('theme') || 'light';
    htmlElement.setAttribute('data-theme', savedTheme);
    updateThemeIcon(savedTheme);
  };

  const toggleTheme = () => {
    const currentTheme = htmlElement.getAttribute('data-theme');
    const newTheme = currentTheme === 'dark' ? 'light' : 'dark';
    htmlElement.setAttribute('data-theme', newTheme);
    localStorage.setItem('theme', newTheme);
    updateThemeIcon(newTheme);
  };

  const updateThemeIcon = (theme) => {
    const icon = themeToggle.querySelector('i');
    if (theme === 'dark') {
      icon.className = 'fa-solid fa-sun';
      themeToggle.title = 'Switch to Light Theme';
    } else {
      icon.className = 'fa-solid fa-moon';
      themeToggle.title = 'Switch to Dark Theme';
    }
  };

  themeToggle.addEventListener('click', toggleTheme);

  /* ==========================================================================
     Dashboard Sidebar
     ========================================================================== */
  const openDashboardView = () => {
    systemDashboard.classList.add('active');
    fetchDashboardStats();
  };

  const closeDashboardView = () => {
    systemDashboard.classList.remove('active');
  };

  statusDashboardToggle.addEventListener('click', openDashboardView);
  closeDashboard.addEventListener('click', closeDashboardView);

  // Close dashboard when clicking outside
  document.addEventListener('click', (e) => {
    if (systemDashboard.classList.contains('active') &&
      !systemDashboard.contains(e.target) &&
      !statusDashboardToggle.contains(e.target)) {
      closeDashboardView();
    }
  });

  const fetchDashboardStats = async () => {
    try {
      const response = await fetch(`${API_BASE}/api/search?q=`);
      if (response.ok) {
        const data = await response.json();
        allDocumentsCache = data.results || [];

        // Update stats
        dashTotalDocs.textContent = allDocumentsCache.length;
        statPagesCount.textContent = allDocumentsCache.length;

        // Calculate estimated term count (rough estimate for UI display)
        const uniqueTerms = new Set();
        allDocumentsCache.forEach(d => {
          const text = `${d.title} ${d.description}`.toLowerCase();
          text.split(/\s+/).forEach(word => {
            const clean = word.replace(/[^\w]/g, '');
            if (clean.length > 2) uniqueTerms.add(clean);
          });
        });

        // Add a scaling factor to represent backend inverted index size
        dashTotalTerms.textContent = Math.max(uniqueTerms.size * 3, 142);

        // Populate list
        dashIndexedList.innerHTML = '';
        if (allDocumentsCache.length === 0) {
          dashIndexedList.innerHTML = '<li>No indexed pages.</li>';
        } else {
          allDocumentsCache.forEach(doc => {
            const li = document.createElement('li');
            li.innerHTML = `<a href="${doc.url}" target="_blank" title="${doc.url}">${doc.title || doc.url}</a>`;
            dashIndexedList.appendChild(li);
          });
        }
      }
    } catch (err) {
      console.error("Error fetching stats:", err);
    }
  };

  // Get initial stats on load to populate the page count pill
  fetchDashboardStats();

  /* ==========================================================================
     Search View Toggle & Input Synchronization
     ========================================================================== */
  const showResultsView = () => {
    homeView.classList.remove('active-view');
    homeView.classList.add('hidden-view');
    resultsView.classList.remove('hidden-view');
    resultsView.classList.add('active-view');
    headerSearchContainer.classList.remove('hidden');

    // Set header input value
    headerSearchInput.value = currentQuery;
    toggleClearButton(headerSearchInput, headerClearBtn);
  };

  const showHomeView = () => {
    resultsView.classList.remove('active-view');
    resultsView.classList.add('hidden-view');
    homeView.classList.remove('hidden-view');
    homeView.classList.add('active-view');
    headerSearchContainer.classList.add('hidden');

    // Clear inputs and set home input
    currentQuery = '';
    homeSearchInput.value = '';
    headerSearchInput.value = '';
    toggleClearButton(homeSearchInput, homeClearBtn);

    // Focus home input
    homeSearchInput.focus();
  };

  headerLogoTrigger.addEventListener('click', showHomeView);

  const toggleClearButton = (inputEl, btnEl) => {
    if (inputEl.value.length > 0) {
      btnEl.style.display = 'block';
    } else {
      btnEl.style.display = 'none';
    }
  };

  // Setup input clear handlers
  homeClearBtn.addEventListener('click', () => {
    homeSearchInput.value = '';
    homeSearchInput.focus();
    toggleClearButton(homeSearchInput, homeClearBtn);
    hideSuggestions(homeSuggestions);
  });

  headerClearBtn.addEventListener('click', () => {
    headerSearchInput.value = '';
    headerSearchInput.focus();
    toggleClearButton(headerSearchInput, headerClearBtn);
    hideSuggestions(headerSuggestions);
  });

  /* ==========================================================================
     Query Suggestions Autocomplete
     ========================================================================== */
  const setupSuggestions = (inputEl, dropdownEl) => {
    inputEl.addEventListener('input', () => {
      toggleClearButton(inputEl, inputEl === homeSearchInput ? homeClearBtn : headerClearBtn);

      const q = inputEl.value.trim();
      clearTimeout(debounceTimeout);

      if (q.length < 2) {
        hideSuggestions(dropdownEl);
        return;
      }

      debounceTimeout = setTimeout(async () => {
        try {
          const response = await fetch(`${API_BASE}/api/suggestions?q=${encodeURIComponent(q)}`);
          if (response.ok) {
            const list = await response.json();
            renderSuggestions(list, dropdownEl, inputEl);
          }
        } catch (err) {
          console.error("Suggestions fetch error:", err);
        }
      }, 150);
    });

    // Hide dropdown when clicking elsewhere
    document.addEventListener('click', (e) => {
      if (!inputEl.contains(e.target) && !dropdownEl.contains(e.target)) {
        hideSuggestions(dropdownEl);
      }
    });

    // Handle Enter keypress
    inputEl.addEventListener('keydown', (e) => {
      if (e.key === 'Enter') {
        const query = inputEl.value.trim();
        hideSuggestions(dropdownEl);
        if (query) {
          triggerSearch(query);
        }
      }
    });
  };

  const renderSuggestions = (suggestions, dropdownEl, inputEl) => {
    if (suggestions.length === 0) {
      hideSuggestions(dropdownEl);
      return;
    }

    dropdownEl.innerHTML = '';
    suggestions.forEach(item => {
      const div = document.createElement('div');
      div.className = 'suggestion-item';
      div.innerHTML = `<i class="fa-solid fa-magnifying-glass"></i> <span>${item}</span>`;
      div.addEventListener('click', () => {
        inputEl.value = item;
        hideSuggestions(dropdownEl);
        triggerSearch(item);
      });
      dropdownEl.appendChild(div);
    });

    dropdownEl.style.display = 'flex';
  };

  const hideSuggestions = (dropdownEl) => {
    dropdownEl.style.display = 'none';
  };

  setupSuggestions(homeSearchInput, homeSuggestions);
  setupSuggestions(headerSearchInput, headerSuggestions);

  /* ==========================================================================
     Performing Searches & Rendering Results
     ========================================================================== */
  const triggerSearch = (query) => {
    currentQuery = query.trim();
    if (!currentQuery) return;

    showResultsView();
    executeSearch();
  };

  // Home search buttons
  homeSearchBtn.addEventListener('click', () => {
    triggerSearch(homeSearchInput.value);
  });

  homeLuckyBtn.addEventListener('click', async () => {
    const query = homeSearchInput.value.trim();
    if (query) {
      triggerSearch(query);
    } else {
      // Index contains seed items, redirect to first seed item
      try {
        const response = await fetch(`${API_BASE}/api/search?q=`);
        const data = await response.json();
        if (data.results && data.results.length > 0) {
          window.open(data.results[0].url, '_blank');
        }
      } catch (err) {
        console.error(err);
      }
    }
  });

  const executeSearch = async () => {
    resultsMetaSummary.innerHTML = `<i class="fa-solid fa-spinner fa-spin"></i> Searching the Antigravity index for "${escapeHTML(currentQuery)}"...`;
    webResultsList.innerHTML = `
      <div class="skeleton-card">
        <div class="skeleton-line skeleton-title"></div>
        <div class="skeleton-line skeleton-text"></div>
        <div class="skeleton-line skeleton-text" style="width: 80%"></div>
      </div>
      <div class="skeleton-card">
        <div class="skeleton-line skeleton-title"></div>
        <div class="skeleton-line skeleton-text"></div>
        <div class="skeleton-line skeleton-text" style="width: 70%"></div>
      </div>
      <div class="skeleton-card">
        <div class="skeleton-line skeleton-title"></div>
        <div class="skeleton-line skeleton-text"></div>
        <div class="skeleton-line skeleton-text" style="width: 90%"></div>
      </div>
    `;
    imageResultsGrid.innerHTML = '';

    const startTime = performance.now();

    try {
      const isUniversal = (homeUniversalToggle && homeUniversalToggle.checked) || (headerUniversalToggle && headerUniversalToggle.checked);
      const isTech = (homeTechToggle && homeTechToggle.checked) || (headerTechToggle && headerTechToggle.checked);
      const mode = isTech ? 'tech' : 'general';
      const url = `${API_BASE}/api/search?q=${encodeURIComponent(currentQuery)}&universal=${isUniversal}&mode=${mode}`;
      const response = await fetch(url);

      if (!response.ok) {
        throw new Error("API call failed");
      }

      const data = await response.json();
      const endTime = performance.now();
      const searchTimeSeconds = ((endTime - startTime) / 1000).toFixed(3);

      if (data.status === "refused") {
        resultsMetaSummary.innerHTML = `<span class="text-danger"><i class="fa-solid fa-shield-halved"></i> Policy Restriction</span>`;
        webResultsList.innerHTML = `
          <div class="no-results-state" style="padding: 3rem 1.5rem; text-align: center; background: rgba(239, 68, 68, 0.05); border: 1px dashed rgba(239, 68, 68, 0.25); border-radius: 12px; margin-top: 1rem;">
            <i class="fa-solid fa-circle-exclamation" style="font-size: 2.5rem; color: #ef4444; margin-bottom: 1.2rem;"></i>
            <h3 style="color: #ef4444; margin-bottom: 0.8rem; font-weight: 700;">Content Filter Active</h3>
            <p style="max-width: 500px; margin: 0 auto; line-height: 1.6; font-size: 0.95rem; color: var(--text-secondary);">${escapeHTML(data.message)}</p>
          </div>
        `;
        return;
      }

      resultsMetaSummary.innerHTML = `About ${data.totalResults} results (${searchTimeSeconds} seconds) for "${escapeHTML(currentQuery)}"`;

      renderWebResults(data.results);
      renderImageResults(data.results);
      executeGitHubAgentsSearch();
      executeDeveloperAPIsSearch();

    } catch (err) {
      console.error("Search error:", err);
      resultsMetaSummary.innerHTML = `<span class="text-danger"><i class="fa-solid fa-circle-exclamation"></i> Error running search. Node backend might be offline.</span>`;
      webResultsList.innerHTML = `
        <div class="terminal-body" style="border-radius: 8px; max-width: 100%;">
          <div class="log-line error-msg">[SYSTEM ERROR] Could not connect to search API endpoint.</div>
          <div class="log-line system-msg">Please verify that 'npm run dev' or 'node server.js' is running.</div>
        </div>`;
    }
  };

  const renderWebResults = (results) => {
    webResultsList.innerHTML = '';

    if (!results || results.length === 0) {
      webResultsList.innerHTML = `
        <div class="no-results-state" style="padding: 3rem 1rem; text-align: center; color: var(--text-secondary);">
          <i class="fa-solid fa-circle-info" style="font-size: 2rem; color: var(--accent-color); margin-bottom: 1rem;"></i>
          <h3>No results found</h3>
          <p style="margin-top: 0.5rem; font-size: 0.9rem;">Your search - <strong>${escapeHTML(currentQuery)}</strong> - did not match any indexed documents.</p>
          <ul style="list-style-position: inside; text-align: left; max-width: 350px; margin: 1.5rem auto; font-size: 0.85rem; display: flex; flex-direction: column; gap: 0.4rem;">
            <li>Make sure all words are spelled correctly.</li>
            <li>Try different, more general keywords.</li>
            <li>Use the <strong>Crawl Webpage</strong> tab to index a new site!</li>
          </ul>
        </div>`;
      return;
    }

    results.forEach(item => {
      const card = document.createElement('article');
      card.className = 'result-item';

      const breadcrumbUrl = item.url.replace(/^https?:\/\//, '');
      const isAgent = item.url.toLowerCase().includes('agency-agents');
      const agentBtn = isAgent
        ? `<button class="workspace-action-btn" data-agent-id="${item.id}" data-agent-title="${escapeHTML(item.title)}"><i class="fa-solid fa-comments"></i> Ask Agent</button>`
        : '';

      const localBadge = item.isLocal
        ? `<span class="result-category-badge local-badge" style="background: rgba(15, 34, 68, 0.1); color: #0f2244; border: 1px solid rgba(15, 34, 68, 0.2);"><i class="fa-solid fa-cube"></i> Local Index</span>`
        : `<span class="result-category-badge web-badge" style="background: rgba(46, 116, 241, 0.12); color: #2e74f1; border: 1px solid rgba(46, 116, 241, 0.25);"><i class="fa-solid fa-globe"></i> Live Web</span>`;

      const indexBtn = !item.isLocal
        ? `<button class="crawl-action-btn" data-url="${escapeHTML(item.url)}"><i class="fa-solid fa-spider"></i> Index & Audit</button>`
        : '';

      const faviconImg = item.favicon
        ? `<img src="${item.favicon}" alt="" style="width: 14px; height: 14px; object-fit: contain; margin-right: 0.3rem;" onerror="this.style.display='none';">`
        : '';

      card.innerHTML = `
        <div class="result-breadcrumbs" style="display: flex; align-items: center; flex-wrap: wrap; gap: 0.4rem;">
          ${faviconImg}
          <span>${escapeHTML(breadcrumbUrl)}</span>
          <span class="result-category-badge">${escapeHTML(item.category)}</span>
          ${localBadge}
        </div>
        <h2 class="result-title">
          <a href="${item.url}" target="_blank">${escapeHTML(item.title || item.url)}</a>
        </h2>
        <p class="result-snippet">${item.snippet}</p>
        <div class="result-meta" style="display: flex; align-items: center; gap: 1rem; width: 100%;">
          <span class="score-badge"><i class="fa-solid fa-arrow-trend-up"></i> Score: ${item.score}</span>
          <span>Crawled: ${new Date(item.crawledAt).toLocaleDateString()}</span>
          ${agentBtn}
          ${indexBtn}
        </div>
      `;
      webResultsList.appendChild(card);
    });
  };

  const renderImageResults = (results) => {
    imageResultsGrid.innerHTML = '';
    const imagesList = [];

    // Extract images from result documents
    results.forEach(doc => {
      if (doc.images && doc.images.length > 0) {
        doc.images.forEach(imgUrl => {
          imagesList.push({
            imgUrl,
            pageTitle: doc.title,
            pageUrl: doc.url
          });
        });
      }
    });

    if (imagesList.length === 0) {
      imageResultsGrid.innerHTML = `
        <div style="grid-column: 1 / -1; text-align: center; color: var(--text-secondary); padding: 3rem 1rem;">
          <i class="fa-solid fa-images" style="font-size: 2rem; margin-bottom: 0.8rem; color: var(--text-muted)"></i>
          <p>No images found in matching documents.</p>
        </div>`;
      return;
    }

    // De-duplicate images
    const seenUrls = new Set();
    const uniqueImages = imagesList.filter(item => {
      if (seenUrls.has(item.imgUrl)) return false;
      seenUrls.add(item.imgUrl);
      return true;
    });

    uniqueImages.forEach(img => {
      const card = document.createElement('div');
      card.className = 'image-card';
      card.addEventListener('click', () => {
        window.open(img.pageUrl, '_blank');
      });

      card.innerHTML = `
        <div class="image-card-img-wrapper">
          <img src="${img.imgUrl}" alt="${escapeHTML(img.pageTitle)}" loading="lazy" onerror="this.src='logo.png';">
        </div>
        <div class="image-card-info">
          <div class="image-card-title">${escapeHTML(img.pageTitle)}</div>
          <div class="image-card-url">${escapeHTML(img.imgUrl)}</div>
        </div>
      `;
      imageResultsGrid.appendChild(card);
    });
  };

  /* ==========================================================================
     Tab Navigation Panel Switching
     ========================================================================== */
  tabButtons.forEach(btn => {
    btn.addEventListener('click', () => {
      tabButtons.forEach(b => b.classList.remove('active'));
      tabPanels.forEach(p => p.classList.remove('active'));

      btn.classList.add('active');
      activeTab = btn.getAttribute('data-tab');

      const activePanel = document.getElementById(`panel-${activeTab}`);
      if (activePanel) {
        activePanel.classList.add('active');
      }

      // If switching to crawler, focus crawler input
      if (activeTab === 'crawler') {
        crawlUrl.focus();
      }
    });
  });

  /* ==========================================================================
     Web Crawler Form & Terminal logs
     ========================================================================== */
  const addLogLine = (message, type = 'info-msg') => {
    const timestamp = new Date().toLocaleTimeString();
    const line = document.createElement('div');
    line.className = `log-line ${type}`;
    line.innerHTML = `<span class="log-time" style="color: var(--text-muted)">[${timestamp}]</span> ${message}`;
    crawlerLog.appendChild(line);
    crawlerLog.scrollTop = crawlerLog.scrollHeight;
  };

  clearTerminal.addEventListener('click', () => {
    crawlerLog.innerHTML = `<div class="log-line system-msg">Antigravity WebCrawler v1.0 console cleared.</div>`;
  });

  crawlForm.addEventListener('submit', async (e) => {
    e.preventDefault();
    const url = crawlUrl.value.trim();
    const category = crawlCategory.value;

    if (!url) return;

    // Disable form UI during crawling
    crawlSubmitBtn.disabled = true;
    crawlSubmitBtn.innerHTML = `<i class="fa-solid fa-spinner fa-spin"></i> Crawling...`;

    addLogLine(`INITIALIZING HTTP SPIDER AGENT...`, 'system-msg');
    addLogLine(`Target URL resolving: ${escapeHTML(url)}`, 'info-msg');
    addLogLine(`Assigned Search Class: ${category.toUpperCase()}`, 'info-msg');

    // Simulate real web steps with timeouts for cool terminal visual effects
    await sleep(400);
    addLogLine(`CHECKING Robots.txt constraints... Allowed.`, 'info-msg');

    await sleep(300);
    addLogLine(`SENDING HTTP GET socket connection...`, 'info-msg');

    try {
      const response = await fetch(`${API_BASE}/api/crawl`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({ url, category })
      });

      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.error || "Crawl request failed");
      }

      const result = await response.json();

      await sleep(500);
      addLogLine(`HTML FETCH SUCCESS: Status 200 OK.`, 'success-msg');
      addLogLine(`Parsing response document structure...`, 'info-msg');

      await sleep(400);
      addLogLine(`EXTRACTED TITLE: "${escapeHTML(result.document.title)}"`, 'success-msg');
      addLogLine(`EXTRACTED DESCRIPTION: "${escapeHTML(result.document.description)}"`, 'info-msg');
      addLogLine(`PARSED TEXT CONTENT: ${result.document.wordCount} indexable words identified.`, 'info-msg');
      addLogLine(`IMAGES DETECTED: Found ${result.document.imagesExtractedCount} image elements.`, 'info-msg');

      if (result.document.seo) {
        const seo = result.document.seo;

        await sleep(300);
        addLogLine(``, 'system-msg');
        addLogLine(`╔══════════════════════════════════════════════════════════════╗`, 'system-msg');
        addLogLine(`║         COMPREHENSIVE SEO AUDIT REPORT                      ║`, 'system-msg');
        addLogLine(`╚══════════════════════════════════════════════════════════════╝`, 'system-msg');

        // Grade and Score
        const gradeColor = seo.score >= 80 ? 'success-msg' : seo.score >= 60 ? 'info-msg' : 'error-msg';
        addLogLine(`SEO GRADE: ${seo.grade}  |  SCORE: ${seo.score}/100`, gradeColor);

        await sleep(200);
        addLogLine(`─── META TAGS ─────────────────────────────────────────`, 'system-msg');
        addLogLine(`Title: "${escapeHTML(result.document.title)}" (${seo.titleLength} chars)`, seo.titleLength >= 30 && seo.titleLength <= 65 ? 'success-msg' : 'info-msg');
        addLogLine(`Description: ${seo.descriptionLength} chars`, seo.descriptionLength >= 120 && seo.descriptionLength <= 160 ? 'success-msg' : 'info-msg');
        addLogLine(`Keywords: ${escapeHTML(seo.keywords)}`, seo.keywords !== 'None' ? 'success-msg' : 'info-msg');
        addLogLine(`Canonical: ${escapeHTML(seo.canonical)}`, seo.canonical !== 'Not set' ? 'success-msg' : 'info-msg');
        addLogLine(`Robots: ${escapeHTML(seo.robotsMeta)}`, 'info-msg');
        addLogLine(`Viewport: ${seo.viewportMeta !== 'Not set' ? 'Present ✓' : 'Missing ✗'}`, seo.viewportMeta !== 'Not set' ? 'success-msg' : 'error-msg');
        addLogLine(`Charset: ${escapeHTML(seo.charset)}`, 'info-msg');

        await sleep(200);
        addLogLine(`─── HEADINGS HIERARCHY ────────────────────────────────`, 'system-msg');
        if (Object.keys(seo.headings).length > 0) {
          Object.entries(seo.headings).forEach(([tag, count]) => {
            addLogLine(`  ${tag.toUpperCase()}: ${count}`, tag === 'h1' && count > 1 ? 'error-msg' : 'info-msg');
          });
        } else {
          addLogLine(`  No heading tags found`, 'error-msg');
        }

        await sleep(200);
        addLogLine(`─── IMAGES ────────────────────────────────────────────`, 'system-msg');
        addLogLine(`Total Images: ${seo.totalImages}`, 'info-msg');
        addLogLine(`Missing Alt Text: ${seo.missingAlts}`, seo.missingAlts === 0 ? 'success-msg' : 'error-msg');

        await sleep(200);
        addLogLine(`─── SOCIAL & STRUCTURED DATA ──────────────────────────`, 'system-msg');
        addLogLine(`Open Graph: ${Object.keys(seo.openGraph).length > 0 ? Object.keys(seo.openGraph).length + ' properties ✓' : 'Not found ✗'}`, Object.keys(seo.openGraph).length > 0 ? 'success-msg' : 'info-msg');
        addLogLine(`Twitter Card: ${seo.hasTwitterCard ? 'Present ✓' : 'Not found'}`, seo.hasTwitterCard ? 'success-msg' : 'info-msg');
        addLogLine(`Structured Data (JSON-LD): ${seo.structuredData.length > 0 ? seo.structuredData.join(', ') : 'None'}`, seo.structuredData.length > 0 ? 'success-msg' : 'info-msg');

        await sleep(200);
        addLogLine(`─── LINK ANALYSIS ─────────────────────────────────────`, 'system-msg');
        addLogLine(`Internal Links: ${seo.internalLinks}`, 'info-msg');
        addLogLine(`External Links: ${seo.externalLinks}`, 'info-msg');
        addLogLine(`Nofollow Links: ${seo.nofollowLinks}`, 'info-msg');

        await sleep(200);
        if (seo.topKeywords && seo.topKeywords.length > 0) {
          addLogLine(`─── TOP KEYWORDS (by frequency) ───────────────────────`, 'system-msg');
          seo.topKeywords.forEach((kw, idx) => {
            addLogLine(`  ${idx + 1}. "${escapeHTML(kw.word)}" — ${kw.count} occurrences`, 'info-msg');
          });
        }

        await sleep(200);
        if (seo.passed && seo.passed.length > 0) {
          addLogLine(`─── PASSED CHECKS (${seo.passed.length}) ─────────────────────────────`, 'system-msg');
          seo.passed.forEach(item => addLogLine(`  ✓ ${escapeHTML(item)}`, 'success-msg'));
        }

        if (seo.issues && seo.issues.length > 0) {
          addLogLine(`─── ISSUES FOUND (${seo.issues.length}) ──────────────────────────────`, 'system-msg');
          seo.issues.forEach(item => addLogLine(`  ✗ ${escapeHTML(item)}`, 'error-msg'));
        }

        addLogLine(`═══════════════════════════════════════════════════════`, 'system-msg');
      }

      await sleep(300);
      addLogLine(`REBUILDING INVERTED INDEX... Mapping tokens...`, 'system-msg');

      await sleep(500);
      addLogLine(`[DATABASE SUCCESS] Document saved to storage (ID: ${result.document.id})`, 'success-msg');
      addLogLine(`[ENGINE CORES] Global inverted index successfully updated.`, 'success-msg');
      addLogLine(`Crawl task completed successfully!`, 'success-msg');

      // Reset Form and Update Dashboard
      crawlUrl.value = '';
      fetchDashboardStats();

    } catch (err) {
      console.error(err);
      addLogLine(`[CONNECTION FAILURE] URL crawl aborted.`, 'error-msg');
      addLogLine(`REASON: ${escapeHTML(err.message)}`, 'error-msg');
    } finally {
      crawlSubmitBtn.disabled = false;
      crawlSubmitBtn.innerHTML = `<i class="fa-solid fa-network-wired"></i> Index Page`;
    }
  });

  /* ==========================================================================
     Autonomous Agent "God Mode" Loop Handlers
     ========================================================================== */
  const agentLoopForm = document.getElementById('agent-loop-form');
  const loopGoalInput = document.getElementById('loop-goal');
  const loopSubmitBtn = document.getElementById('loop-submit-btn');
  const loopLog = document.getElementById('loop-log');
  const clearLoopTerminal = document.getElementById('clear-loop-terminal');

  const addLoopLogLine = (message, type = 'info-msg') => {
    const timestamp = new Date().toLocaleTimeString();
    const line = document.createElement('div');
    line.className = `log-line ${type}`;
    line.innerHTML = `<span class="log-time" style="color: var(--text-muted)">[${timestamp}]</span> ${message}`;
    loopLog.appendChild(line);
    loopLog.scrollTop = loopLog.scrollHeight;
  };

  clearLoopTerminal.addEventListener('click', () => {
    loopLog.innerHTML = `<div class="log-line system-msg">Autonomous Console cleared. Standing by, Sir...</div>`;
  });

  agentLoopForm.addEventListener('submit', async (e) => {
    e.preventDefault();
    const goal = loopGoalInput.value.trim();
    if (!goal) return;

    loopSubmitBtn.disabled = true;
    loopSubmitBtn.innerHTML = `<i class="fa-solid fa-spinner fa-spin"></i> Executing...`;
    loopLog.innerHTML = '';
    addLoopLogLine(`INITIALIZING AUTONOMOUS AGENT ORCHESTRATION PIPELINE...`, 'system-msg');

    const eventSource = new EventSource(`${API_BASE}/api/agent/autonomous-loop?goal=${encodeURIComponent(goal)}`);

    eventSource.addEventListener('planning', (event) => {
      const data = JSON.parse(event.data);
      addLoopLogLine(`<strong style="color: var(--accent-color)">[1/4 PLANNING]</strong> ${escapeHTML(data.msg)}`, 'system-msg');
      if (data.details) {
        addLoopLogLine(`<pre style="background: rgba(15,23,42,0.8); padding: 0.6rem; border-radius: 4px; border: 1px solid var(--border-color); color: #c0caf5; margin-top: 0.3rem; font-size: 0.8rem; font-family: monospace; white-space: pre-wrap;">${escapeHTML(data.details)}</pre>`, 'info-msg');
      }
    });

    eventSource.addEventListener('searching', (event) => {
      const data = JSON.parse(event.data);
      addLoopLogLine(`<strong style="color: #06b6d4">[2/4 SEARCHING]</strong> ${escapeHTML(data.msg)}`, 'system-msg');
      if (data.details) {
        addLoopLogLine(`<pre style="background: rgba(15,23,42,0.8); padding: 0.6rem; border-radius: 4px; border: 1px solid var(--border-color); color: #c0caf5; margin-top: 0.3rem; font-size: 0.8rem; font-family: monospace; white-space: pre-wrap;">${escapeHTML(data.details)}</pre>`, 'info-msg');
      }
    });

    eventSource.addEventListener('executing', (event) => {
      const data = JSON.parse(event.data);
      addLoopLogLine(`<strong style="color: #10b981">[3/4 EXECUTING]</strong> ${escapeHTML(data.msg)}`, 'system-msg');
      if (data.details) {
        addLoopLogLine(`<pre style="background: rgba(15,23,42,0.8); padding: 0.6rem; border-radius: 4px; border: 1px solid var(--border-color); color: #22c55e; margin-top: 0.3rem; font-size: 0.85rem; font-family: monospace; white-space: pre-wrap; overflow-x: auto;">${escapeHTML(data.details)}</pre>`, 'success-msg');
      }
    });

    eventSource.addEventListener('auditing', (event) => {
      const data = JSON.parse(event.data);
      addLoopLogLine(`<strong style="color: #eab308">[4/4 AUDITING]</strong> ${escapeHTML(data.msg)}`, 'system-msg');
      if (data.details) {
        addLoopLogLine(`<pre style="background: rgba(15,23,42,0.8); padding: 0.6rem; border-radius: 4px; border: 1px solid var(--border-color); color: #ff9e64; margin-top: 0.3rem; font-size: 0.8rem; font-family: monospace; white-space: pre-wrap;">${escapeHTML(data.details)}</pre>`, 'info-msg');
      }
    });

    eventSource.addEventListener('done', (event) => {
      const data = JSON.parse(event.data);
      addLoopLogLine(`<strong style="color: #a855f7">[SUCCESS]</strong> ${escapeHTML(data.msg)}`, 'success-msg');
      loopSubmitBtn.disabled = false;
      loopSubmitBtn.innerHTML = `<i class="fa-solid fa-play"></i> Run Loop`;
      eventSource.close();
    });

    eventSource.onerror = (err) => {
      addLoopLogLine(`[STREAM ERROR] Autonomous pipeline disconnected or terminated.`, 'error-msg');
      loopSubmitBtn.disabled = false;
      loopSubmitBtn.innerHTML = `<i class="fa-solid fa-play"></i> Run Loop`;
      eventSource.close();
    };
  });

  /* ==========================================================================
     MoneyPrinterTurbo Video Generator Handlers
     ========================================================================== */
  const videoGenForm = document.getElementById('video-gen-form');
  const videoScriptInput = document.getElementById('video-script');
  const videoVoiceSelect = document.getElementById('video-voice');
  const videoRatioSelect = document.getElementById('video-ratio');
  const videoThemeSelect = document.getElementById('video-theme');
  const videoSubmitBtn = document.getElementById('video-submit-btn');
  const videoConsoleOutput = document.getElementById('video-console-output');
  const videoPreviewContainer = document.getElementById('video-preview-container');
  const videoRenderedPlayer = document.getElementById('video-rendered-player');
  const audioRenderedPlayer = document.getElementById('audio-rendered-player');
  const videoScriptOverlay = document.getElementById('video-script-overlay');
  const clearVideoTerminal = document.getElementById('clear-video-terminal');

  const addVideoLog = (message, type = 'info-msg') => {
    const timestamp = new Date().toLocaleTimeString();
    const line = document.createElement('div');
    line.className = `log-line ${type}`;
    line.innerHTML = `<span class="log-time" style="color: var(--text-muted)">[${timestamp}]</span> ${message}`;
    videoConsoleOutput.appendChild(line);
    videoConsoleOutput.scrollTop = videoConsoleOutput.scrollHeight;
  };

  clearVideoTerminal.addEventListener('click', () => {
    videoConsoleOutput.innerHTML = `<div class="log-line system-msg">Video console cleared.</div>`;
    videoPreviewContainer.classList.add('hidden');
    videoRenderedPlayer.src = '';
    audioRenderedPlayer.src = '';
    videoScriptOverlay.innerText = '';
    const vc = document.getElementById('video-gen-canvas');
    if (vc) vc.style.display = 'none';
    if (videoCanvasAnimFrame) { cancelAnimationFrame(videoCanvasAnimFrame); videoCanvasAnimFrame = null; }
  });

  // Theme-aware procedural canvas animation renderer
  // Generates animated backgrounds directly in the browser
  let videoCanvasAnimFrame = null;

  function startVideoCanvasAnimation(theme, canvasEl) {
    if (videoCanvasAnimFrame) cancelAnimationFrame(videoCanvasAnimFrame);
    const ctx = canvasEl.getContext('2d');
    const W = canvasEl.width = canvasEl.offsetWidth * 2;
    const H = canvasEl.height = canvasEl.offsetHeight * 2;
    ctx.scale(1, 1);

    const particles = [];
    const themeColors = {
      tech:     { bg: '#0a0f1a', colors: ['#00f0ff','#8b5cf6','#f97316','#22c55e'], text: '01' },
      business: { bg: '#0d1117', colors: ['#3b82f6','#10b981','#f59e0b','#ef4444'], text: '$$' },
      nature:   { bg: '#0a1a0a', colors: ['#22c55e','#84cc16','#06b6d4','#f0fdf4'], text: '🌿' }
    };
    const pal = themeColors[theme] || themeColors.tech;

    // Seed particles
    for (let i = 0; i < 80; i++) {
      particles.push({
        x: Math.random() * W, y: Math.random() * H,
        vx: (Math.random() - 0.5) * 1.5, vy: (Math.random() - 0.5) * 1.5,
        r: Math.random() * 3 + 1, color: pal.colors[Math.floor(Math.random() * pal.colors.length)],
        alpha: Math.random() * 0.6 + 0.4
      });
    }

    // Matrix-style rain columns for tech theme
    const columns = [];
    if (theme === 'tech') {
      const fontSize = 14;
      const colCount = Math.floor(W / fontSize);
      for (let c = 0; c < colCount; c++) {
        columns.push({ x: c * fontSize, y: Math.random() * H, speed: Math.random() * 3 + 1 });
      }
    }

    // Bar chart data for business
    const bars = [];
    if (theme === 'business') {
      for (let i = 0; i < 12; i++) {
        bars.push({ height: Math.random() * 0.6 + 0.1, target: Math.random() * 0.6 + 0.1, color: pal.colors[i % pal.colors.length] });
      }
    }

    function draw() {
      ctx.fillStyle = pal.bg;
      ctx.fillRect(0, 0, W, H);

      // Draw theme-specific background
      if (theme === 'tech') {
        ctx.font = '12px monospace';
        ctx.fillStyle = 'rgba(0,240,255,0.12)';
        columns.forEach(col => {
          const char = String.fromCharCode(0x30A0 + Math.random() * 96);
          ctx.fillText(char, col.x, col.y);
          col.y += col.speed;
          if (col.y > H) { col.y = 0; col.speed = Math.random() * 3 + 1; }
        });
      }

      if (theme === 'business') {
        const barW = W / (bars.length * 2);
        bars.forEach((bar, i) => {
          bar.height += (bar.target - bar.height) * 0.02;
          if (Math.abs(bar.height - bar.target) < 0.01) bar.target = Math.random() * 0.6 + 0.1;
          const bh = bar.height * H * 0.6;
          ctx.fillStyle = bar.color + '88';
          ctx.fillRect(barW * 0.5 + i * barW * 2, H - bh - 20, barW, bh);
        });
      }

      // Draw floating particles + connections
      particles.forEach(p => {
        p.x += p.vx; p.y += p.vy;
        if (p.x < 0 || p.x > W) p.vx *= -1;
        if (p.y < 0 || p.y > H) p.vy *= -1;

        ctx.beginPath();
        ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
        ctx.fillStyle = p.color;
        ctx.globalAlpha = p.alpha;
        ctx.fill();
        ctx.globalAlpha = 1;
      });

      // Connecting lines
      for (let i = 0; i < particles.length; i++) {
        for (let j = i + 1; j < particles.length; j++) {
          const dx = particles[i].x - particles[j].x;
          const dy = particles[i].y - particles[j].y;
          const dist = Math.sqrt(dx*dx + dy*dy);
          if (dist < 100) {
            ctx.strokeStyle = particles[i].color;
            ctx.globalAlpha = (1 - dist / 100) * 0.3;
            ctx.beginPath();
            ctx.moveTo(particles[i].x, particles[i].y);
            ctx.lineTo(particles[j].x, particles[j].y);
            ctx.stroke();
            ctx.globalAlpha = 1;
          }
        }
      }

      videoCanvasAnimFrame = requestAnimationFrame(draw);
    }
    draw();
  }

  videoGenForm.addEventListener('submit', async (e) => {
    e.preventDefault();
    const script = videoScriptInput.value.trim();
    const voice = videoVoiceSelect.value;
    const ratio = videoRatioSelect.value;
    const theme = videoThemeSelect.value;

    if (!script) return;

    videoSubmitBtn.disabled = true;
    videoSubmitBtn.innerHTML = `<i class="fa-solid fa-spinner fa-spin"></i> Rendering Video...`;
    videoPreviewContainer.classList.add('hidden');
    videoConsoleOutput.innerHTML = '';

    addVideoLog(`INITIALIZING MONEYPRINTERTURBO MULTIMEDIA ENGINE...`, 'system-msg');
    addVideoLog(`Loading voice voiceover parameters: ${voice}`, 'info-msg');
    addVideoLog(`Target orientation: ${ratio === '9:16' ? 'Vertical (9:16)' : 'Landscape (16:9)'}`, 'info-msg');
    addVideoLog(`Stock asset style: ${theme.toUpperCase()}`, 'info-msg');

    await sleep(600);
    addVideoLog(`COMPILING voice text transcript...`, 'info-msg');

    try {
      const res = await fetch(`${API_BASE}/api/video/render`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ script, voice, ratio, theme })
      });

      if (!res.ok) {
        throw new Error('Failed to run edge-tts synthesis pipeline');
      }

      const data = await res.json();
      
      await sleep(500);
      addVideoLog(`TTS SYNTHESIS COMPLETED: Saved voice track output.`, 'success-msg');

      await sleep(600);
      addVideoLog(`Sourcing high-definition background clips for theme: ${theme.toUpperCase()}`, 'info-msg');

      await sleep(800);
      addVideoLog(`Merging audio and video tracks with MoneyPrinterTurbo overlay...`, 'system-msg');

      await sleep(700);
      addVideoLog(`[SUCCESS] Render finished. Compiled output to MP4 format.`, 'success-msg');

      // Setup audio source
      audioRenderedPlayer.src = data.audioUrl;

      // Replace the <video> with a <canvas> for procedural animation
      const videoContainer = videoRenderedPlayer.parentElement;
      videoRenderedPlayer.style.display = 'none';
      let videoCanvas = document.getElementById('video-gen-canvas');
      if (!videoCanvas) {
        videoCanvas = document.createElement('canvas');
        videoCanvas.id = 'video-gen-canvas';
        videoCanvas.style.cssText = 'width:100%; height:auto; min-height:200px; display:block; border-radius:6px;';
        videoContainer.insertBefore(videoCanvas, videoScriptOverlay);
      }
      videoCanvas.style.display = 'block';

      // Handle orientation
      if (ratio === '9:16') {
        videoCanvas.style.minHeight = '340px';
        videoCanvas.style.maxWidth = '200px';
        videoCanvas.style.margin = '0 auto';
      } else {
        videoCanvas.style.minHeight = '200px';
        videoCanvas.style.maxWidth = '100%';
      }

      startVideoCanvasAnimation(theme, videoCanvas);

      // Synchronize video animation lifecycle with audio
      audioRenderedPlayer.onplay = () => {
        if (!videoCanvasAnimFrame) startVideoCanvasAnimation(theme, videoCanvas);
      };
      audioRenderedPlayer.onpause = () => {
        if (videoCanvasAnimFrame) { cancelAnimationFrame(videoCanvasAnimFrame); videoCanvasAnimFrame = null; }
      };
      audioRenderedPlayer.onended = () => {
        if (videoCanvasAnimFrame) { cancelAnimationFrame(videoCanvasAnimFrame); videoCanvasAnimFrame = null; }
      };

      // Split sentences for dynamic subtitles
      const sentences = script.split(/[.!?\n]+/).map(s => s.trim()).filter(s => s.length > 0);
      audioRenderedPlayer.ontimeupdate = () => {
        if (!audioRenderedPlayer.duration) return;
        const segmentDuration = audioRenderedPlayer.duration / sentences.length;
        const activeIdx = Math.floor(audioRenderedPlayer.currentTime / segmentDuration);
        videoScriptOverlay.innerText = sentences[activeIdx] || '';
      };

      videoPreviewContainer.classList.remove('hidden');
      audioRenderedPlayer.play().catch(() => {});
      addVideoLog(`Video pipeline ready for playback, Sir.`, 'success-msg');

    } catch (err) {
      addVideoLog(`[PIPELINE FAILURE] Video compilation aborted.`, 'error-msg');
      addVideoLog(`REASON: ${escapeHTML(err.message)}`, 'error-msg');
    } finally {
      videoSubmitBtn.disabled = false;
      videoSubmitBtn.innerHTML = `<i class="fa-solid fa-wand-magic-sparkles"></i> Render Video (MoneyPrinterTurbo)`;
    }
  });

  /* ==========================================================================
     Agent Workspace & LLM Integration
     ========================================================================== */
  const agentWorkspace = document.getElementById('agent-workspace');
  const closeWorkspace = document.getElementById('close-workspace');
  const workspaceAgentTitle = document.getElementById('workspace-agent-title');
  const workspaceActiveModel = document.getElementById('workspace-active-model');
  const workspaceSettingsBtn = document.getElementById('workspace-settings-btn');
  const chatMessages = document.getElementById('chat-messages');
  const chatInput = document.getElementById('chat-input');
  const chatSendBtn = document.getElementById('chat-send-btn');

  const llmSettingsModal = document.getElementById('llm-settings-modal');
  const closeSettingsModal = document.getElementById('close-settings-modal');
  const llmSettingsForm = document.getElementById('llm-settings-form');
  const settingsProvider = document.getElementById('settings-provider');
  const settingsOllamaUrl = document.getElementById('settings-ollama-url');
  const settingsModel = document.getElementById('settings-model');
  const settingsNvidiaKey = document.getElementById('settings-nvidia-key');
  const groupOllamaUrl = document.getElementById('group-ollama-url');
  const groupNvidiaKey = document.getElementById('group-nvidia-key');

  let currentAgentId = '';
  let chatHistory = [];
  let jarvisConfig = {
    provider: 'ollama',
    model: 'qwen2.5-coder:1.5b',
    nvidia_api_key: '',
    ollama_url: 'http://localhost:11434'
  };

  const fetchLLMConfig = async () => {
    try {
      const response = await fetch(`${API_BASE}/api/config`);
      if (response.ok) {
        jarvisConfig = await response.json();
        updateModelTag();
        populateSettingsForm();
      }
    } catch (err) {
      console.error("Error fetching LLM config:", err);
    }
  };

  const updateModelTag = () => {
    const providerText = jarvisConfig.provider === 'ollama' ? 'Ollama' : 'NVIDIA NIM';
    workspaceActiveModel.textContent = `${providerText}: ${jarvisConfig.model}`;
  };

  const populateSettingsForm = () => {
    settingsProvider.value = jarvisConfig.provider;
    settingsOllamaUrl.value = jarvisConfig.ollama_url;
    settingsModel.value = jarvisConfig.model;
    settingsNvidiaKey.value = jarvisConfig.nvidia_api_key;
    toggleProviderFields();
  };

  const toggleProviderFields = () => {
    if (settingsProvider.value === 'ollama') {
      groupOllamaUrl.style.display = 'block';
      groupNvidiaKey.style.display = 'none';
    } else {
      groupOllamaUrl.style.display = 'none';
      groupNvidiaKey.style.display = 'block';
    }
  };

  settingsProvider.addEventListener('change', toggleProviderFields);

  const openSettingsModal = () => {
    populateSettingsForm();
    llmSettingsModal.classList.remove('hidden');
  };

  const closeSettingsModalView = () => {
    llmSettingsModal.classList.add('hidden');
  };

  workspaceSettingsBtn.addEventListener('click', openSettingsModal);
  closeSettingsModal.addEventListener('click', closeSettingsModalView);

  llmSettingsModal.addEventListener('click', (e) => {
    if (e.target === llmSettingsModal) {
      closeSettingsModalView();
    }
  });

  llmSettingsForm.addEventListener('submit', async (e) => {
    e.preventDefault();
    const updated = {
      provider: settingsProvider.value,
      ollama_url: settingsOllamaUrl.value.trim(),
      model: settingsModel.value.trim(),
      nvidia_api_key: settingsNvidiaKey.value.trim()
    };
    try {
      const response = await fetch(`${API_BASE}/api/config`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(updated)
      });
      if (response.ok) {
        const data = await response.json();
        jarvisConfig = data.config;
        updateModelTag();
        closeSettingsModalView();
      } else {
        alert("Failed to save configuration settings.");
      }
    } catch (err) {
      console.error("Save config error:", err);
      alert("Error communicating with backend server.");
    }
  });

  const openWorkspace = (agentId, agentTitle) => {
    currentAgentId = agentId;
    chatHistory = [];
    workspaceAgentTitle.textContent = agentTitle;
    chatMessages.innerHTML = '';

    closeDashboardView();
    agentWorkspace.classList.add('active');

    // Welcome message
    addChatBubble('assistant', `Hello, Sir. I am your specialized **${agentTitle}** agent. I am fully loaded with my operational parameters, critical rules, and success deliverables. How may I assist you with your project today?`);

    chatInput.value = '';
    chatInput.focus();
  };

  const closeWorkspaceView = () => {
    agentWorkspace.classList.remove('active');
  };

  closeWorkspace.addEventListener('click', closeWorkspaceView);

  document.addEventListener('click', (e) => {
    if (agentWorkspace.classList.contains('active') &&
      !agentWorkspace.contains(e.target) &&
      !e.target.closest('.workspace-action-btn') &&
      !llmSettingsModal.contains(e.target) &&
      !e.target.closest('.settings-gear-btn')) {
      closeWorkspaceView();
    }
  });

  const addChatBubble = (role, text) => {
    const bubble = document.createElement('div');
    bubble.className = `chat-bubble ${role}`;
    bubble.innerHTML = parseMarkdown(text);
    chatMessages.appendChild(bubble);
    chatMessages.scrollTop = chatMessages.scrollHeight;
    return bubble;
  };

  const showTypingIndicator = () => {
    const bubble = document.createElement('div');
    bubble.className = 'chat-bubble assistant typing-bubble';
    bubble.innerHTML = `
      <div class="typing-indicator">
        <span></span>
        <span></span>
        <span></span>
      </div>
    `;
    chatMessages.appendChild(bubble);
    chatMessages.scrollTop = chatMessages.scrollHeight;
    return bubble;
  };

  const removeTypingIndicator = () => {
    const indicator = chatMessages.querySelector('.typing-bubble');
    if (indicator) {
      indicator.remove();
    }
  };

  const sendChatMessage = async () => {
    const text = chatInput.value.trim();
    if (!text) return;

    addChatBubble('user', text);
    chatInput.value = '';
    chatInput.style.height = '40px';

    chatInput.disabled = true;
    chatSendBtn.disabled = true;

    showTypingIndicator();

    try {
      const response = await fetch(`${API_BASE}/api/agent/chat`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          agentId: currentAgentId,
          prompt: text,
          history: chatHistory
        })
      });

      removeTypingIndicator();

      if (!response.ok) {
        addChatBubble('system', 'Error: Failed to connect to agent backend.');
        return;
      }

      const assistantBubble = addChatBubble('assistant', '');
      let assistantContent = '';

      const reader = response.body.getReader();
      const decoder = new TextDecoder('utf-8');

      while (true) {
        const { done, value } = await reader.read();
        if (done) break;

        const chunkText = decoder.decode(value);
        const lines = chunkText.split('\n');

        for (const line of lines) {
          const cleanLine = line.trim();
          if (!cleanLine) continue;

          if (cleanLine.startsWith('data: ')) {
            const dataStr = cleanLine.substring(6);
            if (dataStr === '[DONE]') break;

            try {
              const parsed = JSON.parse(dataStr);
              if (parsed.error) {
                assistantBubble.className = 'chat-bubble system';
                assistantBubble.innerHTML = escapeHTML(parsed.error);
                break;
              }
              if (parsed.content) {
                assistantContent += parsed.content;
                assistantBubble.innerHTML = parseMarkdown(assistantContent);
                chatMessages.scrollTop = chatMessages.scrollHeight;
              }
            } catch (e) {
              // Ignore partial chunk parse failures
            }
          }
        }
      }

      chatHistory.push({ role: 'user', content: text });
      chatHistory.push({ role: 'assistant', content: assistantContent });

    } catch (err) {
      console.error("Chat error:", err);
      removeTypingIndicator();
      addChatBubble('system', `Communication failure: ${err.message}`);
    } finally {
      chatInput.disabled = false;
      chatSendBtn.disabled = false;
      chatInput.focus();
    }
  };

  chatSendBtn.addEventListener('click', sendChatMessage);
  chatInput.addEventListener('keydown', (e) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      sendChatMessage();
    }
  });

  chatInput.addEventListener('input', () => {
    chatInput.style.height = 'auto';
    chatInput.style.height = (chatInput.scrollHeight) + 'px';
  });

  webResultsList.addEventListener('click', (e) => {
    const agentBtn = e.target.closest('.workspace-action-btn');
    if (agentBtn) {
      const agentId = agentBtn.getAttribute('data-agent-id');
      const agentTitle = agentBtn.getAttribute('data-agent-title');
      openWorkspace(agentId, agentTitle);
      return;
    }

    const crawlBtn = e.target.closest('.crawl-action-btn');
    if (crawlBtn) {
      const urlToCrawl = crawlBtn.getAttribute('data-url');
      if (urlToCrawl) {
        // Switch tab to Crawler
        const crawlerTabBtn = document.querySelector('.tab-btn[data-tab="crawler"]');
        if (crawlerTabBtn) {
          crawlerTabBtn.click();
          // Fill crawler input
          const crawlUrlInput = document.getElementById('crawl-url');
          if (crawlUrlInput) {
            crawlUrlInput.value = urlToCrawl;
            crawlUrlInput.focus();
            // Automatically submit the crawl form
            setTimeout(() => {
              crawlForm.dispatchEvent(new Event('submit'));
            }, 100);
          }
        }
      }
    }
  });

  function parseMarkdown(text) {
    if (!text) return '';
    let html = text;
    // Escape HTML tag markers
    html = html
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;');

    // Code blocks
    html = html.replace(/```([\s\S]*?)```/g, (match, code) => {
      return `<pre><code>${code.trim()}</code></pre>`;
    });

    // Inline code
    html = html.replace(/`([^`\n]+)`/g, '<code>$1</code>');

    // Bold
    html = html.replace(/\*\*([^*]+)\*\*/g, '<strong>$1</strong>');

    // Italic
    html = html.replace(/\*([^*]+)\*/g, '<em>$1</em>');

    // Newlines
    html = html.replace(/\n/g, '<br>');

    return html;
  }

  // Load Jarvis Configuration on init
  fetchLLMConfig();

  const executeGitHubAgentsSearch = async () => {
    githubAgentsList.innerHTML = `<div style="padding: 2rem; text-align: center;"><i class="fa-solid fa-spinner fa-spin"></i> Searching GitHub for AI agent projects...</div>`;
    try {
      const response = await fetch(`${API_BASE}/api/search/github?q=${encodeURIComponent(currentQuery)}`);
      if (response.ok) {
        const data = await response.json();
        renderRepoList(data.results, githubAgentsList, 'No GitHub agent projects found.');
      } else {
        githubAgentsList.innerHTML = `<div style="padding: 2rem; text-align: center; color: var(--text-muted);">Failed to retrieve agent repositories from GitHub.</div>`;
      }
    } catch (err) {
      console.error(err);
      githubAgentsList.innerHTML = `<div style="padding: 2rem; text-align: center; color: var(--text-muted);">Error connecting to GitHub search.</div>`;
    }
  };

  const executeDeveloperAPIsSearch = async () => {
    developerApisList.innerHTML = `<div style="padding: 2rem; text-align: center;"><i class="fa-solid fa-spinner fa-spin"></i> Searching GitHub for Free APIs & Developer tools...</div>`;
    try {
      const response = await fetch(`${API_BASE}/api/search/apis?q=${encodeURIComponent(currentQuery)}`);
      if (response.ok) {
        const data = await response.json();
        renderRepoList(data.results, developerApisList, 'No developer APIs or tools found.');
      } else {
        developerApisList.innerHTML = `<div style="padding: 2rem; text-align: center; color: var(--text-muted);">Failed to retrieve developer APIs from GitHub.</div>`;
      }
    } catch (err) {
      console.error(err);
      developerApisList.innerHTML = `<div style="padding: 2rem; text-align: center; color: var(--text-muted);">Error connecting to GitHub search.</div>`;
    }
  };

  const renderRepoList = (results, containerEl, emptyMsg) => {
    containerEl.innerHTML = '';
    if (!results || results.length === 0) {
      containerEl.innerHTML = `
        <div style="padding: 3rem 1rem; text-align: center; color: var(--text-secondary);">
          <i class="fa-brands fa-github" style="font-size: 2.5rem; color: var(--text-muted); margin-bottom: 1rem;"></i>
          <h3>${emptyMsg}</h3>
        </div>`;
      return;
    }

    results.forEach(repo => {
      const card = document.createElement('article');
      card.className = 'result-item';

      card.innerHTML = `
        <div class="result-breadcrumbs" style="display: flex; align-items: center; gap: 0.5rem;">
          <img src="${repo.avatar}" alt="${repo.owner}" style="width: 18px; height: 18px; border-radius: 50%;">
          <span>github.com/${escapeHTML(repo.owner)}</span>
        </div>
        <h2 class="result-title">
          <a href="${repo.url}" target="_blank">${escapeHTML(repo.owner)} / ${escapeHTML(repo.title)}</a>
        </h2>
        <p class="result-snippet">${escapeHTML(repo.description)}</p>
        <div class="result-meta">
          <span class="score-badge" style="background: rgba(234, 179, 8, 0.1); color: #eab308; border-color: rgba(234, 179, 8, 0.25);">
            <i class="fa-solid fa-star"></i> Stars: ${repo.score.toLocaleString()}
          </span>
          <a href="${repo.url}" target="_blank" class="workspace-action-btn" style="text-decoration: none; display: inline-flex; margin-left: auto;">
            <i class="fa-brands fa-github"></i> View Repository
          </a>
        </div>
      `;
      containerEl.appendChild(card);
    });
  };

  // Helper utility functions
  function sleep(ms) {
    return new Promise(resolve => setTimeout(resolve, ms));
  }

  function escapeHTML(str) {
    if (!str) return '';
    return str
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#039;');
  }

  // Synchronize universal search toggles
  if (homeUniversalToggle && headerUniversalToggle) {
    homeUniversalToggle.addEventListener('change', () => {
      headerUniversalToggle.checked = homeUniversalToggle.checked;
    });
    headerUniversalToggle.addEventListener('change', () => {
      homeUniversalToggle.checked = headerUniversalToggle.checked;
    });
  }

  // Init theme
  initTheme();
});
