// ===== SUCCESS MESSAGES AS SMALL TOASTS (no more blocking popups after every action) =====

if (typeof Swal !== "undefined" && !Swal.__toastPatched) {
    const originalFire = Swal.fire.bind(Swal);
    Swal.__toastPatched = true;

    Swal.fire = function(...args) {
        const opts = typeof args[0] === "string"
            ? { title: args[0], text: args[1], icon: args[2] }
            : (args[0] || {});

        if (opts.icon === "success" && !opts.input && !opts.showCancelButton && !opts.html) {
            return originalFire({
                toast: true,
                position: "top-end",
                icon: "success",
                title: opts.title,
                text: opts.text,
                showConfirmButton: false,
                timer: 2400,
                timerProgressBar: true
            });
        }

        return originalFire(...args);
    };
}




const timeTrackingSection = document.getElementById("timeTrackingSection");
const timeTrackingNav = document.getElementById("timeTrackingNav");

const calendarSection = document.getElementById("calendarSection");
const calendarNav = document.getElementById("calendarNav");
let calendarCurrentDate = new Date();

const invoicesSection = document.getElementById("invoicesSection");
const invoicesNav = document.getElementById("invoicesNav");
const paymentsSection = document.getElementById("paymentsSection");
const paymentsNav = document.getElementById("paymentsNav");
const budgetSection = document.getElementById("budgetSection");
const budgetNav = document.getElementById("budgetNav");
const addExpenseBtn = document.getElementById("addExpenseBtn");
const expensesTableBody = document.getElementById("expensesTableBody");
const expenseSearch = document.getElementById("expenseSearch");


// FILES MANAGEMENT
const filesSection = document.getElementById("filesSection");
const filesNav = document.getElementById("filesNav");
const uploadFileBtn = document.getElementById("uploadFileBtn");
const filesTableBody = document.getElementById("filesTableBody");
const fileSearch = document.getElementById("fileSearch");

let uploadedFiles = JSON.parse(localStorage.getItem("workSphereFiles")) || [];


// NOTES MANAGEMENT
const notesSection = document.getElementById("notesSection");
const notesNav = document.getElementById("notesNav");
const addNoteBtn = document.getElementById("addNoteBtn");
const noteSearch = document.getElementById("noteSearch");
const notesGrid = document.getElementById("notesGrid");

let workNotes = JSON.parse(localStorage.getItem("workSphereNotes")) || [];


/* PROFILE MANAGEMENT */

const profileSection = document.getElementById("profileSection");
const profileNav = document.getElementById("profileNav");

const profileName = document.getElementById("profileName");
const profileEmail = document.getElementById("profileEmail");
const profileRole = document.getElementById("profileRole");

const saveProfileBtn = document.getElementById("saveProfileBtn");

/* SETTINGS MANAGEMENT */

const settingsSection = document.getElementById("settingsSection");
const settingsNav = document.getElementById("settingsNav");

const workspaceName = document.getElementById("workspaceName");
const workspaceTagline = document.getElementById("workspaceTagline");

const saveSettingsBtn = document.getElementById("saveSettingsBtn");

let workspaceSettings = JSON.parse(
    localStorage.getItem("workSphereSettings")
) || {
    name: "WorkSphere",
    tagline: "Freelance Management Workspace"
};



// ===== TEAM MEMBERS DATA =====

let teamMembers = JSON.parse(
    localStorage.getItem("workSphereTeam")
) || [];

let invoices = JSON.parse(localStorage.getItem("workSphereInvoices")) || [];

let payments = JSON.parse(localStorage.getItem("workSpherePayments")) || [];

let expenses = JSON.parse(localStorage.getItem("workSphereExpenses")) || [];

// ===== TIME TRACKING DATA =====

let timeEntries = JSON.parse(
    localStorage.getItem("workSphereTimeEntries")
) || [];

let activeTimer = JSON.parse(
    localStorage.getItem("workSphereActiveTimer")
) || null;

let userProfile = JSON.parse(localStorage.getItem("workSphereProfile")) || {
    name: "",
    email: "",
    role: ""
};


// ===== FORMAT TRACKED TIME =====

function formatTrackedTime(milliseconds) {

    const totalSeconds = Math.floor(milliseconds / 1000);

    const hours = Math.floor(totalSeconds / 3600);

    const minutes = Math.floor((totalSeconds % 3600) / 60);

    const seconds = totalSeconds % 60;

    return `${hours}h ${minutes}m ${seconds}s`;

}



function renderInvoices() {

    const tableBody = document.getElementById("invoicesTableBody");

    if (!tableBody) return;

    tableBody.innerHTML = "";

    invoices.forEach(function(invoice) {

        const row = document.createElement("tr");

        row.innerHTML = `
            <td>${esc(invoice.id)}</td>
            <td>${esc(invoice.client)}</td>
            <td>$${Number(invoice.amount).toFixed(2)}</td>
            <td>${esc(invoice.issueDate)}</td>
            <td>${esc(invoice.dueDate)}</td>
            <td>${esc(invoice.status)}</td>
            <td>
                <button class="edit-invoice-btn" data-id="${esc(invoice.id)}">
                    <i class="fa-solid fa-pen"></i>
                </button>

                <button class="delete-invoice-btn" data-id="${esc(invoice.id)}">
                    <i class="fa-solid fa-trash"></i>
                </button>
            </td>
        `;

        tableBody.appendChild(row);

    });

    updateInvoiceStats();
}


function renderPayments() {

    const tableBody = document.getElementById("paymentsTableBody");

    if (!tableBody) return;

    tableBody.innerHTML = "";

    payments.forEach(function(payment) {

        const row = document.createElement("tr");

        row.innerHTML = `
            <td>${esc(payment.id)}</td>
            <td>${esc(payment.client)}</td>
            <td>${esc(payment.invoiceId)}</td>
            <td>$${Number(payment.amount).toFixed(2)}</td>
            <td>${esc(payment.paymentDate)}</td>
            <td>${esc(payment.method)}</td>
            <td>${esc(payment.status)}</td>
            <td>
                <button class="edit-payment-btn" data-id="${esc(payment.id)}">
                    <i class="fa-solid fa-pen"></i>
                </button>

                <button class="delete-payment-btn" data-id="${esc(payment.id)}">
                    <i class="fa-solid fa-trash"></i>
                </button>
            </td>
        `;

        tableBody.appendChild(row);

    });

    updatePaymentStats();
    updateDashboardStats();
    if (typeof updateDashboardCharts === "function") {
        updateDashboardCharts();
    }
}

function updateBudgetStats() {

    const totalBudgetEl = document.getElementById("totalBudget");
    const totalExpensesEl = document.getElementById("totalExpenses");
    const remainingBudgetEl = document.getElementById("remainingBudget");
    const budgetUsageEl = document.getElementById("budgetUsage");

    if (!totalBudgetEl || !totalExpensesEl || !remainingBudgetEl || !budgetUsageEl) return;

const totalBudget = projects.reduce(
        (total, project) => total + Number(project.budget || 0),
        0
    );

    const totalExpenses = expenses.reduce(
        (total, expense) => total + Number(expense.amount || 0),
        0
    );

    const remaining = totalBudget - totalExpenses;

    const usage = totalBudget > 0
        ? (totalExpenses / totalBudget) * 100
        : 0;

    document.getElementById("totalBudget").textContent =
        `$${totalBudget.toLocaleString()}`;

    document.getElementById("totalExpenses").textContent =
        `$${totalExpenses.toLocaleString()}`;

    document.getElementById("remainingBudget").textContent =
        `$${remaining.toLocaleString()}`;

    document.getElementById("budgetUsage").textContent =
        `${usage.toFixed(1)}%`;
}

function escapeExpenseHTML(value) {
    return String(value ?? "").replace(/[&<>"']/g, character => ({
        "&": "&amp;",
        "<": "&lt;",
        ">": "&gt;",
        '"': "&quot;",
        "'": "&#39;"
    })[character]);
}

function renderBudget() {
    if (!expensesTableBody) return;
    expensesTableBody.innerHTML = "";

    const searchValue = expenseSearch ? expenseSearch.value.toLowerCase().trim() : "";
    const filteredExpenses = expenses.filter(expense =>
        String(expense.id || "").toLowerCase().includes(searchValue) ||
        String(expense.project || "").toLowerCase().includes(searchValue) ||
        String(expense.description || "").toLowerCase().includes(searchValue)
    );

    filteredExpenses.forEach(expense => {
        const row = document.createElement("tr");
        row.innerHTML = `
            <td>${escapeExpenseHTML(expense.id)}</td>
            <td>${escapeExpenseHTML(expense.project)}</td>
            <td>${escapeExpenseHTML(expense.description)}</td>
            <td>$${Number(expense.amount).toLocaleString()}</td>
            <td>${escapeExpenseHTML(expense.date)}</td>
            <td>
                <button class="edit-btn" data-id="${escapeExpenseHTML(expense.id)}">
                    <i class="fa-solid fa-pen"></i>
                </button>
                <button class="delete-btn" data-id="${escapeExpenseHTML(expense.id)}">
                    <i class="fa-solid fa-trash"></i>
                </button>
            </td>
        `;
        expensesTableBody.appendChild(row);
    });

    updateBudgetStats();
}


// FORMAT FILE SIZE
function formatFileSize(bytes) {
    if (bytes < 1024) {
        return bytes + " Bytes";
    }

    if (bytes < 1024 * 1024) {
        return (bytes / 1024).toFixed(1) + " KB";
    }

    return (bytes / (1024 * 1024)).toFixed(2) + " MB";
}


// RENDER FILES
function renderFiles() {

    if (!filesTableBody) return;
    filesTableBody.innerHTML = "";

    const searchValue = fileSearch ? fileSearch.value.toLowerCase() : "";

const filteredFiles = uploadedFiles.filter(file =>
    file.name.toLowerCase().includes(searchValue) ||
    file.type.toLowerCase().includes(searchValue)
);

filteredFiles.forEach(file => {

        const row = document.createElement("tr");

        const values = [
            file.name,
            file.type || "Unknown",
            formatFileSize(file.size),
            file.uploadDate
        ];

        values.forEach(value => {
            const cell = document.createElement("td");
            cell.textContent = value;
            row.appendChild(cell);
        });

        const actionsCell = document.createElement("td");

        actionsCell.innerHTML = `
            <button class="edit-btn" data-action="view" data-id="${file.id}">
                <i class="fa-solid fa-eye"></i>
            </button>

            <button class="delete-btn" data-action="delete" data-id="${file.id}">
                <i class="fa-solid fa-trash"></i>
            </button>
        `;

        row.appendChild(actionsCell);
        filesTableBody.appendChild(row);
    });

    const totalFilesEl = document.getElementById("totalFiles");
    if (totalFilesEl) totalFilesEl.textContent = uploadedFiles.length;

    const totalSize = uploadedFiles.reduce((total, file) => {
        return total + file.size;
    }, 0);

    const totalStorageEl = document.getElementById("totalStorage");
    if (totalStorageEl) totalStorageEl.textContent = formatFileSize(totalSize);
}


// RENDER NOTES
function renderNotes() {

    if (!notesGrid) return;
    notesGrid.innerHTML = "";

    const searchValue = noteSearch ? noteSearch.value.toLowerCase() : "";

    const filteredNotes = workNotes.filter(note =>
        note.title.toLowerCase().includes(searchValue) ||
        note.content.toLowerCase().includes(searchValue)
    );

    filteredNotes.forEach(note => {

        const noteCard = document.createElement("div");
        noteCard.className = "note-card";

        const header = document.createElement("div");
        header.className = "note-card-header";

        const title = document.createElement("h3");
        title.textContent = note.title;

        const actions = document.createElement("div");
        actions.className = "note-actions";

        const editButton = document.createElement("button");
        editButton.className = "edit-btn";
        editButton.dataset.id = note.id;
        editButton.setAttribute("aria-label", "Edit note");
        editButton.innerHTML = '<i class="fa-solid fa-pen"></i>';

        const deleteButton = document.createElement("button");
        deleteButton.className = "delete-btn";
        deleteButton.dataset.id = note.id;
        deleteButton.setAttribute("aria-label", "Delete note");
        deleteButton.innerHTML = '<i class="fa-solid fa-trash"></i>';

        actions.append(editButton, deleteButton);
        header.append(title, actions);

        const content = document.createElement("p");
        content.textContent = note.content;

        const date = document.createElement("span");
        date.className = "note-date";
        date.textContent = note.date;

        noteCard.append(header, content, date);
        notesGrid.appendChild(noteCard);
    });

    const totalNotesEl = document.getElementById("totalNotes");
    if (totalNotesEl) totalNotesEl.textContent = workNotes.length;

    const today = new Date().toLocaleDateString();

    const recentNotesEl = document.getElementById("recentNotes");
    if (recentNotesEl) {
        recentNotesEl.textContent = workNotes.filter(note => note.date === today).length;
    }
}


// ADD NOTE
addNoteBtn?.addEventListener("click", async function() {

    const result = await Swal.fire({
        title: "Create New Note",

        html: `
            <input id="noteTitleInput"
                class="swal2-input"
                placeholder="Note Title">

            <textarea id="noteContentInput"
                class="swal2-textarea"
                placeholder="Write your note..."
                rows="5"></textarea>
        `,

        showCancelButton: true,
        confirmButtonText: "Save Note",
        confirmButtonColor: "#F08AA6",

        preConfirm: () => {

            const title = document.getElementById("noteTitleInput").value.trim();
            const content = document.getElementById("noteContentInput").value.trim();

            if (!title || !content) {
                Swal.showValidationMessage("Please enter title and note content.");
                return false;
            }

            return { title, content };
        }
    });

    if (result.isConfirmed && result.value) {

        workNotes.push({
            id: Date.now(),
            title: result.value.title,
            content: result.value.content,
            date: new Date().toLocaleDateString()
        });

        localStorage.setItem(
            "workSphereNotes",
            JSON.stringify(workNotes)
        );

        renderNotes();

        Swal.fire("Saved!", "Your note has been added.", "success");
    }
});


// EDIT AND DELETE NOTES
notesGrid?.addEventListener("click", async function(e) {

    const button = e.target.closest("button");

    if (!button) return;

    const noteId = Number(button.dataset.id);

    const note = workNotes.find(item => item.id === noteId);

    if (!note) return;

    // EDIT NOTE
    if (button.classList.contains("edit-btn")) {

        const result = await Swal.fire({
            title: "Edit Note",

            html: `
                <input id="editNoteTitle"
                    class="swal2-input"
                    placeholder="Note Title">

                <textarea id="editNoteContent"
                    class="swal2-textarea"
                    placeholder="Write your note..."></textarea>
            `,

            didOpen: () => {
                document.getElementById("editNoteTitle").value = note.title;
                document.getElementById("editNoteContent").value = note.content;
            },

            showCancelButton: true,
            confirmButtonText: "Update Note",
            confirmButtonColor: "#F08AA6",

            preConfirm: () => {

                const title = document.getElementById("editNoteTitle").value.trim();
                const content = document.getElementById("editNoteContent").value.trim();

                if (!title || !content) {
                    Swal.showValidationMessage("Both fields are required.");
                    return false;
                }

                return { title, content };
            }
        });

        if (result.isConfirmed) {

            note.title = result.value.title;
            note.content = result.value.content;

            localStorage.setItem(
                "workSphereNotes",
                JSON.stringify(workNotes)
            );

            renderNotes();

            Swal.fire("Updated!", "Your note has been updated.", "success");
        }
    }

    // DELETE NOTE
    if (button.classList.contains("delete-btn")) {

        const result = await Swal.fire({
            title: "Delete Note?",
            text: "This note will be permanently deleted.",
            icon: "warning",
            showCancelButton: true,
            confirmButtonText: "Yes, Delete",
            confirmButtonColor: "#E47768"
        });

        if (result.isConfirmed) {

            workNotes = workNotes.filter(
                item => item.id !== noteId
            );

            localStorage.setItem(
                "workSphereNotes",
                JSON.stringify(workNotes)
            );

            renderNotes();

            Swal.fire("Deleted!", "Note has been deleted.", "success");
        }
    }
});

// NOTES SEARCH
noteSearch?.addEventListener("input", function() {
    renderNotes();
});


// FILE SEARCH
fileSearch?.addEventListener("input", function() {
    renderFiles();
});


// UPLOAD FILE
uploadFileBtn?.addEventListener("click", async function() {

    const result = await Swal.fire({
        title: "Upload File",
        input: "file",
        inputAttributes: {
            accept: "*/*"
        },
        showCancelButton: true,
        confirmButtonText: "Upload",
        confirmButtonColor: "#F08AA6",

        preConfirm: (file) => {

            if (!file) {
                Swal.showValidationMessage("Please select a file.");
                return false;
            }

            const maxFileSize = 2 * 1024 * 1024;
            if (file.size > maxFileSize) {
                Swal.showValidationMessage("File size must be 2 MB or less.");
                return false;
            }

            return new Promise((resolve) => {

                const reader = new FileReader();

                reader.onload = function() {
                    resolve({
                        name: file.name,
                        type: file.type || "Unknown",
                        size: file.size,
                        data: reader.result
                    });
                };

                reader.onerror = function() {
                    Swal.showValidationMessage("File could not be read.");
                    resolve(false);
                };

                reader.readAsDataURL(file);
            });
        }
    });

    if (result.isConfirmed && result.value) {

        const fileData = result.value;

        const newFile = {
            id: Date.now(),
            name: fileData.name,
            type: fileData.type,
            size: fileData.size,
            data: fileData.data,
            uploadDate: new Date().toLocaleDateString()
        };

        const updatedFiles = [...uploadedFiles, newFile];

        try {
            localStorage.setItem("workSphereFiles", JSON.stringify(updatedFiles));
            uploadedFiles = updatedFiles;
            renderFiles();

            Swal.fire("Uploaded!", "Your file has been uploaded successfully.", "success");
        } catch (error) {
            Swal.fire(
                "Storage Full",
                "This file could not be saved. Remove some existing files or choose a smaller file.",
                "error"
            );
        }
    }
});



// VIEW AND DELETE FILES
filesTableBody?.addEventListener("click", async function(e) {

    const button = e.target.closest("button[data-action]");

    if (!button) return;

    const fileId = Number(button.dataset.id);
    const action = button.dataset.action;

    const file = uploadedFiles.find(item => item.id === fileId);

    if (!file) return;

    // VIEW FILE
   
if (action === "view") {

    if (typeof file.data !== "string" || !file.data.startsWith("data:")) {
        Swal.fire("Unable to Open", "This file is missing or has invalid stored data.", "error");
        return;
    }

    const link = document.createElement("a");
    link.href = file.data;
    link.target = "_blank";
    link.rel = "noopener noreferrer";

    document.body.appendChild(link);
    link.click();
    link.remove();
}


    // DELETE FILE
    if (action === "delete") {

        const result = await Swal.fire({
            title: "Delete File?",
            text: "Are you sure you want to delete this file?",
            icon: "warning",
            showCancelButton: true,
            confirmButtonText: "Yes, Delete",
            confirmButtonColor: "#E47768"
        });

        if (result.isConfirmed) {

            uploadedFiles = uploadedFiles.filter(
                item => item.id !== fileId
            );

            localStorage.setItem(
                "workSphereFiles",
                JSON.stringify(uploadedFiles)
            );

            renderFiles();

            Swal.fire("Deleted!", "File has been deleted.", "success");
        }
    }
});



