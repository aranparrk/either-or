import styled from "styled-components";

const FooterContainer = styled.footer`
  width: 100%;
  height: 40px;
  display: grid;
  place-items: center;
  border-top: 1px solid #d1d5db;
  background-color: white;
  font-size: 12px;
  color: #6b7280;
`;

const Footer = () => {
  return <FooterContainer>© 2026 양자택일</FooterContainer>;
};

export default Footer;
