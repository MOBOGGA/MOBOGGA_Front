import { act, fireEvent, render, screen, waitFor } from "@testing-library/react";
import useAuthStore from "../stores/authStore";
import apiClient from "../utils/apiClient";
import ShowDetail from "./ShowDetail";
import ShowDetailMobile from "../components/ShowDetail/ShowDetailMobile";

jest.mock("../utils/apiClient", () => ({
  __esModule: true,
  default: { get: jest.fn(), post: jest.fn() },
}));
jest.mock(
  "react-router-dom",
  () => ({ useNavigate: () => jest.fn(), useParams: () => ({ showId: "1" }) }),
  { virtual: true }
);
// PC 화면만 따로 확인하려고 안에 들어 있는 모바일 화면은 비운다
jest.mock("../components/ShowDetail/ShowDetailMobile", () => ({
  __esModule: true,
  default: () => null,
}));

const SHOW = {
  name: "테스트 공연",
  seatReservationEnabled: false,
  scheduleList: [
    {
      scheduleId: 7,
      order: 1,
      date: "2999-01-01",
      time: "19:00:00",
      cost: 1000,
      maxPeople: 100,
      applyPeople: 0,
      maxTickets: 2,
    },
  ],
};

const RealMobile = jest.requireActual(
  "../components/ShowDetail/ShowDetailMobile"
).default;

test.each([
  ["PC", ShowDetail, 'input[type="radio"]', "예매하기"],
  ["모바일", RealMobile, ".ticket_Btn:last-child", "확인"],
])("%s: 예매 확인을 빠르게 두 번 눌러도 요청은 한 번만 간다", async (_, Page, pick, label) => {
  let finish;
  apiClient.get.mockResolvedValue({ data: SHOW });
  apiClient.post.mockReset();
  apiClient.post.mockReturnValue(new Promise((resolve) => (finish = resolve)));
  useAuthStore.setState({ token: "t", isLoggedIn: true, user: {} });

  const { container } = render(<Page />);
  // 모바일은 예매 탭을 먼저 연다
  const tab = await waitFor(() => screen.getAllByText(/예매/)[0]);
  if (!container.querySelector(pick)) fireEvent.click(tab);
  await waitFor(() =>
    expect(container.querySelector(pick)).not.toBeNull()
  );
  fireEvent.click(container.querySelector(pick));
  fireEvent.click(screen.getAllByText("예매하기")[0]);

  const confirm = screen
    .getAllByText(label)
    .filter((el) => el.className.includes("modal_reserv_Btn"))[0];
  fireEvent.click(confirm);
  fireEvent.click(confirm);

  expect(apiClient.post).toHaveBeenCalledTimes(1);
  await act(async () => finish({}));
  expect(screen.getByText("예매가 완료되었습니다.")).toBeTruthy();
});
