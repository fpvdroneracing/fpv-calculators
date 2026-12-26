// Small DOM helpers shared by the popup and its panels.
export const el = (tag, props = {}, ...children) => { const n = Object.assign(document.createElement(tag), props); n.append(...children); return n; };

let next = 0;
const field = (label, control, { hint, error, wide } = {}) => {
  control.id = `p-${next += 1}`;
  const node = el('div', { className: `field${wide ? ' wide' : ''}` }, el('label', { htmlFor: control.id, textContent: label }), control);
  const described = [];
  for (const [text, cls] of [[hint, 'hint'], [error, 'error']]) {
    if (!text) continue;
    const p = el('p', { className: cls, id: `${control.id}-${cls}`, textContent: text });
    if (cls === 'error') control.setAttribute('aria-invalid', 'true');
    described.push(p.id); node.append(p);
  }
  if (described.length) control.setAttribute('aria-describedby', described.join(' '));
  return node;
};

export function select(label, value, options, onChange, extra) {
  const c = el('select', {}, ...options.map((o) => el('option', { value: String(o.value), textContent: o.label })));
  c.value = String(value);
  c.addEventListener('change', () => onChange(c.value));
  return field(label, c, extra);
}

/** Text field for a number. onChange runs on every key, so the caller must not rebuild this field meanwhile. */
export function input(label, value, onChange, extra) {
  const c = el('input', { type: 'text', inputMode: 'decimal', autocomplete: 'off', value });
  c.addEventListener('input', () => onChange(c.value));
  return field(label, c, extra);
}

export function slider(label, value, { min, max, step }, display, onChange, extra) {
  const c = el('input', { type: 'range', min, max, step, value });
  const node = field(`${label}: ${display(value)}`, c, extra);
  c.setAttribute('aria-valuetext', display(value));
  c.addEventListener('input', () => { const v = Number(c.value); node.querySelector('label').textContent = `${label}: ${display(v)}`; c.setAttribute('aria-valuetext', display(v)); onChange(v); });
  return node;
}

export function check(label, checked, onChange) {
  const c = el('input', { type: 'checkbox', checked });
  c.addEventListener('change', () => onChange(c.checked));
  return el('label', { className: 'check' }, c, label);
}

export function modes(label, value, options, onChange) {
  const group = el('div', { className: 'modes' }, ...options.map((o) => {
    const b = el('button', { type: 'button', textContent: o.label });
    b.dataset.value = o.value;
    b.setAttribute('aria-pressed', String(o.value === value));
    b.addEventListener('click', () => onChange(o.value));
    return b;
  }));
  group.setAttribute('role', 'group');
  group.setAttribute('aria-label', label);
  return el('div', { className: 'field wide' }, el('span', { className: 'legend', textContent: label }), group);
}

export const button = (text, onClick, props = {}) => { const b = el('button', { type: 'button', className: 'action', textContent: text, ...props }); b.addEventListener('click', onClick); return b; };

/** Shows or clears the message under a field without rebuilding it. */
export function setError(node, message) {
  const c = node.querySelector('input');
  let p = node.querySelector('.error');
  if (!message) { p?.remove(); c.removeAttribute('aria-invalid'); return; }
  if (!p) { p = el('p', { className: 'error', id: `${c.id}-error` }); node.append(p); }
  p.textContent = message;
  c.setAttribute('aria-invalid', 'true');
}

export function table(label, head, rows) {
  const box = el('div', { className: 'scroll', tabIndex: 0 }, el('table', {},
    el('thead', {}, el('tr', {}, ...head.map((h) => el('th', { scope: 'col', textContent: h })))),
    el('tbody', {}, ...rows.map((cells) => el('tr', {}, ...cells.map((c) => el('td', { textContent: c })))))));
  box.setAttribute('role', 'region');
  box.setAttribute('aria-label', label);
  return box;
}

export const resultRows = (rows) => el('dl', {}, ...rows.map((r) => el('div', { className: 'row' }, el('dt', { textContent: r.label }), el('dd', { textContent: r.value }))));
export const list = (items) => el('ul', { className: 'lines' }, ...items.map((i) => el('li', { textContent: i })));
