const express = require("express");
const mysql = require("mysql2");
const cors = require("cors");

const app = express();
app.use(cors());
app.use(express.json());

const db = mysql.createConnection({
  host: "localhost",
  user: "root",
  password: "Anar2004$",
  database: "conference_booking"
});

db.connect(err => {
  if (err) throw err;
  console.log("MySQL Connected...");
});

// ROUTES START HERE

// Get rooms
app.get("/rooms", (req, res) => {
  db.query("SELECT * FROM rooms", (err, result) => {
    if (err) throw err;
    res.json(result);
  });
});

// Get bookings
app.get("/bookings", (req, res) => {
  db.query("SELECT * FROM bookings", (err, result) => {
    if (err) throw err;
    res.json(result);
  });
});

// Book room
app.post("/book", (req, res) => {
  const { room_id, user_name, date, start_time, end_time } = req.body;

  const checkQuery = `
    SELECT * FROM bookings
    WHERE room_id = ?
    AND date = ?
    AND start_time < ?
    AND end_time > ?
  `;

  db.query(checkQuery, [room_id, date, end_time, start_time], (err, result) => {
    if (err) throw err;

    if (result.length > 0) {
      return res.json({ message: "Room already booked!" });
    }

    const insertQuery = `
      INSERT INTO bookings (room_id, user_name, date, start_time, end_time)
      VALUES (?, ?, ?, ?, ?)
    `;

    db.query(insertQuery, [room_id, user_name, date, start_time, end_time], (err) => {
      if (err) throw err;
      res.json({ message: "Booking successful!" });
    });
  });
});

// Cancel booking
app.delete("/booking/:id", (req, res) => {
  const id = req.params.id;

  db.query("DELETE FROM bookings WHERE booking_id = ?", [id], (err) => {
    if (err) throw err;
    res.json({ message: "Booking cancelled" });
  });
});

// Start server
app.listen(5000, () => {
  console.log("Server running on port 5000");
});