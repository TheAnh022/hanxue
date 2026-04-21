package com.example.hanhoc.data.repository

import com.example.hanhoc.data.remote.api.ConversationApi
import com.example.hanhoc.data.remote.dto.ScenarioDto
import com.example.hanhoc.data.remote.dto.SendMessageRequest
import com.example.hanhoc.data.remote.dto.SendMessageResponse
import com.example.hanhoc.data.remote.dto.StartConversationRequest
import com.example.hanhoc.data.remote.dto.StartConversationResponse
import javax.inject.Inject
import javax.inject.Singleton

@Singleton
class ConversationRepository @Inject constructor(private val api: ConversationApi) {
    suspend fun scenarios(): List<ScenarioDto> = api.scenarios().items
    suspend fun start(slug: String): StartConversationResponse =
        api.start(StartConversationRequest(slug))
    suspend fun send(sessionId: String, content: String, hint: Boolean? = null): SendMessageResponse =
        api.sendMessage(sessionId, SendMessageRequest(content, hint))
    suspend fun end(sessionId: String): Map<String, Any?> = api.end(sessionId)
}
