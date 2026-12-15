package com.ahmedeliwa.store.ui

import androidx.compose.foundation.Image
import androidx.compose.foundation.background
import androidx.compose.foundation.border
import androidx.compose.foundation.clickable
import androidx.compose.foundation.layout.Arrangement
import androidx.compose.foundation.layout.Box
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.Row
import androidx.compose.foundation.layout.fillMaxSize
import androidx.compose.foundation.layout.fillMaxHeight
import androidx.compose.foundation.layout.navigationBarsPadding
import androidx.compose.foundation.rememberScrollState
import androidx.compose.foundation.verticalScroll
import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.foundation.layout.height
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.layout.size
import androidx.compose.foundation.shape.CircleShape
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.foundation.text.BasicTextField
import androidx.compose.foundation.text.KeyboardOptions
import androidx.compose.runtime.Composable
import androidx.compose.runtime.LaunchedEffect
import androidx.compose.runtime.getValue
import androidx.compose.runtime.mutableStateOf
import androidx.compose.runtime.produceState
import androidx.compose.runtime.remember
import androidx.compose.runtime.setValue
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.draw.alpha
import androidx.compose.ui.draw.clip
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.graphics.ImageBitmap
import androidx.compose.ui.graphics.SolidColor
import androidx.compose.ui.layout.ContentScale
import androidx.compose.ui.text.TextStyle
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.text.input.KeyboardType
import androidx.compose.ui.text.style.TextOverflow
import androidx.compose.ui.unit.TextUnit
import androidx.compose.ui.unit.dp
import androidx.compose.ui.unit.sp
import androidx.compose.ui.window.Dialog
import com.ahmedeliwa.store.BuildConfig
import com.ahmedeliwa.store.photo.PhotoCache
import kotlinx.coroutines.delay

/** A picture out of the piece's photos: decoded once, then kept in memory. */
@Composable
fun Photo(dataUrl: String, modifier: Modifier = Modifier, contentScale: ContentScale = ContentScale.Crop, thumb: Boolean = false) {
    val bmp by produceState<ImageBitmap?>(initialValue = PhotoCache.peek(dataUrl, thumb), dataUrl, thumb) {
        value = PhotoCache.load(dataUrl, thumb) ?: value
    }
    val b = bmp
    if (b != null) {
        Image(bitmap = b, contentDescription = null, modifier = modifier, contentScale = contentScale)
    } else {
        Box(modifier.background(C.ImgBg))
    }
}

/** The piece's picture in a card: one photo fills it, more than one becomes a
    two by two block with the rest counted. */
@Composable
fun Cover(photos: List<String>, modifier: Modifier = Modifier) {
    Box(modifier.background(C.ImgBg), contentAlignment = Alignment.Center) {
        when {
            photos.isEmpty() -> Text("بدون صورة", color = C.Mut, fontSize = 13.sp)
            photos.size == 1 -> Photo(photos[0], Modifier.fillMaxSize(), thumb = true)
            else -> {
                Column(Modifier.fillMaxSize()) {
                    Row(Modifier.weight(1f)) {
                        Photo(photos[0], Modifier.weight(1f).fillMaxSize())
                        Photo(photos[1], Modifier.weight(1f).fillMaxSize(), thumb = true)
                    }
                    Row(Modifier.weight(1f)) {
                        Photo(photos.getOrElse(2) { photos[0] }, Modifier.weight(1f).fillMaxSize(), thumb = true)
                        Photo(photos.getOrElse(3) { photos[1] }, Modifier.weight(1f).fillMaxSize(), thumb = true)
                    }
                }
                if (photos.size > 4) {
                    Box(
                        Modifier.align(Alignment.BottomStart).padding(4.dp)
                            .clip(RoundedCornerShape(9.dp)).background(Color(0xA6000000))
                            .padding(horizontal = 7.dp, vertical = 1.dp)
                    ) { Text("+${photos.size - 4}", color = Color.White, fontSize = 12.sp, fontWeight = FontWeight.Bold) }
                }
            }
        }
    }
}

@Composable
fun Text(text: String, color: Color = C.Tx, fontSize: TextUnit = 14.sp, fontWeight: FontWeight? = null,
         maxLines: Int = Int.MAX_VALUE, modifier: Modifier = Modifier) {
    androidx.compose.material3.Text(
        text = text,
        color = color,
        fontSize = fontSize,
        fontWeight = fontWeight,
        maxLines = maxLines,
        overflow = TextOverflow.Ellipsis,
        modifier = modifier,
    )
}

