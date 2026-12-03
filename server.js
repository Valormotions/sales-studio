// Hostinger entry file. Keep this file CommonJS.
// Hostinger (LiteSpeed) loads the entry file with require(), which can't load an
// ES module directly on Node 18/20, so we start the real app with a dynamic import.
import('./server/app.mjs').catch((err) => {
  console.error('[castiel] Failed to start:', err);
  process.exit(1);
});
