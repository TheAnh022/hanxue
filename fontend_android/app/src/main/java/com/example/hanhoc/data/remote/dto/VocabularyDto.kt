package com.example.hanhoc.data.remote.dto

data class VocabularyDto(
    val id: Int,
    val hanzi: String,
    val traditionalHanzi: String?,
    val pinyin: String,
    val meaningVi: String,
    val meaningEn: String?,
    val hskLevel: Int,
    val tocflLevel: Int?,
    val audioUrl: String?,
    val frequencyRank: Int?,
)

data class PagedResponse<T>(
    val items: List<T>,
    val page: Int,
    val pageSize: Int,
    val total: Int,
)
