document.getElementById("registerForm").addEventListener("submit", async (e) => {
  e.preventDefault();

  const email = document.getElementById("email").value.trim();
  const username = document.getElementById("username").value.trim();
  const password = document.getElementById("password").value.trim();
  const errorEl = document.getElementById("registerError");

  errorEl.textContent = "";

  try {
    const res = await fetch("/api/register", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ email, username, password }),
    });

    const data = await res.json();

    if (!res.ok) {
      errorEl.textContent = data.error || "Neznáma chyba pri registrácii";
      return;
    }

    alert("Registrácia úspešná, môžeš sa prihlásiť.");
    window.location.href = "login.html";
  } catch (err) {
    errorEl.textContent = "Chyba spojenia so serverom.";
    console.error(err);
  }
});