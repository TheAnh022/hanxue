package com.example.hanhoc.data.repository

import com.example.hanhoc.data.remote.api.ReadingApi
import com.example.hanhoc.data.remote.dto.ArticleDetailDto
import com.example.hanhoc.data.remote.dto.ReadingListResponse
import com.example.hanhoc.data.remote.dto.SubmitQuizRequest
import com.example.hanhoc.data.remote.dto.SubmitQuizResponse
import javax.inject.Inject
import javax.inject.Singleton

@Singleton
class ReadingRepository @Inject constructor(private val api: ReadingApi) {
    suspend fun list(hsk: Int? = null, page: Int = 1, limit: Int = 10): ReadingListResponse =
        api.list(hsk = hsk, page = page, limit = limit)
    suspend fun detail(id: Int): ArticleDetailDto = api.detail(id)
    suspend fun submit(id: Int, req: SubmitQuizRequest): SubmitQuizResponse = api.submit(id, req)
}
