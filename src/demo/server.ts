import { lang } from "../client/i18n";
import type { CaptureView, CardData, Item, Mode, NoteCard, Status } from "../shared/capture";
import { samples, type LanguageSample, type Sample } from "./samples";

// The demo's stand-in for the Worker: answers /api/* inside the browser, from made-up samples.
// State lives in sessionStorage, so switching language (a reload) keeps what the visitor did.

const STORAGE = "ae-demo-state-v1";
const ANALYZE_MS = 6500;

interface Entry {
  view: CaptureView;
  sample: string | null;
  /** data URLs of the visitor's own photo / the cropped card image */
  original: string | null;
  thumb: string | null;
  cardImage: string | null;
  readyAt: number;
}

interface State {
  entries: Entry[];
  settings: Record<string, string>;
}

const DAY = 24 * 3600 * 1000;
const iso = (ago: number) => new Date(Date.now() - ago).toISOString();

const demoMessage =
  lang === "en"
    ? "This demo isn't connected to a model, so it can only read the sample photos. Use “No AI” to make a card from your own photo."
    : "这个演示没有接模型，只能识别样例照片。自己的照片可以用“不用 AI”做卡。";

/** Merge the per-sentence explanations into one card, the way the model answers for a set of sentences. */
function languageCard(sample: LanguageSample, focus: number[], asked = true): CardData {
  const pieces = focus.map((id) => sample.pieces[id]).filter(Boolean);
  const items: Item[] = pieces.flatMap((piece) => piece.items).slice(0, 8);
  return {
    language_ok: true,
    transcript: sample.transcript.map((text, index) => ({ id: index + 1, text })),
    unreadable: null,
    focus_ids: [...focus].sort((a, b) => a - b),
    // "Dear tenants," + "On Monday…" → "Dear tenants, on Monday…"
    translation: pieces
      .map((piece) => piece.translation)
      .reduce((all, next) => (all === "" ? next : all.endsWith(",") ? `${all} ${next[0].toLowerCase()}${next.slice(1)}` : `${all} ${next}`), ""),
    chunks: pieces.flatMap((piece) => piece.chunks),
    grammar_note: pieces.find((piece) => piece.grammar)?.grammar ?? null,
    items: items.map((item) => ({ ...item, selected: true })),
    // the pre-written answer only makes sense if a question was asked
    answer: asked ? sample.answer : null,
  };
}

function base(id: string, mode: Mode, created: string, status: Status, question: string | null) {
  return { id, created_at: created, question, status, error: null, has_card_image: false, anki_note_id: null, anki_device: null, mode } as const;
}

/** Card a finished read produces for a sample */
function finished(entry: Entry): CaptureView {
  const sample = entry.sample ? samples[entry.sample] : null;
  const view = entry.view;
  if (!sample || sample.mode !== view.mode || sample.mode === "manual") return { ...view, status: "failed", error: demoMessage };
  if (sample.mode === "language") {
    if (sample.transcript.length === 0) return { ...view, status: "failed", error: "no_language" };
    return { ...view, mode: "language", status: "draft", error: null, card: languageCard(sample, sample.focus, Boolean(view.question)) };
  }
  return { ...view, mode: sample.mode, status: "draft", error: null, card: { ...sample.card, answer: view.question ? sample.card.answer : null } };
}

function seedEntry(name: string, ago: number, status: Status): Entry {
  const sample = samples[name];
  const id = `demo-${name}`;
  const entry: Entry = {
    view: { ...base(id, sample.mode, iso(ago), "analyzing", sample.question), card: null } as CaptureView,
    sample: name,
    original: null,
    thumb: null,
    cardImage: null,
    readyAt: 0,
  };
  const done = (sample.mode === "manual" ? { ...entry.view, status: "draft", card: sample.card } : finished(entry)) as CaptureView;
  entry.view = status === "in_anki" ? { ...done, status: "in_anki", anki_note_id: 1700000000000 + Math.round(ago), anki_device: "demo-phone" } : done;
  return entry;
}

function seed(): State {
  return {
    entries: [
      seedEntry("train", 2 * 3600 * 1000, "draft"),
      seedEntry("bins", 0.9 * DAY, "draft"),
      seedEntry("coffee", 1.1 * DAY, "failed"),
      seedEntry("slide", 2 * DAY, "draft"),
      seedEntry("medicine", 5 * DAY, "in_anki"),
      seedEntry("ginkgo", 9 * DAY, "in_anki"),
      seedEntry("bakery", 12 * DAY, "in_anki"),
      seedEntry("menu", 15 * DAY, "in_anki"),
    ],
    settings: { language_prompt: "", general_prompt: "", source_lang: "de", target_lang: "en", level: "A2", deck: "Anki Everything" },
  };
}

