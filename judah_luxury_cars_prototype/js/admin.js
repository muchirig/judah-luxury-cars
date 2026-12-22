const STORAGE_KEY = "judahCars";

let vehicles = JSON.parse(localStorage.getItem(STORAGE_KEY) || "[]");
let selectedPhotos = [];
let selectedMainPhoto = 0;

const form = document.getElementById("vehicleForm");
const photoInput = document.getElementById("photos");

function saveToStorage() {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(vehicles));
}

function formatPrice(price) {
  return "KES " + Number(price).toLocaleString("en-KE");
}

// Compress photos before saving to browser storage.
function compressPhoto(file) {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();

    reader.onload = event => {
      const img = new Image();

      img.onload = () => {
        const maxWidth = 1200;
        const scale = Math.min(1, maxWidth / img.width);
        const canvas = document.createElement("canvas");

        canvas.width = Math.round(img.width * scale);
        canvas.height = Math.round(img.height * scale);

        const context = canvas.getContext("2d");
        context.drawImage(img, 0, 0, canvas.width, canvas.height);

        resolve(canvas.toDataURL("image/jpeg", 0.75));
      };

      img.onerror = reject;
      img.src = event.target.result;
    };

    reader.onerror = reject;
    reader.readAsDataURL(file);
  });
}

photoInput.addEventListener("change", async () => {
  const files = Array.from(photoInput.files || []);

  if (!files.length) return;

  try {
    const compressed = await Promise.all(files.map(compressPhoto));
    selectedPhotos = [...selectedPhotos, ...compressed];
    selectedMainPhoto = 0;
    showPhotoPreview();
  } catch (error) {
    alert("One or more photos could not be loaded.");
  }
});

function showPhotoPreview() {
  const preview = document.getElementById("photoPreview");
  const choice = document.getElementById("mainPhotoChoice");

  preview.innerHTML = "";
  choice.innerHTML = "";

  selectedPhotos.forEach((photo, index) => {
    const wrapper = document.createElement("div");
    wrapper.style.textAlign = "center";

    const img = document.createElement("img");
    img.src = photo;
    img.alt = "Vehicle photo " + (index + 1);

    const radio = document.createElement("input");
    radio.type = "radio";
    radio.name = "mainPhoto";
    radio.checked = index === selectedMainPhoto;
    radio.addEventListener("change", () => {
      selectedMainPhoto = index;
    });

    const label = document.createElement("label");
    label.append(radio, document.createTextNode(" Main photo"));

    const remove = document.createElement("button");
    remove.type = "button";
    remove.textContent = "Remove";
    remove.className = "delete-btn";
    remove.addEventListener("click", () => {
      selectedPhotos.splice(index, 1);
      if (selectedMainPhoto >= selectedPhotos.length) {
        selectedMainPhoto = Math.max(0, selectedPhotos.length - 1);
      }
      showPhotoPreview();
    });

    wrapper.append(img, document.createElement("br"), label,
      document.createElement("br"), remove);
    preview.appendChild(wrapper);
  });

  if (selectedPhotos.length) {
    choice.textContent = "Select the radio button under the photo you want as the main listing image.";
  }
}

function renderVehicles() {
  const list = document.getElementById("vehicleList");
  document.getElementById("vehicleCount").textContent =
    vehicles.length + " vehicle(s) in inventory";

  list.innerHTML = "";

  if (!vehicles.length) {
    list.textContent = "No vehicles have been added to the admin inventory yet.";
    return;
  }

  vehicles.forEach(vehicle => {
    const row = document.createElement("div");
    row.className = "vehicle-row";

    const img = document.createElement("img");
    img.src = vehicle.image || (vehicle.images && vehicle.images[0]) || "";
    img.alt = vehicle.name;

    const info = document.createElement("div");
    info.className = "vehicle-info";

    const heading = document.createElement("strong");
    heading.textContent = `${vehicle.year} ${vehicle.name}`;

    const price = document.createElement("p");
    price.textContent = formatPrice(vehicle.price);

    const photoCount = document.createElement("small");
    photoCount.textContent = `${(vehicle.images || []).length} photo(s)`;

    info.append(heading, price, photoCount);

    const edit = document.createElement("button");
    edit.className = "dark-btn";
    edit.textContent = "Edit";
    edit.addEventListener("click", () => editVehicle(vehicle.id));

    const remove = document.createElement("button");
    remove.className = "delete-btn";
    remove.textContent = "Delete";
    remove.addEventListener("click", () => deleteVehicle(vehicle.id));

    row.append(img, info, edit, remove);
    list.appendChild(row);
  });
}

