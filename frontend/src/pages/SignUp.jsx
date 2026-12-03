import { useState } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import styled from "styled-components";
import TravelAuthLayout, {
  AuthDivider,
} from "../components/common/TravelAuthLayout.jsx";
import AxiosApi from "../api/AxiosApi.jsx";
import Button from "../components/common/Button.jsx";
import FormFeedback from "../components/common/FormFeedback.jsx";
import Input from "../components/common/Input.jsx";
import NicknameField from "../components/signup/NicknameField.jsx";
import SignupAgreements from "../components/signup/SignupAgreements.jsx";
import {
  SignupForm,
  Title,
  Label,
  Field,
  Message,
} from "../components/signup/signupStyles.jsx";
import {
  useSignupField,
  useNicknameField,
  availabilityMessage,
} from "../hooks/useSignupField.jsx";
import ProfileChoice from "../components/common/ProfileChoice.jsx";
import GoogleButton from "../components/common/GoogleButton.jsx";
import KakaoButton from "../components/common/KakaoButton.jsx";
import NaverButton from "../components/common/NaverButton.jsx";
import { rememberSocialLoginReturn } from "../util/auth.jsx";

// 이메일 형식 검증
const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

// 비밀번호: 8~20자, 영문 + 숫자 + 특수문자
const PWD_REGEX =
  /^(?=.*[A-Za-z])(?=.*\d)(?=.*[!@#$%^&*])[A-Za-z\d!@#$%^&*]{8,20}$/;

const BackButton = styled.button`
  padding: 8px;
  border: none;
  background: transparent;
  color: var(--muted-text-color);
  font: inherit;
  font-size: 13px;
  cursor: pointer;

  &:hover {
    color: var(--text-color);
    text-decoration: underline;
  }

  &:focus-visible {
    outline: 2px solid var(--focus-color);
    outline-offset: 2px;
  }
`;

const LoginLink = styled(Link)`
  margin-top: 16px;
  text-align: center;
  font-size: 13px;
  color: var(--muted-text-color);
  text-underline-offset: 3px;
`;

const SignUp = () => {
  const [showEmailForm, setShowEmailForm] = useState(false);
  const [inputEmail, setInputEmail, emailStatus] = useSignupField(
    AxiosApi.memberExist,
    (email) => EMAIL_REGEX.test(email)
  );
  const nickname = useNicknameField();
  const [inputPwd, setInputPwd] = useState("");
  const [inputProfileId, setInputProfileId] = useState(0);
  const [inputPwdConfirm, setInputPwdConfirm] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [signupError, setSignupError] = useState("");
  const [agreements, setAgreements] = useState({});

  const nav = useNavigate();
  const { state } = useLocation();

  const isEmail = EMAIL_REGEX.test(inputEmail);
  const isPwd = PWD_REGEX.test(inputPwd);
  const isProfileId = inputProfileId >= 1 && inputProfileId <= 5;
  const isPwdConfirm =
    inputPwdConfirm.length > 0 && inputPwd === inputPwdConfirm;

  const selectProfile = (profileId) => {
    setInputProfileId(profileId);
  };

  const isEmailOk = emailStatus === "available";
  const isNicknameOk = nickname.status === "available";
  const isAllValid =
    isEmailOk && isNicknameOk && isPwd && isPwdConfirm && isProfileId &&
    Boolean(agreements.termsVersion && agreements.privacyVersion);
  const emailMessage =
    inputEmail && !isEmail
      ? "이메일 형식이 올바르지 않습니다."
      : availabilityMessage(
          emailStatus,
          "사용 가능한 이메일입니다.",
          "이미 가입된 이메일입니다."
        );

  const onSubmit = async (e) => {
    e.preventDefault();
    if (!showEmailForm || !isAllValid || isSubmitting) return;

    setIsSubmitting(true);
    setSignupError("");
    try {
      const response = await AxiosApi.memberSignup(
        inputEmail,
        inputPwd,
        inputProfileId,
        nickname.value.trim(),
        agreements
      );
      if (response.data === true) {
        nav("/login", { replace: true, state });
      } else {
        setSignupError("회원가입에 실패했습니다. 잠시 후 다시 시도해주세요.");
      }
    } catch (error) {
      if (error.response?.status === 409) {
        nickname.markDuplicate();
      } else {
        setSignupError("회원가입에 실패했습니다. 잠시 후 다시 시도해주세요.");
      }
    } finally {
      setIsSubmitting(false);
    }
  };

  const kakaoSignUp = () => {
    rememberSocialLoginReturn(state);
    window.location.href = "/oauth2/authorization/kakao";
  };

  const googleSignUp = () => {
    rememberSocialLoginReturn(state);
    window.location.href = "/oauth2/authorization/google";
  };

  const naverSignUp = () => {
    rememberSocialLoginReturn(state);
    window.location.href = "/oauth2/authorization/naver";
  };

  return (
    <TravelAuthLayout>
      <SignupForm onSubmit={onSubmit}>
        <Title>{showEmailForm ? "이메일로 가입하기" : "회원가입"}</Title>

        {showEmailForm ? (
          <>
            <Label htmlFor="signup-email">이메일</Label>
            <Field>
              <Input
                id="signup-email"
                aria-describedby="signup-email-message"
                type="email"
                value={inputEmail}
                placeholder="이메일을 입력해주세요"
                onChange={(e) => setInputEmail(e.target.value.trim())}
              />
              <Message
                id="signup-email-message"
                aria-live="polite"
                aria-busy={emailStatus === "checking"}
                $valid={isEmailOk}
              >
                {emailMessage}
              </Message>
            </Field>

            <NicknameField
              id="signup-nickname"
              field={nickname}
              disabled={isSubmitting}
            />

            <Label>비밀번호</Label>
            <Field>
              <Input
                type="password"
                value={inputPwd}
                placeholder="비밀번호를 입력해주세요"
                onChange={(e) => setInputPwd(e.target.value)}
              />
              <Message $valid={isPwd}>
                {inputPwd &&
                  (isPwd
                    ? "사용 가능한 비밀번호입니다."
                    : "영문, 숫자, 특수문자 포함 8~20자로 입력하세요.")}
              </Message>
            </Field>

            <Label>비밀번호 확인</Label>
            <Field>
              <Input
                type="password"
                value={inputPwdConfirm}
                placeholder="비밀번호를 한 번 더 입력해주세요"
                onChange={(e) => setInputPwdConfirm(e.target.value)}
              />
              <Message $valid={isPwdConfirm}>
                {inputPwdConfirm &&
                  (isPwdConfirm
                    ? "비밀번호가 일치합니다."
                    : "비밀번호가 일치하지 않습니다.")}
              </Message>
            </Field>

            <Label>프로필</Label>
            <ProfileChoice
              onSelect={selectProfile}
              selectedId={inputProfileId}
            />

            <SignupAgreements
              value={agreements}
              onChange={setAgreements}
              disabled={isSubmitting}
            />

            <FormFeedback>{signupError}</FormFeedback>
            <Button type="submit" enabled={isAllValid && !isSubmitting}>
              {isSubmitting ? "가입 중…" : "가입하기"}
            </Button>

            <BackButton
              type="button"
              disabled={isSubmitting}
              onClick={() => {
                setSignupError("");
                setShowEmailForm(false);
              }}
            >
              ← 가입 방식 다시 선택
            </BackButton>
          </>
        ) : (
          <>
            <KakaoButton onClick={kakaoSignUp}>카카오 회원가입</KakaoButton>

            <GoogleButton onClick={googleSignUp}>구글 회원가입</GoogleButton>

            <NaverButton onClick={naverSignUp}>네이버 회원가입</NaverButton>

            <AuthDivider />

            <Button
              type="button"
              enabled
              onClick={() => setShowEmailForm(true)}
            >
              이메일로 가입하기
            </Button>
          </>
        )}

        <LoginLink to="/login" state={state}>
          이미 계정이 있나요? 로그인
        </LoginLink>
      </SignupForm>
    </TravelAuthLayout>
  );
};

export default SignUp;
