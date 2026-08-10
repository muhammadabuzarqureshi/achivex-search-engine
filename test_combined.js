const axios = require('axios');
const cheerio = require('cheerio');

async function searchMojeek(query) {
  const url = `https://www.mojeek.com/search?q=${encodeURIComponent(query)}`;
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
        results.push({
          title,
          url,
          snippet,
          source: 'Mojeek'
        });
      }
    });
    return results;
  } catch (err) {
    console.error(`Mojeek error for "${query}":`, err.message);
    return [];
  }
}

async function searchWikipedia(query) {
  const url = `https://en.wikipedia.org/w/api.php?action=query&format=json&list=search&srsearch=${encodeURIComponent(query)}&utf8=1&srlimit=5`;
  try {
    const res = await axios.get(url, {
      headers: {
        'User-Agent': 'AchivexSearchEngine/1.0 (contact@achivex.com)'
      },
      timeout: 5000
    });
    
    if (res.data && res.data.query && res.data.query.search) {
      return res.data.query.search.map(item => {
        // Clean HTML tags from snippet
        const cleanSnippet = item.snippet
          .replace(/<span class="searchmatch">/g, '')
          .replace(/<\/span>/g, '')
          .replace(/&quot;/g, '"')
          .replace(/&#039;/g, "'")
          .replace(/&amp;/g, '&');
          
        return {
          title: item.title,
          url: `https://en.wikipedia.org/wiki/${encodeURIComponent(item.title.replace(/ /g, '_'))}`,
          snippet: cleanSnippet + '...',
          source: 'Wikipedia'
        };
      });
    }
    return [];
  } catch (err) {
    console.error(`Wikipedia error for "${query}":`, err.message);
    return [];
  }
}

async function searchUniversal(query) {
  console.log(`\n=== Running search for "${query}" ===`);
  const [mojeekResults, wikiResults] = await Promise.all([
    searchMojeek(query),
    searchWikipedia(query)
  ]);
  
  const merged = [...mojeekResults];
  const seenUrls = new Set(mojeekResults.map(r => r.url.toLowerCase()));
  
  for (const item of wikiResults) {
    if (!seenUrls.has(item.url.toLowerCase())) {
      merged.push(item);
      seenUrls.add(item.url.toLowerCase());
    }
  }
  
  console.log(`Total results: ${merged.length} (Mojeek: ${mojeekResults.length}, Wikipedia: ${wikiResults.length})`);
  merged.slice(0, 3).forEach((r, idx) => {
    console.log(`[${idx + 1}] ${r.title} (${r.source})\n    URL: ${r.url}\n    Snippet: ${r.snippet}`);
  });
}

async function runTests() {
  await searchUniversal('pakistani anthem');
  await searchUniversal('pakistan');
  await searchUniversal('Donald trump');
  await searchUniversal('latest political news');
}

runTests();
