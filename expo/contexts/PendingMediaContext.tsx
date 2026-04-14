import React, { createContext, useContext, useState } from 'react';

export interface PendingMedia {
  type: 'image' | 'tiktok' | 'vibe';
  /** Local file URI — images only, not yet uploaded to Supabase */
  localUri?: string;
  /** Remote URL — TikTok links */
  sourceUrl?: string;
  /** Free-text description — vibe input */
  description?: string;
}

interface PendingMediaContextType {
  pendingMedia: PendingMedia | null;
  setPendingMedia: (media: PendingMedia) => void;
  clearPendingMedia: () => void;
}

const PendingMediaContext = createContext<PendingMediaContextType>({
  pendingMedia: null,
  setPendingMedia: () => {},
  clearPendingMedia: () => {},
});

export function PendingMediaProvider({ children }: { children: React.ReactNode }) {
  const [pendingMedia, setPendingMediaState] = useState<PendingMedia | null>(null);

  const setPendingMedia = (media: PendingMedia) => setPendingMediaState(media);
  const clearPendingMedia = () => setPendingMediaState(null);

  return (
    <PendingMediaContext.Provider value={{ pendingMedia, setPendingMedia, clearPendingMedia }}>
      {children}
    </PendingMediaContext.Provider>
  );
}

export function usePendingMedia() {
  return useContext(PendingMediaContext);
}
