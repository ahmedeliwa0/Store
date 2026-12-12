/* The stock screen lives in src/screens/stock.ts now: the render, the boxes, the
   drag, the camera and the photo drafts are all in there together.

   This file stays as the thin shim the page keeps its names from, so a rollback
   is a revert of this file and nothing else. Remove it once the merged screen
   has run for a deploy. */
Object.assign(window, STOCK.page);
