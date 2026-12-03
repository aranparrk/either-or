import styled from "styled-components";

const AgreementFields = styled.fieldset`
  min-width: 0;
  margin: 12px 0 0;
  padding: 10px 12px;
  border: 1px solid var(--border-color);
  border-radius: 8px;
  color: var(--text-color);
  font-size: 14px;

  legend {
    padding: 0 4px;
    font-weight: 600;
  }

  label {
    display: flex;
    align-items: flex-start;
    gap: 8px;
    padding: 4px 0;
    line-height: 1.5;
  }

  input {
    flex: none;
    width: 16px;
    height: 16px;
    margin: 2px 0 0;
    accent-color: var(--accent-bg);
  }

  > div + div {
    margin-top: 8px;
  }

  summary {
    width: fit-content;
    padding: 4px 0;
    color: var(--muted-text-color);
    font-size: 13px;
    cursor: pointer;
  }

  summary:focus-visible {
    outline: 2px solid var(--focus-color);
    outline-offset: 2px;
  }

  p {
    margin: 6px 0;
    line-height: 1.6;
    overflow-wrap: anywhere;
  }
`;

// Keep these versions in sync with the server's SignupConsent.
const agreements = [
  {
    field: "termsVersion",
    version: "1.0",
    title: "서비스 이용약관",
    content: [
      "양자택일은 여행지에 관한 투표와 댓글을 공유하고 여행지 추천을 받을 수 있는 서비스입니다.",
      "회원은 자신의 계정 정보를 안전하게 관리해야 합니다. 다른 사람의 권리를 침해하거나, 개인정보를 무단으로 공개하거나, 도배 등으로 서비스 운영을 방해해서는 안 됩니다.",
      "운영자는 다른 사람의 권리를 침해하거나 서비스 운영을 방해하는 게시물을 숨기거나 삭제할 수 있으며, 위반 정도에 따라 계정 이용을 제한할 수 있습니다.",
      "회원은 마이페이지에서 탈퇴할 수 있습니다. 탈퇴하면 계정과 해당 계정의 투표·댓글 등 서비스 내 활동 기록이 삭제됩니다.",
    ],
  },
  {
    field: "privacyVersion",
    version: "1.0",
    title: "개인정보 수집·이용",
    content: [
      "수집·이용 목적은 회원 가입, 본인 계정의 로그인 처리, 프로필 표시 및 투표·댓글 등 회원 기능 제공입니다.",
      "이메일 가입 시 이메일, 비밀번호, 닉네임, 선택한 기본 프로필을 수집합니다. 비밀번호는 해시값으로 저장합니다.",
      "소셜 가입 시 소셜 로그인 제공자, 해당 제공자의 사용자 식별자, 닉네임, 선택한 기본 프로필을 수집합니다.",
      "가입 정보는 회원 탈퇴 시까지 보유·이용하며, 탈퇴 시 삭제합니다. 법령에 따라 보존해야 하는 정보는 해당 기간 동안 보존합니다.",
      "개인정보 수집·이용에 대한 동의를 거부할 수 있습니다. 동의하지 않으면 회원가입을 완료할 수 없습니다.",
    ],
  },
];

const SignupAgreements = ({ value, onChange, disabled }) => (
  <AgreementFields disabled={disabled}>
    <legend>약관 동의</legend>
    {agreements.map(({ field, version, title, content }) => (
      <div key={field}>
        <label>
          <input
            type="checkbox"
            checked={value[field] === version}
            onChange={(event) => {
              const acceptedVersion = event.target.checked ? version : null;
              onChange((current) => ({ ...current, [field]: acceptedVersion }));
            }}
            required
          />
          <span>[필수] {title} 동의</span>
        </label>
        <details>
          <summary>{title} 전문 보기</summary>
          {content.map((paragraph) => <p key={paragraph}>{paragraph}</p>)}
        </details>
      </div>
    ))}
  </AgreementFields>
);

export default SignupAgreements;
