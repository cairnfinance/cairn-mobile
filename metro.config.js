const { getDefaultConfig } = require('expo/metro-config');

const config = getDefaultConfig(__dirname);
// Never resolve the standalone Testnet workspace into the public preview.
config.resolver.blockList = [
  ...[config.resolver.blockList].flat().filter(Boolean),
  /(?:^|[\\/])pilot[\\/]/,
];
const enhance = config.server.enhanceMiddleware;

// Let Expo's browser preview use the same waitlist as the native clients.
// Forward only same-origin form requests, without client headers or cookies.
config.server.enhanceMiddleware = (metro, server) => {
  const serve = enhance ? enhance(metro, server) : metro;
  return async (req, res, next) => {
    if (req.url !== '/api/waitlist') return serve(req, res, next);
    const { host, origin } = req.headers;
    res.setHeader('Cache-Control', 'no-store');
    res.setHeader('Content-Type', 'application/json');
    if (
      !['http://' + host, 'https://' + host].includes(origin) ||
      !['POST', 'DELETE'].includes(req.method) ||
      req.headers['content-type'] !== 'application/json'
    ) {
      res.writeHead(403).end('{}');
      return;
    }
    try {
      let body = '';
      req.setEncoding('utf8');
      for await (const chunk of req) {
        body += chunk;
        if (body.length > 2048) return res.writeHead(413).end('{}');
      }
      const upstream = await fetch('https://cairnfinance.xyz/api/waitlist', {
        method: req.method,
        headers: { 'Content-Type': 'application/json' },
        body,
        signal: AbortSignal.timeout(10000),
        redirect: 'error',
      });
      const data = await upstream.json();
      res.writeHead(upstream.status).end(JSON.stringify(data));
    } catch {
      res.writeHead(503).end('{}');
    }
  };
};

module.exports = config;
