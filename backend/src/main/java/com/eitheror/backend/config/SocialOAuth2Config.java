package com.eitheror.backend.config;

import org.springframework.beans.factory.annotation.Value;
import org.springframework.boot.context.properties.EnableConfigurationProperties;
import org.springframework.boot.security.oauth2.client.autoconfigure.OAuth2ClientProperties;
import org.springframework.boot.security.oauth2.client.autoconfigure.OAuth2ClientPropertiesMapper;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;
import org.springframework.security.oauth2.client.endpoint.RestClientAuthorizationCodeTokenResponseClient;
import org.springframework.security.oauth2.client.registration.ClientRegistration;
import org.springframework.security.oauth2.client.registration.InMemoryClientRegistrationRepository;
import org.springframework.security.oauth2.client.userinfo.DefaultOAuth2UserService;
import org.springframework.security.oauth2.core.AuthorizationGrantType;
import org.springframework.security.oauth2.core.ClientAuthenticationMethod;
import org.springframework.security.oauth2.core.OAuth2AuthenticationException;
import org.springframework.security.oauth2.core.OAuth2Error;
import org.springframework.security.oauth2.core.endpoint.OAuth2ParameterNames;
import org.springframework.util.LinkedMultiValueMap;

import java.util.List;
import java.util.Map;

@Configuration(proxyBeanMethods = false)
@EnableConfigurationProperties(OAuth2ClientProperties.class)
public class SocialOAuth2Config {
    private static final String NAVER = "naver";

    @Bean
    InMemoryClientRegistrationRepository clientRegistrationRepository(
            OAuth2ClientProperties properties,
            @Value("${naver.client-id:}") String naverClientId,
            @Value("${naver.client-secret:}") String naverClientSecret
    ) {
        var registrations = new OAuth2ClientPropertiesMapper(properties).asClientRegistrations();
        if (!naverClientId.isBlank() && !naverClientSecret.isBlank()) {
            registrations.put(NAVER, ClientRegistration.withRegistrationId(NAVER)
                    .clientId(naverClientId)
                    .clientSecret(naverClientSecret)
                    .clientName("Naver")
                    .clientAuthenticationMethod(ClientAuthenticationMethod.CLIENT_SECRET_POST)
                    .authorizationGrantType(AuthorizationGrantType.AUTHORIZATION_CODE)
                    .redirectUri("{baseUrl}/login/oauth2/code/{registrationId}")
                    .authorizationUri("https://nid.naver.com/oauth2.0/authorize")
                    .tokenUri("https://nid.naver.com/oauth2.0/token")
                    .userInfoUri("https://openapi.naver.com/v1/nid/me")
                    .userNameAttributeName("id")
                    .build());
        }
        return new InMemoryClientRegistrationRepository(List.copyOf(registrations.values()));
    }

    @Bean
    RestClientAuthorizationCodeTokenResponseClient socialTokenClient() {
        var client = new RestClientAuthorizationCodeTokenResponseClient();
        client.addParametersConverter(request -> {
            var parameters = new LinkedMultiValueMap<String, String>();
            if (NAVER.equals(request.getClientRegistration().getRegistrationId())) {
                parameters.add(OAuth2ParameterNames.STATE,
                        request.getAuthorizationExchange().getAuthorizationRequest().getState());
            }
            return parameters;
        });
        return client;
    }

    @Bean
    DefaultOAuth2UserService socialUserService() {
        var service = new DefaultOAuth2UserService();
        service.setAttributesConverter(request -> attributes ->
                NAVER.equals(request.getClientRegistration().getRegistrationId())
                        ? naverAttributes(attributes)
                        : attributes);
        return service;
    }

    private static Map<String, Object> naverAttributes(Map<String, Object> attributes) {
        if ("00".equals(attributes.get("resultcode"))
                && attributes.get("response") instanceof Map<?, ?> profile
                && profile.get("id") instanceof String id
                && !id.isBlank()) {
            return Map.of("id", id);
        }
        throw new OAuth2AuthenticationException(new OAuth2Error("invalid_user_info_response"),
                "네이버 이용자 식별자를 확인할 수 없습니다.");
    }
}
