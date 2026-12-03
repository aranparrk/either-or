import styled from "styled-components";

const StyledCancelBtn = styled.button`
  box-sizing: border-box;
  width: 80px;
  height: 32px;
  border: 1px solid var(--control-border);
  background-color: var(--card-bg);
  border-radius: 10px;
  color: var(--text-color);
  font-size: 14px;
  font-weight: 600;
  cursor: pointer;
`;

const CancelButton = ({ onClick, children }) => {
  return (
    <StyledCancelBtn type="button" onClick={onClick}>
      {children}
    </StyledCancelBtn>
  );
};

export default CancelButton;
