/* Puppeteer settings for the headless test run (npm test).
   The tests use an installed Edge or Chrome instead of downloading a
   browser; set PUPPETEER_EXECUTABLE_PATH to choose another one. */
const { existsSync } = require("node:fs");

const InstalledBrowsers = {
	win32: [
		"C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe",
		"C:/Program Files/Microsoft/Edge/Application/msedge.exe",
		"C:/Program Files/Google/Chrome/Application/chrome.exe"
	],
	darwin: [
		"/Applications/Microsoft Edge.app/Contents/MacOS/Microsoft Edge",
		"/Applications/Google Chrome.app/Contents/MacOS/Google Chrome"
	],
	linux: [
		"/usr/bin/microsoft-edge",
		"/usr/bin/google-chrome",
		"/usr/bin/chromium",
		"/usr/bin/chromium-browser"
	]
};

module.exports = {
	executablePath: (InstalledBrowsers[process.platform] ?? []).find((path) => existsSync(path)),
	skipDownload: true
};
