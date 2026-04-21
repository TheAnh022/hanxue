package com.example.hanhoc.data.local

import android.content.Context
import androidx.datastore.preferences.core.edit
import androidx.datastore.preferences.core.stringPreferencesKey
import androidx.datastore.preferences.preferencesDataStore
import dagger.hilt.android.qualifiers.ApplicationContext
import kotlinx.coroutines.flow.Flow
import kotlinx.coroutines.flow.first
import kotlinx.coroutines.flow.map
import javax.inject.Inject
import javax.inject.Singleton

private val Context.tokenDataStore by preferencesDataStore(name = "hanhoc_tokens")

@Singleton
class TokenStore @Inject constructor(
    @ApplicationContext private val context: Context,
) {
    private val accessKey = stringPreferencesKey("access_token")
    private val refreshKey = stringPreferencesKey("refresh_token")
    private val userIdKey = stringPreferencesKey("user_id")

    val accessTokenFlow: Flow<String?> = context.tokenDataStore.data.map { it[accessKey] }
    val userIdFlow: Flow<String?> = context.tokenDataStore.data.map { it[userIdKey] }

    suspend fun accessToken(): String? = context.tokenDataStore.data.first()[accessKey]
    suspend fun refreshToken(): String? = context.tokenDataStore.data.first()[refreshKey]

    suspend fun save(accessToken: String, refreshToken: String, userId: String) {
        context.tokenDataStore.edit {
            it[accessKey] = accessToken
            it[refreshKey] = refreshToken
            it[userIdKey] = userId
        }
    }

    suspend fun clear() {
        context.tokenDataStore.edit { it.clear() }
    }
}
