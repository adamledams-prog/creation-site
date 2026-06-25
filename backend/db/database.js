const low = require('lowdb');
const FileSync = require('lowdb/adapters/FileSync');
const path = require('path');
const fs = require('fs');
const { v4: uuidv4 } = require('uuid');

const DATA_DIR = path.join(__dirname, '..', 'data');
const DB_PATH = path.join(DATA_DIR, 'sitebuilder.json');

let _db = null;

function getDB() {
  if (!_db) {
    if (!fs.existsSync(DATA_DIR)) fs.mkdirSync(DATA_DIR, { recursive: true });
    const adapter = new FileSync(DB_PATH);
    _db = low(adapter);
    _db.defaults({ users: [], projects: [], templates: [] }).write();
  }
  return _db;
}

function initDB() {
  const db = getDB();

  if (db.get('templates').value().length === 0) {
    const now = new Date().toISOString();
    db.get('templates').push(
      {
        id: uuidv4(), name: 'Page Vide', description: 'Commencez avec une page blanche',
        category: 'basique', content: { blocks: [] }, created_at: now,
      },
      {
        id: uuidv4(), name: 'Portfolio', description: 'Template idéal pour présenter vos travaux',
        category: 'portfolio', content: { blocks: [
          { id: uuidv4(), type: 'hero', title: 'Mon Portfolio', subtitle: 'Bienvenue sur mon site', cta: 'Voir mes projets' },
          { id: uuidv4(), type: 'features', title: 'Mes compétences', items: [{ icon: '💻', title: 'Dev Web', desc: 'HTML, CSS, JS' }, { icon: '🎨', title: 'Design', desc: 'UI/UX' }, { icon: '⚡', title: 'Performance', desc: 'Optimisation' }] },
          { id: uuidv4(), type: 'contact-form', title: 'Me contacter' },
          { id: uuidv4(), type: 'footer', text: '© 2024 Mon Portfolio' },
        ]}, created_at: now,
      },
      {
        id: uuidv4(), name: 'Blog', description: 'Template de blog moderne',
        category: 'blog', content: { blocks: [
          { id: uuidv4(), type: 'heading', text: 'Mon Blog', level: 'h1' },
          { id: uuidv4(), type: 'paragraph', text: 'Bienvenue sur mon blog. Retrouvez ici mes articles et réflexions.' },
          { id: uuidv4(), type: 'divider' },
          { id: uuidv4(), type: 'footer', text: '© 2024 Mon Blog' },
        ]}, created_at: now,
      },
      {
        id: uuidv4(), name: 'Landing Page', description: 'Page de vente / présentation produit',
        category: 'business', content: { blocks: [
          { id: uuidv4(), type: 'hero', title: 'Votre Produit Révolutionnaire', subtitle: 'La solution que vous attendiez.', cta: 'Commencer maintenant' },
          { id: uuidv4(), type: 'features', title: 'Pourquoi nous choisir ?', items: [{ icon: '🚀', title: 'Rapide', desc: 'Déployez en secondes' }, { icon: '🔒', title: 'Sécurisé', desc: 'Données protégées' }, { icon: '💰', title: 'Abordable', desc: 'Prix compétitifs' }] },
          { id: uuidv4(), type: 'button', text: 'Essayer gratuitement', url: '#' },
          { id: uuidv4(), type: 'footer', text: '© 2024 Mon Produit' },
        ]}, created_at: now,
      }
    ).write();
  }

  console.log('Base de données initialisée (lowdb JSON).');
}

module.exports = { getDB, initDB };
