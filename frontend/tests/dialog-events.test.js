import test from 'node:test';
import assert from 'node:assert/strict';
import { forwardDialogCancel } from '../src/components/motion/dialog-events.js';

function cancelEvent(target, dialog) {
  return {
    target, currentTarget: dialog, defaultPrevented: false, propagationStopped: false,
    preventDefault() { this.defaultPrevented = true; },
    stopPropagation() { this.propagationStopped = true; },
  };
}

test('canceling a CCCD file picker keeps the contract editor and entered fields intact', () => {
  const dialog = {}, picker = { type: 'file' };
  const editor = { open: true, step: 2, landlordName: 'Chủ trọ mẫu', tenantName: 'Người thuê mẫu', pickedImages: ['previous-image.png'] };
  const before = structuredClone(editor);
  const event = cancelEvent(picker, dialog);
  forwardDialogCancel(event, () => { editor.open = false; editor.step = 0; });
  assert.deepEqual(editor, before);
  assert.equal(event.defaultPrevented, false);
  assert.equal(event.propagationStopped, false);
});

test('Escape on the dialog still invokes its own close policy and can prevent native dismissal', () => {
  const dialog = {}, event = cancelEvent(dialog, dialog);
  let closed = 0;
  forwardDialogCancel(event, ownEvent => { ownEvent.preventDefault(); closed++; });
  assert.equal(closed, 1);
  assert.equal(event.defaultPrevented, true);
  assert.equal(event.propagationStopped, true);
});

test('cancel from a nested dialog cannot close its parent contract editor', () => {
  const parent = {}, child = {};
  let parentClosed = false;
  forwardDialogCancel(cancelEvent(child, parent), () => { parentClosed = true; });
  assert.equal(parentClosed, false);
});

test('a busy dialog can keep its close policy without treating picker cancellation as Escape', () => {
  const dialog = {};
  let calls = 0;
  const busyPolicy = event => { calls++; event.preventDefault(); };
  forwardDialogCancel(cancelEvent({ type: 'file' }, dialog), busyPolicy);
  assert.equal(calls, 0);
  const event = cancelEvent(dialog, dialog);
  forwardDialogCancel(event, busyPolicy);
  assert.equal(calls, 1);
  assert.equal(event.defaultPrevented, true);
});
