const stripeLink = "https://buy.stripe.com/fZuaEZgv97O9cmi0C9d3i00";
const scriptURL = "https://script.google.com/macros/s/AKfycbzuNWKZtd8pyzQ9M0fAXiq8qMj4WydQnR_1sde8j28ixZ7aQnaikv9ANm5lByVauAkBdg/exec"

document.getElementById("signup-form").addEventListener("submit", async function (e) {
  e.preventDefault();

  // Grabbing values from the form
  const name = document.getElementById("name").value;
  const email = document.getElementById("email").value;
  const invitedBy = document.getElementById("invitedBy").value;
  const tickets = document.getElementById("tickets").value;

  // const formData = new FormData();
  // formData.append("name", name);
  // formData.append("email", email);
  // formData.append("invitedBy", invitedBy);
  // formData.append("tickets", tickets);

  try {
    // Calling backend to create a Stripe Checkout Session
    const res = await fetch("/create-checkout-session", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ name, email, invitedBy, tickets })
    });

    const data = await res.json();

    if (data.url) {
      // Redirect to Stripe Checkout
      window.location.href = data.url;
    } else {
      document.getElementById("confirmation").textContent =
        data.error || "Something went wrong. Try again.";
    }
  } catch (err) {
    console.error("Error:", err);
    document.getElementById("confirmation").textContent =
      "Network error. Please try again.";
  }
});
