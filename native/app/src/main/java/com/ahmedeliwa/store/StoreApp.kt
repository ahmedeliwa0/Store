package com.ahmedeliwa.store

import android.app.Application
import com.ahmedeliwa.store.data.AppDatabase
import com.ahmedeliwa.store.data.StoreRepo
import com.ahmedeliwa.store.photo.PhotoRepo
import com.ahmedeliwa.store.photo.PhotoStore
import com.ahmedeliwa.store.photo.Photos
import kotlinx.coroutines.CoroutineScope
import kotlinx.coroutines.Dispatchers
import kotlinx.coroutines.launch

class StoreApp : Application() {
    lateinit var repo: StoreRepo
        private set

    override fun onCreate() {
        super.onCreate()
        repo = StoreRepo(AppDatabase.build(this))
        Photos.repo = PhotoRepo(this)
        /* the phone is not an archive: the oldest downloaded pictures go first,
           and Drive still has them */
        CoroutineScope(Dispatchers.IO).launch { PhotoStore.trim(this@StoreApp) }
    }
}
