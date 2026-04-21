package com.example.hanhoc.data.remote.dto

data class ArticleSummaryDto(
    val id: Int,
    val titleVi: String,
    val hskLevel: Int,
    val tocflLevel: Int?,
    val topic: String,
    val createdAt: String,
)

data class QuizDto(
    val id: Int,
    val questionVi: String,
    val options: List<String>,
)

data class ArticleDetailDto(
    val id: Int,
    val titleVi: String,
    val content: String,
    val translation: String?,
    val hskLevel: Int,
    val tocflLevel: Int?,
    val topic: String,
    val audioUrl: String?,
    val quizzes: List<QuizDto>,
)

data class PagedMeta(
    val total: Int,
    val page: Int,
    val limit: Int,
    val totalPages: Int,
)

data class ReadingListResponse(
    val items: List<ArticleSummaryDto>,
    val meta: PagedMeta,
)

data class QuizAnswer(val quizId: Int, val answer: String)
data class SubmitQuizRequest(val answers: List<QuizAnswer>)

data class QuizResultItem(
    val quizId: Int,
    val questionVi: String,
    val userAnswer: String?,
    val correctOption: String,
    val isCorrect: Boolean,
    val explanationVi: String?,
)

data class SubmitQuizResponse(
    val totalQuestions: Int,
    val correctCount: Int,
    val xpEarned: Int,
    val results: List<QuizResultItem>,
)
