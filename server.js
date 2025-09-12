const express = require("express");
const bodyParser = require("body-parser");
const path = require("path");

const app = express();
const PORT = process.env.PORT || 4000;

const Stripe = require("stripe");
const stripe = Stripe(process.env.STRIPE_SECRET_KEY);

const QRCode = require("qrcode");
const nodemailer = require("nodemailer");

const transporter = nodemailer.createTransport({
  service: "gmail", // or "hotmail", "outlook", or custom SMTP
  auth: {
    user: process.env.EMAIL_USER, // your email
    pass: process.env.EMAIL_PASS, // app password
  },
});

// Stripe webhook endpoint
app.post(
  "/webhook",
  express.raw({ type: "application/json" }),
  async (req, res) => {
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
      const { name, email, invitedBy, tickets } = session.metadata;
      const ticketCode = session.id; // Stripe session id is unique

      // 1) Generate a QR
      const qrDataUrl = await QRCode.toDataURL(ticketCode);
      const base64Data = qrDataUrl.split(",")[1];

      console.log("🧾 QR generated (data URL length):", qrDataUrl.length);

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
            status: "PAID",
          }),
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

      // Sending email
      try {
        await transporter.sendMail({
          from: `"2930 Unwin Road BBQs" <${process.env.EMAIL_USER}>`,
          to: email,
          subject: "Your BBQ Ticket 🎟️",
          text: `Thanks ${name}! Your ticket code is ${ticketCode}. Please show the QR or give this code at entry.`,
          html: `
    <h2>Thanks ${name}!</h2>
    <p>Your ticket is confirmed. We are excited to see you at 6pm today!</p>
    <p>Show this QR code at the entrance:</p>
    <img src="cid:ticketqr" alt="QR Code"/>
    <p>Ticket Code: <b>${ticketCode}</b></p>
  `,
          attachments: [
            {
              filename: "ticket.png",
              content: base64Data,
              encoding: "base64",
              cid: "ticketqr",
            },
          ],
        });
        console.log(`📧 Ticket email sent to ${email}`);
      } catch (err) {
        console.error("❌ Error sending email:", err);
      }
    }

    res.json({ received: true });
  }
);

app.use(bodyParser.json());
app.use(express.static("public"));

app.get("/", (req, res) => {
  res.sendFile(path.join(__dirname, "public", "bbq.html"));
});

app.listen(PORT, () => console.log(`Server running on port ${PORT}`));

// STRIPE PAYMENT INTEGRATION

app.post("/create-checkout-session", async (req, res) => {
  try {
    const { name, email, invitedBy, tickets } = req.body || {};
    const qty = Number(tickets);
    if (!name || !email || !qty || qty < 1 || qty > 10) {
      return res.status(400).json({ error: "Invalid name/email/tickets" });
    }

    const session = await stripe.checkout.sessions.create({
      mode: "payment",
      payment_method_types: ["card"],
      customer_email: email,
      line_items: [
        {
          price_data: {
            currency: "cad",
            unit_amount: 1200, // $12.00 CAD
            product_data: { name: "BBQ Ticket" },
          },
          quantity: qty,
        },
      ],
      success_url: "https://bbqsignup.onrender.com/success.html",
      cancel_url: "https://bbqsignup.onrender.com/cancel.html",
      metadata: { name, email, invitedBy, tickets: String(qty) }, // we'll use this later in the webhook
    });

    res.json({ url: session.url });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "Failed to create checkout session" });
  }
});

// Verify ticket API: proxies to Apps Script (keeps your Sheet URL/secret hidden)
app.get("/verify-ticket/:code", async (req, res) => {
  const code = req.params.code;
  try {
    // Include the shared secret so only your server can mark tickets USED
    const url = `${process.env.SHEET_WEBAPP_URL}?action=verify&secret=${encodeURIComponent(process.env.SHEET_SHARED_SECRET)}&code=${encodeURIComponent(code)}`;

    const r = await fetch(url);
    const text = await r.text();
    let data;
    try { data = JSON.parse(text); } catch { data = { valid: false, reason: 'Sheet response not JSON' }; }

    res.json(data); // { valid: true/false, name?, email?, reason? }
  } catch (err) {
    console.error("❌ Error verifying ticket:", err);
    res.json({ valid: false, reason: "Server error" });
  }
});
// End of file