addExpenseBtn?.addEventListener("click", function() {

    if (projects.length === 0) {
        Swal.fire("No Projects", "Please create a project first.", "warning");
        return;
    }

    Swal.fire({
        title: "Add New Expense",

        html: `
            <select id="expenseProject" class="swal2-input">
                <option value="">Select Project</option>
                ${projects.map(project => `
                    <option value="${escapeExpenseHTML(project.name)}">${escapeExpenseHTML(project.name)}</option>
                `).join("")}
            </select>

            <input id="expenseDescription"
                class="swal2-input"
                placeholder="Expense Description">

            <input id="expenseAmount"
                type="number"
                min="0.01"
                step="0.01"
                class="swal2-input"
                placeholder="Amount">

            <input id="expenseDate"
                type="date"
                class="swal2-input">
        `,

        showCancelButton: true,
        confirmButtonText: "Add Expense",

        preConfirm: () => {

            const project = document.getElementById("expenseProject").value;
            const description = document.getElementById("expenseDescription").value.trim();
            const amount = Number(document.getElementById("expenseAmount").value);
            const date = document.getElementById("expenseDate").value;

            if (!project || !description || !Number.isFinite(amount) || amount <= 0 || !date || Number.isNaN(Date.parse(date))) {
                Swal.showValidationMessage("Please fill all fields correctly.");
                return false;
            }

            return { project, description, amount, date };
        }

    }).then(result => {

        if (result.isConfirmed) {

            const newExpense = {
                id: "EXP-" + Date.now(),
                ...result.value
            };

            expenses.push(newExpense);

            localStorage.setItem(
                "workSphereExpenses",
                JSON.stringify(expenses)
            );

            renderBudget();

            Swal.fire("Added!", "Expense added successfully.", "success");
        }

    });

});

expenseSearch?.addEventListener("input", renderBudget);

expensesTableBody?.addEventListener("click", function(e) {

    const deleteBtn = e.target.closest(".delete-btn");

    if (deleteBtn) {

        const expenseId = deleteBtn.dataset.id;

        Swal.fire({
            title: "Delete Expense?",
            text: "This expense will be permanently deleted.",
            icon: "warning",
            showCancelButton: true,
            confirmButtonText: "Yes, Delete"
        }).then(result => {

            if (result.isConfirmed) {

                expenses = expenses.filter(
                    expense => expense.id !== expenseId
                );

                localStorage.setItem(
                    "workSphereExpenses",
                    JSON.stringify(expenses)
                );

                renderBudget();

                Swal.fire("Deleted!", "Expense deleted successfully.", "success");
            }

        });

    }

});


expensesTableBody?.addEventListener("click", function(e) {

    const editBtn = e.target.closest(".edit-btn");

    if (!editBtn) return;

    const expenseId = editBtn.dataset.id;

    const expense = expenses.find(
        item => item.id === expenseId
    );

    if (!expense) return;

    Swal.fire({
        title: "Edit Expense",

        html: `
            <select id="editExpenseProject" class="swal2-input">
                ${projects.map(project => `
                    <option value="${esc(project.name)}"
                        ${project.name === expense.project ? "selected" : ""}>${esc(project.name)}</option>
                `).join("")}
            </select>

            <input id="editExpenseDescription"
                class="swal2-input"
                value="${esc(expense.description)}"
                placeholder="Description">

            <input id="editExpenseAmount"
                type="number"
                min="0.01"
                step="0.01"
                class="swal2-input"
                value="${esc(expense.amount)}">

            <input id="editExpenseDate"
                type="date"
                class="swal2-input"
                value="${esc(expense.date)}">
        `,

        showCancelButton: true,
        confirmButtonText: "Save Changes",

        preConfirm: () => {

            const project = document.getElementById("editExpenseProject").value;
            const description = document.getElementById("editExpenseDescription").value.trim();
            const amount = Number(document.getElementById("editExpenseAmount").value);
            const date = document.getElementById("editExpenseDate").value;

            if (!project || !description || !Number.isFinite(amount) || amount <= 0 || !date || Number.isNaN(Date.parse(date))) {
                Swal.showValidationMessage("Please fill all fields correctly.");
                return false;
            }

            return { project, description, amount, date };
        }

    }).then(result => {

        if (result.isConfirmed) {

            Object.assign(expense, result.value);

            localStorage.setItem(
                "workSphereExpenses",
                JSON.stringify(expenses)
            );

            renderBudget();

            Swal.fire("Updated!", "Expense updated successfully.", "success");
        }

    });

});


function syncInvoiceStatusFromPayments(invoiceId) {

    const invoice = invoices.find(item =>
        String(item.id) === String(invoiceId)
    );

    if (!invoice) return;

    const completedAmount = payments
        .filter(payment =>
            String(payment.invoiceId) === String(invoiceId) &&
            payment.status === "Completed"
        )
        .reduce((total, payment) =>
            total + Number(payment.amount || 0), 0
        );

    const invoiceAmount = Number(invoice.amount) || 0;

    invoice.status = invoiceAmount > 0 && completedAmount >= invoiceAmount
        ? "Paid"
        : "Pending";

    localStorage.setItem("workSphereInvoices", JSON.stringify(invoices));
}


function updatePaymentStats() {

    const total = payments.length;

    const completed = payments.filter(function(payment) {
        return payment.status === "Completed";
    }).length;

    const pending = payments.filter(function(payment) {
        return payment.status === "Pending";
    }).length;

    const received = payments.reduce(function(sum, payment) {

        if (payment.status === "Completed") {
            return sum + Number(payment.amount);
        }

        return sum;

    }, 0);

    document.getElementById("totalPayments").textContent = total;

    document.getElementById("completedPayments").textContent = completed;

    document.getElementById("pendingPayments").textContent = pending;

    document.getElementById("totalReceived").textContent =
        "$" + received.toFixed(2);
}


const addPaymentBtn = document.getElementById("addPaymentBtn");

addPaymentBtn?.addEventListener("click", function() {

    const invoiceOptions = invoices.map(function(invoice) {
        return `
            <option value="${esc(invoice.id)}">
                ${esc(invoice.id)} - ${esc(invoice.client)} ($${esc(invoice.amount)})
            </option>
        `;
    }).join("");

    Swal.fire({

        title: "Add New Payment",

        html: `
            <select id="paymentInvoice" class="swal2-select">
                <option value="">Select Invoice</option>
                ${invoiceOptions}
            </select>

            <input id="paymentAmount" type="number"
                class="swal2-input" placeholder="Payment Amount">

            <label>Payment Date</label>
            <input id="paymentDate" type="date" class="swal2-input">

            <select id="paymentMethod" class="swal2-select">
                <option value="">Select Payment Method</option>
                <option value="Cash">Cash</option>
                <option value="Bank Transfer">Bank Transfer</option>
                <option value="Credit Card">Credit Card</option>
                <option value="PayPal">PayPal</option>
            </select>

            <select id="paymentStatus" class="swal2-select">
                <option value="Completed">Completed</option>
                <option value="Pending">Pending</option>
            </select>
        `,

        showCancelButton: true,
        confirmButtonText: "Add Payment",

        preConfirm: function() {

            const invoiceId = document.getElementById("paymentInvoice").value;
            const amount = document.getElementById("paymentAmount").value;
            const paymentDate = document.getElementById("paymentDate").value;
            const method = document.getElementById("paymentMethod").value;
            const status = document.getElementById("paymentStatus").value;

            if (!invoiceId || !amount || Number(amount) <= 0 || !paymentDate || !method) {
                Swal.showValidationMessage("Please fill all fields correctly.");
                return false;
            }

            const selectedInvoice = invoices.find(function(invoice) {
                return String(invoice.id) === String(invoiceId);
            });

            if (!selectedInvoice) {
                Swal.showValidationMessage("Please select a valid invoice.");
                return false;
            }

            return {
                invoiceId,
                client: selectedInvoice.client,
                amount,
                paymentDate,
                method,
                status
            };
        }

    }).then(function(result) {

        if (result.isConfirmed) {

            const newPayment = {
                id: "PAY-" + Date.now(),
                ...result.value
            };

            payments.push(newPayment);

            localStorage.setItem(
                "workSpherePayments",
                JSON.stringify(payments)
            );

            syncInvoiceStatusFromPayments(newPayment.invoiceId);
            renderInvoices();
            renderPayments();

            Swal.fire("Success!", "Payment added successfully.", "success");
        }

    });

});


const paymentSearch = document.getElementById("paymentSearch");

paymentSearch?.addEventListener("input", function() {

    const searchValue = this.value.toLowerCase();

    const filteredPayments = payments.filter(function(payment) {

        return (
            payment.id.toLowerCase().includes(searchValue) ||
            payment.client.toLowerCase().includes(searchValue) ||
            payment.invoiceId.toLowerCase().includes(searchValue) ||
            payment.method.toLowerCase().includes(searchValue) ||
            payment.status.toLowerCase().includes(searchValue)
        );

    });

    const tableBody = document.getElementById("paymentsTableBody");

    tableBody.innerHTML = "";

    filteredPayments.forEach(function(payment) {

        const row = document.createElement("tr");

        row.innerHTML = `
            <td>${esc(payment.id)}</td>
            <td>${esc(payment.client)}</td>
            <td>${esc(payment.invoiceId)}</td>
            <td>$${Number(payment.amount).toFixed(2)}</td>
            <td>${esc(payment.paymentDate)}</td>
            <td>${esc(payment.method)}</td>
            <td>${esc(payment.status)}</td>
            <td>
                <button class="edit-payment-btn" data-id="${esc(payment.id)}">
                    <i class="fa-solid fa-pen"></i>
                </button>
                <button class="delete-payment-btn" data-id="${esc(payment.id)}">
                    <i class="fa-solid fa-trash"></i>
                </button>
            </td>
        `;

        tableBody.appendChild(row);

    });

});


document.getElementById("paymentsTableBody")?.addEventListener("click", function(e) {

    const editButton = e.target.closest(".edit-payment-btn");

    if (!editButton) return;

    const paymentId = editButton.dataset.id;

    const payment = payments.find(function(item) {
        return String(item.id) === String(paymentId);
    });

    if (!payment) return;

    Swal.fire({

        title: "Edit Payment",

        html: `
            <input id="editPaymentAmount"
                type="number"
                class="swal2-input"
                value="${esc(payment.amount)}"
                placeholder="Payment Amount">

            <select id="editPaymentMethod" class="swal2-select">
                <option value="Cash" ${payment.method === "Cash" ? "selected" : ""}>Cash</option>
                <option value="Bank Transfer" ${payment.method === "Bank Transfer" ? "selected" : ""}>Bank Transfer</option>
                <option value="Credit Card" ${payment.method === "Credit Card" ? "selected" : ""}>Credit Card</option>
                <option value="PayPal" ${payment.method === "PayPal" ? "selected" : ""}>PayPal</option>
            </select>

            <select id="editPaymentStatus" class="swal2-select">
                <option value="Completed" ${payment.status === "Completed" ? "selected" : ""}>Completed</option>
                <option value="Pending" ${payment.status === "Pending" ? "selected" : ""}>Pending</option>
            </select>
        `,

        showCancelButton: true,
        confirmButtonText: "Save Changes",

        preConfirm: function() {

            const amount = document.getElementById("editPaymentAmount").value;
            const method = document.getElementById("editPaymentMethod").value;
            const status = document.getElementById("editPaymentStatus").value;

            if (!amount || Number(amount) <= 0) {
                Swal.showValidationMessage("Enter a valid amount.");
                return false;
            }

            return { amount, method, status };
        }

    }).then(function(result) {

        if (result.isConfirmed) {

            payment.amount = result.value.amount;
            payment.method = result.value.method;
            payment.status = result.value.status;

            localStorage.setItem(
                "workSpherePayments",
                JSON.stringify(payments)
            );

            syncInvoiceStatusFromPayments(payment.invoiceId);
            renderInvoices();
            renderPayments();

            Swal.fire("Updated!", "Payment updated successfully.", "success");
        }

    });

});


document.getElementById("paymentsTableBody")?.addEventListener("click", function(e) {

    const deleteButton = e.target.closest(".delete-payment-btn");

    if (!deleteButton) return;

    const paymentId = deleteButton.dataset.id;

    Swal.fire({

        title: "Delete Payment?",
        text: "This payment will be permanently deleted.",
        icon: "warning",
        showCancelButton: true,
        confirmButtonText: "Yes, Delete",
        cancelButtonText: "Cancel",
        confirmButtonColor: "#D96F91"

    }).then(function(result) {

        if (result.isConfirmed) {

            const deletedPayment = payments.find(payment => String(payment.id) === String(paymentId));

            payments = payments.filter(function(payment) {
                return String(payment.id) !== String(paymentId);
            });

            localStorage.setItem(
                "workSpherePayments",
                JSON.stringify(payments)
            );

            if (deletedPayment) {
                syncInvoiceStatusFromPayments(deletedPayment.invoiceId);
                renderInvoices();
            }

            renderPayments();

            Swal.fire("Deleted!", "Payment deleted successfully.", "success");
        }

    });

});



function renderCalendar() {

    const calendarGrid = document.getElementById("calendarGrid");
    const monthYear = document.getElementById("calendarMonthYear");

    if (!calendarGrid || !monthYear) return;

    const year = calendarCurrentDate.getFullYear();
    const month = calendarCurrentDate.getMonth();

    const firstDay = new Date(year, month, 1).getDay();
    const daysInMonth = new Date(year, month + 1, 0).getDate();

    monthYear.textContent = calendarCurrentDate.toLocaleDateString(
        "en-US",
        { month: "long", year: "numeric" }
    );

    calendarGrid.innerHTML = "";

    const dayNames = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];

    dayNames.forEach(function(day) {
        const dayElement = document.createElement("div");
        dayElement.className = "calendar-day";
        dayElement.textContent = day;
        calendarGrid.appendChild(dayElement);
    });

    for (let i = 0; i < firstDay; i++) {
        const emptyCell = document.createElement("div");
        emptyCell.className = "calendar-date empty";
        calendarGrid.appendChild(emptyCell);
    }

    const allTasks = JSON.parse(
        localStorage.getItem("workSphereTasks")
    ) || [];

    for (let day = 1; day <= daysInMonth; day++) {

        const dateCell = document.createElement("div");
        dateCell.className = "calendar-date";

        const today = new Date();

        if (
            day === today.getDate() &&
            month === today.getMonth() &&
            year === today.getFullYear()
        ) {
            dateCell.classList.add("today");
        }

        dateCell.textContent = day;

        const currentDateString = [
            year,
            String(month + 1).padStart(2, "0"),
            String(day).padStart(2, "0")
        ].join("-");

        const dayTasks = allTasks.filter(
            task => task.deadline === currentDateString
        );

        projects.filter(p => p.deadline === currentDateString).forEach(function(p) {
            const el = document.createElement("span");
            el.className = "calendar-task calendar-project";
            el.textContent = "Project: " + p.name;
            dateCell.appendChild(el);
        });

        dayTasks.forEach(function(task) {

            const taskElement = document.createElement("span");

            taskElement.className = "calendar-task";
            taskElement.textContent = task.name;

            dateCell.appendChild(taskElement);

        });

        calendarGrid.appendChild(dateCell);

    }

}


function updateInvoiceStats() {

    const total = invoices.length;

    const paid = invoices.filter(function(invoice) {
        return invoice.status === "Paid";
    }).length;

    const pending = invoices.filter(function(invoice) {
        return invoice.status === "Pending";
    }).length;

    const totalAmount = invoices.reduce(function(sum, invoice) {
        return sum + Number(invoice.amount);
    }, 0);

    document.getElementById("totalInvoices").textContent = total;

    document.getElementById("paidInvoices").textContent = paid;

    document.getElementById("pendingInvoices").textContent = pending;

    document.getElementById("invoiceTotalAmount").textContent =
        "$" + totalAmount.toFixed(2);
}

const addInvoiceBtn = document.getElementById("addInvoiceBtn");

addInvoiceBtn?.addEventListener("click", function() {

    const clientOptions = clients.map(function(client) {
        return `<option value="${esc(client.name)}">${esc(client.name)}</option>`;
    }).join("");

    Swal.fire({

        title: "Create New Invoice",

        html: `
            <input id="invoiceAmount" type="number"
                class="swal2-input" placeholder="Invoice Amount">

            <select id="invoiceClient" class="swal2-select">
                <option value="">Select Client</option>
                ${clientOptions}
            </select>

            <label>Issue Date</label>
            <input id="invoiceIssueDate" type="date"
                class="swal2-input">

            <label>Due Date</label>
            <input id="invoiceDueDate" type="date"
                class="swal2-input">

            <p class="swal2-input" style="padding-top:10px;">New invoices start as Pending. Add a completed payment to mark them Paid.</p>
        `,

        confirmButtonText: "Create Invoice",
        showCancelButton: true,

        preConfirm: function() {

            const client = document.getElementById("invoiceClient").value;
            const amount = document.getElementById("invoiceAmount").value;
            const issueDate = document.getElementById("invoiceIssueDate").value;
            const dueDate = document.getElementById("invoiceDueDate").value;
            if (!client || !amount || Number(amount) <= 0 || !issueDate || !dueDate) {
                Swal.showValidationMessage("Please fill all fields correctly.");
                return false;
            }

            if (dueDate < issueDate) {
                Swal.showValidationMessage("Due date cannot be before issue date.");
                return false;
            }

            return { client, amount, issueDate, dueDate, status: "Pending" };
        }

    }).then(function(result) {

        if (result.isConfirmed) {

            const newInvoice = {
                id: "INV-" + Date.now(),
                ...result.value
            };

            invoices.push(newInvoice);

            localStorage.setItem(
                "workSphereInvoices",
                JSON.stringify(invoices)
            );

            renderInvoices();

            Swal.fire("Success!", "Invoice created successfully.", "success");
        }

    });

});


const invoiceSearch = document.getElementById("invoiceSearch");

invoiceSearch?.addEventListener("input", function() {

    const searchValue = this.value.toLowerCase();

    const filteredInvoices = invoices.filter(function(invoice) {

        return (
            invoice.id.toLowerCase().includes(searchValue) ||
            invoice.client.toLowerCase().includes(searchValue) ||
            invoice.status.toLowerCase().includes(searchValue)
        );

    });

    const tableBody = document.getElementById("invoicesTableBody");

    tableBody.innerHTML = "";

    filteredInvoices.forEach(function(invoice) {

        const row = document.createElement("tr");

        row.innerHTML = `
            <td>${esc(invoice.id)}</td>
            <td>${esc(invoice.client)}</td>
            <td>$${Number(invoice.amount).toFixed(2)}</td>
            <td>${esc(invoice.issueDate)}</td>
            <td>${esc(invoice.dueDate)}</td>
            <td>${esc(invoice.status)}</td>
            <td>
                <button class="edit-invoice-btn" data-id="${esc(invoice.id)}">
                    <i class="fa-solid fa-pen"></i>
                </button>
                <button class="delete-invoice-btn" data-id="${esc(invoice.id)}">
                    <i class="fa-solid fa-trash"></i>
                </button>
            </td>
        `;

        tableBody.appendChild(row);

    });

});


