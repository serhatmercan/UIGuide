// One or Double Quotes
var sNameOdd = "I am called 'John'",
	sNameEven = 'I am called "John"';
console.log(sNameOdd); // I am called 'John'
console.log(sNameEven); // I am called "John"

// Escape Character
console.log("We are the so-called \"Vikings\" from the north."); // We are the so-called "Vikings" from the north.
console.log("It\'s alright."); // It's alright.
console.log("The character \\ is called backslash."); // The character \ is called backslash.		

// Finding a String in a String 
var sSentence = "John Doe locates in John Doe";

console.log(sSentence.indexOf("Doe")); // 7	=> First Index Of	  
console.log(sSentence.lastIndexOf("Doe")); // 32	=> Last Index Of
console.log(sSentence.search("John")); // 0	=> Search Index Of

console.log(sSentence.substring(7, 13)); // Doe			=> From 7 to 13
console.log(sSentence.substr(7, 6)); // Doe			=> From 7 Forward To 6 
console.log(sSentence.substr(25)); // John Doe	=> From 25 Forward To End String
console.log(sSentence.substr(-13)); // John Doe	=> From Ending 13 to End String

console.log(sSentence.replace("John", "Alex")); // Alex Doe locates in John Doe	=> Replace
console.log(sSentence.replace("/JOHN/i", "Alex")); // John Doe locates in John Doe	=> Replace Ignore Case Sensitive
console.log(sSentence.replace(/John/g, "Alex")); // Alex Doe locates in Alex Doe		=> Replace ALL

// Concatenate String
var sText1 = "John",
	sText2 = "Doe";
console.log(sText1.concat(" ", sText2)); // John Doe

var sName = "John";
sName += " Doe";
console.log(sName); // John Doe

// Remove Space
var sTrim = "   John Doe   ";
console.log(sTrim.trim()); // John Doe

// Find Index of Character
var sChar = "John";
console.log(sText1.charAt(4)); // a

// To Upper & Lower Case
var sCase = "John";
console.log(sCase.toUpperCase()); // JOHN
console.log(sCase.toLowerCase()); // john

// Split String
var sSplit = "John,Doe,30",
	aSplit = sSplit.split(","); // aSplit = ["John", "Doe", "30"]

// Split String By Character Length
let sComplexData = "123456789012345678901234567890",
	aSplits = sComplexData.match(/.{1,10}/g); // aSplits[0] = ["1234567890"]

// Change Value Type to String
var iValue = 5;
console.log(iValue.toString()); // "5"

// Remove Last Character
var sText = "John,";
sText.slice(0, -1); // John

// Convert String To Integer
var sNumber = "10";
let iNumber = parseInt(sNumber, 10); // 10

// Add Number To String
var sNumber = "10";
sNumber.padStart(10, 0); // "0000000010"