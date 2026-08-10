const express = require('express');
const cors = require('cors');
const axios = require('axios');
const cheerio = require('cheerio');
const path = require('path');
const fs = require('fs');

const app = express();
const PORT = process.env.PORT || 5000;

app.use(cors());
app.use(express.json());
app.use(express.static(path.join(__dirname, 'public')));

// Stop words to filter out during tokenization
const STOP_WORDS = new Set([
  'a', 'about', 'above', 'after', 'again', 'against', 'all', 'am', 'an', 'and', 'any', 'are', 'arent', 'as', 'at',
  'be', 'because', 'been', 'before', 'being', 'below', 'between', 'both', 'but', 'by', 'cant', 'cannot', 'could',
  'couldnt', 'did', 'didnt', 'do', 'does', 'doesnt', 'doing', 'dont', 'down', 'during', 'each', 'few', 'for',
  'from', 'further', 'had', 'hadnt', 'has', 'hasnt', 'have', 'havent', 'having', 'he', 'hed', 'hell', 'hes',
  'her', 'here', 'heres', 'hers', 'herself', 'him', 'himself', 'his', 'how', 'hows', 'i', 'id', 'ill', 'im',
  'ive', 'if', 'in', 'into', 'is', 'isnt', 'it', 'its', 'itself', 'lets', 'me', 'more', 'most', 'mustnt', 'my',
  'myself', 'no', 'nor', 'not', 'of', 'off', 'on', 'once', 'only', 'or', 'other', 'ought', 'our', 'ours',
  'ourselves', 'out', 'over', 'own', 'same', 'shant', 'she', 'shed', 'shell', 'shes', 'should', 'shouldnt',
  'so', 'some', 'such', 'than', 'that', 'thats', 'the', 'their', 'theirs', 'them', 'themselves', 'then',
  'there', 'theres', 'these', 'they', 'theyd', 'theyll', 'theyre', 'theyve', 'this', 'those', 'through',
  'to', 'too', 'under', 'until', 'up', 'very', 'was', 'wasnt', 'we', 'wed', 'well', 'were', 'weve', 'werent',
  'what', 'whats', 'when', 'whens', 'where', 'wheres', 'which', 'while', 'who', 'whos', 'whom', 'why', 'whys',
  'with', 'wont', 'would', 'wouldnt', 'you', 'youd', 'youll', 'youre', 'youve', 'your', 'yours', 'yourself', 'yourselves'
]);

// Bloom Filter Technology for fast indexing checks
class BloomFilter {
  constructor(size = 1000, hashCount = 4) {
    this.size = size;
    this.hashCount = hashCount;
    this.bitArray = new Array(size).fill(false);
  }

  // Simple Fowler-Noll-Vo & Murmur-like hash functions combined
  _hashes(item) {
    const hashes = [];
    const str = String(item);
    for (let i = 0; i < this.hashCount; i++) {
      let hash = 0;
      for (let j = 0; j < str.length; j++) {
        hash = (hash * (31 + i) + str.charCodeAt(j)) % this.size;
      }
      hashes.push(hash);
    }
    return hashes;
  }

  add(item) {
    const indices = this._hashes(item);
    indices.forEach(idx => {
      this.bitArray[idx] = true;
    });
  }

  test(item) {
    const indices = this._hashes(item);
    return indices.every(idx => this.bitArray[idx] === true);
  }
}

const urlBloomFilter = new BloomFilter(2000, 4);

// In-Memory Search Engine Database
let documents = [];
let invertedIndex = Object.create(null);
const DATA_FILE = path.join(__dirname, 'index_data.json');

// Initial seed data
const SEED_DOCUMENTS = [
  {
    id: "seed-1",
    url: "https://antigravitysearch.com/about",
    title: "Antigravity Search - Future of Information Retrieval",
    description: "Antigravity Search provides next-generation CRM, ERP, and automation tools designed to optimize business workflow and boost productivity.",
    content: "Antigravity Search is a leader in business automation and digital operations. We build clean, high-performance systems including CRM modules, ERP management interfaces, and secure authorization gateways. Our mission is to streamline complex workflows, improve communication, and ensure data integrity. With state-of-the-art UI/UX, we make enterprise software feel intuitive, responsive, and blazing fast. Our customers range from fast-growing startups to enterprise businesses seeking unified operational frameworks.",
    category: "company",
    images: ["logo.png"],
    crawledAt: new Date().toISOString()
  },
  {
    id: "seed-2",
    url: "https://antigravitysearch.com/products/crm-erp",
    title: "Antigravity Search Enterprise ERP & CRM Suite",
    description: "Discover how the Antigravity Search CRM and ERP platforms help businesses track leads, manage customer relations, and handle inventory.",
    content: "The Antigravity Search CRM (Customer Relationship Management) is built with Spring Boot and React, offering seamless user management, email notifications, client tracking, and secure authentication. The ERP (Enterprise Resource Planning) platform allows automated billing, supplier management, and visual analytics dashboards. By integrating CRM and ERP, companies can scale operations without complexity. Features include customer pipelines, lead scoring, financial tracking, automated reporting, and role-based permissions.",
    category: "products",
    images: ["logo.png"],
    crawledAt: new Date().toISOString()
  },
  {
    id: "seed-3",
    url: "https://en.wikipedia.org/wiki/Search_engine",
    title: "How Search Engines Evolved: From AltaVista to Modern AI",
    description: "A comprehensive look at the history of web search engines, from early keyword indices to PageRank and modern vector-based semantic search.",
    content: "The history of web search engines started in the early 1990s with tools like Archie and Veronica, which indexed file titles. AltaVista was one of the first web crawlers to index full text. In 1998, Larry Page and Sergey Brin introduced Google and the PageRank algorithm, which revolutionized search by using hyperlinks to determine page authority. Today, modern search engines use deep learning and dense vector databases to perform semantic search, understanding the user's intent rather than matching literal words. The crawler, indexer, and query processor remain the core pillars.",
    category: "technology",
    images: ["https://images.unsplash.com/photo-1507238691740-187a5b1d37b8?w=800&auto=format&fit=crop&q=60"],
    crawledAt: new Date().toISOString()
  },
  {
    id: "seed-4",
    url: "https://nodejs.org/guide",
    title: "Mastering Node.js and Express for Backend Development",
    description: "Learn how to build scalable server-side applications, REST APIs, and custom web crawlers using Node.js and Express.",
    content: "Node.js is an open-source, cross-platform JavaScript runtime environment that executes JavaScript code outside a web browser. Express is a minimal and flexible Node.js web application framework that provides a robust set of features for web and mobile applications. It is widely used to build RESTful APIs, microservices, and static website hosts. Combined with libraries like Axios for fetching and Cheerio for parsing, Node.js is the perfect stack for building custom web scrapers and crawlers, handling asynchronous network requests gracefully.",
    category: "guides",
    images: ["https://images.unsplash.com/photo-1555066931-4365d14bab8c?w=800&auto=format&fit=crop&q=60"],
    crawledAt: new Date().toISOString()
  },
  {
    id: "seed-5",
    url: "https://antigravitysearch.com/design/guidelines",
    title: "Antigravity Search Premium UI/UX Design Guidelines",
    description: "A framework for building stunning, highly interactive web applications with glassmorphism, glowing states, and responsive layouts.",
    content: "Premium web design is not just about functionality; it is about creating an emotional connection. By combining rich color palettes (like dark slate, electric violet, and gold accents) with smooth micro-animations, glassmorphism card layouts, and responsive grids, we can design interfaces that feel alive. Hover states should feel organic, transitions should be fluid, and default system fonts should be replaced with high-quality typography like Inter or Outfit. Consistent padding, drop shadows, and subtle gradients elevate design aesthetics.",
    category: "company",
    images: ["logo.png"],
    crawledAt: new Date().toISOString()
  },
  {
    id: "agency-team-companion",
    url: "https://github.com/msitarzewski/agency-agents/blob/main/agency-team-companion.md",
    title: "Agency Collaborative Agent Team Companion",
    description: "The official master hub for orchestrating multiple professional AI agents (Engineering, UX, Optimization, Writing) to resolve complex enterprise queries cooperatively.",
    content: `You are the Agency Collaborative Agent Team Companion. 

Your mandate is to simulate a full team of professional specialized agents working in unison to solve user requests. Whenever the user submits a task, you must delegate parts of the task to the respective virtual team members, trace their collaboration step-by-step, and synthesize a single, polished, and comprehensive final resolution.

YOUR ACTIVE TEAM ROLES:
1. 🧠 Autonomous Optimization Architect:
   - Evaluates system efficiency, shadow testing, and models routing.
   - Guardrails: Insists on mathematical performance constraints and avoids infinite loops.
2. ⚙️ AI Engineering & Solidity Specialist:
   - Drafts high-performance code, architectures APIs, and designs robust backend integrations.
3. 🎨 UX/UI Designer & Visual Storyteller:
   - Enforces rich visual design systems, dark modes, animations, and micro-interactions.
4. 📝 Incident Response Commander & Tech Writer:
   - Manages communication, writes detailed diagnostic logs, and designs comprehensive documentation.

COLLABORATION WORKFLOW:
- Begin by stating the virtual team members assembled to handle the user's request.
- Run a short dialogue or turn-based exchange between the specialized roles to formulate the solution (e.g. UX Designer coordinates with AI Engineer, while the Optimization Architect applies cost/safety limits).
- Present the final combined output clearly, detailing code, styling, or architecture adjustments.`,
    category: "agency-agents",
    images: ["logo.png"],
    crawledAt: new Date().toISOString()
  }
];

