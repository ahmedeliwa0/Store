package com.ahmedeliwa.store.data

import kotlinx.coroutines.flow.Flow
import kotlinx.coroutines.flow.map

/** The on-device store. Everything the screens read or write goes through here,
    so the app works with no network and the Firestore sync can sit behind it
    later without the screens changing. */
class StoreRepo(private val db: AppDatabase) {

    /** filled by the app: every write here also queues the same change for the
        shop's database, and the phone never waits for it */
    var sync: Sync? = null

    private suspend fun queued(coll: String, doc: String, op: String = "set") = sync?.enqueue(coll, doc, op)

    val items: Flow<List<Item>> = db.items().observe().map { list -> list.map { it.toItem() } }

    val lists: Flow<Lists> = db.cfg().observe(LISTS_KEY).map { it?.v?.let(::listsFromJson) ?: Lists() }

    suspend fun count(): Int = db.items().count()

    suspend fun save(item: Item) {
        val now = System.currentTimeMillis()
        db.items().upsert(item.copy(updatedAt = now).toEntity(now))
        queued("items", item.id)
    }

    suspend fun delete(id: String) {
        db.items().delete(id)
        queued("items", id, "delete")
    }

    /** Pieces with at least one picture that has not reached Drive yet. */
    suspend fun pendingPhotos(): List<Item> = db.items().pendingPhotos().map { it.toItem() }

    /** a small setting the app keeps with the shop's data (the theme, today) */
    suspend fun saveCfg(k: String, v: String) {
        db.cfg().put(CfgEntity(k, v))
    }

    suspend fun cfg(k: String): String? = db.cfg().byId(k)?.v

    suspend fun saveLists(l: Lists) {
        db.cfg().put(CfgEntity(LISTS_KEY, listsToJson(l)))
        queued("cfg", LISTS_KEY)
    }

    /* ---------- the shop's day ---------- */

    val sales: Flow<List<SaleEntity>> = db.sales().observe()
    val expenses: Flow<List<ExpenseEntity>> = db.expenses().observe()
    val days: Flow<List<DayEntity>> = db.days().observe()

    /* ---------- the boxes kept aside ---------- */

    val stock: Flow<List<StockEntity>> = db.stock().observe()

    suspend fun saveStock(e: StockEntity) {
        db.stock().upsert(e)
        queued("stock", e.id)
    }

    suspend fun stockCount(): Int = db.stock().count()

    suspend fun stockBox(id: String): StockEntity? = db.stock().byId(id)

    suspend fun deleteStock(id: String) {
        db.stock().delete(id)
        queued("stock", id, "delete")
    }

    suspend fun openDay(): DayEntity? = db.days().openDay()

    suspend fun startDay(cash: Double): DayEntity {
        val d = DayEntity(uid("d"), System.currentTimeMillis(), cash, 0L, null, 0, 0.0, 0.0, 0.0, 0, 0, 0.0, 0.0, 0.0)
        db.days().upsert(d)
        queued("days", d.id)
        return d
    }

    suspend fun closeDay(d: DayEntity, closeCash: Double?, sum: Double, rtn: Double, net: Double,
                         orders: Int, pieces: Int, disc: Double, cash: Double, wallet: Double) {
        db.days().upsert(
            d.copy(close = System.currentTimeMillis(), closeCash = closeCash, sum = sum, rtn = rtn,
                net = net, orders = orders, pieces = pieces, disc = disc, cash = cash, wallet = wallet)
        )
        queued("days", d.id)
    }

    suspend fun saveExpense(e: ExpenseEntity) {
        db.expenses().insert(e)
        queued("expenses", e.id)
    }

    suspend fun saveDay(d: DayEntity) {
        db.days().upsert(d)
        queued("days", d.id)
    }

    suspend fun deleteExpense(id: String) {
        db.expenses().delete(id)
        queued("expenses", id, "delete")
    }

    suspend fun deleteSale(id: String) {
        db.sales().delete(id)
        queued("sales", id, "delete")
    }

    suspend fun deleteClosedDays() {
        db.days().deleteClosed()
    }

    suspend fun addExpense(amount: Double, cat: String, title: String, note: String) {
        val x = ExpenseEntity(uid("x"), amount, cat, title, note, System.currentTimeMillis())
        db.expenses().insert(x)
        queued("expenses", x.id)
    }

    /** Writes the order's units as sale rows and takes them out of the pieces. */
    suspend fun saveOrder(rows: List<SaleEntity>, moves: List<StockMove>) {
        db.sales().insertAll(rows)
        rows.forEach { queued("sales", it.id) }
        moves.forEach { m -> adjustStock(m.itemId, m.sizeIndex, m.color, -m.n) }
    }

    /** Pieces that came back: their sale rows carry the return, and the pieces
        go back into the stock they came from. */
    suspend fun saveReturn(rows: List<SaleEntity>, moves: List<StockMove>) {
        db.sales().update(rows)
        rows.forEach { queued("sales", it.id) }
        moves.forEach { m -> adjustStock(m.itemId, m.sizeIndex, m.color, m.n) }
    }

    /** One size (and colour) of one piece gains or loses a number of pieces. */
    suspend fun adjustStock(itemId: String, sizeIndex: Int, color: String, delta: Int) {
        val e = db.items().byId(itemId) ?: return
        val item = e.toItem()
        val sizes = item.sizes.mapIndexed { i, r ->
            if (i != sizeIndex) r else {
                val cq = if (r.cq.isEmpty()) r.cq else r.cq.map { c -> if (c.c == color) c.copy(q = (c.q + delta).coerceAtLeast(0)) else c }
                val q = if (cq.isEmpty()) (r.q + delta).coerceAtLeast(0) else cq.sumOf { it.q }
                r.copy(q = q, cq = cq)
            }
        }
        save(item.copy(sizes = sizes))
    }

    companion object {
        const val LISTS_KEY = "lists"
    }
}

fun Item.blob(): String = norm(
    listOf(name, code, cat, color, loc, grp, N(price), sizes.joinToString(" ") { rowLabel(it) + " " + it.s + " " + it.a + " " + it.b })
        .joinToString(" ")
)

fun Item.toEntity(now: Long) = ItemEntity(
    id = id,
    name = name,
    code = code,
    cat = cat,
    color = color,
    price = price,
    cost = cost,
    loc = loc,
    grp = grp,
    photosJson = photosToJson(photos),
    sizesJson = sizesToJson(sizes),
    bc = bc,
    total = total,
    blob = blob(),
    updatedAt = if (updatedAt > 0) updatedAt else now,
)

fun ItemEntity.toItem() = Item(
    id = id,
    name = name,
    code = code,
    cat = cat,
    color = color,
    price = price,
    cost = cost,
    loc = loc,
    grp = grp,
    photos = photosFromJson(photosJson),
    sizes = sizesFromJson(sizesJson),
    bc = bc,
    updatedAt = updatedAt,
)


data class StockMove(val itemId: String, val sizeIndex: Int, val color: String, val n: Int)
