package com.example.hanhoc.di

import android.content.Context
import androidx.room.Room
import com.example.hanhoc.data.local.HanHocDatabase
import dagger.Module
import dagger.Provides
import dagger.hilt.InstallIn
import dagger.hilt.android.qualifiers.ApplicationContext
import dagger.hilt.components.SingletonComponent
import javax.inject.Singleton

@Module
@InstallIn(SingletonComponent::class)
object DatabaseModule {

    @Provides
    @Singleton
    fun provideDatabase(@ApplicationContext context: Context): HanHocDatabase {
        return Room.databaseBuilder(
            context,
            HanHocDatabase::class.java,
            "hanhoc_db"
        ).build()
    }
}