document.getElementById("invoicesTableBody")?.addEventListener("click", function(e) {

    const editButton = e.target.closest(".edit-invoice-btn");

    if (!editButton) return;

    const invoiceId = editButton.dataset.id;

    const invoice = invoices.find(function(item) {
        return String(item.id) === String(invoiceId);
    });

    if (!invoice) return;

    Swal.fire({
        title: "Edit Invoice",

        html: `
            <input id="editInvoiceAmount" type="number"
                class="swal2-input"
                value="${esc(invoice.amount)}"
                placeholder="Invoice Amount">

            <p class="swal2-input" style="padding-top:10px;">Invoice status is calculated from completed payments.</p>
        `,

        showCancelButton: true,
        confirmButtonText: "Save Changes",

        preConfirm: function() {

            const amount = document.getElementById("editInvoiceAmount").value;
            if (!amount || Number(amount) <= 0) {
                Swal.showValidationMessage("Enter a valid amount.");
                return false;
            }

            return { amount };
        }

    }).then(function(result) {

        if (result.isConfirmed) {

            invoice.amount = result.value.amount;
            syncInvoiceStatusFromPayments(invoice.id);

            localStorage.setItem(
                "workSphereInvoices",
                JSON.stringify(invoices)
            );

            renderInvoices();

            Swal.fire("Updated!", "Invoice updated successfully.", "success");
        }

    });

});


document.getElementById("invoicesTableBody")?.addEventListener("click", function(e) {

    const deleteButton = e.target.closest(".delete-invoice-btn");

    if (!deleteButton) return;

    const invoiceId = deleteButton.dataset.id;

    Swal.fire({
        title: "Delete Invoice?",
        text: "This invoice will be permanently deleted.",
        icon: "warning",
        showCancelButton: true,
        confirmButtonText: "Yes, Delete",
        cancelButtonText: "Cancel",
        confirmButtonColor: "#D96F91"
    }).then(function(result) {

        if (result.isConfirmed) {

            invoices = invoices.filter(function(invoice) {
                return String(invoice.id) !== String(invoiceId);
            });

            payments = payments.filter(function(payment) {
                return String(payment.invoiceId) !== String(invoiceId);
            });

            localStorage.setItem("workSphereInvoices", JSON.stringify(invoices));
            localStorage.setItem("workSpherePayments", JSON.stringify(payments));

            renderInvoices();
            renderPayments();

            Swal.fire("Deleted!", "Invoice deleted successfully.", "success");
        }

    });

});

const prevMonthBtn = document.getElementById("prevMonthBtn");
const nextMonthBtn = document.getElementById("nextMonthBtn");

if (prevMonthBtn) {
    prevMonthBtn?.addEventListener("click", function() {
        calendarCurrentDate.setDate(1);
        calendarCurrentDate.setMonth(
            calendarCurrentDate.getMonth() - 1
        );

        renderCalendar();
    });
}

if (nextMonthBtn) {
    nextMonthBtn?.addEventListener("click", function() {
        calendarCurrentDate.setDate(1);
        calendarCurrentDate.setMonth(
            calendarCurrentDate.getMonth() + 1
        );

        renderCalendar();
    });
}


function renderTimeTracking() {

    const tableBody = document.getElementById("timeTrackingTableBody");

    if (!tableBody) return;

    const allTasks = JSON.parse(
        localStorage.getItem("workSphereTasks")
    ) || [];

    tableBody.innerHTML = "";

    if (allTasks.length === 0) {

        tableBody.innerHTML = `
            <tr>
                <td colspan="5" style="text-align:center;">
                    No tasks available. Create a task first.
                </td>
            </tr>
        `;

    } else {

        allTasks.forEach(function(task) {

            const taskEntries = timeEntries.filter(
                entry => String(entry.taskId) === String(task.id)
            );

            const savedTime = taskEntries.reduce(
                (sum, entry) => sum + entry.duration,
                0
            );

            const liveTime = activeTimer &&
                String(activeTimer.taskId) === String(task.id)
                ? Date.now() - activeTimer.startTime
                : 0;

            const totalTime = savedTime + liveTime;

            const isRunning = activeTimer &&
                String(activeTimer.taskId) === String(task.id);

            const row = document.createElement("tr");

            row.innerHTML = `
                <td>${escapeExpenseHTML(task.name)}</td>
                <td>${escapeExpenseHTML(task.project)}</td>
                <td data-task-time="${task.id}">${formatTrackedTime(totalTime)}</td>

                <td>
                    <span class="timer-state ${isRunning ? "running" : ""}">${isRunning ? "Running" : "Stopped"}</span>
                </td>

                <td>
                    ${
                        isRunning
                        ? `<button class="stop-timer-btn" data-id="${task.id}">
                            Stop
                        </button>`
                        : `<button class="start-timer-btn" data-id="${task.id}">
                            Start
                        </button>`
                    }
                </td>
            `;

            tableBody.appendChild(row);

        });

    }

    updateTimeTrackingStats();

}


function updateTimeTrackingStats() {

    const savedTotalTime = timeEntries.reduce(
        (sum, entry) => sum + Number(entry.duration || 0),
        0
    );

    const today = new Date().toDateString();

    const savedTodayTime = timeEntries
        .filter(entry => new Date(entry.date).toDateString() === today)
        .reduce((sum, entry) => sum + Number(entry.duration || 0), 0);

    const activeDuration = activeTimer
        ? Math.max(0, Date.now() - Number(activeTimer.startTime))
        : 0;

    const activeStartedToday = activeTimer &&
        new Date(Number(activeTimer.startTime)).toDateString() === today;

    const totalTime = savedTotalTime + activeDuration;
    const todayTime = savedTodayTime + (activeStartedToday ? activeDuration : 0);

    document.getElementById("totalTrackedTime").textContent =
        formatTrackedTime(totalTime);

    document.getElementById("todayTrackedTime").textContent =
        formatTrackedTime(todayTime);

    document.getElementById("activeTimerCount").textContent =
        activeTimer ? "1" : "0";

}


function startTaskTimer(taskId) {

    if (activeTimer) {
        Swal.fire(
            "Timer Already Running",
            "Please stop the current timer first.",
            "warning"
        );
        return;
    }

    activeTimer = {
        taskId: taskId,
        startTime: Date.now()
    };

    localStorage.setItem(
        "workSphereActiveTimer",
        JSON.stringify(activeTimer)
    );

    renderTimeTracking();

}

// Refresh the active timer display every second.
setInterval(function() {
    if (activeTimer && timeTrackingSection.style.display === "block") {
        const cell = document.querySelector(`[data-task-time="${activeTimer.taskId}"]`);
        if (cell) {
            const saved = timeEntries
                .filter(entry => String(entry.taskId) === String(activeTimer.taskId))
                .reduce((sum, entry) => sum + Number(entry.duration || 0), 0);
            cell.textContent = formatTrackedTime(saved + Date.now() - activeTimer.startTime);
        }
        updateTimeTrackingStats();
    }
}, 1000);


function stopTaskTimer() {

    if (!activeTimer) return;

    const endTime = Date.now();

    const duration = endTime - activeTimer.startTime;

    timeEntries.push({

        id: Date.now(),

        taskId: activeTimer.taskId,

        duration: duration,

        date: new Date().toISOString()

    });

    localStorage.setItem(
        "workSphereTimeEntries",
        JSON.stringify(timeEntries)
    );

    activeTimer = null;

    localStorage.removeItem("workSphereActiveTimer");

    renderTimeTracking();

    Swal.fire(
        "Timer Stopped!",
        "Your tracked time has been saved.",
        "success"
    );

}

const timeTrackingTableBody = document.getElementById("timeTrackingTableBody");

if (timeTrackingTableBody) {

    timeTrackingTableBody?.addEventListener("click", function(e) {

        const startBtn = e.target.closest(".start-timer-btn");
        const stopBtn = e.target.closest(".stop-timer-btn");

        if (startBtn) {
            startTaskTimer(startBtn.dataset.id);
        }

        if (stopBtn) {
            stopTaskTimer();
        }

    });

}


 // ===== RECENT ACTIVITY DATA =====

let activities = [];


// ===== LOAD ACTIVITIES FROM LOCALSTORAGE =====

const savedActivities = localStorage.getItem("workSphereActivities");

if (savedActivities) {
    try { activities = JSON.parse(savedActivities).filter(a => a && a.createdAt); } catch (e) { activities = []; }
}


// ===== RENDER RECENT ACTIVITIES =====

function renderActivities() {

    const activityList = document.getElementById("activityList");

    if (!activityList) return;

    activityList.innerHTML = "";
    if (!activities.length) {
        activityList.innerHTML = '<p class="empty-note">No activity yet. Add a project, client or task to get started.</p>';
        return;
    }

    activities.forEach(function(activity) {

        const activityItem = document.createElement("div");

        activityItem.className = "activity-item";

        activityItem.innerHTML = `
            <div class="activity-icon">
                <i class="fas ${esc(activity.icon)}"></i>
            </div>

            <div class="activity-details">
                <h4>${esc(activity.title)}</h4>
                <p>${esc(activity.description)}</p>
                <span>${esc(formatTimeAgo(activity.createdAt))}</span>
            </div>
        `;

        activityList.appendChild(activityItem);

    });
}


// ===== ADD NEW ACTIVITY =====

function addActivity(title, description, icon) {

    const newActivity = {
        title: title,
        description: description,
        createdAt: new Date().toISOString(),
        icon: icon
    };

    activities.unshift(newActivity);
    activities = activities.slice(0, 20);

    localStorage.setItem(
        "workSphereActivities",
        JSON.stringify(activities)
    );

    renderActivities();
}

renderActivities();
setInterval(renderActivities, 60000);


// ===== QUICK ACTIONS =====

// QUICK ACTION - ADD PROJECT
const addProjectBtn = document.getElementById("addProjectBtn");

if (addProjectBtn) {
    addProjectBtn?.addEventListener("click", function() {
        Swal.fire({
            title: "Create New Project",
            html: `
                <input id="projectName" class="swal2-input" placeholder="Project Name">
                <input id="projectClient" class="swal2-input" placeholder="Client Name">
                <input id="projectDeadline" type="date" class="swal2-input">
                <input id="projectBudget" type="number" min="1" class="swal2-input" placeholder="Project Budget ($)">
                <select id="projectStatus" class="swal2-select">
                    <option value="Pending">Pending</option>
                    <option value="In Progress">In Progress</option>
                    <option value="Completed">Completed</option>
                </select>
            `,
            confirmButtonText: "Create Project",
            confirmButtonColor: "#F08AA6",
            showCancelButton: true,
            preConfirm: () => {
                const name = document.getElementById("projectName").value.trim();
                const client = document.getElementById("projectClient").value.trim();
                const deadline = document.getElementById("projectDeadline").value;
                const budget = Number(document.getElementById("projectBudget").value);
                const status = document.getElementById("projectStatus").value;

                if (!name || !client || !deadline || !budget || budget <= 0) {
                    Swal.showValidationMessage("Please complete all fields with a valid budget.");
                    return false;
                }

                return { name, client, deadline, budget, status };
            }
        }).then(result => {
            if (!result.isConfirmed) return;

            const newProject = {
                id: Date.now(),
                ...result.value,
                createdAt: new Date().toISOString()
            };

            projects.unshift(newProject);
            saveProjects();
            renderProjects();

            addActivity("New Project Created", `${newProject.name} project was added for ${newProject.client}.`, "fa-folder-plus");

            Swal.fire({
                title: "Project Created!",
                text: `${newProject.name} has been added successfully.`,
                icon: "success",
                confirmButtonColor: "#F08AA6"
            });
        });
    });
}


// QUICK ACTION - ADD CLIENT
const addClientBtn = document.getElementById("addClientBtn");

if (addClientBtn) {
    addClientBtn?.addEventListener("click", function() {
        Swal.fire({
            title: "Add New Client",
            html: `
                <input id="clientName" class="swal2-input" placeholder="Client Name">
                <input id="clientEmail" class="swal2-input" type="email" placeholder="Client Email">
                <input id="clientPhone" class="swal2-input" placeholder="Phone Number">
                <input id="clientCompany" class="swal2-input" placeholder="Company Name">
                <select id="clientStatus" class="swal2-select">
                    <option value="Active">Active</option>
                    <option value="Inactive">Inactive</option>
                </select>
            `,
            confirmButtonText: "Add Client",
            confirmButtonColor: "#F08AA6",
            showCancelButton: true,
            preConfirm: () => {
                const name = document.getElementById("clientName").value.trim();
                const email = document.getElementById("clientEmail").value.trim();
                const phone = document.getElementById("clientPhone").value.trim();
                const company = document.getElementById("clientCompany").value.trim();
                const status = document.getElementById("clientStatus").value;
                if (clients.some(c => c.email.toLowerCase() === email.toLowerCase())) { Swal.showValidationMessage("A client with this email already exists."); return false; }

                if (!name || !email || !phone || !company) {
                    Swal.showValidationMessage("Please fill in all client fields.");
                    return false;
                }

                if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
                    Swal.showValidationMessage("Please enter a valid email address.");
                    return false;
                }

                if (clients.some(client => client.email.toLowerCase() === email.toLowerCase())) {
                    Swal.showValidationMessage("A client with this email already exists.");
                    return false;
                }

                return { name, email, phone, company, status };
            }
        }).then(result => {
            if (!result.isConfirmed) return;

            const newClient = {
                id: Date.now(),
                ...result.value,
                createdAt: new Date().toISOString()
            };

            clients.unshift(newClient);
            saveClients();
            renderClients();

            addActivity("New Client Added", `${newClient.name} was added as a new client.`, "fa-user-plus");

            Swal.fire({
                title: "Client Added!",
                text: `${newClient.name} has been added successfully.`,
                icon: "success",
                confirmButtonColor: "#F08AA6"
            });
        });
    });
}


// QUICK ACTION - ADD TASK
const addTaskBtn = document.getElementById("addTaskBtn");

if (addTaskBtn) {
    addTaskBtn?.addEventListener("click", function() {
        const teamOptions = teamMembers.map(member =>
            `<option value="${esc(member.id)}">${escapeExpenseHTML(member.name)} (${escapeExpenseHTML(member.role)})</option>`
        ).join("");

        Swal.fire({
            title: "Create New Task",
            html: `
                <input id="taskName" class="swal2-input" placeholder="Task Name">
                <input id="taskProject" class="swal2-input" placeholder="Project Name">
                <input id="taskDeadline" type="date" class="swal2-input">
                <select id="taskPriority" class="swal2-select">
                    <option value="High">High Priority</option>
                    <option value="Medium" selected>Medium Priority</option>
                    <option value="Low">Low Priority</option>
                </select>
                <select id="taskStatus" class="swal2-select">
                    <option value="Pending">Pending</option>
                    <option value="In Progress">In Progress</option>
                    <option value="Completed">Completed</option>
                </select>
                <select id="taskAssignee" class="swal2-select">
                    <option value="">Unassigned</option>
                    ${teamOptions}
                </select>
            `,
            confirmButtonText: "Create Task",
            confirmButtonColor: "#F08AA6",
            showCancelButton: true,
            preConfirm: () => {
                const name = document.getElementById("taskName").value.trim();
                const project = document.getElementById("taskProject").value.trim();
                const deadline = document.getElementById("taskDeadline").value;
                const priority = document.getElementById("taskPriority").value;
                const status = document.getElementById("taskStatus").value;
                const assignee = document.getElementById("taskAssignee").value;

                if (!name || !project || !deadline) {
                    Swal.showValidationMessage("Please enter the task name, project and deadline.");
                    return false;
                }

                return { name, project, deadline, priority, status, assignee };
            }
        }).then(result => {
            if (!result.isConfirmed) return;

            const newTask = {
                id: Date.now(),
                ...result.value
            };

            tasks.unshift(newTask);
            saveTasks();
            renderTasks();
            renderKanbanBoard();
            renderCalendar();

            addActivity("New Task Created", `${newTask.name} task was created with ${newTask.priority} priority.`, "fa-list-check");

            Swal.fire({
                title: "Task Created!",
                text: `${newTask.name} has been added successfully.`,
                icon: "success",
                confirmButtonColor: "#F08AA6"
            });
        });
    });
}


// QUICK ACTION - CREATE INVOICE
const createInvoiceBtn = document.getElementById("createInvoiceBtn");

if (createInvoiceBtn) {
    createInvoiceBtn?.addEventListener("click", function() {
        const clientOptions = clients.map(client =>
            `<option value="${esc(client.name)}">${esc(client.name)}</option>`
        ).join("");

        Swal.fire({
            title: "Create New Invoice",
            html: `
                <select id="quickInvoiceClient" class="swal2-select">
                    <option value="">Select Client</option>
                    ${clientOptions}
                </select>
                <input id="quickInvoiceAmount" type="number" min="1" class="swal2-input" placeholder="Invoice Amount ($)">
                <label for="quickInvoiceIssueDate">Issue Date</label>
                <input id="quickInvoiceIssueDate" type="date" class="swal2-input">
                <label for="quickInvoiceDueDate">Due Date</label>
                <input id="quickInvoiceDueDate" type="date" class="swal2-input">
                <p class="swal2-input" style="padding-top:10px;">New invoices start as Pending. Add a completed payment to mark them Paid.</p>
            `,
            confirmButtonText: "Create Invoice",
            confirmButtonColor: "#F08AA6",
            showCancelButton: true,
            preConfirm: () => {
                const client = document.getElementById("quickInvoiceClient").value;
                const amount = Number(document.getElementById("quickInvoiceAmount").value);
                const issueDate = document.getElementById("quickInvoiceIssueDate").value;
                const dueDate = document.getElementById("quickInvoiceDueDate").value;
                if (!client || !amount || amount <= 0 || !issueDate || !dueDate) {
                    Swal.showValidationMessage("Please complete all invoice fields.");
                    return false;
                }

                if (dueDate < issueDate) {
                    Swal.showValidationMessage("Due date cannot be before issue date.");
                    return false;
                }

                return { client, amount, issueDate, dueDate, status: "Pending" };
            }
        }).then(result => {
            if (!result.isConfirmed) return;

            const newInvoice = {
                id: "INV-" + Date.now(),
                ...result.value
            };

            invoices.unshift(newInvoice);
            localStorage.setItem("workSphereInvoices", JSON.stringify(invoices));
            renderInvoices();

            addActivity("New Invoice Created", `Invoice for ${newInvoice.client} worth $${Number(newInvoice.amount).toFixed(2)} was created.`, "fa-file-invoice-dollar");

            Swal.fire({
                title: "Invoice Created!",
                text: `Invoice for ${newInvoice.client} - $${Number(newInvoice.amount).toFixed(2)}`,
                icon: "success",
                confirmButtonColor: "#F08AA6"
            });
        });
    });
}


