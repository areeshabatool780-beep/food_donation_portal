
document.addEventListener("DOMContentLoaded", () => {

    const API = "/api";

    // DONATION FORM
    const donationForm = document.getElementById("donationForm");

    if (donationForm) {
        donationForm.addEventListener("submit", async (e) => {
            e.preventDefault();

            const formData = new FormData(donationForm);
            const donationData = Object.fromEntries(formData.entries());

            try {
                const response = await fetch(`${API}/donations`, {
                    method: "POST",
                    headers: {
                        "Content-Type": "application/json"
                    },
                    body: JSON.stringify(donationData)
                });

                const result = await response.json();

                if (!response.ok) {
                    throw new Error(result.message);
                }

                alert("Donation submitted successfully!");
                donationForm.reset();

            } catch (error) {
                alert("Error: " + error.message);
            }
        });
    }

    // MY DONATIONS
    const donationsTableBody =
        document.getElementById("donationsTableBody");

    async function loadMyDonations() {
        if (!donationsTableBody) return;

        try {
            const response = await fetch(`${API}/donations`);
            const donations = await response.json();

            if (!response.ok) {
                throw new Error("Unable to load donations");
            }

            donationsTableBody.innerHTML = "";

            if (donations.length === 0) {
                donationsTableBody.innerHTML =
                    '<tr><td colspan="5">No donations available yet</td></tr>';
                return;
            }

            donations.forEach((donation) => {
                const row = document.createElement("tr");

                [
                    donation.foodName,
                    donation.foodCategory,
                    donation.quantity,
                    donation.status,
                    new Date(donation.expiryDate).toLocaleDateString()
                ].forEach((value) => {
                    const cell = document.createElement("td");
                    cell.textContent = value || "-";
                    row.appendChild(cell);
                });

                donationsTableBody.appendChild(row);
            });

        } catch (error) {
            donationsTableBody.innerHTML =
                `<tr><td colspan="5">${error.message}</td></tr>`;
        }
    }

    loadMyDonations();

    // AVAILABLE FOOD
    const availableFoodList =
        document.getElementById("availableFoodList");

    async function loadAvailableFood() {
        if (!availableFoodList) return;

        try {
            const response = await fetch(`${API}/donations`);
            const donations = await response.json();

            if (!response.ok) {
                throw new Error("Unable to load food");
            }

            const available = donations.filter(
                donation => donation.status === "Available"
            );

            availableFoodList.innerHTML = "";

            if (available.length === 0) {
                availableFoodList.innerHTML =
                    "<p>No food available right now.</p>";
                return;
            }

            available.forEach((donation) => {
                const card = document.createElement("div");
                card.className = "food-card";

                const heading = document.createElement("h3");
                heading.textContent = donation.foodName;

                const category = document.createElement("p");
                category.textContent =
                    "Category: " + donation.foodCategory;

                const quantity = document.createElement("p");
                quantity.textContent =
                    "Quantity: " + donation.quantity;

                const address = document.createElement("p");
                address.textContent =
                    "Pickup: " + donation.pickupAddress;

                const button = document.createElement("button");
                button.textContent = "Request Food";

                button.addEventListener("click", async () => {
                    const receiverName = prompt("Enter your name:");
                    if (!receiverName) return;

                    const requestedQuantity =
                        prompt("Enter required quantity:");

                    if (!requestedQuantity) return;

                    const pickupAddress =
                        prompt("Enter your pickup address:");

                    if (!pickupAddress) return;

                    try {
                        const requestResponse = await fetch(
                            `${API}/requests`,
                            {
                                method: "POST",
                                headers: {
                                    "Content-Type": "application/json"
                                },
                                body: JSON.stringify({
                                    receiverName,
                                    foodId: donation._id,
                                    quantity: requestedQuantity,
                                    pickupAddress
                                })
                            }
                        );

                        const result = await requestResponse.json();

                        if (!requestResponse.ok) {
                            throw new Error(result.message);
                        }

                        alert("Food request submitted successfully!");
                        loadAvailableFood();

                    } catch (error) {
                        alert("Error: " + error.message);
                    }
                });

                card.append(
                    heading,
                    category,
                    quantity,
                    address,
                    button
                );

                availableFoodList.appendChild(card);
            });

        } catch (error) {
            availableFoodList.innerHTML =
                `<p>Error: ${error.message}</p>`;
        }
    }

    loadAvailableFood();

    // MY REQUESTS
    const myRequestsContainer =
        document.getElementById("myRequestsContainer");

    async function loadMyRequests() {
        if (!myRequestsContainer) return;

        try {
            const response = await fetch(`${API}/requests`);
            const requests = await response.json();

            if (!response.ok) {
                throw new Error("Unable to load requests");
            }

            myRequestsContainer.innerHTML = "";

            if (requests.length === 0) {
                myRequestsContainer.innerHTML =
                    "<p>No requests submitted yet.</p>";
                return;
            }

            requests.forEach((request) => {
                const card = document.createElement("div");
                card.className = "request-card";

                const heading = document.createElement("h3");
                heading.textContent = request.foodName;

                const receiver = document.createElement("p");
                receiver.textContent =
                    "Receiver: " + request.receiverName;

                const quantity = document.createElement("p");
                quantity.textContent =
                    "Quantity: " + request.quantity;

                const address = document.createElement("p");
                address.textContent =
                    "Pickup Address: " + request.pickupAddress;

                const status = document.createElement("p");
                status.textContent =
                    "Status: " + request.status;

                card.append(
                    heading,
                    receiver,
                    quantity,
                    address,
                    status
                );

                myRequestsContainer.appendChild(card);
            });

        } catch (error) {
            myRequestsContainer.innerHTML =
                `<p>Error: ${error.message}</p>`;
        }
    }

    loadMyRequests();

});







