package com.ahmedeliwa.store.ui

import java.util.Calendar
import java.util.Locale

/** The chosen period: the two ends of the range the sales screen shows, the
    week row under the year view, and the day chips under the week and month
    views — ported from the web app's period helpers. */

class DayChip(val label: String, val on: Boolean, val wd: Int = -2, val yw: Int = -2)

object Period {

    private fun cal(ts: Long = System.currentTimeMillis()): Calendar {
        val c = Calendar.getInstance()
        c.timeInMillis = ts
        return c
    }

    fun startOfDay(ts: Long): Long {
        val c = cal(ts)
        c.set(Calendar.HOUR_OF_DAY, 0); c.set(Calendar.MINUTE, 0)
        c.set(Calendar.SECOND, 0); c.set(Calendar.MILLISECOND, 0)
        return c.timeInMillis
    }

    /** the web's getDay(): Sunday 0 … Saturday 6 */
    fun jsDay(ts: Long): Int = cal(ts).get(Calendar.DAY_OF_WEEK) - 1

    fun at(y: Int, m: Int, d: Int): Long {
        val c = Calendar.getInstance()
        c.set(Calendar.YEAR, y); c.set(Calendar.MONTH, m); c.set(Calendar.DAY_OF_MONTH, d)
        c.set(Calendar.HOUR_OF_DAY, 0); c.set(Calendar.MINUTE, 0)
        c.set(Calendar.SECOND, 0); c.set(Calendar.MILLISECOND, 0)
        return c.timeInMillis
    }

    /** the weeks of a month as [firstDay, lastDay] pairs, the way the web builds them */
    fun monthWeeks(y: Int, m: Int): List<Pair<Int, Int>> {
        val c = Calendar.getInstance()
        c.set(Calendar.YEAR, y); c.set(Calendar.MONTH, m); c.set(Calendar.DAY_OF_MONTH, 1)
        val last = c.getActualMaximum(Calendar.DAY_OF_MONTH)
        val starts = ArrayList<Int>()
        var d = 1
        while (d <= last) { starts.add(d); d += 7 }
        return starts.mapIndexed { i, a -> a to (if (i < starts.size - 1) starts[i + 1] - 1 else last) }
    }

    /** the two ends of the range, [from, to] with to = Long.MAX_VALUE meaning "up to now" */
    fun rng(range: String, wday: Int, ywk: Int, openDay: Long?): Pair<Long, Long> {
        val now = cal()
        val today = startOfDay(System.currentTimeMillis())
        when (range) {
            "all" -> return 0L to Long.MAX_VALUE
            "month" -> {
                val y = now.get(Calendar.YEAR); val m = now.get(Calendar.MONTH)
                val start = at(y, m, 1)
                if (wday >= 0) {
                    val w = monthWeeks(y, m).getOrNull(wday) ?: monthWeeks(y, m).last()
                    return at(y, m, w.first) to
                        (if (wday < monthWeeks(y, m).size - 1) at(y, m, w.second + 1) else Long.MAX_VALUE)
                }
                return start to Long.MAX_VALUE
            }
            "year" -> {
                val y = now.get(Calendar.YEAR)
                if (wday >= 0) {
                    val cm = now.get(Calendar.MONTH) == wday
                    val ws = monthWeeks(y, wday)
                    if (ywk >= 0) {
                        val k = minOf(ywk, ws.size - 1)
                        val w = ws[k]
                        return at(y, wday, w.first) to
                            (if (k == ws.size - 1 && cm) Long.MAX_VALUE else at(y, wday, w.second + 1))
                    }
                    return at(y, wday, 1) to (if (cm) Long.MAX_VALUE else at(y, wday + 1, 1))
                }
                return at(y, 0, 1) to Long.MAX_VALUE
            }
            "week" -> {
                val c = cal(today)
                c.add(Calendar.DAY_OF_MONTH, -((jsDay(today) + 1) % 7))
                val start = startOfDay(c.timeInMillis)
                if (wday >= 0) {
                    val c2 = cal(start); c2.add(Calendar.DAY_OF_MONTH, wday)
                    val s = startOfDay(c2.timeInMillis)
                    val c3 = cal(s); c3.add(Calendar.DAY_OF_MONTH, 1)
                    return s to c3.timeInMillis
                }
                return start to Long.MAX_VALUE
            }
            else -> return (openDay ?: today) to Long.MAX_VALUE
        }
    }

