package com.example.hanhoc.data.repository

import com.example.hanhoc.data.remote.api.VocabularyApi
import com.example.hanhoc.data.remote.dto.PagedResponse
import com.example.hanhoc.data.remote.dto.VocabularyDto
import javax.inject.Inject
import javax.inject.Singleton

@Singleton
class VocabularyRepository @Inject constructor(private val api: VocabularyApi) {
    suspend fun list(hsk: Int? = null, q: String? = null, page: Int = 1, pageSize: Int = 20)
        : PagedResponse<VocabularyDto> = api.list(hsk, q, page, pageSize)
    suspend fun detail(id: Int): VocabularyDto = api.detail(id)
}
