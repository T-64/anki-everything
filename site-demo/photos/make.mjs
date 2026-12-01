// Draws the made-up sample photos for the demo as SVG, then rasterizes them to JPEG with headless Chrome.
// Everything here is invented: no real products, shops, landlords or people.
//   node site-demo/photos/make.mjs
import { execFileSync } from "node:child_process";
import { mkdirSync, mkdtempSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const here = dirname(fileURLToPath(import.meta.url));
const out = join(here, "..", "public", "samples");
mkdirSync(out, { recursive: true });
// intermediate SVG/PNG go to the system temp folder (the OS cleans it up)
const tmp = mkdtempSync(join(tmpdir(), "ae-photos-"));

const W = 900;
const H = 1200;
const sans = "'Helvetica Neue', Helvetica, Arial, sans-serif";
const din = "'DIN Alternate', 'DIN Condensed', 'Helvetica Neue', sans-serif";
const hand = "'Bradley Hand', 'Chalkboard SE', 'Marker Felt', cursive";
const chalk = "'Chalkduster', 'Chalkboard SE', cursive";

const esc = (s) => s.replace(/&/g, "&amp;").replace(/</g, "&lt;");

/** Shared filters: grain, soft shadow, wood, paper. */
const defs = `
<defs>
  <filter id="grain" x="0" y="0" width="100%" height="100%">
    <feTurbulence type="fractalNoise" baseFrequency="0.9" numOctaves="2" seed="3" result="n"/>
    <feColorMatrix type="saturate" values="0"/>
    <feComponentTransfer><feFuncA type="linear" slope="0.07"/></feComponentTransfer>
    <feBlend in="SourceGraphic" mode="multiply"/>
  </filter>
  <filter id="shadow" x="-20%" y="-20%" width="140%" height="150%">
    <feGaussianBlur in="SourceAlpha" stdDeviation="18"/>
    <feOffset dx="8" dy="22"/>
    <feComponentTransfer><feFuncA type="linear" slope="0.38"/></feComponentTransfer>
    <feMerge><feMergeNode/><feMergeNode in="SourceGraphic"/></feMerge>
  </filter>
  <filter id="soft" x="-10%" y="-10%" width="120%" height="120%">
    <feGaussianBlur stdDeviation="1.1"/>
  </filter>
  <filter id="glow" x="-10%" y="-10%" width="120%" height="120%">
    <feGaussianBlur stdDeviation="2.2" result="b"/>
    <feMerge><feMergeNode in="b"/><feMergeNode in="SourceGraphic"/></feMerge>
  </filter>
  <filter id="wood">
    <feTurbulence type="fractalNoise" baseFrequency="0.004 0.09" numOctaves="4" seed="8"/>
    <feColorMatrix values="0 0 0 0 0.55  0 0 0 0 0.36  0 0 0 0 0.2  0 0 0 1.1 0"/>
  </filter>
  <filter id="plaster">
    <feTurbulence type="fractalNoise" baseFrequency="0.5" numOctaves="3" seed="2"/>
    <feColorMatrix values="0 0 0 0 0.86  0 0 0 0 0.84  0 0 0 0 0.8  0 0 0 0.25 0"/>
  </filter>
  <radialGradient id="vignette" cx="50%" cy="45%" r="75%">
    <stop offset="60%" stop-color="#000" stop-opacity="0"/>
    <stop offset="100%" stop-color="#000" stop-opacity="0.42"/>
  </radialGradient>
  <linearGradient id="light" x1="0" y1="0" x2="1" y2="1">
    <stop offset="0" stop-color="#fff" stop-opacity="0.22"/>
    <stop offset="0.5" stop-color="#fff" stop-opacity="0"/>
    <stop offset="1" stop-color="#000" stop-opacity="0.16"/>
  </linearGradient>
</defs>`;

const finish = `<rect width="${W}" height="${H}" fill="url(#light)"/><rect width="${W}" height="${H}" fill="url(#vignette)"/>`;
const svg = (body) => `<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}" viewBox="0 0 ${W} ${H}">${defs}<g filter="url(#grain)">${body}${finish}</g></svg>`;

const text = (x, y, s, { size = 32, weight = 400, fill = "#222", family = sans, anchor = "start", style = "", spacing = 0 } = {}) =>
  `<text x="${x}" y="${y}" font-family="${family}" font-size="${size}" font-weight="${weight}" fill="${fill}" text-anchor="${anchor}" letter-spacing="${spacing}" ${style}>${esc(s)}</text>`;

const woodTable = `<rect width="${W}" height="${H}" fill="#7a5233"/><rect width="${W}" height="${H}" filter="url(#wood)" opacity="0.9"/>`;

const photos = {
  // A medicine box on a kitchen table (invented brand)
  medicine: svg(`
    ${woodTable}
    <g transform="translate(150 190) rotate(-7)" filter="url(#shadow)">
      <rect width="600" height="780" rx="6" fill="#f7f8f6"/>
      <rect width="600" height="150" fill="#1f5fa8"/>
      <rect y="150" width="600" height="14" fill="#e94b3c"/>
      ${text(40, 92, "Dolorex akut", { size: 64, weight: 700, fill: "#fff" })}
      ${text(470, 92, "400 mg", { size: 40, weight: 500, fill: "#dfe9f7" })}
      ${text(40, 240, "Filmtabletten", { size: 40, weight: 500, fill: "#1f2c3d" })}
      ${text(40, 292, "Wirkstoff: Ibuprofen", { size: 30, fill: "#3a4656" })}
      ${text(560, 240, "20 Stück", { size: 30, weight: 600, fill: "#1f2c3d", anchor: "end" })}
      <line x1="40" y1="340" x2="560" y2="340" stroke="#cfd6de" stroke-width="2"/>
      ${text(40, 400, "Zur Anwendung bei Erwachsenen", { size: 29, fill: "#2e3a48" })}
      ${text(40, 440, "und Jugendlichen ab 40 kg.", { size: 29, fill: "#2e3a48" })}
      <rect x="40" y="500" width="520" height="70" rx="4" fill="#fdecc8"/>
      ${text(60, 546, "Packungsbeilage beachten!", { size: 34, weight: 700, fill: "#7a4a00" })}
      ${text(40, 640, "Arzneimittel für Kinder", { size: 29, fill: "#2e3a48" })}
      ${text(40, 680, "unzugänglich aufbewahren.", { size: 29, fill: "#2e3a48" })}
      <g transform="translate(470 610)"><rect width="90" height="120" fill="none" stroke="#9aa6b2" stroke-width="2"/>
        ${[0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11].map((i) => `<rect x="${8 + i * 6.5}" y="12" width="${i % 3 ? 2 : 4}" height="80" fill="#333"/>`).join("")}</g>
    </g>
    <g transform="translate(90 1040) rotate(12)" filter="url(#shadow)"><rect width="190" height="60" rx="30" fill="#fff"/><rect width="95" height="60" rx="30" fill="#e94b3c"/></g>`),

  // Departure board on a platform
  train: svg(`
    <rect width="${W}" height="${H}" fill="#4f5864"/>
    <rect y="760" width="${W}" height="440" fill="#8c8f93"/><rect y="760" width="${W}" height="10" fill="#e8d34a"/>
    <rect x="80" y="70" width="18" height="700" fill="#2a2f36"/><rect x="802" y="70" width="18" height="700" fill="#2a2f36"/>
    <g transform="translate(60 160) rotate(-2)" filter="url(#shadow)">
      <rect width="780" height="560" rx="10" fill="#0f2b5b"/>
      <rect x="18" y="18" width="744" height="524" rx="6" fill="#0a1f45"/>
      ${text(50, 100, "Gleis 4", { size: 46, weight: 700, fill: "#fff", family: din })}
      ${text(730, 100, "14:52", { size: 46, weight: 700, fill: "#fff", family: din, anchor: "end" })}
      ${text(50, 175, "RE 5  →  Stuttgart Hbf", { size: 42, weight: 600, fill: "#fff", family: din })}
      <rect x="50" y="210" width="680" height="62" fill="#f2d230"/>
      <g filter="url(#glow)">${text(70, 254, "Heute fällt dieser Zug aus.", { size: 36, weight: 700, fill: "#0a1f45", family: din })}</g>
      ${text(50, 330, "Grund: Reparatur an der Strecke.", { size: 32, fill: "#dfe6f3", family: din })}
      ${text(50, 400, "Bitte nutzen Sie den Ersatzverkehr", { size: 32, fill: "#dfe6f3", family: din })}
      ${text(50, 442, "mit Bussen.", { size: 32, fill: "#dfe6f3", family: din })}
      ${text(50, 510, "Wir bitten um Entschuldigung.", { size: 26, fill: "#90a3c4", family: din })}
    </g>
    <rect y="0" width="${W}" height="60" fill="#3a414b"/>`),

  // Handwritten note taped inside a bakery door
  bakery: svg(`
    <rect width="${W}" height="${H}" fill="#3b4a52"/>
    <rect x="40" y="40" width="820" height="1120" rx="4" fill="#5e7480" opacity="0.6"/>
    <rect x="40" y="40" width="820" height="1120" fill="url(#light)"/>
    <g transform="translate(130 230) rotate(3)" filter="url(#shadow)">
      <rect width="640" height="720" fill="#fdfbf3"/>
      ${Array.from({ length: 15 }, (_, i) => `<line x1="0" y1="${110 + i * 42}" x2="640" y2="${110 + i * 42}" stroke="#b9cde0" stroke-width="1.5"/>`).join("")}
      <line x1="70" y1="0" x2="70" y2="720" stroke="#e7a3a3" stroke-width="2"/>
      ${text(95, 145, "Liebe Kundschaft,", { size: 40, fill: "#1d2c5a", family: hand })}
      ${text(95, 230, "wegen Krankheit bleibt unser", { size: 36, fill: "#1d2c5a", family: hand })}
      ${text(95, 272, "Geschäft heute geschlossen.", { size: 36, fill: "#1d2c5a", family: hand })}
      ${text(95, 356, "Ab Donnerstag sind wir", { size: 36, fill: "#1d2c5a", family: hand })}
      ${text(95, 398, "wieder für Sie da!", { size: 36, fill: "#1d2c5a", family: hand })}
      ${text(95, 524, "Ihr Team der", { size: 34, fill: "#1d2c5a", family: hand })}
      ${text(95, 566, "Bäckerei Hofmann", { size: 34, fill: "#1d2c5a", family: hand })}
      <path d="M470 600 q40 -60 80 0 q-40 40 -80 0z" fill="none" stroke="#1d2c5a" stroke-width="3"/>
      <rect x="260" y="-22" width="130" height="44" fill="#f3e7b5" opacity="0.8" transform="rotate(-4 325 0)"/>
    </g>
    ${text(450, 1110, "GEÖFFNET  Mo–Sa  6:30–18:00", { size: 30, fill: "#e8edf0", anchor: "middle", spacing: 3 })}`),

  // Sign in a courtyard bin shed
  bins: svg(`
    <rect width="${W}" height="${H}" fill="#cfc7b8"/><rect width="${W}" height="${H}" filter="url(#plaster)"/>
    <g transform="translate(110 140) rotate(-1.5)" filter="url(#shadow)">
      <rect width="680" height="620" rx="8" fill="#fff"/>
      <rect width="680" height="110" rx="8" fill="#2f7d4a"/><rect y="90" width="680" height="20" fill="#2f7d4a"/>
      ${text(40, 75, "Hausordnung · Müll", { size: 46, weight: 700, fill: "#fff" })}
      <circle cx="80" cy="200" r="34" fill="#6b4a2b"/>${text(80, 212, "Bio", { size: 24, weight: 700, fill: "#fff", anchor: "middle" })}
      ${text(140, 192, "Biotonne: nur Küchen- und", { size: 30, fill: "#222" })}
      ${text(140, 230, "Gartenabfälle.", { size: 30, fill: "#222" })}
      <rect x="40" y="290" width="600" height="110" rx="6" fill="#fde3e1"/>
      ${text(60, 337, "Bitte keine Plastiktüten in die", { size: 31, weight: 700, fill: "#a3261c" })}
      ${text(60, 377, "Biotonne werfen!", { size: 31, weight: 700, fill: "#a3261c" })}
      ${text(40, 470, "Glas bitte zum Container", { size: 30, fill: "#222" })}
      ${text(40, 508, "an der Ecke bringen.", { size: 30, fill: "#222" })}
      ${text(640, 585, "Die Hausverwaltung", { size: 24, fill: "#666", anchor: "end", style: 'font-style="italic"' })}
    </g>
    <g filter="url(#shadow)"><rect x="90" y="830" width="330" height="370" rx="14" fill="#6b4a2b"/><rect x="80" y="810" width="350" height="50" rx="10" fill="#57391f"/>
    <rect x="480" y="830" width="330" height="370" rx="14" fill="#2a2a2a"/><rect x="470" y="810" width="350" height="50" rx="10" fill="#1c1c1c"/></g>`),

  // Plant label in a botanical garden
  ginkgo: svg(`
    <rect width="${W}" height="${H}" fill="#55703a"/>
    ${Array.from({ length: 42 }, (_, i) => {
      const x = (i * 211) % W;
      const y = (i * 137) % H;
      const r = (i * 47) % 360;
      const c = ["#d9b93a", "#c9a52a", "#8aa24a", "#e2c75a", "#9fb455"][i % 5];
      return `<path transform="translate(${x} ${y}) rotate(${r}) scale(${0.8 + (i % 4) * 0.25})" d="M0 0 C-60 -20 -90 -90 -70 -120 C-40 -140 -10 -110 0 -95 C10 -110 40 -140 70 -120 C90 -90 60 -20 0 0 Z M0 0 L0 50" fill="${c}" stroke="#6d5a1c" stroke-width="2" opacity="0.95"/>`;
    }).join("")}
    <rect x="410" y="760" width="80" height="440" fill="#4a3a2a"/>
    <g transform="translate(160 420) rotate(-4)" filter="url(#shadow)">
      <rect width="580" height="380" rx="10" fill="#2b2b28"/>
      <rect x="16" y="16" width="548" height="348" rx="6" fill="none" stroke="#8d8a7e" stroke-width="2"/>
      ${text(290, 120, "Ginkgo biloba L.", { size: 52, fill: "#f1ede0", anchor: "middle", style: 'font-style="italic"', family: "Georgia, serif" })}
      ${text(290, 190, "Fächerblattbaum", { size: 38, fill: "#f1ede0", anchor: "middle", family: "Georgia, serif" })}
      ${text(290, 260, "Ginkgoaceae", { size: 30, fill: "#c9c4b3", anchor: "middle", family: "Georgia, serif" })}
      ${text(290, 318, "China", { size: 28, fill: "#c9c4b3", anchor: "middle", family: "Georgia, serif", spacing: 4 })}
    </g>`),

  // Lecture slide photographed from a seat
  slide: svg(`
    <rect width="${W}" height="${H}" fill="#1d1f24"/>
    <g transform="matrix(1 0.03 -0.02 1 70 180)" filter="url(#shadow)">
      <rect width="760" height="560" fill="#f6f6f2"/>
      ${text(40, 70, "Gradient Descent", { size: 46, weight: 700, fill: "#1b2a48" })}
      <line x1="40" y1="92" x2="720" y2="92" stroke="#c8102e" stroke-width="4"/>
      ${text(60, 170, "θ ← θ − η ∇L(θ)", { size: 44, fill: "#111", family: "Georgia, 'Times New Roman', serif" })}
      ${text(60, 240, "• η: learning rate (step size)", { size: 28, fill: "#222" })}
      ${text(60, 285, "• η too small → slow convergence", { size: 28, fill: "#222" })}
      ${text(60, 330, "• η too large → divergence", { size: 28, fill: "#222" })}
      <g transform="translate(470 370)">
        <line x1="0" y1="160" x2="250" y2="160" stroke="#444" stroke-width="2"/><line x1="0" y1="0" x2="0" y2="160" stroke="#444" stroke-width="2"/>
        <path d="M0 20 Q60 140 250 150" fill="none" stroke="#1f6fd1" stroke-width="4"/>
        <path d="M0 20 Q100 60 250 120" fill="none" stroke="#e0a400" stroke-width="4"/>
        <path d="M0 20 L40 120 L70 40 L110 150 L150 10 L190 160" fill="none" stroke="#c8102e" stroke-width="3"/>
        ${text(125, 190, "epochs", { size: 20, fill: "#444", anchor: "middle" })}
      </g>
      ${text(40, 540, "Machine Learning · Lecture 3", { size: 18, fill: "#888" })}
    </g>
    ${Array.from({ length: 9 }, (_, i) => `<ellipse cx="${60 + i * 100}" cy="${1130 + (i % 2) * 20}" rx="70" ry="90" fill="#0d0e11"/>`).join("")}`),

  // Café chalkboard
  menu: svg(`
    ${woodTable}
    <g transform="translate(110 110) rotate(1.5)" filter="url(#shadow)">
      <rect width="680" height="900" rx="8" fill="#8a5a34"/>
      <rect x="30" y="30" width="620" height="840" fill="#26302b"/>
      ${text(340, 140, "Getränke", { size: 64, fill: "#f4f1e6", family: chalk, anchor: "middle" })}
      ${text(70, 280, "Apfelschorle 0,4 l", { size: 38, fill: "#f4f1e6", family: chalk })}${text(610, 280, "3,20", { size: 38, fill: "#f4e58a", family: chalk, anchor: "end" })}
      ${text(70, 380, "Spezi 0,33 l", { size: 38, fill: "#f4f1e6", family: chalk })}${text(610, 380, "2,90", { size: 38, fill: "#f4e58a", family: chalk, anchor: "end" })}
      ${text(70, 480, "Milchkaffee", { size: 38, fill: "#f4f1e6", family: chalk })}${text(610, 480, "3,60", { size: 38, fill: "#f4e58a", family: chalk, anchor: "end" })}
      ${text(70, 620, "Kuchen des Tages", { size: 38, fill: "#f4f1e6", family: chalk })}${text(610, 620, "3,50", { size: 38, fill: "#f4e58a", family: chalk, anchor: "end" })}
      ${text(340, 780, "~ hausgemacht ~", { size: 32, fill: "#b9d7c4", family: chalk, anchor: "middle" })}
    </g>`),

  // Latte art, no text at all (to show a failed "Language" read)
  coffee: svg(`
    ${woodTable}
    <g filter="url(#shadow)"><ellipse cx="450" cy="640" rx="330" ry="300" fill="#f4f2ee"/></g>
    <ellipse cx="450" cy="610" rx="230" ry="210" fill="#f9f8f5"/>
    <ellipse cx="450" cy="600" rx="190" ry="172" fill="#8b5a33"/>
    <ellipse cx="450" cy="600" rx="190" ry="172" fill="url(#light)"/>
    <path d="M450 470 C380 470 340 540 360 600 C380 660 430 700 450 730 C470 700 520 660 540 600 C560 540 520 470 450 470 Z" fill="#f3e6d3" opacity="0.95"/>
    <path d="M450 500 C410 520 400 570 450 610 C500 570 490 520 450 500 Z" fill="#8b5a33" opacity="0.8"/>
    <path d="M760 560 q90 10 80 90 q-10 60 -90 60" fill="none" stroke="#f4f2ee" stroke-width="36"/>
    <g filter="url(#shadow)"><rect x="560" y="960" width="260" height="22" rx="11" fill="#c9c9c9" transform="rotate(-18 690 970)"/></g>`),

  // Notice in a stairwell (for the "try a sample" picker)
  letter: svg(`
    <rect width="${W}" height="${H}" fill="#d9d3c6"/><rect width="${W}" height="${H}" filter="url(#plaster)"/>
    <rect y="980" width="${W}" height="220" fill="#7b6a58"/>
    <g transform="translate(140 120) rotate(-1)" filter="url(#shadow)">
      <rect width="620" height="840" fill="#fff"/>
      ${text(40, 80, "Mieterinformation", { size: 40, weight: 700, fill: "#222" })}
      ${text(580, 80, "Haus 12", { size: 24, fill: "#777", anchor: "end" })}
      <line x1="40" y1="104" x2="580" y2="104" stroke="#222" stroke-width="2"/>
      ${text(40, 180, "Sehr geehrte Mieterinnen und Mieter,", { size: 27, fill: "#222" })}
      ${text(40, 260, "am Montag, 7. Dezember, wird von", { size: 27, fill: "#222" })}
      <rect x="36" y="276" width="420" height="40" fill="#fff38a"/>
      ${text(40, 304, "8 bis 12 Uhr das Wasser abgestellt.", { size: 27, weight: 700, fill: "#222" })}
      ${text(40, 384, "Grund sind Arbeiten an der", { size: 27, fill: "#222" })}
      ${text(40, 428, "Hauptleitung.", { size: 27, fill: "#222" })}
      ${text(40, 508, "Wir bitten um Ihr Verständnis.", { size: 27, fill: "#222" })}
      ${text(40, 640, "Mit freundlichen Grüßen", { size: 27, fill: "#222" })}
      ${text(40, 684, "Ihre Hausverwaltung", { size: 27, fill: "#222" })}
      <circle cx="310" cy="-6" r="14" fill="#c23b2a"/>
    </g>`),

  // Attention slide (for the "try a sample" picker)
  attention: svg(`
    <rect width="${W}" height="${H}" fill="#202227"/>
    <g transform="matrix(1 -0.025 0.02 1 70 220)" filter="url(#shadow)">
      <rect width="760" height="540" fill="#fbfbf8"/>
      ${text(40, 70, "Scaled Dot-Product Attention", { size: 40, weight: 700, fill: "#1b2a48" })}
      <line x1="40" y1="92" x2="720" y2="92" stroke="#c8102e" stroke-width="4"/>
      ${text(380, 190, "Attention(Q, K, V) = softmax(QKᵀ / √d) V", { size: 32, fill: "#111", family: "Georgia, 'Times New Roman', serif", anchor: "middle" })}
      ${text(60, 280, "• Q, K, V: queries, keys, values", { size: 27, fill: "#222" })}
      ${text(60, 325, "• d: dimension of the keys", { size: 27, fill: "#222" })}
      ${text(60, 370, "• Why √d ?", { size: 27, weight: 700, fill: "#c8102e" })}
      <g transform="translate(470 400)">${Array.from({ length: 16 }, (_, i) => `<rect x="${(i % 4) * 46}" y="${Math.floor(i / 4) * 28}" width="42" height="24" fill="#1f6fd1" opacity="${[0.9, 0.1, 0.2, 0.1, 0.2, 0.8, 0.1, 0.1, 0.1, 0.3, 0.7, 0.2, 0.1, 0.1, 0.2, 0.9][i]}"/>`).join("")}</g>
      ${text(40, 520, "Machine Learning · Lecture 9", { size: 18, fill: "#888" })}
    </g>
    ${Array.from({ length: 9 }, (_, i) => `<ellipse cx="${60 + i * 100}" cy="${1140 + (i % 2) * 20}" rx="70" ry="90" fill="#0d0e11"/>`).join("")}`),
};

const chrome = "/Applications/Google Chrome.app/Contents/MacOS/Google Chrome";
for (const [name, content] of Object.entries(photos)) {
  const svgPath = join(tmp, `${name}.svg`);
  const htmlPath = join(tmp, `${name}.html`);
  const pngPath = join(tmp, `${name}.png`);
  writeFileSync(svgPath, content);
  writeFileSync(htmlPath, `<!doctype html><html><body style="margin:0">${content}</body></html>`);
  execFileSync(chrome, ["--headless=new", "--disable-gpu", "--hide-scrollbars", `--window-size=${W},${H}`, `--screenshot=${pngPath}`, `file://${htmlPath}`], { stdio: "ignore" });
  execFileSync("sips", ["-s", "format", "jpeg", "-s", "formatOptions", "80", pngPath, "--out", join(out, `${name}.jpg`)], { stdio: "ignore" });
  console.log("wrote", name);
}
