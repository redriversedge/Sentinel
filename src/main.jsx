import { render } from 'preact';
import { App } from './app';
import { initPersistence } from './state/persistence';
import './styles/global.css';

// Initialize state persistence
initPersistence();

// Register service worker
if ('serviceWorker' in navigator) {
  window.addEventListener('load', () => {
    navigator.serviceWorker.register('/sw.js').catch(() => {});
  });
}

render(<App />, document.getElementById('app'));
