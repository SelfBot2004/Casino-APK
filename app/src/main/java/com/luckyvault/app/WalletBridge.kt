package com.luckyvault.app

import android.webkit.JavascriptInterface
import com.luckyvault.app.data.LuckyVaultDatabase

class WalletBridge(private val database: LuckyVaultDatabase) {
    private val dao get() = database.walletDao()

    @JavascriptInterface
    fun isDebugBuild(): Boolean = BuildConfig.DEBUG

    @JavascriptInterface
    fun getBalancePence(): Long {
        dao.ensureWallet()
        return dao.getBalancePence()
    }

    @JavascriptInterface
    fun commitSpin(betPence: Long, payoutPence: Long, gameId: String): Boolean {
        if (betPence !in 1..10_000_000L || payoutPence !in 0..9_000_000_000L) return false
        if (!gameId.matches(Regex("[a-z0-9-]{1,64}"))) return false
        return dao.commitRound(betPence, payoutPence, gameId)
    }

    @JavascriptInterface
    fun adjustDemoCredits(deltaPence: Long): Boolean {
        if (deltaPence !in -99_999_999_999L..99_999_999_999L) return false
        return dao.adjustDemoCredits(deltaPence)
    }

    @JavascriptInterface
    fun resetDemoCredits(): Boolean = dao.resetDemoCredits()
}
