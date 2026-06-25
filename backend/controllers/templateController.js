const { getDB } = require('../db/database');

function getAllTemplates(req, res) {
  const db = getDB();
  const { category } = req.query;

  let chain = db.get('templates');
  if (category) chain = chain.filter(t => t.category === category);

  const templates = chain
    .map(t => ({ id: t.id, name: t.name, description: t.description, thumbnail: t.thumbnail, category: t.category, created_at: t.created_at }))
    .sortBy('name')
    .value();

  res.json(templates);
}

function getTemplate(req, res) {
  const db = getDB();
  const template = db.get('templates').find(t => t.id === req.params.id).value();

  if (!template) return res.status(404).json({ error: 'Template introuvable.' });
  res.json(template);
}

module.exports = { getAllTemplates, getTemplate };
