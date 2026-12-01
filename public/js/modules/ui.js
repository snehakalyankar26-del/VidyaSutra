/**
 * VidyaSutra - XSS-Safe DOM & Multimodal SVG Renderer
 * Strictly uses createElement, createElementNS, and textContent.
 * Zero innerHTML is ever used on dynamic content.
 */

import { getLocalisedTerm } from './curriculum.js';
import { getMasteryStatus } from './mastery.js';

const SVG_NS = 'http://www.w3.org/2000/svg';

function el(tag, className = '', text = '') {
  const node = document.createElement(tag);
  if (className) node.className = className;
  if (text !== '') node.textContent = text;
  return node;
}

function svgEl(tag, attrs = {}, text = '') {
  const node = document.createElementNS(SVG_NS, tag);
  for (const [k, v] of Object.entries(attrs)) {
    node.setAttribute(k, String(v));
  }
  if (text !== '') node.textContent = text;
  return node;
}

/**
 * Populates a <select> element with curriculum topics.
 * @param {HTMLSelectElement} selectEl
 * @param {Array} topics
 */
export function populateTopicSelect(selectEl, topics) {
  selectEl.replaceChildren();
  for (const topic of topics) {
    const opt = el('option', '', `${topic.subject}: ${topic.title}`);
    opt.value = topic.id;
    selectEl.appendChild(opt);
  }
}

/**
 * Renders the learning insights banner safely.
 * @param {HTMLElement} listEl
 * @param {Array} insights
 */
export function renderInsights(listEl, insights) {
  listEl.replaceChildren();
  for (const item of insights) {
    const li = el('li', 'insight-item');
    const title = el('strong', '', `${item.title}: `);
    const msg = el('span', '', item.message);
    li.append(title, msg);
    listEl.appendChild(li);
  }
}

/**
 * Renders filtered curriculum cards with mastery badges and quick launch buttons.
 * @param {HTMLElement} gridEl
 * @param {Array} topics
 * @param {object} readinessByTopic
 * @param {string} locale
 * @param {string} languageAid
 */
export function renderCurriculumCards(gridEl, topics, readinessByTopic, locale, languageAid) {
  gridEl.replaceChildren();
  if (topics.length === 0) {
    gridEl.appendChild(el('p', 'muted', 'No curriculum topics match your filters.'));
    return;
  }

  for (const topic of topics) {
    const score = readinessByTopic[topic.id] || 0;
    const status = getMasteryStatus(score);
    const card = el('article', 'topic-card');

    const topRow = el('div', 'card-header-row');
    topRow.appendChild(el('span', 'badge badge-info', `${topic.subject} • ${topic.board}`));
    topRow.appendChild(
      el('span', 'badge badge-success', `${status.icon} ${score}% ${status.label}`)
    );

    const title = el('h3', '', topic.title);
    const bilingual = el('p', 'bilingual-chip', getLocalisedTerm(topic, languageAid));
    const context = el('p', 'muted', topic.localContext[locale] || topic.localContext.pune);
    const formula = el('div', 'formula-box', topic.formula);

    const actions = el('div', 'btn-row');
    const tutorBtn = el('button', 'btn btn-primary btn-sm', 'Open in Tutor');
    tutorBtn.type = 'button';
    tutorBtn.dataset.action = 'launch-tutor';
    tutorBtn.dataset.topicId = topic.id;

    const visualBtn = el('button', 'btn btn-secondary btn-sm', 'Visual Aid');
    visualBtn.type = 'button';
    visualBtn.dataset.action = 'launch-visual';
    visualBtn.dataset.topicId = topic.id;

    actions.append(tutorBtn, visualBtn);
    card.append(topRow, title, bilingual, context, formula, actions);
    gridEl.appendChild(card);
  }
}

/**
 * Renders study session history rows safely.
 * @param {HTMLElement} tbody
 * @param {Array} sessions
 * @param {Function} resolveTitle
 */
