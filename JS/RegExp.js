// REGULAR EXPRESSION
var sText = "John doe john Doe JOHN DOE 1234567890";

// Case Insensitive Matching => i
sText.match(/DOE/i); // => ["doe", index: 7, input: "John doe john Doe JOHN DOE", groups: undefined]

// Any Characters Match => []
sText.match(/[h]/g); // => ["h", "h"]

// Any Digit Match => []
sText.match(/[0-5]/g); // => ["1", "2", "3", "4", "5", "0"]

// Alternatives => | 
sText.match(/(john|John)/g); // => ["John", "john"]

// Digit Match => \ 
sText.match(/\d/g); // => ["1", "2", "3", "4", "5", "6", "7", "8", "9", "0"]

// Whitespace Character Match => \s
sText.match(/\s/g); // => [" ", " ", " ", " ", " ", " "] 

// Word Match => \b
sText.match(/\bSE/); // => ["SE", index: 28, input: "John doe john Doe JOHN DOE 1234567890", groups: undefined]

// Contains Word => .+
sText.match(/an+/g); // => ["an", "an"]

// Contains Word Zero or More => .*	
sText.match(/an*/g); // => ["a", "an", "a", "an"]

// Contains Word Zero or One => .?
sText.match(/10?/g); // => ["1"]