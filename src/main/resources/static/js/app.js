const API_URL = "/api/users";
const PAGE_SIZE = 10;

const form = document.getElementById("user-form");
const userIdInput = document.getElementById("user-id");
const nameInput = document.getElementById("name");
const emailInput = document.getElementById("email");
const ageInput = document.getElementById("age");

const formTitle = document.getElementById("form-title");
const submitBtn = document.getElementById("submit-btn");
const cancelBtn = document.getElementById("cancel-btn");
const refreshBtn = document.getElementById("refresh-btn");

const formMessage = document.getElementById("form-message");
const listMessage = document.getElementById("list-message");
const tableBody = document.getElementById("user-table-body");

const prevBtn = document.getElementById("prev-btn");
const nextBtn = document.getElementById("next-btn");
const pageInfo = document.getElementById("page-info");

let currentPage = 0;
let totalPages = 0;
let isSubmitting = false;

// -------------------- API HELPER --------------------

async function apiRequest(url, options = {}) {
    const response = await fetch(url, {
        ...options,
        headers: {
            ...(options.body ? { "Content-Type": "application/json" } : {}),
            ...options.headers
        }
    });

    if (!response.ok) {
        let errorMessage = `Request failed (${response.status})`;

        try {
            const errorBody = await response.json();

            if (errorBody.validationErrors) {
                errorMessage = Object.values(errorBody.validationErrors).join(", ");
            } else if (errorBody.message) {
                errorMessage = errorBody.message;
            }
        } catch {
            // Keep fallback message if response is not JSON.
        }

        throw new Error(errorMessage);
    }

    if (response.status === 204) {
        return null;
    }

    return response.json();
}

// -------------------- MESSAGE HELPER --------------------

function showMessage(element, message, type = "") {
    element.textContent = message;
    element.className = `message ${type}`.trim();
}

// -------------------- LOAD USERS --------------------

async function loadUsers() {
    showMessage(listMessage, "Loading users...");
    tableBody.replaceChildren();

    try {
        const data = await apiRequest(
            `${API_URL}?page=${currentPage}&size=${PAGE_SIZE}`
        );

        totalPages = data.totalPages;

        renderUsers(data.content);
        updatePagination(data);

        if (data.content.length === 0) {
            showMessage(listMessage, "No users found.");
        } else {
            showMessage(listMessage, "");
        }
    } catch (error) {
        showMessage(listMessage, error.message, "error");
    }
}

// -------------------- RENDER USERS --------------------

function renderUsers(users) {
    tableBody.replaceChildren();

    users.forEach(user => {
        const row = document.createElement("tr");

        const idCell = document.createElement("td");
        idCell.textContent = user.id;

        const nameCell = document.createElement("td");
        nameCell.textContent = user.name;

        const emailCell = document.createElement("td");
        emailCell.textContent = user.email;

        const ageCell = document.createElement("td");
        ageCell.textContent = user.age;

        const actionCell = document.createElement("td");
        const actions = document.createElement("div");
        actions.className = "actions";

        const editBtn = document.createElement("button");
        editBtn.type = "button";
        editBtn.className = "secondary";
        editBtn.textContent = "Edit";
        editBtn.dataset.action = "edit";
        editBtn.dataset.id = user.id;

        const deleteBtn = document.createElement("button");
        deleteBtn.type = "button";
        deleteBtn.className = "danger";
        deleteBtn.textContent = "Delete";
        deleteBtn.dataset.action = "delete";
        deleteBtn.dataset.id = user.id;

        actions.append(editBtn, deleteBtn);
        actionCell.append(actions);

        row.append(
            idCell,
            nameCell,
            emailCell,
            ageCell,
            actionCell
        );

        tableBody.append(row);
    });
}

// -------------------- PAGINATION --------------------

function updatePagination(data) {
    const page = data.number;
    totalPages = data.totalPages;

    pageInfo.textContent = totalPages === 0
        ? "Page 0 of 0"
        : `Page ${page + 1} of ${totalPages}`;

    prevBtn.disabled = data.first;
    nextBtn.disabled = data.last || totalPages === 0;
}

// -------------------- CREATE / UPDATE --------------------

form.addEventListener("submit", async (event) => {
    event.preventDefault();

    if (isSubmitting) {
        return;
    }

    const id = userIdInput.value;

    const payload = {
        name: nameInput.value.trim(),
        email: emailInput.value.trim(),
        age: Number(ageInput.value)
    };

    const isEditing = Boolean(id);

    const url = isEditing
        ? `${API_URL}/${encodeURIComponent(id)}`
        : API_URL;

    const method = isEditing ? "PATCH" : "POST";

    try {
        isSubmitting = true;
        submitBtn.disabled = true;

        showMessage(formMessage, "Saving...");

        await apiRequest(url, {
            method,
            body: JSON.stringify(payload)
        });

        showMessage(
            formMessage,
            isEditing ? "User updated successfully." : "User created successfully.",
            "success"
        );

        resetForm();
        currentPage = 0;
        await loadUsers();
    } catch (error) {
        showMessage(formMessage, error.message, "error");
    } finally {
        isSubmitting = false;
        submitBtn.disabled = false;
    }
});

// -------------------- EDIT --------------------

async function editUser(id) {
    try {
        showMessage(formMessage, "Loading user...");

        const user = await apiRequest(
            `${API_URL}/${encodeURIComponent(id)}`
        );

        userIdInput.value = user.id;
        nameInput.value = user.name;
        emailInput.value = user.email;
        ageInput.value = user.age;

        formTitle.textContent = "Edit User";
        submitBtn.textContent = "Update User";
        cancelBtn.classList.remove("hidden");

        showMessage(formMessage, "Editing user.", "success");

        form.scrollIntoView({
            behavior: "smooth",
            block: "start"
        });
    } catch (error) {
        showMessage(formMessage, error.message, "error");
    }
}

// -------------------- DELETE --------------------

async function deleteUser(id) {
    const confirmed = window.confirm(
        `Are you sure you want to delete user #${id}?`
    );

    if (!confirmed) {
        return;
    }

    try {
        await apiRequest(`${API_URL}/${encodeURIComponent(id)}`, {
            method: "DELETE"
        });

        showMessage(formMessage, "User deleted successfully.", "success");

        if (tableBody.children.length === 1 && currentPage > 0) {
            currentPage--;
        }

        await loadUsers();
    } catch (error) {
        showMessage(formMessage, error.message, "error");
    }
}

// -------------------- EVENT DELEGATION --------------------

tableBody.addEventListener("click", async (event) => {
    const button = event.target.closest("button[data-action]");

    if (!button) {
        return;
    }

    const id = button.dataset.id;
    const action = button.dataset.action;

    if (action === "edit") {
        await editUser(id);
    }

    if (action === "delete") {
        await deleteUser(id);
    }
});

// -------------------- RESET FORM --------------------

function resetForm() {
    form.reset();
    userIdInput.value = "";

    formTitle.textContent = "Create User";
    submitBtn.textContent = "Save User";
    cancelBtn.classList.add("hidden");
}

// -------------------- BUTTONS & INIT --------------------

cancelBtn.addEventListener("click", () => {
    resetForm();
    showMessage(formMessage, "");
});

refreshBtn.addEventListener("click", loadUsers);

prevBtn.addEventListener("click", () => {
    if (currentPage > 0) {
        currentPage--;
        loadUsers();
    }
});

nextBtn.addEventListener("click", () => {
    if (currentPage < totalPages - 1) {
        currentPage++;
        loadUsers();
    }
});

loadUsers();
