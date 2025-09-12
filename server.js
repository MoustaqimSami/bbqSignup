const Stripe = require("stripe");
const stripe = Stripe(process.env.STRIPE_SECRET_KEY);

const fetch = (...args) => import('node-fetch').then(({default: fetch}) => fetch(...args));

// Stripe webhook endpoint
app.post("/webhook", express.raw({ type: "application/json" }), async (req, res) => {
  const sig = req.headers["stripe-signature"];
  let event;

  try {
    event = stripe.webhooks.constructEvent(
      req.body,
      sig,
      process.env.STRIPE_WEBHOOK_SECRET
    );
  } catch (err) {
    console.error("⚠️ Webhook signature verification failed:", err.message);
    return res.status(400).send(`Webhook Error: ${err.message}`);
  }

  if (event.type === "checkout.session.completed") {
    const session = event.data.object;
    const { name, email, tickets } = session.metadata;
    const ticketCode = session.id; // Stripe session id is unique

    try {
      const r = await fetch(process.env.SHEET_WEBAPP_URL, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          secret: process.env.SHEET_SHARED_SECRET, // matches Apps Script EXPECTED
          name,
          email,
          invitedBy,
          tickets,
          ticketCode,
          status: "PAID"
        })
      });

      const j = await r.json();
      if (!j.ok) {
        console.error("❌ Sheet append error:", j.err);
      } else {
        console.log("✅ Saved signup to Google Sheets:", name, email);
      }
    } catch (err) {
      console.error("Error posting to sheet:", err);
    }
  }

  res.json({ received: true });
});


const express = require("express");
const bodyParser = require("body-parser");
const fs = require("fs");
const path = require("path");

const app = express();
const PORT = process.env.PORT || 4000;

app.use(bodyParser.json());
app.use(express.static("public"));

app.get("/", (req, res) => {
  res.sendFile(path.join(__dirname, "public", "bbq.html"));
});

const filePath = path.join(__dirname, "signups.csv");

if (!fs.existsSync(filePath)) {
  fs.writeFileSync(filePath, "Name,Email,InvitedBy,Tickets,Timestamp\n");
}

app.post("/signup", (req, res) => {
  const { name, email, invitedBy, tickets } = req.body;
  if (!name || !email || !invitedBy || !tickets) {
    return res.status(400).json({ error: "Missing fields" });
  }

  const row = `"${name}","${email}","${invitedBy}", ${tickets},"${new Date().toISOString()}"\n`;
  fs.appendFileSync(filePath, row);

  res.json({ success: true, message: "Saved to Excel file" });
});

app.listen(PORT, () => console.log(`Server running on port ${PORT}`));

// STRIPE PAYMENT INTEGRATION

app.post("/create-checkout-session", async (req, res) => {
  try {
    const { name, email, tickets } = req.body || {};
    const qty = Number(tickets);
    if (!name || !email || !qty || qty < 1 || qty > 10) {
      return res.status(400).json({ error: "Invalid name/email/tickets" });
    }

    const session = await stripe.checkout.sessions.create({
      mode: "payment",
      payment_method_types: ["card"],
      customer_email: email,
      line_items: [{
        price_data: {
          currency: "cad",
          unit_amount: 1000, // $10.00 CAD
          product_data: { name: "BBQ Ticket" }
        },
        quantity: qty
      }],
      success_url: "https://bbqsignup.onrender.com/success.html",
      cancel_url: "https://bbqsignup.onrender.com/cancel.html",
      metadata: { name, email, tickets: String(qty) } // we'll use this later in the webhook
    });

    res.json({ url: session.url });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "Failed to create checkout session" });
  }
});
