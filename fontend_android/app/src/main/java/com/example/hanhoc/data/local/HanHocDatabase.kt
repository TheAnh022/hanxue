package com.example.hanhoc.data.local

import androidx.room.Database
import androidx.room.RoomDatabase
import com.example.hanhoc.data.local.entity.UserEntity

@Database(
    entities = [UserEntity::class],
    version = 1,
    exportSchema = false
)
abstract class HanHocDatabase : RoomDatabase() {
    // abstract fun userDao(): UserDao
}
