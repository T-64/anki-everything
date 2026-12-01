// Tour steps: the page around the demo has "Show me" buttons; each opens a screen and points at one thing.
import { useStore } from "../client/store";
import { lang } from "../client/i18n";
import { clearCoach, coach, listenForTour } from "./coach";

type Note = { title: string; text: string };
const NOTES: Record<string, Record<"en" | "zh", Note>> = {
  review: {
    en: { title: "Check the draft", text: "Tap a word to keep or drop it, then Make card." },
    zh: { title: "检查草稿", text: "点词决定留不留，然后「做成卡片」。" },
  },
  photo: {
    en: { title: "Take a photo", text: "Pick a sample photo and watch it being read." },
    zh: { title: "拍一张", text: "选一张样例照片，看它被识别。" },
  },
  card: {
    en: { title: "The finished card", text: "As it looks in AnkiDroid. Tap to flip." },
    zh: { title: "做好的卡片", text: "AnkiDroid 里的样子，点一下翻面。" },
  },
  prompt: {
    en: { title: "Your own prompt", text: "You decide how things get explained." },
    zh: { title: "你自己的提示词", text: "怎么讲解由你决定。" },
  },
};

async function show(step: string, tag: string) {
  const note = NOTES[step]?.[lang];
  if (!note) return;
  clearCoach();
  const store = useStore.getState();
  store.closeSettings();
  store.close();
  const captures = store.captures ?? [];
  const settle = () => new Promise((resolve) => setTimeout(resolve, 450));

  if (step === "review") {
    const drafts = captures.filter((item) => item.status === "draft");
    const draft = drafts.find((item) => item.mode === "language") ?? drafts[0];
    if (draft) {
      await settle();
      useStore.getState().open(draft.id);
    }
    return coach(() => document.querySelector(".detail .vocab"), note.title, note.text, tag);
  }
  if (step === "photo") return coach(() => document.querySelector(".demo-samples"), note.title, note.text, tag);
  if (step === "card") {
    const done = captures.find((item) => item.status === "in_anki");
    if (done) {
      await settle();
      useStore.getState().open(done.id);
    }
    return coach(() => document.querySelector(".detail .card"), note.title, note.text, tag);
  }
  if (step === "prompt") {
    useStore.getState().openSettings();
    return coach(() => document.querySelector(".prompt-field"), note.title, note.text, tag);
  }
}

listenForTour(show);
