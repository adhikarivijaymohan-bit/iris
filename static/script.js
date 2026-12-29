"use strict";

const form = document.querySelector("#prediction-form");
const result = document.querySelector("#result");
const submitButton = form.querySelector('button[type="submit"]');
const clearButton = form.querySelector('button[type="reset"]');
const submitLabel = submitButton.querySelector(".button-label");

function showMessage(title, message, isError = false) {
    result.replaceChildren();
    result.classList.toggle("error", isError);

    const state = document.createElement("div");
    state.className = "message-state";

    const icon = document.createElement("div");
    icon.className = "message-icon";
    icon.setAttribute("aria-hidden", "true");
    icon.textContent = isError ? "!" : "✦";

    const heading = document.createElement("h4");
    heading.textContent = title;
    const description = document.createElement("p");
    description.textContent = message;

    state.append(icon, heading, description);
    result.append(state);
}

function showEmptyState() {
    result.replaceChildren();
    result.classList.remove("error");

    const state = document.createElement("div");
    state.className = "empty-state";

    const icon = document.createElement("div");
    icon.className = "empty-flower";
    icon.setAttribute("aria-hidden", "true");
    icon.textContent = "✿";

    const heading = document.createElement("h4");
    heading.textContent = "Your Iris is waiting";
    const description = document.createElement("p");
    description.textContent =
        "Enter the four measurements to reveal the model’s prediction.";
    const caption = document.createElement("span");
    caption.className = "empty-caption";
    caption.textContent = "3 species · 4 measurements";

    state.append(icon, heading, description, caption);
    result.append(state);
}

function renderPrediction(data) {
    result.replaceChildren();
    result.classList.remove("error");

    const prediction = document.createElement("div");
    prediction.className = "prediction-result";

    const main = document.createElement("div");
    main.className = "prediction-main";

    const icon = document.createElement("div");
    icon.className = "flower-icon";
    icon.setAttribute("aria-hidden", "true");
    icon.textContent = "✿";

    const identity = document.createElement("div");
    const heading = document.createElement("h4");
    heading.className = "prediction-name";
    heading.textContent = data.flower;
    const confidence = document.createElement("p");
    confidence.className = "prediction-confidence";
    confidence.textContent = `Model confidence: ${data.confidence.toFixed(2)}%`;
    identity.append(heading, confidence);
    main.append(icon, identity);

    const notApplicable = document.createElement("p");
    notApplicable.className = "not-applicable";
    const outOfRangePercentage = data.not_applicable_percentage;
    notApplicable.textContent =
        outOfRangePercentage === 0
            ? "All four measurements are within the dataset’s observed ranges."
            : `${outOfRangePercentage.toFixed(2)}% of measurements are outside the dataset’s observed ranges. This is a range check, not a probability.`;
    notApplicable.classList.toggle("is-within-range", outOfRangePercentage === 0);

    const probabilityList = document.createElement("div");
    probabilityList.className = "probability";
    probabilityList.setAttribute("aria-label", "Species probabilities");

    const probabilityTitle = document.createElement("h5");
    probabilityTitle.className = "probability-title";
    probabilityTitle.textContent = "Species probabilities";
    probabilityList.append(probabilityTitle);

    for (const [species, percentage] of Object.entries(data.probabilities)) {
        const row = document.createElement("div");
        row.className = "probability-row";

        const label = document.createElement("div");
        label.className = "probability-label";
        const name = document.createElement("span");
        name.textContent = species;
        const value = document.createElement("strong");
        value.textContent = `${percentage.toFixed(2)}%`;
        label.append(name, value);

        const track = document.createElement("div");
        track.className = "bar-track";
        track.setAttribute("aria-hidden", "true");
        const bar = document.createElement("div");
        bar.className = "bar-fill";
        bar.style.width = `${Math.max(0, Math.min(100, percentage))}%`;
        track.append(bar);

        row.append(label, track);
        probabilityList.append(row);
    }

    prediction.append(main, notApplicable, probabilityList);
    result.append(prediction);
}

form.addEventListener("reset", showEmptyState);

form.addEventListener("submit", async (event) => {
    event.preventDefault();
    if (!form.reportValidity()) {
        return;
    }

    const formData = new FormData(form);
    const measurements = Object.fromEntries(
        [...formData.entries()].map(([key, value]) => [key, Number(value)]),
    );
    if (Object.values(measurements).some((value) => !Number.isFinite(value) || value <= 0)) {
        showMessage(
            "Check your measurements",
            "Enter a finite number greater than zero in each field.",
            true,
        );
        return;
    }

    submitButton.disabled = true;
    clearButton.disabled = true;
    submitLabel.textContent = "Predicting…";
    showMessage("Analyzing measurements", "The model is comparing your measurements.");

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
        clearButton.disabled = false;
        submitLabel.textContent = "Predict species";
    }
});
