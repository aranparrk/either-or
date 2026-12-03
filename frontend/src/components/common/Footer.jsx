import styled from "styled-components";

const FooterContainer = styled.footer`
  width: 100%;
  height: 40px;
  display: grid;
  place-items: center;
  border-top: 1px solid var(--border-color);
  background-color: var(--card-bg);
  font-size: 12px;
  color: var(--muted-text-color);
`;

const Footer = () => {
  return <FooterContainer>© 2026 양자택일</FooterContainer>;
};

export default Footer;