    private val MONTHS = listOf("يناير", "فبراير", "مارس", "أبريل", "مايو", "يونيو", "يوليو", "أغسطس", "سبتمبر", "أكتوبر", "نوفمبر", "ديسمبر")
    private val WEEKDAYS = listOf("السبت", "الأحد", "الإثنين", "التلات", "الأربع", "الخميس", "الجمعة")
    private val WEEKDAYS_JS = listOf("الأحد", "الإثنين", "التلات", "الأربع", "الخميس", "الجمعة", "السبت")

    private fun weekLabel(i: Int, w: Pair<Int, Int>): String =
        if (i < 4) "أسبوع ${i + 1} • ${w.first}-${w.second}"
        else (w.first..w.second).joinToString(" . ")

    /** the chips row under the range chips */
    fun dayChips(range: String, wday: Int, ywk: Int): List<DayChip> {
        val now = cal()
        when (range) {
            "year" -> {
                val cm = now.get(Calendar.MONTH)
                val out = ArrayList<DayChip>()
                out.add(DayChip("السنة كلها", wday < 0, wd = -1))
                MONTHS.take(cm + 1).forEachIndexed { i, n -> out.add(DayChip(n, wday == i, wd = i)) }
                if (wday >= 0) {
                    out.add(DayChip("__YW__", false))
                    out.add(DayChip("الشهر كله", ywk < 0, yw = -1))
                    monthWeeks(now.get(Calendar.YEAR), wday).forEachIndexed { i, w ->
                        out.add(DayChip(weekLabel(i, w), ywk == i, yw = i))
                    }
                }
                return out
            }
            "month" -> {
                val out = ArrayList<DayChip>()
                out.add(DayChip("الشهر كله", wday < 0, wd = -1))
                monthWeeks(now.get(Calendar.YEAR), now.get(Calendar.MONTH)).forEachIndexed { i, w ->
                    out.add(DayChip(weekLabel(i, w), wday == i, wd = i))
                }
                return out
            }
            "week" -> {
                val today = startOfDay(System.currentTimeMillis())
                val c = cal(today)
                c.add(Calendar.DAY_OF_MONTH, -((jsDay(today) + 1) % 7))
                val start = startOfDay(c.timeInMillis)
                val out = ArrayList<DayChip>()
                out.add(DayChip("الأسبوع كله", wday < 0, wd = -1))
                WEEKDAYS.forEachIndexed { i, n ->
                    val c2 = cal(start); c2.add(Calendar.DAY_OF_MONTH, i)
                    out.add(DayChip("$n ${c2.get(Calendar.DAY_OF_MONTH)}/${c2.get(Calendar.MONTH) + 1}", wday == i, wd = i))
                }
                return out
            }
            else -> return emptyList()
        }
    }

    fun fd(ts: Long): String {
        val c = cal(ts)
        return "${c.get(Calendar.DAY_OF_MONTH)}/${c.get(Calendar.MONTH) + 1}/${c.get(Calendar.YEAR)}"
    }

    fun hm(ts: Long): String {
        val c = cal(ts)
        return String.format(Locale.US, "%02d:%02d", c.get(Calendar.HOUR_OF_DAY), c.get(Calendar.MINUTE))
    }

    /** "السبت 12/12 • 11:00", the way the sales rows read a time */
    fun dy(ts: Long): String {
        val c = cal(ts)
        return "${WEEKDAYS_JS[c.get(Calendar.DAY_OF_WEEK) - 1]} ${c.get(Calendar.DAY_OF_MONTH)}/${c.get(Calendar.MONTH) + 1} • ${hm(ts)}"
    }

    fun rangeLabel(range: String): String = when (range) {
        "week" -> "الأسبوع ده"
        "month" -> "الشهر ده"
        "year" -> "السنة دي"
        "all" -> "الكل"
        else -> "النهارده"
    }
}
