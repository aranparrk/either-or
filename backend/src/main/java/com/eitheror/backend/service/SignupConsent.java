package com.eitheror.backend.service;

import com.eitheror.backend.entity.Member;
import org.springframework.http.HttpStatus;
import org.springframework.web.server.ResponseStatusException;

import java.time.Instant;

final class SignupConsent {
    // Keep these versions in sync with the copy shown in SignupAgreements.jsx.
    private static final String TERMS_VERSION = "1.0";
    private static final String PRIVACY_VERSION = "1.0";

    private SignupConsent() {
    }

    static void record(Member member, String termsVersion, String privacyVersion) {
        if (!TERMS_VERSION.equals(termsVersion) || !PRIVACY_VERSION.equals(privacyVersion)) {
            throw new ResponseStatusException(
                    HttpStatus.BAD_REQUEST,
                    "현재 서비스 이용약관과 개인정보 수집·이용에 모두 동의해 주세요."
            );
        }

        member.setTermsVersion(termsVersion);
        member.setPrivacyVersion(privacyVersion);
        member.setSignupConsentedAt(Instant.now());
    }
}
