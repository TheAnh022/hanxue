package com.example.hanhoc.ui.home

import androidx.lifecycle.ViewModel
import androidx.lifecycle.viewModelScope
import com.example.hanhoc.data.remote.dto.ProgressDto
import com.example.hanhoc.data.remote.dto.UserMeDto
import com.example.hanhoc.data.repository.UserRepository
import com.example.hanhoc.domain.UiResult
import com.example.hanhoc.domain.runCatchingNetwork
import dagger.hilt.android.lifecycle.HiltViewModel
import kotlinx.coroutines.flow.MutableStateFlow
import kotlinx.coroutines.flow.StateFlow
import kotlinx.coroutines.flow.asStateFlow
import kotlinx.coroutines.launch
import javax.inject.Inject

data class HomeData(val me: UserMeDto, val progress: ProgressDto)

@HiltViewModel
class HomeViewModel @Inject constructor(
    private val userRepo: UserRepository,
) : ViewModel() {

    private val _state = MutableStateFlow<UiResult<HomeData>>(UiResult.Idle)
    val state: StateFlow<UiResult<HomeData>> = _state.asStateFlow()

    init { load() }

    fun load() {
        _state.value = UiResult.Loading
        viewModelScope.launch {
            _state.value = runCatchingNetwork {
                HomeData(userRepo.me(), userRepo.progress())
            }
        }
    }
}
