/* Names the page scope owns but no part declares: 01-firebase.ts puts them on
   window, and the parts read them as bare names. Typed loosely on purpose —
   the point of this file is that the typecheck can tell a real typo from a
   name that exists, not to type the app before it is a module. */
declare var ROLE: any;
/* created by the build head (src/build.mjs) from src/data/lf.ts */
declare var LF: any;
declare var setRole: any;
declare var showGate: any;
declare var OWNER_UID: any;