const API = {
    donations: "/api/donations",
    requests: "/api/requests"
};

async function apiRequest(url, options = {}) {
    const response = await fetch(url, {
        ...options,
        headers: {
            "Content-Type": "application/json",
            ...(options.headers || {})
        }
    });

    const contentType = response.headers.get("content-type") || "";

    if (!contentType.includes("application/json")) {
        throw new Error(
            `Server returned HTML or another non-JSON response. HTTP ${response.status}`
        );
    }

    const data = await response.json();

    if (!response.ok || data.success === false) {
        throw new Error(data.message || "Request failed");
    }

    return data;
}

function escapeHTML(value) {
    return String(value ?? "").replace(/[&<>"']/g, char => ({
        "&": "&amp;",
        "<": "&lt;",
        ">": "&gt;",
        '"': "&quot;",
        "'": "&#39;"
    })[char]);
}

async function loadDonations(targetId, availableOnly = false) {
    const target = document.getElementById(targetId);

    if (!target) return;

    target.innerHTML = "<p>Loading donations...</p>";

    try {
        const data = await apiRequest(API.donations);

        let donations = data.donations;

        if (availableOnly) {
            donations = donations.filter(
                item => item.status === "Available"
            );
        }

        if (!donations.length) {
            target.innerHTML = "<p class='empty'>No donations available yet.</p>";
            return;
        }

        target.innerHTML = donations.map(item => `
            <div class="card food-card">
                <div class="emoji">🥗</div>
                <h3>${escapeHTML(item.foodName)}</h3>
                <p>${escapeHTML(item.description)}</p>
                <p><b>Donor:</b> ${escapeHTML(item.donorName)}</p>
                <p><b>Category:</b> ${escapeHTML(item.foodCategory)}</p>
                <p><b>Quantity:</b> ${escapeHTML(item.quantity)}</p>
                <p><b>Pickup:</b> ${escapeHTML(item.pickupAddress)}</p>
                <p><b>Status:</b> ${escapeHTML(item.status)}</p>

                ${
                    availableOnly
                    ? `<button class="btn request-btn" data-id="${item._id}">
                        Request Food
                       </button>`
                    : ""
                }
            </div>
        `).join("");

        target.querySelectorAll(".request-btn").forEach(button => {
            button.addEventListener("click", () => {
                submitFoodRequest(button.dataset.id);
            });
        });

    } catch (error) {
        target.innerHTML =
            `<p class="empty">${escapeHTML(error.message)}</p>`;
    }
}

async function submitFoodRequest(foodId) {
    const receiverName = prompt("Enter your name:");
    if (!receiverName) return;

    const quantity = prompt("Enter required quantity:");
    if (!quantity) return;

    const pickupAddress = prompt("Enter pickup address:");
    if (!pickupAddress) return;

    try {
        const result = await apiRequest(API.requests, {
            method: "POST",
            body: JSON.stringify({
                receiverName,
                foodId,
                quantity,
                pickupAddress
            })
        });

        alert(result.message);
        loadDonations("availableFoodList", true);

    } catch (error) {
        alert(error.message);
    }
}

async function loadRequests() {
    const target = document.getElementById("myRequestsList");

    if (!target) return;

    target.innerHTML = "<p>Loading requests...</p>";

    try {
        const data = await apiRequest(API.requests);

        if (!data.requests.length) {
            target.innerHTML =
                "<p class='empty'>No requests submitted yet.</p>";
            return;
        }

        target.innerHTML = data.requests.map(item => `
            <div class="card">
                <h3>${escapeHTML(item.foodName)}</h3>
                <p><b>Receiver:</b> ${escapeHTML(item.receiverName)}</p>
                <p><b>Quantity:</b> ${escapeHTML(item.quantity)}</p>
                <p><b>Pickup:</b> ${escapeHTML(item.pickupAddress)}</p>
                <p><b>Status:</b> ${escapeHTML(item.status)}</p>
            </div>
        `).join("");

    } catch (error) {
        target.innerHTML =
            `<p class="empty">${escapeHTML(error.message)}</p>`;
    }
}

document.addEventListener("DOMContentLoaded", () => {

    const donationForm = document.getElementById("donationForm");

    if (donationForm) {
        donationForm.addEventListener("submit", async event => {
            event.preventDefault();

            const message = document.getElementById("formMessage");

            const formData = Object.fromEntries(
                new FormData(donationForm).entries()
            );

            try {
                const result = await apiRequest(API.donations, {
                    method: "POST",
                    body: JSON.stringify(formData)
                });

                message.textContent = result.message;
                message.className = "notice";

                donationForm.reset();

            } catch (error) {
                message.textContent = error.message;
                message.className = "notice error";
            }
        });
    }

    if (document.getElementById("myDonationsList")) {
        loadDonations("myDonationsList");
    }

    if (document.getElementById("availableFoodList")) {
        loadDonations("availableFoodList", true);
    }

    if (document.getElementById("myRequestsList")) {
        loadRequests();
    }
});