// ===== DASHBOARD, PROJECTS, CLIENTS & TASKS NAVIGATION =====

const dashboardSection = document.getElementById("dashboardSection");
const projectsSection = document.getElementById("projectsSection");
const clientsSection = document.getElementById("clientsSection");
const tasksSection = document.getElementById("tasksSection");
const teamSection = document.getElementById("teamSection");
const teamNav = document.getElementById("teamNav");
const kanbanSection = document.getElementById("kanbanSection");
const kanbanNav = document.getElementById("kanbanNav");
const reportsSection = document.getElementById("reportsSection");
const reportsNav = document.getElementById("reportsNav");
const notificationsSection = document.getElementById("notificationsSection");
const notificationsNav = document.getElementById("notificationsNav");

const dashboardNav = document.getElementById("dashboardNav");
const projectsNav = document.getElementById("projectsNav");
const clientsNav = document.getElementById("clientsNav");
const tasksNav = document.getElementById("tasksNav");

// ===== SHOW PAGE FUNCTION =====


function showPage(page) {

    dashboardSection.style.display = "none";
    projectsSection.style.display = "none";
    clientsSection.style.display = "none";
    tasksSection.style.display = "none";
    kanbanSection.style.display = "none";
    teamSection.style.display = "none";
    timeTrackingSection.style.display = "none";
    calendarSection.style.display = "none";
    invoicesSection.style.display = "none";
    paymentsSection.style.display = "none";
    budgetSection.style.display = "none";
    filesSection.style.display = "none";
    notesSection.style.display = "none";
if (profileSection) profileSection.style.display = "none";
if (settingsSection) settingsSection.style.display = "none";
    if (reportsSection) reportsSection.style.display = "none";
    if (notificationsSection) notificationsSection.style.display = "none";

    reportsNav.classList.remove("active");
    notificationsNav.classList.remove("active");
    dashboardNav.classList.remove("active");
    projectsNav.classList.remove("active");
    clientsNav.classList.remove("active");
    tasksNav.classList.remove("active");
    kanbanNav.classList.remove("active");
    teamNav.classList.remove("active");
    timeTrackingNav.classList.remove("active");
    calendarNav.classList.remove("active");
    invoicesNav.classList.remove("active");
    paymentsNav.classList.remove("active");
    budgetNav.classList.remove("active");
    filesNav.classList.remove("active");
    notesNav.classList.remove("active");
profileNav.classList.remove("active");
settingsNav.classList.remove("active");
    reportsNav.classList.remove("active");

    if (page === "dashboard") {
        dashboardSection.style.display = "block";
        dashboardNav.classList.add("active");
        updateDashboardStats();
        updateDashboardProjectLists();
    }

    else if (page === "projects") {
        projectsSection.style.display = "block";
        projectsNav.classList.add("active");
    }

    else if (page === "clients") {
        clientsSection.style.display = "block";
        clientsNav.classList.add("active");
    }

    else if (page === "tasks") {
        tasksSection.style.display = "block";
        tasksNav.classList.add("active");
    }

    else if (page === "kanban") {
    kanbanSection.style.display = "block";
    kanbanNav.classList.add("active");
    renderKanbanBoard();
}

else if (page === "team") {
    teamSection.style.display = "block";
    teamNav.classList.add("active");
    renderTeamMembers();
}

else if (page === "timeTracking") {

    timeTrackingSection.style.display = "block";
    timeTrackingNav.classList.add("active");

    renderTimeTracking();

}

else if (page === "calendar") {

    calendarSection.style.display = "block";
    calendarNav.classList.add("active");

    renderCalendar();

}

else if (page === "invoices") {
    invoicesSection.style.display = "block";
    invoicesNav.classList.add("active");
    renderInvoices();
}

else if (page === "payments") {
    paymentsSection.style.display = "block";
    paymentsNav.classList.add("active");
    renderPayments();
}

else if (page === "budget") {
    budgetSection.style.display = "block";
    budgetNav.classList.add("active");
    renderBudget();
}

else if (page === "files") {
    filesSection.style.display = "block";
    filesNav.classList.add("active");
    renderFiles();
}

else if (page === "notes") {
    notesSection.style.display = "block";
    notesNav.classList.add("active");
    renderNotes();
}

else if (page === "profile" && profileSection) {
    profileSection.style.display = "block";
    profileNav.classList.add("active");
    loadProfile();
}

else if (page === "settings" && settingsSection) {
    settingsSection.style.display = "block";
    settingsNav.classList.add("active");
    loadSettings();
}

    else if (page === "reports" && reportsSection) {
        reportsSection.style.display = "block";
        reportsNav.classList.add("active");

        updateReportsStats();
        createProjectReportChart();
        createTaskReportChart();
        createEarningsReportChart();
    }

    else if (page === "notifications" && notificationsSection) {
    notificationsSection.style.display = "block";
    notificationsNav.classList.add("active");
    renderNotifications();
}

    localStorage.setItem("workSphereCurrentPage", page);
    closeMobileMenu();
    window.scrollTo(0, 0);
    animateStatCounters();
    animatePage(document.querySelector('main > section[style*="display: block"]'));
}


const topbarNotificationBtn = document.getElementById("topbarNotificationBtn");

if (topbarNotificationBtn) {
    topbarNotificationBtn?.addEventListener("click", function() {
        showPage("notifications");
    });
}


// ===== NAVIGATION EVENTS =====

dashboardNav?.addEventListener("click", function(e) {
    e.preventDefault();
    showPage("dashboard");
});

projectsNav?.addEventListener("click", function(e) {
    e.preventDefault();
    showPage("projects");
});

clientsNav?.addEventListener("click", function(e) {
    e.preventDefault();
    showPage("clients");
});

tasksNav?.addEventListener("click", function(e) {
    e.preventDefault();
    showPage("tasks");
});

kanbanNav?.addEventListener("click", function(e) {
    e.preventDefault();
    showPage("kanban");
});

teamNav?.addEventListener("click", function(e) {
    e.preventDefault();
    showPage("team");
});

timeTrackingNav?.addEventListener("click", function(e) {

    e.preventDefault();

    showPage("timeTracking");

});

calendarNav?.addEventListener("click", function(e) {

    e.preventDefault();

    showPage("calendar");

});

invoicesNav?.addEventListener("click", function(e) {
    e.preventDefault();
    showPage("invoices");
});

paymentsNav?.addEventListener("click", function(e) {
    e.preventDefault();
    showPage("payments");
});

budgetNav?.addEventListener("click", function(e) {
    e.preventDefault();
    showPage("budget");
});

filesNav?.addEventListener("click", function(e) {
    e.preventDefault();
    showPage("files");
});

notesNav?.addEventListener("click", function(e) {
    e.preventDefault();
    showPage("notes");
});

profileNav?.addEventListener("click", function(e) {
    e.preventDefault();
    showPage("profile");
});

settingsNav?.addEventListener("click", function(e) {
    e.preventDefault();
    showPage("settings");
});

reportsNav?.addEventListener("click", function(e) {
    e.preventDefault();
    showPage("reports");
});

notificationsNav?.addEventListener("click", function(e) {
    e.preventDefault();
    showPage("notifications");
});



// ===== PROJECTS DATA =====

let projects = JSON.parse(localStorage.getItem("workSphereProjects")) || [];

// ===== SAVE PROJECTS =====

function refreshDashboardOverview() {
    if (typeof updateDashboardStats === "function") updateDashboardStats();
    if (typeof updateDashboardProjectLists === "function") updateDashboardProjectLists();
    if (typeof updateDashboardCharts === "function") updateDashboardCharts();
    if (typeof updateBudgetStats === "function") updateBudgetStats();
    if (typeof renderTeamMembers === "function") renderTeamMembers();
}

function saveProjects() {
    localStorage.setItem("workSphereProjects", JSON.stringify(projects));
    checkProjectDeadlines();
    refreshDashboardOverview();
}

// ===== RENDER PROJECTS TABLE =====

function renderProjects() {
    renderProjectsBase();
    if (window.__wsReady && (projectSearch.value || projectStatusFilter.value !== "All")) filterProjects();
}

function renderProjectsBase() {

    const tableBody = document.getElementById("projectsTableBody");

    if (!tableBody) return;

    tableBody.innerHTML = "";

    if (projects.length === 0) {
        tableBody.innerHTML = `
            <tr>
                <td colspan="6">No projects added yet.</td>
            </tr>
        `;
        updateProjectStats();
        return;
    }

    projects.forEach(function(project) {

        const row = document.createElement("tr");

const values = [
    project.name,
    project.client,
    project.deadline,
    "$" + Number(project.budget).toLocaleString(),
    project.status
];

values.forEach(function(value) {
    const cell = document.createElement("td");
 if (value === "In Progress") {
    cell.innerHTML = `<span class="status-badge in-progress">In Progress</span>`;
}
else if (value === "Completed") {
    cell.innerHTML = `<span class="status-badge completed">Completed</span>`;
}
else if (value === "Pending") {
    cell.innerHTML = `<span class="status-badge pending">Pending</span>`;
}
else {
    cell.textContent = value;
}
    row.appendChild(cell);
});

// ACTION BUTTONS

const actionCell = document.createElement("td");

actionCell.innerHTML = `
    <button class="edit-project-btn" data-id="${project.id}">
        <i class="fa-solid fa-pen-to-square"></i>
    </button>

    <button class="delete-project-btn" data-id="${project.id}">
        <i class="fa-solid fa-trash"></i>
    </button>
`;

row.appendChild(actionCell);


        tableBody.appendChild(row);

    });

    updateProjectStats();
}

// ===== UPDATE PROJECT STATISTICS =====

function updateProjectStats() {

    document.getElementById("totalProjectsCount").textContent = projects.length;

    document.getElementById("activeProjectsCount").textContent =
        projects.filter(p => p.status === "In Progress").length;

    document.getElementById("completedProjectsCount").textContent =
        projects.filter(p => p.status === "Completed").length;

    document.getElementById("pendingProjectsCount").textContent =
        projects.filter(p => p.status === "Pending").length;
}

// ===== ADD NEW PROJECT FORM =====

const openProjectFormBtn = document.getElementById("openProjectFormBtn");

if (openProjectFormBtn) {

    openProjectFormBtn?.addEventListener("click", function() {

        Swal.fire({

            title: "Add New Project",

            html: `
                <input id="newProjectName" class="swal2-input" placeholder="Project Name">

                <input id="newProjectClient" class="swal2-input" placeholder="Client Name">

                <input id="newProjectDeadline" type="date" class="swal2-input">

                <input id="newProjectBudget" type="number" class="swal2-input" placeholder="Project Budget">

                <select id="newProjectStatus" class="swal2-input">
                    <option value="Pending">Pending</option>
                    <option value="In Progress">In Progress</option>
                    <option value="Completed">Completed</option>
                </select>
            `,

            confirmButtonText: "Add Project",
            showCancelButton: true,
            confirmButtonColor: "#F08AA6",

            preConfirm: () => {

                const name = document.getElementById("newProjectName").value.trim();
                const client = document.getElementById("newProjectClient").value.trim();
                const deadline = document.getElementById("newProjectDeadline").value;
                const budget = Number(document.getElementById("newProjectBudget").value);
                const status = document.getElementById("newProjectStatus").value;

                if (!name || !client || !deadline || !budget) {
                    Swal.showValidationMessage("Please fill in all fields.");
                    return false;
                }

                if (Number(budget) <= 0) {
                    Swal.showValidationMessage("Budget must be greater than zero.");
                    return false;
                }

                return { name, client, deadline, budget, status };
            }

        }).then(function(result) {

            if (result.isConfirmed) {

                const newProject = {
    id: Date.now(),
    ...result.value,
    createdAt: new Date().toISOString()
};

                projects.unshift(newProject);
        

// Create Project Notification
let notifications = JSON.parse(
    localStorage.getItem("workSphereNotifications")
) || [];

notifications.unshift({
    id: Date.now(),
    title: "New Project Added",
    message: `${newProject.name} project has been added successfully.`,
    type: "project",
    createdAt: new Date().toISOString(),
    read: false
});

localStorage.setItem(
    "workSphereNotifications",
    
    JSON.stringify(notifications)
);
renderNotifications();
                saveProjects();
                renderProjects();

                Swal.fire(
                    "Success!",
                    "Project added successfully.",
                    "success"
                );

            }

        });

    });

}

// ===== LOAD PROJECTS ON PAGE LOAD =====

renderProjects();


 // ===== EDIT PROJECT =====

document?.addEventListener("click", function(e) {

    const editBtn = e.target.closest(".edit-project-btn");

    if (!editBtn) return;

    const projectId = Number(editBtn.dataset.id);

    const project = projects.find(p => p.id === projectId);

    if (!project) return;

    Swal.fire({

        title: "Edit Project",

        html: `
            <input id="editProjectName" class="swal2-input"
                value="${escapeExpenseHTML(project.name)}" placeholder="Project Name">

            <input id="editProjectClient" class="swal2-input"
                value="${escapeExpenseHTML(project.client)}" placeholder="Client Name">

            <input id="editProjectDeadline" type="date"
                class="swal2-input" value="${project.deadline}">

            <input id="editProjectBudget" type="number"
                class="swal2-input" value="${project.budget}">

            <select id="editProjectStatus" class="swal2-input">
                <option value="Pending">Pending</option>
                <option value="In Progress">In Progress</option>
                <option value="Completed">Completed</option>
            </select>
        `,

        didOpen: () => {
            document.getElementById("editProjectStatus").value = project.status;
        },

        showCancelButton: true,
        confirmButtonText: "Save Changes",
        confirmButtonColor: "#F08AA6",

        preConfirm: () => {

            const name = document.getElementById("editProjectName").value.trim();
            const client = document.getElementById("editProjectClient").value.trim();
            const deadline = document.getElementById("editProjectDeadline").value;
            const budget = Number(document.getElementById("editProjectBudget").value);
            const status = document.getElementById("editProjectStatus").value;

            if (!name || !client || !deadline || !budget) {
                Swal.showValidationMessage("Please fill in all fields.");
                return false;
            }

            if (Number(budget) <= 0) {
                Swal.showValidationMessage("Budget must be greater than zero.");
                return false;
            }

            return { name, client, deadline, budget, status };
        }

    }).then(function(result) {

        if (result.isConfirmed) {

            Object.assign(project, result.value);

            saveProjects();
            renderProjects();

            Swal.fire("Updated!", "Project updated successfully.", "success");
        }

    });

});


 // ===== DELETE PROJECT =====

document?.addEventListener("click", function(e) {

    const deleteBtn = e.target.closest(".delete-project-btn");

    if (!deleteBtn) return;

    const projectId = Number(deleteBtn.dataset.id);

    Swal.fire({

        title: "Delete Project?",
        text: "Are you sure you want to delete this project?",
        icon: "warning",

        showCancelButton: true,
        confirmButtonText: "Yes, Delete",
        cancelButtonText: "Cancel",

        confirmButtonColor: "#E47768",
        cancelButtonColor: "#26334D"

    }).then(function(result) {

        if (result.isConfirmed) {

            projects = projects.filter(function(project) {
                return project.id !== projectId;
            });

            saveProjects();
            renderProjects();

            Swal.fire(
                "Deleted!",
                "Project has been deleted.",
                "success"
            );

        }

    });

});


 // ===== PROJECT SEARCH & STATUS FILTER =====

const projectSearch = document.getElementById("projectSearch");
const projectStatusFilter = document.getElementById("projectStatusFilter");

function filterProjects() {

    const searchValue = projectSearch.value.toLowerCase();
    const selectedStatus = projectStatusFilter.value;

    const filteredProjects = projects.filter(function(project) {

        const matchesSearch =
            project.name.toLowerCase().includes(searchValue) ||
            project.client.toLowerCase().includes(searchValue);

        const matchesStatus =
            selectedStatus === "All" ||
            project.status === selectedStatus;

        return matchesSearch && matchesStatus;

    });

    const tableBody = document.getElementById("projectsTableBody");

    tableBody.innerHTML = "";

    if (filteredProjects.length === 0) {

        tableBody.innerHTML = `
            <tr>
                <td colspan="6">No matching projects found.</td>
            </tr>
        `;

        return;
    }

    filteredProjects.forEach(function(project) {

        const row = document.createElement("tr");

        row.innerHTML = `
            <td>${escapeExpenseHTML(project.name)}</td>
            <td>${escapeExpenseHTML(project.client)}</td>
            <td>${escapeExpenseHTML(project.deadline)}</td>
            <td>$${Number(project.budget).toLocaleString()}</td>
            <td>
    <span class="status-badge ${
        project.status === "In Progress" ? "in-progress" :
        project.status === "Completed" ? "completed" :
        "pending"
    }">
        ${escapeExpenseHTML(String(project.status || "Pending"))}
    </span>
</td>
            <td>
                <button class="edit-project-btn" data-id="${project.id}">
                    <i class="fa-solid fa-pen-to-square"></i>
                </button>

                <button class="delete-project-btn" data-id="${project.id}">
                    <i class="fa-solid fa-trash"></i>
                </button>
            </td>
        `;

        tableBody.appendChild(row);

    });

}

if (projectSearch) {
    projectSearch?.addEventListener("input", filterProjects);
}

if (projectStatusFilter) {
    projectStatusFilter?.addEventListener("change", filterProjects);
}



// ===== CLIENTS DATA =====

let clients = JSON.parse(localStorage.getItem("workSphereClients")) || [];

// ===== SAVE CLIENTS =====

function saveClients() {
    localStorage.setItem("workSphereClients", JSON.stringify(clients));
    refreshDashboardOverview();
}

// ===== RENDER CLIENTS =====

function renderClients() {
    renderClientsBase();
    if (window.__wsReady && document.getElementById("clientSearch")?.value) document.getElementById("clientSearch").dispatchEvent(new Event("input"));
}

function renderClientsBase() {

    const clientsTableBody = document.getElementById("clientsTableBody");

    if (!clientsTableBody) return;

    clientsTableBody.innerHTML = "";

    if (clients.length === 0) {

        
clientsTableBody.innerHTML = `
    <tr>
        <td colspan="6" class="empty-clients-message">
            <i class="fa-solid fa-users"></i>
            <span>No clients added yet.</span>
        </td>
    </tr>
`;

        updateClientStats();
        return;
    }

    clients.forEach(function(client) {

        const row = document.createElement("tr");

        row.innerHTML = `
            <td>${escapeExpenseHTML(client.name)}</td>
            <td>${escapeExpenseHTML(client.email)}</td>
            <td>${escapeExpenseHTML(client.phone)}</td>
            <td>${escapeExpenseHTML(client.company)}</td>
            <td>
                <span class="status-badge ${escapeExpenseHTML(String(client.status || "").toLowerCase())}">
                    ${escapeExpenseHTML(String(client.status || "Inactive"))}
                </span>
            </td>
            <td>
                <button class="edit-client-btn" data-id="${client.id}">
                    <i class="fa-solid fa-pen-to-square"></i>
                </button>

                <button class="delete-client-btn" data-id="${client.id}">
                    <i class="fa-solid fa-trash"></i>
                </button>
            </td>
        `;

        clientsTableBody.appendChild(row);

    });

    updateClientStats();

}

