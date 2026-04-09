import express from 'express'
import dotenv from 'dotenv'
import cors from 'cors'
import sqlite3 from 'sqlite3'


const db = new sqlite3.Database("./tasks.db")


db.run(`
    CREATE TABLE IF NOT EXISTS tasks (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    title TEXT NOT NULL,
    completed BOOLEAN DEFAULT 0
    )
    `)


dotenv.config()


const app = express();

app.use(cors())

app.use(express.json())


const PORT = process.env.PORT || 3000;


app.get('/api/tasks', (req, res) =>{
    db.all("SELECT * FROM tasks", [], (err, rows) =>{
        if (err) {
            return res.status(500).json({error: err.message})
        }
        res.json(rows)
    })
})


app.post("/api/tasks", (req, res) => {
  const { title } = req.body;

  if (!title) {
    return res.status(400).json({ error: "Título requerido" });
  }

  const query = "INSERT INTO tasks (title) VALUES (?)";

  db.run(query, [title], function (err) {
    if (err) {
      return res.status(500).json({ error: err.message });
    }

    res.status(201).json({
      id: this.lastID,
      title,
      completed: false,
    });
  });
});


app.put("/api/tasks/:id", (req, res) => {
  const { id } = req.params;
  const { title, completed } = req.body;

  const query = `
    UPDATE tasks
    SET title = COALESCE(?, title),
        completed = COALESCE(?, completed)
    WHERE id = ?
  `;

  db.run(query, [title, completed, id], function (err) {
    if (err) {
      return res.status(500).json({ error: err.message });
    }

    if (this.changes === 0) {
      return res.status(404).json({ error: "Tarea no encontrada" });
    }

    res.json({ message: "Tarea actualizada" });
  });
});

app.delete("/api/tasks/:id", (req, res) => {
  const { id } = req.params;

  db.run("DELETE FROM tasks WHERE id = ?", [id], function (err) {
    if (err) {
      return res.status(500).json({ error: err.message });
    }

    if (this.changes === 0) {
      return res.status(404).json({ error: "Tarea no encontrada" });
    }

    res.json({ message: "Tarea eliminada" });
  });
});


app.listen(PORT, () =>{
    console.log(`La app se esta escuchando en el puerto ${PORT}`)
})