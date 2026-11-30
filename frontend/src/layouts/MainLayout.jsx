import { Outlet, useMatch } from "react-router-dom";
import styled, { css } from "styled-components";
import Header from "../components/common/Header";
import Footer from "../components/common/Footer";

const Container = styled.div`
  display: flex;
  flex-direction: column;
  min-height: 100vh;

  ${({ $chat }) => $chat && css`
    display: grid;
    grid-template-rows: auto minmax(0, 1fr) auto;
    min-height: 420px;
    height: 100dvh;
  `}
`;

const Main = styled.main`
  display: flex;
  flex-direction: column;
  flex: 1;
  min-height: 0;
`;

const MainLayout = () => {
  const isChat = Boolean(useMatch("/travel-assistant"));

  return (
    <Container $chat={isChat}>
      <Header />
      <Main>
        <Outlet />
      </Main>
      <Footer />
    </Container>
  );
};

export default MainLayout;
