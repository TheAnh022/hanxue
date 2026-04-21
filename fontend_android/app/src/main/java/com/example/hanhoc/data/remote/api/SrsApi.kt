package com.example.hanhoc.data.remote.api

import com.example.hanhoc.data.remote.dto.AddCardRequest
import com.example.hanhoc.data.remote.dto.ListResponse
import com.example.hanhoc.data.remote.dto.ReviewRequest
import com.example.hanhoc.data.remote.dto.ReviewResponse
import com.example.hanhoc.data.remote.dto.SrsCardDto
import retrofit2.http.Body
import retrofit2.http.GET
import retrofit2.http.POST
import retrofit2.http.Query

interface SrsApi {
    @GET("srs/due")
    suspend fun due(@Query("limit") limit: Int = 20): ListResponse<SrsCardDto>

    @POST("srs/review")
    suspend fun review(@Body body: ReviewRequest): ReviewResponse

    @POST("srs/cards")
    suspend fun addCard(@Body body: AddCardRequest): SrsCardDto
}
