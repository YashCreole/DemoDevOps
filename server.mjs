import express from 'express';
import cors from 'cors';
import crypto from 'crypto';

const app = express();
const port = process.env.PORT || 5001;

app.use(cors());
app.use(express.json());

// In-memory task store
let tasks = [
  { id: '1', text: 'Learn React', completed: false, createdAt: Date.now() },
  { id: '2', text: 'Build a Todo App', completed: true, createdAt: Date.now() - 10000 },
];

// Health Check for Newman tests
app.get('/health', (req, res) => {
  res.json({ status: 'UP', timestamp: new Date().toISOString() });
});

// API Endpoints
app.get('/api/tasks', (req, res) => {
  res.json(tasks);
});

app.post('/api/tasks', (req, res) => {
  const { text } = req.body;
  if (!text) return res.status(400).json({ error: 'Text is required' });
  const newTask = {
    id: crypto.randomUUID(),
    text,
    completed: false,
    createdAt: Date.now(),
  };
  tasks.push(newTask);
  res.status(201).json(newTask);
});

app.patch('/api/tasks/:id', (req, res) => {
  const { id } = req.params;
  const { completed, text } = req.body;
  const task = tasks.find(t => t.id === id);
  if (!task) return res.status(404).json({ error: 'Task not found' });
  if (completed !== undefined) task.completed = completed;
  if (text !== undefined) task.text = text;
  res.json(task);
});

app.delete('/api/tasks/:id', (req, res) => {
  const { id } = req.params;
  tasks = tasks.filter(t => t.id !== id);
  res.status(204).send();
});

app.listen(port, () => {
  console.log(`Server running on port ${port}`);
});
