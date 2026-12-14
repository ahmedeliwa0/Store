package com.ahmedeliwa.store.data

import kotlinx.coroutines.flow.Flow
import kotlinx.coroutines.flow.map

/** The on-device store. Everything the screens read or write goes through here,
    so the app works with no network and the Firestore sync can sit behind it
    later without the screens changing. */
class StoreRepo(private val db: AppDatabase) {

    val items: Flow<List<Item>> = db.items().observe().map { list -> list.map { it.toItem() } }

    val lists: Flow<Lists> = db.cfg().observe(LISTS_KEY).map { it?.v?.let(::listsFromJson) ?: Lists() }

    suspend fun count(): Int = db.items().count()

    suspend fun save(item: Item) {
        val now = System.currentTimeMillis()
        db.items().upsert(item.copy(updatedAt = now).toEntity(now))
    }

    suspend fun delete(id: String) = db.items().delete(id)

    /** Pieces with at least one picture that has not reached Drive yet. */
    suspend fun pendingPhotos(): List<Item> = db.items().pendingPhotos().map { it.toItem() }

    suspend fun saveLists(l: Lists) = db.cfg().put(CfgEntity(LISTS_KEY, listsToJson(l)))

    companion object {
        const val LISTS_KEY = "lists"
    }
}

fun Item.blob(): String = norm(
    listOf(name, code, cat, color, loc, grp, N(price), sizes.joinToString(" ") { rowLabel(it) + " " + it.s + " " + it.a + " " + it.b })
        .joinToString(" ")
)

private fun Item.toEntity(now: Long) = ItemEntity(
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
    total = total,
    blob = blob(),
    updatedAt = if (updatedAt > 0) updatedAt else now,
)

private fun ItemEntity.toItem() = Item(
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
    updatedAt = updatedAt,
)
