'use strict'

// Optional public-DNS fallback for Neon hostnames.
// Some sandboxed networks time out resolving *.neon.tech through the system
// resolver even though public DNS and TCP connectivity work.
// Enable with NEON_DNS_FALLBACK="8.8.8.8,1.1.1.1" (defaults to system DNS when unset).

const dns = require('node:dns')

const originalLookup = dns.lookup
const cache = new Map()
const CACHE_TTL_MS = 60_000
const QUERY_TIMEOUT_MS = 3_000

function configuredServers() {
  const raw = process.env.NEON_DNS_FALLBACK
  if (!raw) return null
  const servers = raw
    .split(',')
    .map((server) => server.trim())
    .filter(Boolean)
  return servers.length > 0 ? servers : null
}

function isNeonHostname(hostname) {
  return typeof hostname === 'string' && /\.neon\.tech$/i.test(hostname)
}

function queryWithTimeout(promise) {
  return new Promise((resolve, reject) => {
    const timer = setTimeout(
      () => reject(new Error('DNS lookup timed out')),
      QUERY_TIMEOUT_MS,
    )
    timer.unref?.()
    promise.then(
      (value) => {
        clearTimeout(timer)
        resolve(value)
      },
      (error) => {
        clearTimeout(timer)
        reject(error)
      },
    )
  })
}

async function resolveWith(servers, hostname, family) {
  const cacheKey = `${family}:${hostname}`
  const cached = cache.get(cacheKey)
  if (cached && cached.expiresAt > Date.now()) return cached.addresses

  const resolver = new dns.promises.Resolver({ timeout: 2_000, tries: 1 })
  resolver.setServers(servers)
  const addresses =
    family === 6
      ? await queryWithTimeout(resolver.resolve6(hostname))
      : await queryWithTimeout(resolver.resolve4(hostname))
  if (!addresses || addresses.length === 0) {
    throw new Error('No addresses found')
  }
  cache.set(cacheKey, { addresses, expiresAt: Date.now() + CACHE_TTL_MS })
  return addresses
}

if (!dns.__neonPublicFallbackInstalled) {
  dns.__neonPublicFallbackInstalled = true
  dns.lookup = function lookup(hostname, options, callback) {
    if (!isNeonHostname(hostname)) {
      return originalLookup.call(dns, hostname, options, callback)
    }
    if (typeof options === 'function') {
      callback = options
      options = {}
    } else if (typeof options === 'number') {
      options = { family: options }
    }
    const lookupOptions = options || {}
    const servers = configuredServers()
    if (!servers) {
      return originalLookup.call(dns, hostname, lookupOptions, callback)
    }
    const family = lookupOptions.family === 6 ? 6 : 4
    resolveWith(servers, hostname, family)
      .then((addresses) => {
        if (lookupOptions.all) {
          callback(
            null,
            addresses.map((address) => ({ address, family })),
          )
        } else {
          callback(null, addresses[0], family)
        }
      })
      .catch(() => {
        originalLookup.call(dns, hostname, lookupOptions, callback)
      })
  }
}
