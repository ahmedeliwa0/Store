package com.ahmedeliwa.store.ui

import androidx.compose.foundation.background
import androidx.compose.foundation.border
import androidx.compose.foundation.layout.Arrangement
import androidx.compose.foundation.layout.Box
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.fillMaxSize
import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.rememberScrollState
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.foundation.text.BasicTextField
import androidx.compose.foundation.text.KeyboardOptions
import androidx.compose.foundation.verticalScroll
import androidx.compose.material3.Text
import androidx.compose.runtime.Composable
import androidx.compose.runtime.getValue
import androidx.compose.runtime.mutableStateOf
import androidx.compose.runtime.remember
import androidx.compose.runtime.setValue
import androidx.compose.ui.Alignment
import androidx.compose.ui.graphics.toArgb
import androidx.compose.ui.platform.LocalContext
import androidx.compose.ui.viewinterop.AndroidView
import androidx.compose.ui.Modifier
import androidx.compose.ui.text.TextStyle
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.text.input.ImeAction
import androidx.compose.ui.text.input.KeyboardType
import androidx.compose.ui.text.input.PasswordVisualTransformation
import androidx.compose.ui.text.input.VisualTransformation
import androidx.compose.ui.text.style.TextAlign
import androidx.compose.ui.unit.dp
import androidx.compose.ui.unit.sp
import com.ahmedeliwa.store.BuildConfig

/** The way into the shop: the same email and password the web app takes.

    The phone remembers the account once it has signed in, so this screen is
    only the first launch, a sign-out, or a password that stopped working. */
@Composable
fun LoginScreen(vm: StoreViewModel) {
    var email by remember { mutableStateOf("") }
    var pass by remember { mutableStateOf("") }
    val scroll = rememberScrollState()
    Box(Modifier.fillMaxSize().background(C.Bg), contentAlignment = Alignment.Center) {
        Column(
            Modifier.fillMaxWidth().verticalScroll(scroll).padding(horizontal = 24.dp),
            horizontalAlignment = Alignment.CenterHorizontally,
            verticalArrangement = Arrangement.spacedBy(14.dp),
        ) {
            Text("إدارة المتجر", color = C.Tx, fontSize = 26.sp, fontWeight = FontWeight.ExtraBold)
            Text(
                "سجّل دخول بحسابك. الصلاحية (مسؤول / موظف) بتتحدد من قاعدة البيانات.",
                color = C.Mut, fontSize = 13.sp, textAlign = TextAlign.Center, lineHeight = 20.sp,
            )
            Field(
                value = email, onValue = { email = it }, hint = "الإيميل",
                keyboard = KeyboardOptions(keyboardType = KeyboardType.Email, imeAction = ImeAction.Next),
                ltr = true, autofill = android.view.View.AUTOFILL_HINT_EMAIL_ADDRESS,
            )
            Field(
                value = pass, onValue = { pass = it }, hint = "كلمة السر",
                keyboard = KeyboardOptions(keyboardType = KeyboardType.Password, imeAction = ImeAction.Done),
                secret = true, autofill = android.view.View.AUTOFILL_HINT_PASSWORD,
            )
            if (vm.loginError.isNotBlank()) {
                Text(vm.loginError, color = C.Red, fontSize = 14.sp, textAlign = TextAlign.Center)
            }
            Btn(
                if (vm.loginBusy) "…" else "دخول",
                { if (!vm.loginBusy) vm.signIn(email, pass) },
                Modifier.fillMaxWidth(), fontSize = 17.sp,
            )
            Text("v${BuildConfig.VERSION_NAME}", color = C.Mut, fontSize = 11.sp, modifier = Modifier.padding(top = 6.dp))
        }
    }
}

/** One dark field, the way the web app draws them: a hint, no text under it.

    It is a real Android text view under the Compose surface so that Google
    Password Manager and the other managers can see what the field is for, offer
    to fill the saved login and offer to save it — the same thing a web form
    gets. A plain Compose field does not carry those hints. */
