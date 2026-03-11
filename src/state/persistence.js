import { effect } from '@preact/signals';
import { state } from './store';

let saveTimeout = null;

export function initPersistence() {
  effect(() => {
    const current = state.value;
    if (saveTimeout) clearTimeout(saveTimeout);
    saveTimeout = setTimeout(() => {
      try {
        localStorage.setItem('sentinel_state', JSON.stringify(current));
      } catch (e) {
        console.warn('Failed to save state:', e);
      }
    }, 400);
  });
}
