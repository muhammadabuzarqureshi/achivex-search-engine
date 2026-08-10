const axios = require('axios');

async function testDDGAPI() {
  const query = 'pakistan';
  const url = `https://api.duckduckgo.com/?q=${encodeURIComponent(query)}&format=json&no_html=1`;
  console.log(`Querying DDG API for "${query}"...`);
  try {
    const res = await axios.get(url, {
      headers: {
        'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/119.0.0.0 Safari/537.36'
      }
    });
    console.log('Status:', res.status);
    console.log('Abstract:', res.data.AbstractText);
    console.log('Related topics count:', res.data.RelatedTopics ? res.data.RelatedTopics.length : 0);
    if (res.data.RelatedTopics && res.data.RelatedTopics.length > 0) {
      console.log('First 2 related topics:', res.data.RelatedTopics.slice(0, 2).map(t => ({ text: t.Text, url: t.FirstURL })));
    }
  } catch (err) {
    console.error('Error:', err.message);
  }
}

testDDGAPI();
