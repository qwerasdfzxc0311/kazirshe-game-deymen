package uz.qumastindagidawis.game;

import android.app.Activity;
import android.os.Bundle;
import android.graphics.Color;
import android.view.View;
import android.view.WindowManager;
import android.webkit.WebChromeClient;
import android.webkit.WebResourceError;
import android.webkit.WebResourceRequest;
import android.webkit.WebSettings;
import android.webkit.WebView;
import android.webkit.WebViewClient;
import android.widget.TextView;

public class MainActivity extends Activity {
    private WebView game;

    @SuppressWarnings("deprecation")
    private void immersive() {
        getWindow().getDecorView().setSystemUiVisibility(
            View.SYSTEM_UI_FLAG_IMMERSIVE_STICKY
            | View.SYSTEM_UI_FLAG_FULLSCREEN
            | View.SYSTEM_UI_FLAG_HIDE_NAVIGATION
            | View.SYSTEM_UI_FLAG_LAYOUT_FULLSCREEN
            | View.SYSTEM_UI_FLAG_LAYOUT_HIDE_NAVIGATION
            | View.SYSTEM_UI_FLAG_LAYOUT_STABLE
        );
    }

    private void showError(String detail) {
        TextView screen = new TextView(this);
        screen.setText("QUM ASTINDAǴI DAWÍS\n\nOyın júklenbedi.\n\n" + detail);
        screen.setTextSize(18f);
        screen.setTextColor(Color.WHITE);
        screen.setBackgroundColor(Color.rgb(16, 29, 32));
        screen.setGravity(android.view.Gravity.CENTER);
        screen.setPadding(32, 32, 32, 32);
        setContentView(screen);
    }

    @Override
    protected void onCreate(Bundle savedInstanceState) {
        super.onCreate(savedInstanceState);
        getWindow().addFlags(WindowManager.LayoutParams.FLAG_KEEP_SCREEN_ON);
        try {
            game = new WebView(this);
            game.setBackgroundColor(Color.rgb(16, 29, 38));
            game.setOverScrollMode(View.OVER_SCROLL_NEVER);
            game.setVerticalScrollBarEnabled(false);
            game.setHorizontalScrollBarEnabled(false);

            WebSettings settings = game.getSettings();
            settings.setJavaScriptEnabled(true);
            settings.setDomStorageEnabled(true);
            settings.setDatabaseEnabled(true);
            settings.setAllowFileAccess(true);
            settings.setAllowContentAccess(false);
            settings.setJavaScriptCanOpenWindowsAutomatically(false);
            settings.setSupportMultipleWindows(false);
            settings.setMediaPlaybackRequiresUserGesture(false);
            settings.setSupportZoom(false);
            settings.setBuiltInZoomControls(false);
            settings.setDisplayZoomControls(false);
            settings.setMixedContentMode(WebSettings.MIXED_CONTENT_NEVER_ALLOW);
            settings.setLoadsImagesAutomatically(true);
            settings.setBlockNetworkLoads(true);

            game.setWebChromeClient(new WebChromeClient());
            game.setWebViewClient(new WebViewClient() {
                @Override
                public void onReceivedError(WebView view, WebResourceRequest request, WebResourceError error) {
                    super.onReceivedError(view, request, error);
                    if (request.isForMainFrame()) {
                        showError("WebView qáteligi: " + error.getDescription());
                    }
                }
            });

            setContentView(game);
            immersive();
            game.loadUrl("file:///android_asset/index.html");
        } catch (Throwable error) {
            showError(error.getClass().getSimpleName() + ": " + error.getMessage());
        }
    }

    @SuppressWarnings("deprecation")
    @Override
    public void onBackPressed() {
        if (game != null && game.canGoBack()) {
            game.goBack();
        } else {
            super.onBackPressed();
        }
    }

    @Override
    protected void onPause() {
        if (game != null) game.onPause();
        super.onPause();
    }

    @Override
    protected void onResume() {
        super.onResume();
        if (game != null) game.onResume();
        immersive();
    }

    @Override
    protected void onDestroy() {
        if (game != null) {
            game.stopLoading();
            game.loadUrl("about:blank");
            game.removeAllViews();
            game.destroy();
            game = null;
        }
        super.onDestroy();
    }
}