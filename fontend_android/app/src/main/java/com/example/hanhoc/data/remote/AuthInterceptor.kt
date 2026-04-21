package com.example.hanhoc.data.remote

import com.example.hanhoc.data.local.TokenStore
import kotlinx.coroutines.runBlocking
import okhttp3.Interceptor
import okhttp3.Response
import javax.inject.Inject
import javax.inject.Singleton

@Singleton
class AuthInterceptor @Inject constructor(
    private val tokenStore: TokenStore,
) : Interceptor {
    override fun intercept(chain: Interceptor.Chain): Response {
        val original = chain.request()
        val path = original.url.encodedPath
        val skip = path.endsWith("/auth/login")
            || path.endsWith("/auth/register")
            || path.endsWith("/auth/refresh")
            || path.endsWith("/health")

        val token = if (skip) null else runBlocking { tokenStore.accessToken() }
        val req = if (token.isNullOrBlank()) original
        else original.newBuilder().header("Authorization", "Bearer $token").build()
        return chain.proceed(req)
    }
}
