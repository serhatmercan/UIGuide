// Create JSON
var sJSON = '{"family":['
'{"firstName":"John","lastName":"Doe" },'
'{"firstName":"Jane","lastName":"Doe" },'
'{"firstName":"Alex","lastName":"Doe" }]}';

// Creata a JSON Model
this.getView().setModel(new JSONModel({
	ID: "",
	Name: ""
}), "modelJSON");

var aFamily = JSON.parse(sJSON).family;

for (var i in aFamily) {
	console.log(aFamily[i]); // {firstName: "John", lastName: "Doe"}, ...
}

// Convert Message
var sError;

aParams.error = function (oError) {
	if (oError.responseText) {
		sError = JSON.parse(oError.responseText).error.innererror.errordetails[0];
		MessageToast.show(sError.message);
		if (sError.severity === "success") {}
	}
}.bind(this);

// Attributes
var oPerson = {
	name: "John",
	age: 30,
	city: "Example City"
};

var oJSON = JSON.stringify(oPerson); // Send Data	=> "{"name":"John","age":30,"city":"Example City"}"
JSON.parse(oJSON); // Display Data As Object

// Local Storage
localStorage.setItem("lsJSON", oJSON); // Store Data 
localStorage.getItem("lsJSON"); // Retrieve Data
localStorage.removeItem("lsJSON");