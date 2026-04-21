package com.example.hanhoc.data.remote.api

import com.example.hanhoc.data.remote.dto.ListResponse
import com.example.hanhoc.data.remote.dto.ScenarioDto
import com.example.hanhoc.data.remote.dto.SendMessageRequest
import com.example.hanhoc.data.remote.dto.SendMessageResponse
import com.example.hanhoc.data.remote.dto.StartConversationRequest
import com.example.hanhoc.data.remote.dto.StartConversationResponse
import retrofit2.http.Body
import retrofit2.http.GET
import retrofit2.http.POST
import retrofit2.http.Path

interface ConversationApi {
    @GET("conversation/scenarios")
    suspend fun scenarios(): ListResponse<ScenarioDto>

    @POST("conversation/start")
    suspend fun start(@Body body: StartConversationRequest): StartConversationResponse

    @POST("conversation/{id}/message")
    suspend fun sendMessage(
        @Path("id") sessionId: String,
        @Body body: SendMessageRequest,
    ): SendMessageResponse

    @POST("conversation/{id}/end")
    suspend fun end(@Path("id") sessionId: String): Map<String, Any?>
}
