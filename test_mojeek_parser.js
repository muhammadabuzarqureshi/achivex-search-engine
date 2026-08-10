const cheerio = require('cheerio');
const fs = require('fs');

function parseMojeek(html) {
  const $ = cheerio.load(html);
  const results = [];
  
  // Mojeek search results are li elements with class starting with r followed by number (r1, r2, etc.)
  // and having h2 with a.title
  $('li[class^="r"]').each((i, el) => {
    const titleLink = $(el).find('h2 a.title');
    const title = titleLink.text().trim();
    const url = titleLink.attr('href');
    const snippet = $(el).find('p.s').text().trim();
    
    if (title && url) {
      results.push({ title, url, snippet });
    }
  });

  return results;
}

const html = fs.readFileSync('/home/ghostshadow/.gemini/antigravity/brain/8f7709de-0425-4171-874e-5410f3efe7ab/scratch/mojeek_body.html', 'utf8');
const results = parseMojeek(html);
console.log(`Parsed ${results.length} results:`);
console.log(JSON.stringify(results.slice(0, 3), null, 2));
