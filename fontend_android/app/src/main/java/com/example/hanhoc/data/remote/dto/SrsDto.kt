package com.example.hanhoc.data.remote.dto

data class SrsCardDto(
    val id: String,
    val userId: String,
    val vocabId: Int,
    val deckType: String,
    val easeFactor: Double,
    val intervalDays: Int,
    val repetitions: Int,
    val nextReviewAt: String,
    val lastReviewedAt: String?,
    val lapses: Int,
    val vocab: VocabularyDto?,
)

data class ReviewRequest(
    val cardId: String,
    val ease: Int,
    val durationSec: Int? = null,
)

data class ReviewResponse(
    val card: SrsCardDto,
    val xpEarned: Int,
    val newAchievements: List<UserAchievementDto>,
)

data class AddCardRequest(val vocabId: Int)
