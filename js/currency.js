/*
   currency.js: convert the total using a live exchange-rate API
   Week 06: fetch, async/await, try-catch, loading state
   Base currency is ALL (Albanian Lek).
*/

const RATES_URL = "https://open.er-api.com/v6/latest/ALL";

document.addEventListener("DOMContentLoaded", async function () {
    const form = document.getElementById("convert-form");
    const result = document.getElementById("convert-result");
    const info = document.getElementById("convert-info");

    // Pre-fill the amount with the current total of all saved expenses.
    const expenses = await ExpenseStore.getAll();
    const total = expenses.reduce((sum, e) => sum + e.amount, 0);
    form.elements.amount.value = total;

    form.addEventListener("submit", async function (event) {
        event.preventDefault();

        const raw = form.elements.amount.value;
        const amount = Number(raw);
        const errors = {};
        if (raw === "" || Number.isNaN(amount)) errors.amount = "Amount must be a number.";
        else if (amount < 0) errors.amount = "Amount cannot be negative.";
        showErrors(form, errors);
        if (Object.keys(errors).length > 0) return;

        const currency = document.getElementById("convert-currency").value;
        const button = form.querySelector("button[type=submit]");

        result.textContent = "";
        info.textContent = "Loading";
        info.classList.add("loading");
        button.disabled = true;

        try {
            const response = await fetch(RATES_URL);
            if (!response.ok) throw new Error("HTTP " + response.status);
            const data = await response.json();

            const rate = data.rates && data.rates[currency];
            if (!rate) throw new Error("No rate for " + currency);

            const converted = amount * rate;
            result.textContent = `${Expense.formatMoney(amount)} = ` +
                converted.toLocaleString("en-US", { maximumFractionDigits: 2 }) + " " + currency;
            info.textContent = `1 Lek = ${rate} ${currency}`;
        } catch (err) {
            console.error(err);
            result.textContent = "";
            info.textContent = "Could not load the rate. Try again.";
            showToast("Request failed", "error");
        } finally {
            info.classList.remove("loading");
            button.disabled = false;
        }
    });
});
