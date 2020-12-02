let aDoes = [{
	id: 1,
	name: "John",
	surname: "Doe",
	score: 75
}, {
	id: 2,
	name: "Jane",
	surname: "Doe",
	score: 100
}, {
	id: 3,
	name: "Alex",
	surname: "Doe",
	score: 100
}];

aDoes.filter(item => item.surname === "Doe").map(item => item.id += 1).reduce((total, id) => total + id, 0); // Return 9