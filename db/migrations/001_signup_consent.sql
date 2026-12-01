-- 기존 데이터베이스의 either_or 스키마에서 새 백엔드를 시작하기 전에 한 번 실행합니다.
-- 기존 회원은 동의 이력이 없으므로 세 컬럼 모두 NULL로 유지합니다.
ALTER TABLE member
    ADD COLUMN terms_version VARCHAR(32),
    ADD COLUMN privacy_version VARCHAR(32),
    ADD COLUMN signup_consented_at DATETIME(6);
