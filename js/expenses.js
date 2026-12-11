/*
   expenses.js: list, stats, filter, search, edit, delete
   Week 06: DOM + events  |  Week 7: async/await
*/

const BIG_EXPENSE = 5000; // rows at or above this amount get the "big-expense" class

let allExpenses = [];

document.addEventListener("DOMContentLoaded", function () {
    const body = document.getElementById("expense-body");
    const search = document.getElementById("search");
    const filter = document.getElementById("filter");
    const modal = document.getElementById("edit-modal");
    const editForm = document.getElementById("edit-form");

    // load + render
    async function load() {
        body.innerHTML = `<tr><td colspan="5" class="empty">Loading...</td></tr>`;
        allExpenses = await ExpenseStore.getAll();
        render();
    }

    function render() {
        renderStats();
        renderCategories();
        renderTable();
    }

    function renderStats() {
        const count = allExpenses.length;
        const total = allExpenses.reduce((s, e) => s + e.amount, 0);
        const biggest = allExpenses.reduce((b, e) => (!b || e.amount > b.amount ? e : b), null);

        document.getElementById("stat-total").textContent = Expense.formatMoney(total);
        document.getElementById("stat-count").textContent = count;
        document.getElementById("stat-average").textContent =
            Expense.formatMoney(count ? total / count : 0);
        document.getElementById("stat-biggest").textContent =
            biggest ? `${biggest.title} (${biggest.formattedAmount})` : "none";
    }

    function renderCategories() {
        const list = document.getElementById("category-list");
        const totals = {};
        allExpenses.forEach(e => (totals[e.category] = (totals[e.category] || 0) + e.amount));

        const rows = CATEGORIES.filter(c => totals[c]).map(
            c => `<li><span><span class="badge badge-${c}">${c}</span></span><span>${Expense.formatMoney(totals[c])}</span></li>`
        );
        list.innerHTML = rows.length ? rows.join("") : `<li><span>No data yet</span><span>0 Lek</span></li>`;
    }

    function visibleExpenses() {
        const text = search.value.trim().toLowerCase();
        const category = filter.value;
        return allExpenses
            .filter(e => !category || e.category === category)
            .filter(e => !text || e.title.toLowerCase().includes(text))
            .sort((a, b) => b.date.localeCompare(a.date));
    }

    function renderTable() {
        const list = visibleExpenses();
        document.getElementById("list-count").textContent =
            allExpenses.length ? `(${list.length} of ${allExpenses.length})` : "";

        if (allExpenses.length === 0) {
            body.innerHTML = `<tr><td colspan="5" class="empty">No expenses yet.
                <a href="add.html">Add one</a> or
                <button type="button" class="link-btn" id="load-sample">load sample data</button>.</td></tr>`;
            return;
        }
        if (list.length === 0) {
            body.innerHTML = `<tr><td colspan="5" class="empty">No results.</td></tr>`;
            return;
        }

        body.innerHTML = list.map(e => `
            <tr class="${e.amount >= BIG_EXPENSE ? "big-expense" : ""}">
                <td>${e.formattedDate}</td>
                <td>${escapeHtml(e.title)}</td>
                <td><span class="badge badge-${e.category}">${e.category}</span></td>
                <td class="num">${e.formattedAmount}</td>
                <td class="actions">
                    <button type="button" class="btn btn-small" data-action="edit" data-id="${e.id}">Edit</button>
                    <button type="button" class="btn btn-danger btn-small" data-action="delete" data-id="${e.id}">Delete</button>
                </td>
            </tr>`).join("");
    }

    // events (delegation on the table body)
    body.addEventListener("click", async function (event) {
        if (event.target.id === "load-sample") {
            await ExpenseStore.loadSample();
            showToast("Sample data loaded", "success");
            return load();
        }

        const btn = event.target.closest("button[data-action]");
        if (!btn) return;
        const id = btn.dataset.id;

        if (btn.dataset.action === "delete") {
            if (!confirm("Delete this expense?")) return;
            await ExpenseStore.remove(id);
            showToast("Expense deleted", "success");
            load();
        } else {
            openEdit(id);
        }
    });

    search.addEventListener("input", renderTable);
    filter.addEventListener("change", renderTable);

    document.getElementById("delete-all").addEventListener("click", async function () {
        if (allExpenses.length === 0) return showToast("Nothing to delete");
        if (!confirm("Delete all expenses?")) return;
        await ExpenseStore.clear();
        showToast("All expenses deleted", "success");
        load();
    });

    // edit modal
    function openEdit(id) {
        const e = allExpenses.find(x => x.id === id);
        if (!e) return;
        showErrors(editForm, {});
        editForm.elements.id.value = e.id;
        editForm.elements.title.value = e.title;
        editForm.elements.amount.value = e.amount;
        editForm.elements.category.value = e.category;
        editForm.elements.date.value = e.date;
        editForm.elements.date.max = new Date().toISOString().slice(0, 10);
        modal.classList.add("open");
        editForm.elements.title.focus();
    }

    function closeEdit() {
        modal.classList.remove("open");
    }

    document.getElementById("edit-cancel").addEventListener("click", closeEdit);
    modal.addEventListener("click", ev => { if (ev.target === modal) closeEdit(); });
    document.addEventListener("keydown", ev => { if (ev.key === "Escape") closeEdit(); });

    editForm.addEventListener("submit", async function (event) {
        event.preventDefault();
        const data = {
            title: editForm.elements.title.value,
            amount: editForm.elements.amount.value,
            category: editForm.elements.category.value,
            date: editForm.elements.date.value
        };
        const errors = Expense.validate(data);
        showErrors(editForm, errors);
        if (Object.keys(errors).length > 0) return;

        const updated = new Expense(data.title, data.amount, data.category, data.date, editForm.elements.id.value);
        await ExpenseStore.update(updated);
        closeEdit();
        showToast("Changes saved", "success");
        load();
    });

    load();
});