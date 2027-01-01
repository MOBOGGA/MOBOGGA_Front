import { act, fireEvent, render, screen, waitFor } from "@testing-library/react";
import useAuthStore from "../stores/authStore";
import apiClient from "../utils/apiClient";
import ShowDetail from "./ShowDetail";

vi.mock("../utils/apiClient", () => ({
  default: { get: vi.fn(), post: vi.fn() },
}));
vi.mock("react-router-dom", () => ({
  useNavigate: () => vi.fn(),
  useParams: () => ({ showId: "1" }),
}));
// PC 화면만 따로 확인하려고 안에 들어 있는 모바일 화면은 비운다
vi.mock("../components/ShowDetail/ShowDetailMobile", () => ({
  default: () => null,
}));
const { default: ShowDetailMobile } = await vi.importActual(
  "../components/ShowDetail/ShowDetailMobile"
);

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

const openPc = async (container) => {
  await waitFor(() =>
    expect(container.querySelector('input[type="radio"]')).not.toBeNull()
  );
  fireEvent.click(container.querySelector('input[type="radio"]'));
};

const openMobile = async () => {
  fireEvent.click(await screen.findByText("티켓 예매"));
  fireEvent.click(screen.getByText("+"));
};

test.each([
  ["PC", ShowDetail, openPc],
  ["모바일", ShowDetailMobile, openMobile],
])(
  "%s: 예매 확인을 빠르게 두 번 눌러도 요청은 한 번만 간다",
  async (_, Page, selectTicket) => {
    let finish;
    apiClient.get.mockResolvedValue({ data: SHOW });
    apiClient.post.mockReset();
    apiClient.post.mockReturnValue(
      new Promise((resolve) => (finish = resolve))
    );
    useAuthStore.setState({ token: "t", isLoggedIn: true, user: {} });

    const { container } = render(<Page />);
    await selectTicket(container);
    fireEvent.click(screen.getByText("예매하기"));

    const confirm = container.querySelector(".modal_reserv_Btn");
    fireEvent.click(confirm);
    fireEvent.click(confirm);

    expect(apiClient.post).toHaveBeenCalledTimes(1);
    await act(async () => finish({}));
    expect(screen.getByText("예매가 완료되었습니다.")).toBeTruthy();
  }
);
