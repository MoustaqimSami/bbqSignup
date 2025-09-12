# 🍖 2930 Unwin Road BBQ – Ticketing & Check-In System

A **lightweight event ticketing system** for a backyard BBQ at *2930 Unwin Road*.  
Features:

- 🎟️ Ticket sales via Stripe Checkout  
- 📊 Automatic storage of signups in Google Sheets  
- 📧 Confirmation emails with unique QR codes  
- 🔍 Admin-only QR scanner to validate tickets at entry  

---

## 🚀 Quick Start for Admins

**On event day:**

1. Open **`/admin.html`** in Chrome, Firefox, or Safari on your phone.
2. Allow camera access.
3. Point the camera at the ticket QR code.
4. ✅ Valid tickets show **green** and are marked `USED`.
5. ❌ Invalid or already-used tickets show **red**.
6. Tap **“Scan another”** to restart scanning.

---

## ✨ Features

### 🎟️ Ticket Sales

- Stripe Checkout ($10 CAD per ticket)
- Collects **name, email, invitedBy, and tickets**
- Success & cancel pages styled for the event

### 📊 Google Sheets Integration

- Each successful payment appends a row with purchaser info
- Columns: `Name | Email | InvitedBy | Tickets | Timestamp | TicketCode | Status`
- Status automatically updates to `USED` after scanning

### 📧 Email Confirmation

- Automatic emails with:
  - Thank-you message
  - Ticket details
  - Embedded QR code tied to the unique `ticketCode`

### 🔍 Admin Scanner

- Built with [html5-qrcode](https://github.com/mebjas/html5-qrcode)
- Mobile-first, works in-browser
- Validates tickets by calling `/verify-ticket/:code`

---

## 🗂 Project Structure

```
bbqSignup/
├── public/              # Static frontend
│   ├── bbq.html         # Landing page
│   ├── signup.html      # Signup + ticket purchase form
│   ├── success.html     # Success page after Stripe
│   ├── cancel.html      # Cancel page if payment abandoned
│   ├── admin.html       # QR code scanner for check-in
│   ├── background_home.jpg
│   └── *.css            # Styling
├── server.js            # Express backend (Stripe, Sheets, QR, Mail)
├── package.json
└── README.md
```

---

## ⚙️ Environment Variables

Set these in `.env` (for local) or in Render settings:

| Variable                | Purpose                                 |
|-------------------------|-----------------------------------------|
| `STRIPE_SECRET_KEY`     | Stripe secret API key                   |
| `STRIPE_WEBHOOK_SECRET` | Stripe webhook signing secret           |
| `SHEET_WEBAPP_URL`      | Google Apps Script Web App URL          |
| `SHEET_SHARED_SECRET`   | Secret for saving signups               |
| `SHEET_VERIFY_SECRET`   | Secret for verifying tickets            |
| `EMAIL_USER`            | Gmail address for sending confirmations |
| `EMAIL_PASS`            | Gmail App Password (not main password)  |

---

## 🛠️ Setup & Deployment

### 1. Local Setup

```bash
git clone https://github.com/yourusername/bbqSignup.git
cd bbqSignup
npm install
npm start
```

Visit [http://localhost:4000](http://localhost:4000)

---

### 2. Google Sheets Setup

1. Create a Google Sheet.
2. Add two Apps Script functions:
   - `doPost(e)` → saves new ticket rows.
   - `doGet(e)` → verifies tickets and marks them USED.
3. Deploy as Web App (Anyone with link).
4. Copy `/exec` URL → set as `SHEET_WEBAPP_URL`.

---

### 3. Stripe Setup

1. Create a Product (BBQ Ticket, $10).
2. Grab API key + webhook signing secret.
3. Add as environment variables.
4. Test with Stripe CLI or test cards.

---

### 4. Deploy to Render

1. Connect repo → Auto-deploy.
2. Add environment variables.
3. Set build command:
   ```bash
   npm install
   npm start
   ```

---

## 🔐 Security Notes

- Google Sheets endpoints require shared secrets.
- Keep `/admin.html` link private (or add a password gate).
- Always use Gmail App Passwords for Nodemailer.

---

## 🛠️ Tech Stack

- **Frontend:** HTML, CSS, Vanilla JS
- **Backend:** Node.js + Express
- **Payments:** Stripe Checkout
- **Storage:** Google Sheets + Apps Script
- **Email:** Nodemailer + Gmail SMTP
- **QR:** qrcode, html5-qrcode

---

## ✅ Flow Overview

1. User visits landing page → clicks Buy Ticket.
2. Stripe Checkout → redirects to Success Page.
3. Webhook saves purchase → appends row to Google Sheets.
4. Email sent with QR code.
5. At event, admin scans QR with `/admin.html`.
6. First scan → ✅ Ticket valid, status updated to USED.
7. Repeat scans → ❌ Ticket already used.

---

## 👨‍💻 Author

**Mohammad Moustaqim**  
📧 moustaqimsami1@gmail.com  
🔗 [GitHub Profile](https://github.com/MoustaqimSami)