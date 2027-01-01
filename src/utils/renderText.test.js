import { render } from "@testing-library/react";
import {
  openExternalUrl,
  renderWithLineBreaks,
  renderWithLinks,
} from "./renderText";

const ATTACK = '<img src=x onerror="alert(1)"><script>alert(1)</script>';

test.each([renderWithLineBreaks, renderWithLinks])(
  "글 속 HTML 은 태그가 아니라 글자로 보인다",
  (fn) => {
    const { container } = render(<div>{fn(ATTACK)}</div>);
    expect(container.querySelector("img, script")).toBeNull();
    expect(container.textContent).toBe(ATTACK);
  }
);

test("줄바꿈을 살리고 빈 줄 세 줄은 두 줄로 줄인다", () => {
  const { container } = render(<p>{renderWithLineBreaks("a\nb\n\nc\n\n\n\nd")}</p>);
  expect(container.innerHTML).toBe("<p>a<br>b<br><br>c<br><br><br>d</p>");
});

test("주소만 링크로 바꾸고 끝의 문장부호는 링크에서 뺀다", () => {
  const { container } = render(
    renderWithLinks('신청 https://a.com/x. 또는 www.b.com\nhttps://c.com/"onclick="alert(1)')
  );
  const links = [...container.querySelectorAll("a")];
  expect(links.map((a) => a.textContent)).toEqual([
    "https://a.com/x",
    "www.b.com",
    'https://c.com/"onclick="alert(1)',
  ]);
  expect(links[1].getAttribute("href")).toBe("https://www.b.com");
  expect(links[2].hasAttribute("onclick")).toBe(false);
  expect(container.textContent).toContain("https://a.com/x. 또는");
});

test("http, https 주소만 연다", () => {
  const open = jest.spyOn(window, "open").mockImplementation(() => null);
  expect(openExternalUrl("javascript:alert(1)")).toBe(false);
  expect(openExternalUrl(" JavaScript:alert(1)")).toBe(false);
  expect(open).not.toHaveBeenCalled();
  expect(openExternalUrl("https://forms.gle/x")).toBe(true);
  expect(open).toHaveBeenCalledTimes(1);
  open.mockRestore();
});
