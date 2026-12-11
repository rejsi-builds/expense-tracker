/*
   Expense class
   Week 05: objects with classes, validation, try-catch
*/

const CATEGORIES = ["Food", "Transport", "Books", "Rent", "Fun", "Other"];

class Expense {
    constructor(title, amount, category, date, id = null) {
        // If no id is given, we create one from the current time plus a random part
        this.id = id || Date.now().toString(36) + Math.random().toString(36).slice(2, 7);
        this.title = title.trim();
        this.amount = Number(amount);
        this.category = category;
        this.date = date; // stored as "YYYY-MM-DD"
    }

    // Rebuild an Expense from a plain object (what we get back from localStorage).
    static fromObject(obj) {
        return new Expense(obj.title, obj.amount, obj.category, obj.date, obj.id);
    }

    // Returns an object: { title: "message", amount: "message", ... }
    // An empty object means the data is valid.
    static validate(data) {
        const errors = {};
        const today = new Date().toISOString().slice(0, 10);

        if (!data.title || data.title.trim().length < 2) {
            errors.title = "Title must be at least 2 characters.";
        }

        const amount = Number(data.amount);
        if (data.amount === "" || Number.isNaN(amount)) {
            errors.amount = "Amount must be a number.";
        } else if (amount <= 0) {
            errors.amount = "Amount must be greater than zero.";
        }

        if (!CATEGORIES.includes(data.category)) {
            errors.category = "Please choose a category.";
        }

        if (!data.date) {
            errors.date = "Please choose a date.";
        } else if (data.date > today) {
            errors.date = "Date cannot be in the future.";
        }

        return errors;
    }

    get formattedAmount() {
        return Expense.formatMoney(this.amount);
    }

    get formattedDate() {
        const d = new Date(this.date + "T00:00:00");
        return d.toLocaleDateString("en-GB", { day: "2-digit", month: "short", year: "numeric" });
    }

    static formatMoney(value, currency = "Lek") {
        return value.toLocaleString("en-US", { maximumFractionDigits: 2 }) + " " + currency;
    }
}
