package com.example.hanhoc.data.remote.api

import com.example.hanhoc.data.remote.dto.AuthResponseDto
import com.example.hanhoc.data.remote.dto.AuthTokensDto
import com.example.hanhoc.data.remote.dto.LoginRequest
import com.example.hanhoc.data.remote.dto.RefreshRequest
import com.example.hanhoc.data.remote.dto.RegisterRequest
import retrofit2.http.Body
import retrofit2.http.POST

interface AuthApi {
    @POST("auth/register")
    suspend fun register(@Body body: RegisterRequest): AuthResponseDto

    @POST("auth/login")
    suspend fun login(@Body body: LoginRequest): AuthResponseDto

    @POST("auth/refresh")
    suspend fun refresh(@Body body: RefreshRequest): AuthTokensDto

    @POST("auth/logout")
    suspend fun logout(@Body body: RefreshRequest)
}
