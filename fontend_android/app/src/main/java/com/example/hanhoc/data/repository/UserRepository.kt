package com.example.hanhoc.data.repository

import com.example.hanhoc.data.remote.api.UserApi
import com.example.hanhoc.data.remote.dto.ProgressDto
import com.example.hanhoc.data.remote.dto.UpdateProfileRequest
import com.example.hanhoc.data.remote.dto.UserAchievementDto
import com.example.hanhoc.data.remote.dto.UserMeDto
import javax.inject.Inject
import javax.inject.Singleton

@Singleton
class UserRepository @Inject constructor(private val api: UserApi) {
    suspend fun me(): UserMeDto = api.me()
    suspend fun updateProfile(req: UpdateProfileRequest): UserMeDto = api.updateProfile(req)
    suspend fun progress(): ProgressDto = api.progress()
    suspend fun achievements(): List<UserAchievementDto> = api.achievements().items
}
