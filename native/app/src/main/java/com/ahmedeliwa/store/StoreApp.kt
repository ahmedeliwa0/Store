package com.ahmedeliwa.store

import android.app.Application
import com.ahmedeliwa.store.data.AppDatabase
import com.ahmedeliwa.store.data.StoreRepo

class StoreApp : Application() {
    lateinit var repo: StoreRepo
        private set

    override fun onCreate() {
        super.onCreate()
        repo = StoreRepo(AppDatabase.build(this))
    }
}
