package com.example.hanhoc.data.remote.api

import com.example.hanhoc.data.remote.dto.ArticleDetailDto
import com.example.hanhoc.data.remote.dto.ReadingListResponse
import com.example.hanhoc.data.remote.dto.SubmitQuizRequest
import com.example.hanhoc.data.remote.dto.SubmitQuizResponse
import retrofit2.http.Body
import retrofit2.http.GET
import retrofit2.http.POST
import retrofit2.http.Path
import retrofit2.http.Query

interface ReadingApi {
    @GET("reading")
    suspend fun list(
        @Query("hsk") hsk: Int? = null,
        @Query("tocfl") tocfl: Int? = null,
        @Query("topic") topic: String? = null,
        @Query("page") page: Int = 1,
        @Query("limit") limit: Int = 10,
    ): ReadingListResponse

    @GET("reading/{id}")
    suspend fun detail(@Path("id") id: Int): ArticleDetailDto

    @POST("reading/{id}/submit")
    suspend fun submit(
        @Path("id") id: Int,
        @Body body: SubmitQuizRequest,
    ): SubmitQuizResponse
}
