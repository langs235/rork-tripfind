import { useState, useEffect, useRef, useCallback } from 'react';

const CHECK_INTERVAL_MS = 8000;
const CHECK_URL = 'https://www.google.com/generate_204';
const TIMEOUT_MS = 4000;

async function checkConnectivity(): Promise<boolean> {
  try {
    const controller = new AbortController();
    const timeoutId = setTimeout(() => controller.abort(), TIMEOUT_MS);
    const res = await fetch(CHECK_URL, { method: 'HEAD', signal: controller.signal, cache: 'no-store' });
    clearTimeout(timeoutId);
    return res.ok || res.status === 204;
  } catch {
    return false;
  }
}

export function useNetworkStatus() {
  const [isOnline, setIsOnline] = useState(true);
  const intervalRef = useRef<ReturnType<typeof setInterval> | null>(null);

  const check = useCallback(async () => {
    const online = await checkConnectivity();
    setIsOnline(online);
  }, []);

  useEffect(() => {
    void check();
    intervalRef.current = setInterval(() => void check(), CHECK_INTERVAL_MS);
    return () => {
      if (intervalRef.current) clearInterval(intervalRef.current);
    };
  }, [check]);

  return { isOnline };
}
