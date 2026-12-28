"use strict";

const form = document.querySelector("#prediction-form");
const result = document.querySelector("#result");
const submitButton = form.querySelector('button[type="submit"]');

function showMessage(title, message, isError = false) {
    result.replaceChildren();

    const heading = document.createElement("h3");
    heading.textContent = title;
    const description = document.createElement("p");
    description.textContent = message;

    result.append(heading, description);
    result.classList.toggle("error", isError);
}

function renderPrediction(data) {
    result.replaceChildren();
    result.classList.remove("error");

    const icon = document.createElement("div");
    icon.className = "flower-icon";
    icon.setAttribute("aria-hidden", "true");
    icon.textContent = "🌺";

    const heading = document.createElement("h3");
    heading.textContent = data.flower;
    const confidence = document.createElement("p");
    confidence.textContent = `Confidence: ${data.confidence.toFixed(2)}%`;

    const probabilityList = document.createElement("div");
    probabilityList.className = "probability";
    probabilityList.setAttribute("aria-label", "Class probabilities");

    for (const [species, percentage] of Object.entries(data.probabilities)) {
        const row = document.createElement("div");
        row.className = "probability-row";

        const label = document.createElement("span");
        label.textContent = `${species}: ${percentage.toFixed(2)}%`;

        const track = document.createElement("div");
        track.className = "bar-track";
        const bar = document.createElement("div");
        bar.className = "bar-fill";
        bar.style.width = `${Math.max(0, Math.min(100, percentage))}%`;
        track.append(bar);
        row.append(label, track);
        probabilityList.append(row);
    }

    result.append(icon, heading, confidence, probabilityList);
}

form.addEventListener("submit", async (event) => {
    event.preventDefault();
    if (!form.reportValidity()) {
        return;
    }

    const formData = new FormData(form);
    const measurements = Object.fromEntries(
        [...formData.entries()].map(([key, value]) => [key, Number(value)]),
    );

    submitButton.disabled = true;
    submitButton.textContent = "Predicting...";
    showMessage("Analyzing measurements", "Please wait for the prediction.");

    try {
        const response = await fetch("/predict", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify(measurements),
        });
        const data = await response.json();

        if (!response.ok) {
            const detail = Array.isArray(data.detail)
                ? data.detail.map((item) => item.msg).join(", ")
                : data.detail;
            throw new Error(detail || "The prediction request failed.");
        }

        renderPrediction(data);
    } catch (error) {
        showMessage(
            "Could not make a prediction",
            error instanceof Error ? error.message : "Please try again.",
            true,
        );
    } finally {
        submitButton.disabled = false;
        submitButton.textContent = "Predict Flower →";
    }
});
