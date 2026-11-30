package com.luckyvault.app.data

import androidx.room.Dao
import androidx.room.Insert
import androidx.room.OnConflictStrategy
import androidx.room.Query
import androidx.room.Transaction

@Dao
interface WalletDao {
    @Query("INSERT OR IGNORE INTO wallet (id, balancePence) VALUES (1, 100000)")
    fun ensureWallet()

    @Query("SELECT balancePence FROM wallet WHERE id = 1")
    fun getBalancePence(): Long

    @Query("UPDATE wallet SET balancePence = :balancePence WHERE id = 1")
    fun updateBalance(balancePence: Long)

    @Insert
    fun insertTransaction(transaction: WalletTransactionEntity)

    @Transaction
    fun commitRound(betPence: Long, payoutPence: Long, gameId: String): Boolean {
        ensureWallet()
        val current = getBalancePence()
        if (betPence <= 0L || payoutPence < 0L || current < betPence) return false
        val updated = current - betPence + payoutPence
        if (updated < 0L || updated > 99_999_999_999L) return false
        updateBalance(updated)
        insertTransaction(
            WalletTransactionEntity(
                gameId = gameId,
                wagerPence = betPence,
                payoutPence = payoutPence,
                balanceAfterPence = updated,
                createdAtMillis = System.currentTimeMillis()
            )
        )
        return true
    }

    @Transaction
    fun adjustDemoCredits(deltaPence: Long): Boolean {
        ensureWallet()
        val current = getBalancePence()
        val updated = current + deltaPence
        if (updated < 0L || updated > 99_999_999_999L) return false
        updateBalance(updated)
        insertTransaction(
            WalletTransactionEntity(
                gameId = "demo-credit-adjustment",
                wagerPence = if (deltaPence < 0) -deltaPence else 0L,
                payoutPence = if (deltaPence > 0) deltaPence else 0L,
                balanceAfterPence = updated,
                createdAtMillis = System.currentTimeMillis()
            )
        )
        return true
    }

    @Transaction
    fun resetDemoCredits(): Boolean {
        ensureWallet()
        updateBalance(100_000L)
        insertTransaction(
            WalletTransactionEntity(
                gameId = "demo-wallet-reset",
                wagerPence = 0L,
                payoutPence = 0L,
                balanceAfterPence = 100_000L,
                createdAtMillis = System.currentTimeMillis()
            )
        )
        return true
    }
}
