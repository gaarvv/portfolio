/**
 * Whether the menu is open. The header's Menu button on phones and the round
 * button that follows the page both open the same menu, so the state lives
 * here rather than in either of them.
 */
let open = false;
const listeners = new Set<() => void>();

export function isMenuOpen(): boolean {
  return open;
}

export function setMenuOpen(next: boolean): void {
  if (open === next) return;
  open = next;
  listeners.forEach((listener) => listener());
}

export function watchMenu(listener: () => void): () => void {
  listeners.add(listener);
  return () => {
    listeners.delete(listener);
  };
}
