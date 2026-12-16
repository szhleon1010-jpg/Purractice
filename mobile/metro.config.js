const { getDefaultConfig } = require('expo/metro-config')
const http = require('node:http')
const config = getDefaultConfig(__dirname)
const enhance = config.server.enhanceMiddleware
config.server.enhanceMiddleware = (middleware, server) => {
  const metro = enhance ? enhance(middleware, server) : middleware
  return (req, res, next) => {
    if (!['/purr/health', '/purr/pet', '/purr/practice'].includes(req.url))
      return metro(req, res, next)
    const upstream = http.request({
      hostname: '127.0.0.1', port: 4398, path: req.url.slice(5),
      method: req.method, headers: { authorization: req.headers.authorization || '' }
    }, response => {
      res.writeHead(response.statusCode, {'Content-Type':'application/json'})
      response.pipe(res)
    })
    upstream.on('error', () => { res.statusCode = 503; res.end('{}') })
    req.pipe(upstream)
  }
}
module.exports = config