@Composable
fun Chip(text: String, on: Boolean = false, modifier: Modifier = Modifier,
         fontSize: TextUnit = 14.sp, color: Color? = null, dashed: Boolean = false, onClick: () -> Unit) {
    Box(
        modifier
            .clip(RoundedCornerShape(20.dp))
            .background(if (on) C.Ac2 else C.Card)
            .border(
                1.dp, if (on) C.Ac else C.Bd, RoundedCornerShape(20.dp),
            )
            .clickable { onClick() }
            .padding(horizontal = 14.dp, vertical = 6.dp)
    ) {
        Text(text, color = color ?: if (on) C.Ac else C.Tx, fontSize = fontSize, fontWeight = FontWeight.SemiBold, maxLines = 1)
    }
}

/** kind 0: the save button (the shop's orange), 1: grey, 2: red outline */
@Composable
fun Btn(text: String, onClick: () -> Unit, modifier: Modifier = Modifier, kind: Int = 0,
        enabled: Boolean = true, fontSize: TextUnit = 16.sp) {
    val bg = when (kind) { 1 -> C.Card; 2 -> Color.Transparent; else -> C.AddBg }
    val fg = when (kind) { 1 -> C.Tx; 2 -> C.Red; else -> Color.White }
    val bd = when (kind) { 1 -> C.Bd; 2 -> C.Red; else -> C.AddBd }
    Box(
        modifier.alpha(if (enabled) 1f else 0.4f)
            .clip(RoundedCornerShape(11.dp)).background(bg)
            .border(1.dp, bd, RoundedCornerShape(11.dp))
            .clickable(enabled = enabled) { onClick() }
            .padding(horizontal = 14.dp, vertical = 7.dp),
        contentAlignment = Alignment.Center,
    ) {
        Text(text, color = fg, fontSize = fontSize, fontWeight = FontWeight.Bold, maxLines = 1)
    }
}

@Composable
fun Field(label: String, value: String, onChange: (String) -> Unit, modifier: Modifier = Modifier,
          placeholder: String = "", keyboard: KeyboardType = KeyboardType.Text) {
    Column(modifier) {
        if (label.isNotEmpty()) {
            Text(label, color = C.Mut, fontSize = 12.5.sp, fontWeight = FontWeight.SemiBold,
                modifier = Modifier.padding(top = 10.dp, bottom = 4.dp))
        }
        BasicTextField(
            value = value,
            onValueChange = onChange,
            singleLine = true,
            textStyle = TextStyle(color = C.Tx, fontSize = 16.sp),
            cursorBrush = SolidColor(C.Ac),
            keyboardOptions = KeyboardOptions(keyboardType = keyboard),
            modifier = Modifier.fillMaxWidth().clip(RoundedCornerShape(11.dp)).background(C.Card)
                .border(1.dp, C.Bd, RoundedCornerShape(11.dp)).padding(horizontal = 10.dp, vertical = 6.dp),
            decorationBox = { inner ->
                Box {
                    if (value.isEmpty() && placeholder.isNotEmpty()) {
                        Text(placeholder, color = C.Mut.copy(alpha = 0.7f), fontSize = 14.sp)
                    }
                    inner()
                }
            },
        )
    }
}

@Composable
fun SectionLabel(text: String, modifier: Modifier = Modifier) {
    Text(text, color = C.Mut, fontSize = 12.5.sp, fontWeight = FontWeight.SemiBold, modifier = modifier.padding(top = 12.dp, bottom = 4.dp))
}

private val CHEX = mapOf(
    "أبيض" to 0xFFF2F2F2, "أسود" to 0xFF23232B, "رمادي" to 0xFF9AA0A6, "أزرق" to 0xFF2F5FA8,
    "أزرق فاتح" to 0xFF6FA8DC, "أحمر" to 0xFFC0392B, "بيج" to 0xFFD8C9A3, "كحلي" to 0xFF22314F,
    "موف" to 0xFFA4417A, "أصفر" to 0xFFE8C33A, "أخضر" to 0xFF2F7D6B, "وردي" to 0xFFD97BA0,
    "بني" to 0xFF8A5A3B, "برتقالي" to 0xFFE0752E, "سماوي" to 0xFF57B6D6, "زيتي" to 0xFF6B7D3A,
    "كريمي" to 0xFFEFE4CF,
)

