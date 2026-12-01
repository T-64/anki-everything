import type { AnkiBridge } from "../client/anki";

// A pretend AnkiDroid: accepts every note, so confirmed cards move on to "In Anki" like on a phone.

let nextNote = Date.now();
const later = <T>(value: T, ms = 450) => new Promise<T>((resolve) => setTimeout(() => resolve(value), ms));

export const demoBridge: AnkiBridge = {
  status: async () => ({ ok: true }),
  requestPermission: async () => ({ ok: true }),
  openAnkiDroid: async () => {},
  ensureNoteType: async () => ({ modelId: 1, deckId: 1 }),
  findByAeid: async () => null,
  addImage: async (_dataUrl, name) => later(`${name}.jpg`, 200),
  addNote: async () => later((nextNote += 1)),
};
