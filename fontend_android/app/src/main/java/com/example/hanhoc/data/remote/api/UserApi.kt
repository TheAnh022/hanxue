package com.example.hanhoc.data.remote.api

import com.example.hanhoc.data.remote.dto.ListResponse
import com.example.hanhoc.data.remote.dto.ProgressDto
import com.example.hanhoc.data.remote.dto.UpdateProfileRequest
import com.example.hanhoc.data.remote.dto.UserAchievementDto
import com.example.hanhoc.data.remote.dto.UserMeDto
import retrofit2.http.Body
import retrofit2.http.GET
import retrofit2.http.PATCH

interface UserApi {
    @GET("user/me")
    suspend fun me(): UserMeDto

    @PATCH("user/me")
    suspend fun updateProfile(@Body body: UpdateProfileRequest): UserMeDto

    @GET("user/progress")
    suspend fun progress(): ProgressDto

    @GET("user/achievements")
    suspend fun achievements(): ListResponse<UserAchievementDto>
}
