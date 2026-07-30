(function (window) {
  window.__env = window.__env || {};

  /**
   * ========================
   * ENVIRONMENT CONFIGURATION
   * ========================
   */
  window.__env.firebase = {
    apiKey: "AIzaSyA1c8XBRvYYomfxaukLCNrfG9ls7Ld6Fco",
    authDomain: "ro-ro-ui.firebaseapp.com",
    projectId: "ro-ro-ui",
    storageBucket: "ro-ro-ui.firebasestorage.app",
    messagingSenderId: "904770910253",
    appId: "1:904770910253:web:e21c07ff622950f28560a4",
    measurementId: "G-VWEE66NWL5",
  };
  // Define environment flags
  window.__env.isDevelopment = true; // Set to true for Dev, false for Production
  window.__env.isProduction = false; // Set to true for Production, false for Local

  /**
   * LOCAL DEVELOPMENT (90)
   */
  if (window.__env.isDevelopment) {
    window.__env.apiUrl = "http://192.168.1.204:8080/";
    // window.__env.apiUrl = "http://100.85.29.210:9081/";
   window.__env.loginUrl = "http://192.168.1.204:8080/"; //======== ******** rbac-service ******** =========
  }

  /**
   * PRODUCTION
   */
  if (window.__env.isProduction) {
    window.__env.apiUrl = "";
    window.__env.loginUrl = ""; //======== ******** rbac-service ******** =========
  }

  // ======== ******** VERSION & DEBUGGING ******** =========
  window.__env.version = "Version: 1.0.1";
  window.__env.enableDebug = true;
  //date : 25/11/2025
})(this);
