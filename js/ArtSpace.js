const track = document.querySelector(".card-wrapper");
const cards = [...track.querySelectorAll(".card")];
const previous = document.getElementById("backBtn");
const next = document.getElementById("forwardBtn");
const pagination = document.querySelector(".dots-container");
let positions = [];
let current = -1;

function updatePosition() {
    // Snap positions include both the card width and the gap.
    const left = track.scrollLeft;
    const nearestIndex = positions.reduce((nearest, offset, index) =>
        Math.abs(offset - left) < Math.abs(positions[nearest] - left) ? index : nearest, 0);
    if (current === nearestIndex) return;
    current = nearestIndex;
    previous.disabled = current === 0;
    next.disabled = current === positions.length - 1;
    [...pagination.children].forEach((dot, index) => {
        dot.setAttribute("aria-current", String(index === current));
    });
}

function goTo(index) {
    if (positions[index] !== undefined) track.scrollTo({ left: positions[index] });
}

function measureEvents() {
    const visible = Number(getComputedStyle(track).getPropertyValue("--visible"));
    const count = Math.max(1, cards.length - visible + 1);
    const start = cards[0].offsetLeft;
    positions = cards.slice(0, count).map(card => card.offsetLeft - start);
    if (pagination.childElementCount !== count) {
        current = -1;
        pagination.replaceChildren();
        positions.forEach((_, index) => {
            const dot = document.createElement("button");
            dot.type = "button";
            dot.className = "dot";
            dot.setAttribute("aria-label", "Show events from " + cards[index].querySelector("span").textContent);
            dot.addEventListener("click", () => goTo(index));
            pagination.appendChild(dot);
        });
    }
    updatePosition();
}

previous.addEventListener("click", () => goTo(current - 1));
next.addEventListener("click", () => goTo(current + 1));
track.addEventListener("scroll", updatePosition, { passive: true });
const resize = new ResizeObserver(measureEvents);
resize.observe(track);
// At the mobile breakpoint the track can retain its width while the card count changes.
resize.observe(cards[0]);
measureEvents();

let notificationBox = document.getElementById("notificationBox");
let notificationMessage = document.querySelector(".toast-message");
let closeBtn = document.querySelector(".toast-close-btn");
let timeoutId = null;

cards.forEach(card => {
    card.addEventListener("click", () => {

        if (timeoutId) {
            clearTimeout(timeoutId);
        }

        let className = card.querySelector('span').textContent;
        notificationMessage.textContent = `You have successfully enrolled in the ${className}.`;
        notificationBox.classList.add("active");

        timeoutId = setTimeout(() => {
            notificationBox.classList.remove("active");
        }, 5000);
    });
});

closeBtn.addEventListener("click", () => {
    notificationBox.classList.remove("active");
    if (timeoutId) {
        clearTimeout(timeoutId);
    }
});
