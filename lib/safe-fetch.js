// Fetches public web pages only. Private, loopback and link-local addresses are
// refused when the connection is made, so redirects and DNS tricks do not help.
const axios = require('axios');
const dns = require('dns');
const http = require('http');
const https = require('https');
const net = require('net');
const robotsParser = require('robots-parser');

const USER_AGENT = 'AchivexSpider/1.0 (+https://github.com/muhammadabuzarqureshi/achivex-search-engine)';
const MAX_BYTES = 5 * 1024 * 1024;

const blocked = new net.BlockList();
[
  ['0.0.0.0', 8], ['10.0.0.0', 8], ['100.64.0.0', 10], ['127.0.0.0', 8], ['169.254.0.0', 16],
  ['172.16.0.0', 12], ['192.0.0.0', 24], ['192.0.2.0', 24], ['192.168.0.0', 16], ['198.18.0.0', 15],
  ['198.51.100.0', 24], ['203.0.113.0', 24], ['224.0.0.0', 4], ['240.0.0.0', 4]
].forEach(([address, prefix]) => blocked.addSubnet(address, prefix, 'ipv4'));

const publicV6 = new net.BlockList();
publicV6.addSubnet('2000::', 3, 'ipv6');
// Ranges inside 2000::/3 that wrap an IPv4 address or are not real hosts.
const blockedV6 = new net.BlockList();
[['2001::', 23], ['2001:db8::', 32], ['2002::', 16], ['3fff::', 20]]
  .forEach(([address, prefix]) => blockedV6.addSubnet(address, prefix, 'ipv6'));

function isPublicAddress(address) {
  const family = net.isIP(address);
  if (family === 4) return !blocked.check(address, 'ipv4');
  if (family === 6) return publicV6.check(address, 'ipv6') && !blockedV6.check(address, 'ipv6');
  return false;
}

class BlockedAddressError extends Error {}

// Test hook: lets the test suite crawl its own local web server.
const allowPrivate = () => process.env.CRAWLER_ALLOW_PRIVATE === 'true';

function checkUrl(value) {
  let url;
  try { url = new URL(value); } catch { throw new BlockedAddressError('The URL is not valid.'); }
  if (url.protocol !== 'http:' && url.protocol !== 'https:') {
    throw new BlockedAddressError('Only http and https pages can be crawled.');
  }
  if (url.username || url.password) throw new BlockedAddressError('URLs with a login are not allowed.');
  const host = url.hostname.replace(/^\[|\]$/g, '');
  if (net.isIP(host) && !isPublicAddress(host) && !allowPrivate()) {
    throw new BlockedAddressError('Private and local addresses cannot be crawled.');
  }
  return url;
}

function safeLookup(hostname, options, callback) {
  dns.lookup(hostname, { ...options, all: true }, (err, addresses) => {
    if (err) return callback(err);
    if (!allowPrivate() && !addresses.every(entry => isPublicAddress(entry.address))) {
      return callback(new BlockedAddressError('Private and local addresses cannot be crawled.'));
    }
    if (options.all) return callback(null, addresses);
    callback(null, addresses[0].address, addresses[0].family);
  });
}

const httpAgent = new http.Agent({ lookup: safeLookup });
const httpsAgent = new https.Agent({ lookup: safeLookup });

function get(url, extra = {}) {
  return axios.get(url, {
    headers: { 'User-Agent': USER_AGENT },
    timeout: 10000,
    signal: AbortSignal.timeout(20000),
    maxRedirects: 5,
    maxContentLength: MAX_BYTES,
    responseType: 'text',
    transformResponse: body => body,
    proxy: false,
    httpAgent,
    httpsAgent,
    beforeRedirect: options => { checkUrl(options.href); },
    ...extra
  });
}

async function allowedByRobots(url) {
  const robotsUrl = new URL('/robots.txt', url).href;
  const response = await get(robotsUrl, { validateStatus: () => true });
  if (response.status >= 500) return false;
  if (response.status >= 400) return true;
  return robotsParser(robotsUrl, response.data).isAllowed(url.href, 'AchivexSpider') !== false;
}

async function fetchPage(value) {
  const url = checkUrl(value);
  if (!(await allowedByRobots(url))) {
    throw new BlockedAddressError("This site's robots.txt does not allow crawling that page.");
  }
  const response = await get(url.href);
  const type = String(response.headers['content-type'] || '');
  if (type && !/text\/html|application\/xhtml\+xml|text\/plain/i.test(type)) {
    throw new BlockedAddressError(`Only web pages can be indexed (this is ${type.split(';')[0]}).`);
  }
  return { html: response.data, status: response.status };
}

module.exports = { fetchPage, isPublicAddress, checkUrl, BlockedAddressError, USER_AGENT };
