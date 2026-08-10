const axios = require('axios');

async function testEngine(name, url) {
  try {
    const res = await axios.get(url, {
      headers: {
        'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/119.0.0.0 Safari/537.36'
      },
      timeout: 5000
    });
    console.log(`${name} status:`, res.status, `HTML length:`, res.data.length);
  } catch (err) {
    console.log(`${name} failed:`, err.message);
  }
}

async function run() {
  await testEngine('Bing', 'https://www.bing.com/search?q=pakistan');
  await testEngine('Yahoo', 'https://search.yahoo.com/search?p=pakistan');
}

run();
