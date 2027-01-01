import React from "react";

// 사용자가 쓴 글을 화면에 그릴 때 쓴다. dangerouslySetInnerHTML 을 쓰면 글 속 스크립트가 실행되므로 쓰지 않는다

// 줄바꿈만 살린다
export const renderWithLineBreaks = (text) => {
  if (!text) return text;
  // 빈 줄이 세 줄이면 두 줄로 줄인다
  const lines = String(text).replace(/\n{4}/g, "\n\n\n").split("\n");
  return lines.map((line, index) => (
    <React.Fragment key={index}>
      {index > 0 && <br />}
      {line}
    </React.Fragment>
  ));
};

// 줄마다 div 로 나누고, 주소는 링크로 바꾼다
export const renderWithLinks = (text) => {
  if (!text) return text;
  return (
    <div>
      {String(text)
        .split("\n")
        .map((line, index) => (
          <div key={index}>{linkify(line)}</div>
        ))}
    </div>
  );
};

const linkify = (line) =>
  // 괄호로 묶은 정규식이라 split 결과의 홀수 번째가 주소다
  line.split(/(https?:\/\/\S+|www\.\S+)/g).map((part, index) => {
    if (index % 2 === 0) return part;
    const url = part.replace(/[.,!?;:]$/, "");
    const href = url.startsWith("http") ? url : `https://${url}`;
    return (
      <React.Fragment key={index}>
        <a href={href} target="_blank" rel="noopener noreferrer">
          {url}
        </a>
        {part.slice(url.length)}
      </React.Fragment>
    );
  });

// 사용자가 입력한 주소를 새 창으로 연다. javascript: 같은 주소는 열지 않는다
export const openExternalUrl = (url) => {
  try {
    const { protocol } = new URL(url, window.location.href);
    if (protocol !== "http:" && protocol !== "https:") return false;
  } catch {
    return false;
  }
  window.open(url, "_blank", "noopener");
  return true;
};
