// Small helper to write messages into the matching <pre> element
const writeOutput = (elementId, message) => {
  const el = document.getElementById(elementId);
  if (el) {
    el.textContent = message;
  }
};

// Fetch helper so GET /db reuse stays tidy
const fetchJson = async (url, options) => {
  const response = await fetch(url, options);
  if (!response.ok) {
    const errorText = await response.text();
    throw new Error(errorText || response.statusText);
  }
  return response.json();
};

// Call the backend root endpoint
document
  .getElementById("call-backend")
  ?.addEventListener("click", async () => {
    writeOutput("backend-output", "Hämtar...");
    try {
      const response = await fetch("http://localhost:3000/");
      const data = await response.json();
      writeOutput("backend-output", JSON.stringify(data, null, 2));
    } catch (error) {
      writeOutput("backend-output", `Fel: ${error.message}`);
    }
  });

// Call the backend database endpoint
document.getElementById("call-db")?.addEventListener("click", async () => {
  writeOutput("db-output", "Hämtar...");
  try {
    const data = await fetchJson("http://localhost:3000/db");
    writeOutput("db-output", JSON.stringify(data, null, 2));
  } catch (error) {
    writeOutput("db-output", `Fel: ${error.message}`);
  }
});

// Handle form submission to add a new message to Postgres
document.getElementById("db-form")?.addEventListener("submit", async (event) => {
  event.preventDefault();
  const input = document.getElementById("message-input");
  const statusId = "db-save-output";
  if (!input) return;

  writeOutput(statusId, "Sparar...");

  try {
    const payload = { text: input.value };
    await fetchJson("http://localhost:3000/db", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload),
    });
    writeOutput(statusId, "Sparat! Ladda listan igen genom att klicka på Hämta.");
    input.value = "";
  } catch (error) {
    writeOutput(statusId, `Fel vid sparande: ${error.message}`);
  }
});
