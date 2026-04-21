package com.example.hanhoc.data.remote.dto

import com.google.gson.annotations.SerializedName

data class AuthTokensDto(
    val accessToken: String,
    val refreshToken: String,
)

data class PublicUserDto(
    val id: String,
    val email: String,
    val displayName: String,
    val avatarUrl: String?,
    val hskLevel: Int,
    val totalXp: Int,
    val currentStreak: Int,
    val longestStreak: Int,
    val dailyGoalMinutes: Int,
)

data class AuthResponseDto(
    val user: PublicUserDto,
    val tokens: AuthTokensDto,
)

data class LoginRequest(val email: String, val password: String)

data class RegisterRequest(
    val email: String,
    val password: String,
    val displayName: String,
)

data class RefreshRequest(@SerializedName("refreshToken") val refreshToken: String)
