package com.example.hanhoc.domain

sealed interface UiResult<out T> {
    data object Idle : UiResult<Nothing>
    data object Loading : UiResult<Nothing>
    data class Success<T>(val data: T) : UiResult<T>
    data class Error(val message: String, val code: Int? = null) : UiResult<Nothing>
}

inline fun <T> runCatchingNetwork(block: () -> T): UiResult<T> = try {
    UiResult.Success(block())
} catch (e: retrofit2.HttpException) {
    UiResult.Error(parseError(e), e.code())
} catch (e: java.io.IOException) {
    UiResult.Error("Mất kết nối mạng")
} catch (e: Throwable) {
    UiResult.Error(e.message ?: "Lỗi không xác định")
}

fun parseError(e: retrofit2.HttpException): String {
    val raw = runCatching { e.response()?.errorBody()?.string() }.getOrNull()
    if (raw.isNullOrBlank()) return "Lỗi máy chủ (${e.code()})"
    val msgRegex = Regex("\"message\"\\s*:\\s*\"([^\"]+)\"")
    return msgRegex.find(raw)?.groupValues?.get(1) ?: "Lỗi máy chủ (${e.code()})"
}
