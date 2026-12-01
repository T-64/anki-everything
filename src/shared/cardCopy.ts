// 卡片上的固定文字（文案不写死在渲染代码里，见 CONTRIBUTING.md）。以后换讲解语言时在这里加一份。

export const cardCopy = {
  chunks: "意群",
  words: "单词",
  phrases: "搭配",
  en: "英",
  note: "补充",
  grammar: "语法",
  question: "我的问题：",
};

/** 英文界面用（App 启动时换进 cardCopy，见 src/client/i18n） */
export const cardCopyEn: typeof cardCopy = {
  chunks: "Chunks",
  words: "Words",
  phrases: "Phrases",
  en: "EN",
  note: "Note",
  grammar: "Grammar",
  question: "My question: ",
};
