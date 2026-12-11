/*
   index.js: welcome page
   Shows a few quick numbers so students see that data saved
   on one page is available on every other page (localStorage).
*/

document.addEventListener("DOMContentLoaded", async function () {
    const expenses = await ExpenseStore.getAll();

    const count = expenses.length;
    const total = expenses.reduce((sum, e) => sum + e.amount, 0);

    // find the most recent expense by comparing dates
    const latest = expenses.reduce((best, e) => (!best || e.date > best.date ? e : best), null);

    document.getElementById("stat-count").textContent = count;
    document.getElementById("stat-total").textContent = Expense.formatMoney(total);
    document.getElementById("stat-latest").textContent =
        latest ? `${latest.title} (${latest.formattedDate})` : "none yet";
});
