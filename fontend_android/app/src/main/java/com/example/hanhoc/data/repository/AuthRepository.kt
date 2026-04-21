package com.example.hanhoc.data.repository

import com.example.hanhoc.data.local.TokenStore
import com.example.hanhoc.data.remote.api.AuthApi
import com.example.hanhoc.data.remote.dto.AuthResponseDto
import com.example.hanhoc.data.remote.dto.LoginRequest
import com.example.hanhoc.data.remote.dto.RefreshRequest
import com.example.hanhoc.data.remote.dto.RegisterRequest
import javax.inject.Inject
import javax.inject.Singleton

@Singleton
class AuthRepository @Inject constructor(
    private val api: AuthApi,
    private val tokenStore: TokenStore,
) {
    val sessionFlow = tokenStore.accessTokenFlow

    suspend fun login(email: String, password: String): AuthResponseDto {
        val res = api.login(LoginRequest(email, password))
        tokenStore.save(res.tokens.accessToken, res.tokens.refreshToken, res.user.id)
        return res
    }

    suspend fun register(email: String, password: String, displayName: String): AuthResponseDto {
        val res = api.register(RegisterRequest(email, password, displayName))
        tokenStore.save(res.tokens.accessToken, res.tokens.refreshToken, res.user.id)
        return res
    }

    suspend fun logout() {
        val refresh = tokenStore.refreshToken()
        if (!refresh.isNullOrBlank()) {
            runCatching { api.logout(RefreshRequest(refresh)) }
        }
        tokenStore.clear()
    }
}
