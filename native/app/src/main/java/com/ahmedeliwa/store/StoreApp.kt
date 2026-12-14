package com.ahmedeliwa.store

import android.app.Application
import com.ahmedeliwa.store.data.AppDatabase
import com.ahmedeliwa.store.data.Fs
import com.ahmedeliwa.store.data.StoreRepo
import com.ahmedeliwa.store.data.Sync
import com.ahmedeliwa.store.photo.PhotoRepo
import com.ahmedeliwa.store.photo.PhotoStore
import com.ahmedeliwa.store.photo.Photos
import kotlinx.coroutines.CoroutineScope
import kotlinx.coroutines.SupervisorJob
import kotlinx.coroutines.Dispatchers
import kotlinx.coroutines.launch

class StoreApp : Application() {
    lateinit var repo: StoreRepo
        private set
    lateinit var sync: Sync
        private set

    override fun onCreate() {
        super.onCreate()
        val db = AppDatabase.build(this)
        repo = StoreRepo(db)
        sync = Sync(db, CoroutineScope(SupervisorJob() + Dispatchers.IO))
        repo.sync = sync
        Fs.identify(this)
        Photos.repo = PhotoRepo(this)
        /* the phone is not an archive: the oldest downloaded pictures go first,
           and Drive still has them */
        CoroutineScope(Dispatchers.IO).launch { PhotoStore.trim(this@StoreApp) }
    }
}
