package com.donkijote.the_fall

import android.os.Bundle
import android.webkit.WebView
import androidx.activity.OnBackPressedCallback
import androidx.activity.enableEdgeToEdge
import androidx.core.view.WindowCompat
import androidx.core.view.WindowInsetsCompat
import androidx.core.view.WindowInsetsControllerCompat

class MainActivity : TauriActivity() {
  override fun onCreate(savedInstanceState: Bundle?) {
    enableEdgeToEdge()
    super.onCreate(savedInstanceState)
    hideStatusBar()
  }

  override fun onWindowFocusChanged(hasFocus: Boolean) {
    super.onWindowFocusChanged(hasFocus)
    if (hasFocus) hideStatusBar()
  }

  private fun hideStatusBar() {
    WindowCompat.getInsetsController(window, window.decorView).apply {
      systemBarsBehavior = WindowInsetsControllerCompat.BEHAVIOR_SHOW_TRANSIENT_BARS_BY_SWIPE
      hide(WindowInsetsCompat.Type.statusBars())
    }
  }

  override fun onWebViewCreate(webView: WebView) {
    super.onWebViewCreate(webView)
    onBackPressedDispatcher.addCallback(this, object : OnBackPressedCallback(true) {
      private var pending = false

      override fun handleOnBackPressed() {
        if (pending) return
        pending = true
        // Let the existing popup own dismissal, focus restoration and any
        // prevented Escape. IME Back is handled by Android before this callback.
        webView.evaluateJavascript("""
          (() => {
            const popup = [...document.querySelectorAll(
              '[role="dialog"], [role="alertdialog"], [role="menu"], [role="listbox"]'
            )].some(element => element.getClientRects().length > 0 &&
              getComputedStyle(element).visibility !== 'hidden');
            if (popup) {
              (document.activeElement || document).dispatchEvent(new KeyboardEvent(
                'keydown', { key: 'Escape', code: 'Escape', bubbles: true, cancelable: true }
              ));
              return true;
            }
            // React Router entries share a document. WebView.goBack() can skip
            // them; the browser history API preserves router state and effects.
            if (history.state?.idx > 0) {
              history.back();
              return true;
            }
            return false;
          })()
        """.trimIndent()) { handled ->
          pending = false
          if (handled != "true") {
            isEnabled = false
            try {
              onBackPressedDispatcher.onBackPressed()
            } finally {
              isEnabled = true
            }
          }
        }
      }
    })
  }
}
