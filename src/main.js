console.log('main.js loading');

// Simple test without any imports
document.addEventListener('DOMContentLoaded', () => {
  console.log('DOM loaded');
  const root = document.getElementById('root');
  if (root) {
    root.innerHTML = '<h1>Direct DOM Test</h1><p>This should work!</p>';
  } else {
    console.error('Root element not found');
  }
});
