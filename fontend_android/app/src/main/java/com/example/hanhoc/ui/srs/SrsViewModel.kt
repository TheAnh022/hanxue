package com.example.hanhoc.ui.srs

import androidx.lifecycle.ViewModel
import androidx.lifecycle.viewModelScope
import com.example.hanhoc.data.remote.dto.SrsCardDto
import com.example.hanhoc.data.repository.SrsRepository
import com.example.hanhoc.domain.UiResult
import com.example.hanhoc.domain.runCatchingNetwork
import dagger.hilt.android.lifecycle.HiltViewModel
import kotlinx.coroutines.flow.MutableStateFlow
import kotlinx.coroutines.flow.StateFlow
import kotlinx.coroutines.flow.asStateFlow
import kotlinx.coroutines.launch
import javax.inject.Inject

@HiltViewModel
class SrsViewModel @Inject constructor(private val repo: SrsRepository) : ViewModel() {
    private val _cards = MutableStateFlow<UiResult<List<SrsCardDto>>>(UiResult.Idle)
    val cards: StateFlow<UiResult<List<SrsCardDto>>> = _cards.asStateFlow()

    private val _flipped = MutableStateFlow(false)
    val flipped: StateFlow<Boolean> = _flipped.asStateFlow()

    init { load() }

    fun load() {
        _state(UiResult.Loading)
        viewModelScope.launch {
            _cards.value = runCatchingNetwork { repo.due(20) }
            _flipped.value = false
        }
    }

    fun flip() { _flipped.value = !_flipped.value }

    fun review(cardId: String, ease: Int) {
        viewModelScope.launch {
            runCatching { repo.review(cardId, ease) }
            val current = (_cards.value as? UiResult.Success)?.data.orEmpty()
            _cards.value = UiResult.Success(current.drop(1))
            _flipped.value = false
        }
    }

    private fun _state(v: UiResult<List<SrsCardDto>>) { _cards.value = v }
}
