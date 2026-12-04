/** Utilidades de interfaz compartidas: modal accesible (<dialog>) y avisos. */
const $ = (s) => document.querySelector(s);

export function openModal({ eyebrow = '', title, body, cta, onCta }) {
  const modal = $('#modal');
  $('#modal-eyebrow').textContent = eyebrow;
  $('#modal-title').textContent = title;
  $('#modal-body').innerHTML = body;
  const btn = $('#modal-cta');
  btn.textContent = cta;
  btn.onclick = () => { modal.close(); onCta && onCta(); };
  modal.showModal();
  btn.focus();
}

export function initModal() {
  const modal = $('#modal');
  $('#modal-close').addEventListener('click', () => modal.close());
  modal.addEventListener('click', (e) => { if (e.target === modal) modal.close(); });
}

export function toast(msg) {
  const t = $('#toast');
  t.textContent = msg;
  t.classList.add('is-on');
  clearTimeout(toast._t);
  toast._t = setTimeout(() => t.classList.remove('is-on'), 3400);
}
