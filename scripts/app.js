// Birth Chart App — Main Entry Point
// App scaffolding. Actual implementation will be built by Claude Code.

console.log('🌟 Birth Chart App loaded');

if ('serviceWorker' in navigator) {
  window.addEventListener('load', () => {
    navigator.serviceWorker.register('/sw.js').catch((err) => {
      console.warn('Service worker registration failed:', err);
    });
  });
}
