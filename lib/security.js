// Access control for the parts of the API that change data, spend AI credit
// or make the server fetch something.
const crypto = require('crypto');

const LOOPBACK_HOSTS = new Set(['localhost', '127.0.0.1', '[::1]']);

function hostnameOf(hostHeader) {
  try {
    return new URL(`http://${hostHeader}`).hostname;
  } catch {
    return '';
  }
}

// True only for someone sitting at this computer. Tunnels such as ngrok also
// connect from 127.0.0.1, so the Host and forwarding headers are checked too.
function isLocalRequest(req) {
  const address = (req.socket.remoteAddress || '').replace(/^::ffff:/, '');
  const fromLoopback = address === '::1' || address.startsWith('127.');
  const forwarded = req.headers['x-forwarded-for'] || req.headers.forwarded || req.headers['x-forwarded-host'];
  return fromLoopback && !forwarded && LOOPBACK_HOSTS.has(hostnameOf(req.headers.host || ''));
}

function sameSecret(given, expected) {
  const digest = value => crypto.createHash('sha256').update(String(value)).digest();
  return crypto.timingSafeEqual(digest(given), digest(expected));
}

// Blocks other websites from driving the API through a visitor's browser.
function blockCrossSite(allowedOrigins) {
  return (req, res, next) => {
    const origin = req.headers.origin;
    if (origin && !allowedOrigins.includes(origin)) {
      let originHost = '';
      try { originHost = new URL(origin).host; } catch { /* "null" or malformed */ }
      if (originHost !== req.headers.host) {
        return res.status(403).json({ error: 'Requests from other websites are not allowed.' });
      }
    }
    next();
  };
}

// With ADMIN_TOKEN set, everyone must send it. Without it, only this computer
// may use the protected endpoints.
function requireAdmin(req, res, next) {
  const expected = process.env.ADMIN_TOKEN || '';
  if (!expected) {
    if (isLocalRequest(req)) return next();
    return res.status(403).json({
      error: 'This action is only available on the computer running the server. Set ADMIN_TOKEN to allow remote use.'
    });
  }
  const given = (req.headers.authorization || '').replace(/^Bearer\s+/i, '');
  if (given && sameSecret(given, expected)) return next();
  return res.status(401).json({ error: 'Admin token required.' });
}

function securityHeaders(req, res, next) {
  res.setHeader('Content-Security-Policy', [
    "default-src 'self'",
    "script-src 'self'",
    "style-src 'self' 'unsafe-inline' https://fonts.googleapis.com https://cdnjs.cloudflare.com",
    "font-src 'self' https://fonts.gstatic.com https://cdnjs.cloudflare.com",
    "img-src 'self' data: http: https:",
    "connect-src 'self'",
    "object-src 'none'",
    "base-uri 'none'",
    "form-action 'self'",
    "frame-ancestors 'none'"
  ].join('; '));
  res.setHeader('X-Content-Type-Options', 'nosniff');
  res.setHeader('Referrer-Policy', 'no-referrer');
  next();
}

module.exports = { blockCrossSite, requireAdmin, securityHeaders, isLocalRequest };
