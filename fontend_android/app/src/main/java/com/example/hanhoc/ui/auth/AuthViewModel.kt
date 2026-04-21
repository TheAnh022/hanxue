package com.example.hanhoc.ui.auth

import androidx.lifecycle.ViewModel
import androidx.lifecycle.viewModelScope
import com.example.hanhoc.data.repository.AuthRepository
import com.example.hanhoc.domain.UiResult
import com.example.hanhoc.domain.parseError
import dagger.hilt.android.lifecycle.HiltViewModel
import kotlinx.coroutines.flow.MutableStateFlow
import kotlinx.coroutines.flow.SharingStarted
import kotlinx.coroutines.flow.StateFlow
import kotlinx.coroutines.flow.asStateFlow
import kotlinx.coroutines.flow.map
import kotlinx.coroutines.flow.stateIn
import kotlinx.coroutines.launch
import javax.inject.Inject

data class AuthFormState(
    val email: String = "",
    val password: String = "",
    val displayName: String = "",
)

sealed interface SessionState {
    data object Loading : SessionState
    data object LoggedOut : SessionState
    data object LoggedIn : SessionState
}

@HiltViewModel
class AuthViewModel @Inject constructor(
    private val repo: AuthRepository,
) : ViewModel() {

    private val _form = MutableStateFlow(AuthFormState())
    val form: StateFlow<AuthFormState> = _form.asStateFlow()

    private val _state = MutableStateFlow<UiResult<Unit>>(UiResult.Idle)
    val state: StateFlow<UiResult<Unit>> = _state.asStateFlow()

    val session: StateFlow<SessionState> = repo.sessionFlow
        .map { if (it.isNullOrBlank()) SessionState.LoggedOut else SessionState.LoggedIn }
        .stateIn(viewModelScope, SharingStarted.Eagerly, SessionState.Loading)

    val isLoggedIn: StateFlow<Boolean> = repo.sessionFlow
        .map { !it.isNullOrBlank() }
        .stateIn(viewModelScope, SharingStarted.Eagerly, false)

    fun onEmail(v: String) { _form.value = _form.value.copy(email = v) }
    fun onPassword(v: String) { _form.value = _form.value.copy(password = v) }
    fun onDisplayName(v: String) { _form.value = _form.value.copy(displayName = v) }
    fun resetState() { _state.value = UiResult.Idle }

    fun login() {
        val f = _form.value
        if (f.email.isBlank() || f.password.isBlank()) {
            _state.value = UiResult.Error("Vui lòng nhập email và mật khẩu")
            return
        }
        _state.value = UiResult.Loading
        viewModelScope.launch {
            _state.value = try {
                repo.login(f.email.trim(), f.password)
                UiResult.Success(Unit)
            } catch (e: retrofit2.HttpException) {
                UiResult.Error(parseError(e), e.code())
            } catch (e: Throwable) {
                UiResult.Error(e.message ?: "Đăng nhập thất bại")
            }
        }
    }

    fun register() {
        val f = _form.value
        if (f.email.isBlank() || f.password.length < 8 || f.displayName.isBlank()) {
            _state.value = UiResult.Error("Mật khẩu tối thiểu 8 ký tự, các trường không được trống")
            return
        }
        _state.value = UiResult.Loading
        viewModelScope.launch {
            _state.value = try {
                repo.register(f.email.trim(), f.password, f.displayName.trim())
                UiResult.Success(Unit)
            } catch (e: retrofit2.HttpException) {
                UiResult.Error(parseError(e), e.code())
            } catch (e: Throwable) {
                UiResult.Error(e.message ?: "Đăng ký thất bại")
            }
        }
    }

    fun logout() {
        viewModelScope.launch { repo.logout() }
    }
}
