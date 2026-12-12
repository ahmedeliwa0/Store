/* The codes the shop types and scans, and the move of a piece from the shop to
   the stock.

   A code is normalised before it is compared, so the Arabic-Indic digits on an
   Arabic keyboard match the Latin ones the scanner reads. Behaviour is
   unchanged. */

export const normCode =s=>String(s||'').replace(/[٠-٩]/g,d=>'٠١٢٣٤٥٦٧٨٩'.indexOf(d)).replace(/[۰-۹]/g,d=>'۰۱۲۳۴۵۶۷۸۹'.indexOf(d)).replace(/\s+/g,' ').trim();

export interface ToStockDeps {
  db: () => any;
  uid: (prefix: string) => string;
  photosOf: (x: any) => any[];
}

export function createToStock(pg: ToStockDeps) {
async function toStock(it){const {id,photo,photos,...rest}=it;
  await pg.db().collection('stock').doc(pg.uid('k')).set({photo:pg.photosOf(it)[0]||'',photos:pg.photosOf(it),note:it.name,ts:Date.now(),itemId:id,item:rest});
  await pg.db().collection('items').doc(id).delete()}
  return { toStock };
}
