(() => {
  const canvas = document.getElementById('paper');
  const ctx = canvas.getContext('2d', {alpha:false});
  const palette = ['#171717','#e53935','#1976d2','#168a36','#ffc107','#d81b60','#00acc1','#ff9800','#795548','#ffffff'];
  let color = palette[0], brush = 8, drawing = false, strokes = [], current = null;
  const colors = document.getElementById('colors');

  palette.forEach((c, i) => {
    const b = document.createElement('button');
    b.className = 'swatch' + (i === 0 ? ' selected' : '');
    b.style.background = c;
    b.setAttribute('aria-label', 'Цвет ' + (i + 1));
    b.addEventListener('click', () => {
      color = c;
      document.querySelectorAll('.swatch').forEach(x => x.classList.remove('selected'));
      b.classList.add('selected');
    });
    colors.appendChild(b);
  });

  function fitCanvas() {
    const rect = canvas.getBoundingClientRect();
    const dpr = Math.max(1, Math.min(3, window.devicePixelRatio || 1));
    const old = document.createElement('canvas');
    old.width = canvas.width; old.height = canvas.height;
    if (old.width && old.height) old.getContext('2d').drawImage(canvas, 0, 0);
    canvas.width = Math.round(rect.width * dpr);
    canvas.height = Math.round(rect.height * dpr);
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    ctx.fillStyle = '#ffffff'; ctx.fillRect(0, 0, rect.width, rect.height);
    if (old.width && old.height) ctx.drawImage(old, 0, 0, old.width, old.height, 0, 0, rect.width, rect.height);
    redraw();
  }

  function point(e) {
    const r = canvas.getBoundingClientRect();
    return {x:e.clientX-r.left, y:e.clientY-r.top};
  }
  function drawStroke(s) {
    if (!s.points.length) return;
    ctx.strokeStyle = s.color; ctx.fillStyle = s.color;
    ctx.lineWidth = s.width; ctx.lineCap = 'round'; ctx.lineJoin = 'round';
    if (s.points.length === 1) {
      ctx.beginPath(); ctx.arc(s.points[0].x, s.points[0].y, s.width/2, 0, Math.PI*2); ctx.fill();
      return;
    }
    ctx.beginPath(); ctx.moveTo(s.points[0].x, s.points[0].y);
    for (let i=1;i<s.points.length;i++) ctx.lineTo(s.points[i].x,s.points[i].y);
    ctx.stroke();
  }
  function redraw() {
    const r = canvas.getBoundingClientRect();
    ctx.fillStyle = '#fff'; ctx.fillRect(0,0,r.width,r.height);
    strokes.forEach(drawStroke);
    if (current) drawStroke(current);
  }
  canvas.addEventListener('pointerdown', e => {
    e.preventDefault(); canvas.setPointerCapture(e.pointerId);
    drawing = true; current = {color, width:brush, points:[point(e)]}; redraw();
  });
  canvas.addEventListener('pointermove', e => {
    if (!drawing || !current) return;
    e.preventDefault(); current.points.push(point(e)); redraw();
  });
  function finish() {
    if (!drawing) return;
    drawing = false;
    if (current && current.points.length) strokes.push(current);
    current = null; redraw();
  }
  canvas.addEventListener('pointerup', finish);
  canvas.addEventListener('pointercancel', finish);

  document.getElementById('size').addEventListener('input', e => {
    brush = Number(e.target.value);
    document.getElementById('sizeValue').textContent = brush;
  });
  document.getElementById('undo').addEventListener('click', () => {
    if (strokes.length) { strokes.pop(); redraw(); }
  });
  document.getElementById('clear').addEventListener('click', () => {
    if (strokes.length && confirm('Очистить весь рисунок?')) { strokes = []; redraw(); }
  });
  document.getElementById('save').addEventListener('click', () => {
    const a = document.createElement('a');
    a.download = 'barashek-risunok.png';
    a.href = canvas.toDataURL('image/png');
    a.click();
  });
  window.addEventListener('resize', fitCanvas);
  fitCanvas();
  if ('serviceWorker' in navigator && location.protocol.startsWith('http')) {
    window.addEventListener('load', () => navigator.serviceWorker.register('./sw.js').catch(() => {}));
  }
})();