// ===== UPDATE CLIENT STATISTICS =====

function updateClientStats() {

    document.getElementById("totalClientsCount").textContent = clients.length;

    document.getElementById("activeClientsCount").textContent =
        clients.filter(client => client.status === "Active").length;

    document.getElementById("inactiveClientsCount").textContent =
        clients.filter(client => client.status === "Inactive").length;

}

// ===== LOAD CLIENTS =====

renderClients();




// ===== ADD NEW CLIENT =====

const openClientFormBtn = document.getElementById("openClientFormBtn");

if (openClientFormBtn) {

    openClientFormBtn?.addEventListener("click", function() {

        Swal.fire({

            title: "Add New Client",

            html: `
                <input id="clientName" class="swal2-input" placeholder="Client Name">

                <input id="clientEmail" type="email" class="swal2-input" placeholder="Email Address">

                <input id="clientPhone" class="swal2-input" placeholder="Phone Number">

                <input id="clientCompany" class="swal2-input" placeholder="Company Name">

                <select id="clientStatus" class="swal2-select">
                    <option value="Active">Active</option>
                    <option value="Inactive">Inactive</option>
                </select>
            `,

            confirmButtonText: "Add Client",
            showCancelButton: true,

            preConfirm: function() {

                const name = document.getElementById("clientName").value.trim();
                const email = document.getElementById("clientEmail").value.trim();
                const phone = document.getElementById("clientPhone").value.trim();
                const company = document.getElementById("clientCompany").value.trim();
                const status = document.getElementById("clientStatus").value;
                if (clients.some(c => c.email.toLowerCase() === email.toLowerCase())) { Swal.showValidationMessage("A client with this email already exists."); return false; }

                if (!name || !email || !phone || !company) {

                    Swal.showValidationMessage("Please fill all fields.");
                    return false;

                }

                if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {

                    Swal.showValidationMessage("Please enter a valid email address.");
                    return false;

                }

                return {
                    name,
                    email,
                    phone,
                    company,
                    status
                };

            }

        }).then(function(result) {

            if (result.isConfirmed) {

            const newClient = {
    id: Date.now(),
    ...result.value,
    createdAt: new Date().toISOString()
};

                clients.unshift(newClient);

                saveClients();
                renderClients();

                Swal.fire(
                    "Client Added!",
                    "New client has been added successfully.",
                    "success"
                );

            }

        });

    });

}




// ===== EDIT CLIENT =====

document?.addEventListener("click", function(e) {

    const editButton = e.target.closest(".edit-client-btn");

    if (!editButton) return;

    const clientId = Number(editButton.dataset.id);

    const client = clients.find(function(item) {
        return item.id === clientId;
    });

    if (!client) return;

    Swal.fire({

        title: "Edit Client",

        html: `
            <input id="editClientName" class="swal2-input"
                placeholder="Client Name" value="${escapeExpenseHTML(client.name)}">

            <input id="editClientEmail" type="email" class="swal2-input"
                placeholder="Email Address" value="${escapeExpenseHTML(client.email)}">

            <input id="editClientPhone" class="swal2-input"
                placeholder="Phone Number" value="${escapeExpenseHTML(client.phone)}">

            <input id="editClientCompany" class="swal2-input"
                placeholder="Company Name" value="${escapeExpenseHTML(client.company)}">

            <select id="editClientStatus" class="swal2-select">
                <option value="Active" ${client.status === "Active" ? "selected" : ""}>Active</option>
                <option value="Inactive" ${client.status === "Inactive" ? "selected" : ""}>Inactive</option>
            </select>
        `,

        confirmButtonText: "Update Client",
        showCancelButton: true,

        preConfirm: function() {

            const name = document.getElementById("editClientName").value.trim();
            const email = document.getElementById("editClientEmail").value.trim();
            const phone = document.getElementById("editClientPhone").value.trim();
            const company = document.getElementById("editClientCompany").value.trim();
            const status = document.getElementById("editClientStatus").value;
            if (clients.some(c => c.id !== client.id && c.email.toLowerCase() === email.toLowerCase())) { Swal.showValidationMessage("Another client already uses this email."); return false; }

            if (!name || !email || !phone || !company) {
                Swal.showValidationMessage("Please fill all fields.");
                return false;
            }

            if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
                Swal.showValidationMessage("Please enter a valid email address.");
                return false;
            }

            return { name, email, phone, company, status };

        }

    }).then(function(result) {

        if (result.isConfirmed) {

            Object.assign(client, result.value);

            saveClients();
            renderClients();

            Swal.fire(
                "Updated!",
                "Client details updated successfully.",
                "success"
            );

        }

    });

});



// ===== DELETE CLIENT =====

document?.addEventListener("click", function(e) {

    const deleteButton = e.target.closest(".delete-client-btn");

    if (!deleteButton) return;

    const clientId = Number(deleteButton.dataset.id);

    Swal.fire({

        title: "Delete Client?",
        text: "Are you sure you want to delete this client?",
        icon: "warning",

        showCancelButton: true,
        confirmButtonText: "Yes, Delete",
        cancelButtonText: "Cancel",

        confirmButtonColor: "#F08AA6",
        cancelButtonColor: "#26334D"

    }).then(function(result) {

        if (result.isConfirmed) {

            clients = clients.filter(function(client) {
                return client.id !== clientId;
            });

            saveClients();
            renderClients();

            Swal.fire(
                "Deleted!",
                "Client has been deleted successfully.",
                "success"
            );

        }

    });

});



// ===== SEARCH CLIENTS =====

const clientSearch = document.getElementById("clientSearch");

if (clientSearch) {

    clientSearch?.addEventListener("input", function() {

        const searchValue = clientSearch.value.toLowerCase().trim();

        const rows = document.querySelectorAll("#clientsTableBody tr");

        rows.forEach(function(row) {

            const clientDetails = Array.from(row.cells)
                .slice(0, 4)
                .map(cell => cell.textContent.toLowerCase())
                .join(" ");

            row.style.display = clientDetails.includes(searchValue)
                ? ""
                : "none";

        });

    });

}




// ===== TASKS DATA =====

let tasks = JSON.parse(localStorage.getItem("workSphereTasks")) || [];

// ===== SAVE TASKS =====

function saveTasks() {
    localStorage.setItem("workSphereTasks", JSON.stringify(tasks));
    checkTaskDeadlines();
    refreshDashboardOverview();
}

// ===== RENDER TASKS =====


function renderTasks() {
    renderTasksBase();
    if (window.__wsReady && (taskSearch.value || taskStatusFilter.value !== "All" || taskPriorityFilter.value !== "All")) filterTasks();
}

function renderTasksBase() {

    const tasksTableBody = document.getElementById("tasksTableBody");

    if (!tasksTableBody) return;

    tasksTableBody.innerHTML = "";

    if (tasks.length === 0) {

        tasksTableBody.innerHTML = `
            <tr>
                <td colspan="7" class="empty-tasks-message">
                    No tasks added yet.
                </td>
            </tr>
        `;

        updateTaskStats();
        return;
    }

    tasks.forEach(function(task) {

        const row = document.createElement("tr");

        const assignedMember = teamMembers.find(member =>
            String(member.id) === String(task.assignee)
        );

        row.innerHTML = `
            <td>${escapeExpenseHTML(task.name)}</td>
            <td>${escapeExpenseHTML(task.project)}</td>
            <td>${escapeExpenseHTML(task.deadline)}</td>

            <td>
                <span class="priority-badge ${escapeExpenseHTML(String(task.priority || "").toLowerCase())}">
                    ${esc(task.priority)}
                </span>
            </td>

            <td>
                ${escapeExpenseHTML(assignedMember ? assignedMember.name : "Unassigned")}
            </td>

            <td>
                <span class="status-badge ${escapeExpenseHTML(String(task.status || "").toLowerCase().replace(" ", "-"))}">
                    ${esc(task.status)}
                </span>
            </td>

            <td>
                <button class="edit-task-btn" data-id="${task.id}">
                    <i class="fa-solid fa-pen-to-square"></i>
                </button>

                <button class="delete-task-btn" data-id="${task.id}">
                    <i class="fa-solid fa-trash"></i>
                </button>
            </td>
        `;

        tasksTableBody.appendChild(row);

    });

    updateTaskStats();

}


// ===== RENDER TEAM MEMBERS =====

function renderTeamMembers() {

    const teamTableBody = document.getElementById("teamTableBody");

    if (!teamTableBody) return;

    teamTableBody.innerHTML = "";

    const allTasks = JSON.parse(
    localStorage.getItem("workSphereTasks")
) || [];

const assignedTasks = allTasks.filter(task => task.assignee).length;

    const totalTeamMembersEl = document.getElementById("totalTeamMembers");
    if (totalTeamMembersEl) totalTeamMembersEl.textContent = teamMembers.length;

    const activeTeamMembersEl = document.getElementById("activeTeamMembers");
    if (activeTeamMembersEl) {
        activeTeamMembersEl.textContent = teamMembers.filter(member => member.status === "Active").length;
    }

    const teamAssignedTasksEl = document.getElementById("teamAssignedTasks");
    if (teamAssignedTasksEl) teamAssignedTasksEl.textContent = assignedTasks;

    if (teamMembers.length === 0) {
        teamTableBody.innerHTML = `
            <tr>
                <td colspan="6" style="text-align:center;">
                    No team members added yet.
                </td>
            </tr>
        `;
        return;
    }

    teamMembers.forEach(function(member) {

const memberTasks = allTasks.filter(
    task => String(task.assignee) === String(member.id)
).length;

        const row = document.createElement("tr");

        row.innerHTML = `
            <td>${esc(member.name)}</td>
            <td>${esc(member.email)}</td>
            <td>${esc(member.role)}</td>
            <td>${memberTasks}</td>
            <td>
                <span class="team-status ${esc(String(member.status).toLowerCase())}">
                    ${esc(member.status)}
                </span>
            </td>
            <td>
                <button class="team-action-btn edit-team-btn" data-id="${esc(member.id)}">
                    <i class="fa-solid fa-pen-to-square"></i>
                </button>

                <button class="team-action-btn delete-team-btn" data-id="${esc(member.id)}">
                    <i class="fa-solid fa-trash"></i>
                </button>
            </td>
        `;

        teamTableBody.appendChild(row);

    });

}

// ===== UPDATE TASK STATISTICS =====

function updateTaskStats() {

    document.getElementById("tasksTotalCount").textContent = tasks.length;

    document.getElementById("tasksPendingCount").textContent =
        tasks.filter(task => task.status === "Pending").length;

    document.getElementById("tasksInProgressCount").textContent =
        tasks.filter(task => task.status === "In Progress").length;

    document.getElementById("tasksCompletedCount").textContent =
        tasks.filter(task => task.status === "Completed").length;

}

// ===== LOAD TASKS =====

renderTasks();



// ===== ADD NEW TASK =====

const openTaskFormBtn = document.getElementById("openTaskFormBtn");

if (openTaskFormBtn) {

    openTaskFormBtn?.addEventListener("click", function() {

        const teamOptions = teamMembers.map(member => `
    <option value="${esc(member.id)}">
        ${escapeExpenseHTML(member.name)} (${escapeExpenseHTML(member.role)})
    </option>
`).join("");

        Swal.fire({

            title: "Create New Task",

            html: `
                <input
                    id="newTaskName"
                    class="swal2-input"
                    placeholder="Task Name"
                >

                <input
                    id="newTaskProject"
                    class="swal2-input"
                    placeholder="Project Name"
                >

                <input
                    id="newTaskDeadline"
                    type="date"
                    class="swal2-input"
                >

                <select id="newTaskPriority" class="swal2-select">
                    <option value="High">High Priority</option>
                    <option value="Medium" selected>Medium Priority</option>
                    <option value="Low">Low Priority</option>
                </select>

                <select id="newTaskStatus" class="swal2-select">
                    <option value="Pending">Pending</option>
                    <option value="In Progress">In Progress</option>
                    <option value="Completed">Completed</option>
                </select>

                <select id="newTaskAssignee" class="swal2-select">
    <option value="">Select Team Member</option>
    ${teamOptions}
</select>
            `,


            confirmButtonText: "Add Task",
            showCancelButton: true,

            preConfirm: function() {

                const name = document.getElementById("newTaskName").value.trim();
                const project = document.getElementById("newTaskProject").value.trim();
                const deadline = document.getElementById("newTaskDeadline").value;
                const priority = document.getElementById("newTaskPriority").value;
                const status = document.getElementById("newTaskStatus").value;
                const assignee = document.getElementById("newTaskAssignee").value;

                if (!name || !project || !deadline) {

                    Swal.showValidationMessage("Please fill all fields.");
                    return false;

                }

                if (Number.isNaN(Date.parse(deadline)) || !["High", "Medium", "Low"].includes(priority) ||
                    !["Pending", "In Progress", "Completed"].includes(status)) {
                    Swal.showValidationMessage("Please enter a valid deadline, priority, and status.");
                    return false;
                }

                if (assignee && !teamMembers.some(member => String(member.id) === String(assignee))) {
                    Swal.showValidationMessage("Please select a valid team member.");
                    return false;
                }

                return {
                    name,
                    project,
                    deadline,
                    priority,
                    status,
                    assignee
                };

            }

        }).then(function(result) {

            if (result.isConfirmed) {

                const newTask = {
    id: Date.now(),
    ...result.value,
    createdAt: new Date().toISOString()
};

                tasks.unshift(newTask);

                pushNotification(newTask.priority === "High"
                    ? { title: "High Priority Task", message: `${newTask.name} is a high priority task. Make sure to complete it on time.`, type: "priority", taskId: newTask.id }
                    : { title: "New Task Added", message: `${newTask.name} task has been added successfully.`, type: "task" });
                addActivity("New Task Created", `${newTask.name} task was created with ${newTask.priority} priority.`, "fa-list-check");

                saveTasks();
                renderTasks();

                Swal.fire(
                    "Task Added!",
                    "Your new task has been added successfully.",
                    "success"
                );

            }

        });

    });

}



// ===== EDIT TASK =====

document?.addEventListener("click", function(e) {

    const editButton = e.target.closest(".edit-task-btn");

    if (!editButton) return;

    const taskId = Number(editButton.dataset.id);

    const task = tasks.find(function(item) {
        return item.id === taskId;
    });

    if (!task) return;

    Swal.fire({

        title: "Edit Task",

        html: `
            <input
                id="editTaskName"
                class="swal2-input"
                placeholder="Task Name"
                value="${escapeExpenseHTML(task.name)}"
            >

            <input
                id="editTaskProject"
                class="swal2-input"
                placeholder="Project Name"
                value="${escapeExpenseHTML(task.project)}"
            >

            <input
                id="editTaskDeadline"
                type="date"
                class="swal2-input"
                value="${task.deadline}"
            >

            <select id="editTaskPriority" class="swal2-select">
                <option value="High" ${task.priority === "High" ? "selected" : ""}>High Priority</option>
                <option value="Medium" ${task.priority === "Medium" ? "selected" : ""}>Medium Priority</option>
                <option value="Low" ${task.priority === "Low" ? "selected" : ""}>Low Priority</option>
            </select>

            <select id="editTaskStatus" class="swal2-select">
                <option value="Pending" ${task.status === "Pending" ? "selected" : ""}>Pending</option>
                <option value="In Progress" ${task.status === "In Progress" ? "selected" : ""}>In Progress</option>
                <option value="Completed" ${task.status === "Completed" ? "selected" : ""}>Completed</option>
            </select>

            <select id="editTaskAssignee" class="swal2-select">
                <option value="">Unassigned</option>
                ${teamMembers.map(m => `<option value="${m.id}" ${String(m.id) === String(task.assignee) ? "selected" : ""}>${esc(m.name)}</option>`).join("")}
            </select>
        `,

        confirmButtonText: "Update Task",
        showCancelButton: true,

        preConfirm: function() {

            const name = document.getElementById("editTaskName").value.trim();
            const project = document.getElementById("editTaskProject").value.trim();
            const deadline = document.getElementById("editTaskDeadline").value;
            const priority = document.getElementById("editTaskPriority").value;
            const status = document.getElementById("editTaskStatus").value;
            const assignee = document.getElementById("editTaskAssignee").value;

            if (!name || !project || !deadline) {

                Swal.showValidationMessage("Please fill all fields.");
                return false;

            }

            if (Number.isNaN(Date.parse(deadline)) || !["High", "Medium", "Low"].includes(priority) ||
                !["Pending", "In Progress", "Completed"].includes(status)) {
                Swal.showValidationMessage("Please enter a valid deadline, priority, and status.");
                return false;
            }

            return {
                name,
                project,
                deadline,
                priority,
                status,
                assignee
            };

        }

    }).then(function(result) {

        if (result.isConfirmed) {

            Object.assign(task, result.value);

            saveTasks();
            renderTasks();

            Swal.fire(
                "Updated!",
                "Task details updated successfully.",
                "success"
            );

        }

    });

});



// ===== DELETE TASK =====

document?.addEventListener("click", function(e) {

    const deleteButton = e.target.closest(".delete-task-btn");

    if (!deleteButton) return;

    const taskId = Number(deleteButton.dataset.id);

    Swal.fire({

        title: "Delete Task?",
        text: "Are you sure you want to delete this task?",
        icon: "warning",

        showCancelButton: true,
        confirmButtonText: "Yes, Delete",
        cancelButtonText: "Cancel",

        confirmButtonColor: "#F08AA6",
        cancelButtonColor: "#26334D"

    }).then(function(result) {

        if (result.isConfirmed) {

            tasks = tasks.filter(function(task) {
                return task.id !== taskId;
            });

            // Remove time data linked to the deleted task.
            timeEntries = timeEntries.filter(
                entry => String(entry.taskId) !== String(taskId)
            );
            localStorage.setItem(
                "workSphereTimeEntries",
                JSON.stringify(timeEntries)
            );

            if (activeTimer && String(activeTimer.taskId) === String(taskId)) {
                activeTimer = null;
                localStorage.removeItem("workSphereActiveTimer");
            }

            saveTasks();
            renderTasks();
            renderTimeTracking();
            renderKanbanBoard();

            Swal.fire(
                "Deleted!",
                "Task has been deleted successfully.",
                "success"
            );

        }

    });

});



 // ===== SEARCH TASKS =====

const taskSearch = document.getElementById("taskSearch");


// ===== FILTER TASKS =====

const taskStatusFilter = document.getElementById("taskStatusFilter");
const taskPriorityFilter = document.getElementById("taskPriorityFilter");


