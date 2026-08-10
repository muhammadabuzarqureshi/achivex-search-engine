const axios = require('axios');

function parseGoogleNewsRSS(xml) {
  const items = [];
  const itemRegex = /<item>([\s\S]*?)<\/item>/g;
  let match;
  while ((match = itemRegex.exec(xml)) !== null) {
    const itemContent = match[1];
    
    const titleMatch = itemContent.match(/<title>([\s\S]*?)<\/title>/);
    const linkMatch = itemContent.match(/<link>([\s\S]*?)<\/link>/);
    const pubDateMatch = itemContent.match(/<pubDate>([\s\S]*?)<\/pubDate>/);
    const sourceMatch = itemContent.match(/<source[^>]*>([\s\S]*?)<\/source>/);
    
    if (titleMatch && linkMatch) {
      let title = titleMatch[1].replace(/<!\[CDATA\[/g, '').replace(/\]\]>/g, '').trim();
      const url = linkMatch[1].trim();
      const pubDate = pubDateMatch ? pubDateMatch[1].trim() : '';
      const source = sourceMatch ? sourceMatch[1].trim() : 'News';
      
      let cleanTitle = title;
      const sourceSuffix = ` - ${source}`;
      if (cleanTitle.endsWith(sourceSuffix)) {
        cleanTitle = cleanTitle.substring(0, cleanTitle.length - sourceSuffix.length);
      }
      
      items.push({
        title: cleanTitle,
        url: url,
        snippet: `Published on ${pubDate} via ${source}.`,
        category: 'News',
        source: source
      });
    }
  }
  return items;
}

async function run() {
  try {
    const res = await axios.get('https://news.google.com/rss/search?q=latest+political+news&hl=en-US&gl=US&ceid=US:en', {
      headers: {
        'User-Agent': 'Mozilla/5.0'
      }
    });
    const results = parseGoogleNewsRSS(res.data);
    console.log(`Parsed ${results.length} news items:`);
    console.log(JSON.stringify(results.slice(0, 3), null, 2));
  } catch (err) {
    console.error(err.message);
  }
}

run();
