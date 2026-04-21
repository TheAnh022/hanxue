package com.example.hanhoc.ui.conversation

import androidx.lifecycle.ViewModel
import androidx.lifecycle.viewModelScope
import com.example.hanhoc.data.remote.dto.ScenarioDto
import com.example.hanhoc.data.repository.ConversationRepository
import com.example.hanhoc.domain.UiResult
import com.example.hanhoc.domain.runCatchingNetwork
import dagger.hilt.android.lifecycle.HiltViewModel
import kotlinx.coroutines.flow.MutableStateFlow
import kotlinx.coroutines.flow.StateFlow
import kotlinx.coroutines.flow.asStateFlow
import kotlinx.coroutines.launch
import javax.inject.Inject

@HiltViewModel
class ConversationListViewModel @Inject constructor(
    private val repo: ConversationRepository,
) : ViewModel() {
    private val _scenarios = MutableStateFlow<UiResult<List<ScenarioDto>>>(UiResult.Idle)
    val scenarios: StateFlow<UiResult<List<ScenarioDto>>> = _scenarios.asStateFlow()

    init { load() }

    fun load() {
        _scenarios.value = UiResult.Loading
        viewModelScope.launch {
            _scenarios.value = runCatchingNetwork { repo.scenarios() }
        }
    }
}