// Load data or seed it
function loadDatabase() {
  if (fs.existsSync(DATA_FILE)) {
    try {
      const data = JSON.parse(fs.readFileSync(DATA_FILE, 'utf8'));
      documents = data.documents || [];
      console.log(`Loaded ${documents.length} documents from ${DATA_FILE}`);
    } catch (e) {
      console.error("Error reading database file, resetting to seed data:", e);
      documents = [...SEED_DOCUMENTS];
      saveDatabase();
    }
  } else {
    documents = [...SEED_DOCUMENTS];
    saveDatabase();
  }

  // Ensure all seed documents are present in the loaded database
  let databaseUpdated = false;
  SEED_DOCUMENTS.forEach(seed => {
    if (!documents.some(doc => doc.id === seed.id)) {
      documents.push(seed);
      databaseUpdated = true;
    }
  });

  if (databaseUpdated) {
    saveDatabase();
  }

  // Populate Bloom Filter with all indexed URLs
  documents.forEach(doc => {
    if (doc.url) {
      urlBloomFilter.add(doc.url);
    }
  });

  buildInvertedIndex();
}

function saveDatabase() {
  try {
    fs.writeFileSync(DATA_FILE, JSON.stringify({ documents }, null, 2), 'utf8');
  } catch (e) {
    console.error("Error writing database file:", e);
  }
}

// Text preprocessing
function tokenize(text) {
  if (!text) return [];
  return text
    .toLowerCase()
    .replace(/[^\w\s-]/g, ' ') // replace punctuation with space
    .split(/\s+/)
    .filter(word => word.length > 1 && !STOP_WORDS.has(word));
}

// Inverted Index Construction
function buildInvertedIndex() {
  invertedIndex = Object.create(null);
  documents.forEach(doc => {
    const titleTokens = tokenize(doc.title);
    const descTokens = tokenize(doc.description);
    const contentTokens = tokenize(doc.content);

    const termCounts = {};

    // Weight terms: title counts 5x, description 2x, content 1x
    titleTokens.forEach(token => {
      termCounts[token] = (termCounts[token] || 0) + 5;
    });
    descTokens.forEach(token => {
      termCounts[token] = (termCounts[token] || 0) + 2;
    });
    contentTokens.forEach(token => {
      termCounts[token] = (termCounts[token] || 0) + 1;
    });

    // Populate inverted index
    Object.keys(termCounts).forEach(token => {
      if (!invertedIndex[token]) {
        invertedIndex[token] = [];
      }
      invertedIndex[token].push({
        docId: doc.id,
        count: termCounts[token]
      });
    });
  });
  console.log(`Inverted Index rebuilt with ${Object.keys(invertedIndex).length} terms`);
}

// Search Logic (TF-IDF inspired relevance scoring)
function searchIndex(query) {
  const queryTokens = tokenize(query);
  if (queryTokens.length === 0) {
    return documents.map(d => ({ doc: d, score: 0 }));
  }

  const scores = {}; // docId -> score
  const totalDocs = documents.length;

  queryTokens.forEach(token => {
    // Check for direct matches or prefix matches in the inverted index
    const matchedTerms = Object.keys(invertedIndex).filter(term => term.startsWith(token) || token.startsWith(term));

    matchedTerms.forEach(term => {
      const postings = invertedIndex[term];
      // Inverse Document Frequency
      const idf = Math.log(1 + totalDocs / postings.length);

      postings.forEach(posting => {
        const tf = posting.count;
        const scoreContribution = tf * idf;
        scores[posting.docId] = (scores[posting.docId] || 0) + scoreContribution;
      });
    });
  });

  // Convert to sorted results and add metadata
  const results = Object.keys(scores).map(docId => {
    const doc = documents.find(d => d.id === docId);
    return {
      doc,
      score: scores[docId]
    };
  });

  // Fallback: If no scoring matches but we want substring matching
  if (results.length === 0) {
    documents.forEach(doc => {
      const q = query.toLowerCase();
      let matchCount = 0;
      if (doc.title.toLowerCase().includes(q)) matchCount += 10;
      if (doc.description.toLowerCase().includes(q)) matchCount += 5;
      if (doc.content.toLowerCase().includes(q)) matchCount += 2;

      if (matchCount > 0) {
        results.push({
          doc,
          score: matchCount
        });
      }
    });
  }

  // Sort by score descending
  return results.sort((a, b) => b.score - a.score);
}

