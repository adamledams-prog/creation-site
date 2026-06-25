const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const { v4: uuidv4 } = require('uuid');
const { getDB } = require('../db/database');

function register(req, res) {
  const { username, email, password } = req.body;

  if (!username || !email || !password) {
    return res.status(400).json({ error: 'Tous les champs sont requis.' });
  }
  if (password.length < 8) {
    return res.status(400).json({ error: 'Le mot de passe doit contenir au moins 8 caractères.' });
  }

  const db = getDB();
  const existing = db.get('users').find(u => u.email === email || u.username === username).value();

  if (existing) {
    return res.status(409).json({ error: "Email ou nom d'utilisateur déjà utilisé." });
  }

  const hash = bcrypt.hashSync(password, 12);
  const id = uuidv4();
  const now = new Date().toISOString();
  db.get('users').push({ id, username, email, password: hash, created_at: now }).write();

  const token = jwt.sign({ userId: id }, process.env.JWT_SECRET, { expiresIn: '7d' });
  res.status(201).json({ token, user: { id, username, email } });
}

function login(req, res) {
  const { email, password } = req.body;

  if (!email || !password) {
    return res.status(400).json({ error: 'Email et mot de passe requis.' });
  }

  const db = getDB();
  const user = db.get('users').find(u => u.email === email).value();

  if (!user || !bcrypt.compareSync(password, user.password)) {
    return res.status(401).json({ error: 'Identifiants incorrects.' });
  }

  const token = jwt.sign({ userId: user.id }, process.env.JWT_SECRET, { expiresIn: '7d' });
  res.json({ token, user: { id: user.id, username: user.username, email: user.email } });
}

function getProfile(req, res) {
  const db = getDB();
  const user = db.get('users').find(u => u.id === req.userId).value();

  if (!user) return res.status(404).json({ error: 'Utilisateur introuvable.' });
  res.json({ id: user.id, username: user.username, email: user.email, created_at: user.created_at });
}

module.exports = { register, login, getProfile };
