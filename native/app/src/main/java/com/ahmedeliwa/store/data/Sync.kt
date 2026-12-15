package com.ahmedeliwa.store.data

import kotlinx.coroutines.CoroutineScope
import kotlinx.coroutines.launch
import org.json.JSONObject
import java.util.concurrent.atomic.AtomicBoolean

/** The shop's own database, behind the phone's.

    Two directions, both safe to run with no network:
      up    every change made here is queued in the outbox and pushed when the
            phone has a connection, so saving a sale never waits for the net
      down  the shop's documents are read into the phone on sign-in, so a phone
            that was just installed shows the real pieces, sales and days

    A document the phone has not pushed yet is never overwritten by a pull:
    the outbox row is the tie-breaker. */
class Sync(private val db: AppDatabase, private val scope: CoroutineScope) {

    /** set by the app after sign-in and after every token refresh */
    var session: Fs.Session? = null

    private val out = db.outbox()
    private val running = AtomicBoolean(false)

    /* ---------- up ---------- */

    suspend fun enqueue(coll: String, doc: String, op: String = "set") {
        out.put(OutboxEntity("$coll/$doc", coll, doc, op, System.currentTimeMillis()))
        kick()
    }

    /** pushes in the background; a failure leaves the rows queued */
    fun kick() {
        if (session == null) return
        scope.launch { runCatching { flush() } }
    }

    suspend fun flush(): Int {
        if (!running.compareAndSet(false, true)) return 0
        var sent = 0
        try {
            val s = fresh() ?: return 0
            out.all().forEach { row ->
                val ok = runCatching {
                    if (row.op == "delete") {
                        Fs.delete(s, row.coll, row.doc)
                    } else {
                        val fields = fieldsOf(row.coll, row.doc)
                        if (fields == null) Fs.delete(s, row.coll, row.doc) else Fs.set(s, row.coll, row.doc, fields)
                    }
                }.isSuccess
                if (ok) {
                    out.remove(row.id)
                    sent++
                }
            }
        } finally {
            running.set(false)
        }
        return sent
    }

    private suspend fun fieldsOf(coll: String, doc: String): Map<String, Any?>? = when (coll) {
        "items" -> db.items().byId(doc)?.let { itemFields(it.toItem()) }
        "sales" -> db.sales().byId(doc)?.let { saleFields(it) }
        "days" -> db.days().byId(doc)?.let { dayFields(it) }
        "expenses" -> db.expenses().byId(doc)?.let { expenseFields(it) }
        "stock" -> db.stock().byId(doc)?.let { stockFields(it) }
        "cfg" -> when (doc) {
            StoreRepo.LISTS_KEY -> db.cfg().byId(doc)?.let { listsFields(listsFromJson(it.v)) }
            "theme" -> db.cfg().byId("theme")?.let { mapOf("m" to it.v) }
            else -> null
        }
        else -> null
    }

    /* ---------- down ---------- */

    suspend fun pull(): Int {
        val s = fresh() ?: return 0
        var n = 0
        runCatching {
            Fs.list(s, "items").forEach { o ->
                val id = o.optString("_id")
                if (id.isEmpty() || out.has("items/$id") > 0) return@forEach
                val item = ensureCodes(itemFromDoc(id, o))
                db.items().upsert(item.toEntity(if (item.updatedAt > 0) item.updatedAt else System.currentTimeMillis()))
                n++
            }
        }
        runCatching {
            Fs.list(s, "stock").forEach { o ->
                val id = o.optString("_id")
                if (id.isEmpty() || out.has("stock/$id") > 0) return@forEach
                db.stock().upsert(stockFromDoc(id, o))
                n++
            }
        }
        runCatching {
            Fs.list(s, "sales").forEach { o ->
                val id = o.optString("_id")
                if (id.isEmpty() || out.has("sales/$id") > 0) return@forEach
                db.sales().insertAll(listOf(saleFromDoc(id, o)))
                n++
            }
        }
        runCatching {
            Fs.list(s, "expenses").forEach { o ->
                val id = o.optString("_id")
                if (id.isEmpty() || out.has("expenses/$id") > 0) return@forEach
                db.expenses().insert(expenseFromDoc(id, o))
                n++
            }
        }
        runCatching {
            Fs.list(s, "days").forEach { o ->
                val id = o.optString("_id")
                if (id.isEmpty() || out.has("days/$id") > 0) return@forEach
                db.days().upsert(dayFromDoc(id, o))
                n++
            }
        }
        runCatching {
            val th = Fs.get(s, "cfg", "theme")
            val m = th?.optString("m") ?: ""
            if (m in listOf("dark", "light", "auto") && out.has("cfg/theme") == 0) {
                db.cfg().put(CfgEntity("theme", m))
                n++
            }
        }
        runCatching {
            val lists = Fs.get(s, "cfg", StoreRepo.LISTS_KEY)
            if (lists != null && out.has("cfg/${StoreRepo.LISTS_KEY}") == 0) {
                val l = listsFromDoc(lists)
                if (l.locs.isNotEmpty() || l.grps.isNotEmpty() || l.sz.isNotEmpty()) {
                    db.cfg().put(CfgEntity(StoreRepo.LISTS_KEY, listsToJson(l)))
                    n++
                }
            }
        }
        return n
    }

    /* ---------- the token ---------- */

    /** a token good for the next call; Firebase's lasts an hour */
    private suspend fun fresh(): Fs.Session? {
        val s = session ?: return null
        if (s.idToken.isNotEmpty() && System.currentTimeMillis() - s.madeAt < 50 * 60 * 1000L) return s
        val r = runCatching { Fs.refresh(s) }.getOrNull() ?: return null
        session = r
        return r
    }
}

/** Firestore hands back plain values; a document read as JSON keeps them. */
fun docName(o: JSONObject): String = o.optString("_id")
