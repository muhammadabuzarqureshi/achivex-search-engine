const cheerio = require('cheerio');
const fs = require('fs');

const html = fs.readFileSync('/home/ghostshadow/.gemini/antigravity/brain/8f7709de-0425-4171-874e-5410f3efe7ab/scratch/bing_body.html', 'utf8');
const $ = cheerio.load(html);

console.log('List of some element tags and classes:');
$('*').each((i, el) => {
  const className = $(el).attr('class');
  const id = $(el).attr('id');
  if (className && className.includes('algo')) {
    console.log(`Tag: ${el.name}, Class: ${className}, ID: ${id || 'none'}`);
  }
});

// Let's print out the first 5 links that look like search result headings
console.log('\nSample links with class names:');
$('a').slice(0, 30).each((i, el) => {
  const text = $(el).text().trim();
  const href = $(el).attr('href');
  const cls = $(el).attr('class');
  if (text.length > 10 && href && href.startsWith('http')) {
    console.log(`Link: "${text}", URL: ${href}, Class: ${cls || 'none'}`);
  }
});
