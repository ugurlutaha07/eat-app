const path = require('path');
const { getDefaultConfig } = require('expo/metro-config');
const c = getDefaultConfig(__dirname);
if (process.env.EAT_OZEL === '1') {
  const once = c.resolver.resolveRequest;
  c.resolver.resolveRequest = (ctx, ad, p) => ad.endsWith('lib/ithaf') ? { type: 'sourceFile', filePath: path.join(__dirname, 'ozel/ithaf.ts') } : (once ?? ctx.resolveRequest)(ctx, ad, p);
}
module.exports = c;
