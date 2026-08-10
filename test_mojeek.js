const axios = require('axios');
const cheerio = require('cheerio');

async function testMojeek() {
  const query = 'pakistan';
  const url = `https://www.mojeek.com/search?q=${encodeURIComponent(query)}`;
  try {
    const res = await axios.get(url, {
      headers: {
        'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/119.0.0.0 Safari/537.36',
        'Accept': 'text/html,application/xhtml+xml,application/xml;q=0.9,image/webp,*/*;q=0.8',
        'Accept-Language': 'en-US,en;q=0.5'
      }
    });
    const $ = cheerio.load(res.data);
    const results = [];
    
    // Mojeek search results are usually list items with class 'ob' or inside ul.results
    // Let's print out the text or structure of the first child of ul.results to see classes
    const resultsUl = $('ul.results');
    if (resultsUl.length > 0) {
      resultsUl.find('li').each((i, el) => {
        const titleLink = $(el).find('a.t');
        const title = titleLink.text().trim();
        const link = titleLink.attr('href');
        const snippet = $(el).find('p.s').text().trim() || $(el).find('.s').text().trim();
        
        if (title && link) {
          results.push({ title, link, snippet });
        }
      });
    } else {
      // Try fallback selectors
      $('.result').each((i, el) => {
        const titleLink = $(el).find('a');
        const title = titleLink.text().trim();
        const link = titleLink.attr('href');
        const snippet = $(el).find('.snippet').text().trim();
        if (title && link) {
          results.push({ title, link, snippet });
        }
      });
    }

    console.log(`Found ${results.length} results.`);
    if (results.length > 0) {
      console.log('Results:', results.slice(0, 3));
    } else {
      console.log('No results parsed. Printing some tag classes in HTML:');
      $('li').slice(0, 5).each((i, el) => {
        console.log(`li [class=${$(el).attr('class')}]:`, $(el).text().substring(0, 100));
      });
    }
  } catch (error) {
    console.error('Error:', error.message);
  }
}

testMojeek();
