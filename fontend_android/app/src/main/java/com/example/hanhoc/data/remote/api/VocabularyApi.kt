package com.example.hanhoc.data.remote.api

import com.example.hanhoc.data.remote.dto.PagedResponse
import com.example.hanhoc.data.remote.dto.VocabularyDto
import retrofit2.http.GET
import retrofit2.http.Path
import retrofit2.http.Query

interface VocabularyApi {
    @GET("vocabulary")
    suspend fun list(
        @Query("hsk") hsk: Int? = null,
        @Query("q") q: String? = null,
        @Query("page") page: Int = 1,
        @Query("pageSize") pageSize: Int = 20,
    ): PagedResponse<VocabularyDto>

    @GET("vocabulary/{id}")
    suspend fun detail(@Path("id") id: Int): VocabularyDto
}
