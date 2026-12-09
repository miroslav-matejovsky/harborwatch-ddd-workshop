/**
 * Client-side filter for reference pages (plan step 14): hides items whose text doesn't contain every word typed.
 * The data set is small, so a plain substring match is enough.
 */
export function matches(text: string, query: string): boolean {
  const haystack = text.toLowerCase();
  return query
    .toLowerCase()
    .split(/\s+/)
    .filter(Boolean)
    .every((word) => haystack.includes(word));
}

export function initFilter(input: HTMLInputElement, items: HTMLElement[], status: HTMLElement | null): void {
  const texts = items.map((el) => el.dataset['filterText'] ?? el.textContent ?? '');
  const run = () => {
    const q = input.value.trim();
    let shown = 0;
    items.forEach((el, i) => {
      const ok = !q || matches(texts[i] ?? '', q);
      el.hidden = !ok;
      if (ok) shown++;
    });
    if (status) status.textContent = q ? `${shown} of ${items.length} entries match “${q}”.` : '';
  };
  input.addEventListener('input', run);
  const initial = new URLSearchParams(location.search).get('q');
  if (initial) {
    input.value = initial;
    run();
  }
}
