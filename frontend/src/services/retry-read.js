// Only use for idempotent reads. Never retry a write automatically here.
export async function retryRead(load, signal) {
  if(signal?.aborted)throw new DOMException('Aborted','AbortError');
  // A failed read is retried only by a user action, foreground or a new source event.
  return load();
}
