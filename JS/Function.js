// Function Context
/* 
The Arguments Object
CALL & APPLY
Function Binding
New Syntax: The Function w/ out Parameters
New Syntax: Declare The Function w/ Parameters
New Syntax: Closure
Default Parameters
*/

// The Arguments Object
function fnSumAll() {
	var i, iSum = 0;
	for (i = 0; i < arguments.length; i++) {
		iSum += arguments[i];
	}
	return iSum;
}
fnSumAll(5, 10, 15, 20); // => 50

// CALL & APPLY
var oPerson = {
	fullName: function (city, country) {
		return this.firstName + " " + this.lastName + "," + city + "," + country;
	}
};

var oPersonX = {
	firstName: "John",
	lastName: "Doe"
};

oPerson.fullName.call(oPersonX, "Example City", "Turkey"); // => "John Doe,Example City,Turkey"
oPerson.fullName.apply(oPersonX, ["Example City", "Turkey"]); // => "John Doe,Example City,Turkey"

// Function Binding
let oUser = {
	Name: "John"
};

function fnSayName(sValue) {
	console.log(sValue + " " + this.Name);
}

fnSayName.bind(oUser)("Hello"); // Hello John

// New Syntax: The Function w/ out Parameters
let fnHello = new Function('console.log("Hello")');
fnHello();

// New Syntax: Declare The Function w/ Parameters
let fnSum = new Function('a', 'b', 'return a + b');
fnSum(1, 2); // 3

// New Syntax: Closure
let fnClosure = () => {
	let fnHello = new Function('console.log("Hello")');
	return fnHello;
}
fnClosure()(); // Hello

// Default Parameters
function getPerson(sFirstName, iYearOfBirth, sLastName = "Doe", sNationality = "Turkey") {
	this.FirstName = sFirstName;
	this.YearOfBirth = iYearOfBirth;
	this.LastName = sLastName;
	this.Nationality = sNationality;
}
let oJohn = new getPerson("John", 1990); // {FirstName: "John", YearOfBirth: 1990, LastName: "Doe", Nationality: "Turkey"}
let oMary = new getPerson("Mary", 1970, "Smith"); // {FirstName: "Mary", YearOfBirth: 1970, LastName: "Smith", Nationality: "Turkey"}