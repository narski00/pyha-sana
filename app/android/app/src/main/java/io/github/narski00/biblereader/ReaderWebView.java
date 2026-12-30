package io.github.narski00.biblereader;

import android.content.Context;
import android.text.InputType;
import android.util.AttributeSet;
import android.view.inputmethod.EditorInfo;
import android.view.inputmethod.InputConnection;
import com.getcapacitor.CapacitorWebView;

/**
 * Android has no way to ask a keyboard for a number row above the letters. Gboard and others show one in fields of the type
 * "visible password" (there is nothing secret here), so the app's text fields say they are that. No word suggestions then.
 */
public class ReaderWebView extends CapacitorWebView {

    public ReaderWebView(Context context, AttributeSet attrs) {
        super(context, attrs);
    }

    @Override
    public InputConnection onCreateInputConnection(EditorInfo info) {
        InputConnection c = super.onCreateInputConnection(info);
        if (c != null && (info.inputType & InputType.TYPE_MASK_CLASS) == InputType.TYPE_CLASS_TEXT) {
            info.inputType = InputType.TYPE_CLASS_TEXT | InputType.TYPE_TEXT_VARIATION_VISIBLE_PASSWORD | InputType.TYPE_TEXT_FLAG_NO_SUGGESTIONS;
        }
        return c;
    }
}
