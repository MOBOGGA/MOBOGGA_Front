import { act, fireEvent, render, screen, waitFor } from "@testing-library/react";

const { navigate, api } = vi.hoisted(() => ({
  navigate: vi.fn(),
  api: { get: vi.fn(), post: vi.fn() },
}));
vi.mock("../utils/apiClient", () => ({ default: api }));
vi.mock("react-router-dom", () => ({
  useNavigate: () => navigate,
  useParams: () => ({ id: "1", scheduleId: "1", recruitingId: "1" }),
}));

const pages = {
  "예매자 관리": () => import("./Manager/ManagerHolderList"),
  "공연 관리": () => import("./Manager/ManagerShowpage"),
  "행사 수정": () => import("./EditEntertain"),
  "행사 등록": () => import("./CreateEntertain"),
  "모집 수정": () => import("./EditRecruiting"),
};

// 새로고침처럼 토큰만 남은 상태에서 스토어와 화면을 새로 불러온다.
// 사용자 정보는 화면이 그려진 뒤에 도착하게 한다
const openAfterReload = async (name, authority) => {
  let sendUser;
  vi.resetModules();
  sessionStorage.setItem(
    "mobogga-auth",
    JSON.stringify({ state: { token: "t" }, version: 0 })
  );
  api.get.mockImplementation((url) => {
    if (url === "/api/auth/me") {
      return new Promise((resolve) => {
        sendUser = () => resolve({ data: { authority } });
      });
    }
    return Promise.resolve({ data: { name: "불러온 제목" } });
  });

  const { default: Page } = await pages[name]();
  render(<Page />);
  await waitFor(() => expect(sendUser).toBeDefined());
  await act(async () => sendUser());
};

beforeEach(() => {
  navigate.mockReset();
  api.get.mockReset();
  window.alert = vi.fn();
});

afterEach(() => sessionStorage.clear());

test.each(["예매자 관리", "공연 관리", "행사 수정"])(
  "%s: 동아리 계정은 새로고침해도 로그인으로 이동하지 않는다",
  async (name) => {
    await openAfterReload(name, "ROLE_CLUB");
    expect(navigate).not.toHaveBeenCalled();
  }
);

test.each([
  ["예매자 관리", "/login"],
  ["공연 관리", "/login"],
  ["행사 수정", "/"],
])("%s: 일반 계정은 내보낸다", async (name, to) => {
  await openAfterReload(name, "ROLE_USER");
  await waitFor(() => expect(navigate).toHaveBeenCalled());
  expect(navigate.mock.lastCall[0]).toBe(to);
});

test("모집 수정: 새로고침해도 기존 내용을 불러온다", async () => {
  await openAfterReload("모집 수정", "ROLE_CLUB");
  expect(await screen.findByDisplayValue("불러온 제목")).toBeTruthy();
});

test("행사 등록: 일반 계정은 권한 검사에서 막힌다", async () => {
  await openAfterReload("행사 등록", "ROLE_USER");
  fireEvent.click(screen.getByText("생성하기"));
  expect(window.alert).toHaveBeenCalledWith(
    "로그인이 필요하거나 권한이 없습니다."
  );
});
