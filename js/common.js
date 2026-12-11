/*
   common.js: helpers shared by every page
   (toast, form errors, HTML escaping, header clock, active nav link)
   Included on every page before the page script.
*/

// Toast (Week 05: setTimeout)
let toastTimer = null;

function showToast(message, type = "") {
    const toast = document.getElementById("toast");
    clearTimeout(toastTimer);

    toast.textContent = message;
    toast.className = "toast show" + (type ? " " + type : "");

    toastTimer = setTimeout(() => toast.classList.remove("show"), 2500);
}

// Validation errors next to form fields
// errors looks like { title: "message", amount: "message" }
function showErrors(form, errors) {
    // clear old errors
    form.querySelectorAll(".field").forEach(field => field.classList.remove("invalid"));
    form.querySelectorAll(".error").forEach(el => (el.textContent = ""));

    // write the new ones next to the right field
    for (const name in errors) {
        const input = form.querySelector(`[name="${name}"]`);
        if (input) input.closest(".field").classList.add("invalid");

        const message = form.querySelector(`.error[data-for="${name}"]`);
        if (message) message.textContent = errors[name];
    }
}

// Prevent HTML injection in titles
function escapeHtml(text) {
    const div = document.createElement("div");
    div.textContent = text;
    return div.innerHTML;
}

// Header clock and active nav link
document.addEventListener("DOMContentLoaded", function () {
    // Week 05: setInterval
    const clock = document.getElementById("clock");
    function updateClock() {
        clock.textContent = new Date().toLocaleTimeString("en-GB");
    }
    updateClock();
    setInterval(updateClock, 1000);

    // Highlight the link of the current page in the navigation
    const page = location.pathname.split("/").pop() || "index.html";
    document.querySelectorAll(".nav a").forEach(link => {
        if (link.getAttribute("href") === page) link.classList.add("active");
    });
});
