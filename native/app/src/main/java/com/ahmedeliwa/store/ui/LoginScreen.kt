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
import androidx.compose.ui.semantics.contentType
import androidx.compose.ui.semantics.semantics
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
                ltr = true, type = androidx.compose.ui.autofill.ContentType.EmailAddress,
            )
            Field(
                value = pass, onValue = { pass = it }, hint = "كلمة السر",
                keyboard = KeyboardOptions(keyboardType = KeyboardType.Password, imeAction = ImeAction.Done),
                secret = true, type = androidx.compose.ui.autofill.ContentType.Password,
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

/** One dark field, the way the web app draws them: a hint, no text under it. */
@Composable
private fun Field(
    value: String,
    onValue: (String) -> Unit,
    hint: String,
    keyboard: KeyboardOptions,
    secret: Boolean = false,
    ltr: Boolean = false,
    /* what the field is for, so Google Password Manager and any other manager
       can offer to fill it and to save the login the way a web form does */
    type: androidx.compose.ui.autofill.ContentType? = null,
) {
    Box(
        Modifier.fillMaxWidth().background(C.Card, RoundedCornerShape(14.dp))
            .border(1.dp, C.Bd, RoundedCornerShape(14.dp)).padding(horizontal = 14.dp)
    ) {
        BasicTextField(
            value = value,
            onValueChange = onValue,
            singleLine = true,
            textStyle = TextStyle(
                color = C.Tx, fontSize = 16.sp,
                textAlign = if (ltr) TextAlign.Start else TextAlign.Center,
            ),
            visualTransformation = if (secret) PasswordVisualTransformation() else VisualTransformation.None,
            keyboardOptions = keyboard,
            modifier = Modifier.fillMaxWidth().padding(vertical = 16.dp)
                .then(
                    if (type == null) Modifier
                    else Modifier.semantics { contentType = type }
                ),
            decorationBox = { inner ->
                if (value.isEmpty()) {
                    Text(hint, color = C.Mut, fontSize = 15.sp, textAlign = TextAlign.Center, modifier = Modifier.fillMaxWidth())
                }
                inner()
            },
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