function load(): State {
  try {
    const saved = sessionStorage.getItem(STORAGE);
    if (saved) return JSON.parse(saved) as State;
  } catch {
    // private mode or broken JSON: start fresh
  }
  return seed();
}

const state = load();
const save = () => {
  try {
    sessionStorage.setItem(STORAGE, JSON.stringify(state));
  } catch {
    // too big (photos) or storage blocked: keep it in memory only
  }
};

/** The next photo the sample picker hands to the app (src/demo/SamplePicker.tsx) */
let nextSample: string | null = null;
export const queueSample = (name: string) => void (nextSample = name);

const examples =
  lang === "en"
    ? {
        language:
          "You're a patient language teacher. The student photographs foreign text from daily life (labels, menus, notices, letters, screenshots) and asks you to explain it.\n\n- Pick the most useful everyday sentences and words, not rare ones.\n- Keep it short and casual, like a whisper from the next seat.\n- Break compounds and derived words apart to help memory.\n- Always mention English cognates when there are any.",
        general:
          "Turn what's in the photo into one flashcard. It may be a plant, a painting, a dish, a slide, a manual, anything I want to remember.\n\n- Front: the one thing to remember, a name or one sentence.\n- Back: how to recognise it, one or two interesting facts; short lines and lists.\n- If you're not sure, say so. Don't make things up.",
      }
    : {
        language:
          "你是一位耐心的语言老师。学生在日常生活里遇到看不懂的外语（标签、菜单、通知、信件、截图），拍下来请你讲解。\n\n- 挑日常最有用的句子和词，不要挑生僻的。\n- 讲解简短、口语化，像在旁边小声提醒。\n- 复合词和派生词拆开讲，帮助记忆。\n- 有英语同源词时一定提到。",
        general:
          "你帮我把照片里的东西做成一张记忆卡。照片可能是植物、画、菜、课件、说明书或任何我想记住的东西。\n\n- 正面：我要记住的那一样东西，一个名字或一句话。\n- 背面：认出它的要点、一两个有意思的事实；用短句和列表，不超过 120 字。\n- 不确定就直说，不要编。",
      };

const json = (body: unknown, status = 200) => new Response(JSON.stringify(body), { status, headers: { "Content-Type": "application/json" } });
const empty = () => new Response(null, { status: 204 });
const error = (code: string, status: number) => json({ error: code }, status);
const wait = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms));

/** Analyses finish on read, like the queue consumer finishing in the background */
function settle() {
  let changed = false;
  for (const entry of state.entries) {
    if (entry.view.status === "analyzing" && Date.now() >= entry.readyAt) {
      entry.view = finished(entry);
      changed = true;
    }
  }
  if (changed) save();
}

const find = (id: string) => state.entries.find((entry) => entry.view.id === id);
const sampleUrl = (name: string) => new URL(`samples/${name}.jpg`, location.href).toString();

function allItems(sample: Sample | null): Item[] {
  if (!sample || sample.mode !== "language") return [];
  return [...Object.values(sample.pieces).flatMap((piece) => piece.items), ...sample.extra];
}

