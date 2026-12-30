package io.github.narski00.biblereader;

import android.os.Build;
import android.os.Bundle;
import android.view.WindowManager;
import androidx.appcompat.app.AppCompatDelegate;
import com.getcapacitor.BridgeActivity;

public class MainActivity extends BridgeActivity {

    @Override
    public void onCreate(Bundle savedInstanceState) {
        AppCompatDelegate.setDefaultNightMode(ModulesPlugin.nightMode(this));
        registerPlugin(ModulesPlugin.class);
        registerPlugin(CardsPlugin.class);
        super.onCreate(savedInstanceState);
        if (Build.VERSION.SDK_INT >= 28 && Build.VERSION.SDK_INT < 35) { // without the status bar the strip beside the camera would be black; from Android 15 on it is ours anyway
            WindowManager.LayoutParams a = getWindow().getAttributes();
            a.layoutInDisplayCutoutMode = WindowManager.LayoutParams.LAYOUT_IN_DISPLAY_CUTOUT_MODE_SHORT_EDGES;
            getWindow().setAttributes(a);
        }
        getBridge().setWebViewClient(new HermeneusClient(getBridge()));
    }
}
