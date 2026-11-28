import type { CommunityFormValues } from './community';
import type { SavedCommunityDraft } from './community-draft';

export type { SavedCommunityDraft };

const keyFor = (userId: number) => `nesthub:community-draft:${userId}`;

export async function saveCommunityDraft(
  userId: number,
  values: CommunityFormValues
): Promise<void> {
  const payload: SavedCommunityDraft = {
    version: 1,
    savedAt: new Date().toISOString(),
    values: {
      type: values.type,
      title: values.title,
      content: values.content,
      contentFormat: values.contentFormat,
      priceText: values.priceText,
      location: values.location,
      authorName: values.authorName,
      authorPhone: values.authorPhone,
      facebookUrl: values.facebookUrl,
      zaloInput: values.zaloInput,
    },
  };
  try {
    sessionStorage.setItem(keyFor(userId), JSON.stringify(payload));
  } catch {
    // Ignore quota errors
  }
}

export async function loadCommunityDraft(
  userId: number
): Promise<SavedCommunityDraft | null> {
  try {
    const raw = sessionStorage.getItem(keyFor(userId));
    if (!raw) return null;
    const parsed = JSON.parse(raw) as Partial<SavedCommunityDraft>;
    if (parsed?.version !== 1 || !parsed.values) return null;
    return parsed as SavedCommunityDraft;
  } catch {
    return null;
  }
}

export async function clearCommunityDraft(userId: number): Promise<void> {
  try {
    sessionStorage.removeItem(keyFor(userId));
  } catch {
    // Ignore
  }
}
