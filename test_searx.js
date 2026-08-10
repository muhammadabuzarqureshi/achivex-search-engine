const axios = require('axios');

const instances = [
  'https://searx.be',
  'https://searx.priv.am',
  'https://search.ononoki.org',
  'https://searx.work',
  'https://searx.mx',
  'https://baresearch.org',
  'https://northboot.xyz',
  'https://searx.divided-by-zero.eu'
];

async function testSearx() {
  const query = 'pakistan';
  for (const instance of instances) {
    const url = `${instance}/search?q=${encodeURIComponent(query)}&format=json`;
    console.log(`Trying instance: ${instance}...`);
    try {
      const res = await axios.get(url, {
        headers: {
          'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/119.0.0.0 Safari/537.36'
        },
        timeout: 5000
      });
      if (res.status === 200 && res.data && res.data.results) {
        console.log(`Success on ${instance}! Found ${res.data.results.length} results.`);
        console.log('Sample result:', res.data.results.slice(0, 2).map(r => ({ title: r.title, url: r.url })));
        return;
      } else {
        console.log(`Instance ${instance} returned status ${res.status} but no results.`);
      }
    } catch (err) {
      console.log(`Failed for ${instance}: ${err.message}`);
    }
  }
  console.log('All SearXNG instances failed.');
}

testSearx();
