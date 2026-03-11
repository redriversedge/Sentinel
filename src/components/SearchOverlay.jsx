import { signal } from '@preact/signals';

export const searchOpen = signal(false);
const searchQuery = signal('');

export function toggleSearch() {
  searchOpen.value = !searchOpen.value;
  if (!searchOpen.value) searchQuery.value = '';
}

export function SearchOverlay() {
  if (!searchOpen.value) return null;

  return (
    <div class="overlay" onClick={(e) => { if (e.target === e.currentTarget) toggleSearch(); }}>
      <div class="overlay-content">
        <div class="mb-md">
          <input
            class="input"
            type="text"
            placeholder="Search stocks, pages..."
            value={searchQuery.value}
            onInput={(e) => { searchQuery.value = e.target.value; }}
            autofocus
          />
        </div>
        <p class="text-sm text-muted text-center">
          Type a ticker symbol or page name
        </p>
      </div>
    </div>
  );
}
