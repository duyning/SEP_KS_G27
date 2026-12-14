import { useEffect, useRef } from 'react';
import {subscribeRealtime} from '../services/realtime.js';
import { SERVICE_UPDATED } from '../services/service-live.js';

// Background reads never reset loading state or overwrite an editor's draft.
export default function useServiceLive(load, apply, { enabled = true, identity = '', onError } = {}) {
  const latest = useRef(); latest.current = { load, apply, onError };
  useEffect(() => {
    if (!enabled) return;
    let stopped = false, running = false, requested = false;
    const controller = new AbortController();
    async function refresh() {
      if (stopped || document.visibilityState === 'hidden') return;
      if(running){requested=true;return;}
      running = true;
      try {
        const data = await latest.current.load(controller.signal);
        if (!stopped) latest.current.apply(data);
      } catch (error) { if (!stopped && error.name !== 'AbortError') latest.current.onError?.(error); }
      finally { running = false;if(requested&&!stopped){requested=false;queueMicrotask(refresh);} }
    }
    const storage = event => { if (event.key === SERVICE_UPDATED) refresh(); };
    const unsubscribe=subscribeRealtime({types:['service.*']},refresh);
    window.addEventListener(SERVICE_UPDATED, refresh);
    window.addEventListener('storage', storage);
    return () => {
      stopped = true; controller.abort(); unsubscribe();
      window.removeEventListener(SERVICE_UPDATED, refresh);
      window.removeEventListener('storage', storage);
    };
  }, [enabled, identity]);
}
