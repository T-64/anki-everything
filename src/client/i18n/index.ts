import { zh } from "./zh";
import { en } from "./en";
import { cardCopy, cardCopyEn } from "../../shared/cardCopy";

/**
 * 界面文案。?lang=en / ?lang=zh 切换，记在本机；没选过时用 zh（demo 构建默认 en）。
 * 卡片上的固定文字跟着一起换（cardCopy 是共用对象，Worker 那边永远是中文）。
 */
const LANG_STORAGE = "ae-lang";
export type Lang = "zh" | "en";

function pickLang(): Lang {
  // 测试在 Node 里跑，没有 location / localStorage
  if (typeof location === "undefined" || typeof localStorage === "undefined") return "zh";
  const fromUrl = new URLSearchParams(location.search).get("lang");
  if (fromUrl === "zh" || fromUrl === "en") {
    localStorage.setItem(LANG_STORAGE, fromUrl);
    return fromUrl;
  }
  const saved = localStorage.getItem(LANG_STORAGE);
  if (saved === "zh" || saved === "en") return saved;
  return import.meta.env.MODE === "demo" ? "en" : "zh";
}

export const lang: Lang = pickLang();
export const copy = lang === "en" ? en : zh;
if (lang === "en") Object.assign(cardCopy, cardCopyEn);
if (typeof document !== "undefined") document.documentElement.lang = lang === "en" ? "en" : "zh-CN";
export type { Copy } from "./zh";
