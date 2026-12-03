import styled from "styled-components";

const Message = styled.p`
  margin: 8px 0;
  color: ${({ $error }) => ($error ? "var(--danger-color)" : "var(--accent-color)")};
  font-size: 14px;
  line-height: 1.45;
`;

export default function FormFeedback({ children, error = true, id }) {
  if (!children) return null;
  return <Message id={id} $error={error} role={error ? "alert" : "status"}>{children}</Message>;
}
