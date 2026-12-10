package com.systemicr2.footballclubmanagementapi.controller; // Ajusta a tu paquete


import com.systemicr2.footballclubmanagementapi.config.JwtRequestFilter;
import com.systemicr2.footballclubmanagementapi.model.Callup;
import com.systemicr2.footballclubmanagementapi.service.CallupService;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.autoconfigure.web.servlet.AutoConfigureMockMvc;
import org.springframework.boot.test.autoconfigure.web.servlet.WebMvcTest;
import org.springframework.boot.test.mock.mockito.MockBean;
import org.springframework.test.web.servlet.MockMvc;

import static org.mockito.Mockito.when;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.post;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

@WebMvcTest(CallupController.class)
@AutoConfigureMockMvc(addFilters = false)
class CallupControllerTest {

    @Autowired
    private MockMvc mockMvc;

    @MockBean
    private CallupService callupService;

    @MockBean
    private JwtRequestFilter jwtRequestFilter;

    @Test
    void shouldReturn201WhenCallingAddPlayerEndpoint() throws Exception {
        when(callupService.addPlayerToMatch(1L, 2L, true, 90)).thenReturn(new Callup());

        mockMvc.perform(post("/api/callups")
                        .param("matchId", "1")
                        .param("playerId", "2")
                        .param("isStarter", "true")
                        .param("minutesPlayed", "90"))
                .andExpect(status().isCreated());
    }
}
