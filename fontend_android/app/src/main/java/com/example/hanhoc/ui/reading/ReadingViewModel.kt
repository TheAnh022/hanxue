package com.example.hanhoc.ui.reading

import androidx.lifecycle.ViewModel
import androidx.lifecycle.viewModelScope
import com.example.hanhoc.data.remote.dto.ArticleSummaryDto
import com.example.hanhoc.data.repository.ReadingRepository
import com.example.hanhoc.domain.UiResult
import com.example.hanhoc.domain.runCatchingNetwork
import dagger.hilt.android.lifecycle.HiltViewModel
import kotlinx.coroutines.flow.MutableStateFlow
import kotlinx.coroutines.flow.StateFlow
import kotlinx.coroutines.flow.asStateFlow
import kotlinx.coroutines.launch
import javax.inject.Inject

@HiltViewModel
class ReadingViewModel @Inject constructor(private val repo: ReadingRepository) : ViewModel() {
    private val _articles = MutableStateFlow<UiResult<List<ArticleSummaryDto>>>(UiResult.Idle)
    val articles: StateFlow<UiResult<List<ArticleSummaryDto>>> = _articles.asStateFlow()

    init { load() }

    fun load() {
        _articles.value = UiResult.Loading
        viewModelScope.launch {
            _articles.value = runCatchingNetwork { repo.list().items }
        }
    }
}
