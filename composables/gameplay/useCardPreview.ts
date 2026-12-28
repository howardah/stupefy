import type { House } from "~/utils/types";

export interface CardPreview {
  /** Path under `/images/stupefy/`, without the extension. */
  art: string;
  house?: House;
  label: string;
}

/** The card shown enlarged. Shared, so any card can open the single preview on the board. */
export function useCardPreview() {
  const preview = useState<CardPreview | null>("card-preview", () => null);

  return {
    closePreview: () => {
      preview.value = null;
    },
    openPreview: (card: CardPreview) => {
      preview.value = card;
    },
    preview,
  };
}
