import type { BoardAlert, GameLogEntry } from "~/utils/types";

/** Board messages are toasts: readable at any width, closable, and never in the way of the board. */
function useBoardAlerts() {
  const toast = useToast();

  function pushAlert(message: string, tone: BoardAlert["tone"] = "warning") {
    if (tone === "error") console.error("[play] Board error:", message);
    toast.add({
      title: tone === "error" ? "Board error" : "Board update",
      description: message,
      color: tone === "error" ? "error" : tone === "info" ? "info" : "warning",
      icon: tone === "error" ? "i-lucide-octagon-alert" : "i-lucide-sparkles",
    });
  }

  function announce({ message }: GameLogEntry) {
    toast.add({ title: message, color: "neutral", icon: "i-lucide-scroll-text" });
  }

  return { announce, pushAlert };
}

export { useBoardAlerts };
