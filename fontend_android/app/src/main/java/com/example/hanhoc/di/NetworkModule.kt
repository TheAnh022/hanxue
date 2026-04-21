package com.example.hanhoc.di

import com.example.hanhoc.data.remote.AuthInterceptor
import com.example.hanhoc.data.remote.api.AuthApi
import com.example.hanhoc.data.remote.api.ConversationApi
import com.example.hanhoc.data.remote.api.ReadingApi
import com.example.hanhoc.data.remote.api.SrsApi
import com.example.hanhoc.data.remote.api.UserApi
import com.example.hanhoc.data.remote.api.VocabularyApi
import dagger.Module
import dagger.Provides
import dagger.hilt.InstallIn
import dagger.hilt.components.SingletonComponent
import okhttp3.OkHttpClient
import okhttp3.logging.HttpLoggingInterceptor
import retrofit2.Retrofit
import retrofit2.converter.gson.GsonConverterFactory
import java.util.concurrent.TimeUnit
import javax.inject.Singleton

@Module
@InstallIn(SingletonComponent::class)
object NetworkModule {

    private const val BASE_URL = "http://10.0.2.2:3000/v1/"

    @Provides
    @Singleton
    fun provideOkHttpClient(authInterceptor: AuthInterceptor): OkHttpClient {
        val logging = HttpLoggingInterceptor().apply {
            level = HttpLoggingInterceptor.Level.BODY
        }
        return OkHttpClient.Builder()
            .addInterceptor(authInterceptor)
            .addInterceptor(logging)
            .connectTimeout(20, TimeUnit.SECONDS)
            .readTimeout(60, TimeUnit.SECONDS)
            .build()
    }

    @Provides
    @Singleton
    fun provideRetrofit(okHttpClient: OkHttpClient): Retrofit =
        Retrofit.Builder()
            .baseUrl(BASE_URL)
            .client(okHttpClient)
            .addConverterFactory(GsonConverterFactory.create())
            .build()

    @Provides @Singleton fun provideAuthApi(r: Retrofit): AuthApi = r.create(AuthApi::class.java)
    @Provides @Singleton fun provideUserApi(r: Retrofit): UserApi = r.create(UserApi::class.java)
    @Provides @Singleton fun provideVocabApi(r: Retrofit): VocabularyApi = r.create(VocabularyApi::class.java)
    @Provides @Singleton fun provideSrsApi(r: Retrofit): SrsApi = r.create(SrsApi::class.java)
    @Provides @Singleton fun provideConversationApi(r: Retrofit): ConversationApi = r.create(ConversationApi::class.java)
    @Provides @Singleton fun provideReadingApi(r: Retrofit): ReadingApi = r.create(ReadingApi::class.java)
}