@Composable
fun Dots(colors: List<String>, modifier: Modifier = Modifier) {
    Row(modifier, horizontalArrangement = Arrangement.spacedBy(3.dp), verticalAlignment = Alignment.CenterVertically) {
        colors.take(4).forEach { c ->
            Box(
                Modifier.size(7.dp).clip(CircleShape)
                    .background(Color((CHEX[c] ?: 0xFF6B6B80).toInt()))
                    .border(0.5.dp, Color(0x40FFFFFF), CircleShape)
            )
        }
        if (colors.size > 4) Text("+${colors.size - 4}", color = C.Mut, fontSize = 10.sp)
    }
}

@Composable
fun BackBar(onBack: () -> Unit) {
    Box(Modifier.fillMaxWidth().padding(start = 16.dp, end = 16.dp, top = 8.dp), contentAlignment = Alignment.CenterStart) {
        Box(
            Modifier.clip(RoundedCornerShape(9.dp)).background(C.Card).border(1.dp, C.Bd, RoundedCornerShape(9.dp))
                .clickable { onBack() }.padding(horizontal = 10.dp, vertical = 6.dp)
        ) { Text("رجوع", color = C.Tx, fontSize = 12.sp, fontWeight = FontWeight.Bold) }
    }
}

/** A panel from the bottom of the screen, the way the web app opens every
    sheet: dark scrim, rounded top corners, 16dp of padding, up to 92% tall. */
@Composable
fun Sheet(onDismiss: () -> Unit, tall: Boolean = false, content: @Composable () -> Unit) {
    Dialog(
        onDismissRequest = onDismiss,
        properties = androidx.compose.ui.window.DialogProperties(usePlatformDefaultWidth = false),
    ) {
        Box(Modifier.fillMaxSize()) {
            Box(Modifier.fillMaxSize().background(Color(0xBB000000)).clickable(
                interactionSource = remember { androidx.compose.foundation.interaction.MutableInteractionSource() },
                indication = null,
            ) { onDismiss() })
            Column(
                Modifier.align(Alignment.BottomCenter).fillMaxWidth()
                    .fillMaxHeight(if (tall) 0.97f else 0.92f)
                    .clip(RoundedCornerShape(topStart = 18.dp, topEnd = 18.dp))
                    .background(C.Bg)
                    .border(1.dp, C.Bd, RoundedCornerShape(topStart = 18.dp, topEnd = 18.dp))
                    .verticalScroll(rememberScrollState())
                    .navigationBarsPadding()
                    .padding(16.dp),
            ) { content() }
        }
    }
}

/** المقاسات الجاهزة: the list of size buttons the form offers, edited here and
    kept with the shop's lists. */
@Composable
fun SizesHost(vm: StoreViewModel) {
    if (!vm.sizesEditOpen) return
    Sheet(onDismiss = { vm.sizesEditOpen = false }) {
        Column {
            Text("المقاسات الجاهزة", color = C.Tx, fontSize = 18.sp, fontWeight = FontWeight.SemiBold)
            Text("الأزرار اللي بتظهر تحت الفورم — اكتبها مفصولة بفاصلة", color = C.Mut, fontSize = 13.sp, modifier = Modifier.padding(top = 4.dp))
            Field("", vm.sizesDraft, { vm.sizesDraft = it }, Modifier.fillMaxWidth().padding(top = 10.dp), placeholder = "S، M، L، XL، XXL")
            Row(Modifier.padding(top = 12.dp), horizontalArrangement = Arrangement.spacedBy(8.dp)) {
                Btn("حفظ", { vm.saveSizesEdit() }, Modifier.weight(1f), fontSize = 16.sp)
                Btn("إلغاء", { vm.sizesEditOpen = false }, Modifier.weight(1f), kind = 1, fontSize = 14.sp)
            }
        }
    }
}

/** The system's own save dialog for a file the shop asked for (a CSV or a
    backup): no permission to ask for, and it lands wherever they choose. */