export function renderSessionsTable(tbody, sessions, resolveTitle) {
  tbody.replaceChildren();
  if (sessions.length === 0) {
    const tr = el('tr');
    const td = el(
      'td',
      'muted',
      'No study sessions recorded yet. Try loading the Pune Student sample!'
    );
    td.colSpan = 5;
    tr.appendChild(td);
    tbody.appendChild(tr);
    return;
  }

  for (const s of sessions.slice(0, 15)) {
    const tr = el('tr');
    tr.append(
      el('td', '', s.date),
      el('td', '', resolveTitle(s.topicId)),
      el('td', '', `${s.minutes}m`),
      el('td', '', `${s.accuracy}%`)
    );
    const tdAct = el('td');
    const delBtn = el('button', 'btn btn-danger btn-sm', 'Delete');
    delBtn.type = 'button';
    delBtn.dataset.action = 'delete-session';
    delBtn.dataset.sessionId = s.id;
    tdAct.appendChild(delBtn);
    tr.appendChild(tdAct);
    tbody.appendChild(tr);
  }
}

/**
 * Renders an interactive SVG diagram matched to the visual aid type and slider value.
 * @param {HTMLElement} hostEl
 * @param {string} visualType
 * @param {number} val
 */
export function renderVisualSvg(hostEl, visualType, val) {
  hostEl.replaceChildren();
  const svg = svgEl('svg', { viewBox: '0 0 420 200', width: '420', height: '200' });
  svg.appendChild(
    svgEl('rect', {
      x: 4,
      y: 4,
      width: 412,
      height: 192,
      rx: 10,
      fill: '#ffffff',
      stroke: '#cbd5e1'
    })
  );

  const renderers = {
    'motion-graph': drawMotionSvg,
    'trig-triangle': drawTrigSvg,
    'ohms-circuit': drawCircuitSvg,
    'photosynthesis-flow': drawPhotoSvg,
    'binary-search-steps': drawBinarySvg,
    'watershed-balance': drawWatershedSvg
  };
  const draw = renderers[visualType] || drawMotionSvg;
  draw(svg, Number(val) || 1);
  hostEl.appendChild(svg);
}

function drawMotionSvg(svg, accel) {
  svg.appendChild(
    svgEl('line', { x1: 50, y1: 165, x2: 370, y2: 165, stroke: '#334155', 'stroke-width': 2 })
  );
  svg.appendChild(
    svgEl('line', { x1: 50, y1: 25, x2: 50, y2: 165, stroke: '#334155', 'stroke-width': 2 })
  );
  const endY = Math.max(30, 165 - accel * 42);
  svg.appendChild(svgEl('polygon', { points: `50,165 350,${endY} 350,165`, fill: '#dbeafe' }));
  svg.appendChild(
    svgEl('line', { x1: 50, y1: 165, x2: 350, y2: endY, stroke: '#1d4ed8', 'stroke-width': 4 })
  );
  svg.appendChild(
    svgEl('text', { x: 140, y: 185, fill: '#0f172a', 'font-size': 12 }, 'Time t (0 to 10 s)')
  );
  svg.appendChild(
    svgEl(
      'text',
      { x: 65, y: 42, fill: '#1e3a8a', 'font-size': 13 },
      `Area = Displacement (${(0.5 * accel * 100).toFixed(0)} m)`
    )
  );
}

function drawTrigSvg(svg, angle) {
  const heightPx = Math.min(125, Math.max(25, Math.round(90 * Math.tan((angle * Math.PI) / 180))));
  const topY = 160 - heightPx;
  svg.appendChild(
    svgEl('polygon', {
      points: `70,160 310,160 310,${topY}`,
      fill: '#fef3c7',
      stroke: '#b45309',
      'stroke-width': 3
    })
  );
  svg.appendChild(
    svgEl('text', { x: 105, y: 150, fill: '#0f172a', 'font-size': 13 }, `theta = ${angle} deg`)
  );
  svg.appendChild(
    svgEl('text', { x: 318, y: (160 + topY) / 2, fill: '#0f172a', 'font-size': 12 }, 'Opposite')
  );
  svg.appendChild(
    svgEl('text', { x: 165, y: 180, fill: '#0f172a', 'font-size': 12 }, 'Base = 40 m')
  );
}

