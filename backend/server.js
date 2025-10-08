const express = require('express');
const fs = require('fs');
const path = require('path');
const cors = require('cors');

const app = express();
const PORT = process.env.PORT || 3000;

const DATA_PATH = path.join(__dirname, 'messages.json');
const FRONTEND_DIR = path.join(__dirname, '..', 'frontend');

app.use(cors());
app.use(express.json());
app.use(express.static(FRONTEND_DIR));

function readMessages(){
  try{
    const raw = fs.readFileSync(DATA_PATH, 'utf8');
    return JSON.parse(raw || '[]');
  }catch(e){
    return [];
  }
}
function writeMessages(arr){
  fs.writeFileSync(DATA_PATH, JSON.stringify(arr, null, 2), 'utf8');
}

app.get('/api/messages', (req, res) => res.json(readMessages()));

app.post('/api/messages', (req, res) => {
  const { name, email, subject, message } = req.body || {};
  if(!name || !email || !subject || !message){
    return res.status(400).json({ error: 'All fields are required' });
  }
  const item = { id: Date.now(), name, email, subject, message, createdAt: new Date().toISOString() };
  const list = readMessages();
  list.push(item);
  writeMessages(list);
  res.json({ ok:true, id:item.id });
});

app.delete('/api/messages/:id', (req, res) => {
  const id = Number(req.params.id);
  const list = readMessages();
  const filtered = list.filter(x => x.id !== id);
  writeMessages(filtered);
  res.json({ ok:true, removed: list.length - filtered.length });
});

app.get('*', (req, res) => res.sendFile(path.join(FRONTEND_DIR, 'index.html')));

app.listen(PORT, () => console.log(`Server running on http://localhost:${PORT}`));
