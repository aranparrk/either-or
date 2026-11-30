package com.eitheror.backend.security;

import com.eitheror.backend.constant.SocialProvider;
import com.eitheror.backend.dto.PendingSocialLogin;
import com.eitheror.backend.entity.Member;
import com.eitheror.backend.service.SocialAuthService;
import org.junit.jupiter.params.ParameterizedTest;
import org.junit.jupiter.params.provider.CsvSource;
import org.springframework.mock.web.MockHttpServletRequest;
import org.springframework.mock.web.MockHttpServletResponse;
import org.springframework.security.core.authority.SimpleGrantedAuthority;
import org.springframework.security.oauth2.client.authentication.OAuth2AuthenticationToken;
import org.springframework.security.oauth2.core.user.DefaultOAuth2User;

import java.io.IOException;
import java.util.List;
import java.util.Map;
import java.util.Optional;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.mockito.Mockito.mock;
import static org.mockito.Mockito.when;

class OAuth2LoginSuccessHandlerTests {
    @ParameterizedTest
    @CsvSource({"http://localhost:5173, http://localhost:5173/oauth", "/, /oauth"})
    void sendsSignupAndLoginToTheConfiguredFrontend(String frontendUrl, String oauthUrl) throws IOException {
        var socialAuthService = mock(SocialAuthService.class);
        var handler = new OAuth2LoginSuccessHandler(socialAuthService, frontendUrl);
        var user = new DefaultOAuth2User(
                List.of(new SimpleGrantedAuthority("ROLE_USER")), Map.of("id", "test-user"), "id"
        );
        var authentication = new OAuth2AuthenticationToken(user, user.getAuthorities(), "kakao");

        var signupResponse = new MockHttpServletResponse();
        handler.onAuthenticationSuccess(new MockHttpServletRequest(), signupResponse, authentication);
        assertEquals(oauthUrl + "/signup", signupResponse.getRedirectedUrl());

        var member = new Member();
        member.setMemberId(1L);
        when(socialAuthService.findSocialMember(SocialProvider.KAKAO, "test-user"))
                .thenReturn(Optional.of(member));

        var loginRequest = new MockHttpServletRequest();
        var loginResponse = new MockHttpServletResponse();
        handler.onAuthenticationSuccess(loginRequest, loginResponse, authentication);
        var pending = (PendingSocialLogin) loginRequest.getSession().getAttribute("PENDING_SOCIAL_LOGIN");
        assertEquals(oauthUrl + "/callback?code=" + pending.code(), loginResponse.getRedirectedUrl());
    }
}
