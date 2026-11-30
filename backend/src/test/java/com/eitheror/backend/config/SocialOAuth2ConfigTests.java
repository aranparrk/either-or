package com.eitheror.backend.config;

import org.junit.jupiter.api.Test;
import org.springframework.boot.security.oauth2.client.autoconfigure.OAuth2ClientProperties;
import org.springframework.http.MediaType;
import org.springframework.http.converter.FormHttpMessageConverter;
import org.springframework.security.oauth2.client.endpoint.OAuth2AuthorizationCodeGrantRequest;
import org.springframework.security.oauth2.client.registration.ClientRegistration;
import org.springframework.security.oauth2.client.userinfo.OAuth2UserRequest;
import org.springframework.security.oauth2.core.OAuth2AccessToken;
import org.springframework.security.oauth2.core.OAuth2AuthenticationException;
import org.springframework.security.oauth2.core.endpoint.OAuth2AuthorizationExchange;
import org.springframework.security.oauth2.core.endpoint.OAuth2AuthorizationRequest;
import org.springframework.security.oauth2.core.endpoint.OAuth2AuthorizationResponse;
import org.springframework.security.oauth2.core.http.converter.OAuth2AccessTokenResponseHttpMessageConverter;
import org.springframework.test.web.client.MockRestServiceServer;
import org.springframework.web.client.RestClient;
import org.springframework.web.client.RestTemplate;

import java.time.Instant;

import static org.hamcrest.Matchers.containsString;
import static org.junit.jupiter.api.Assertions.*;
import static org.springframework.test.web.client.match.MockRestRequestMatchers.content;
import static org.springframework.test.web.client.match.MockRestRequestMatchers.requestTo;
import static org.springframework.test.web.client.response.MockRestResponseCreators.withSuccess;

class SocialOAuth2ConfigTests {
    private final SocialOAuth2Config config = new SocialOAuth2Config();

    @Test
    void enablesNaverOnlyWhenBothCredentialsArePresent() {
        var properties = new OAuth2ClientProperties();
        var google = new OAuth2ClientProperties.Registration();
        google.setClientId("google-client");
        google.setClientSecret("google-secret");
        properties.getRegistration().put("google", google);

        var disabled = config.clientRegistrationRepository(properties, "naver-client", "");
        assertNull(disabled.findByRegistrationId("naver"));
        assertNotNull(disabled.findByRegistrationId("google"));
        assertNotNull(naverRegistration());
    }

    @Test
    void sendsTheSavedStateDuringTokenExchange() {
        var registration = naverRegistration();
        String callback = "http://127.0.0.1:8088/login/oauth2/code/naver";
        var request = OAuth2AuthorizationRequest.authorizationCode()
                .authorizationUri(registration.getProviderDetails().getAuthorizationUri())
                .clientId(registration.getClientId()).redirectUri(callback).state("saved-state").build();
        var response = OAuth2AuthorizationResponse.success("authorization-code")
                .redirectUri(callback).state("saved-state").build();
        var http = RestClient.builder().configureMessageConverters(converters -> {
            converters.addCustomConverter(new FormHttpMessageConverter());
            converters.addCustomConverter(new OAuth2AccessTokenResponseHttpMessageConverter());
        });
        var server = MockRestServiceServer.bindTo(http).build();
        server.expect(requestTo(registration.getProviderDetails().getTokenUri()))
                .andExpect(content().string(containsString("state=saved-state")))
                .andRespond(withSuccess("""
                        {"access_token":"test-token","token_type":"bearer","expires_in":"3600"}
                        """, MediaType.APPLICATION_JSON));

        var client = config.socialTokenClient();
        client.setRestClient(http.build());
        var grant = new OAuth2AuthorizationCodeGrantRequest(registration, new OAuth2AuthorizationExchange(request, response));
        assertEquals("test-token", client.getTokenResponse(grant).getAccessToken().getTokenValue());
        server.verify();
    }

    @Test
    void usesTheNestedUserIdAndRejectsAMissingId() {
        var registration = naverRegistration();
        var http = new RestTemplate();
        var server = MockRestServiceServer.bindTo(http).build();
        String profileUrl = registration.getProviderDetails().getUserInfoEndpoint().getUri();
        server.expect(requestTo(profileUrl)).andRespond(withSuccess("""
                {"resultcode":"00","response":{"id":"stable-id","nickname":"Optional nickname"}}
                """, MediaType.APPLICATION_JSON));
        server.expect(requestTo(profileUrl)).andRespond(withSuccess("""
                {"resultcode":"00","response":{"nickname":"No identifier"}}
                """, MediaType.APPLICATION_JSON));

        var service = config.socialUserService();
        service.setRestOperations(http);
        var now = Instant.now();
        var token = new OAuth2AccessToken(OAuth2AccessToken.TokenType.BEARER, "test-token", now, now.plusSeconds(60));
        var request = new OAuth2UserRequest(registration, token);
        assertEquals("stable-id", service.loadUser(request).getName());
        assertThrows(OAuth2AuthenticationException.class, () -> service.loadUser(request));
        server.verify();
    }

    private ClientRegistration naverRegistration() {
        return config.clientRegistrationRepository(new OAuth2ClientProperties(), "naver-client", "naver-secret")
                .findByRegistrationId("naver");
    }
}
