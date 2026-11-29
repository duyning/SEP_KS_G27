import test from 'node:test';
import assert from 'node:assert/strict';
import { commentTree, loadReplyThread } from '../src/services/comment-tree.js';

test('replies to A or B stay at one visual level under root A and retain reply targets', () => {
  const tree = commentTree([{ id: 2, replyToId: 1 }, { id: 3, replyToId: 2 }, { id: 4, replyToId: 1 }]);
  assert.deepEqual(tree.map(n => n.id), [2, 3, 4]);
  assert.equal(tree[1].replyToId, 2);
  assert.ok(tree.every(n => n.children.length === 0));
});
test('missing targets and cycles do not hide replies or recurse forever', () => {
  const tree = commentTree([{ id: 2, replyToId: 999 }, { id: 3, replyToId: 4 }, { id: 4, replyToId: 3 }]);
  assert.deepEqual(tree.map(n => n.id), [2, 3, 4]);
});
test('load all reply pages in order while retaining the original reply target', async () => {
  const api = { replies: async (_post, _root, page) => ({ content: page ? [{ id: 3, replyToId: 2 }] : [{ id: 2, replyToId: 1 }], totalPages: 2, commentCount: 3 }) };
  const result = await loadReplyThread(api, 10, 1, new AbortController().signal);
  assert.deepEqual(commentTree(result.content).map(n=>n.id), [2,3]);
  assert.equal(commentTree(result.content)[1].replyToId, 2);
});
