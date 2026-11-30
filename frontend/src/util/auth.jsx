export const saveLogin = (data) => {
  if (!data?.accessToken) {
    throw new Error("로그인 응답에 토큰이 없습니다.");
  }

  localStorage.setItem("accessToken", data.accessToken);
  localStorage.setItem("refreshToken", data.refreshToken);
  localStorage.setItem("isLogin", "TRUE");

  if (data.email != null) {
    localStorage.setItem("email", data.email);
  } else {
    localStorage.removeItem("email");
  }

  localStorage.setItem("profileId", String(data.profileId));

  // 프로필 이미지로 변경시 이미지 주소 저장
  if (data.imageUrl) {
    localStorage.setItem("imageUrl", data.imageUrl);
  } else {
    localStorage.removeItem("imageUrl");
  }

  window.dispatchEvent(new Event("authChanged"));
};

const travelAssistantPath = "/travel-assistant";
const socialLoginReturnKey = "travel-assistant:login-return";

export function rememberSocialLoginReturn(state) {
  try {
    if (state?.returnTo === travelAssistantPath) {
      const { returnTo, question, sendImmediately } = state;
      sessionStorage.setItem(socialLoginReturnKey, JSON.stringify({ returnTo, question, sendImmediately }));
    } else {
      sessionStorage.removeItem(socialLoginReturnKey);
    }
  } catch {
    // The provider login can still proceed without a saved return path.
  }
}

export function redirectAfterLogin(navigate, state) {
  let returnState = state;
  try {
    const savedReturn = sessionStorage.getItem(socialLoginReturnKey);
    sessionStorage.removeItem(socialLoginReturnKey);
    if (state === undefined) returnState = JSON.parse(savedReturn);
  } catch {
    // Fall back to the original route state or the home page.
  }

  if (returnState?.returnTo === travelAssistantPath) {
    const { question, sendImmediately } = returnState;
    navigate(travelAssistantPath, { replace: true, state: { question, sendImmediately } });
  } else {
    navigate("/", { replace: true });
  }
}
