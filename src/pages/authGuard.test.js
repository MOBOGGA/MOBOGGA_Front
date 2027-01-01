const mockNavigate = jest.fn();
jest.mock("../utils/apiClient", () => ({
  __esModule: true,
  default: { get: jest.fn(), post: jest.fn() },
}));
jest.mock(
  "react-router-dom",
  () => ({
    useNavigate: () => mockNavigate,
    useParams: () => ({ id: "1", scheduleId: "1" }),
  }),
  { virtual: true }
);

let rtl;

// 새로고침처럼 토큰만 남은 상태에서 스토어와 화면을 새로 불러온다
const reload = (path, authority) => {
  jest.resetModules();
  sessionStorage.setItem(
    "mobogga-auth",
    JSON.stringify({ state: { token: "t" }, version: 0 })
  );
  const api = require("../utils/apiClient").default;
  api.get.mockImplementation((url) =>
    Promise.resolve({ data: url === "/api/auth/me" ? { authority } : {} })
  );
  // 테스트 안에서 불러오므로 자동 정리가 없는 pure 를 쓰고 직접 정리한다
  rtl = require("@testing-library/react/pure");
  return { Page: require(path).default, api };
};

beforeEach(() => {
  mockNavigate.mockReset();
  window.alert = jest.fn();
});

afterEach(() => {
  rtl.cleanup();
  sessionStorage.clear();
});

test.each([
  ["예매자 관리", "./Manager/ManagerHolderList"],
  ["행사 수정", "./EditEntertain"],
])("%s: 동아리 계정은 새로고침해도 로그인으로 이동하지 않는다", async (_, path) => {
  const { Page, api } = reload(path, "ROLE_CLUB");
  rtl.render(<Page />);
  await rtl.waitFor(() => expect(api.get).toHaveBeenCalledWith("/api/auth/me"));
  await rtl.act(async () => {});
  expect(mockNavigate).not.toHaveBeenCalled();
});

test.each([
  ["예매자 관리", "./Manager/ManagerHolderList", "/login"],
  ["행사 수정", "./EditEntertain", "/"],
])("%s: 일반 계정은 내보낸다", async (_, path, to) => {
  const { Page } = reload(path, "ROLE_USER");
  rtl.render(<Page />);
  await rtl.waitFor(() => expect(mockNavigate).toHaveBeenCalled());
  expect(mockNavigate.mock.calls[mockNavigate.mock.calls.length - 1][0]).toBe(to);
});

test("행사 등록: 일반 계정은 권한 검사에서 막힌다", async () => {
  const { Page, api } = reload("./CreateEntertain", "ROLE_USER");
  const { container } = rtl.render(<Page />);
  await rtl.waitFor(() => expect(api.get).toHaveBeenCalledWith("/api/auth/me"));
  await rtl.act(async () => {});
  const buttons = container.querySelectorAll("button");
  rtl.fireEvent.click(buttons[buttons.length - 1]);
  expect(window.alert).toHaveBeenCalledWith("로그인이 필요하거나 권한이 없습니다.");
});
