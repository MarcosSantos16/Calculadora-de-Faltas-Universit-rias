let materiaCount = 0;
document.getElementById('limiteRange').addEventListener('input', function () {
  document.getElementById('limiteDisplay').textContent = this.value + '%';
  document.getElementById('limiteHidden').value = this.value;
});

function setLimite(val) {
  document.getElementById('limiteRange').value = val;
  document.getElementById('limiteDisplay').textContent = val + '%';
  document.getElementById('limiteHidden').value = val;
  document.getElementById('limiteTexto').textContent = val + '%';
}

function addMateria(nome = '', aulas = '') {
  materiaCount++;
  const id = materiaCount;
  const list = document.getElementById('materiasList');

  const item = document.createElement('div');
  item.className = 'materia-item';
  item.dataset.id = id;
  item.style.animation = 'slideIn 0.25s ease both';
  item.innerHTML = `
    <input type="text" placeholder="Nome da matéria" value="${nome}" class="materia-nome" />
    <input type="number" placeholder="Aulas/sem" min="1" max="20"
           value="${aulas || document.getElementById('aulasSemanaPadrao').value}"
           class="materia-aulas" />
    <button class="btn-remove" onclick="removeMateria(${id})" title="Remover">✕</button>
  `;

  list.appendChild(item);
}

function removeMateria(id) {
  const item = document.querySelector(`[data-id="${id}"]`);
  if (item) item.remove();
}

function calcular() {
  const semanas = parseInt(document.getElementById('semanas').value) || 0;
  const limite  = parseInt(document.getElementById('limiteHidden').value) / 100;
  const items   = document.querySelectorAll('.materia-item');

  if (semanas <= 0) {
    alert('Informe o número de semanas do semestre.');
    return;
  }
  if (items.length === 0) {
    alert('Adicione ao menos uma matéria.');
    return;
  }

  const materias = [];
  let valid = true;

  items.forEach(item => {
    const nome = item.querySelector('.materia-nome').value.trim() || 'Matéria sem nome';
    const aulasSemanais = parseInt(item.querySelector('.materia-aulas').value) || 0;

    if (aulasSemanais <= 0) { valid = false; return; }

    const totalAulas = semanas * aulasSemanais;
    const maxFaltas  = Math.floor(totalAulas * limite);
    materias.push({ nome, aulasSemanais, totalAulas, maxFaltas });
  });

  if (!valid) {
    alert('Informe a quantidade de aulas semanais de todas as matérias.');
    return;
  }

  renderResults(materias, limite);
}

function renderResults(materias, limite) {
  const results = document.getElementById('results');
  const grid    = document.getElementById('resultsGrid');
  const summary = document.getElementById('summaryBar');

  grid.innerHTML = '';

  const totalAulas  = materias.reduce((s, m) => s + m.totalAulas, 0);
  const totalFaltas = materias.reduce((s, m) => s + m.maxFaltas, 0);

  summary.innerHTML = `
    <div>
      <span class="summary-item-label">Matérias</span>
      <span class="summary-item-value" style="color:var(--text)">${materias.length}</span>
    </div>
    <div>
      <span class="summary-item-label">Total de Aulas</span>
      <span class="summary-item-value" style="color:var(--accent)">${totalAulas}</span>
    </div>
    <div>
      <span class="summary-item-label">Faltas Permitidas</span>
      <span class="summary-item-value" style="color:var(--ok)">${totalFaltas}</span>
    </div>
  `;

  materias.forEach((m, i) => {
    let status, badgeText;
    if (m.maxFaltas >= 6)      { status = 'safe';   badgeText = 'Tranquilo'; }
    else if (m.maxFaltas >= 3) { status = 'warn';   badgeText = 'Atenção'; }
    else                       { status = 'danger'; badgeText = 'Crítico'; }

    const row = document.createElement('div');
    row.className = `result-row ${status}`;
    row.style.animationDelay = `${i * 0.05}s`;
    row.innerHTML = `
      <div class="result-materia">${m.nome}</div>
      <div class="result-stat">
        <span class="result-stat-label">Total Aulas</span>
        <span class="result-stat-value">${m.totalAulas}</span>
      </div>
      <div class="result-stat">
        <span class="result-stat-label">Máx. Faltas</span>
        <span class="result-stat-value limit-val">${m.maxFaltas}</span>
      </div>
      <span class="badge ${status}">${badgeText}</span>
    `;

    const barColor = status === 'safe' ? 'var(--ok)' : status === 'warn' ? 'var(--warn)' : 'var(--danger)';
    const targetPct = (m.maxFaltas / m.totalAulas * 100).toFixed(1);

    const subRow = document.createElement('div');
    subRow.style.cssText = 'padding: 0 20px 16px; margin-top: -4px;';
    subRow.innerHTML = `
      <div class="progress-wrap">
        <div class="progress-bar-bg">
          <div class="progress-bar-fill"
               style="width:0%; background:${barColor};"
               data-target="${targetPct}"></div>
        </div>
        <div class="progress-label">
          <span>0 faltas usadas</span>
          <span>${(limite * 100).toFixed(0)}% = ${m.maxFaltas} faltas</span>
        </div>
      </div>
    `;

    grid.appendChild(row);
    grid.appendChild(subRow);
  });

  results.classList.add('visible');
  results.scrollIntoView({ behavior: 'smooth', block: 'start' });

  setTimeout(() => {
    document.querySelectorAll('.progress-bar-fill').forEach(bar => {
      bar.style.width = bar.dataset.target + '%';
    });
  }, 100);
}

addMateria('Cálculo I', 4);
addMateria('Programação', 3);
addMateria('Inglês Técnico', 2);
