import { lazy } from "react";

const RELOADED_KEY = "mobogga-page-reloaded";

// 페이지 코드를 접속할 때 받아온다.
// 새로 배포하면 예전 파일이 서버에서 사라져 받기에 실패할 수 있으므로, 한 번만 새로고침해 최신 파일을 받는다
const lazyPage = (load) =>
  lazy(async () => {
    try {
      const page = await load();
      sessionStorage.removeItem(RELOADED_KEY);
      return page;
    } catch (error) {
      if (sessionStorage.getItem(RELOADED_KEY)) throw error;
      sessionStorage.setItem(RELOADED_KEY, "true");
      window.location.reload();
      // 새로고침될 때까지 로딩 화면을 유지한다
      return new Promise(() => {});
    }
  });

export default lazyPage;
