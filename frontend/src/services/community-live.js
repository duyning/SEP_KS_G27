import { startRealtime } from './realtime.js';

// Fetch streaming permits JWT headers; never put credentials into an EventSource URL.
export async function readCommunityStream(stream, onEvent, signal, onActivity = () => {}) {
  const reader = stream.getReader();
  const decoder = new TextDecoder();
  let buffer = '';
  try {
    while (!signal.aborted) {
      const { value, done } = await reader.read();
      if (done) break;
      onActivity();
      buffer += decoder.decode(value, { stream: true });
      buffer = buffer.replace(/\r\n/g, '\n');
      let end;
      while ((end = buffer.indexOf('\n\n')) >= 0) {
        const frame = buffer.slice(0, end); buffer = buffer.slice(end + 2);
        const data = frame.split('\n').filter(line => line.startsWith('data:')).map(line => line.slice(5).trimStart()).join('\n');
        if (data) { try { const event = JSON.parse(data); if (event.type !== 'heartbeat') onEvent(event); } catch { /* Ignore malformed frames. */ } }
      }
      if (buffer.length > 65536) throw new Error('Invalid event stream');
    }
  } finally { await reader.cancel().catch(() => {}); reader.releaseLock(); }
}

export function startCommunityRealtime(identity) { return startRealtime(identity); }
