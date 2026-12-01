// The tour's pointer inside the app: dims the screen except one element and puts a short note next to it.
// The page around the demo sends { demo: "tour", step } with postMessage; tour.ts turns a step into a screen + a note.

const STYLE = `
.demo-coach-ring { position: fixed; z-index: 2147483646; pointer-events: none; border-radius: 16px;
  box-shadow: 0 0 0 2px #fbf9f4, 0 0 0 9999px rgba(22,21,19,.58);
  transition: left .3s cubic-bezier(.2,.8,.2,1), top .3s cubic-bezier(.2,.8,.2,1), width .3s cubic-bezier(.2,.8,.2,1), height .3s cubic-bezier(.2,.8,.2,1);
  animation: demo-coach-fade .3s ease both; }
.demo-coach-ring::after { content: ""; position: absolute; inset: -2px; border-radius: inherit; border: 2px solid #fbf9f4;
  animation: demo-coach-pulse 1.6s .3s ease-out 2; opacity: 0; }
.demo-coach-note { position: fixed; z-index: 2147483647; width: max-content; max-width: min(280px, calc(100vw - 24px)); pointer-events: none;
  background: #fbf9f4; color: #26241f; border-radius: 14px; padding: 11px 14px 12px;
  font: 400 13.5px/1.45 -apple-system, "Helvetica Neue", "PingFang SC", sans-serif; letter-spacing: 0;
  box-shadow: 0 1px 0 rgba(255,255,255,.6) inset, 0 18px 40px -12px rgba(0,0,0,.5);
  animation: demo-coach-in .35s .12s cubic-bezier(.2,.8,.2,1) both; }
.demo-coach-note .tag { display: inline-flex; align-items: center; gap: 6px; margin-bottom: 5px;
  font: 600 10.5px/1 -apple-system, "Helvetica Neue", sans-serif; letter-spacing: .08em; color: #8a857a; }
.demo-coach-note .tag::before { content: ""; width: 6px; height: 6px; border-radius: 50%; background: #26241f; }
.demo-coach-note b { display: block; font-weight: 600; font-size: 15px; line-height: 1.3; margin-bottom: 2px; }
.demo-coach-note span:last-of-type { color: #5b574e; }
.demo-coach-caret { position: absolute; width: 12px; height: 12px; background: #fbf9f4; transform: rotate(45deg); border-radius: 2px; }
@keyframes demo-coach-fade { from { opacity: 0; } }
@keyframes demo-coach-in { from { opacity: 0; transform: translateY(var(--from, 6px)) scale(.98); } }
@keyframes demo-coach-pulse { 0% { opacity: .9; inset: -2px; } 100% { opacity: 0; inset: -14px; } }
@media (prefers-reduced-motion: reduce) { .demo-coach-ring, .demo-coach-ring::after, .demo-coach-note { animation: none; transition: none; } }
`;

let current: { stop(): void } | null = null;

export function clearCoach() {
  current?.stop();
  current = null;
}

const wait = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms));

/** Finds the element (waiting for it to appear), then rings it with a note. */
/** `tag` is the step counter shown above the title, e.g. "2 / 5" (may be empty). */
export async function coach(find: () => Element | null | undefined, title: string, text: string, tag: string) {
  clearCoach();
  await wait(150); // let the app render the screen it was just sent to
  let target: Element | null | undefined = null;
  for (let i = 0; i < 40 && !target; i++) {
    target = find();
    if (!target) await wait(100);
  }
  if (!target) return;
  target.scrollIntoView({ block: "center", behavior: "smooth" });
  await wait(350);

  if (!document.getElementById("demo-coach-style")) {
    const style = document.createElement("style");
    style.id = "demo-coach-style";
    style.textContent = STYLE;
    document.head.appendChild(style);
  }
  const ring = document.createElement("div");
  ring.className = "demo-coach-ring";
  const note = document.createElement("div");
  note.className = "demo-coach-note";
  note.setAttribute("role", "status");
  note.innerHTML = `<i class="demo-coach-caret"></i><div class="tag"></div><b></b><span></span>`;
  note.querySelector(".tag")!.textContent = tag;
  if (!tag) note.querySelector(".tag")!.remove();
  note.querySelector("b")!.textContent = title;
  note.querySelector("span")!.textContent = text;
  const caret = note.querySelector<HTMLElement>(".demo-coach-caret")!;
  document.body.appendChild(ring);
  document.body.appendChild(note);

  let frame = 0;
  const place = () => {
    // The screen re-rendered under us: point at the new copy of the element
    if (!target!.isConnected) {
      const again = find();
      if (!again) return stop();
      target = again;
    }
    const box = target!.getBoundingClientRect();
    const pad = 6;
    Object.assign(ring.style, { left: `${box.left - pad}px`, top: `${box.top - pad}px`, width: `${box.width + pad * 2}px`, height: `${box.height + pad * 2}px` });
    const noteBox = note.getBoundingClientRect();
    const below = box.bottom + pad + 14;
    const fitsBelow = below + noteBox.height < innerHeight - 12;
    const top = fitsBelow ? below : Math.max(12, box.top - pad - 14 - noteBox.height);
    const left = Math.min(Math.max(12, box.left + box.width / 2 - noteBox.width / 2), innerWidth - noteBox.width - 12);
    Object.assign(note.style, { left: `${left}px`, top: `${top}px` });
    note.style.setProperty("--from", fitsBelow ? "6px" : "-6px");
    // the little pointer on the note's edge, under the middle of the element
    const caretX = Math.min(Math.max(14, box.left + box.width / 2 - left - 6), noteBox.width - 26);
    Object.assign(caret.style, { left: `${caretX}px`, top: fitsBelow ? "-5px" : "", bottom: fitsBelow ? "" : "-5px" });
    frame = requestAnimationFrame(place);
  };
  place();

  function stop() {
    cancelAnimationFrame(frame);
    ring.remove();
    note.remove();
    removeEventListener("pointerdown", stop, true);
    removeEventListener("keydown", stop, true);
    removeEventListener("hashchange", stop);
  }
  // Any tap ends the tour step and still goes through to the app
  setTimeout(() => {
    addEventListener("pointerdown", stop, true);
    addEventListener("keydown", stop, true);
    addEventListener("hashchange", stop);
  }, 50);
  current = { stop };
}

/** Elements whose text contains `text` */
export const byText = (selector: string, text: string) =>
  [...document.querySelectorAll(selector)].find((element) => element.textContent?.includes(text));

export function listenForTour(run: (step: string, tag: string) => Promise<void> | void) {
  addEventListener("message", (event) => {
    if (event.source !== parent || event.data?.demo !== "tour") return;
    void run(String(event.data.step), String(event.data.tag ?? ""));
  });
}
