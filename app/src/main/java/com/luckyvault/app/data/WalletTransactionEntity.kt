package com.luckyvault.app.data

import androidx.room.Entity
import androidx.room.PrimaryKey

@Entity(tableName = "wallet_transactions")
data class WalletTransactionEntity(
    @PrimaryKey(autoGenerate = true) val id: Long = 0,
    val gameId: String,
    val wagerPence: Long,
    val payoutPence: Long,
    val balanceAfterPence: Long,
    val createdAtMillis: Long
)
