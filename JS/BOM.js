// WINDOW
screen.width || window.innerWidth; // Screen | Window Width
screen.height || window.innerHeight; // Screen | Window Height

// SCREEN
window.open(); // Open a New Window
window.close(); // Close the Current Window

// LOCATION
location.href = "https://www.example.com"; // Go To The Page

window.location.href; // "https://www.example.com/W3/Index.html"
window.location.hostname; // "www.example.com"
window.location.pathname; // "/W3/Index.html"
window.location.protocol; // "https:"
window.location.port; // ""
window.location.assign("https://www.w3schools.com"); // Open Page in Current Page

// HISTORY
window.history.back(); // Go To The Previous Page
window.history.forward(); // Go To The Forward Page

// NAVIGATOR
navigator.cookieEnabled; // True
navigator.appName; // "Netscape"
navigator.appCodeName; // Mozilla
navigator.product; // "Gecko"
navigator.appVersion; // "5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/80.0.3987.149 Safari/537.36"
navigator.userAgent; // "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/80.0.3987.149 Safari/537.36"
navigator.platform; // "Win32"
navigator.language; // "en-US"
navigator.onLine; // true
navigator.javaEnabled(); // false

// POPUP ALERT
window.alert("JDOE"); // Popup Alert
window.alert('Hello\nHow are you?'); // Popup Alert w/ New Line
var sResult = window.confirm("Are you John"); // Yes pr No Question Alert
var sResult = window.prompt("Please Enter Your Name:", "John Doe"); // Input Alert w/ Hint

// TIMING
// Create a Timer
var oTime = setTimeout(function fnHello() {
	alert("Hello");
}, 5000); // 5000 msec => 5 seconds 
// Stop a Time
clearTimeout(oTime);

// Create & Stop Current Time
// HTML = <p id="demo"/>
var oTime = setInterval(function fnTime() {
	var dDate = new Date();
	document.getElementById("demo").innerHTML = dDate.toLocaleTimeString();
}, 1000);
clearInterval(oTime);