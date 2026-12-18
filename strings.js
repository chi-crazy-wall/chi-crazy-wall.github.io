// Decorative enhancement only: content and layout work without JavaScript.
(() => {
  const wall = document.querySelector('.wall');
  const svg = wall.querySelector('.threads');
  const connections = [
    ['.steering', '.oversight'],
    ['.steering', '.notice'],
    ['.oversight', '.intent'],
    ['.oversight', '.verification'],
    ['.verification', '.monitoring'],
    ['.monitoring', '.delegation'],
    ['.delegation', '.loop'],
    ['.intent', '.loop'],
    ['.intent', '.notice'],
    ['.agency', '.steering'],
    ['.agency', '.autonomy'],
    ['.collaboration', '.oversight'],
    ['.collaboration', '.provenance'],
    ['.provenance', '.verification'],
    ['.provenance', '.monitoring'],
    ['.autonomy', '.delegation'],
    ['.autonomy', '.loop'],
  ];
  const paths = connections.map(() => {
    const path = document.createElementNS('http://www.w3.org/2000/svg', 'path');
    path.setAttribute('fill', 'none');
    path.setAttribute('stroke', 'currentColor');
    path.setAttribute('stroke-width', '1.5');
    svg.append(path);
    return path;
  });
  function draw() {
    if (!svg.getClientRects().length) return;
    const bounds = svg.getBoundingClientRect();
    // Use the rendered pin when present, otherwise the middle of the paper.
    function anchor(selector) {
      const card = wall.querySelector(selector);
      const pin = card.querySelector('.pin');
      const rect = (pin || card).getBoundingClientRect();
      return [rect.left + rect.width / 2 - bounds.left,
        rect.top + rect.height / 2 - bounds.top];
    }
    svg.setAttribute('viewBox', `0 0 ${bounds.width} ${bounds.height}`);
    connections.forEach(([from, to], i) => {
      const a = anchor(from), b = anchor(to);
      paths[i].setAttribute('d', `M${a[0]} ${a[1]} L${b[0]} ${b[1]}`);
    });
    svg.setAttribute('data-connected', '');
  }
  const observer = new ResizeObserver(draw);
  const desktop = matchMedia('screen and (min-width:901px) and (any-pointer:fine)');
  const reset = document.querySelector('.reset-notes');
  const notes = wall.querySelectorAll('.term');
  let drag = null;
  let layer = 3;

  function finish() {
    if (!drag) return;
    drag.note.classList.remove('dragging');
    drag.note.releasePointerCapture(drag.id);
    drag = null;
  }

  function resetNotes() {
    finish();
    notes.forEach(note => {
      note.classList.remove('moved');
      for (const name of ['--x', '--y', '--layer']) note.style.removeProperty(name);
    });
    layer = 3;
    reset.hidden = true;
    draw();
  }

  wall.addEventListener('pointerdown', event => {
    const note = event.target.closest('.term');
    if (!desktop.matches || !note || drag || event.button !== 0 || event.pointerType === 'touch') return;
    event.preventDefault();
    const box = note.getBoundingClientRect();
    const label = note.querySelector('.which');
    note.setPointerCapture(event.pointerId);
    note.classList.add('dragging');
    drag = {
      note, id: event.pointerId, box,
      right: label ? label.getBoundingClientRect().right : box.right,
      startX: event.pageX, startY: event.pageY,
      x: parseFloat(note.style.getPropertyValue('--x')) || 0,
      y: parseFloat(note.style.getPropertyValue('--y')) || 0,
      bounds: wall.getBoundingClientRect()
    };
  });
  wall.addEventListener('pointermove', event => {
    if (!drag || event.pointerId !== drag.id) return;
    const {note, box, bounds, right, startX, startY, x, y} = drag;
    const dx = event.pageX - startX;
    const dy = event.pageY - startY;
    if (!drag.started) {
      if (Math.hypot(dx, dy) < 3) return;
      drag.started = true;
      note.classList.add('moved');
      note.style.setProperty('--layer', String(++layer));
      reset.hidden = false;
    }
    note.style.setProperty('--x', x + Math.max(bounds.left - box.left, Math.min(dx, bounds.right - right)) + 'px');
    note.style.setProperty('--y', y + Math.max(bounds.top - box.top, Math.min(dy, bounds.bottom - box.bottom)) + 'px');
    draw();
  });
  for (const type of ['pointerup', 'pointercancel', 'lostpointercapture']) {
    wall.addEventListener(type, event => {
      if (drag && event.pointerId === drag.id) finish();
    });
  }
  reset.addEventListener('click', resetNotes);
  desktop.addEventListener('change', resetNotes);
  window.addEventListener('blur', finish);
  let width = wall.clientWidth;
  window.addEventListener('resize', () => {
    if (width !== wall.clientWidth) resetNotes();
    width = wall.clientWidth;
  });

  observer.observe(wall);
  wall.querySelectorAll('.term,.notice').forEach(card => observer.observe(card));
  window.addEventListener('resize', draw);
  draw();
})();
