const STORAGE_KEY = "matador-events";
const MAP_VENUES = {
    "University Recreation": { x: 37, y: 64 },
    "Memorial Circle": { x: 61, y: 55 },
    "Mackenzie-Merket Alumni Center": { x: 55, y: 43 },
    "North Plaza": { x: 80, y: 72 },
    "Student Union Building": { x: 81, y:72 },
    "Library": { x: 74, y: 72 },
    "Engineering Key": { x: 81, y: 41 }
};
const form = document.querySelector(".event-form");
const eventList = document.querySelector("#user-events");
const statusMessage = document.querySelector("#event-form-status");
const mapMarkers = document.querySelector("#map-markers");
const emptyState = document.querySelector("#events-empty");

let savedEvents = [];
let canPersistEvents = true;

function isEventRecord(value) {
    return value !== null
        && typeof value === "object"
        && typeof value.title === "string"
        && value.title.trim().length > 0
        && typeof value.date === "string"
        && !Number.isNaN(Date.parse(value.date))
        && typeof value.location === "string"
        && value.location.trim().length > 0;
}

function createEventCard(event) {
    const card = document.createElement("article");
    card.className = "event-card";

    const title = document.createElement("h3");
    title.textContent = event.title;

    const time = document.createElement("time");
    time.dateTime = event.date;
    time.textContent = new Intl.DateTimeFormat(undefined, {
        weekday: "short",
        month: "short",
        day: "numeric",
        hour: "numeric",
        minute: "2-digit"
    }).format(new Date(event.date));

    const location = document.createElement("address");
    location.textContent = event.location;

    card.append(title, time, location);
    return card;
}

function renderMapMarkers() {
    const mapEvents = [];
    document.querySelectorAll(".events-panel .event-card").forEach(card => {
        const address = card.querySelector("address");
        const title = card.querySelector("h3");
        const time = card.querySelector("time");
        const venue = address && address.textContent.trim();
        if (!venue || !time || !MAP_VENUES[venue]) {
            return;
        }

        mapEvents.push({
            title: title ? title.textContent.trim() : "Event",
            venue,
            date: Date.parse(time.dateTime)
        });
    });

    mapEvents.sort((first, second) => first.date - second.date);
    mapMarkers.replaceChildren();

    const venueCounts = new Map();
    mapEvents.forEach(event => {
        venueCounts.set(event.venue, (venueCounts.get(event.venue) || 0) + 1);
    });
    const venueIndexes = new Map();

    mapEvents.forEach((event, index) => {
        const position = MAP_VENUES[event.venue];
        const venueIndex = venueIndexes.get(event.venue) || 0;
        venueIndexes.set(event.venue, venueIndex + 1);

        const marker = document.createElement("span");
        marker.className = "map-marker";
        marker.textContent = "★";
        const number = document.createElement("span");
        number.className = "map-marker-number";
        number.textContent = String(index + 1);
        marker.append(number);
        const venueOffset = (venueIndex - (venueCounts.get(event.venue) - 1) / 2) * 1.5;
        marker.style.left = `${position.x + venueOffset}%`;
        marker.style.top = `${position.y}%`;
        marker.title = `${index + 1}. ${event.title} — ${event.venue}`;
        marker.setAttribute("role", "img");
        marker.setAttribute("aria-label", `Event ${index + 1}: ${event.title} at ${event.venue}`);
        mapMarkers.append(marker);
    });
}

function updateEmptyState() {
    emptyState.hidden = document.querySelectorAll(".events-panel .event-card").length > 0;
}

function removePassedEvents() {
    document.querySelectorAll(".events-panel .event-card").forEach(card => {
        const time = card.querySelector("time");
        if (time && Date.parse(time.dateTime) <= Date.now()) {
            card.remove();
        }
    });

    const upcomingEvents = savedEvents.filter(event => Date.parse(event.date) > Date.now());
    if (upcomingEvents.length !== savedEvents.length) {
        savedEvents = upcomingEvents;
        if (canPersistEvents) {
            try {
                localStorage.setItem(STORAGE_KEY, JSON.stringify(savedEvents));
            } catch (error) {
                canPersistEvents = false;
                statusMessage.textContent = "Past events were removed from the list but could not be removed from browser storage.";
                console.error("Could not remove expired events from storage:", error);
            }
        }
    }

    updateEmptyState();
    renderMapMarkers();
}

try {
    const storedEvents = localStorage.getItem(STORAGE_KEY);
    if (storedEvents) {
        const parsedEvents = JSON.parse(storedEvents);
        if (!Array.isArray(parsedEvents) || !parsedEvents.every(isEventRecord)) {
            throw new Error("Saved event data has an unexpected format.");
        }
        savedEvents = parsedEvents;
    }
} catch (error) {
    canPersistEvents = false;
    statusMessage.textContent = "Saved events could not be loaded. New events will only appear until you leave this page.";
    console.error("Could not load saved events:", error);
}

savedEvents.forEach(event => eventList.append(createEventCard(event)));
removePassedEvents();
window.setInterval(removePassedEvents, 60_000);

form.addEventListener("submit", event => {
    event.preventDefault();

    const formData = new FormData(form);
    const newEvent = {
        title: formData.get("event-title").trim(),
        date: formData.get("event-date"),
        location: formData.get("event-location").trim()
    };

    if (Date.parse(newEvent.date) <= Date.now()) {
        statusMessage.textContent = "Choose a future date and time for the event.";
        return;
    }

    const updatedEvents = [...savedEvents, newEvent];

    if (canPersistEvents) {
        try {
            localStorage.setItem(STORAGE_KEY, JSON.stringify(updatedEvents));
            savedEvents = updatedEvents;
            statusMessage.textContent = "Event added and saved in this browser.";
        } catch (error) {
            canPersistEvents = false;
            savedEvents = updatedEvents;
            statusMessage.textContent = "Event added, but could not be saved. It will disappear when you leave this page.";
            console.error("Could not save event:", error);
        }
    } else {
        savedEvents = updatedEvents;
        statusMessage.textContent = "Event added for this page session only; browser storage is unavailable.";
    }

    eventList.append(createEventCard(newEvent));
    updateEmptyState();
    renderMapMarkers();
    form.reset();
});
