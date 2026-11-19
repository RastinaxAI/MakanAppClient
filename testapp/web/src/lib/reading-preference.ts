/** Apply saved preferences without importing authenticated page components. */
export function applyReadingPreference() {
  document.documentElement.dataset.reading = 'standard';
  try {
    localStorage.removeItem('makan-reading');
  } catch {}
  try {
    document.documentElement.dataset.motion =
      localStorage.getItem('makan-motion') === 'reduce' ? 'reduce' : 'system';
  } catch {}
}
