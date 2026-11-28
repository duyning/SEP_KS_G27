import { File, Paths } from 'expo-file-system';
import type { CommunityFormValues } from './community';

export interface SavedCommunityDraft {
  version: 1;
  savedAt: string;
  values: Omit<CommunityFormValues, 'retainedImages' | 'retainedVideos'>;
}

function draftFile(userId: number): File {
  return new File(Paths.document, `nesthub-community-draft-u${userId}.json`);
}

export async function saveCommunityDraft(
  userId: number,
  values: CommunityFormValues
): Promise<void> {
  const file = draftFile(userId);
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
  await file.write(JSON.stringify(payload));
}

export async function loadCommunityDraft(
  userId: number
): Promise<SavedCommunityDraft | null> {
  const file = draftFile(userId);
  if (!file.exists) return null;
  try {
    const raw = await file.text();
    const parsed = JSON.parse(raw) as Partial<SavedCommunityDraft>;
    if (parsed?.version !== 1 || !parsed.values || typeof parsed.values.title !== 'string') {
      return null;
    }
    return parsed as SavedCommunityDraft;
  } catch {
    return null;
  }
}

export async function clearCommunityDraft(userId: number): Promise<void> {
  const file = draftFile(userId);
  try {
    if (file.exists) await file.delete();
  } catch {
    // Ignore cleanup errors
  }
}
