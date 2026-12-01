const cv = document.getElementById('holo');
const cx = cv.getContext('2d');
let ang = 0.55, girar = true, drag = false, lastX = 0, cargaAtual = 0, pulso = 0;
let testarMov = false, faseMov = 0, modo2D = false, explosao = 0, montando = false;

const camadas = { operador: true, chassi: true, motores: true, bateria: true, fiacao: true };

function resize() { cv.width = cv.parentElement.clientWidth; cv.height = cv.parentElement.clientHeight; }
window.onresize = resize; resize();

function toggleLayer(nome, btn) {
  if (modo2D) alternar2D();
  camadas[nome] = !camadas[nome];
  if (btn) btn.className = camadas[nome] ? 'active' : '';
}

function setLayer(nome, estado, btnId) {
  camadas[nome] = estado;
  const b = document.getElementById(btnId);
  if (b) b.className = estado ? 'active' : '';
}

function montarPassoAPasso() {
  if (modo2D) alternar2D();
  testarMov = false;
  setLayer('operador', true, 'lyrOp');
  setLayer('chassi', false, 'lyrCh');
  setLayer('motores', false, 'lyrMt');
  setLayer('bateria', false, 'lyrBt');
  setLayer('fiacao', false, 'lyrFi');
  setTimeout(() => { setLayer('chassi', true, 'lyrCh'); iniciarEncaixe(); }, 600);
  setTimeout(() => { setLayer('motores', true, 'lyrMt'); }, 1700);
  setTimeout(() => { setLayer('bateria', true, 'lyrBt'); }, 2600);
  setTimeout(() => { setLayer('fiacao', true, 'lyrFi'); }, 3500);
}

function alternar2D() {
  modo2D = !modo2D;
  document.getElementById('stage3d').style.display = modo2D ? 'none' : 'block';
  document.getElementById('stage2d').style.display = modo2D ? 'block' : 'none';
  document.getElementById('b2d').className = modo2D ? 'active' : '';
  if (!modo2D) resize();
}

function iniciarEncaixe() {
  if (modo2D) alternar2D();
  testarMov = false;
  document.getElementById('bAnim').classList.remove('active');
  explosao = 1.0;
  montando = true;
}

function simular(val) {
  cargaAtual = Number(val);
  document.getElementById('sliderPeso').value = cargaAtual;
  document.getElementById('pesoTxt').innerText = cargaAtual + ' KG';
  document.getElementById('torqueVal').innerText = Math.round(15 + (cargaAtual / 200) * 285) + ' Nm';
  if (cargaAtual <= 20) {
    document.getElementById('modoTxt').innerText = 'MODO LIVRE (60 RPM)';
    document.getElementById('modoTxt').style.color = '#00f3ff';
    document.getElementById('rpmVal').innerText = '60 RPM';
    document.getElementById('kersVal').innerText = '15% RECUP.';
  } else if (cargaAtual <= 80) {
    document.getElementById('modoTxt').innerText = 'MODO TRABALHO (35 RPM)';
    document.getElementById('modoTxt').style.color = '#80deea';
    document.getElementById('rpmVal').innerText = '35 RPM';
    document.getElementById('kersVal').innerText = '25% RECUP.';
  } else {
    document.getElementById('modoTxt').innerText = 'MODO GUINDASTE (14 RPM)';
    document.getElementById('modoTxt').style.color = '#ff9d00';
    document.getElementById('rpmVal').innerText = '14 RPM';
    document.getElementById('kersVal').innerText = '35% KERS';
  }
}

function p3d(x, y, z) {
  const rx = x * Math.cos(ang) - z * Math.sin(ang);
  const rz = x * Math.sin(ang) + z * Math.cos(ang);
  const s = 420 / (3.1 + rz);
  return { x: cv.width/2 + rx*s, y: cv.height/2 - (y - 0.78)*s, z: rz };
}

function line(x1,y1,z1, x2,y2,z2, col='#00f3ff', w=1.5, glow=0) {
  const a = p3d(x1,y1,z1), b = p3d(x2,y2,z2);
  cx.save();
  if(glow > 0) { cx.shadowBlur = glow; cx.shadowColor = col; }
  cx.strokeStyle = col; cx.lineWidth = w;
  cx.beginPath(); cx.moveTo(a.x, a.y); cx.lineTo(b.x, b.y); cx.stroke();
  cx.restore();
}

