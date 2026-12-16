/** A file input also emits a bubbling cancel event when its picker is dismissed. */
export function forwardDialogCancel(event, onCancel) {
  if (event.target !== event.currentTarget) return;
  // A child dialog must not dismiss an ancestor through React's event tree either.
  event.stopPropagation();
  onCancel?.(event);
}
