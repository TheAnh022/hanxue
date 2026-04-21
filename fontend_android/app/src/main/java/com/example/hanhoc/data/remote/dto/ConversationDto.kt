package com.example.hanhoc.data.remote.dto

data class ScenarioDto(
    val id: Int,
    val slug: String,
    val nameVi: String,
    val descVi: String,
    val personaName: String,
    val personaDesc: String,
    val minHsk: Int,
    val maxHsk: Int,
)

data class StartConversationRequest(val scenarioSlug: String)

data class StartConversationResponse(
    val sessionId: String,
    val scenario: ScenarioDto,
    val hskLevel: Int,
    val startedAt: String,
)

data class SendMessageRequest(
    val content: String,
    val hintRequested: Boolean? = null,
)

data class CorrectionDto(
    val original: String?,
    val corrected: String?,
    val explanation_vi: String?,
    val grammar_point: String?,
)

data class AiReplyDto(
    val reply: String,
    val pinyin: String?,
    val translation_vi: String?,
    val corrections: List<CorrectionDto>?,
    val hint: String?,
)

data class SendMessageResponse(
    val reply: AiReplyDto,
    val xpEarned: Int,
)
