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
import androidx.room.Update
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
    val bc: String,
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

/** Documents that changed on this phone and have not reached the shop's
    database yet: the shop never waits for the network to save. */
@Entity(tableName = "outbox")
data class OutboxEntity(
    @PrimaryKey val id: String,
    val coll: String,
    val doc: String,
    val op: String,
    val ts: Long,
)

@Dao
interface OutboxDao {
    @Query("SELECT * FROM outbox ORDER BY ts ASC")
    suspend fun all(): List<OutboxEntity>

    @Query("SELECT COUNT(*) FROM outbox WHERE id = :id")
    suspend fun has(id: String): Int

    @Insert(onConflict = OnConflictStrategy.REPLACE)
    suspend fun put(e: OutboxEntity)

    @Query("DELETE FROM outbox WHERE id = :id")
    suspend fun remove(id: String)
}

@Entity(tableName = "cfg")
data class CfgEntity(@PrimaryKey val k: String, val v: String)

@Dao
interface CfgDao {
    @Query("SELECT * FROM cfg WHERE k = :k")
    fun observe(k: String): Flow<CfgEntity?>

    @Query("SELECT * FROM cfg WHERE k = :k")
    suspend fun byId(k: String): CfgEntity?

    @Insert(onConflict = OnConflictStrategy.REPLACE)
    suspend fun put(e: CfgEntity)
}

@Entity(tableName = "sales")
data class SaleEntity(
    @PrimaryKey val id: String,
    val oid: String,
    val itemId: String,
    val name: String,
    val color: String,
    val code: String,
    val size: String,
    val st: String,
    val list: Double,
    val price: Double,
    val cost: Double?,
    val ts: Long,
    val pay: String,
    val wal: Double?,
    val ret: Long,
    val refund: Double,
    val exch: Int,
    val cname: String,
    val cphone: String,
)

@Entity(tableName = "expenses")
data class ExpenseEntity(
    @PrimaryKey val id: String,
    val amount: Double,
    val cat: String,
    val title: String,
    val note: String,
    val ts: Long,
)

@Entity(tableName = "days")
data class DayEntity(
    @PrimaryKey val id: String,
    val open: Long,
    val openCash: Double,
    val close: Long,
    val closeCash: Double?,
    val auto: Int,
    val sum: Double,
    val rtn: Double,
    val net: Double,
    val orders: Int,
    val pieces: Int,
    val disc: Double,
    val cash: Double,
    val wallet: Double,
)

@Entity(tableName = "stock")
data class StockEntity(
    @PrimaryKey val id: String,
    val photosJson: String,
    val note: String,
    val ts: Long,
    val qty: Int,
    val code: String,
)

@Dao
interface StockDao {
    @Query("SELECT * FROM stock ORDER BY ts DESC")
    fun observe(): Flow<List<StockEntity>>

    @Query("SELECT * FROM stock WHERE id = :id")
    suspend fun byId(id: String): StockEntity?

    @Query("SELECT COUNT(*) FROM stock")
    suspend fun count(): Int

    @Insert(onConflict = OnConflictStrategy.REPLACE)
    suspend fun upsert(e: StockEntity)

    @Query("DELETE FROM stock WHERE id = :id")
    suspend fun delete(id: String)
}

@Dao
interface SaleDao {
    @Query("SELECT * FROM sales ORDER BY ts DESC")
    fun observe(): Flow<List<SaleEntity>>

    @Query("SELECT * FROM sales WHERE id = :id")
    suspend fun byId(id: String): SaleEntity?

    @Insert(onConflict = OnConflictStrategy.REPLACE)
    suspend fun insertAll(rows: List<SaleEntity>)

    @Update
    suspend fun update(rows: List<SaleEntity>)

    @Query("DELETE FROM sales WHERE id = :id")
    suspend fun delete(id: String)
}

@Dao
interface ExpenseDao {
    @Query("SELECT * FROM expenses ORDER BY ts DESC")
    fun observe(): Flow<List<ExpenseEntity>>

    @Query("SELECT * FROM expenses WHERE id = :id")
    suspend fun byId(id: String): ExpenseEntity?

    @Insert(onConflict = OnConflictStrategy.REPLACE)
    suspend fun insert(e: ExpenseEntity)

    @Query("DELETE FROM expenses WHERE id = :id")
    suspend fun delete(id: String)
}

@Dao
interface DayDao {
    @Query("SELECT * FROM days ORDER BY open DESC")
    fun observe(): Flow<List<DayEntity>>

    @Query("SELECT * FROM days WHERE id = :id")
    suspend fun byId(id: String): DayEntity?

    @Query("SELECT * FROM days WHERE close = 0 ORDER BY open DESC LIMIT 1")
    suspend fun openDay(): DayEntity?

    @Insert(onConflict = OnConflictStrategy.REPLACE)
    suspend fun upsert(e: DayEntity)

    @Query("DELETE FROM days WHERE close > 0")
    suspend fun deleteClosed()
}

@Database(
    entities = [ItemEntity::class, CfgEntity::class, SaleEntity::class, ExpenseEntity::class, DayEntity::class, StockEntity::class, OutboxEntity::class],
    version = 5,
    exportSchema = false,
)
abstract class AppDatabase : RoomDatabase() {
    abstract fun items(): ItemDao
    abstract fun cfg(): CfgDao
    abstract fun sales(): SaleDao
    abstract fun expenses(): ExpenseDao
    abstract fun days(): DayDao
    abstract fun stock(): StockDao

    abstract fun outbox(): OutboxDao

    companion object {
        fun build(ctx: Context): AppDatabase =
            Room.databaseBuilder(ctx, AppDatabase::class.java, "store.db")
                .fallbackToDestructiveMigration()
                .build()
    }
}
