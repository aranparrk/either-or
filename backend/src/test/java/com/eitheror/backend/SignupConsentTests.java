package com.eitheror.backend;

import com.eitheror.backend.constant.SocialProvider;
import com.eitheror.backend.dto.PendingSocialSignup;
import com.jayway.jsonpath.JsonPath;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.boot.webmvc.test.autoconfigure.AutoConfigureMockMvc;
import org.springframework.http.MediaType;
import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.mock.web.MockHttpSession;
import org.springframework.test.web.servlet.MockMvc;
import org.springframework.test.web.servlet.ResultActions;
import org.springframework.transaction.annotation.Transactional;

import java.time.Instant;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertNotNull;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.post;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.content;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

@SpringBootTest
@AutoConfigureMockMvc
@Transactional
class SignupConsentTests {
    private static final String EMAIL_SIGNUP = """
            {"email":"consent-test@example.test","pwd":"Password1!","nickname":"consent_email","profileId":1%s}
            """;
    private static final String SOCIAL_SIGNUP = """
            {"nickname":"consent_social","profileId":1%s}
            """;
    private static final String CURRENT_CONSENT = """
            ,"termsVersion":"1.0","privacyVersion":"1.0"
            """;

    @Autowired
    private MockMvc mvc;

    @Autowired
    private JdbcTemplate jdbc;

    @Test
    void emailSignupRequiresBothAgreements() throws Exception {
        emailSignup(EMAIL_SIGNUP.formatted(",\"termsVersion\":\"1.0\""))
                .andExpect(status().isBadRequest());
        assertNoMember("consent_email");
    }

    @Test
    void emailSignupStoresConsent() throws Exception {
        emailSignup(EMAIL_SIGNUP.formatted(CURRENT_CONSENT))
                .andExpect(status().isOk())
                .andExpect(content().string("true"));
        assertConsentStored("consent_email");
    }

    @Test
    void socialSignupRejectsAnOutdatedAgreement() throws Exception {
        socialSignup(SOCIAL_SIGNUP.formatted(",\"termsVersion\":\"0.9\",\"privacyVersion\":\"1.0\""))
                .andExpect(status().isBadRequest());
        assertNoMember("consent_social");
    }

    @Test
    void socialSignupStoresConsent() throws Exception {
        socialSignup(SOCIAL_SIGNUP.formatted(CURRENT_CONSENT))
                .andExpect(status().isOk());
        assertConsentStored("consent_social");
    }

    private ResultActions emailSignup(String body) throws Exception {
        return mvc.perform(post("/api/auth/signup").contentType(MediaType.APPLICATION_JSON).content(body));
    }

    private ResultActions socialSignup(String body) throws Exception {
        var session = new MockHttpSession();
        session.setAttribute("PENDING_SOCIAL_SIGNUP",
                new PendingSocialSignup(SocialProvider.KAKAO, "consent-test", Instant.now().plusSeconds(60)));
        String csrf = mvc.perform(get("/api/auth/social/csrf").session(session))
                .andExpect(status().isOk()).andReturn().getResponse().getContentAsString();
        return mvc.perform(post("/api/auth/social/signup")
                .session(session)
                .header(JsonPath.<String>read(csrf, "$.headerName"), JsonPath.<String>read(csrf, "$.token"))
                .contentType(MediaType.APPLICATION_JSON)
                .content(body));
    }

    private void assertNoMember(String nickname) {
        assertEquals(0, jdbc.queryForObject(
                "SELECT COUNT(*) FROM member WHERE nickname = ?", Integer.class, nickname));
    }

    private void assertConsentStored(String nickname) {
        var consent = jdbc.queryForMap("""
                SELECT terms_version, privacy_version, signup_consented_at FROM member WHERE nickname = ?
                """, nickname);
        assertEquals("1.0", consent.get("terms_version"));
        assertEquals("1.0", consent.get("privacy_version"));
        assertNotNull(consent.get("signup_consented_at"));
    }
}
