import type { Copy } from "./zh";

// English UI. Same keys as zh.ts; keep it as short as the Chinese.

export const en: Copy = {
  appName: "Anki Everything",
  wordmark: { top: "Anki", main: "Everything" },

  common: {
    loading: "Loading",
    back: "Back",
    cancel: "Cancel",
    close: "Close",
    networkError: "Offline",
  },

  login: {
    server: "Server address",
    serverPlaceholder: "xxx.workers.dev",
    label: "Access key",
    submit: "Enter",
    wrong: "Wrong key",
  },

  home: {
    filterLabel: "Filter",
    filters: { todo: "To review", all: "All", done: "In Anki" },
    camera: "Camera",
    gallery: "Photos",
    empty: {
      todo: "All caught up",
      all: "See something you don't understand? Take a photo",
      done: "No cards yet",
    },
    pendingUpload: (count: number) => `${count} waiting to upload`,
    confirmAllGo: "Make all into cards",
    confirmAllAsk: (count: number) => `Make all ${count} into cards?`,
    photo: "Photo",
    settings: "Settings",
  },

  modes: { language: "Language", general: "General", manual: "No AI" },

  status: {
    uploading: "Waiting",
    analyzing: "Reading",
    draft: "To review",
    confirmed: "Writing",
    in_anki: "In Anki",
    failed: "Failed",
  },

  ask: {
    title: "What's unclear?",
    placeholder: "Optional",
    submit: "Read it",
    manualSubmit: "Make card",
  },

  detail: {
    crop: "Crop",
    analyzing: "Reading, takes a minute or two",
    noLanguage: "No text in the language you're learning",
    nothing: "Nothing here to remember",
    noAi: "No AI model on this server",
    timeout: "Timed out",
    retry: "Try again",
    discard: "Discard",
    discardConfirm: "Discard this one?",
    question: "Your question: ",
    chunks: "Chunks",
    grammar: "Grammar",
    words: "Words",
    word: "word",
    phrase: "phrase",
    en: "EN",
    sentences: (selected: number, total: number) => `Sentences ${selected}/${total}`,
    addWord: "Add word",
    confirm: "Make card",
    confirmed: "Card made",
    noneSelected: "Keep at least one word",
    working: "Working",
    unreadable: "Couldn't read: ",
    front: "Front",
    back: "Back",
    frontPlaceholder: "What to remember",
    backPlaceholder: "Explanation, Markdown works",
    mark: "Highlight",
  },

  settings: {
    title: "Settings",
    language: "Language",
    general: "General",
    sourceLang: "Learning",
    targetLang: "Explain in",
    level: "Level",
    deck: "Deck",
    save: "Save",
    saved: "Saved",
    logout: "Log out",
  },

  sentences: {
    title: "Sentences on the card",
    hint: (max: number) => `Up to ${max}`,
    apply: "Explain again",
    working: "Explaining, about a minute",
  },

  addWord: {
    title: "Add word",
    placeholder: "Packungsbeilage",
    submit: "Explain",
    working: "Explaining",
  },

  crop: {
    title: "Crop",
    hint: "Drag over the part for the card",
    reset: "Whole photo",
    done: "Done",
  },

  preview: {
    flip: "Tap to flip",
    front: "Front",
    back: "Back",
  },

  anki: {
    notInstalled: "AnkiDroid isn't installed",
    needPermission: "Needs access to AnkiDroid",
    grant: "Allow",
    notRunning: "AnkiDroid isn't running, cards can't be written",
    openAnki: "Open AnkiDroid",
    notRunningHint: "Allow AnkiDroid to auto-start in system settings so you don't have to open it each time",
    webOnly: "The web version can't write to Anki",
    writeFailed: (reason: string) => `Couldn't write: ${reason}`,
  },

  errors: {
    no_items: "Keep at least one word",
    too_many_items: "Too many words",
    wrong_state: "Changed elsewhere, go back to refresh",
    daily_limit: "Daily limit reached",
    invalid: "Something's missing",
    no_ai: "No AI model on this server",
    wrong_mode: "Not available for this one",
    unknown: "Server error",
  },
};