@Composable
private fun Field(
    value: String,
    onValue: (String) -> Unit,
    hint: String,
    keyboard: KeyboardOptions,
    secret: Boolean = false,
    ltr: Boolean = false,
    autofill: String? = null,
) {
    val ctx = LocalContext.current
    Box(
        Modifier.fillMaxWidth().background(C.Card, RoundedCornerShape(14.dp))
            .border(1.dp, C.Bd, RoundedCornerShape(14.dp)).padding(horizontal = 14.dp)
    ) {
        AndroidView(
            factory = { c ->
                android.widget.EditText(c).apply {
                    background = null
                    setPadding(0, 0, 0, 0)
                    gravity = if (ltr) android.view.Gravity.CENTER_VERTICAL or android.view.Gravity.START
                              else android.view.Gravity.CENTER
                    textSize = 16f
                    setTextColor(C.Tx.toArgb())
                    setHintTextColor(C.Mut.toArgb())
                    this.hint = hint
                    isSingleLine = true
                    inputType = if (secret)
                        android.text.InputType.TYPE_CLASS_TEXT or android.text.InputType.TYPE_TEXT_VARIATION_PASSWORD
                    else
                        android.text.InputType.TYPE_CLASS_TEXT or android.text.InputType.TYPE_TEXT_VARIATION_EMAIL_ADDRESS
                    imeOptions = when (keyboard.imeAction) {
                        ImeAction.Done -> android.view.inputmethod.EditorInfo.IME_ACTION_DONE
                        ImeAction.Next -> android.view.inputmethod.EditorInfo.IME_ACTION_NEXT
                        else -> android.view.inputmethod.EditorInfo.IME_ACTION_NONE
                    }
                    importantForAutofill = android.view.View.IMPORTANT_FOR_AUTOFILL_YES
                    if (autofill != null) setAutofillHints(autofill)
                    addTextChangedListener(object : android.text.TextWatcher {
                        override fun beforeTextChanged(t: CharSequence?, a: Int, b: Int, c: Int) {}
                        override fun onTextChanged(t: CharSequence?, a: Int, b: Int, c: Int) {}
                        override fun afterTextChanged(t: android.text.Editable?) { onValue(t?.toString() ?: "") }
                    })
                }
            },
            update = { v ->
                val t = v.text?.toString() ?: ""
                if (t != value) {
                    v.setText(value)
                    v.setSelection(value.length)
                }
            },
            modifier = Modifier.fillMaxWidth().padding(vertical = 16.dp),
        )
    }
}

/** Signed in, but the shop has not given this account a role yet. The web app
    shows the same thing: the owner activates staff from the users screen. */
@Composable
fun GateScreen(vm: StoreViewModel) {
    Box(Modifier.fillMaxSize().background(C.Bg), contentAlignment = Alignment.Center) {
        Column(
            Modifier.fillMaxWidth().padding(horizontal = 22.dp),
            horizontalAlignment = Alignment.CenterHorizontally,
            verticalArrangement = Arrangement.spacedBy(12.dp),
        ) {
            Text("الصلاحية لسه مش متفعّلة", color = C.Tx, fontSize = 21.sp, fontWeight = FontWeight.ExtraBold)
            Text(vm.gateText, color = C.Mut, fontSize = 13.sp, textAlign = TextAlign.Center, lineHeight = 21.sp)
            Box(
                Modifier.fillMaxWidth().background(C.Card, RoundedCornerShape(12.dp))
                    .border(1.dp, C.Bd, RoundedCornerShape(12.dp)).padding(10.dp)
            ) {
                Text("معرّفك (uid): ${vm.myUid}", color = C.Mut, fontSize = 12.sp, fontWeight = FontWeight.Bold)
            }
            Btn(if (vm.loginBusy) "…" else "تحقق تاني", { vm.checkRole() }, Modifier.fillMaxWidth(), fontSize = 16.sp)
            Btn("تسجيل خروج", { vm.signOut() }, Modifier.fillMaxWidth(), kind = 1, fontSize = 14.sp)
        }
    }
}
