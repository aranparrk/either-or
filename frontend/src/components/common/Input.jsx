import styled from "styled-components";

const StyledInput = styled.input`
  box-sizing: border-box;
  width: 100%;
  height: 50px;
  padding: 0 16px;
  background-color: var(--page-bg);
  border: 1px solid var(--control-border);
  border-radius: 8px;
  font-size: 15px;
  color: var(--text-color);
  outline: none;

  &:focus {
    border-color: var(--focus-color);
  }

  &[aria-invalid="true"] {
    border-color: var(--danger-color);
  }
`;

const Input = ({ type = "text", ...props }) => {
  return (
    <StyledInput type={type} {...props} />
  );
};

export default Input;
