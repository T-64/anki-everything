import { cloudflare } from "@cloudflare/vite-plugin";
import react from "@vitejs/plugin-react";
import { resolve } from "node:path";
import { defineConfig, type UserConfig } from "vite";

// --mode demo：给招聘方看的网页演示（site-demo/），没有 Worker：/api 在浏览器里由 src/demo/server.ts 回答，
// 照片和回答都是编的。相对路径，放在 demo.zhaoqingtan.de/anki-everything/ 下也能用。
const demo: UserConfig = {
  root: "site-demo",
  base: "./",
  plugins: [react()],
  build: {
    outDir: resolve(__dirname, "dist/demo"),
    emptyOutDir: true,
    rollupOptions: { input: { index: resolve(__dirname, "site-demo/index.html"), app: resolve(__dirname, "site-demo/app.html") } },
  },
};

// --mode app：打包进 APK 的界面，只要静态文件，不带 Worker（服务器地址在登录页填，见 src/client/api.ts）
export default defineConfig(({ mode }) =>
  mode === "demo"
    ? demo
    : {
        // WRANGLER_CONFIG：部署脚本（scripts/deploy.mjs）填好真实 D1 id 后的配置
        plugins: mode === "app" ? [react()] : [react(), cloudflare({ configPath: process.env.WRANGLER_CONFIG })],
        build: mode === "app" ? { outDir: "dist/app" } : undefined,
      },
);
