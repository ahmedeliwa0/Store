/* Things the page gets from outside its own code: the platform bridges, the
   libraries it loads with <script>, and the Firebase SDK. */
declare var Capacitor: any;
declare var firebase: any;
declare var ZXing: any;
declare var StoreScan: any;
/* Chrome's barcode API; not in the TypeScript DOM lib yet. */
declare var BarcodeDetector: any;
declare var claude: any;
declare var __getFs: any;
declare var __rawFs: any;
declare var __roleGate: any;
declare var __logout: any;
declare var __diag: any;
declare var __diagOk: any;
declare var __myUid: any;
declare var USEREMAIL: any;
declare var UID: any;
interface Window {
  [k: string]: any;
}
