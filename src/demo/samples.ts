import type { Item, NoteCard } from "../shared/capture";

// Made-up sample photos and the answers a model would give for them (German → English).
// The demo has no model: these stand in for it. Photos: site-demo/public/samples/ (drawn by site-demo/photos/make.mjs).

type Piece = { translation: string; chunks: { de: string; zh: string }[]; grammar?: string; items: Item[] };

export interface LanguageSample {
  mode: "language";
  photo: string;
  question: string | null;
  answer: string | null;
  transcript: string[];
  /** Explanation per sentence (1-based id). Picking other sentences merges these. */
  pieces: Record<number, Piece>;
  focus: number[];
  /** Words a visitor might add with "Add word" */
  extra: Item[];
}

export interface NoteSample {
  mode: "general" | "manual";
  photo: string;
  question: string | null;
  card: NoteCard;
}

export type Sample = LanguageSample | NoteSample;

const word = (lemma: string, surface: string[], meaning: string, more: Partial<Item> = {}): Item => ({
  kind: "word",
  surface,
  lemma,
  plural: null,
  zh: meaning,
  parts: null,
  en: null,
  note: null,
  ...more,
});
const phrase = (lemma: string, surface: string[], meaning: string, more: Partial<Item> = {}): Item => ({ ...word(lemma, surface, meaning, more), kind: "phrase" });

