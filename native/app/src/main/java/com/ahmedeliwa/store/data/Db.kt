package com.ahmedeliwa.store.data

import android.content.Context
import androidx.room.Dao
import androidx.room.Database
import androidx.room.Entity
import androidx.room.Insert
import androidx.room.OnConflictStrategy
import androidx.room.PrimaryKey
import androidx.room.Query
import androidx.room.Room
import androidx.room.RoomDatabase
import kotlinx.coroutines.flow.Flow

@Entity(tableName = "items")
data class ItemEntity(
    @PrimaryKey val id: String,
    val name: String,
    val code: String,
    val cat: String,
    val color: String,
    val price: Double,
    val cost: Double?,
    val loc: String,
    val grp: String,
    val photosJson: String,
    val sizesJson: String,
    val total: Int,
    val blob: String,
    val updatedAt: Long,
)

@Dao
interface ItemDao {
    @Query("SELECT * FROM items ORDER BY updatedAt DESC")
    fun observe(): Flow<List<ItemEntity>>

    @Query("SELECT * FROM items WHERE id = :id")
    suspend fun byId(id: String): ItemEntity?

    @Query("SELECT COUNT(*) FROM items")
    suspend fun count(): Int

    @Query("SELECT * FROM items WHERE photosJson LIKE '%local:%'")
    suspend fun pendingPhotos(): List<ItemEntity>

    @Insert(onConflict = OnConflictStrategy.REPLACE)
    suspend fun upsert(e: ItemEntity)

    @Query("DELETE FROM items WHERE id = :id")
    suspend fun delete(id: String)
}

@Entity(tableName = "cfg")
data class CfgEntity(@PrimaryKey val k: String, val v: String)

@Dao
interface CfgDao {
    @Query("SELECT * FROM cfg WHERE k = :k")
    fun observe(k: String): Flow<CfgEntity?>

    @Insert(onConflict = OnConflictStrategy.REPLACE)
    suspend fun put(e: CfgEntity)
}

@Database(entities = [ItemEntity::class, CfgEntity::class], version = 1, exportSchema = false)
abstract class AppDatabase : RoomDatabase() {
    abstract fun items(): ItemDao
    abstract fun cfg(): CfgDao

    companion object {
        fun build(ctx: Context): AppDatabase =
            Room.databaseBuilder(ctx, AppDatabase::class.java, "store.db").build()
    }
}
