/**
 * Review notes and stickers for the OBLIVION shell: pinned to a page of the framed app, in that page's own coordinates
 * (so they scroll with it). Saved in this browser for now (localStorage); a shared backend replaces `load` / `save`.
 */
export type NoteKind = "feedback" | "sakura" | "like" | "dislike";
export type ReviewNote = { id: string; kind: NoteKind; path: string; x: number; y: number; text: string; at: number };

const KEY = "oblivion-review-notes:v1";

export function loadNotes(): ReviewNote[] {
  try {
    const raw = localStorage.getItem(KEY);
    const all = raw ? (JSON.parse(raw) as ReviewNote[]) : [];
    return Array.isArray(all) ? all : [];
  } catch {
    return [];
  }
}

export function saveNotes(notes: ReviewNote[]) {
  try {
    localStorage.setItem(KEY, JSON.stringify(notes));
  } catch {}
}

export const newId = () => `n${Date.now().toString(36)}${Math.random().toString(36).slice(2, 6)}`;
