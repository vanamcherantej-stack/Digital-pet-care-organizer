
// LOGIN
const loginForm = document.getElementById("loginForm");

if (loginForm) {
    loginForm.addEventListener("submit", async function (event) {
        event.preventDefault();

        const name = document.getElementById("loginName").value.trim();
        const role = document.getElementById("loginRole").value;
        const message = document.getElementById("loginMessage");

        try {
            const response = await fetch("/api/login", {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({ name, role })
            });

            const result = await response.json();

            if (!response.ok) {
                message.textContent = result.message;
                return;
            }

            sessionStorage.setItem("petcareName", result.name);
            sessionStorage.setItem("petcareRole", result.role);

            window.location.href = "/dashboard.html";
        } catch (error) {
            message.textContent = "Cannot connect to server. Please start the Python app.";
        }
    });
}


// DASHBOARD LOGIN CHECK
const isDashboard = document.getElementById("welcomeUser");

if (isDashboard) {
    const name = sessionStorage.getItem("petcareName");
    const role = sessionStorage.getItem("petcareRole");

    if (!name || !role) {
        window.location.href = "/login.html";
    } else {
        document.getElementById("welcomeUser").textContent =
            "Welcome, " + name + " (" + role + ")";

        loadAllRecords();
    }
}


// DASHBOARD MENU
function showSection(sectionId, clickedButton) {
    document.querySelectorAll(".content-section").forEach(section => {
        section.classList.add("hidden");
    });

    const selectedSection = document.getElementById(sectionId);

    if (selectedSection) {
        selectedSection.classList.remove("hidden");
    }

    document.querySelectorAll(".menu-btn").forEach(button => {
        button.classList.remove("active");
    });

    if (clickedButton) {
        clickedButton.classList.add("active");
    }

    if (sectionId === "recordsSection") {
        loadAllRecords();
    }
}


// GET CURRENT USER
function getOwner() {
    return sessionStorage.getItem("petcareName") || "";
}


// DISPLAY MESSAGE
function showMessage(elementId, message) {
    const element = document.getElementById(elementId);

    if (element) {
        element.textContent = message;
    }
}


// PET REGISTRATION
const petForm = document.getElementById("petForm");

if (petForm) {
    petForm.addEventListener("submit", async function (event) {
        event.preventDefault();

        const data = {
            owner: getOwner(),
            name: document.getElementById("petName").value.trim(),
            pet_type: document.getElementById("petType").value,
            breed: document.getElementById("petBreed").value.trim(),
            age: document.getElementById("petAge").value.trim()
        };

        try {
            const response = await fetch("/api/pets", {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify(data)
            });

            const result = await response.json();
            showMessage("petMessage", result.message);

            if (response.ok) {
                petForm.reset();
                loadAllRecords();
            }
        } catch (error) {
            showMessage("petMessage", "Could not save pet. Check the server.");
        }
    });
}


// APPOINTMENT BOOKING
const appointmentForm = document.getElementById("appointmentForm");

if (appointmentForm) {
    appointmentForm.addEventListener("submit", async function (event) {
        event.preventDefault();

        const data = {
            owner: getOwner(),
            pet_name: document.getElementById("appointmentPet").value.trim(),
            doctor: document.getElementById("doctorName").value.trim(),
            appointment_date: document.getElementById("appointmentDate").value,
            reason: document.getElementById("appointmentReason").value.trim()
        };

        try {
            const response = await fetch("/api/appointments", {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify(data)
            });

            const result = await response.json();
            showMessage("appointmentMessage", result.message);

            if (response.ok) {
                appointmentForm.reset();
                loadAllRecords();
            }
        } catch (error) {
            showMessage("appointmentMessage", "Could not book appointment.");
        }
    });
}


// VACCINATION RECORD
const vaccineForm = document.getElementById("vaccineForm");

if (vaccineForm) {
    vaccineForm.addEventListener("submit", async function (event) {
        event.preventDefault();

        const data = {
            owner: getOwner(),
            pet_name: document.getElementById("vaccinePet").value.trim(),
            vaccine: document.getElementById("vaccineName").value.trim(),
            vaccine_date: document.getElementById("vaccineDate").value,
            next_date: document.getElementById("nextVaccineDate").value
        };

        try {
            const response = await fetch("/api/vaccinations", {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify(data)
            });

            const result = await response.json();
            showMessage("vaccineMessage", result.message);

            if (response.ok) {
                vaccineForm.reset();
                loadAllRecords();
            }
        } catch (error) {
            showMessage("vaccineMessage", "Could not save vaccination.");
        }
    });
}


// SAFELY CREATE RECORD DISPLAY
function displayRecords(elementId, records, type) {
    const container = document.getElementById(elementId);

    if (!container) return;

    container.replaceChildren();

    if (records.length === 0) {
        const empty = document.createElement("div");
        empty.className = "empty-record";
        empty.textContent = "No records added yet.";
        container.appendChild(empty);
        return;
    }

    records.forEach(record => {
        const card = document.createElement("div");
        card.className = "record-card";

        const title = document.createElement("strong");
        const details = document.createElement("p");

        if (type === "pet") {
            title.textContent = record.name;
            details.textContent =
                "Type: " + (record.pet_type || "-") +
                " | Breed: " + (record.breed || "-") +
                " | Age: " + (record.age || "-");
        } else if (type === "appointment") {
            title.textContent = record.pet_name;
            details.textContent =
                "Doctor: " + record.doctor +
                " | Date: " + record.appointment_date +
                " | Reason: " + (record.reason || "-");
        } else {
            title.textContent = record.pet_name;
            details.textContent =
                "Vaccine: " + record.vaccine +
                " | Date: " + (record.vaccine_date || "-") +
                " | Next date: " + (record.next_date || "-");
        }

        card.appendChild(title);
        card.appendChild(details);
        container.appendChild(card);
    });
}


// LOAD ALL DATABASE RECORDS
async function loadAllRecords() {
    if (!isDashboard) return;

    const owner = encodeURIComponent(getOwner());

    try {
        const [petResponse, appointmentResponse, vaccineResponse] =
            await Promise.all([
                fetch("/api/pets?owner=" + owner),
                fetch("/api/appointments?owner=" + owner),
                fetch("/api/vaccinations?owner=" + owner)
            ]);

        if (!petResponse.ok || !appointmentResponse.ok || !vaccineResponse.ok) {
            throw new Error("Could not load records");
        }

        const pets = await petResponse.json();
        const appointments = await appointmentResponse.json();
        const vaccines = await vaccineResponse.json();

        document.getElementById("petCount").textContent = pets.length;
        document.getElementById("appointmentCount").textContent = appointments.length;
        document.getElementById("vaccineCount").textContent = vaccines.length;

        displayRecords("petRecords", pets, "pet");
        displayRecords("appointmentRecords", appointments, "appointment");
        displayRecords("vaccineRecords", vaccines, "vaccine");

    } catch (error) {
        console.error("Error loading records:", error);
    }
}


// LOGOUT
function logout() {
    sessionStorage.removeItem("petcareName");
    sessionStorage.removeItem("petcareRole");
    window.location.href = "/login.html";
}
