package com.example.hanhoc.data.repository

import com.example.hanhoc.data.remote.api.SrsApi
import com.example.hanhoc.data.remote.dto.AddCardRequest
import com.example.hanhoc.data.remote.dto.ReviewRequest
import com.example.hanhoc.data.remote.dto.ReviewResponse
import com.example.hanhoc.data.remote.dto.SrsCardDto
import javax.inject.Inject
import javax.inject.Singleton

@Singleton
class SrsRepository @Inject constructor(private val api: SrsApi) {
    suspend fun due(limit: Int = 20): List<SrsCardDto> = api.due(limit).items
    suspend fun review(cardId: String, ease: Int, durationSec: Int? = null): ReviewResponse =
        api.review(ReviewRequest(cardId, ease, durationSec))
    suspend fun addCard(vocabId: Int): SrsCardDto = api.addCard(AddCardRequest(vocabId))
}