form.addEventListener("submit", event => {
  event.preventDefault();

  const id = document.getElementById("vehicleId").value;
  const existing = vehicles.find(vehicle => vehicle.id === id);

  const images = selectedPhotos.length
    ? selectedPhotos
    : (existing?.images || []);

  if (!images.length) {
    alert("Please upload at least one photo for this vehicle.");
    return;
  }

  const vehicle = {
    id: id || "car-" + Date.now(),
    name: document.getElementById("name").value.trim(),
    year: Number(document.getElementById("year").value),
    price: Number(document.getElementById("price").value),
    category: document.getElementById("category").value,
    engine: document.getElementById("engine").value.trim(),
    transmission: document.getElementById("transmission").value,
    fuel: document.getElementById("fuel").value,
    location: document.getElementById("location").value.trim(),
    description: document.getElementById("description").value.trim(),
    specifications: document.getElementById("specifications").value
      .split("\n").map(item => item.trim()).filter(Boolean),
    images,
    image: images[selectedMainPhoto] || images[0]
  };

  if (existing) {
    vehicles = vehicles.map(item => item.id === id ? vehicle : item);
  } else {
    vehicles.push(vehicle);
  }

  try {
    saveToStorage();
    alert("Vehicle saved successfully!");
    clearForm();
    renderVehicles();
  } catch (error) {
    alert("Browser storage is full. Try using fewer or smaller photos.");
  }
});

function editVehicle(id) {
  const vehicle = vehicles.find(item => item.id === id);
  if (!vehicle) return;

  document.getElementById("vehicleId").value = vehicle.id;
  document.getElementById("name").value = vehicle.name || "";
  document.getElementById("year").value = vehicle.year || "";
  document.getElementById("price").value = vehicle.price || "";
  document.getElementById("category").value = vehicle.category || "";
  document.getElementById("engine").value = vehicle.engine || "";
  document.getElementById("transmission").value = vehicle.transmission || "Automatic";
  document.getElementById("fuel").value = vehicle.fuel || "Diesel";
  document.getElementById("location").value = vehicle.location || "";
  document.getElementById("description").value = vehicle.description || "";
  document.getElementById("specifications").value =
    (vehicle.specifications || []).join("\n");

  selectedPhotos = [...(vehicle.images || [])];
  selectedMainPhoto = Math.max(0, selectedPhotos.indexOf(vehicle.image));
  showPhotoPreview();

  document.getElementById("formTitle").textContent = "Edit Vehicle";
  window.scrollTo({ top: 0, behavior: "smooth" });
}

function deleteVehicle(id) {
  if (!confirm("Are you sure you want to delete this vehicle?")) return;

  vehicles = vehicles.filter(vehicle => vehicle.id !== id);
  saveToStorage();
  renderVehicles();
}

function clearForm() {
  form.reset();
  document.getElementById("vehicleId").value = "";
  document.getElementById("formTitle").textContent = "Add New Vehicle";
  selectedPhotos = [];
  selectedMainPhoto = 0;
  photoInput.value = "";
  showPhotoPreview();
}

document.getElementById("cancelEdit").addEventListener("click", clearForm);

renderVehicles();