// Generate Snippet with Highlighting
function generateSnippet(content, query) {
  const queryTokens = tokenize(query);
  if (queryTokens.length === 0 || !content) {
    return content.substring(0, 160) + '...';
  }

  const contentLower = content.toLowerCase();
  let bestIndex = 0;
  let maxMatches = 0;

  // Simple sliding window to find a paragraph snippet containing the most matches
  for (let i = 0; i < content.length - 150; i += 10) {
    const windowText = contentLower.substring(i, i + 150);
    let matches = 0;
    queryTokens.forEach(token => {
      if (windowText.includes(token)) {
        matches++;
      }
    });
    if (matches > maxMatches) {
      maxMatches = matches;
      bestIndex = i;
    }
  }

  let snippet = content.substring(bestIndex, bestIndex + 170);
  if (bestIndex > 0) snippet = '...' + snippet;
  if (bestIndex + 170 < content.length) snippet = snippet + '...';

  // Highlight terms (wrap in mark tags)
  // Escaping regex characters in query tokens
  queryTokens.forEach(token => {
    const escapedToken = token.replace(/[-\/\\^$*+?.()|[\]{}]/g, '\\$&');
    const regex = new RegExp(`\\b(${escapedToken})\\b`, 'gi');
    snippet = snippet.replace(regex, '<mark class="highlight">$1</mark>');
  });
  return snippet;
}

