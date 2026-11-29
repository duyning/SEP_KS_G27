// All replies share the root's single visual level; keep replyToId for mentions.
export function commentTree(replies) {
  return replies.map(reply => ({ ...reply, children: [] }));
}

export async function loadReplyThread(api, postId, rootId, signal) {
  const first = await api.replies(postId, rootId, 0, signal);
  const content = [...first.content];
  let latest = first;
  for (let page = 1; page < first.totalPages; page++) {
    if (signal.aborted) throw new DOMException('Aborted', 'AbortError');
    latest = await api.replies(postId, rootId, page, signal);
    content.push(...latest.content);
  }
  return { ...first, content, commentCount: latest.commentCount };
}
