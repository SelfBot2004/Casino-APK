# Keep this file for app-specific R8 rules. Avoid broad keep rules to preserve APK shrinking.

# JavaScript interface is discovered by WebView reflection.
-keep class com.luckyvault.app.WalletBridge { *; }
-keepclassmembers class com.luckyvault.app.WalletBridge { @android.webkit.JavascriptInterface <methods>; }
# Room creates the database implementation reflectively.
-keep class com.luckyvault.app.data.** { *; }
