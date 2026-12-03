import { useEffect, useState } from "react";
import styled from "styled-components";
import naverLoginIcon from "../../assets/naver-login.png";

const StyledButton = styled.button`
  && {
    display: flex;
    align-items: center;
    justify-content: center;
    gap: 8px;
    width: 100%;
    height: 48px;
    margin-top: 0;
    padding: 0 16px;
    border: 0;
    border-radius: 8px;
    background: #03a94d;
    color: #fff;
    font-family: inherit;
    font-size: 15px;
    font-weight: 600;
    cursor: pointer;

    &:focus-visible {
      outline: 3px solid var(--focus-color);
      outline-offset: 3px;
    }

    &:disabled {
      opacity: 0.5;
      cursor: not-allowed;
    }

    .naver-logo {
      position: relative;
      flex: 0 0 20px;
      height: 20px;
      overflow: hidden;
    }

    .naver-logo img {
      position: absolute;
      top: 50%;
      left: 50%;
      width: 48px;
      height: 48px;
      max-width: none;
      transform: translate(-50%, -50%);
    }
  }
`;

export default function NaverButton({ onClick, disabled = false, children }) {
  const [enabled, setEnabled] = useState(false);

  useEffect(() => {
    const controller = new AbortController();
    fetch("/api/auth/social/providers", { signal: controller.signal })
      .then((response) => response.ok ? response.json() : null)
      .then((providers) => setEnabled(providers?.naver === true))
      .catch(() => undefined);
    return () => controller.abort();
  }, []);

  if (!enabled) return null;

  return (
    <StyledButton type="button" onClick={onClick} disabled={disabled}>
      <span className="naver-logo" aria-hidden="true">
        <img src={naverLoginIcon} alt="" />
      </span>
      {children}
    </StyledButton>
  );
}