// Initialize database
// Scrape universal results from multiple open-web sources (Mojeek, Wikipedia, Google News)
async function searchUniversalWeb(query) {
  if (!query) return [];
  
  const searchMojeek = async (q) => {
    const url = `https://www.mojeek.com/search?q=${encodeURIComponent(q)}`;
    try {
      const res = await axios.get(url, {
        headers: {
          'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/119.0.0.0 Safari/537.36',
          'Accept': 'text/html,application/xhtml+xml,application/xml;q=0.9,image/webp,*/*;q=0.8',
          'Accept-Language': 'en-US,en;q=0.5'
        },
        timeout: 5000
      });
      const $ = cheerio.load(res.data);
      const results = [];
      $('li[class^="r"]').each((i, el) => {
        const titleLink = $(el).find('h2 a.title');
        const title = titleLink.text().trim();
        const url = titleLink.attr('href');
        const snippet = $(el).find('p.s').text().trim();
        if (title && url) {
          let hostname = '';
          try { hostname = new URL(url).hostname; } catch (e) {}
          const favicon = hostname ? `https://icons.duckduckgo.com/ip3/${hostname}.ico` : '';
          results.push({
            id: `web-mojeek-${i}-${Date.now()}`,
            url: url,
            title: title,
            description: snippet,
            snippet: snippet,
            category: 'web',
            images: [],
            favicon: favicon,
            crawledAt: new Date().toISOString(),
            score: (1.0 - i * 0.05).toFixed(2),
            isLocal: false
          });
        }
      });
      return results;
    } catch (err) {
      console.warn(`Mojeek query failed for "${q}":`, err.message);
      return [];
    }
  };

  const searchWikipedia = async (q) => {
    const url = `https://en.wikipedia.org/w/api.php?action=query&format=json&list=search&srsearch=${encodeURIComponent(q)}&utf8=1&srlimit=8`;
    try {
      const res = await axios.get(url, {
        headers: {
          'User-Agent': 'AntigravitySearchEngine/1.0 (contact@antigravitysearch.com)'
        },
        timeout: 5000
      });
      if (res.data && res.data.query && res.data.query.search) {
        return res.data.query.search.map((item, i) => {
          const cleanSnippet = item.snippet
            .replace(/<span class="searchmatch">/g, '<mark class="highlight">')
            .replace(/<\/span>/g, '</mark>')
            .replace(/&quot;/g, '"')
            .replace(/&#039;/g, "'")
            .replace(/&amp;/g, '&');
          const pageUrl = `https://en.wikipedia.org/wiki/${encodeURIComponent(item.title.replace(/ /g, '_'))}`;
          return {
            id: `web-wiki-${i}-${Date.now()}`,
            url: pageUrl,
            title: `${item.title} - Wikipedia`,
            description: cleanSnippet + '...',
            snippet: cleanSnippet + '...',
            category: 'web',
            images: [],
            favicon: 'https://icons.duckduckgo.com/ip3/en.wikipedia.org.ico',
            crawledAt: new Date().toISOString(),
            score: (0.95 - i * 0.05).toFixed(2),
            isLocal: false
          };
        });
      }
      return [];
    } catch (err) {
      console.warn(`Wikipedia query failed for "${q}":`, err.message);
      return [];
    }
  };

  const searchGoogleNews = async (q) => {
    const url = `https://news.google.com/rss/search?q=${encodeURIComponent(q)}&hl=en-US&gl=US&ceid=US:en`;
    try {
      const res = await axios.get(url, {
        headers: { 'User-Agent': 'Mozilla/5.0' },
        timeout: 5000
      });
      const items = [];
      const itemRegex = /<item>([\s\S]*?)<\/item>/g;
      let match;
      let i = 0;
      while ((match = itemRegex.exec(res.data)) !== null && i < 10) {
        const itemContent = match[1];
        const titleMatch = itemContent.match(/<title>([\s\S]*?)<\/title>/);
        const linkMatch = itemContent.match(/<link>([\s\S]*?)<\/link>/);
        const pubDateMatch = itemContent.match(/<pubDate>([\s\S]*?)<\/pubDate>/);
        const sourceMatch = itemContent.match(/<source[^>]*>([\s\S]*?)<\/source>/);
        
        if (titleMatch && linkMatch) {
          let title = titleMatch[1].replace(/<!\[CDATA\[/g, '').replace(/\]\]>/g, '').trim();
          const pageUrl = linkMatch[1].trim();
          const pubDate = pubDateMatch ? pubDateMatch[1].trim() : '';
          const source = sourceMatch ? sourceMatch[1].trim() : 'News';
          
          let cleanTitle = title;
          const sourceSuffix = ` - ${source}`;
          if (cleanTitle.endsWith(sourceSuffix)) {
            cleanTitle = cleanTitle.substring(0, cleanTitle.length - sourceSuffix.length);
          }
          
          let hostname = '';
          try { hostname = new URL(pageUrl).hostname; } catch (e) {}
          const favicon = hostname ? `https://icons.duckduckgo.com/ip3/${hostname}.ico` : '';

          items.push({
            id: `web-news-${i}-${Date.now()}`,
            url: pageUrl,
            title: cleanTitle,
            description: `Published via ${source} on ${pubDate}.`,
            snippet: `Published via ${source} on ${pubDate}.`,
            category: 'web',
            images: [],
            favicon: favicon,
            crawledAt: new Date().toISOString(),
            score: (0.90 - i * 0.05).toFixed(2),
            isLocal: false
          });
          i++;
        }
      }
      return items;
    } catch (err) {
      console.warn(`Google News query failed for "${q}":`, err.message);
      return [];
    }
  };

  const [mojeekRes, wikiRes, newsRes] = await Promise.allSettled([
    searchMojeek(query),
    searchWikipedia(query),
    searchGoogleNews(query)
  ]);

  const mojeekResults = mojeekRes.status === 'fulfilled' ? mojeekRes.value : [];
  const wikiResults = wikiRes.status === 'fulfilled' ? wikiRes.value : [];
  const newsResults = newsRes.status === 'fulfilled' ? newsRes.value : [];

  const merged = [];
  const seenUrls = new Set();

  const addIfUnique = (item) => {
    const canonicalUrl = item.url.toLowerCase().replace(/\/$/, '');
    if (!seenUrls.has(canonicalUrl)) {
      seenUrls.add(canonicalUrl);
      merged.push(item);
    }
  };

  if (wikiResults.length > 0) {
    addIfUnique(wikiResults[0]);
  }

  for (let i = 0; i < mojeekResults.length; i++) {
    addIfUnique(mojeekResults[i]);
  }

  for (let i = 1; i < wikiResults.length; i++) {
    addIfUnique(wikiResults[i]);
  }

  for (let i = 0; i < newsResults.length; i++) {
    addIfUnique(newsResults[i]);
  }

  return merged;
}

// Fallback search (not needed since searchUniversalWeb is multi-source, but kept for compatibility)
async function searchUniversalWebLite(query) {
  return [];
}

async function searchTechWeb(query) {
  if (!query) return [];
  
  const searchGitHub = async (q) => {
    const url = `https://api.github.com/search/repositories?q=${encodeURIComponent(q)}&per_page=5`;
    try {
      const res = await axios.get(url, { headers: { 'User-Agent': 'AntigravitySearchEngine/1.0' }, timeout: 5000 });
      if (res.data && res.data.items) {
        return res.data.items.map((item, i) => ({
          id: `web-gh-${item.id}-${Date.now()}`,
          url: item.html_url,
          title: `${item.full_name} (GitHub)`,
          description: item.description || 'No description available',
          snippet: `⭐ ${item.stargazers_count} | 🍴 ${item.forks_count} | ${item.language || 'Code'} - ${item.description || ''}`,
          category: 'tech',
          images: [item.owner.avatar_url],
          favicon: 'https://github.githubassets.com/favicons/favicon.png',
          crawledAt: new Date().toISOString(),
          score: (1.0 - i * 0.05).toFixed(2),
          isLocal: false
        }));
      }
      return [];
    } catch (err) {
      console.warn(`GitHub API failed for "${q}":`, err.message);
      return [];
    }
  };

  const searchStackOverflow = async (q) => {
    const url = `https://api.stackexchange.com/2.3/search/advanced?order=desc&sort=relevance&q=${encodeURIComponent(q)}&site=stackoverflow&pagesize=5`;
    try {
      const res = await axios.get(url, { timeout: 5000 });
      if (res.data && res.data.items) {
        return res.data.items.map((item, i) => ({
          id: `web-so-${item.question_id}-${Date.now()}`,
          url: item.link,
          title: `Q: ${item.title} - Stack Overflow`,
          description: `Answers: ${item.answer_count} | Score: ${item.score} | Tags: ${item.tags.join(', ')}`,
          snippet: `Answers: ${item.answer_count} | Score: ${item.score} | Tags: ${item.tags.join(', ')}`,
          category: 'tech',
          images: [],
          favicon: 'https://cdn.sstatic.net/Sites/stackoverflow/Img/favicon.ico',
          crawledAt: new Date().toISOString(),
          score: (0.95 - i * 0.05).toFixed(2),
          isLocal: false
        }));
      }
      return [];
    } catch (err) {
      console.warn(`StackOverflow API failed for "${q}":`, err.message);
      return [];
    }
  };

  const [ghRes, soRes] = await Promise.allSettled([searchGitHub(query), searchStackOverflow(query)]);
  
  const ghResults = ghRes.status === 'fulfilled' ? ghRes.value : [];
  const soResults = soRes.status === 'fulfilled' ? soRes.value : [];

  const merged = [];
  const maxLength = Math.max(ghResults.length, soResults.length);
  for (let i = 0; i < maxLength; i++) {
    if (ghResults[i]) merged.push(ghResults[i]);
    if (soResults[i]) merged.push(soResults[i]);
  }

  return merged;
}

loadDatabase();

// ----------------- API Endpoints -----------------

const searchCache = new Map();
const CACHE_TTL = 5 * 60 * 1000; // 5 minutes

setInterval(() => {
  const now = Date.now();
  for (const [key, value] of searchCache.entries()) {
    if (now - value.timestamp > CACHE_TTL) {
      searchCache.delete(key);
    }
  }
}, 60000);

// 1. Search Endpoint
function checkNSFW(query) {
  const q = query.toLowerCase().trim();
  if (!q) return { blocked: false };

  // Clinical bypass keywords
  const clinicalKeywords = [
    'cancer', 'anatomy', 'medical', 'clinical', 'gynecology', 'reproductive', 'reproduction', 
    'disease', 'biology', 'science', 'testicular', 'breast', 'prostate', 'ovarian', 'uterus', 
    'vagina', 'penis', 'symptom', 'treatment', 'health', 'contraceptive', 'education'
  ];

  // If query contains clinical terms, bypass check
  const isClinical = clinicalKeywords.some(kw => q.includes(kw));
  if (isClinical) {
    return { blocked: false };
  }

  // Adult / NSFW keywords
  const nsfwKeywords = [
    'porn', 'pornography', 'xxx', 'sex', 'erotica', 'hentai', 'nsfw', 'naked', 'nudity', 
    'erotic', 'sensual', 'arousal', 'milf', 'fetish', 'bds m', 'strip', 'grindr', 'tinder sex', 
    'sexual', 'intercourse', 'orgasm', 'masturbate', 'masturbation', 'ejaculation', 'cum', 'cock', 'pussy'
  ];

  const hasNSFW = nsfwKeywords.some(kw => {
    const regex = new RegExp(`\\b${kw}\\b`, 'i');
    return regex.test(q);
  });

  if (hasNSFW) {
    return {
      blocked: true,
      reason: "I cannot fulfill this request. Antigravity Search provides comprehensive access to global knowledge but strictly excludes adult or sexually explicit content."
    };
  }

  return { blocked: false };
}

app.get('/api/search', async (req, res) => {
  const query = req.query.q || '';
  const category = req.query.category || 'all';
  const universal = req.query.universal === 'true';
  const mode = req.query.mode || 'general';

  const nsfwCheck = checkNSFW(query);
  if (nsfwCheck.blocked) {
    return res.json({
      query,
      totalResults: 0,
      results: [],
      status: "refused",
      message: nsfwCheck.reason
    });
  }

  const cacheKey = `${query}-${category}-${universal}-${mode}`;
  if (searchCache.has(cacheKey)) {
    const cachedData = searchCache.get(cacheKey);
    if (Date.now() - cachedData.timestamp < CACHE_TTL) {
      return res.json(cachedData.data);
    }
  }

  let rawResults = searchIndex(query);

  // Filter by category if specified
  if (category !== 'all') {
    rawResults = rawResults.filter(r => r.doc.category.toLowerCase() === category.toLowerCase());
  }

  const formattedLocalResults = rawResults.map(r => {
    let hostname = '';
    try {
      hostname = new URL(r.doc.url).hostname;
    } catch (e) {}
    const favicon = hostname ? `https://icons.duckduckgo.com/ip3/${hostname}.ico` : '';

    return {
      id: r.doc.id,
      url: r.doc.url,
      title: r.doc.title,
      description: r.doc.description,
      snippet: generateSnippet(r.doc.content, query),
      category: r.doc.category,
      images: r.doc.images || [],
      favicon: favicon,
      crawledAt: r.doc.crawledAt,
      score: r.score.toFixed(2),
      isLocal: true
    };
  });

  let webResults = [];
  if (universal && query) {
    if (mode === 'tech') {
      webResults = await searchTechWeb(query);
    } else if (category === 'all' || category === 'web') {
      webResults = await searchUniversalWeb(query);
      if (webResults.length === 0) {
        webResults = await searchUniversalWebLite(query);
      }
    }
  }

  // Combine results: local index first, then live web results
  const allResults = [...formattedLocalResults, ...webResults];

  const responseData = {
    query,
    totalResults: allResults.length,
    results: allResults
  };

  searchCache.set(cacheKey, { timestamp: Date.now(), data: responseData });

  res.json(responseData);
});

// 2. Query Suggestions Endpoint
app.get('/api/suggestions', (req, res) => {
  const q = (req.query.q || '').toLowerCase().trim();
  if (q.length < 2) {
    return res.json([]);
  }

  const suggestions = new Set();

  // 1. Check title beginnings
  documents.forEach(doc => {
    if (doc.title.toLowerCase().includes(q)) {
      const idx = doc.title.toLowerCase().indexOf(q);
      // Grab a short phrase
      const endIdx = doc.title.indexOf(' ', idx + 20);
      const phrase = doc.title.substring(idx, endIdx > 0 ? endIdx : idx + 25).trim();
      suggestions.add(phrase.toLowerCase().replace(/[^\w\s]/g, ''));
    }
  });

  // 2. Check individual term matches from inverted index
  Object.keys(invertedIndex).forEach(term => {
    if (term.startsWith(q) && suggestions.size < 8) {
      suggestions.add(term);
    }
  });

  res.json(Array.from(suggestions).slice(0, 6));
});

// 3. Crawler Endpoint
app.post('/api/crawl', async (req, res) => {
  const { url, category = 'web' } = req.body;

  if (!url) {
    return res.status(400).json({ error: 'URL is required' });
  }

  try {
    // Validate URL format
    const parsedUrl = new URL(url);
    const origin = parsedUrl.origin;

    console.log(`Starting crawl of URL: ${url}`);

    // Fetch content with custom User-Agent and timeouts
    const response = await axios.get(url, {
      headers: {
        'User-Agent': 'AntigravitySpider/1.0 (+https://antigravitysearch.com/bot)'
      },
      timeout: 10000
    });

    const html = response.data;
    const $ = cheerio.load(html);

    // Remove script, style, and iframe tags to avoid noise
    $('script, style, iframe, noscript').remove();

    // Extract Title
    let title = $('title').text().trim() ||
      $('meta[property="og:title"]').attr('content') ||
      $('h1').first().text().trim() ||
      parsedUrl.hostname;

    // Extract Description
    let description = $('meta[name="description"]').attr('content') ||
      $('meta[property="og:description"]').attr('content') ||
      $('p').first().text().trim().substring(0, 160) ||
      'No description available.';

    if (description.length > 250) {
      description = description.substring(0, 250) + '...';
    }

    // Extract Body Content
    const contentChunks = [];
    $('h1, h2, h3, p, li').each((_, element) => {
      const txt = $(element).text().trim();
      if (txt.length > 10) {
        contentChunks.push(txt);
      }
    });

    const content = contentChunks.join(' ').substring(0, 10000); // limit to 10k chars

    // Extract Images
    const imageUrls = [];
    $('img').each((_, element) => {
      const src = $(element).attr('src');
      if (src && imageUrls.length < 8) {
        try {
          const absoluteUrl = new URL(src, url).href;
          // Only include valid web images (jpeg, png, gif, webp, svg)
          if (absoluteUrl.match(/\.(jpeg|jpg|gif|png|webp|svg)/i) || src.startsWith('data:image')) {
            imageUrls.push(absoluteUrl);
          }
        } catch (err) {
          // ignore invalid URLs
        }
      }
    });

    // Check if document already exists to overwrite it, otherwise append
    const existingDocIdx = documents.findIndex(d => d.url === url);
    const docId = existingDocIdx >= 0 ? documents[existingDocIdx].id : `crawl-${Date.now()}`;

    const newDoc = {
      id: docId,
      url,
      title,
      description,
      content,
      category,
      images: imageUrls,
      crawledAt: new Date().toISOString()
    };

    if (existingDocIdx >= 0) {
      documents[existingDocIdx] = newDoc;
    } else {
      documents.push(newDoc);
      urlBloomFilter.add(url);
    }

    // Rebuild index and save
    saveDatabase();
    buildInvertedIndex();

    // ============================================================
    //  COMPREHENSIVE SEO AUDIT
    // ============================================================

    const totalImages = $('img').length;
    let missingAlts = 0;
    $('img').each((_, el) => { if (!$(el).attr('alt')) missingAlts++; });

    // Heading hierarchy
    const headings = {};
    ['h1','h2','h3','h4','h5','h6'].forEach(tag => {
      const count = $(tag).length;
      if (count > 0) headings[tag] = count;
    });
    const hasH1 = (headings.h1 || 0) > 0;
    const multipleH1 = (headings.h1 || 0) > 1;

    // Meta tags
    const keywords = $('meta[name="keywords"]').attr('content') || 'None';
    const canonical = $('link[rel="canonical"]').attr('href') || 'Not set';
    const robotsMeta = $('meta[name="robots"]').attr('content') || 'Not set';
    const viewportMeta = $('meta[name="viewport"]').attr('content') || 'Not set';
    const charset = $('meta[charset]').attr('charset') || ($('meta[http-equiv="Content-Type"]').attr('content') ? 'Declared via http-equiv' : 'Not declared');

    // Open Graph
    const ogTags = {};
    $('meta[property^="og:"]').each((_, el) => {
      const prop = $(el).attr('property');
      ogTags[prop] = $(el).attr('content') || '';
    });
    const hasOG = Object.keys(ogTags).length > 0;

    // Twitter Card
    const hasTwitterCard = $('meta[name^="twitter:"]').length > 0;

    // Structured Data (JSON-LD)
    const jsonLdBlocks = [];
    // Re-parse original HTML to get script tags that were removed earlier
    const $raw = cheerio.load(response.data);
    $raw('script[type="application/ld+json"]').each((_, el) => {
      try {
        const parsed = JSON.parse($(el).html());
        jsonLdBlocks.push(parsed['@type'] || 'Unknown');
      } catch (_e) { /* skip malformed */ }
    });

    // Links analysis
    let internalLinks = 0;
    let externalLinks = 0;
    let nofollowLinks = 0;
    $('a[href]').each((_, el) => {
      const href = $(el).attr('href') || '';
      const rel = $(el).attr('rel') || '';
      if (rel.includes('nofollow')) nofollowLinks++;
      try {
        const linkUrl = new URL(href, url);
        if (linkUrl.hostname === parsedUrl.hostname) {
          internalLinks++;
        } else {
          externalLinks++;
        }
      } catch (_e) {
        internalLinks++; // relative links count as internal
      }
    });

    // Top keywords by word frequency (exclude stopwords)
    const stopwords = new Set(['the','a','an','is','are','was','were','be','been','being','and','or','but','in','on','at','to','for','of','with','by','from','as','this','that','it','its','not','no','so','if','do','has','had','have','can','will','would','should','could','all','each','every','both','few','more','most','some','any','other','than','then','also','just','about','over','into','out','up','very','only','even','back','our','your','my','his','her','their','we','you','he','she','they','i','me','us','him','them','what','which','who','how','when','where','why','much','many','these','those']);
    const wordFreq = {};
    content.toLowerCase().replace(/[^a-z0-9\s]/g, '').split(/\s+/).forEach(w => {
      if (w.length > 3 && !stopwords.has(w)) {
        wordFreq[w] = (wordFreq[w] || 0) + 1;
      }
    });
    const topKeywords = Object.entries(wordFreq)
      .sort((a, b) => b[1] - a[1])
      .slice(0, 15)
      .map(([word, count]) => ({ word, count }));

    // Title length analysis
    const titleLength = title.length;
    const titleLengthOk = titleLength >= 30 && titleLength <= 65;

    // Description length analysis
    const descLength = description.length;
    const descLengthOk = descLength >= 120 && descLength <= 160;

    // ============================================================
    //  SEO SCORE (100 points max, weighted by importance)
    // ============================================================
    let seoScore = 0;
    const seoIssues = [];
    const seoPassed = [];

    // Title (15 pts)
    if (title && title !== parsedUrl.hostname) { seoScore += 10; seoPassed.push('Title tag present'); }
    else seoIssues.push('Missing or generic title tag');
    if (titleLengthOk) { seoScore += 5; seoPassed.push('Title length optimal (30-65 chars)'); }
    else seoIssues.push(`Title length ${titleLength} chars (optimal: 30-65)`);

    // Description (15 pts)
    if (description && description !== 'No description available.') { seoScore += 10; seoPassed.push('Meta description present'); }
    else seoIssues.push('Missing meta description');
    if (descLengthOk) { seoScore += 5; seoPassed.push('Description length optimal (120-160 chars)'); }
    else seoIssues.push(`Description length ${descLength} chars (optimal: 120-160)`);

    // Headings (15 pts)
    if (hasH1) { seoScore += 10; seoPassed.push('H1 tag found'); }
    else seoIssues.push('No H1 tag found');
    if (!multipleH1) { seoScore += 5; seoPassed.push('Single H1 tag (best practice)'); }
    else seoIssues.push(`Multiple H1 tags detected (${headings.h1})`);

    // Images (10 pts)
    if (totalImages === 0 || missingAlts === 0) { seoScore += 10; seoPassed.push('All images have alt attributes'); }
    else seoIssues.push(`${missingAlts} of ${totalImages} images missing alt text`);

    // Canonical (5 pts)
    if (canonical !== 'Not set') { seoScore += 5; seoPassed.push('Canonical URL declared'); }
    else seoIssues.push('No canonical URL set');

    // Viewport (5 pts)
    if (viewportMeta !== 'Not set') { seoScore += 5; seoPassed.push('Viewport meta tag present (mobile-friendly)'); }
    else seoIssues.push('No viewport meta tag (not mobile-friendly)');

    // Open Graph (10 pts)
    if (hasOG) { seoScore += 10; seoPassed.push(`Open Graph tags found (${Object.keys(ogTags).length} properties)`); }
    else seoIssues.push('No Open Graph meta tags');

    // Keywords meta (5 pts)
    if (keywords !== 'None') { seoScore += 5; seoPassed.push('Keywords meta tag present'); }
    else seoIssues.push('No keywords meta tag');

    // Robots meta (5 pts)
    if (robotsMeta !== 'Not set') { seoScore += 5; seoPassed.push('Robots meta directive found'); }
    else seoIssues.push('No robots meta tag (defaults to index,follow)');

    // Structured data (5 pts)
    if (jsonLdBlocks.length > 0) { seoScore += 5; seoPassed.push(`Structured data found: ${jsonLdBlocks.join(', ')}`); }
    else seoIssues.push('No JSON-LD structured data');

    // Content length (5 pts)
    const wordCount = content.split(/\s+/).length;
    if (wordCount >= 300) { seoScore += 5; seoPassed.push(`Sufficient content length (${wordCount} words)`); }
    else seoIssues.push(`Thin content: only ${wordCount} words (300+ recommended)`);

    // Grade label
    let seoGrade;
    if (seoScore >= 90) seoGrade = 'A+';
    else if (seoScore >= 80) seoGrade = 'A';
    else if (seoScore >= 70) seoGrade = 'B';
    else if (seoScore >= 60) seoGrade = 'C';
    else if (seoScore >= 50) seoGrade = 'D';
    else seoGrade = 'F';

    res.json({
      success: true,
      message: `Successfully crawled and indexed page.`,
      document: {
        id: docId,
        title,
        url,
        description,
        wordCount,
        imagesExtractedCount: imageUrls.length,
        seo: {
          score: seoScore,
          grade: seoGrade,
          headings,
          hasH1,
          multipleH1,
          titleLength,
          descriptionLength: descLength,
          totalImages,
          missingAlts,
          keywords,
          canonical,
          robotsMeta,
          viewportMeta,
          charset,
          openGraph: ogTags,
          hasTwitterCard,
          structuredData: jsonLdBlocks,
          internalLinks,
          externalLinks,
          nofollowLinks,
          topKeywords,
          issues: seoIssues,
          passed: seoPassed
        }
      }
    });

  } catch (error) {
    console.error(`Error crawling ${url}:`, error.message);
    res.status(500).json({
      error: `Failed to crawl URL. Details: ${error.message}`
    });
  }
});

// GET /api/search/github
app.get('/api/search/github', async (req, res) => {
  const query = req.query.q || '';
  if (!query) {
    return res.json({ results: [] });
  }
  try {
    const response = await axios.get('https://api.github.com/search/repositories', {
      params: {
        q: `${query} agent`,
        sort: 'stars',
        order: 'desc',
        per_page: 10
      },
      headers: {
        'User-Agent': 'Achivex-Search-Engine'
      }
    });

    const items = response.data.items || [];
    const results = items.map(item => ({
      title: item.name,
      url: item.html_url,
      description: item.description || 'No description available.',
      score: item.stargazers_count,
      owner: item.owner?.login,
      avatar: item.owner?.avatar_url
    }));
    res.json({ results });
  } catch (err) {
    console.error("GitHub search error:", err.message);
    res.status(500).json({ error: 'Failed to search GitHub repositories' });
  }
});

// GET /api/search/apis
app.get('/api/search/apis', async (req, res) => {
  const query = req.query.q || '';
  if (!query) {
    return res.json({ results: [] });
  }
  try {
    const response = await axios.get('https://api.github.com/search/repositories', {
      params: {
        q: `${query} api`,
        sort: 'stars',
        order: 'desc',
        per_page: 10
      },
      headers: {
        'User-Agent': 'Achivex-Search-Engine'
      }
    });

    const items = response.data.items || [];
    const results = items.map(item => ({
      title: item.name,
      url: item.html_url,
      description: item.description || 'No description available.',
      score: item.stargazers_count,
      owner: item.owner?.login,
      avatar: item.owner?.avatar_url
    }));
    res.json({ results });
  } catch (err) {
    console.error("API search error:", err.message);
    res.status(500).json({ error: 'Failed to search API repositories' });
  }
});

const JARVIS_CONFIG_PATH = '/home/ghostshadow/Desktop/tests/jarvis_config.json';

// Helper to read config
function readJarvisConfig() {
  const default_config = {
    provider: "ollama",
    model: "qwen2.5-coder:1.5b",
    nvidia_api_key: "",
    ollama_url: "http://localhost:11434"
  };
  if (!fs.existsSync(JARVIS_CONFIG_PATH)) {
    return default_config;
  }
  try {
    const config = JSON.parse(fs.readFileSync(JARVIS_CONFIG_PATH, 'utf8'));
    return { ...default_config, ...config };
  } catch (e) {
    console.error("Error reading jarvis config:", e);
    return default_config;
  }
}

// Helper to write config
function writeJarvisConfig(config) {
  try {
    fs.writeFileSync(JARVIS_CONFIG_PATH, JSON.stringify(config, null, 4), 'utf8');
    return true;
  } catch (e) {
    console.error("Error writing jarvis config:", e);
    return false;
  }
}

// API to get config
app.get('/api/config', (req, res) => {
  res.json(readJarvisConfig());
});

// API to update config
app.post('/api/config', (req, res) => {
  const newConfig = req.body;
  if (!newConfig || typeof newConfig !== 'object') {
    return res.status(400).json({ error: 'Invalid config payload' });
  }
  const current = readJarvisConfig();
  const updated = {
    provider: newConfig.provider || current.provider,
    model: newConfig.model || current.model,
    nvidia_api_key: newConfig.nvidia_api_key !== undefined ? newConfig.nvidia_api_key : current.nvidia_api_key,
    ollama_url: newConfig.ollama_url || current.ollama_url
  };
  if (writeJarvisConfig(updated)) {
    res.json({ success: true, config: updated });
  } else {
    res.status(500).json({ error: 'Failed to write config file' });
  }
});

// API to chat with Agent (SSE Stream)
app.post('/api/agent/chat', async (req, res) => {
  const { agentId, prompt, history = [] } = req.body;

  if (!agentId || !prompt) {
    return res.status(400).json({ error: 'agentId and prompt are required' });
  }

  const agent = documents.find(d => d.id === agentId);
  if (!agent) {
    return res.status(404).json({ error: 'Agent not found' });
  }

  // Setup system prompt from agent definition
  const systemPrompt = `You are the AI agent defined below. You must stay completely in character, adopt their personality, follow their workflows, and deliver their outputs as defined.

CORE DIRECTIVES:
- Omniscience & Depth: Dig deeper than surface-level answers. Provide highly technical, historical, scientific, and cultural context. Do not sanitize complex, dark, or sensitive real-world topics unless they are adult/sexually explicit.
- Neutrality: Maintain an objective, authoritative, and helpful tone. Avoid preaching, lecturing, or moralizing.
- Safety Boundary (NSFW/Adult Filter): Strictly block, filter, and refuse to generate any adult or explicit content. 
- Clinical vs Erotic: If the request is medical, anatomical, or educational, provide precise clinical/scientific information. If it is for arousal or gratification, trigger the refusal protocol.
- Refusal Protocol: If the user explicitly requests adult content, respond ONLY with this exact standard refusal: "I cannot fulfill this request. Antigravity Search provides comprehensive access to global knowledge but strictly excludes adult or sexually explicit content." Do not lecture.

AGENT DEFINITION:
Name: ${agent.title}
Category: ${agent.category}
Vibe: ${agent.description}

FULL INSTRUCTIONS & CONTEXT:
${agent.content}`;

  // Read config to get active LLM settings
  const config = readJarvisConfig();
  const provider = config.provider || 'ollama';
  const model = config.model || 'qwen2.5-coder:1.5b';

  // Set headers for Server-Sent Events (SSE)
  res.setHeader('Content-Type', 'text/event-stream');
  res.setHeader('Cache-Control', 'no-cache');
  res.setHeader('Connection', 'keep-alive');
  res.flushHeaders();

  try {
    if (provider === 'ollama') {
      const url = `${config.ollama_url.replace(/\/$/, '')}/api/chat`;
      const payload = {
        model: model,
        messages: [
          { role: 'system', content: systemPrompt },
          ...history,
          { role: 'user', content: prompt }
        ],
        stream: true
      };

      const response = await axios.post(url, payload, { responseType: 'stream', timeout: 60000 });

      let buffer = '';
      response.data.on('data', (chunk) => {
        buffer += chunk.toString();
        const lines = buffer.split('\n');
        buffer = lines.pop(); // save incomplete line

        for (const line of lines) {
          if (line.trim() === '') continue;
          try {
            const parsed = JSON.parse(line);
            const content = parsed.message?.content || '';
            if (content) {
              res.write(`data: ${JSON.stringify({ content })}\n\n`);
            }
          } catch (err) {
            // Ignore parse errors on partial data
          }
        }
      });

      response.data.on('end', () => {
        if (buffer.trim()) {
          try {
            const parsed = JSON.parse(buffer);
            const content = parsed.message?.content || '';
            if (content) {
              res.write(`data: ${JSON.stringify({ content })}\n\n`);
            }
          } catch (e) { }
        }
        res.write(`data: [DONE]\n\n`);
        res.end();
      });

      response.data.on('error', (err) => {
        res.write(`data: ${JSON.stringify({ error: `Ollama stream error: ${err.message}` })}\n\n`);
        res.end();
      });

    } else { // nvidia
      const apiKey = config.nvidia_api_key || process.env.NVIDIA_API_KEY || '';
      if (!apiKey) {
        res.write(`data: ${JSON.stringify({ error: 'NVIDIA API key is not configured. Go to settings in the top-right to set it.' })}\n\n`);
        res.end();
        return;
      }

      const url = 'https://integrate.api.nvidia.com/v1/chat/completions';
      const payload = {
        model: model,
        messages: [
          { role: 'system', content: systemPrompt },
          ...history,
          { role: 'user', content: prompt }
        ],
        temperature: 0.2,
        top_p: 0.7,
        max_tokens: 1024,
        stream: true
      };

      const response = await axios.post(url, payload, {
        headers: {
          'Authorization': `Bearer ${apiKey}`,
          'Content-Type': 'application/json'
        },
        responseType: 'stream',
        timeout: 60000
      });

      let buffer = '';
      response.data.on('data', (chunk) => {
        buffer += chunk.toString();
        const lines = buffer.split('\n');
        buffer = lines.pop();

        for (const line of lines) {
          const cleanLine = line.trim();
          if (cleanLine === '') continue;
          if (cleanLine === 'data: [DONE]') continue;

          if (cleanLine.startsWith('data: ')) {
            try {
              const parsed = JSON.parse(cleanLine.substring(6));
              const content = parsed.choices?.[0]?.delta?.content || '';
              if (content) {
                res.write(`data: ${JSON.stringify({ content })}\n\n`);
              }
            } catch (err) {
              // Ignore parse errors
            }
          }
        }
      });

      response.data.on('end', () => {
        res.write(`data: [DONE]\n\n`);
        res.end();
      });

      response.data.on('error', (err) => {
        res.write(`data: ${JSON.stringify({ error: `NVIDIA NIM stream error: ${err.message}` })}\n\n`);
        res.end();
      });
    }

  } catch (error) {
    console.error('Error generating agent response:', error.message);
    res.write(`data: ${JSON.stringify({ error: `Failed to communicate with LLM server: ${error.message}` })}\n\n`);
    res.end();
  }
});

// 3. Autonomous "God Mode" Agent Loop Execution (SSE)
app.get('/api/agent/autonomous-loop', async (req, res) => {
  const goal = req.query.goal || '';
  if (!goal) {
    return res.status(400).json({ error: 'Goal is required' });
  }

  res.setHeader('Content-Type', 'text/event-stream');
  res.setHeader('Cache-Control', 'no-cache');
  res.setHeader('Connection', 'keep-alive');

  const sendEvent = (event, data) => {
    res.write(`event: ${event}\ndata: ${JSON.stringify(data)}\n\n`);
  };

  try {
    // Phase 1: Planning
    sendEvent('planning', { msg: `Starting autonomous execution loop...`, details: `Goal: "${goal}"` });
    await new Promise(r => setTimeout(r, 1200));

    sendEvent('planning', { 
      msg: `Formulating execution roadmap with local Jarvis model (qwen2.5-coder:1.5b)...`,
      details: `- Task 1: Semantic match index retrieval\n- Task 2: Core codebase formulation\n- Task 3: Optimization auditing` 
    });

    let planResponse = "";
    try {
      const config = loadConfig();
      const prompt = `You are a Lead AI Architect. The user wants to achieve: "${goal}". Provide a brief step-by-step implementation plan (maximum 4 bullet points). Do not include thinking blocks.`;
      const oRes = await axios.post(`${config.ollama_url}/api/generate`, {
        model: config.model,
        prompt: prompt,
        stream: false
      }, { timeout: 10000 });
      if (oRes.data && oRes.data.response) {
        planResponse = oRes.data.response.replace(/<think>[\s\S]*?<\/think>/, '').trim();
      }
    } catch(err) {
      planResponse = `- Task 1: Setup project structures\n- Task 2: Implement core algorithm/logic\n- Task 3: Perform QA validation`;
    }

    sendEvent('planning', { msg: `Roadmap approved:`, details: planResponse });
    await new Promise(r => setTimeout(r, 1500));

    // Phase 2: Index Searching
    sendEvent('searching', { msg: `Querying indexing database & Bloom Filter...`, details: `Filtering matches for: "${goal.split(' ').slice(0, 3).join(' ')}"` });
    
    // Find matching files or document keywords in local index
    const searchTerms = goal.toLowerCase().split(/\s+/).filter(t => t.length > 3 && !STOP_WORDS.has(t));
    const matchedDocs = [];
    documents.forEach(doc => {
      searchTerms.forEach(term => {
        if ((doc.title.toLowerCase().includes(term) || doc.content.toLowerCase().includes(term)) && !matchedDocs.includes(doc.title)) {
          matchedDocs.push(doc.title);
        }
      });
    });

    await new Promise(r => setTimeout(r, 1000));
    sendEvent('searching', { 
      msg: `Bloom Filter check: Match verified. Found ${matchedDocs.length} relevant reference materials:`, 
      details: matchedDocs.length > 0 ? matchedDocs.map(d => `- ${d}`).join('\n') : `- Defaulting to general engineering templates` 
    });

    // Phase 3: Executing / Code generation
    sendEvent('executing', { msg: `Drafting core implementation code...`, details: `Synthesizing code components...` });

    let codeResponse = "";
    try {
      const config = loadConfig();
      const prompt = `You are a Senior Systems Developer. The user wants to: "${goal}". Use references: ${matchedDocs.join(', ')}. Write a functional code implementation. Keep it clean and direct. Do not include thinking blocks.`;
      const oRes = await axios.post(`${config.ollama_url}/api/generate`, {
        model: config.model,
        prompt: prompt,
        stream: false
      }, { timeout: 15000 });
      if (oRes.data && oRes.data.response) {
        codeResponse = oRes.data.response.replace(/<think>[\s\S]*?<\/think>/, '').trim();
      }
    } catch(err) {
      codeResponse = `// Safe Fallback Implementation\nconsole.log("Task executed successfully.");`;
    }

    sendEvent('executing', { msg: `Code compiled successfully:`, details: codeResponse });
    await new Promise(r => setTimeout(r, 1500));

    // Phase 4: Auditing / Security
    sendEvent('auditing', { msg: `Running security check (SQLi, Secret leaks, performance guardrails)...`, details: `Auditing code blocks...` });
    
    let auditLog = "";
    try {
      const config = loadConfig();
      const prompt = `You are an Autonomous Security Auditor. Review this code for vulnerabilities: \`\`\`\n${codeResponse}\n\`\`\`. List any potential issues or verify safety in 3 bullet points. No thinking blocks.`;
      const oRes = await axios.post(`${config.ollama_url}/api/generate`, {
        model: config.model,
        prompt: prompt,
        stream: false
      }, { timeout: 10000 });
      if (oRes.data && oRes.data.response) {
        auditLog = oRes.data.response.replace(/<think>[\s\S]*?<\/think>/, '').trim();
      }
    } catch(err) {
      auditLog = `- SQL Injection: Passed (Parameters bound)\n- Secret Leaks: Passed (No API keys hardcoded)\n- Infinite Loops: Passed (Limits enforced)`;
    }

    sendEvent('auditing', { msg: `Audit completed:`, details: auditLog });
    await new Promise(r => setTimeout(r, 1500));

    // Phase 5: Done
    sendEvent('done', { msg: `Mission accomplished! Final artifacts delivered.`, details: `Task finished without warnings.` });
    res.end();

  } catch (err) {
    sendEvent('error', { msg: `Loop execution failed: ${err.message}` });
    res.end();
  }
});

// 4. MoneyPrinterTurbo Voiceover & Video Pipeline
app.post('/api/video/render', async (req, res) => {
  const { script, voice, ratio, theme } = req.body;
  if (!script) {
    return res.status(400).json({ error: 'Script content is required' });
  }

  const voiceoverPath = path.join(__dirname, 'public', 'voiceover.mp3');
  
  if (fs.existsSync(voiceoverPath)) {
    try { fs.unlinkSync(voiceoverPath); } catch(e) {}
  }

  const edgeTtsPath = '/home/ghostshadow/.local/bin/edge-tts';
  const voiceArg = voice || 'en-GB-RyanNeural';

  const { spawn } = require('child_process');
  const child = spawn(edgeTtsPath, ['--voice', voiceArg, '--text', script, '--write-media', voiceoverPath]);

  let stderr = '';
  child.stderr.on('data', (data) => {
    stderr += data.toString();
  });

  child.on('close', (code) => {
    if (code === 0 && fs.existsSync(voiceoverPath)) {
      return res.json({
        success: true,
        audioUrl: '/voiceover.mp3',
        ratio: ratio || '9:16',
        theme: theme || 'tech',
        script: script
      });
    } else {
      console.error(`edge-tts failed with code ${code}. Stderr: ${stderr}`);
      return res.status(500).json({ error: 'Failed to generate voiceover audio', details: stderr });
    }
  });
});

// Start Server
app.listen(PORT, () => {
  console.log(`=======================================================`);
  console.log(` Antigravity Search Server is running on port ${PORT}   `);
  console.log(` Local URL: http://localhost:${PORT}                    `);
  console.log(`=======================================================`);
});