function filterTasks() {

    const searchValue = taskSearch.value.toLowerCase().trim();
    const selectedStatus = taskStatusFilter.value;
    const selectedPriority = taskPriorityFilter.value;

    const filteredTasks = tasks.filter(function(task) {

        const matchesSearch =
            task.name.toLowerCase().includes(searchValue) ||
            task.project.toLowerCase().includes(searchValue);

        const matchesStatus =
            selectedStatus === "All" || task.status === selectedStatus;

        const matchesPriority =
            selectedPriority === "All" || task.priority === selectedPriority;

        return matchesSearch && matchesStatus && matchesPriority;

    });

    const tasksTableBody = document.getElementById("tasksTableBody");

    tasksTableBody.innerHTML = "";

    if (filteredTasks.length === 0) {

        tasksTableBody.innerHTML = `
            <tr>
                <td colspan="7" class="empty-tasks-message">
                    No matching tasks found.
                </td>
            </tr>
        `;

        return;
    }

    filteredTasks.forEach(function(task) {

        const row = document.createElement("tr");

        const assignedMember = teamMembers.find(member =>
            String(member.id) === String(task.assignee)
        );

        row.innerHTML = `
            <td>${escapeExpenseHTML(task.name)}</td>
            <td>${escapeExpenseHTML(task.project)}</td>
            <td>${escapeExpenseHTML(task.deadline)}</td>

            <td>
                <span class="priority-badge ${escapeExpenseHTML(String(task.priority || "").toLowerCase())}">
                    ${esc(task.priority)}
                </span>
            </td>

            <td>
                ${escapeExpenseHTML(assignedMember ? assignedMember.name : "Unassigned")}
            </td>

            <td>
                <span class="status-badge ${escapeExpenseHTML(String(task.status || "").toLowerCase().replace(" ", "-"))}">
                    ${esc(task.status)}
                </span>
            </td>

            <td>
                <button class="edit-task-btn" data-id="${task.id}">
                    <i class="fa-solid fa-pen-to-square"></i>
                </button>

                <button class="delete-task-btn" data-id="${task.id}">
                    <i class="fa-solid fa-trash"></i>
                </button>
            </td>
        `;

        tasksTableBody.appendChild(row);

    });

}

// ===== FILTER EVENTS =====

taskStatusFilter?.addEventListener("change", filterTasks);

taskPriorityFilter?.addEventListener("change", filterTasks);

// Search ko bhi combined filter ke sath connect karo

taskSearch?.addEventListener("input", filterTasks);



// ===== DASHBOARD LIVE STATISTICS =====

function updateDashboardStats() {
    const activeProjectsEl = document.getElementById("activeProjects");
    const totalClientsEl = document.getElementById("totalClients");
    const pendingTasksEl = document.getElementById("pendingTasks");
    const totalEarningsEl = document.getElementById("totalEarnings");

    if (activeProjectsEl) {
        activeProjectsEl.textContent = projects.filter(
            project => project.status === "In Progress"
        ).length;
    }

    if (totalClientsEl) {
        totalClientsEl.textContent = clients.length;
    }

    if (pendingTasksEl) {
        pendingTasksEl.textContent = tasks.filter(
            task => task.status === "Pending"
        ).length;
    }

    if (totalEarningsEl) {
        const earnings = payments.reduce(
            (total, payment) => payment.status === "Completed"
                ? total + (Number(payment.amount) || 0)
                : total,
            0
        );
        totalEarningsEl.textContent = "$" + earnings.toLocaleString(
            "en-US",
            { minimumFractionDigits: 0, maximumFractionDigits: 2 }
        );
    }
}

updateDashboardStats();


// ===== DASHBOARD RECENT PROJECTS & DEADLINES =====

function updateDashboardProjectLists() {
    const recentProjectsList = document.querySelector(".recent-projects .project-list");
    const deadlineSection = document.querySelector(".upcoming-deadlines");
    const deadlineHeader = deadlineSection
        ? deadlineSection.querySelector(".section-header")
        : null;

    if (recentProjectsList) {
        recentProjectsList.innerHTML = "";

        const recentProjects = projects.slice(0, 3);

        if (recentProjects.length === 0) {
            const empty = document.createElement("p");
            empty.textContent = "No projects added yet.";
            recentProjectsList.appendChild(empty);
        } else {
            recentProjects.forEach(project => {
                const item = document.createElement("div");
                item.className = "project-item";

                const details = document.createElement("div");
                details.className = "project-details";

                const name = document.createElement("h3");
                name.textContent = project.name || "Untitled Project";

                const client = document.createElement("p");
                client.textContent = "Client: " + (project.client || "Not assigned");

                const status = document.createElement("span");
                status.className = "project-status " +
                    (project.status === "Completed" ? "completed" :
                    project.status === "Pending" ? "pending" : "progress");
                status.textContent = project.status || "In Progress";

                details.append(name, client);
                item.append(details, status);
                recentProjectsList.appendChild(item);
            });
        }
    }

    if (deadlineSection) {
        let deadlineList = deadlineSection.querySelector(".dashboard-deadline-list");

        if (!deadlineList) {
            deadlineList = document.createElement("div");
            deadlineList.className = "dashboard-deadline-list";
            deadlineSection.appendChild(deadlineList);
        }

        deadlineList.innerHTML = "";

        const today = new Date();
        today.setHours(0, 0, 0, 0);

        const upcomingProjects = projects
            .filter(project => project.deadline)
            .map(project => {
                const date = new Date(project.deadline + "T00:00:00");
                return { ...project, deadlineDate: date };
            })
            .filter(project => !Number.isNaN(project.deadlineDate.getTime()) &&
                project.deadlineDate >= today)
            .sort((a, b) => a.deadlineDate - b.deadlineDate)
            .slice(0, 3);

        if (upcomingProjects.length === 0) {
            const empty = document.createElement("p");
            empty.textContent = "No upcoming deadlines.";
            deadlineList.appendChild(empty);
        } else {
            upcomingProjects.forEach(project => {
                const daysLeft = Math.ceil(
                    (project.deadlineDate - today) / 86400000
                );

                const item = document.createElement("div");
                item.className = "deadline-item";

                const info = document.createElement("div");
                info.className = "deadline-info";

                const name = document.createElement("h3");
                name.textContent = project.name || "Untitled Project";

                const client = document.createElement("p");
                client.textContent = "Client: " + (project.client || "Not assigned");

                const dateBox = document.createElement("div");
                dateBox.className = "deadline-date";

                const date = document.createElement("span");
                date.textContent = project.deadlineDate.toLocaleDateString(
                    "en-US",
                    { day: "numeric", month: "short" }
                );

                const remaining = document.createElement("small");
                remaining.textContent = daysLeft === 0
                    ? "Due today"
                    : daysLeft + (daysLeft === 1 ? " Day Left" : " Days Left");

                info.append(name, client);
                dateBox.append(date, remaining);
                item.append(info, dateBox);
                deadlineList.appendChild(item);
            });
        }
    }
}

updateDashboardProjectLists();

const dashboardViewAll = document.querySelector(".recent-projects .section-header a");
if (dashboardViewAll) {
    dashboardViewAll?.addEventListener("click", function(event) {
        event.preventDefault();
        showPage("projects");
    });
}

const dashboardViewCalendar = document.querySelector(".upcoming-deadlines .section-header a");
if (dashboardViewCalendar) {
    dashboardViewCalendar?.addEventListener("click", function(event) {
        event.preventDefault();
        showPage("calendar");
    });
}


// ===== REPORTS STATISTICS =====


// ===== REPORTS DATE FILTER =====

let reportFilteredProjects = projects;
let reportFilteredClients = clients;
let reportFilteredTasks = tasks;

function updateReportsStats() {
    const dateFilter = document.getElementById("reportDateFilter");
    const selectedPeriod = dateFilter ? dateFilter.value : "all";
    const days = Number(selectedPeriod);
    const validPeriod = selectedPeriod === "all" ||
        (Number.isFinite(days) && days > 0);

    const now = new Date();

    if (selectedPeriod === "all" || !validPeriod) {
        reportFilteredProjects = [...projects];
        reportFilteredClients = [...clients];
        reportFilteredTasks = [...tasks];
    } else {
        const startDate = new Date(now);
        startDate.setDate(startDate.getDate() - days);

        function filterByDate(items) {
            return items.filter(item => {
                if (!item.createdAt) return false;
                const createdDate = new Date(item.createdAt);
                return !Number.isNaN(createdDate.getTime()) &&
                    createdDate >= startDate &&
                    createdDate <= now;
            });
        }

        reportFilteredProjects = filterByDate(projects);
        reportFilteredClients = filterByDate(clients);
        reportFilteredTasks = filterByDate(tasks);
    }

    const reportStats = {
        reportTotalProjects: reportFilteredProjects.length,
        reportCompletedProjects: reportFilteredProjects.filter(project =>
            (project.status || "").toLowerCase() === "completed"
        ).length,
        reportTotalClients: reportFilteredClients.length,
        reportTotalTasks: reportFilteredTasks.length
    };

    Object.entries(reportStats).forEach(([elementId, value]) => {
        const element = document.getElementById(elementId);
        if (element) element.textContent = value;
    });
}

// Initial Statistics
updateReportsStats();

// Date Filter Event
const reportDateFilter = document.getElementById("reportDateFilter");

if (reportDateFilter) {
    reportDateFilter?.addEventListener("change", function() {
        updateReportsStats();
        createProjectReportChart();
        createTaskReportChart();
        createEarningsReportChart();
    });
}


// ===== PROJECT STATUS CHART =====

let reportProjectChartInstance;

function createProjectReportChart() {

    const canvas = document.getElementById("reportProjectChart");

    if (!canvas || typeof Chart === "undefined") return;

    const statusCounts = {};

   reportFilteredProjects.forEach(project => {
        const status = project.status || "Unknown";
        statusCounts[status] = (statusCounts[status] || 0) + 1;
    });

    if (reportProjectChartInstance) {
        reportProjectChartInstance.destroy();
    }

    reportProjectChartInstance = new Chart(canvas, {
        type: "doughnut",

        data: {
            labels: Object.keys(statusCounts),
            datasets: [{
                data: Object.values(statusCounts),
                backgroundColor: [
                    "#F08AA6",
                    "#62D6C2",
                    "#FFC164",
                    "#7FA8F8"
                ],
                borderWidth: 0
            }]
        },

        options: {
            responsive: true,
            maintainAspectRatio: false,
            plugins: {
                legend: {
                    position: "bottom",
                    labels: {
                        color: "#FFFFFF",
                        padding: 20
                    }
                }
            }
        }
    });
}

createProjectReportChart();



// ===== TASK STATUS CHART =====

let reportTaskChartInstance;

function createTaskReportChart() {

    const canvas = document.getElementById("reportTaskChart");

    if (!canvas || typeof Chart === "undefined") return;

    const statusCounts = {};

    reportFilteredTasks.forEach(task => {
        const status = task.status || "Unknown";
        statusCounts[status] = (statusCounts[status] || 0) + 1;
    });

    if (reportTaskChartInstance) {
        reportTaskChartInstance.destroy();
    }

    reportTaskChartInstance = new Chart(canvas, {
        type: "bar",

        data: {
            labels: Object.keys(statusCounts),
            datasets: [{
                label: "Total Tasks",
                data: Object.values(statusCounts),
                backgroundColor: [
                    "#F08AA6",
                    "#62D6C2",
                    "#FFC164",
                    "#7FA8F8"
                ],
                borderRadius: 8,
                barThickness: 45
            }]
        },

        options: {
            responsive: true,
            maintainAspectRatio: false,

            plugins: {
                legend: {
                    display: false
                }
            },

            scales: {
                x: {
                    ticks: {
                        color: "#FFFFFF"
                    },
                    grid: {
                        display: false
                    }
                },

                y: {
                    beginAtZero: true,
                    ticks: {
                        color: "#AAB4C5",
                        precision: 0
                    },
                    grid: {
                        color: "rgba(255,255,255,0.08)"
                    }
                }
            }
        }
    });
}

createTaskReportChart();



// ===== EARNINGS REPORT CHART =====

let reportEarningsChartInstance;

function createEarningsReportChart() {

    const canvas = document.getElementById("reportEarningsChart");

    if (!canvas || typeof Chart === "undefined") return;

    const period = document.getElementById("reportDateFilter")?.value || "all";
    const now = new Date();
    const start = new Date();
    if (period !== "all") start.setDate(start.getDate() - Number(period));

    const totals = {};
    payments.forEach(payment => {
        if (payment.status !== "Completed") return;
        const date = new Date(payment.paymentDate || payment.date || "");
        if (Number.isNaN(date.getTime()) || date > now || (period !== "all" && date < start)) return;
        const key = date.getFullYear() + "-" + String(date.getMonth() + 1).padStart(2, "0");
        totals[key] = (totals[key] || 0) + (Number(payment.amount) || 0);
    });

    const keys = Object.keys(totals).sort();
    const labels = keys.map(key => {
        const [year, month] = key.split("-");
        return new Date(Number(year), Number(month) - 1, 1)
            .toLocaleDateString("en-US", { month: "short", year: "numeric" });
    });

    if (reportEarningsChartInstance) reportEarningsChartInstance.destroy();

    reportEarningsChartInstance = new Chart(canvas, {
        type: "bar",
        data: {
            labels,
            datasets: [{
                label: "Completed Payments ($)",
                data: keys.map(key => totals[key]),
                backgroundColor: "#F08AA6",
                borderRadius: 10,
                maxBarThickness: 70
            }]
        },
        options: {
            responsive: true,
            maintainAspectRatio: false,
            plugins: { legend: { labels: { color: "#FFFFFF" } } },
            scales: {
                x: { ticks: { color: "#FFFFFF" }, grid: { display: false } },
                y: {
                    beginAtZero: true,
                    ticks: { color: "#AAB4C5", callback: value => "$" + value },
                    grid: { color: "rgba(255,255,255,0.08)" }
                }
            }
        }
    });
}

createEarningsReportChart();



// ===== EXPORT REPORTS TO CSV =====

const exportReportsBtn = document.getElementById("exportReportsBtn");

