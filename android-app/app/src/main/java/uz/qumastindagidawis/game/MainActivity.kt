package uz.qumastindagidawis.game

import android.app.Activity
import android.os.Bundle
import android.graphics.Color
import android.view.View
import android.view.WindowManager
import android.webkit.*
import android.widget.TextView
import android.widget.Button
import android.widget.LinearLayout
import android.view.Gravity
import android.view.ViewGroup

class MainActivity : Activity() {
    private var gameView: WebView? = null
    private lateinit var root: LinearLayout

    @Suppress("DEPRECATION")
    private fun immersiveMode() {
        window.decorView.systemUiVisibility = (
            View.SYSTEM_UI_FLAG_IMMERSIVE_STICKY
                or View.SYSTEM_UI_FLAG_FULLSCREEN
                or View.SYSTEM_UI_FLAG_HIDE_NAVIGATION
                or View.SYSTEM_UI_FLAG_LAYOUT_FULLSCREEN
                or View.SYSTEM_UI_FLAG_LAYOUT_HIDE_NAVIGATION
                or View.SYSTEM_UI_FLAG_LAYOUT_STABLE
            )
    }

    private fun showMessage(title: String, detail: String = "") {
        root.removeAllViews()
        val message = TextView(this).apply {
            setTextColor(Color.WHITE)
            textSize = 19f
            gravity = Gravity.CENTER
            setPadding(32, 32, 32, 32)
            text = if (detail.isBlank()) title else "$title\n\n$detail"
        }
        root.addView(message, LinearLayout.LayoutParams(
            ViewGroup.LayoutParams.MATCH_PARENT, 0, 1f
        ))
    }

    private fun showStartupError(error: Throwable) {
        val detail = error.javaClass.simpleName + (error.message?.let { ": $it" } ?: "")
        android.util.Log.e("QumGameStartup", "Game startup failed", error)
        showMessage(
            "Oyin iske tuspedi.\n\nAndroid System WebView yamasa Chrome-ti jańalań.",
            "Qáte: $detail"
        )
    }

    @Suppress("SetJavaScriptEnabled")
    private fun launchGame() {
        try {
            showMessage("Oyın júklenip atır...")
            val web = WebView(this)
            gameView = web
            web.setBackgroundColor(Color.rgb(12, 22, 25))
            web.isVerticalScrollBarEnabled = false
            web.isHorizontalScrollBarEnabled = false
            web.overScrollMode = View.OVER_SCROLL_NEVER
            web.settings.apply {
                javaScriptEnabled = true
                domStorageEnabled = true
                databaseEnabled = true
                allowFileAccess = true
                allowContentAccess = false
                javaScriptCanOpenWindowsAutomatically = false
                setSupportMultipleWindows(false)
                mediaPlaybackRequiresUserGesture = false
                cacheMode = WebSettings.LOAD_DEFAULT
                setGeolocationEnabled(false)
                mixedContentMode = WebSettings.MIXED_CONTENT_NEVER_ALLOW
            }
            web.webViewClient = object : WebViewClient() {
                override fun onReceivedError(view: WebView, request: WebResourceRequest, error: WebResourceError) {
                    super.onReceivedError(view, request, error)
                    if (request.isForMainFrame) showStartupError(
                        RuntimeException("WebView load error ${error.errorCode}: ${error.description}")
                    )
                }
                override fun onRenderProcessGone(view: WebView, detail: RenderProcessGoneDetail): Boolean {
                    showStartupError(RuntimeException("WebView render process stopped"))
                    return true
                }
            }
            web.webChromeClient = WebChromeClient()
            root.removeAllViews()
            root.addView(web, LinearLayout.LayoutParams(
                ViewGroup.LayoutParams.MATCH_PARENT, ViewGroup.LayoutParams.MATCH_PARENT
            ))
            web.loadUrl("file:///android_asset/index.html")
        } catch (error: Throwable) {
            showStartupError(error)
        }
    }

    override fun onCreate(savedInstanceState: Bundle?) {
        super.onCreate(savedInstanceState)
        window.addFlags(WindowManager.LayoutParams.FLAG_KEEP_SCREEN_ON)
        root = LinearLayout(this).apply {
            orientation = LinearLayout.VERTICAL
            gravity = Gravity.CENTER
            setBackgroundColor(Color.rgb(16, 29, 32))
            setPadding(28, 28, 28, 28)
        }
        setContentView(root)
        showMessage("QUM ASTINDAǴI DAWÍS\n\nAndroid baslanıw testi\n\nIlova ashıldı. Oyındı baslaw ushın túymeni basıń.")
        val start = Button(this).apply {
            text = "OYÍNDÍ BASLAW"
            textSize = 18f
            setOnClickListener { launchGame() }
        }
        root.addView(start, LinearLayout.LayoutParams(
            ViewGroup.LayoutParams.MATCH_PARENT, ViewGroup.LayoutParams.WRAP_CONTENT
        ))
        immersiveMode()
    }

    @Suppress("DEPRECATION")
    override fun onWindowFocusChanged(hasFocus: Boolean) {
        super.onWindowFocusChanged(hasFocus)
        if (hasFocus) immersiveMode()
    }

    @Deprecated("Deprecated in Android API")
    override fun onBackPressed() {
        val web = gameView
        if (web != null && web.canGoBack()) web.goBack() else super.onBackPressed()
    }

    override fun onDestroy() {
        gameView?.let {
            it.stopLoading()
            it.destroy()
        }
        gameView = null
        super.onDestroy()
    }
}