import styled from "styled-components";

export const Dialog = styled.dialog`
  width: min(420px, calc(100% - 32px));
  box-sizing: border-box;
  padding: 24px;
  border: 1px solid var(--border-color);
  border-radius: 8px;
  background: var(--card-bg);
  color: var(--text-color);

  &::backdrop {
    background: rgb(0 0 0 / 40%);
  }

  h2 {
    margin: 0 0 10px;
    font-size: 20px;
  }

  h2 + p {
    margin: 0;
    color: var(--muted-text-color);
    font-size: 14px;
    line-height: 1.6;
  }
`;

export const DialogActions = styled.div`
  display: flex;
  justify-content: flex-end;
  gap: 8px;
  margin-top: 20px;
`;
