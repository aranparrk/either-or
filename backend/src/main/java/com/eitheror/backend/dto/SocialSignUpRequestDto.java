package com.eitheror.backend.dto;

public record SocialSignUpRequestDto(
        Integer profileId,
        String nickname,
        String termsVersion,
        String privacyVersion
) {
}
