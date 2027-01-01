import { defineConfig } from "vitest/config";
import react from "@vitejs/plugin-react";

export default defineConfig({
  plugins: [react()],
  // 기존 환경변수 이름(REACT_APP_*)을 그대로 쓴다
  envPrefix: "REACT_APP_",
  // 구글 로그인 redirect URI 가 3000 번으로 등록되어 있어 다른 포트로 바뀌지 않게 한다
  server: { port: 3000, strictPort: true, open: true },
  preview: { port: 3000, strictPort: true },
  // 배포 설정이 build 폴더를 쓴다
  build: { outDir: "build" },
  test: {
    environment: "jsdom",
    globals: true,
    css: { modules: { classNameStrategy: "non-scoped" } },
  },
});
