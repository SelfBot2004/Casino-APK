package com.luckyvault.app.data

import androidx.room.Database
import androidx.room.RoomDatabase

@Database(
    entities = [WalletEntity::class, WalletTransactionEntity::class],
    version = 1,
    exportSchema = true
)
abstract class LuckyVaultDatabase : RoomDatabase() {
    abstract fun walletDao(): WalletDao
}
