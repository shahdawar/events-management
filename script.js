const search = document.getElementById("searchInput");
const formButton = document.getElementById("showFormBtn");
const nameInput = document.getElementById("eventName");
const evntDate = document.getElementById("eventDate");
const descInput = document.getElementById("eventDescription");
const eventsList = document.getElementById("eventList");
const formShow = document.getElementById("formSection");
const eventForm = document.getElementById("eventForm");
const wrngMessage = document.getElementById("warningMessage");
const cancelButton = document.getElementById("cancelBtn");

function showForm() {
  formShow.style.display = "block";
}
formButton.onclick = showForm;

function hideForm() {
  formShow.style.display = "none";
}
cancelButton.onclick = hideForm;

let events = [];
let editIndex = null;

function saveToLocalStorage() {
  localStorage.setItem("events", JSON.stringify(events));
}

function loadFromLocalStorage() {
  const stored = localStorage.getItem("events");

  if (stored) {
    events = JSON.parse(stored);
  }

  renderEvents();
}

eventForm.addEventListener("submit", function (e) {
  e.preventDefault();

  const eventTitle = nameInput.value;
  const eDate = evntDate.value;
  const evDescrpt = descInput.value;

  if (!eventTitle || !eDate || !evDescrpt) {
    wrngMessage.textContent = "Please fill all fields!";
    return;
  }

  wrngMessage.textContent = "";

  const newEvent = {
    name: eventTitle,
    date: eDate,
    description: evDescrpt,
    completed: false,
  };

  // EDIT MODE
  if (editIndex !== null) {
    events[editIndex] = newEvent;
    editIndex = null;
  } else {
    events.push(newEvent);
  }

  saveToLocalStorage();
  renderEvents();

  eventForm.reset();
  hideForm();
});

function renderEvents(searchText = "") {
  eventsList.innerHTML = "";

  const filteredEvents = events
    .map((event, originalIndex) => ({ ...event, originalIndex }))
    .filter((event) => {
      const nameMatch = event.name
        .toLowerCase()
        .includes(searchText.toLowerCase());
      const dateMatch = event.date.includes(searchText);
      return nameMatch || dateMatch;
    });

  filteredEvents.forEach((event) => {
    const card = document.createElement("article");
    card.classList.add("event-card");

    // Mark events older than today as overdue
    const today = new Date();
    today.setHours(0, 0, 0, 0);

    const eventDate = new Date(event.date);

    if (eventDate < today) {
      card.classList.add("overdue");
    }

    if (event.completed) {
      card.classList.add("completed");
    }

    card.innerHTML = `
      <h3>${event.name}</h3>
      <p class="event-date">${event.date}</p>
      <p class="event-description">${event.description}</p>

      <div class="card-buttons">
        <button class="edit-btn" data-index="${event.originalIndex}">Edit</button>
        <button class="complete-btn" data-index="${event.originalIndex}">
          ${event.completed ? "Undo" : "Complete"}
        </button>
        <button class="delete-btn" data-index="${event.originalIndex}">Delete</button>
      </div>
    `;

    eventsList.appendChild(card);
  });
}

eventsList.addEventListener("click", function (e) {
  const target = e.target;
  const index = target.dataset.index;

  if (target.classList.contains("delete-btn")) {
    events.splice(index, 1);
    saveToLocalStorage();
    renderEvents(search.value);
  }

  if (target.classList.contains("complete-btn")) {
    events[index].completed = !events[index].completed;
    saveToLocalStorage();
    renderEvents(search.value);
  }

  if (target.classList.contains("edit-btn")) {
    const event = events[index];

    nameInput.value = event.name;
    evntDate.value = event.date;
    descInput.value = event.description;

    editIndex = index;
    showForm();
  }
});

search.addEventListener("input", function () {
  renderEvents(search.value);
});

loadFromLocalStorage();
