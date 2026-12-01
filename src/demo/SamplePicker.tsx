import { useState } from "react";
import { createRoot } from "react-dom/client";
import { Sparkles } from "lucide-react";
import { lang } from "../client/i18n";
import { useStore } from "../client/store";
import { Sheet, haptic } from "../client/ui";
import { samples, tryable } from "./samples";
import { queueSample } from "./server";

// Demo only: the empty slot right of the camera button becomes "Samples", which hands
// a made-up photo to the app as if it had just been taken. The demo can only "read" these.

const text =
  lang === "en"
    ? {
        button: "Sample photos",
        title: "Try a sample photo",
        hint: "No model is connected, so these stand in for your camera. Your own photo works with “No AI”.",
        names: { letter: "Notice in the stairwell", attention: "Lecture slide" },
      }
    : { button: "样例照片", title: "用样例照片试试", hint: "演示没有接模型，用这几张代替相机。自己的照片可以用“不用 AI”。", names: { letter: "楼道里的通知", attention: "课件" } };

function SamplePicker() {
  const [open, setOpen] = useState(false);
  const hidden = useStore((state) => state.openId !== null || state.settingsOpen || state.asking !== null);

  const choose = async (name: (typeof tryable)[number]) => {
    haptic.tap();
    setOpen(false);
    queueSample(name);
    localStorage.setItem("ae-mode", samples[name].mode);
    const blob = await (await fetch(`samples/${name}.jpg`)).blob();
    await useStore.getState().pick(blob);
  };

  return (
    <>
      {!hidden && (
        <button className="demo-samples" aria-label={text.button} onClick={() => (haptic.tap(), setOpen(true))}>
          <Sparkles />
        </button>
      )}
      <Sheet open={open} onClose={() => setOpen(false)} label={text.title}>
        <h2 className="sheet-title">{text.title}</h2>
        <p className="hint">{text.hint}</p>
        <div className="demo-sample-grid">
          {tryable.map((name) => (
            <button key={name} className="demo-sample" onClick={() => void choose(name)}>
              <img src={`samples/${name}.jpg`} alt="" />
              <span>{text.names[name]}</span>
            </button>
          ))}
        </div>
      </Sheet>
    </>
  );
}

const style = document.createElement("style");
style.textContent = `
.demo-samples { position: fixed; z-index: 11; left: calc(50% + 65px); bottom: calc(var(--safe-bottom) + 29px); width: 52px; height: 52px; border-radius: 50%;
  display: grid; place-items: center; background: var(--surface); border: 1px solid var(--hairline); color: var(--ink); cursor: pointer; }
.demo-samples svg { width: 22px; height: 22px; }
.demo-sample-grid { display: grid; grid-template-columns: 1fr 1fr; gap: 12px; padding-bottom: 8px; }
.demo-sample { display: flex; flex-direction: column; gap: 8px; padding: 0; border: 0; background: none; color: var(--ink); font: inherit; font-size: 14px; text-align: left; cursor: pointer; }
.demo-sample img { width: 100%; aspect-ratio: 3 / 4; object-fit: cover; border-radius: 14px; }
`;
document.head.appendChild(style);

const host = document.createElement("div");
document.body.appendChild(host);
createRoot(host).render(<SamplePicker />);
