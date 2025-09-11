const stripeLink = "https://buy.stripe.com/fZuaEZgv97O9cmi0C9d3i00";

document.getElementById("signup-form").addEventListener("submit", async function (e) {
    e.preventDefault();

    const name = document.getElementById("name").value;
    const email = document.getElementById("email").value;
    const invitedBy = document.getElementById("invitedBy").value;
    const tickets = document.getElementById("tickets").value;

const res = await fetch("/signup", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ name, email, invitedBy, tickets })
    });

    const data = await res.json();
    if (data.success) {
      document.getElementById("confirmation").textContent =
        `Thanks ${name}! Redirecting you to payment...`;

      setTimeout(() => {
        window.location.href = stripeLink;
      }, 1200);
    } else {
      document.getElementById("confirmation").textContent =
        "Error saving signup. Try again.";
    }
  });
