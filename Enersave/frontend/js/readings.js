
const readingForm = document.getElementById("readingForm");
const buildingSelect = document.getElementById("buildingSelect");
const readingList = document.getElementById("readingList");

let buildings = JSON.parse(localStorage.getItem("enersaveBuildings")) || [];
let readings = JSON.parse(localStorage.getItem("enersaveReadings")) || [];

// Load buildings into dropdown
function loadBuildings() {
  buildingSelect.innerHTML = '<option value="">Select Building</option>';

  buildings.forEach(building => {
    const option = document.createElement("option");
    option.value = building.name;
    option.textContent = building.name;
    buildingSelect.appendChild(option);
  });
}

// Save readings
function saveReadings() {
  localStorage.setItem("enersaveReadings", JSON.stringify(readings));
}

// Display readings
function displayReadings() {
  readingList.innerHTML = "";

  readings.forEach((reading, index) => {
    const card = document.createElement("div");
    card.className = "reading-card";

    const heading = document.createElement("h3");
    heading.textContent = reading.building + " - " + reading.meter;

    const date = document.createElement("p");
    date.textContent = "Date: " + reading.date;

    const previous = document.createElement("p");
    previous.textContent = "Previous Reading: " + reading.previous;

    const current = document.createElement("p");
    current.textContent = "Current Reading: " + reading.current;

    const usage = document.createElement("p");
    usage.textContent = "Consumption: " + reading.usage;

    const deleteButton = document.createElement("button");
    deleteButton.className = "delete-btn";
    deleteButton.textContent = "Delete";

    deleteButton.addEventListener("click", function () {
      readings.splice(index, 1);
      saveReadings();
      displayReadings();
    });

    card.append(heading, date, previous, current, usage, deleteButton);
    readingList.appendChild(card);
  });

  if (readings.length === 0) {
    readingList.textContent = "No readings recorded yet.";
  }
}

// Submit reading form
readingForm.addEventListener("submit", function (event) {
  event.preventDefault();

  const building = buildingSelect.value;
  const meter = document.getElementById("meterType").value;
  const previous = Number(document.getElementById("previousReading").value);
  const current = Number(document.getElementById("currentReading").value);
  const date = document.getElementById("readingDate").value;

  if (current < previous) {
    alert("Current reading cannot be less than previous reading.");
    return;
  }

  const selectedBuilding = buildings.find(b => b.name === building);

  if (!selectedBuilding || !selectedBuilding.meters.includes(meter)) {
    alert("This meter is not available for the selected building.");
    return;
  }

  const usage = current - previous;

  const newReading = {
    building,
    meter,
    previous,
    current,
    date,
    usage
  };

  readings.push(newReading);

  saveReadings();
  displayReadings();

  readingForm.reset();
});

loadBuildings();
displayReadings();


const csvForm = document.getElementById("csvForm");

csvForm.addEventListener("submit", function (event) {
  event.preventDefault();

  const file = document.getElementById("csvFile").files[0];

  if (!file) {
    alert("Please select a CSV file.");
    return;
  }

  const reader = new FileReader();

  reader.onload = function () {
    const text = reader.result.trim();
    const lines = text.split(/\r?\n/);

    if (lines.length < 2) {
      alert("CSV file has no data rows.");
      return;
    }

    const headers = lines[0].split(",").map(h => h.trim().toLowerCase());

    const requiredHeaders = [
      "building", "meter", "previous", "current", "date"
    ];

    const validHeaders = requiredHeaders.every(
      header => headers.includes(header)
    );

    if (!validHeaders) {
      alert("CSV headers are incorrect. Please use the sample format.");
      return;
    }

    let imported = 0;
    let skipped = 0;

    for (let i = 1; i < lines.length; i++) {
      if (!lines[i].trim()) continue;

      const values = lines[i].split(",").map(v => v.trim());

      const row = {};

      headers.forEach((header, index) => {
        row[header] = values[index];
      });

      const building = buildings.find(
        b => b.name === row.building
      );

      const previous = Number(row.previous);
      const current = Number(row.current);
      const meter = row.meter;
      const date = row.date;

      const validRow =
        building &&
        building.meters.includes(meter) &&
        row.previous !== "" &&
        row.current !== "" &&
        Number.isFinite(previous) &&
        Number.isFinite(current) &&
        previous >= 0 &&
        current >= previous &&
        date;

      if (!validRow) {
        skipped++;
        continue;
      }

      readings.push({
        building: row.building,
        meter: meter,
        previous: previous,
        current: current,
        date: date,
        usage: current - previous
      });

      imported++;
    }

    saveReadings();
    displayReadings();
    csvForm.reset();

    alert(
      "Import complete!\nImported: " + imported +
      "\nSkipped: " + skipped
    );
  };

  reader.readAsText(file);
});
