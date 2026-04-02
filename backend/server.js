const express = require("express");
const cors = require("cors");
const pool = require("./db");
const jwt = require("jsonwebtoken");

const app = express();
app.use(cors());
app.use(express.json());

const SECRET = "secret123";

/* AUTH MIDDLEWARE */
const auth = (req, res, next) => {
  const header = req.headers.authorization;

  if (!header) return res.status(401).json({ error: "No token" });

  const token = header.split(" ")[1];

  try {
    const user = jwt.verify(token, SECRET);
    req.user = user;
    next();
  } catch {
    res.status(403).json({ error: "Invalid token" });
  }
};

/* SIGNUP */
app.post("/signup", async (req, res) => {
  const { email, password } = req.body;

  try {
    const result = await pool.query(
      "INSERT INTO users (email, password) VALUES ($1,$2) RETURNING *",
      [email, password]
    );

    res.json(result.rows[0]);
  } catch {
    res.status(400).json({ error: "User exists" });
  }
});

/* LOGIN */
app.post("/login", async (req, res) => {
  const { email, password } = req.body;

  const result = await pool.query(
    "SELECT * FROM users WHERE email=$1 AND password=$2",
    [email, password]
  );

  if (result.rows.length === 0) {
    return res.status(400).json({ error: "Invalid credentials" });
  }

  const user = result.rows[0];

  const token = jwt.sign({ id: user.id }, SECRET);

  res.json({ token });
});

/* GET HABITS */
app.get("/habits", auth, async (req, res) => {
  const { date } = req.query;

  let result;

  if (date) {
    result = await pool.query(
      "SELECT * FROM habits WHERE user_id=$1 AND date=$2 ORDER BY id ASC",
      [req.user.id, date]
    );
  } else {
    result = await pool.query(
      "SELECT * FROM habits WHERE user_id=$1 ORDER BY id ASC",
      [req.user.id]
    );
  }

  res.json(result.rows);
});

/* ADD */
app.post("/habits", auth, async (req, res) => {
  const { name } = req.body;

  const result = await pool.query(
    "INSERT INTO habits (name, done, streak, date, user_id) VALUES ($1,false,0,CURRENT_DATE,$2) RETURNING *",
    [name, req.user.id]
  );

  res.json(result.rows[0]);
});

/* DELETE */
app.delete("/habits/:id", auth, async (req, res) => {
  await pool.query(
    "DELETE FROM habits WHERE id=$1 AND user_id=$2",
    [req.params.id, req.user.id]
  );

  res.send("Deleted");
});

/* UPDATE */
app.put("/habits/:id", auth, async (req, res) => {
  const result = await pool.query(
    "UPDATE habits SET name=$1 WHERE id=$2 AND user_id=$3 RETURNING *",
    [req.body.name, req.params.id, req.user.id]
  );

  res.json(result.rows[0]);
});

/* TOGGLE */
app.put("/habits/:id/toggle", auth, async (req, res) => {
  const result = await pool.query(
    `
    UPDATE habits
    SET done = NOT done,
        streak = CASE WHEN done = false THEN streak + 1 ELSE streak END,
        date = CURRENT_DATE
    WHERE id=$1 AND user_id=$2
    RETURNING *;
    `,
    [req.params.id, req.user.id]
  );

  res.json(result.rows[0]);
});

app.listen(5000, () => console.log("🚀 Server running"));