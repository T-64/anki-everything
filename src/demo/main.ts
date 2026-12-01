// Demo build entry (vite --mode demo): no Worker, no AnkiDroid, no login.
// The in-browser server and the pretend AnkiDroid go in before the app starts.
import { installServer } from "./server";
import { replaceBridge } from "../client/anki";
import { demoBridge } from "./bridge";

installServer();
replaceBridge(demoBridge);
localStorage.setItem("ae-key", "demo");

await import("../client/main");
await import("./SamplePicker");
await import("./tour");
