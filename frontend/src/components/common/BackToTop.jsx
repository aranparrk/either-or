import { useEffect, useState } from "react";
import styled from "styled-components";

const Button = styled.button`
  position: fixed;
  z-index: 10;
  right: max(clamp(14px, 2vw, 28px), calc(env(safe-area-inset-right) + 12px));
  bottom: max(18px, calc(env(safe-area-inset-bottom) + 12px));
  display: grid;
  width: 44px;
  height: 44px;
  place-items: center;
  padding: 0;
  border: 1px solid currentColor;
  border-radius: 50%;
  background: var(--card-bg);
  color: var(--text-color);
  cursor: pointer;

  &::before,
  &::after {
    grid-area: 1 / 1;
    content: "";
  }

  &::before {
    box-sizing: border-box;
    width: 10px;
    height: 10px;
    border-top: 2px solid currentColor;
    border-left: 2px solid currentColor;
    transform: translateY(-1px) rotate(45deg);
  }

  &::after {
    height: 16px;
    border-left: 2px solid currentColor;
  }

  &:hover {
    background: var(--card-hover-bg);
  }

  &:focus-visible {
    outline: 2px solid currentColor;
    outline-offset: 3px;
  }
`;

const showButton = () => window.scrollY > 240;

export default function BackToTop({ focusTarget }) {
  const [visible, setVisible] = useState(showButton);

  useEffect(() => {
    const onScroll = () => setVisible(showButton());
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  const scrollToTop = () => {
    focusTarget.current?.focus({ preventScroll: true });
    const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    window.scrollTo({ top: 0, behavior: reduceMotion ? "instant" : "smooth" });
  };

  return visible && (
    <Button type="button" aria-label="맨 위로 가기" title="맨 위로 가기" onClick={scrollToTop} />
  );
}