@Composable
fun CsvHost(vm: StoreViewModel) {
    val ctx = androidx.compose.ui.platform.LocalContext.current

    val csv = vm.pendingCsv
    val csvSaver = androidx.activity.compose.rememberLauncherForActivityResult(
        androidx.activity.result.contract.ActivityResultContracts.CreateDocument("text/csv")
    ) { uri ->
        val data = vm.pendingCsv
        vm.pendingCsv = null
        if (uri != null && data != null) {
            runCatching {
                ctx.contentResolver.openOutputStream(uri)?.use { it.write(data.second.toByteArray()) }
                vm.toast("اتحفظ الملف")
            }.onFailure { vm.toast("الحفظ فشل") }
        }
    }
    androidx.compose.runtime.LaunchedEffect(csv) {
        if (csv != null) csvSaver.launch(csv.first)
    }

    val json = vm.pendingJson
    val jsonSaver = androidx.activity.compose.rememberLauncherForActivityResult(
        androidx.activity.result.contract.ActivityResultContracts.CreateDocument("application/json")
    ) { uri ->
        val data = vm.pendingJson
        vm.pendingJson = null
        if (uri != null && data != null) {
            runCatching {
                ctx.contentResolver.openOutputStream(uri)?.use { it.write(data.second.toByteArray()) }
                vm.toast("اتحفظت النسخة")
            }.onFailure { vm.toast("الحفظ فشل") }
        }
    }
    androidx.compose.runtime.LaunchedEffect(json) {
        if (json != null) jsonSaver.launch(json.first)
    }

    /* putting a backup file back: the shop picks the file, the app reads it */
    val restore = vm.restorePick
    val opener = androidx.activity.compose.rememberLauncherForActivityResult(
        androidx.activity.result.contract.ActivityResultContracts.OpenDocument()
    ) { uri ->
        vm.restorePick = false
        if (uri != null) {
            runCatching {
                ctx.contentResolver.openInputStream(uri)?.use { input ->
                    vm.importBackup(input.readBytes().toString(Charsets.UTF_8))
                }
            }.onFailure { vm.toast("الملف مش مقروء") }
        }
    }
    androidx.compose.runtime.LaunchedEffect(restore) {
        if (restore) opener.launch(arrayOf("application/json", "text/plain", "*/*"))
    }
}

@Composable
fun ToastHost(vm: StoreViewModel) {
    val msg = vm.toastText
    var visible by remember { mutableStateOf(false) }
    LaunchedEffect(msg) {
        if (msg != null) {
            visible = true
            delay(2200)
            visible = false
            vm.toastText = null
        }
    }
    val shown = msg
    if (shown != null && visible) {
        Box(Modifier.fillMaxSize().padding(bottom = 90.dp), contentAlignment = Alignment.BottomCenter) {
            Box(Modifier.clip(RoundedCornerShape(20.dp)).background(C.Tx).padding(horizontal = 18.dp, vertical = 10.dp)) {
                Text(shown, color = C.Bg, fontSize = 14.sp, fontWeight = FontWeight.SemiBold)
            }
        }
    }
}

@Composable
fun BusyHost(vm: StoreViewModel) {
    val b = vm.busy ?: return
    Box(Modifier.fillMaxSize().padding(bottom = 130.dp), contentAlignment = Alignment.BottomCenter) {
        Box(Modifier.clip(RoundedCornerShape(20.dp)).background(C.Card).border(1.dp, C.Bd, RoundedCornerShape(20.dp)).padding(horizontal = 18.dp, vertical = 10.dp)) {
            Text(b, color = C.Tx, fontSize = 14.sp)
        }
    }
}

@Composable
fun ConfirmHost(vm: StoreViewModel) {
    val c = vm.confirm ?: return
    Sheet(onDismiss = { vm.confirm = null }) {
        Column {
            Text(c.message, color = C.Tx, fontSize = 17.sp, fontWeight = FontWeight.SemiBold)
            Row(Modifier.padding(top = 16.dp).fillMaxWidth(), horizontalArrangement = Arrangement.spacedBy(8.dp)) {
                Btn(c.ok, {
                    val run = c.run
                    vm.confirm = null
                    run()
                }, Modifier.weight(1f), kind = 2)
                Btn("رجوع", { vm.confirm = null }, Modifier.weight(1f), kind = 1)
            }
        }
    }
}

