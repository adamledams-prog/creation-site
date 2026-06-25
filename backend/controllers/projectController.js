const { v4: uuidv4 } = require('uuid');
const { getDB } = require('../db/database');

function getAllProjects(req, res) {
  const db = getDB();
  const projects = db.get('projects')
    .filter(p => p.user_id === req.userId)
    .map(p => ({ id: p.id, name: p.name, description: p.description, thumbnail: p.thumbnail, published: p.published, created_at: p.created_at, updated_at: p.updated_at }))
    .sortBy(p => new Date(p.updated_at))
    .reverse()
    .value();
  res.json(projects);
}

function getProject(req, res) {
  const db = getDB();
  const project = db.get('projects').find(p => p.id === req.params.id && p.user_id === req.userId).value();

  if (!project) return res.status(404).json({ error: 'Projet introuvable.' });
  res.json(project);
}

function createProject(req, res) {
  const { name, description, templateId } = req.body;

  if (!name) return res.status(400).json({ error: 'Le nom du projet est requis.' });

  const db = getDB();
  let content = { blocks: [] };

  if (templateId) {
    const template = db.get('templates').find(t => t.id === templateId).value();
    if (template) content = JSON.parse(JSON.stringify(template.content));
  }

  // Re-generate block IDs to avoid conflicts between projects
  if (content.blocks) {
    content.blocks = content.blocks.map(b => ({ ...b, id: uuidv4() }));
  }

  const id = uuidv4();
  const now = new Date().toISOString();
  const project = { id, user_id: req.userId, name, description: description || '', content, published: false, created_at: now, updated_at: now };
  db.get('projects').push(project).write();

  res.status(201).json(project);
}

function updateProject(req, res) {
  const { name, description, content } = req.body;
  const db = getDB();

  const project = db.get('projects').find(p => p.id === req.params.id && p.user_id === req.userId).value();
  if (!project) return res.status(404).json({ error: 'Projet introuvable.' });

  const updates = { updated_at: new Date().toISOString() };
  if (name !== undefined) updates.name = name;
  if (description !== undefined) updates.description = description;
  if (content !== undefined) updates.content = content;

  db.get('projects').find(p => p.id === req.params.id).assign(updates).write();
  const updated = db.get('projects').find(p => p.id === req.params.id).value();
  res.json(updated);
}

function publishProject(req, res) {
  const db = getDB();
  const project = db.get('projects').find(p => p.id === req.params.id && p.user_id === req.userId).value();

  if (!project) return res.status(404).json({ error: 'Projet introuvable.' });

  const newStatus = !project.published;
  db.get('projects').find(p => p.id === req.params.id).assign({ published: newStatus, updated_at: new Date().toISOString() }).write();
  res.json({ published: newStatus });
}

function deleteProject(req, res) {
  const db = getDB();
  const before = db.get('projects').value().length;
  db.get('projects').remove(p => p.id === req.params.id && p.user_id === req.userId).write();
  const after = db.get('projects').value().length;

  if (before === after) return res.status(404).json({ error: 'Projet introuvable.' });
  res.json({ message: 'Projet supprimé.' });
}

module.exports = { getAllProjects, getProject, createProject, updateProject, publishProject, deleteProject };
