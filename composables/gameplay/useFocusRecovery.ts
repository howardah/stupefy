import type { ShallowRef } from "vue";

/**
 * A move often removes or disables the button that made it, which drops keyboard focus to the top
 * of the page. This moves it to the dock instead, so the next Tab reaches the prompt or the hand.
 */
export function useFocusRecovery(dock: Readonly<ShallowRef<HTMLElement | null>>) {
  let lastFocused: Element | null = null;

  function onFocusIn(event: FocusEvent) {
    lastFocused = event.target instanceof Element ? event.target : null;
  }

  function recover() {
    const isLost = document.activeElement === document.body || !document.activeElement;
    const isGone = lastFocused && (!lastFocused.isConnected || lastFocused.matches(":disabled"));
    if (!isLost && !document.activeElement?.matches(":disabled")) return;
    if (!isGone) return;

    lastFocused = null;
    dock.value?.focus({ preventScroll: true });
  }

  onMounted(() => {
    const root = dock.value?.closest("main");
    if (!root) return;
    root.addEventListener("focusin", onFocusIn);
    const observer = new MutationObserver(recover);
    observer.observe(root, { attributeFilter: ["disabled"], childList: true, subtree: true });

    onBeforeUnmount(() => {
      observer.disconnect();
      root.removeEventListener("focusin", onFocusIn);
    });
  });
}