@Composable
fun ExitDialog(vm: StoreViewModel, onExit: () -> Unit) {
    Sheet(onDismiss = { vm.askExit = false }) {
        Column {
            Text("تخرج من التطبيق؟", color = C.Tx, fontSize = 17.sp, fontWeight = FontWeight.SemiBold)
            Row(Modifier.padding(top = 16.dp).fillMaxWidth(), horizontalArrangement = Arrangement.spacedBy(8.dp)) {
                Btn("أيوه، اخرج", {
                    vm.askExit = false
                    onExit()
                }, Modifier.weight(1f), kind = 2)
                Btn("رجوع", { vm.askExit = false }, Modifier.weight(1f), kind = 1)
            }
        }
    }
}

@Composable
fun Divider(modifier: Modifier = Modifier) {
    Box(modifier.fillMaxWidth().height(1.dp).background(C.Bd))
}

/** The tools sheet: where the pictures live and the app's version. */
@Composable
fun ToolsHost(vm: StoreViewModel) {
    if (!vm.toolsOpen) return
    Sheet(onDismiss = { vm.toolsOpen = false }) {
        Column {
            Text("الأدوات", color = C.Tx, fontSize = 17.sp, fontWeight = FontWeight.SemiBold)
            Text("المظهر", color = C.Mut, fontSize = 12.5.sp, fontWeight = FontWeight.SemiBold, modifier = Modifier.padding(top = 14.dp))
            Row(Modifier.fillMaxWidth().padding(top = 6.dp), horizontalArrangement = Arrangement.spacedBy(8.dp)) {
                listOf(
                    Triple("dark", com.ahmedeliwa.store.R.drawable.ic_moon, "داكن"),
                    Triple("light", com.ahmedeliwa.store.R.drawable.ic_sun, "فاتح"),
                    Triple("auto", com.ahmedeliwa.store.R.drawable.ic_auto, "تلقائي"),
                ).forEach { (k, icon, label) ->
                    val on = vm.theme == k
                    Row(
                        Modifier.weight(1f).clip(RoundedCornerShape(20.dp))
                            .background(if (on) C.Ac2 else C.Card)
                            .border(1.dp, if (on) C.Ac else C.Bd, RoundedCornerShape(20.dp))
                            .clickable { vm.chooseTheme(k) }
                            .padding(horizontal = 12.dp, vertical = 12.dp),
                        verticalAlignment = Alignment.CenterVertically,
                        horizontalArrangement = Arrangement.Center,
                    ) {
                        androidx.compose.material3.Icon(
                            androidx.compose.ui.res.painterResource(icon), contentDescription = null,
                            tint = if (on) C.Ac else C.Tx, modifier = Modifier.size(17.dp),
                        )
                        Text(label, color = if (on) C.Ac else C.Tx, fontSize = 15.sp,
                            fontWeight = FontWeight.SemiBold, modifier = Modifier.padding(start = 6.dp), maxLines = 1)
                    }
                }
            }
            Text("صور القطع على السحابة، ونسخة على كل موبايل", color = C.Mut, fontSize = 13.sp, modifier = Modifier.padding(top = 10.dp))
            if (vm.isAdmin) {
                Btn("المستخدمين والصلاحيات", { vm.toolsOpen = false; vm.usersOpen = true; vm.loadUsers() }, Modifier.fillMaxWidth().padding(top = 12.dp), kind = 1, fontSize = 16.sp)
            }
            Btn("نسخة احتياطية", { vm.toolsOpen = false; vm.exportBackup() }, Modifier.fillMaxWidth().padding(top = 8.dp), kind = 1, fontSize = 16.sp)
            Btn("استرجاع نسخة", { vm.toolsOpen = false; vm.restorePick = true }, Modifier.fillMaxWidth().padding(top = 8.dp), kind = 1, fontSize = 16.sp)
            Btn("جرد المخزون", { vm.toolsOpen = false; vm.counted.clear(); vm.countOpen = true }, Modifier.fillMaxWidth().padding(top = 12.dp), kind = 1, fontSize = 16.sp)
            Btn("تسجيل خروج", { vm.toolsOpen = false; vm.signOut() }, Modifier.fillMaxWidth().padding(top = 12.dp), kind = 1, fontSize = 16.sp)
            Btn("إغلاق", { vm.toolsOpen = false }, Modifier.fillMaxWidth().padding(top = 8.dp), kind = 1, fontSize = 14.sp)
            Text("v${BuildConfig.VERSION_NAME}", color = C.Mut, fontSize = 11.sp, modifier = Modifier.padding(top = 12.dp))
        }
    }
}