function faceQuad(p1, p2, p3, p4, fill, edge) {
  cx.fillStyle = fill; cx.strokeStyle = edge; cx.lineWidth = 1.2;
  cx.beginPath();
  cx.moveTo(p1.x, p1.y); cx.lineTo(p2.x, p2.y); cx.lineTo(p3.x, p3.y); cx.lineTo(p4.x, p4.y);
  cx.closePath(); cx.fill(); cx.stroke();
}

// Bloco 3D Solido Opaco (sem listas de indices, 100% garantido)
function blocoSolido(x, y, z, w, h, d, fill='#1b2e40', edge='#00f3ff') {
  const hw=w/2, hh=h/2, hd=d/2;
  const v0 = p3d(x-hw,y-hh,z-hd), v1 = p3d(x+hw,y-hh,z-hd);
  const v2 = p3d(x+hw,y+hh,z-hd), v3 = p3d(x-hw,y+hh,z-hd);
  const v4 = p3d(x-hw,y-hh,z+hd), v5 = p3d(x+hw,y-hh,z+hd);
  const v6 = p3d(x+hw,y+hh,z+hd), v7 = p3d(x-hw,y+hh,z+hd);

  const lados = [
    { a: v0, b: v1, c: v2, d: v3, z: (v0.z+v1.z+v2.z+v3.z)/4 },
    { a: v4, b: v5, c: v6, d: v7, z: (v4.z+v5.z+v6.z+v7.z)/4 },
    { a: v0, b: v4, c: v7, d: v3, z: (v0.z+v4.z+v7.z+v3.z)/4 },
    { a: v1, b: v5, c: v6, d: v2, z: (v1.z+v5.z+v6.z+v2.z)/4 },
    { a: v3, b: v2, c: v6, d: v7, z: (v3.z+v2.z+v6.z+v7.z)/4 },
    { a: v0, b: v1, c: v5, d: v4, z: (v0.z+v1.z+v5.z+v4.z)/4 }
  ];
  lados.sort((m, n) => n.z - m.z);

  cx.save();
  lados.forEach(f => faceQuad(f.a, f.b, f.c, f.d, fill, edge));
  cx.restore();
}

function vigaCNC(x1,y1,z1, x2,y2,z2, prof) {
  const dz = prof/2;
  const a1 = p3d(x1,y1,z1-dz), a2 = p3d(x1,y1,z1+dz);
  const b2 = p3d(x2,y2,z2+dz), b1 = p3d(x2,y2,z2-dz);
  cx.save();
  cx.fillStyle = '#1e354a'; cx.strokeStyle = '#00f3ff'; cx.lineWidth = 1.8;
  cx.beginPath(); cx.moveTo(a1.x,a1.y); cx.lineTo(a2.x,a2.y); cx.lineTo(b2.x,b2.y); cx.lineTo(b1.x,b1.y);
  cx.closePath(); cx.fill(); cx.stroke();
  for(let i=1; i<5; i++) {
    const t = i/5, mx = x1+(x2-x1)*t, my = y1+(y2-y1)*t, mz = z1+(z2-z1)*t;
    line(mx, my, mz-dz, mx, my, mz+dz, '#80deea', 1.2);
  }
  cx.restore();
}

function pistao(x1,y1,z1, x2,y2,z2) {
  const mx = (x1+x2)/2, my = (y1+y2)/2, mz = (z1+z2)/2;
  line(x1,y1,z1, mx,my,mz, '#ff9d00', 4.2);
  line(mx,my,mz, x2,y2,z2, '#e0f7fa', 2.0);
}

function cinta(cx0, cy0, cz0, rx, rz, alt) {
  cx.save();
  cx.strokeStyle = '#00f3ff'; cx.lineWidth = 2.0;
  for(let dy=-alt/2; dy<=alt/2; dy+=alt) {
    cx.beginPath();
    for(let i=0; i<=20; i++) {
      const a = (i/20)*6.2832;
      const p = p3d(cx0 + Math.cos(a)*rx, cy0+dy, cz0 + Math.sin(a)*rz);
      if(i===0) cx.moveTo(p.x, p.y); else cx.lineTo(p.x, p.y);
    }
    cx.stroke();
  }
  cx.restore();
}

cv.onmousedown = e => { drag = true; lastX = e.clientX; };
window.onmouseup = () => drag = false;
window.onmousemove = e => { if(drag) { ang += (e.clientX - lastX)*0.012; lastX = e.clientX; } };
