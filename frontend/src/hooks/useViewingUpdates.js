import useRealtime from './useRealtime.js';

/** Compatibility hook over the shared connection, filtered by the active screen. */
export function useViewingUpdates(userId,onChange,types=['booking.*']){
  useRealtime(onChange,{types,scopes:[`user:${userId}`],enabled:!!userId});
}
