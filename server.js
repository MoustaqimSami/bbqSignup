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
