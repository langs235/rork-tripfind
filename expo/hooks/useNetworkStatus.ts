import { useState, useEffect, useRef, useCallback } from 'react';

const CHECK_INTERVAL_MS = 10000;
const TIMEOUT_MS = 5000;
// Try multiple endpoints in parallel — online if ANY responds.
// Using diverse providers prevents a single blocked URL causing a false offline.
const CHECK_URLS = [
  'https://connectivitycheck.gstatic.com/generate_204',
  'https://captive.apple.com',
  'https://www.google.com/generate_204',
];
// Require this many consecutive failures before reporting offline.
// Prevents transient errors (dev environment, DNS hiccup) from triggering the banner.
const FAIL_THRESHOLD = 2;

async function checkConnectivity(): Promise<boolean> {
  const controller = new AbortController();
  const timeoutId = setTimeout(() => controller.abort(), TIMEOUT_MS);

  try {
    const results = await Promise.allSettled(
      CHECK_URLS.map(url =>
        fetch(url, { method: 'HEAD', signal: controller.signal, cache: 'no-store' })
          .then(r => r.status > 0) // any HTTP response means network is reachable
      ),
    );
    return results.some(r => r.status === 'fulfilled' && r.value === true);
  } catch {
    return false;
  } finally {
    clearTimeout(timeoutId);
  }
}

export function useNetworkStatus() {
  const [isOnline, setIsOnline] = useState(true);
  const intervalRef = useRef<ReturnType<typeof setInterval> | null>(null);
  const failCount = useRef(0);

  const check = useCallback(async () => {
    const online = await checkConnectivity();
    if (online) {
      failCount.current = 0;
      setIsOnline(true);
    } else {
      failCount.current += 1;
      if (failCount.current >= FAIL_THRESHOLD) {
        setIsOnline(false);
      }
    }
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
