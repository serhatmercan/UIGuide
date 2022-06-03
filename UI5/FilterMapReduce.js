const aDoes = [{
	ID: 1,
	Name: "John",
	Surname: "Doe",
	Score: 75
}, {
	ID: 2,
	Name: "Jane",
	Surname: "Doe",
	Score: 100
}, {
	ID: 3,
	Name: "Alex",
	Surname: "Doe",
	Score: 100
}];

aDoes.filter(oDoe => oDoe.Surname === "Doe").map(oItem => oItem.ID += 1).reduce((iTotal, iID) => iTotal + iID, 0); // Return 9