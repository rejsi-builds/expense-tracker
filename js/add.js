/* 
   add.js: "Add My Expenses" page
   Week 05: forms, events, validation  |  Week 06: async calls
*/

document.addEventListener("DOMContentLoaded", function () {
    const form = document.getElementById("expense-form");
    const table = document.getElementById("added-table");
    const body = document.getElementById("added-body");
    const empty = document.getElementById("added-empty");

    // Default the date to today and block future dates in the picker.
    const today = new Date().toISOString().slice(0, 10);
    form.elements.date.value = today;
    form.elements.date.max = today;

    form.addEventListener("submit", async function (event) {
        event.preventDefault();

        const data = {
            title: form.elements.title.value,
            amount: form.elements.amount.value,
            category: form.elements.category.value,
            date: form.elements.date.value
        };

        const errors = Expense.validate(data);
        showErrors(form, errors);
        if (Object.keys(errors).length > 0) {
            showToast("Please fix the errors", "error");
            return;
        }

        const button = form.querySelector("button[type=submit]");
        button.disabled = true;
        try {
            const expense = new Expense(data.title, data.amount, data.category, data.date);
            await ExpenseStore.add(expense);

            // show it in the "Added just now" list (newest first)
            const row = document.createElement("tr");
            row.innerHTML = `
                <td>${expense.formattedDate}</td>
                <td>${escapeHtml(expense.title)}</td>
                <td><span class="badge badge-${expense.category}">${expense.category}</span></td>
                <td class="num">${expense.formattedAmount}</td>`;
            body.prepend(row);
            table.hidden = false;
            empty.hidden = true;

            form.reset();
            form.elements.date.value = today;
            showToast("Expense added", "success");
        } catch (err) {
            console.error(err);
            showToast("Could not save", "error");
        } finally {
            button.disabled = false;
        }
    });
});
