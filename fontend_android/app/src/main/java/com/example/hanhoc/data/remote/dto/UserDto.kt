package com.example.hanhoc.data.remote.dto

data class UserMeDto(
    val id: String,
    val email: String,
    val displayName: String,
    val avatarUrl: String?,
    val hskLevel: Int,
    val tocflLevel: Int,
    val characterPreference: String,
    val totalXp: Int,
    val currentStreak: Int,
    val longestStreak: Int,
    val dailyGoalMinutes: Int,
    val lastActiveAt: String,
    val createdAt: String,
)

data class UpdateProfileRequest(
    val displayName: String? = null,
    val hskLevel: Int? = null,
    val tocflLevel: Int? = null,
    val characterPreference: String? = null,
    val dailyGoalMinutes: Int? = null,
    val avatarUrl: String? = null,
)

data class ProgressUserDto(
    val id: String,
    val displayName: String,
    val hskLevel: Int,
    val totalXp: Int,
    val currentStreak: Int,
    val longestStreak: Int,
    val dailyGoalMinutes: Int,
)

data class WeeklyEntryDto(
    val date: String? = null,
    val minutesStudied: Double = 0.0,
    val xpEarned: Int = 0,
)

data class ProgressDto(
    val user: ProgressUserDto,
    val totalCards: Int = 0,
    val masteredCards: Int = 0,
    val dueCount: Int = 0,
    val weekly: List<WeeklyEntryDto> = emptyList(),
)

data class AchievementDto(
    val id: Int,
    val code: String,
    val nameVi: String,
    val descVi: String,
    val iconUrl: String?,
    val xpReward: Int,
)

data class UserAchievementDto(
    val id: String,
    val achievementId: Int,
    val earnedAt: String,
    val achievement: AchievementDto,
)

data class ListResponse<T>(val items: List<T>)