if (exportReportsBtn) {
    exportReportsBtn?.addEventListener("click", function() {
        const reportData = [
            ["WorkSphere - Reports & Analytics"],
            [],
            ["Report", "Total"],
            ["Total Projects", reportFilteredProjects.length],
            ["Completed Projects", reportFilteredProjects.filter(project =>
                (project.status || "").toLowerCase() === "completed"
            ).length],
            ["Total Clients", reportFilteredClients.length],
            ["Total Tasks", reportFilteredTasks.length],
            [],
            ["Project Name", "Client", "Deadline", "Budget", "Status"]
        ];

        reportFilteredProjects.forEach(project => {
            reportData.push([
                project.name,
                project.client,
                project.deadline,
                project.budget,
                project.status
            ]);
        });

        const csvContent = reportData.map(row =>
            row.map(value => {
                let safeValue = String(value ?? "");
                if (/^[\s]*[=+\-@\t\r]/.test(safeValue)) {
                    safeValue = "'" + safeValue;
                }
                return "\"" + safeValue.replace(/"/g, '""') + "\"";
            }).join(",")
        ).join("\n");

        const blob = new Blob([csvContent], {
            type: "text/csv;charset=utf-8;"
        });
        const url = URL.createObjectURL(blob);
        const link = document.createElement("a");
        link.href = url;
        link.download = "WorkSphere-Reports.csv";
        document.body.appendChild(link);
        link.click();
        link.remove();
        setTimeout(() => URL.revokeObjectURL(url), 1000);

        Swal.fire({
            icon: "success",
            title: "Report Exported!",
            text: "Your filtered CSV report has been downloaded successfully.",
            confirmButtonColor: "#F08AA6"
        });
    });
}


// ===== DISPLAY NOTIFICATIONS =====



function markNotificationRead(notificationId) {

    let notifications = JSON.parse(
        localStorage.getItem("workSphereNotifications")
    ) || [];

    notifications = notifications.map(notification => {

        if (notification.id === notificationId) {
            notification.read = true;
        }

        return notification;
    });

    localStorage.setItem(
        "workSphereNotifications",
        JSON.stringify(notifications)
    );

    renderNotifications();
}




function renderNotifications() {

    const notificationList = document.getElementById("notificationList");

    let notifications = JSON.parse(
        localStorage.getItem("workSphereNotifications")
    ) || [];

    document.getElementById("totalNotifications").textContent =
        notifications.length;

    const unreadCount = notifications.filter(
        notification => !notification.read
    ).length;

    const notificationBadge = document.getElementById(
        "unreadNotificationBadge"
    );

    notificationBadge.textContent = unreadCount;

    notificationBadge.style.display =
        unreadCount > 0 ? "inline-flex" : "none";


    if (notifications.length === 0) {

        document.getElementById("unreadNotifications").textContent = 0;

        notificationList.innerHTML = `
            <div class="empty-notifications">
                <i class="fa-regular fa-bell-slash"></i>
                <h3>No Notifications Yet</h3>
                <p>Your important updates will appear here.</p>
            </div>
        `;

        return;
    }


    document.getElementById("unreadNotifications").textContent =
        unreadCount;


    const filterValue =
        document.getElementById("notificationFilter")?.value || "all";


const searchValue = (
    document.getElementById("notificationSearch")?.value || ""
).toLowerCase().trim();


const filteredNotifications = notifications.filter(notification => {

    const matchesSearch =
        String(notification.title || "").toLowerCase().includes(searchValue) ||
        String(notification.message || "").toLowerCase().includes(searchValue);

    let matchesFilter = true;

    if (filterValue === "unread") {
        matchesFilter = !notification.read;
    }
    else if (filterValue === "read") {
        matchesFilter = notification.read;
    }
    else if (filterValue === "deadline") {
        matchesFilter =
            notification.type === "deadline" ||
            notification.type === "task-deadline";
    }

    return matchesSearch && matchesFilter;
});




    if (filteredNotifications.length === 0) {

        notificationList.innerHTML = `
            <div class="empty-notifications">
                <i class="fa-regular fa-bell-slash"></i>
                <h3>No Matching Notifications</h3>
                <p>No notifications found in this filter.</p>
            </div>
        `;

        return;
    }


    notificationList.innerHTML = filteredNotifications.map(notification => `

        <div class="notification-item ${notification.read ? "" : "unread"}"
             onclick="markNotificationRead(${esc(notification.id)})">

            <div class="notification-icon">
                <i class="fa-solid ${esc(notificationIcon(notification.type))}"></i>
            </div>

            <div class="notification-details">

                <h4>${esc(notification.title)}</h4>

                <p>${esc(notification.message)}</p>

                <small>${new Date(notification.createdAt).toLocaleString()}</small>

                <button class="delete-notification-btn"
                    onclick="event.stopPropagation(); deleteNotification(${esc(notification.id)})">

                    <i class="fa-solid fa-trash"></i>
                    Delete

                </button>

            </div>

        </div>

    `).join("");

}

renderNotifications();



function deleteNotification(notificationId) {

    let notifications = JSON.parse(
        localStorage.getItem("workSphereNotifications")
    ) || [];

    notifications = notifications.filter(
        notification => notification.id !== notificationId
    );

    localStorage.setItem(
        "workSphereNotifications",
        JSON.stringify(notifications)
    );

    renderNotifications();

    Swal.fire({
        icon: "success",
        title: "Deleted!",
        text: "Notification deleted successfully.",
        confirmButtonColor: "#F08AA6"
    });
}



function clearAllNotifications() {

    Swal.fire({
        title: "Clear All Notifications?",
        text: "Are you sure you want to delete all notifications?",
        icon: "warning",
        showCancelButton: true,
        confirmButtonColor: "#D96F91",
        cancelButtonColor: "#6B7280",
        confirmButtonText: "Yes, Clear All"
    }).then((result) => {

        if (result.isConfirmed) {

            localStorage.setItem(
                "workSphereNotifications",
                JSON.stringify([])
            );

            renderNotifications();

            Swal.fire({
                icon: "success",
                title: "Cleared!",
                text: "All notifications have been deleted.",
                confirmButtonColor: "#F08AA6"
            });
        }
    });
}



function checkProjectDeadlines() {

    const projects = JSON.parse(
        localStorage.getItem("workSphereProjects")
    ) || [];

    let notifications = JSON.parse(
        localStorage.getItem("workSphereNotifications")
    ) || [];

    const today = new Date();
    today.setHours(0, 0, 0, 0);

    projects.forEach(project => {

        if (!project.deadline) return;

        const deadline = new Date(project.deadline + "T00:00:00");
        const daysLeft = Math.ceil(
            (deadline - today) / (1000 * 60 * 60 * 24)
        );

        if (daysLeft <= 3 && project.status !== "Completed") {

            const alreadyExists = notifications.some(
                notification =>
                    notification.type === "deadline" &&
                    notification.projectId === project.id &&
                    notification.deadline === project.deadline
            );

            if (!alreadyExists) {

                let message = "";

                if (daysLeft < 0) {
                    message = `${project.name} deadline passed ${Math.abs(daysLeft)} day(s) ago.`;
                } else if (daysLeft === 0) {
                    message = `${project.name} deadline is today!`;
                } else {
                    message = `${project.name} deadline is in ${daysLeft} day(s).`;
                }

                notifications.unshift({
                    id: Date.now() + notifications.length,
                    title: "Project Deadline Reminder",
                    message: message,
                    type: "deadline",
                    projectId: project.id,
                    deadline: project.deadline,
                    createdAt: new Date().toISOString(),
                    read: false
                });
            }
        }
    });

    localStorage.setItem(
        "workSphereNotifications",
        JSON.stringify(notifications)
    );

    renderNotifications();
}


// Check project deadlines when dashboard loads
checkProjectDeadlines();



function checkTaskDeadlines() {

    const tasks = JSON.parse(
        localStorage.getItem("workSphereTasks")
    ) || [];

    let notifications = JSON.parse(
        localStorage.getItem("workSphereNotifications")
    ) || [];

    const today = new Date();
    today.setHours(0, 0, 0, 0);

    tasks.forEach(task => {

        if (!task.deadline) return;

        const deadline = new Date(task.deadline + "T00:00:00");

        const daysLeft = Math.ceil(
            (deadline - today) / (1000 * 60 * 60 * 24)
        );

        if (daysLeft <= 3 && task.status !== "Completed") {

            const alreadyExists = notifications.some(
                notification =>
                    notification.type === "task-deadline" &&
                    notification.taskId === task.id &&
                    notification.deadline === task.deadline
            );

            if (!alreadyExists) {

                let message = "";

                if (daysLeft < 0) {
                    message = `${task.name} task deadline passed ${Math.abs(daysLeft)} day(s) ago.`;
                } else if (daysLeft === 0) {
                    message = `${task.name} task deadline is today!`;
                } else {
                    message = `${task.name} task deadline is in ${daysLeft} day(s).`;
                }

                notifications.unshift({
                    id: Date.now() + notifications.length,
                    title: "Task Deadline Reminder",
                    message: message,
                    type: "task-deadline",
                    taskId: task.id,
                    deadline: task.deadline,
                    createdAt: new Date().toISOString(),
                    read: false
                });
            }
        }
    });

    localStorage.setItem(
        "workSphereNotifications",
        JSON.stringify(notifications)
    );

    renderNotifications();
}


// Check task deadlines when dashboard loads
checkTaskDeadlines();


function markAllNotificationsRead() {

    let notifications = JSON.parse(
        localStorage.getItem("workSphereNotifications")
    ) || [];

    notifications = notifications.map(notification => {
        notification.read = true;
        return notification;
    });

    localStorage.setItem(
        "workSphereNotifications",
        JSON.stringify(notifications)
    );

    renderNotifications();

    Swal.fire({
        icon: "success",
        title: "All Caught Up!",
        text: "All notifications marked as read.",
        confirmButtonColor: "#F08AA6"
    });
}



function renderKanbanBoard() {


const allTasks = JSON.parse(
    localStorage.getItem("workSphereTasks")
) || [];

const searchValue = (
    document.getElementById("kanbanSearch")?.value || ""
).toLowerCase().trim();

const priorityValue =
    document.getElementById("kanbanPriorityFilter")?.value || "All";

const tasks = allTasks.filter(task => {

    const matchesSearch =
        String(task.name || "").toLowerCase().includes(searchValue);

    const matchesPriority =
        priorityValue === "All" || task.priority === priorityValue;

    return matchesSearch && matchesPriority;
});


    const todoContainer = document.getElementById("kanbanTodo");
    const progressContainer = document.getElementById("kanbanProgress");
    const completedContainer = document.getElementById("kanbanCompleted");

    todoContainer.innerHTML = "";
    progressContainer.innerHTML = "";
    completedContainer.innerHTML = "";

    const todoTasks = tasks.filter(task => task.status === "Pending");
    const progressTasks = tasks.filter(task => task.status === "In Progress");
    const completedTasks = tasks.filter(task => task.status === "Completed");

    document.getElementById("kanbanTodoCount").textContent = todoTasks.length;
    document.getElementById("kanbanProgressCount").textContent = progressTasks.length;
    document.getElementById("kanbanCompletedCount").textContent = completedTasks.length;

    function createTaskCard(task) {
        return `
        <div class="kanban-card" draggable="true" data-task-id="${task.id}">
                <h4>${escapeExpenseHTML(task.name)}</h4>
                <p>Priority: ${escapeExpenseHTML(task.priority)}</p>
                <p>Deadline: ${escapeExpenseHTML(task.deadline || "Not set")}</p>
                <select class="kanban-move" data-task-id="${task.id}" aria-label="Move task">
                    <option value="Pending" ${task.status === "Pending" ? "selected" : ""}>To Do</option>
                    <option value="In Progress" ${task.status === "In Progress" ? "selected" : ""}>In Progress</option>
                    <option value="Completed" ${task.status === "Completed" ? "selected" : ""}>Completed</option>
                </select>
            </div>
        `;
    }

    todoContainer.innerHTML = todoTasks.map(createTaskCard).join("");
    progressContainer.innerHTML = progressTasks.map(createTaskCard).join("");
    completedContainer.innerHTML = completedTasks.map(createTaskCard).join("");
    setupKanbanDragDrop();
}



let kanbanDraggedId = null;
let kanbanBound = false;

function setupKanbanDragDrop() {
    if (kanbanBound) return;
    const board = document.querySelector(".kanban-board");
    if (!board) return;
    kanbanBound = true;

    const statusMap = { kanbanTodo: "Pending", kanbanProgress: "In Progress", kanbanCompleted: "Completed" };

    function moveTask(taskId, newStatus) {
        const task = tasks.find(t => String(t.id) === String(taskId));
        if (!task || !newStatus || task.status === newStatus) return;
        task.status = newStatus;
        saveTasks();
        renderKanbanBoard();
        renderTasks();
    }

    board.addEventListener("dragstart", e => {
        const card = e.target.closest(".kanban-card");
        if (!card) return;
        kanbanDraggedId = card.dataset.taskId;
        card.classList.add("dragging");
    });
    board.addEventListener("dragend", () => {
        board.querySelectorAll(".dragging, .drag-over").forEach(el => el.classList.remove("dragging", "drag-over"));
    });
    board.addEventListener("dragover", e => {
        const col = e.target.closest(".kanban-cards");
        if (!col) return;
        e.preventDefault();
        col.classList.add("drag-over");
    });
    board.addEventListener("dragleave", e => {
        const col = e.target.closest(".kanban-cards");
        if (col && !col.contains(e.relatedTarget)) col.classList.remove("drag-over");
    });
    board.addEventListener("drop", e => {
        const col = e.target.closest(".kanban-cards");
        if (!col || !kanbanDraggedId) return;
        e.preventDefault();
        const id = kanbanDraggedId;
        kanbanDraggedId = null;
        moveTask(id, statusMap[col.id]);
    });
    // Touch / mobile fallback: drag & drop does not work on touch screens
    board.addEventListener("change", e => {
        const select = e.target.closest(".kanban-move");
        if (select) moveTask(select.dataset.taskId, select.value);
    });
}



document.getElementById("kanbanSearch")?.addEventListener("input", function() {
    renderKanbanBoard();
});

document.getElementById("kanbanPriorityFilter")?.addEventListener("change", function() {
    renderKanbanBoard();
});



document.getElementById("addTeamMemberBtn")?.addEventListener("click", function() {

    Swal.fire({
        title: "Add Team Member",
        html: `
            <input id="memberName" class="swal2-input" placeholder="Member Name">
            <input id="memberEmail" class="swal2-input" placeholder="Email Address">
            <select id="memberRole" class="swal2-input">
                <option value="Developer">Developer</option>
                <option value="Designer">Designer</option>
                <option value="Manager">Manager</option>
                <option value="Tester">Tester</option>
            </select>
            <select id="memberStatus" class="swal2-input">
                <option value="Active">Active</option>
                <option value="Inactive">Inactive</option>
            </select>
        `,
        confirmButtonText: "Add Member",
        showCancelButton: true,
        preConfirm: () => {

            const name = document.getElementById("memberName").value.trim();
            const email = document.getElementById("memberEmail").value.trim();
            const role = document.getElementById("memberRole").value;
            const status = document.getElementById("memberStatus").value;

            if (!name || !email) {
                Swal.showValidationMessage("Please enter name and email.");
                return false;
            }

            if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
                Swal.showValidationMessage("Please enter a valid email.");
                return false;
            }

            if (teamMembers.some(member => member.email.toLowerCase() === email.toLowerCase())) {
                Swal.showValidationMessage("A team member with this email already exists.");
                return false;
            }

            return { name, email, role, status };
        }
    }).then(result => {

        if (result.isConfirmed) {

            const newMember = {
                id: Date.now(),
                ...result.value
            };

            teamMembers.push(newMember);

            localStorage.setItem(
                "workSphereTeam",
                JSON.stringify(teamMembers)
            );

            renderTeamMembers();

            Swal.fire("Success!", "Team member added successfully.", "success");
        }

    });

});


// ===== TEAM MEMBER SEARCH =====

document.getElementById("teamSearch")?.addEventListener("input", function() {

    const searchValue = this.value.toLowerCase().trim();

    const filteredMembers = teamMembers.filter(member =>
        member.name.toLowerCase().includes(searchValue) ||
        member.email.toLowerCase().includes(searchValue) ||
        member.role.toLowerCase().includes(searchValue)
    );

    const teamTableBody = document.getElementById("teamTableBody");

    teamTableBody.innerHTML = "";

    if (filteredMembers.length === 0) {
        teamTableBody.innerHTML = `
            <tr>
                <td colspan="6" style="text-align:center;">
                    No matching team members found.
                </td>
            </tr>
        `;
        return;
    }

    filteredMembers.forEach(function(member) {

        const memberTasks = tasks.filter(
            task => String(task.assignee) === String(member.id)
        ).length;

        const row = document.createElement("tr");

        row.innerHTML = `
            <td>${esc(member.name)}</td>
            <td>${esc(member.email)}</td>
            <td>${esc(member.role)}</td>
            <td>${memberTasks}</td>
            <td>
                <span class="team-status ${esc(String(member.status).toLowerCase())}">
                    ${esc(member.status)}
                </span>
            </td>
            <td>
                <button class="team-action-btn edit-team-btn" data-id="${esc(member.id)}">
                    <i class="fa-solid fa-pen-to-square"></i>
                </button>
                <button class="team-action-btn delete-team-btn" data-id="${esc(member.id)}">
                    <i class="fa-solid fa-trash"></i>
                </button>
            </td>
        `;

        teamTableBody.appendChild(row);

    });

});


 // ===== EDIT TEAM MEMBER =====

document.getElementById("teamTableBody")?.addEventListener("click", function(e) {

    const editButton = e.target.closest(".edit-team-btn");

    if (!editButton) return;

    const memberId = editButton.dataset.id;

    const member = teamMembers.find(
        item => String(item.id) === String(memberId)
    );

    if (!member) return;

    Swal.fire({
        title: "Edit Team Member",
        html: `
            <input id="editMemberName" class="swal2-input"
                value="${esc(member.name)}" placeholder="Member Name">

            <input id="editMemberEmail" class="swal2-input"
                value="${esc(member.email)}" placeholder="Email Address">

            <select id="editMemberRole" class="swal2-input">
                <option value="Developer">Developer</option>
                <option value="Designer">Designer</option>
                <option value="Manager">Manager</option>
                <option value="Tester">Tester</option>
            </select>

            <select id="editMemberStatus" class="swal2-input">
                <option value="Active">Active</option>
                <option value="Inactive">Inactive</option>
            </select>
        `,
        didOpen: () => {
            document.getElementById("editMemberRole").value = member.role;
            document.getElementById("editMemberStatus").value = member.status;
        },
        showCancelButton: true,
        confirmButtonText: "Save Changes",
        preConfirm: () => {

            const name = document.getElementById("editMemberName").value.trim();
            const email = document.getElementById("editMemberEmail").value.trim();

            if (!name || !email) {
                Swal.showValidationMessage("Please fill all required fields.");
                return false;
            }

            if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
                Swal.showValidationMessage("Enter a valid email address.");
                return false;
            }

            if (teamMembers.some(item =>
                String(item.id) !== String(member.id) &&
                item.email.toLowerCase() === email.toLowerCase()
            )) {
                Swal.showValidationMessage("Another team member already uses this email.");
                return false;
            }

            return {
                name,
                email,
                role: document.getElementById("editMemberRole").value,
                status: document.getElementById("editMemberStatus").value
            };
        }
    }).then(result => {

        if (result.isConfirmed) {

            Object.assign(member, result.value);

            localStorage.setItem(
                "workSphereTeam",
                JSON.stringify(teamMembers)
            );

            renderTeamMembers();

            Swal.fire("Updated!", "Team member updated successfully.", "success");
        }

    });

});



 // ===== DELETE TEAM MEMBER =====

document.getElementById("teamTableBody")?.addEventListener("click", function(e) {

    const deleteButton = e.target.closest(".delete-team-btn");

    if (!deleteButton) return;

    const memberId = deleteButton.dataset.id;

    Swal.fire({
        title: "Are you sure?",
        text: "This team member will be deleted permanently.",
        icon: "warning",
        showCancelButton: true,
        confirmButtonText: "Yes, Delete",
        cancelButtonText: "Cancel"
    }).then(result => {

        if (result.isConfirmed) {

            teamMembers = teamMembers.filter(
                member => String(member.id) !== String(memberId)
            );

            localStorage.setItem(
                "workSphereTeam",
                JSON.stringify(teamMembers)
            );

            tasks.forEach(task => {
                if (String(task.assignee) === String(memberId)) {
                    task.assignee = "";
                }
            });

            localStorage.setItem("workSphereTeam", JSON.stringify(teamMembers));
            saveTasks();
            renderTasks();
            renderTeamMembers();

            Swal.fire("Deleted!", "Team member has been removed and their tasks are now unassigned.", "success");
        }

    });

});


// ===== RESTORE PAGE AFTER REFRESH =====

const savedPage = localStorage.getItem("workSphereCurrentPage") || "dashboard";

const validPages = ["dashboard", "projects", "clients", "tasks", "kanban", "team", "timeTracking", "calendar", "invoices", "payments", "budget", "files", "notes", "profile", "settings", "reports", "notifications"];
applyBranding();
showPage(validPages.includes(savedPage) ? savedPage : "dashboard");



function loadProfile() {
    profileName.value = userProfile.name;
    profileEmail.value = userProfile.email;
    profileRole.value = userProfile.role;
}

if (saveProfileBtn) saveProfileBtn?.addEventListener("click", function () {
    const name = profileName?.value.trim() || "";
    const email = profileEmail?.value.trim() || "";
    const role = profileRole?.value.trim() || "";

    if (!name || !email || !role) {
        Swal.fire("Required Fields", "Please fill all profile fields.", "warning");
        return;
    }

    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
        Swal.fire("Invalid Email", "Please enter a valid email address.", "warning");
        return;
    }

    const updatedProfile = { name, email, role };
    try {
        localStorage.setItem("workSphereProfile", JSON.stringify(updatedProfile));
        userProfile = updatedProfile;
        applyBranding();
        Swal.fire("Saved!", "Profile updated successfully.", "success");
    } catch (error) {
        Swal.fire("Unable to Save", "Your profile could not be saved. Please check browser storage.", "error");
    }
});

function loadSettings() {
    workspaceName.value = workspaceSettings.name;
    workspaceTagline.value = workspaceSettings.tagline;
}

if (saveSettingsBtn) saveSettingsBtn?.addEventListener("click", function() {
    const name = workspaceName?.value.trim() || "";
    const tagline = workspaceTagline?.value.trim() || "";

    if (!name || !tagline) {
        Swal.fire("Required Fields", "Please fill all settings fields.", "warning");
        return;
    }

    const updatedSettings = { name, tagline };
    try {
        localStorage.setItem("workSphereSettings", JSON.stringify(updatedSettings));
        workspaceSettings = updatedSettings;
        if (typeof updateStoreBranding === "function") updateStoreBranding();
        Swal.fire("Saved!", "Settings updated successfully.", "success");
    } catch (error) {
        Swal.fire("Unable to Save", "Your workspace settings could not be saved. Please check browser storage.", "error");
    }
});



// ===== HELPERS (added in fix pass) =====

function esc(value) {
    return escapeExpenseHTML(value);
}

function formatTimeAgo(isoDate) {
    const seconds = Math.max(0, Math.floor((Date.now() - new Date(isoDate).getTime()) / 1000));
    if (Number.isNaN(seconds) || seconds < 60) return "Just now";
    const minutes = Math.floor(seconds / 60);
    if (minutes < 60) return minutes + (minutes === 1 ? " minute ago" : " minutes ago");
    const hours = Math.floor(minutes / 60);
    if (hours < 24) return hours + (hours === 1 ? " hour ago" : " hours ago");
    const days = Math.floor(hours / 24);
    return days + (days === 1 ? " day ago" : " days ago");
}

function pushNotification(data) {
    const list = JSON.parse(localStorage.getItem("workSphereNotifications")) || [];
    list.unshift({
        id: Date.now() + Math.floor(Math.random() * 1000),
        createdAt: new Date().toISOString(),
        read: false,
        ...data
    });
    localStorage.setItem("workSphereNotifications", JSON.stringify(list));
    renderNotifications();
}

function notificationIcon(type) {
    return {
        project: "fa-folder-plus",
        task: "fa-list-check",
        priority: "fa-triangle-exclamation",
        deadline: "fa-clock",
        "task-deadline": "fa-clock"
    }[type] || "fa-bell";
}

