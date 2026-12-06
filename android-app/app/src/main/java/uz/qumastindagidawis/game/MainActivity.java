package uz.qumastindagidawis.game;

import android.app.Activity;
import android.os.Bundle;
import android.graphics.Color;
import android.view.Gravity;
import android.widget.TextView;

public class MainActivity extends Activity {
    @Override
    protected void onCreate(Bundle savedInstanceState) {
        super.onCreate(savedInstanceState);
        TextView screen = new TextView(this);
        screen.setText("QUM ASTINDAǴI DAWÍS\n\nANDROID TEST\n\nIlova ashıldı. Bul tekseriw ekranı.");
        screen.setTextSize(24f);
        screen.setTextColor(Color.WHITE);
        screen.setBackgroundColor(Color.rgb(16, 29, 32));
        screen.setGravity(Gravity.CENTER);
        screen.setPadding(32, 32, 32, 32);
        setContentView(screen);
    }
}