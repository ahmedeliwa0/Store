/* An in-memory stand-in for the slice of Firestore the app uses.
   The app talks to it through window.__getFs() and the local-first layer
   (LF), so this only needs collection/doc/set/update/delete/get/add and
   onSnapshot with the {docs:[{id,data()}]} shape.

   It also keeps a log of every write in arrival order: that log is what the
   operation tests compare, so a move that changes what the app saves fails
   here even when the screen looks the same. */

const clone = v => (v === undefined ? undefined : JSON.parse(JSON.stringify(v)));

export function createFakeFs(seed = {}) {
  const cols = new Map();
  const subs = new Map();
  const log = [];
  let seq = 0;

  for (const [name, docs] of Object.entries(seed)) {
    const m = new Map();
    for (const d of docs || []) {
      const { id, ...data } = d;
      m.set(id, clone(data));
    }
    cols.set(name, m);
  }

  const col = name => {
    if (!cols.has(name)) cols.set(name, new Map());
    return cols.get(name);
  };
  const subsOf = name => {
    if (!subs.has(name)) subs.set(name, new Set());
    return subs.get(name);
  };
  const snapshot = name => ({
    docs: [...col(name)].map(([id, data]) => ({ id, data: () => clone(data) })),
  });
  const notify = name => {
    const snap = snapshot(name);
    for (const cb of [...subsOf(name)]) {
      try {
        cb(snap);
      } catch (e) {
        /* the app has its own error paths; a throwing subscriber is the test's business */
      }
    }
  };

  const write = (c, id, op, data) => {
    log.push({ c, id, op, data: clone(data) });
    const m = col(c);
    if (op === 'delete') m.delete(id);
    else if (op === 'set') m.set(id, clone(data));
    else if (op === 'update') m.set(id, { ...(m.get(id) || {}), ...clone(data) });
    notify(c);
  };

  const collection = name => ({
    doc: id => ({
      id,
      set: data => {
        write(name, id, 'set', data);
        return Promise.resolve();
      },
      update: data => {
        write(name, id, 'update', data);
        return Promise.resolve();
      },
      delete: () => {
        write(name, id, 'delete', null);
        return Promise.resolve();
      },
      get: () => {
        const data = col(name).get(id);
        return Promise.resolve({ exists: data !== undefined, id, data: () => clone(data) });
      },
    }),
    add: data => {
      const id = 'auto-' + ++seq;
      write(name, id, 'set', data);
      return Promise.resolve({ id });
    },
    get: () => Promise.resolve(snapshot(name)),
    onSnapshot: (cb, errCb) => {
      const s = { cb, errCb };
      subsOf(name).add(cb);
      queueMicrotask(() => {
        if (!subsOf(name).has(cb)) return;
        try {
          cb(snapshot(name));
        } catch (e) {
          if (errCb) errCb(e);
        }
      });
      return () => subsOf(name).delete(cb);
    },
  });

  return {
    collection,
    writes: () => clone(log),
    clearLog: () => {
      log.length = 0;
    },
    state: () => {
      const out = {};
      for (const [name, m] of cols) {
        out[name] = [...m]
          .sort((a, b) => (a[0] < b[0] ? -1 : a[0] > b[0] ? 1 : 0))
          .map(([id, data]) => ({ id, data: clone(data) }));
      }
      return out;
    },
  };
}
