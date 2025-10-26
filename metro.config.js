// // metro.config.js
// const { getDefaultConfig } = require('expo/metro-config');

// // ✅ pick the one that matches your NativeWind version:
// const { withNativeWind } = require('nativewind/metro');   // v3/v4 style (capital W)
// // const { withNativewind } = require('nativewind/metro'); // v5 style (lowercase w)

// const config = getDefaultConfig(__dirname);

// // ---- expo-sqlite web setup (WASM + headers) ----
// // 1) Let Metro serve .wasm files used by expo-sqlite on web
// config.resolver.assetExts.push('wasm');

// // 2) Add COEP/COOP so the web worker can use SharedArrayBuffer
// config.server.enhanceMiddleware = (middleware) => (req, res, next) => {
//   // Using 'credentialless' is recommended during dev
//   res.setHeader('Cross-Origin-Embedder-Policy', 'credentialless');
//   res.setHeader('Cross-Origin-Opener-Policy', 'same-origin');
//   return middleware(req, res, next);
// };

// // ---- wrap with NativeWind ----
// // If you're on NativeWind v3/v4 and you keep your Tailwind file at ./global.css:
// module.exports = withNativeWind(config, { input: './global.css' });

// // If you’re on NativeWind v5, prefer:
// // module.exports = withNativewind(config);


// metro.config.js
const { getDefaultConfig } = require('expo/metro-config');
const { withNativeWind } = require('nativewind/metro'); // (use withNativewind if your version needs it)

const config = getDefaultConfig(__dirname);

// Serve WebAssembly for expo-sqlite’s web worker
if (!config.resolver.assetExts.includes('wasm')) {
  config.resolver.assetExts.push('wasm');
}

// Add COOP/COEP so the worker can use SharedArrayBuffer
const addHeaders = (mw) => (req, res, next) => {
  res.setHeader('Cross-Origin-Embedder-Policy', 'credentialless'); // or 'require-corp'
  res.setHeader('Cross-Origin-Opener-Policy', 'same-origin');
  return mw(req, res, next);
};

config.server = config.server || {};
const prevEnhance = config.server.enhanceMiddleware;
config.server.enhanceMiddleware = (middleware) => {
  const base = prevEnhance ? prevEnhance(middleware) : middleware;
  return addHeaders(base);
};

// Export wrapped config for NativeWind
module.exports = withNativeWind(config, { input: './global.css' });
