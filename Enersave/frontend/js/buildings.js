
const buildingForm = document.getElementById("buildingForm");
const buildingList = document.getElementById("buildingList");

let buildings = JSON.parse(localStorage.getItem("enersaveBuildings")) || [];

function saveBuildings() {
  localStorage.setItem("enersaveBuildings", JSON.stringify(buildings));
}

function renderBuildings() {
  buildingList.innerHTML = "";

  let floors = 0;
  let units = 0;

  buildings.forEach((building, index) => {
    floors += building.floors;
    units += building.units;

    const card = document.createElement("div");
    card.className = "building-card";

    const title = document.createElement("h3");
    title.textContent = building.name;

    const location = document.createElement("p");
    location.textContent = "📍 " + building.location;

    const details = document.createElement("p");
    details.textContent =
      "Floors: " + building.floors +
      " | Units: " + building.units;

    const meters = document.createElement("div");

    building.meters.forEach(meter => {
      const tag = document.createElement("span");
      tag.className = "meter-tag";
      tag.textContent = meter;
      meters.appendChild(tag);
    });

    const deleteButton = document.createElement("button");
    deleteButton.className = "delete-btn";
    deleteButton.textContent = "Delete Building";

    deleteButton.addEventListener("click", function () {
      buildings.splice(index, 1);
      saveBuildings();
      renderBuildings();
    });

    card.append(title, location, details, meters, deleteButton);
    buildingList.appendChild(card);
  });

  document.getElementById("totalBuildings").textContent =
    buildings.length;

  document.getElementById("totalFloors").textContent = floors;

  document.getElementById("totalUnits").textContent = units;

  if (buildings.length === 0) {
    const message = document.createElement("p");
    message.className = "empty-message";
    message.textContent = "No buildings added yet.";
    buildingList.appendChild(message);
  }
}

buildingForm.addEventListener("submit", function (event) {
  event.preventDefault();

  const name = document.getElementById("buildingName").value.trim();
  const location = document.getElementById("buildingLocation").value.trim();
  const floors = Number(document.getElementById("floorCount").value);
  const units = Number(document.getElementById("unitCount").value);

  const meters = [];

  if (document.getElementById("electricity").checked) {
    meters.push("Electricity");
  }

  if (document.getElementById("water").checked) {
    meters.push("Water");
  }

  if (meters.length === 0) {
    alert("Please select at least one meter.");
    return;
  }

  const newBuilding = {
    name: name,
    location: location,
    floors: floors,
    units: units,
    meters: meters
  };

  buildings.push(newBuilding);

  saveBuildings();
  renderBuildings();

  buildingForm.reset();
  document.getElementById("electricity").checked = true;
  document.getElementById("water").checked = true;
});

renderBuildings();
