package com.ahmedeliwa.store.data

/** What the piece form's text turns into when the shop saves it.

    Pure on purpose: the form keeps text while the shop types, and this is the
    one place that decides what those characters mean. A test can hold it
    without a screen or a database. */

data class DraftRow(
    val t: String = "size",
    val s: String = "",
    val a: String = "",
    val b: String = "",
    val q: String = "1",
    val pr: String = "",
    val cq: Map<String, String> = emptyMap(),
    val cqPr: Map<String, String> = emptyMap(),
)

data class DraftPiece(
    val id: String? = null,
    val name: String = "",
    val code: String = "",
    val colors: List<String> = emptyList(),
    val price: String = "",
    val cost: String = "",
    val loc: String = "",
    val grp: String = "",
    val photos: List<String> = emptyList(),
    val rows: List<DraftRow> = emptyList(),
    /** the code the piece already had, kept so a printed label stays valid */
    val oldBc: String = "",
    /** a fresh id, given by the caller so a retry writes the same document */
    val newId: String = "",
)

sealed interface DraftSave {
    data class Ok(val item: Item) : DraftSave
    data class Bad(val message: String) : DraftSave
}

fun mapDraft(d: DraftPiece): DraftSave {
    val name = d.name.trim()
    if (name.isEmpty()) return DraftSave.Bad("اكتب الاسم")
    val price = d.price.trim().toDoubleOrNull()
    if (price == null || price < 0) return DraftSave.Bad("اكتب السعر")

    val colors = d.colors.map { it.trim() }.filter { it.isNotEmpty() }.distinct()
    val rows = mutableListOf<SizeRow>()
    val seen = mutableSetOf<String>()

    for (r in d.rows) {
        val both = r.t == "both"
        val s = if (both) listOf(r.a.trim(), r.b.trim()).filter { it.isNotEmpty() }.joinToString(" / ")
        else r.s.trim()
        if (s.isEmpty()) continue
        val key = if (both) "b|${r.a.trim().lowercase()}|${r.b.trim().lowercase()}"
        else (if (r.t == "age") "a|" else "s|") + s.lowercase()
        if (!seen.add(key)) return DraftSave.Bad("المقاس $s متكرر — ادمجه في صف واحد")

        val cq = if (colors.isNotEmpty()) colors.map { c ->
            val q = (r.cq[c] ?: "").toIntOrNull() ?: 0
            ColorQty(c, q.coerceAtLeast(0), r.cqPr[c]?.toDoubleOrNull()?.takeIf { it >= 0 })
        } else emptyList()

        rows.add(
            SizeRow(
                s = s,
                t = r.t,
                a = if (both) r.a.trim() else "",
                b = if (both) r.b.trim() else "",
                q = if (colors.isNotEmpty()) cq.sumOf { it.q } else (r.q.toIntOrNull() ?: 0).coerceAtLeast(0),
                cq = cq,
                pr = r.pr.trim().toDoubleOrNull()?.takeIf { it >= 0 },
            )
        )
    }

    val item = ensureCodes(
        Item(
            id = d.id ?: d.newId.ifEmpty { uid("i") },
            name = name,
            code = d.code.trim(),
            cat = name,
            color = colors.joinToString("، "),
            price = price,
            cost = d.cost.trim().toDoubleOrNull()?.takeIf { it >= 0 },
            loc = d.loc,
            grp = d.grp,
            photos = d.photos,
            sizes = rows,
            bc = d.oldBc,
        )
    )
    return DraftSave.Ok(item)
}
