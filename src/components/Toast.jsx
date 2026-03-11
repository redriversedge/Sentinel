import { signal, effect } from '@preact/signals';

const toastMessage = signal(null);
let toastTimer = null;

export function showToast(message, duration = 3000) {
  toastMessage.value = message;
  if (toastTimer) clearTimeout(toastTimer);
  toastTimer = setTimeout(() => { toastMessage.value = null; }, duration);
}

export function Toast() {
  const msg = toastMessage.value;
  if (!msg) return null;

  return <div class="toast">{msg}</div>;
}
