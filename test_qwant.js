const axios = require('axios');

async function testQwant() {
  const query = 'pakistan';
  const url = `https://api.qwant.com/v3/search/web?q=${encodeURIComponent(query)}&count=10&locale=en_US`;
  console.log(`Querying Qwant API for "${query}"...`);
  try {
    const res = await axios.get(url, {
      headers: {
        'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/119.0.0.0 Safari/537.36'
      }
    });
    console.log('Status:', res.status);
    if (res.data && res.data.data && res.data.data.result && res.data.data.result.items) {
      const items = res.data.data.result.items;
      console.log(`Found ${items.length} items.`);
      console.log('Sample:', items.slice(0, 2).map(item => ({ title: item.title, url: item.url, desc: item.desc })));
    } else {
      console.log('No items found. Response:', JSON.stringify(res.data).substring(0, 500));
    }
  } catch (err) {
    console.error('Error:', err.message);
  }
}

testQwant();
