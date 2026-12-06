package uz.qumastindagidawis.game

import android.app.Activity
import android.os.Bundle
import android.graphics.Color
import android.view.Gravity
import android.widget.TextView

class MainActivity : Activity() {
    override fun onCreate(savedInstanceState: Bundle?) {
        super.onCreate(savedInstanceState)
        val screen = TextView(this)
        screen.text = "QUM ASTINDAǴI DAWÍS\n\nANDROID TEST\n\nIlova ashıldı. Bul tekseriw ekranı."
        screen.textSize = 24f
        screen.setTextColor(Color.WHITE)
        screen.setBackgroundColor(Color.rgb(16, 29, 32))
        screen.gravity = Gravity.CENTER
        screen.setPadding(32, 32, 32, 32)
        setContentView(screen)
    }
}