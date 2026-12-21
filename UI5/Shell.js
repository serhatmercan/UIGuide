// Application Language
// "sap/ui/core/Core" => Core
// Get: sap-language || sap-ui-language
const sLanguage = new URLSearchParams(window.location.search).get("sap-language"); // => "TR" | "EN"
// Legacy Pattern: jQuery.sap.getUriParameters() (deprecated since 1.68) — use URLSearchParams, see UI Rule 3.5
const sLanguageII = jQuery.sap.getUriParameters().get("sap-language");

// Set
Core.getConfiguration().setLanguage("TR"); // => "EN"

// Clear Local Storage: App.controller.js / onInit()
// UI Rule 13.7: remove only the app's own keys; localStorage.clear() also deletes the data of other apps on the same host
sap.ushell.Container.attachLogoutEvent(() => {
    Object.keys(localStorage)
        .filter(sKey => sKey.startsWith("com.serhatmercan."))
        .forEach(sKey => localStorage.removeItem(sKey));
});

// Country Code From API
// 🔐 An IP geolocation call sends the user's IP address to a third party: use one only with consent and a privacy review. The endpoint is a placeholder.
try {
    const oLocation = await $.getJSON('https://geolocation.example.com/json/');
    const sCountryCode = oLocation.country_code; // "TR"
} catch (oError) {
    console.error('Error fetching country code:', oError);
}

// Country Code & Region From Library
const sLocale = Intl.DateTimeFormat().resolvedOptions().locale;     // "tr"
const sTimeZone = Intl.DateTimeFormat().resolvedOptions().timeZone; // "Europe/Istanbul"

// Device Information
const oDeviceSystem = sap.ui.Device.system;
const bDesktop = oDeviceSystem.desktop;    // => true | false
const bPhone = oDeviceSystem.phone;        // => true | false
const bTablet = oDeviceSystem.tablet;      // => true | false

// Manifest Information
const oModelInformation = this.getManifestEntry("/sap.ui5/models"); // "" , i18n Models Informations

// Service Information
// Legacy Pattern: sap.ushell.Container.getService() (deprecated since 1.77) — use getServiceAsync(), see UI Rule 14.4
const oUserInfoService = sap.ushell.Container.getService("UserInfo");

// Service Information ID
const sUserID = oUserInfoService.getId();

// System ID
const sSystemName = sap.ushell.Container.getLogonSystem().getName();

// System Version
const sUI5Version = sap.ui.version;

// Tool ID
// Legacy Pattern: sap.ui.getCore().getElementById() (deprecated since 1.1) — use Element.getElementById(), see UI Rule 1.2
const sToolID = sap.ui.getCore().getElementById("ID");