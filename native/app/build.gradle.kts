import java.io.File

plugins {
    id("com.android.application")
    id("org.jetbrains.kotlin.android")
    id("org.jetbrains.kotlin.plugin.compose")
    id("com.google.devtools.ksp")
}

android {
    namespace = "com.ahmedeliwa.store"
    compileSdk = 35

    defaultConfig {
        applicationId = "com.ahmedeliwa.store.native"
        minSdk = 24
        targetSdk = 35
        versionCode = 400
        versionName = "4.0"
        /* the key the shop's photo worker wants for an upload; the CI fills it
           from the repo secret, and a build without it still runs, keeping the
           pictures on the phone */
        val photoKey = (project.findProperty("storePhotoKey") as String?) ?: System.getenv("STORE_PHOTO_KEY") ?: ""
        buildConfigField("String", "PHOTO_KEY", "\"$photoKey\"")
        /* The shop's Firebase key, read from the google-services.json the shop
           downloaded for this app, so there is one place it lives and nobody
           copies it by hand. A build-time override exists for a different
           project, but the shop's own file is the default. */
        val gsFile = file("google-services.json")
        val gsKey = if (gsFile.exists()) {
            Regex("\"current_key\"\\s*:\\s*\"([^\"]+)\"").find(gsFile.readText())?.groupValues?.get(1) ?: ""
        } else ""
        val fbKey = (project.findProperty("fbKey") as String?) ?: System.getenv("STORE_FB_KEY")
            ?: gsKey.ifEmpty { "AIzaSyC6NThOIKYL_xUFI27Wxc108BMVXDvcDyA" }
        buildConfigField("String", "FB_KEY", "\"$fbKey\"")
    }

    signingConfigs {
        create("release") {
            val ks = System.getenv("STORE_KEYSTORE")
            if (!ks.isNullOrBlank() && File(ks).exists()) {
                storeFile = File(ks)
                storePassword = System.getenv("STORE_KEYSTORE_PASS")
                keyAlias = System.getenv("STORE_KEY_ALIAS")
                keyPassword = System.getenv("STORE_KEYSTORE_PASS")
            }
        }
    }

    buildTypes {
        release {
            /* what every published app does: the code and resources nothing
               reaches are dropped, which is most of the 27 MB the first build
               weighed. The libraries ship their own keep rules. */
            isMinifyEnabled = true
            isShrinkResources = true
            proguardFiles(getDefaultProguardFile("proguard-android-optimize.txt"), "proguard-rules.pro")
            signingConfig = if (signingConfigs.getByName("release").storeFile != null)
                signingConfigs.getByName("release") else signingConfigs.getByName("debug")
        }
    }

    compileOptions {
        sourceCompatibility = JavaVersion.VERSION_17
        targetCompatibility = JavaVersion.VERSION_17
    }
    kotlinOptions {
        jvmTarget = "17"
    }
    buildFeatures {
        compose = true
        buildConfig = true
    }
    packaging {
        resources.excludes += setOf("/META-INF/{AL2.0,LGPL2.1}")
    }
}

dependencies {
    implementation(platform("androidx.compose:compose-bom:2024.10.01"))
    implementation("androidx.compose.ui:ui")
    implementation("androidx.compose.ui:ui-graphics")
    implementation("androidx.compose.foundation:foundation")
    implementation("androidx.compose.material3:material3")
    implementation("androidx.activity:activity-compose:1.9.3")
    implementation("androidx.core:core-ktx:1.13.1")
    implementation("androidx.lifecycle:lifecycle-runtime-compose:2.8.7")
    implementation("androidx.lifecycle:lifecycle-viewmodel-compose:2.8.7")
    implementation("androidx.room:room-runtime:2.6.1")
    implementation("androidx.room:room-ktx:2.6.1")
    ksp("androidx.room:room-compiler:2.6.1")
    implementation("androidx.exifinterface:exifinterface:1.3.7")
    implementation("androidx.print:print:1.0.0")
    implementation("androidx.camera:camera-camera2:1.3.4")
    implementation("androidx.camera:camera-lifecycle:1.3.4")
    implementation("androidx.camera:camera-view:1.3.4")
    implementation("com.google.mlkit:barcode-scanning:17.2.0")
    implementation("org.jetbrains.kotlinx:kotlinx-coroutines-android:1.8.1")
    testImplementation("junit:junit:4.13.2")
    /* the real org.json for the unit tests: the phone's version is only a stub
       on a desktop JVM, and the sync mapping is worth testing */
    testImplementation("org.json:json:20240303")
}