export const samples: Record<string, Sample> = {
  medicine: {
    mode: "language",
    photo: "medicine",
    question: null,
    answer: null,
    transcript: [
      "Dolorex akut 400 mg",
      "Filmtabletten",
      "Wirkstoff: Ibuprofen",
      "Zur Anwendung bei Erwachsenen und Jugendlichen ab 40 kg.",
      "Packungsbeilage beachten!",
      "Arzneimittel für Kinder unzugänglich aufbewahren.",
    ],
    focus: [5, 6],
    pieces: {
      1: {
        translation: "Dolorex acute, 400 mg",
        chunks: [
          { de: "Dolorex akut", zh: "Dolorex acute (brand name)" },
          { de: "400 mg", zh: "400 milligrams" },
        ],
        items: [word("akut", ["akut"], "acute; for sudden pain", { en: "acute" })],
      },
      2: {
        translation: "Film-coated tablets",
        chunks: [{ de: "Filmtabletten", zh: "film-coated tablets" }],
        items: [
          word("die Filmtablette", ["Filmtabletten"], "film-coated tablet", {
            plural: "-n",
            parts: [
              { de: "Film", zh: "film, coating" },
              { de: "Tablette", zh: "tablet" },
            ],
          }),
        ],
      },
      3: {
        translation: "Active ingredient: ibuprofen",
        chunks: [
          { de: "Wirkstoff:", zh: "active ingredient:" },
          { de: "Ibuprofen", zh: "ibuprofen" },
        ],
        items: [
          word("der Wirkstoff", ["Wirkstoff"], "active ingredient", {
            plural: "-e",
            parts: [
              { de: "wirken", zh: "to work, take effect" },
              { de: "Stoff", zh: "substance" },
            ],
            en: "work + stuff",
          }),
        ],
      },
      4: {
        translation: "For use in adults and adolescents from 40 kg.",
        chunks: [
          { de: "Zur Anwendung", zh: "for use" },
          { de: "bei Erwachsenen und Jugendlichen", zh: "in adults and adolescents" },
          { de: "ab 40 kg", zh: "from 40 kg" },
        ],
        grammar: "zur = zu + der. „Zur Anwendung bei …“ is fixed label language: for use in …",
        items: [
          word("die Anwendung", ["Anwendung"], "use, application", {
            plural: "-en",
            parts: [
              { de: "an", zh: "on" },
              { de: "wenden", zh: "to turn" },
              { de: "-ung", zh: "noun suffix" },
            ],
            en: "wend (as in “wend your way”)",
          }),
          word("der/die Erwachsene", ["Erwachsenen"], "adult", {
            plural: "-n",
            parts: [
              { de: "er-", zh: "fully" },
              { de: "wachsen", zh: "to grow" },
            ],
            en: "wax (to grow, as the moon waxes)",
          }),
        ],
      },
      5: {
        translation: "Read the package leaflet!",
        chunks: [
          { de: "Packungsbeilage", zh: "package leaflet" },
          { de: "beachten!", zh: "pay attention to!" },
        ],
        grammar: "Labels use the bare infinitive as a polite command: beachten, aufbewahren. No „Sie“ needed.",
        items: [
          word("die Packungsbeilage", ["Packungsbeilage"], "package leaflet", {
            plural: "-n",
            parts: [
              { de: "Packung", zh: "package" },
              { de: "bei", zh: "along with" },
              { de: "legen", zh: "to lay" },
            ],
            en: "pack + lay",
            note: "Literally “what's laid in the pack”.",
          }),
          word("beachten", ["beachten"], "to observe, pay attention to", {
            parts: [
              { de: "be-", zh: "makes it transitive" },
              { de: "achten", zh: "to heed" },
            ],
          }),
        ],
      },
      6: {
        translation: "Keep medicines out of the reach of children.",
        chunks: [
          { de: "Arzneimittel", zh: "medicines" },
          { de: "für Kinder unzugänglich", zh: "inaccessible to children" },
          { de: "aufbewahren", zh: "store" },
        ],
        items: [
          word("das Arzneimittel", ["Arzneimittel"], "medicine, drug", {
            plural: "-",
            parts: [
              { de: "Arznei", zh: "medicine" },
              { de: "Mittel", zh: "means, agent" },
            ],
            note: "Formal. In speech: das Medikament.",
          }),
          word("unzugänglich", ["unzugänglich"], "inaccessible", {
            parts: [
              { de: "un-", zh: "not" },
              { de: "zu", zh: "to" },
              { de: "Gang", zh: "way, going" },
              { de: "-lich", zh: "adjective suffix" },
            ],
            en: "un- + go",
          }),
          word("aufbewahren", ["aufbewahren"], "to keep, store", {
            parts: [
              { de: "auf", zh: "up" },
              { de: "bewahren", zh: "to preserve" },
            ],
            en: "ward (to guard)",
          }),
        ],
      },
    },
    extra: [word("die Tablette", ["Tablette"], "tablet, pill", { plural: "-n", en: "tablet" })],
  },

  train: {
    mode: "language",
    photo: "train",
    question: "What should I do now?",
    answer: "This train is cancelled today because of repairs on the line. Take the replacement buses instead; outside the station look for signs saying SEV.",
    transcript: [
      "Gleis 4",
      "RE 5 → Stuttgart Hbf",
      "Heute fällt dieser Zug aus.",
      "Grund: Reparatur an der Strecke.",
      "Bitte nutzen Sie den Ersatzverkehr mit Bussen.",
      "Wir bitten um Entschuldigung.",
    ],
    focus: [3, 5],
    pieces: {
      1: { translation: "Platform 4", chunks: [{ de: "Gleis 4", zh: "platform 4" }], items: [word("das Gleis", ["Gleis"], "track, platform", { plural: "-e" })] },
      2: {
        translation: "Regional Express 5 to Stuttgart main station",
        chunks: [
          { de: "RE 5", zh: "Regional-Express 5" },
          { de: "Stuttgart Hbf", zh: "Stuttgart main station" },
        ],
        items: [
          word("der Hauptbahnhof", ["Hbf"], "main station", {
            plural: "-höfe",
            parts: [
              { de: "Haupt", zh: "main, head" },
              { de: "Bahn", zh: "railway" },
              { de: "Hof", zh: "yard" },
            ],
          }),
        ],
      },
      3: {
        translation: "This train is cancelled today.",
        chunks: [
          { de: "Heute", zh: "today" },
          { de: "fällt dieser Zug aus", zh: "this train is cancelled" },
        ],
        grammar: "ausfallen is separable: the prefix „aus“ jumps to the end of the sentence (fällt … aus).",
        items: [
          word("ausfallen", ["fällt", "aus"], "to be cancelled", {
            parts: [
              { de: "aus", zh: "out" },
              { de: "fallen", zh: "to fall" },
            ],
            en: "fall out",
            note: "Also for lessons, meetings, power: Der Strom fällt aus.",
          }),
          word("der Zug", ["Zug"], "train", { plural: "Züge", parts: [{ de: "ziehen", zh: "to pull" }], en: "tug" }),
        ],
      },
      4: {
        translation: "Reason: repairs on the line.",
        chunks: [
          { de: "Grund:", zh: "reason:" },
          { de: "Reparatur an der Strecke", zh: "repairs on the line" },
        ],
        items: [word("die Strecke", ["Strecke"], "route, line, stretch", { plural: "-n", en: "stretch" })],
      },
      5: {
        translation: "Please use the replacement bus service.",
        chunks: [
          { de: "Bitte nutzen Sie", zh: "please use" },
          { de: "den Ersatzverkehr", zh: "the replacement service" },
          { de: "mit Bussen", zh: "with buses" },
        ],
        items: [
          word("der Ersatzverkehr", ["Ersatzverkehr"], "replacement service", {
            parts: [
              { de: "Ersatz", zh: "replacement" },
              { de: "Verkehr", zh: "traffic, service" },
            ],
            note: "Signs often say SEV = Schienenersatzverkehr.",
          }),
          word("nutzen", ["nutzen"], "to use", { note: "Same meaning as benutzen; signs prefer the short form." }),
        ],
      },
      6: {
        translation: "We apologise.",
        chunks: [{ de: "Wir bitten um Entschuldigung", zh: "we ask for forgiveness" }],
        items: [phrase("um Entschuldigung bitten", ["bitten", "um", "Entschuldigung"], "to apologise (formal)")],
      },
    },
    extra: [
      word("die Verspätung", ["Verspätung"], "delay", {
        plural: "-en",
        parts: [
          { de: "ver-", zh: "prefix" },
          { de: "spät", zh: "late" },
          { de: "-ung", zh: "noun suffix" },
        ],
      }),
    ],
  },

  bakery: {
    mode: "language",
    photo: "bakery",
    question: null,
    answer: null,
    transcript: ["Liebe Kundschaft,", "wegen Krankheit bleibt unser Geschäft heute geschlossen.", "Ab Donnerstag sind wir wieder für Sie da!", "Ihr Team der Bäckerei Hofmann"],
    focus: [2, 3],
    pieces: {
      1: {
        translation: "Dear customers,",
        chunks: [{ de: "Liebe Kundschaft", zh: "dear customers" }],
        items: [
          word("die Kundschaft", ["Kundschaft"], "customers (collective)", {
            parts: [
              { de: "Kunde", zh: "customer" },
              { de: "-schaft", zh: "-ship" },
            ],
          }),
        ],
      },
      2: {
        translation: "Our shop is closed today due to illness.",
        chunks: [
          { de: "wegen Krankheit", zh: "due to illness" },
          { de: "bleibt unser Geschäft", zh: "our shop stays" },
          { de: "heute geschlossen", zh: "closed today" },
        ],
        grammar: "„wegen“ takes the genitive in writing; with a bare noun like Krankheit you don't see it.",
        items: [
          word("die Krankheit", ["Krankheit"], "illness", {
            plural: "-en",
            parts: [
              { de: "krank", zh: "sick" },
              { de: "-heit", zh: "-ness" },
            ],
          }),
          word("das Geschäft", ["Geschäft"], "shop; business", { plural: "-e" }),
          word("geschlossen", ["geschlossen"], "closed", { parts: [{ de: "schließen", zh: "to close" }], en: "shut (distant)" }),
        ],
      },
      3: {
        translation: "From Thursday we're here for you again!",
        chunks: [
          { de: "Ab Donnerstag", zh: "from Thursday" },
          { de: "sind wir wieder für Sie da", zh: "we're here for you again" },
        ],
        items: [
          phrase("für jemanden da sein", ["für", "Sie", "da"], "to be there for someone"),
          word("der Donnerstag", ["Donnerstag"], "Thursday", { en: "Thursday (Thor's / Donner's day)" }),
        ],
      },
      4: {
        translation: "Your team at Hofmann's bakery",
        chunks: [
          { de: "Ihr Team", zh: "your team" },
          { de: "der Bäckerei Hofmann", zh: "of Hofmann bakery" },
        ],
        grammar: "„der Bäckerei“ is genitive: the team of the bakery.",
        items: [
          word("die Bäckerei", ["Bäckerei"], "bakery", {
            plural: "-en",
            parts: [
              { de: "backen", zh: "to bake" },
              { de: "-erei", zh: "place of a trade" },
            ],
            en: "bakery",
          }),
        ],
      },
    },
    extra: [word("die Bäckerei", ["Bäckerei"], "bakery", { plural: "-en", en: "bakery" })],
  },

  bins: {
    mode: "language",
    photo: "bins",
    question: null,
    answer: null,
    transcript: [
      "Hausordnung · Müll",
      "Biotonne: nur Küchen- und Gartenabfälle.",
      "Bitte keine Plastiktüten in die Biotonne werfen!",
      "Glas bitte zum Container an der Ecke bringen.",
      "Die Hausverwaltung",
    ],
    focus: [3, 4],
    pieces: {
      1: {
        translation: "House rules · rubbish",
        chunks: [
          { de: "Hausordnung", zh: "house rules" },
          { de: "Müll", zh: "rubbish" },
        ],
        items: [
          word("die Hausordnung", ["Hausordnung"], "house rules", {
            parts: [
              { de: "Haus", zh: "house" },
              { de: "Ordnung", zh: "order" },
            ],
          }),
        ],
      },
      2: {
        translation: "Organic bin: kitchen and garden waste only.",
        chunks: [
          { de: "Biotonne:", zh: "organic bin:" },
          { de: "nur Küchen- und Gartenabfälle", zh: "only kitchen and garden waste" },
        ],
        grammar: "Küchen- und Gartenabfälle: the hyphen saves repeating -abfälle.",
        items: [
          word("der Abfall", ["abfälle"], "waste", {
            plural: "Abfälle",
            parts: [
              { de: "ab", zh: "off" },
              { de: "fallen", zh: "to fall" },
            ],
          }),
        ],
      },
      3: {
        translation: "Please don't throw plastic bags in the organic bin!",
        chunks: [
          { de: "Bitte keine Plastiktüten", zh: "please no plastic bags" },
          { de: "in die Biotonne", zh: "into the organic bin" },
          { de: "werfen!", zh: "throw!" },
        ],
        grammar: "„in die Biotonne“: accusative after „in“ because something moves into it.",
        items: [
          word("die Biotonne", ["Biotonne"], "organic waste bin", {
            plural: "-n",
            parts: [
              { de: "Bio", zh: "organic" },
              { de: "Tonne", zh: "bin, barrel" },
            ],
            en: "ton / tun (barrel)",
          }),
          word("die Plastiktüte", ["Plastiktüten"], "plastic bag", {
            plural: "-n",
            parts: [
              { de: "Plastik", zh: "plastic" },
              { de: "Tüte", zh: "bag" },
            ],
          }),
          word("werfen", ["werfen"], "to throw", { en: "warp" }),
        ],
      },
      4: {
        translation: "Please take glass to the container on the corner.",
        chunks: [
          { de: "Glas", zh: "glass" },
          { de: "bitte zum Container", zh: "please to the container" },
          { de: "an der Ecke bringen", zh: "on the corner, bring" },
        ],
        items: [word("die Ecke", ["Ecke"], "corner", { plural: "-n", en: "edge" })],
      },
      5: {
        translation: "The property management",
        chunks: [{ de: "Die Hausverwaltung", zh: "the property management" }],
        items: [
          word("die Hausverwaltung", ["Hausverwaltung"], "property management", {
            parts: [
              { de: "Haus", zh: "house" },
              { de: "verwalten", zh: "to manage" },
              { de: "-ung", zh: "noun suffix" },
            ],
            en: "wield (walten)",
          }),
        ],
      },
    },
    extra: [word("der Müll", ["Müll"], "rubbish, garbage", { en: "mull (dust, dialect)" })],
  },

  coffee: {
    mode: "language",
    photo: "coffee",
    question: null,
    answer: null,
    transcript: [],
    focus: [],
    pieces: {},
    extra: [],
  },

  letter: {
    mode: "language",
    photo: "letter",
    question: "When exactly is there no water?",
    answer: "On Monday, 7 December, from 8:00 to 12:00. Fill a few bottles the night before.",
    transcript: [
      "Mieterinformation",
      "Sehr geehrte Mieterinnen und Mieter,",
      "am Montag, 7. Dezember, wird von 8 bis 12 Uhr das Wasser abgestellt.",
      "Grund sind Arbeiten an der Hauptleitung.",
      "Wir bitten um Ihr Verständnis.",
      "Mit freundlichen Grüßen",
      "Ihre Hausverwaltung",
    ],
    focus: [3, 5],
    pieces: {
      1: {
        translation: "Information for tenants",
        chunks: [{ de: "Mieterinformation", zh: "tenant information" }],
        items: [
          word("die Mieterinformation", ["Mieterinformation"], "notice to tenants", {
            plural: "-en",
            parts: [
              { de: "Mieter", zh: "tenant" },
              { de: "Information", zh: "information" },
            ],
          }),
        ],
      },
      2: {
        translation: "Dear tenants,",
        chunks: [
          { de: "Sehr geehrte", zh: "dear (formal)" },
          { de: "Mieterinnen und Mieter", zh: "tenants (f. and m.)" },
        ],
        items: [
          word("der Mieter", ["Mieter"], "tenant", {
            plural: "-",
            parts: [
              { de: "mieten", zh: "to rent" },
              { de: "-er", zh: "person" },
            ],
          }),
        ],
      },
      3: {
        translation: "On Monday, 7 December, the water will be turned off from 8 to 12.",
        chunks: [
          { de: "am Montag, 7. Dezember", zh: "on Monday, 7 December" },
          { de: "wird von 8 bis 12 Uhr", zh: "from 8 to 12 o'clock" },
          { de: "das Wasser abgestellt", zh: "the water is turned off" },
        ],
        grammar: "Passive: werden + past participle (wird … abgestellt). Who turns it off doesn't matter.",
        items: [phrase("das Wasser abstellen", ["Wasser", "abgestellt"], "to turn off the water", { note: "abstellen also means to park or put down: das Fahrrad abstellen." })],
      },
      4: {
        translation: "The reason is work on the main pipe.",
        chunks: [
          { de: "Grund sind", zh: "the reason is" },
          { de: "Arbeiten an der Hauptleitung", zh: "work on the main pipe" },
        ],
        items: [
          word("die Hauptleitung", ["Hauptleitung"], "main supply line", {
            plural: "-en",
            parts: [
              { de: "Haupt", zh: "main" },
              { de: "Leitung", zh: "line, pipe" },
            ],
            en: "lead (leiten)",
          }),
        ],
      },
      5: {
        translation: "We ask for your understanding.",
        chunks: [
          { de: "Wir bitten", zh: "we ask" },
          { de: "um Ihr Verständnis", zh: "for your understanding" },
        ],
        items: [
          phrase("um etwas bitten", ["bitten", "um"], "to ask for something"),
          word("das Verständnis", ["Verständnis"], "understanding", {
            parts: [
              { de: "ver-", zh: "prefix" },
              { de: "stehen", zh: "to stand" },
              { de: "-nis", zh: "noun suffix" },
            ],
            en: "under-stand",
          }),
        ],
      },
      6: {
        translation: "Kind regards",
        chunks: [{ de: "Mit freundlichen Grüßen", zh: "with friendly greetings" }],
        items: [phrase("Mit freundlichen Grüßen", ["Mit", "freundlichen", "Grüßen"], "Kind regards (letter closing)")],
      },
      7: {
        translation: "Your property management",
        chunks: [{ de: "Ihre Hausverwaltung", zh: "your property management" }],
        items: [
          word("die Hausverwaltung", ["Hausverwaltung"], "property management", {
            parts: [
              { de: "Haus", zh: "house" },
              { de: "verwalten", zh: "to manage" },
              { de: "-ung", zh: "noun suffix" },
            ],
          }),
        ],
      },
    },
    extra: [word("der Montag", ["Montag"], "Monday", { en: "Monday" })],
  },

  ginkgo: {
    mode: "general",
    photo: "ginkgo",
    question: "Why is this tree special?",
    card: {
      front: "Ginkgo biloba, the fan-leaf tree",
      highlights: ["Ginkgo biloba"],
      back: "- **Living fossil**: the last species of a plant group about 200 million years old.\n- Fan-shaped leaves with a notch: *biloba* = two-lobed. German: *Fächerblattbaum*.\n- Trees are male or female. Female trees drop seeds that smell like rancid butter, so cities plant males.\n- Turns bright yellow in autumn, all leaves within a few days.",
      answer: "It has barely changed since the dinosaurs and has no close living relatives.",
      unreadable: null,
    },
  },

  slide: {
    mode: "general",
    photo: "slide",
    question: null,
    card: {
      front: "Gradient descent: what does the learning rate η control?",
      highlights: ["learning rate η"],
      back: "The **step size** of each update: θ ← θ − η ∇L(θ).\n\n- Too small: many tiny steps, training is slow.\n- Too large: steps overshoot the minimum; the loss bounces or diverges.\n- In practice: start near 1e-3 with Adam and decay it over training.",
      answer: null,
      unreadable: null,
    },
  },

  attention: {
    mode: "general",
    photo: "attention",
    question: "Why divide by √d?",
    card: {
      front: "Attention: why scale QKᵀ by 1/√d?",
      highlights: ["1/√d"],
      back: "Dot products of random d-dimensional vectors have variance ≈ d.\n\n- Without scaling, large d gives large logits, softmax saturates and its gradients vanish.\n- Dividing by √d keeps the variance near 1, so attention stays soft and trainable.",
      answer: "To keep the softmax inputs at unit scale, so gradients don't vanish for large d.",
      unreadable: null,
    },
  },

  menu: {
    mode: "manual",
    photo: "menu",
    question: null,
    card: {
      front: "Apfelschorle",
      highlights: ["Apfelschorle"],
      back: "Apple juice mixed with sparkling water. The default drink in German cafés.\n\n*Schorle* = spritzer; also *Weinschorle*.",
      answer: null,
      unreadable: null,
    },
  },
};

/** Photos offered in the "try a sample" picker (not on the wall at start) */
export const tryable = ["letter", "attention"] as const;