async function handle(method: string, path: string, query: URLSearchParams, body: unknown, realFetch: typeof fetch): Promise<Response> {
  settle();
  if (path === "/login") return empty();
  if (path === "/config") return json({ deckName: state.settings.deck, timeZone: "Europe/Berlin", ai: true });
  if (path === "/settings") {
    if (method === "PUT") {
      Object.assign(state.settings, body as object);
      save();
      await wait(400);
    }
    return json({ settings: state.settings, examples });
  }
  if (path === "/captures" && method === "GET") {
    return json(state.entries.filter((entry) => entry.view.status !== "discarded").map((entry) => entry.view));
  }
  if (path === "/captures" && method === "POST") {
    const input = body as { id: string; mode: Mode; question: string | null; image: string; thumb?: string };
    if (find(input.id)) return json(find(input.id)!.view);
    const sample = nextSample;
    nextSample = null;
    await wait(500);
    const manual = input.mode === "manual";
    const entry: Entry = {
      view: {
        ...base(input.id, input.mode, new Date().toISOString(), manual ? "draft" : "analyzing", manual ? null : input.question),
        card: manual ? { front: "", highlights: [], back: "", answer: null, unreadable: null } : null,
      } as CaptureView,
      // a sample photo keeps pointing at its file instead of storing a copy
      sample,
      original: sample ? null : input.image,
      thumb: sample ? null : (input.thumb ?? null),
      cardImage: null,
      readyAt: Date.now() + ANALYZE_MS,
    };
    if (manual && sample && samples[sample]?.mode === "manual") entry.view = { ...entry.view, card: (samples[sample] as { card: NoteCard }).card } as CaptureView;
    state.entries.unshift(entry);
    save();
    return json(entry.view, manual ? 201 : 202);
  }

  const match = path.match(/^\/captures\/([^/]+)(?:\/([a-z-]+))?$/);
  if (!match) return error("not found", 404);
  const entry = find(match[1]);
  if (!entry) return error("not found", 404);
  const action = match[2] ?? "";
  const view = entry.view;
  const sample = entry.sample ? samples[entry.sample] : null;

  if (action === "" && method === "GET") return json(view);

  if (action === "image") {
    const kind = query.get("kind");
    const dataUrl = kind === "card" ? (entry.cardImage ?? entry.original) : kind === "thumb" ? (entry.thumb ?? entry.original) : entry.original;
    const url = dataUrl ?? (entry.sample ? sampleUrl(entry.sample) : null);
    if (!url) return error("not found", 404);
    return realFetch(url);
  }

  if (action === "refocus" || action === "items") {
    if (view.mode !== "language") return error("wrong_mode", 409);
    if (view.status !== "draft") return json({ error: "wrong_state", status: view.status }, 409);
    const input = body as { card: CardData; focus_ids?: number[]; text?: string };
    await wait(action === "refocus" ? 1800 : 1200);
    let card: CardData;
    if (action === "refocus") {
      const fresh = sample?.mode === "language" ? languageCard(sample, input.focus_ids!, Boolean(view.question)) : input.card;
      card = { ...input.card, ...fresh, transcript: input.card.transcript };
    } else {
      const text = (input.text ?? "").trim();
      const lower = text.toLowerCase();
      const known = allItems(sample).find((item) => item.lemma.toLowerCase().includes(lower) || item.surface.some((part) => part.toLowerCase() === lower));
      const item: Item = known ?? {
        kind: "word",
        surface: [text],
        lemma: text,
        plural: null,
        zh: lang === "en" ? "(the model would explain this word here)" : "（这里会是模型的讲解）",
        parts: null,
        en: null,
        note: demoMessage,
      };
      if (input.card.items.length >= 12) return error("too_many_items", 400);
      card = { ...input.card, items: [...input.card.items, { ...item, selected: true }] };
    }
    entry.view = { ...view, card };
    save();
    return json(entry.view);
  }

  if (action === "confirm") {
    const input = body as { card: CardData | NoteCard; card_image?: string | null };
    if ("items" in input.card && !input.card.items.some((item) => item.selected)) return error("no_items", 400);
    if (view.status === "confirmed" || view.status === "in_anki") return json(view);
    if (view.status !== "draft") return json({ error: "wrong_state", status: view.status }, 409);
    await wait(500);
    if (input.card_image) entry.cardImage = input.card_image;
    entry.view = { ...view, status: "confirmed", card: input.card, has_card_image: Boolean(input.card_image) } as CaptureView;
    save();
    return json(entry.view);
  }

  if (action === "in-anki") {
    const input = body as { anki_note_id: number; device: string };
    entry.view = { ...view, status: "in_anki", anki_note_id: input.anki_note_id, anki_device: input.device };
    save();
    return json(entry.view);
  }

  if (action === "retry") {
    if (view.status !== "failed") return json({ error: "wrong_state", status: view.status }, 409);
    entry.view = { ...view, status: "analyzing", error: null };
    entry.readyAt = Date.now() + ANALYZE_MS;
    save();
    return json(entry.view, 202);
  }

  if (action === "discard") {
    entry.view = { ...view, status: "discarded" };
    save();
    return empty();
  }

  return error("not found", 404);
}

/** Route same-origin /api/* requests to the in-browser server; everything else goes out as usual. */
export function installServer() {
  const realFetch = window.fetch.bind(window);
  window.fetch = async (input: RequestInfo | URL, init?: RequestInit) => {
    const url = new URL(input instanceof Request ? input.url : String(input), location.href);
    if (url.origin !== location.origin || !url.pathname.startsWith("/api/")) return realFetch(input, init);
    const method = (init?.method ?? (input instanceof Request ? input.method : "GET")).toUpperCase();
    let body: unknown = null;
    if (typeof init?.body === "string") {
      try {
        body = JSON.parse(init.body);
      } catch {
        body = init.body;
      }
    }
    return handle(method, url.pathname.slice(4), url.searchParams, body, realFetch);
  };
}

/** Start over: used by the "Reset demo" link */
export function resetDemo() {
  try {
    sessionStorage.removeItem(STORAGE);
  } catch {
    // nothing stored
  }
}
