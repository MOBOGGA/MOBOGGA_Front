/* eslint-disable */
import React, { useEffect, useState } from "react";
import { BrowserRouter, Route, Routes, useLocation } from "react-router-dom";

import Header from "./components/Header";
import Footer from "./components/Footer";
import ServerDownModal from "./components/modal/ServerDownModal";

import {
  ServerStatusProvider,
  useServerStatus,
} from "./contexts/ServerStatusContext";
import useAuthStore from "./stores/authStore";
import lazyPage from "./utils/lazyPage";
import PageLoader from "./components/PageLoader";

import "./App.css";
import ScrollToTop from "./components/ScrollToTop";

// 페이지는 접속할 때 나눠서 받는다
const Landing = lazyPage(() => import("./pages/Landing"));
const Main = lazyPage(() => import("./pages/Main"));
const ShowDetail = lazyPage(() => import("./pages/ShowDetail"));
const EntertainDetail = lazyPage(() => import("./pages/EntertainDetail"));
const Login = lazyPage(() => import("./pages/Login"));
const Logout = lazyPage(() => import("./pages/Logout"));
const Clubs = lazyPage(() => import("./pages/Clubs"));
const ClubDetail = lazyPage(() => import("./pages/ClubDetail"));
const Recruiting = lazyPage(() => import("./pages/Recruiting"));
const RecruitingDetail = lazyPage(() => import("./pages/RecruitingDetail"));
const Mypage = lazyPage(() => import("./pages/Mypage"));
const UpdateProfile = lazyPage(() => import("./pages/UpdateProfile"));
const ManagerMypage = lazyPage(() => import("./pages/Manager/ManagerMypage"));
const ManagerUpdateProfile = lazyPage(() => import("./pages/Manager/ManagerUpdateProfile"));
const ManagerUpdateClub = lazyPage(() => import("./pages/Manager/ManagerUpdateClub"));
const ManagerHolderList = lazyPage(() => import("./pages/Manager/ManagerHolderList"));
const ManagerShowpage = lazyPage(() => import("./pages/Manager/ManagerShowpage"));
const ManagerEntertainpage = lazyPage(() => import("./pages/Manager/ManagerEntertainpage"));
const ManagerRecruitingpage = lazyPage(() => import("./pages/Manager/ManagerRecruitingpage"));
const AddInfo = lazyPage(() => import("./pages/AddInfo"));
const Loading = lazyPage(() => import("./pages/Loading"));
const OAuthCallback = lazyPage(() => import("./pages/OAuthCallback"));
const Error404 = lazyPage(() => import("./pages/Error404"));
const CreateRecruiting = lazyPage(() => import("./pages/CreateRecruiting"));
const CreateEntertain = lazyPage(() => import("./pages/CreateEntertain"));
const CreateShow = lazyPage(() => import("./pages/CreateShow"));
const EditRecruiting = lazyPage(() => import("./pages/EditRecruiting"));
const EditEntertain = lazyPage(() => import("./pages/EditEntertain"));
const EditShow = lazyPage(() => import("./pages/EditShow"));
const ManageClubDetail = lazyPage(() => import("./pages/ManageClubDetail"));
const FAQ = lazyPage(() => import("./pages/FAQ"));

// 로케이션에 따라 헤더/푸터 조건부 렌더링
function LayoutContent() {
  const location = useLocation();
  const isLanding = location.pathname === "/";

  const { isServerDown, retryConnection, closeModal } = useServerStatus();

  // Landing 페이지일 때 body 스크롤 비활성화 (Header와 Footer는 표시)
  useEffect(() => {
    if (isLanding) {
      // Landing 페이지에서는 body 스크롤만 제어하고 Header/Footer는 표시
      document.body.style.overflow = "auto";
    } else {
      document.body.style.overflow = "auto";
    }

    return () => {
      document.body.style.overflow = "auto";
    };
  }, [isLanding]);

  const handleRetry = async () => {
    const success = await retryConnection();
    if (success) {
      // 연결 성공 시 현재 페이지 새로고침
      window.location.reload();
    }
  };

  return (
    <div className="App">
      <Header />
      <main>
        <ScrollToTop />
        <PageLoader pathname={location.pathname}>
          <Routes>
            <Route path="/" element={<Landing />} />
            <Route path="/main" element={<Main />} />
            <Route path="/show/experience" element={<Main />} />
            <Route path="/show/street" element={<Main />} />
            <Route path="/show/food" element={<Main />} />
            <Route path="/show/worship" element={<Main />} />
            <Route path="/show/:showId" element={<ShowDetail />} />
            <Route path="/entertain/:id" element={<EntertainDetail />} />
            <Route path="/login" element={<Login />} />
            <Route path="/logout" element={<Logout />} />
            <Route path="/clubs" element={<Clubs />} />
            <Route path="/clubs/:id" element={<ClubDetail />} />
            <Route path="/recruiting" element={<Recruiting />} />
            <Route
              path="/recruiting/:recruitingId"
              element={<RecruitingDetail />}
            />
            <Route path="/mypage" element={<Mypage />} />
            <Route path="/mypage/update" element={<UpdateProfile />} />
            <Route path="/manager/mypage" element={<ManagerMypage />} />
            <Route
              path="/manager/mypage/update"
              element={<ManagerUpdateProfile />}
            />
            <Route path="/manager/club/update" element={<ManagerUpdateClub />} />

            <Route
              path="/manager/holder/:scheduleId"
              element={<ManagerHolderList />}
            />
            <Route path="/manager/show" element={<ManagerShowpage />} />
            <Route path="/manager/entertain" element={<ManagerEntertainpage />} />
            <Route
              path="/manager/recruiting"
              element={<ManagerRecruitingpage />}
            />

            <Route path="/add-info" element={<AddInfo />} />
            <Route path="/loading" element={<Loading />} />
            <Route path="/login/oauth2/code/google" element={<OAuthCallback />} />
            <Route path="/404" element={<Error404 />} />
            <Route path="/faq" element={<FAQ />} />

            <Route path="/recruiting/create" element={<CreateRecruiting />} />
            <Route path="/show/create" element={<CreateShow />} />
            <Route path="/entertain/create" element={<CreateEntertain />} />

            <Route
              path="/edit/recruiting/:recruitingId"
              element={<EditRecruiting />}
            />
            <Route path="/edit/entertain/:id" element={<EditEntertain />} />
            <Route path="/edit/show/:id" element={<EditShow />} />
            <Route path="/manager/club/:id" element={<ManageClubDetail />} />
          </Routes>
        </PageLoader>
      </main>
      <Footer />

      {/* 서버 다운 모달 */}
      <ServerDownModal
        isOpen={isServerDown}
        onRetry={handleRetry}
        onClose={closeModal}
      />
    </div>
  );
}

// 메인 앱 컴포넌트 (ServerStatusProvider 내부)
function AppContent() {
  const { initialize } = useAuthStore();

  // Zustand 스토어 초기화
  useEffect(() => {
    initialize();
  }, [initialize]);

  return (
    <BrowserRouter>
      <LayoutContent />
    </BrowserRouter>
  );
}

function App() {
  return (
    <ServerStatusProvider>
      <AppContent />
    </ServerStatusProvider>
  );
}

export default App;
