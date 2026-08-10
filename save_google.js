const axios = require('axios');
const fs = require('fs');

async function saveGoogle() {
  const query = 'pakistan';
  const url = `https://www.google.com/search?q=${encodeURIComponent(query)}`;
  try {
    const res = await axios.get(url, {
      headers: {
        'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/119.0.0.0 Safari/537.36',
        'Accept': 'text/html,application/xhtml+xml,application/xml;q=0.9,image/webp,*/*;q=0.8',
        'Accept-Language': 'en-US,en;q=0.5'
      }
    });
    fs.writeFileSync('/home/ghostshadow/.gemini/antigravity/brain/8f7709de-0425-4171-874e-5410f3efe7ab/scratch/google_body.html', res.data);
    console.log('Saved Google HTML to google_body.html');
  } catch (error) {
    console.error('Error:', error.message);
  }
}

saveGoogle();