// Profile + workspace settings now actually change the UI
function applyBranding() {
    const name = (workspaceSettings.name || "WorkSphere").trim();
    const logo = document.querySelector(".logo h2");
    if (logo) {
        if (name === "WorkSphere") logo.innerHTML = "Work<span>Sphere</span>";
        else logo.textContent = name;
    }

    const tagline = document.getElementById("logoTagline");
    if (tagline) tagline.textContent = localStorage.getItem("workSphereSettings") ? (workspaceSettings.tagline || "") : "";

    document.title = name + " | Freelance Management";

    if (userProfile && userProfile.name) {
        const nameEl = document.querySelector(".user-info h4");
        const roleEl = document.querySelector(".user-info span");
        const avatar = document.querySelector(".user-avatar");
        if (nameEl) nameEl.textContent = userProfile.name;
        if (roleEl && userProfile.role) roleEl.textContent = userProfile.role;
        if (avatar) {
            avatar.textContent = userProfile.name.split(/\s+/).filter(Boolean)
                .slice(0, 2).map(word => word[0].toUpperCase()).join("");
        }
    }
}

function updateStoreBranding() {
    applyBranding();
}

// Mobile sidebar drawer
function closeMobileMenu() {
    document.querySelector(".sidebar")?.classList.remove("open");
    document.getElementById("sidebarBackdrop")?.classList.remove("show");
}

document.getElementById("menuToggle")?.addEventListener("click", function() {
    const sidebar = document.querySelector(".sidebar");
    const open = sidebar.classList.toggle("open");
    document.getElementById("sidebarBackdrop")?.classList.toggle("show", open);
});

document.getElementById("sidebarBackdrop")?.addEventListener("click", closeMobileMenu);

window.__wsReady = true;




// ===== COUNT-UP ANIMATION FOR STAT NUMBERS =====

function animateStatCounters() {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

    document.querySelectorAll('[style*="display: block"] .stat-card h2').forEach(el => {
        const match = el.textContent.trim().match(/^([^\d-]*)(\d[\d,]*\.?\d*)(.*)$/);
        if (!match) return;

        const [, prefix, numberText, suffix] = match;
        const target = parseFloat(numberText.replace(/,/g, ""));
        if (!Number.isFinite(target) || target === 0) return;

        const decimals = (numberText.split(".")[1] || "").length;
        const useCommas = numberText.includes(",");
        const finalText = el.textContent;
        const duration = 800;
        const startTime = performance.now();

        cancelAnimationFrame(el.__countFrame);

        function frame(now) {
            const progress = Math.min((now - startTime) / duration, 1);
            const eased = 1 - Math.pow(1 - progress, 3);
            const value = target * eased;
            const text = useCommas
                ? value.toLocaleString("en-US", { minimumFractionDigits: decimals, maximumFractionDigits: decimals })
                : value.toFixed(decimals);

            el.textContent = progress < 1 ? prefix + text + suffix : finalText;
            if (progress < 1) el.__countFrame = requestAnimationFrame(frame);
        }

        el.__countFrame = requestAnimationFrame(frame);
    });
}


// ===== PAGE ENTRANCE (bottom -> top, runs every time a page is opened) =====

let revealObserver = null;
let revealTargets = [];

// Uses the Web Animations API + CSS classes instead of GSAP inline styles:
// the existing CSS "transition: all" rules on cards fought GSAP and made the motion vanish.
function animatePage(section, skipCards) {
    if (!section || !window.__wsReady || !section.animate) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

    // clean up the previous page
    if (revealObserver) revealObserver.disconnect();
    revealTargets.forEach(el => {
        el.classList.remove("ws-hidden", "ws-running");
        if (el.getAnimations) el.getAnimations().forEach(animation => animation.cancel());
    });

    // blocks that hold stat cards are skipped: their cards animate individually
    const blocks = Array.from(section.children).filter(el => !el.querySelector(":scope > .stat-card"));
    const cards = skipCards ? [] : Array.from(section.querySelectorAll(".stat-card"));
    const items = Array.from(section.querySelectorAll(
        "tbody:not(#timeTrackingTableBody) tr, .note-card, .kanban-card, .notification-item, .activity-item, .project-item, .deadline-item, .quick-action-btn, .chart-card, .report-card, .kanban-column, .form-group, .projects-toolbar, .table-search, .report-filter, .calendar-controls"
    ));
    revealTargets = [...new Set([...blocks, ...cards, ...items])];

    // charts redraw from zero the moment their card scrolls into view
    function playCharts(el) {
        if (typeof Chart === "undefined" || !el.matches(".chart-card, .report-card")) return;
        setTimeout(() => {
            el.querySelectorAll("canvas").forEach(canvas => {
                const chart = Chart.getChart(canvas);
                if (chart) { chart.reset(); chart.update(); }
            });
        }, 250);
    }

    function reveal(list) {
        list.forEach((el, i) => {
            playCharts(el);

            const animation = el.animate([
                { opacity: 0, transform: "translateY(48px) scale(0.97)" },
                { opacity: 1, transform: "none" }
            ], {
                duration: 900,
                delay: Math.min(i, 7) * 70,   // capped so long tables never wait seconds
                easing: "cubic-bezier(0.22, 1, 0.36, 1)",
                fill: "both"
            });

            el.classList.add("ws-running");
            el.classList.remove("ws-hidden");

            const finish = () => {
                animation.cancel();
                el.classList.remove("ws-running");
            };
            animation.finished.then(finish).catch(() => {});
        });
    }

    // start hidden
    revealTargets.forEach(el => el.classList.add("ws-hidden"));

    if (!("IntersectionObserver" in window)) {
        reveal(revealTargets);
        return;
    }

    // reveal each one only when it scrolls into view
    revealObserver = new IntersectionObserver(entries => {
        const visible = entries.filter(entry => entry.isIntersecting).map(entry => entry.target);
        visible.forEach(el => revealObserver.unobserve(el));
        reveal(visible);
    }, { threshold: 0, rootMargin: "0px 0px -5% 0px" });

    revealTargets.forEach(el => revealObserver.observe(el));
}

// ===== SPOTLIGHT HOVER (soft light follows the cursor) =====

document.addEventListener("pointermove", function(e) {
    const card = e.target.closest?.(".stat-card, .note-card, .report-card");
    if (!card) return;
    const rect = card.getBoundingClientRect();
    card.style.setProperty("--mx", (e.clientX - rect.left) + "px");
    card.style.setProperty("--my", (e.clientY - rect.top) + "px");
});

// ===== BUTTON RIPPLE =====

document.addEventListener("pointerdown", function(e) {
    const btn = e.target.closest?.(".primary-btn, .quick-action-btn, .export-report-btn");
    if (!btn || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

    const rect = btn.getBoundingClientRect();
    const size = Math.max(rect.width, rect.height) * 2;
    const ripple = document.createElement("span");
    ripple.className = "ripple";
    ripple.style.width = ripple.style.height = size + "px";
    ripple.style.left = (e.clientX - rect.left - size / 2) + "px";
    ripple.style.top = (e.clientY - rect.top - size / 2) + "px";
    btn.appendChild(ripple);
    setTimeout(() => ripple.remove(), 650);
});


// ===== COMMAND PALETTE (Ctrl+K or "/") : jump to any page, add things, search your data =====

(function() {
    const pages = [
        ["Dashboard", "dashboard", "fa-house"], ["Projects", "projects", "fa-folder"],
        ["Clients", "clients", "fa-users"], ["Tasks", "tasks", "fa-list-check"],
        ["Team Management", "team", "fa-users"], ["Time Tracking", "timeTracking", "fa-stopwatch"],
        ["Calendar", "calendar", "fa-calendar-days"], ["Invoices", "invoices", "fa-file-invoice-dollar"],
        ["Payments", "payments", "fa-credit-card"], ["Budget", "budget", "fa-wallet"],
        ["Files", "files", "fa-folder-open"], ["Notes", "notes", "fa-note-sticky"],
        ["Kanban Board", "kanban", "fa-table-columns"], ["Notifications", "notifications", "fa-bell"],
        ["Reports", "reports", "fa-chart-column"], ["Settings", "settings", "fa-gear"],
        ["My Profile", "profile", "fa-user"]
    ];
    const actions = [
        ["New Project", "addProjectBtn", "fa-folder-plus"], ["New Client", "addClientBtn", "fa-user-plus"],
        ["New Task", "addTaskBtn", "fa-list-check"], ["Create Invoice", "createInvoiceBtn", "fa-file-invoice"]
    ];

    const overlay = document.createElement("div");
    overlay.className = "cmd-overlay";
    overlay.innerHTML = `
        <div class="cmd-panel" role="dialog" aria-label="Search">
            <div class="cmd-input-row">
                <i class="fa-solid fa-magnifying-glass"></i>
                <input type="text" id="cmdInput" placeholder="Search pages, projects, clients, tasks..." autocomplete="off">
                <kbd>Esc</kbd>
            </div>
            <div class="cmd-list" id="cmdList"></div>
        </div>`;
    document.body.appendChild(overlay);

    const input = overlay.querySelector("#cmdInput");
    const list = overlay.querySelector("#cmdList");
    let results = [];
    let active = 0;

    function buildResults(query) {
        const q = query.toLowerCase().trim();
        const match = text => !q || String(text).toLowerCase().includes(q);
        const out = [];

        pages.filter(p => match(p[0])).forEach(p =>
            out.push({ group: "Go to", label: p[0], icon: p[2], run: () => showPage(p[1]) }));

        actions.filter(a => match(a[0])).forEach(a =>
            out.push({ group: "Create", label: a[0], icon: a[2], run: () => document.getElementById(a[1])?.click() }));

        if (q) {
            const open = (page, inputId, text) => () => {
                showPage(page);
                const field = document.getElementById(inputId);
                if (field) { field.value = text; field.dispatchEvent(new Event(inputId === "projectSearch" ? "input" : "input")); }
            };
            projects.filter(p => match(p.name) || match(p.client)).slice(0, 4).forEach(p =>
                out.push({ group: "Projects", label: p.name, sub: p.client, icon: "fa-folder", run: open("projects", "projectSearch", p.name) }));
            clients.filter(c => match(c.name) || match(c.company) || match(c.email)).slice(0, 4).forEach(c =>
                out.push({ group: "Clients", label: c.name, sub: c.company, icon: "fa-user", run: open("clients", "clientSearch", c.name) }));
            tasks.filter(t => match(t.name) || match(t.project)).slice(0, 4).forEach(t =>
                out.push({ group: "Tasks", label: t.name, sub: t.project, icon: "fa-list-check", run: open("tasks", "taskSearch", t.name) }));
        }
        return out;
    }

    function render() {
        results = buildResults(input.value);
        active = Math.min(active, Math.max(results.length - 1, 0));

        if (!results.length) {
            list.innerHTML = '<p class="cmd-empty">Nothing found. Try a project, client or task name.</p>';
            return;
        }

        let lastGroup = "";
        list.innerHTML = results.map((item, index) => {
            const heading = item.group !== lastGroup ? `<p class="cmd-group">${esc(item.group)}</p>` : "";
            lastGroup = item.group;
            return `${heading}
                <button class="cmd-item ${index === active ? "active" : ""}" data-index="${index}">
                    <i class="fa-solid ${esc(item.icon)}"></i>
                    <span>${esc(item.label)}</span>
                    ${item.sub ? `<small>${esc(item.sub)}</small>` : ""}
                </button>`;
        }).join("");

        list.querySelector(".cmd-item.active")?.scrollIntoView({ block: "nearest" });
    }

    function openPalette() {
        overlay.classList.add("open");
        input.value = "";
        active = 0;
        render();
        setTimeout(() => input.focus(), 30);
    }

    function closePalette() {
        overlay.classList.remove("open");
    }

    function choose(index) {
        const item = results[index];
        if (!item) return;
        closePalette();
        setTimeout(item.run, 120);
    }

    document.addEventListener("keydown", function(e) {
        const typing = /INPUT|TEXTAREA|SELECT/.test(document.activeElement?.tagName || "");
        if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === "k") {
            e.preventDefault();
            overlay.classList.contains("open") ? closePalette() : openPalette();
        } else if (e.key === "/" && !typing && !document.querySelector(".swal2-container")) {
            e.preventDefault();
            openPalette();
        } else if (overlay.classList.contains("open")) {
            if (e.key === "Escape") closePalette();
            if (e.key === "ArrowDown") { e.preventDefault(); active = (active + 1) % Math.max(results.length, 1); render(); }
            if (e.key === "ArrowUp") { e.preventDefault(); active = (active - 1 + results.length) % Math.max(results.length, 1); render(); }
            if (e.key === "Enter") { e.preventDefault(); choose(active); }
        }
    });

    input.addEventListener("input", function() { active = 0; render(); });
    list.addEventListener("click", e => {
        const item = e.target.closest(".cmd-item");
        if (item) choose(Number(item.dataset.index));
    });
    list.addEventListener("mousemove", e => {
        const item = e.target.closest(".cmd-item");
        if (item && Number(item.dataset.index) !== active) {
            active = Number(item.dataset.index);
            list.querySelectorAll(".cmd-item").forEach((el, i) => el.classList.toggle("active", i === active));
        }
    });
    overlay.addEventListener("mousedown", e => { if (e.target === overlay) closePalette(); });

    // search button in the top bar
    const trigger = document.createElement("button");
    trigger.className = "cmd-trigger";
    trigger.innerHTML = '<i class="fa-solid fa-magnifying-glass"></i><span>Search</span><kbd>Ctrl K</kbd>';
    trigger.addEventListener("click", openPalette);
    document.querySelector(".topbar-actions")?.prepend(trigger);
})();


// ===== BACKUP & RESTORE (Settings page) : your data only lives in this browser =====

(function() {
    const form = document.querySelector("#settingsSection .profile-form");
    if (!form) return;

    const box = document.createElement("div");
    box.className = "backup-box";
    box.innerHTML = `
        <h3>Backup &amp; Restore</h3>
        <p>Your data is stored only in this browser. Download a backup so you never lose it, or move it to another device.</p>
        <div class="backup-actions">
            <button type="button" class="primary-btn" id="exportBackupBtn"><i class="fa-solid fa-download"></i> Download backup</button>
            <button type="button" class="primary-btn backup-secondary" id="importBackupBtn"><i class="fa-solid fa-upload"></i> Restore from backup</button>
            <input type="file" id="importBackupInput" accept="application/json,.json" hidden>
        </div>`;
    form.appendChild(box);

    document.getElementById("exportBackupBtn").addEventListener("click", function() {
        const data = {};
        for (let i = 0; i < localStorage.length; i++) {
            const key = localStorage.key(i);
            if (key.startsWith("workSphere")) data[key] = localStorage.getItem(key);
        }

        const blob = new Blob([JSON.stringify({ app: "WorkSphere", exportedAt: new Date().toISOString(), data }, null, 2)], { type: "application/json" });
        const url = URL.createObjectURL(blob);
        const link = document.createElement("a");
        link.href = url;
        link.download = "WorkSphere-backup-" + new Date().toISOString().slice(0, 10) + ".json";
        document.body.appendChild(link);
        link.click();
        link.remove();
        setTimeout(() => URL.revokeObjectURL(url), 1000);

        Swal.fire("Backup downloaded", "Keep the file somewhere safe.", "success");
    });

    const fileInput = document.getElementById("importBackupInput");
    document.getElementById("importBackupBtn").addEventListener("click", () => fileInput.click());

    fileInput.addEventListener("change", function() {
        const file = fileInput.files[0];
        fileInput.value = "";
        if (!file) return;

        const reader = new FileReader();
        reader.onload = async function() {
            let backup;
            try {
                backup = JSON.parse(reader.result);
                if (backup.app !== "WorkSphere" || typeof backup.data !== "object") throw new Error("bad");
            } catch (error) {
                Swal.fire("Invalid file", "This is not a WorkSphere backup file.", "error");
                return;
            }

            const confirm = await Swal.fire({
                title: "Restore this backup?",
                text: "Your current data will be replaced by the data in the file.",
                icon: "warning",
                showCancelButton: true,
                confirmButtonText: "Yes, restore"
            });
            if (!confirm.isConfirmed) return;

            try {
                Object.keys(localStorage).filter(k => k.startsWith("workSphere") && k !== "workSphereCurrentPage")
                    .forEach(k => localStorage.removeItem(k));
                Object.entries(backup.data).forEach(([key, value]) => {
                    if (key.startsWith("workSphere") && typeof value === "string") localStorage.setItem(key, value);
                });
                location.reload();
            } catch (error) {
                Swal.fire("Restore failed", "Browser storage is full or blocked.", "error");
            }
        };
        reader.readAsText(file);
    });
})();


// ===== ANIMATE ITEMS ADDED LATER (after search, filter, add, delete, month change...) =====

(function() {
    if (!window.MutationObserver) return;

    const ITEM = "tr, .note-card, .kanban-card, .notification-item, .activity-item, .project-item, .deadline-item, .team-card, .calendar-date";
    let queue = [];
    let timer = null;

    function flush() {
        timer = null;
        const batch = queue.filter(el => el.isConnected && !el.classList.contains("ws-hidden") && el.animate);
        queue = [];

        batch.slice(0, 40).forEach((el, i) => {
            el.classList.add("ws-running");
            const animation = el.animate(
                [{ opacity: 0, transform: "translateY(18px)" }, { opacity: 1, transform: "none" }],
                { duration: 500, delay: Math.min(i, 8) * 40, easing: "cubic-bezier(0.22, 1, 0.36, 1)", fill: "both" }
            );
            animation.finished.then(() => { animation.cancel(); el.classList.remove("ws-running"); }).catch(() => {});
        });
    }

    new MutationObserver(mutations => {
        if (!window.__wsReady || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

        mutations.forEach(m => m.addedNodes.forEach(node => {
            if (node.nodeType !== 1 || node.closest("#timeTrackingTableBody")) return;
            if (node.matches(ITEM)) queue.push(node);
            else node.querySelectorAll?.(ITEM).forEach(el => queue.push(el));
        }));

        if (queue.length && !timer) timer = setTimeout(flush, 30);
    }).observe(document.querySelector("main") || document.body, { childList: true, subtree: true });
})();


// ===== RUN ON EVERY LOAD / REFRESH (must stay at the very end of the file) =====

// on every refresh: animate whichever page is open (dashboard stat cards use the intro animation)
const visibleSection = document.querySelector('main > section[style*="display: block"]');
animatePage(visibleSection, !!visibleSection && visibleSection.id === "dashboardSection");


// ===== BACK TO TOP BUTTON =====

(function() {
    const button = document.createElement("button");
    button.className = "to-top";
    button.setAttribute("aria-label", "Back to top");
    button.innerHTML = '<i class="fa-solid fa-arrow-up"></i>';
    document.body.appendChild(button);

    window.addEventListener("scroll", function() {
        button.classList.toggle("show", window.scrollY > 400);
    }, { passive: true });

    button.addEventListener("click", function() {
        window.scrollTo({ top: 0, behavior: "smooth" });
    });
})();
