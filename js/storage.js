/*
   ExpenseStore: LocalStorage used as our "database"
   Week 05: LocalStorage, try-catch, map/filter/find
   Week 06: every method returns a Promise, exactly like an
           Ajax call would. In week 11 we swap the body of
           these methods for real HTTP requests to our API
           and the rest of the app does not change.
*/

const STORAGE_KEY = "expenses";

const ExpenseStore = {

    // private helpers

    _load() {
        try {
            const raw = localStorage.getItem(STORAGE_KEY);
            if (!raw) return [];
            const list = JSON.parse(raw);
            return list.map(Expense.fromObject);
        } catch (err) {
            // Corrupted JSON in storage: log it and start fresh instead of crashing.
            console.error("Could not read expenses from localStorage", err);
            return [];
        }
    },

    _save(expenses) {
        localStorage.setItem(STORAGE_KEY, JSON.stringify(expenses));
    },

    // loading states due to network delays
    _delay(value, ms = 150) {
        return new Promise(resolve => setTimeout(() => resolve(value), ms));
    },

    // public "API"

    // GET /expenses
    getAll() {
        return this._delay(this._load());
    },

    // GET /expenses/:id
    getById(id) {
        const expense = this._load().find(e => e.id === id);
        return this._delay(expense || null);
    },

    // POST /expenses
    add(expense) {
        const expenses = this._load();
        expenses.push(expense);
        this._save(expenses);
        return this._delay(expense);
    },

    // PUT /expenses/:id
    update(updated) {
        const expenses = this._load().map(e => (e.id === updated.id ? updated : e));
        this._save(expenses);
        return this._delay(updated);
    },

    // DELETE /expenses/:id
    remove(id) {
        const expenses = this._load().filter(e => e.id !== id);
        this._save(expenses);
        return this._delay(true);
    },

    // DELETE /expenses
    clear() {
        localStorage.removeItem(STORAGE_KEY);
        return this._delay(true);
    },

    // Fill the storage with demo data
    loadSample() {
        const today = new Date();
        const daysAgo = n => {
            const d = new Date(today);
            d.setDate(d.getDate() - n);
            return d.toISOString().slice(0, 10);
        };

        const sample = [
            new Expense("Coffee at campus", 250, "Food", daysAgo(0)),
            new Expense("Bus ticket", 40, "Transport", daysAgo(0)),
            new Expense("Web development book", 3500, "Books", daysAgo(2)),
            new Expense("Lunch with classmates", 900, "Food", daysAgo(3)),
            new Expense("Cinema", 700, "Fun", daysAgo(5)),
            new Expense("October rent", 25000, "Rent", daysAgo(7)),
            new Expense("Taxi home", 600, "Transport", daysAgo(9)),
            new Expense("Notebook and pens", 450, "Other", daysAgo(12)),
        ];

        this._save(sample);
        return this._delay(sample);
    }
};
