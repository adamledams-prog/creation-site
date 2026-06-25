// Charger les templates sur la page d'accueil
async function loadHomepageTemplates() {
  const grid = document.getElementById('templatesGrid');
  if (!grid) return;

  try {
    const templates = await apiFetch('/templates');
    grid.innerHTML = templates.map(t => `
      <div class="template-card" onclick="window.location.href='pages/auth.html?mode=register'">
        <div class="template-thumb">${templateIcon(t.category)}</div>
        <div class="template-info">
          <span class="template-badge">${t.category}</span>
          <h4>${t.name}</h4>
          <p>${t.description || ''}</p>
        </div>
      </div>
    `).join('');
  } catch {
    grid.innerHTML = '<p style="color:var(--text-muted);text-align:center;padding:40px">Lancez le serveur pour voir les templates.</p>';
  }
}

function templateIcon(category) {
  const icons = { portfolio: '&#128188;', blog: '&#128221;', business: '&#128200;', basique: '&#128196;' };
  return icons[category] || '&#9638;';
}

document.addEventListener('DOMContentLoaded', loadHomepageTemplates);