function drawCircuitSvg(svg, resistance) {
  svg.appendChild(
    svgEl('rect', {
      x: 80,
      y: 45,
      width: 260,
      height: 110,
      rx: 8,
      fill: 'none',
      stroke: '#1d4ed8',
      'stroke-width': 4
    })
  );
  svg.appendChild(
    svgEl('rect', {
      x: 55,
      y: 80,
      width: 50,
      height: 40,
      rx: 6,
      fill: '#dcfce7',
      stroke: '#15803d',
      'stroke-width': 2
    })
  );
  svg.appendChild(svgEl('text', { x: 64, y: 104, fill: '#15803d', 'font-size': 12 }, '24 V'));
  svg.appendChild(
    svgEl('rect', {
      x: 295,
      y: 80,
      width: 80,
      height: 40,
      rx: 6,
      fill: '#fee2e2',
      stroke: '#b91c1c',
      'stroke-width': 2
    })
  );
  svg.appendChild(
    svgEl('text', { x: 306, y: 104, fill: '#b91c1c', 'font-size': 12 }, `R = ${resistance} Ohm`)
  );
  svg.appendChild(
    svgEl(
      'text',
      { x: 155, y: 35, fill: '#0f172a', 'font-size': 13 },
      `Current I = ${(24 / Math.max(1, resistance)).toFixed(2)} A`
    )
  );
}

function drawPhotoSvg(svg, lightPct) {
  svg.appendChild(svgEl('circle', { cx: 70, cy: 60, r: 28, fill: '#fbbf24' }));
  svg.appendChild(
    svgEl('text', { x: 46, y: 105, fill: '#92400e', 'font-size': 12 }, `Light ${lightPct}%`)
  );
  svg.appendChild(
    svgEl('rect', {
      x: 150,
      y: 55,
      width: 120,
      height: 85,
      rx: 14,
      fill: '#dcfce7',
      stroke: '#15803d',
      'stroke-width': 3
    })
  );
  svg.appendChild(
    svgEl('text', { x: 168, y: 102, fill: '#14532d', 'font-size': 13 }, 'Chloroplast')
  );
  svg.appendChild(
    svgEl('line', { x1: 105, y1: 75, x2: 146, y2: 88, stroke: '#d97706', 'stroke-width': 3 })
  );
  svg.appendChild(
    svgEl('text', { x: 290, y: 92, fill: '#15803d', 'font-size': 13 }, 'Glucose + O2')
  );
  svg.appendChild(
    svgEl(
      'text',
      { x: 290, y: 112, fill: '#0f172a', 'font-size': 12 },
      `Output: ${Math.min(100, Math.round(lightPct * 0.95))}%`
    )
  );
}

function drawBinarySvg(svg, items) {
  const steps = Math.floor(Math.log2(Math.max(1, items))) + 1;
  const barWidth = Math.max(18, Math.round(300 / Math.max(1, steps)));
  for (let i = 0; i < Math.min(steps, 11); i += 1) {
    const h = Math.max(14, Math.round(115 / (i + 1)));
    svg.appendChild(
      svgEl('rect', {
        x: 45 + i * (barWidth + 4),
        y: 160 - h,
        width: barWidth,
        height: h,
        rx: 4,
        fill: '#1d4ed8'
      })
    );
  }
  svg.appendChild(
    svgEl(
      'text',
      { x: 45, y: 32, fill: '#0f172a', 'font-size': 13 },
      `n = ${items} -> Max ${steps} comparisons (O(log n))`
    )
  );
}

function drawWatershedSvg(svg, area) {
  const liters = Math.round(area * 720 * 0.85);
  const fillH = Math.min(110, Math.max(20, Math.round((area / 240) * 110)));
  svg.appendChild(
    svgEl('polygon', {
      points: '55,70 155,35 255,70',
      fill: '#cbd5e1',
      stroke: '#334155',
      'stroke-width': 2
    })
  );
  svg.appendChild(
    svgEl('text', { x: 108, y: 63, fill: '#0f172a', 'font-size': 12 }, `Roof ${area} m^2`)
  );
  svg.appendChild(
    svgEl('rect', {
      x: 280,
      y: 55,
      width: 95,
      height: 115,
      rx: 6,
      fill: '#f8fafc',
      stroke: '#1d4ed8',
      'stroke-width': 2
    })
  );
  svg.appendChild(
    svgEl('rect', { x: 282, y: 168 - fillH, width: 91, height: fillH, fill: '#60a5fa' })
  );
  svg.appendChild(
    svgEl(
      'text',
      { x: 60, y: 120, fill: '#1e3a8a', 'font-size': 13 },
      `${liters.toLocaleString('en-US')} L / yr`
    )
  );
}
