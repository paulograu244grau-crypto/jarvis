const cv = document.getElementById('holo');
const cx = cv.getContext('2d');
let ang = 0.4, girar = true, drag = false, lastX = 0, cargaAtual = 0, pulso = 0;
let testarMov = false, faseMov = 0, comOperador = true, modo2D = false;
let explosao = 0, montando = false;

function resize() { cv.width = cv.parentElement.clientWidth; cv.height = cv.parentElement.clientHeight; }
window.onresize = resize; resize();

function setOperador(estado) {
  comOperador = estado;
  if (modo2D) alternar2D();
  document.getElementById('bVestido').className = estado ? 'active' : '';
  document.getElementById('bChassi').className = !estado ? 'active' : '';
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
  const s = 395 / (3.15 + rz);
  return { x: cv.width/2 + rx*s, y: cv.height/2 - (y - 0.78)*s };
}

function line(x1,y1,z1, x2,y2,z2, col='#00f3ff', w=1.3, glow=0) {
  const a = p3d(x1,y1,z1), b = p3d(x2,y2,z2);
  cx.save(); if(glow > 0) { cx.shadowBlur = glow; cx.shadowColor = col; }
  cx.strokeStyle = col; cx.lineWidth = w;
  cx.beginPath(); cx.moveTo(a.x, a.y); cx.lineTo(b.x, b.y); cx.stroke(); cx.restore();
}

function ringY(x0, y0, z0, rx, rz, segs, col, w=1.2) {
  cx.save(); cx.strokeStyle = col; cx.lineWidth = w; cx.beginPath();
  for(let i=0; i<=segs; i++) {
    const t = (i/segs) * 6.2832;
    const p = p3d(x0 + Math.cos(t)*rx, y0, z0 + Math.sin(t)*rz);
    if(i===0) cx.moveTo(p.x, p.y); else cx.lineTo(p.x, p.y);
  }
  cx.stroke(); cx.restore();
}

function strut(x1,y1,z1, x2,y2,z2, r, col='#00f3ff') {
  line(x1,y1,z1, x2,y2,z2, col, 2.5, 8);
  line(x1,y1,z1+r, x2,y2,z2+r, 'rgba(0,243,255,0.45)', 1);
  line(x1,y1,z1-r, x2,y2,z2-r, 'rgba(0,243,255,0.45)', 1);
  ringY(x1,y1,z1, r, r, 10, col, 1); ringY(x2,y2,z2, r, r, 10, col, 1);
}

function actuator(x, y, z, r, tag, side) {
  const cor = cargaAtual > 80 ? '#ff3d00' : '#ff9d00';
  cx.save(); cx.shadowBlur = 15 + Math.sin(pulso)*5; cx.shadowColor = cor;
  for(let d=-0.026; d<=0.026; d+=0.052) {
    cx.strokeStyle = cor; cx.lineWidth = 2.2; cx.beginPath();
    for(let i=0; i<=18; i++) {
      const t = (i/18)*6.2832;
      const p = p3d(x+d, y + Math.cos(t)*r, z + Math.sin(t)*r);
      if(i===0) cx.moveTo(p.x, p.y); else cx.lineTo(p.x, p.y);
    }
    cx.stroke();
  }
  const c0 = p3d(x, y, z);
  cx.fillStyle = cor; cx.beginPath(); cx.arc(c0.x, c0.y, 4.5, 0, 6.2832); cx.fill();
  cx.font = 'bold 10px Consolas'; cx.fillText(tag, c0.x + (side * 15), c0.y + 4);
  cx.restore();
}

function desenharHumano(agacha, flex, bracoY) {
  const pele = 'rgba(0, 210, 255, 0.32)';
  const linhaBio = 'rgba(0, 243, 255, 0.22)';
  for(let y=1.37; y<=1.54; y+=0.02) {
    const r = Math.sin(((y-1.37)/0.17)*3.1416) * 0.08;
    ringY(0, y - agacha, 0.01, r, r*1.15, 16, pele, 1.1);
  }
  line(0, 1.37-agacha, 0.09, 0, 1.54-agacha, 0.01, linhaBio, 1);
  ringY(0, 1.34-agacha, 0, 0.05, 0.05, 12, pele, 1);
  for(let ty=0.88; ty<=1.32; ty+=0.045) {
    const larg = 0.12 + (ty - 0.88) * 0.14;
    ringY(0, ty - agacha, 0, larg, 0.085, 18, pele, 1);
  }
  line(-0.14, 1.30-agacha, 0.06, -0.11, 0.88-agacha, 0.06, linhaBio, 1);
  line( 0.14, 1.30-agacha, 0.06,  0.11, 0.88-agacha, 0.06, linhaBio, 1);
  [-1, 1].forEach(d => {
    const yOmb = 1.32 - agacha;
    for(let a=0.22; a<=0.48; a+=0.05) ringY(d*a, yOmb, 0, 0.036, 0.036, 10, pele, 1);
    for(let f=0.52; f<=0.74; f+=0.05) {
      const p = (f-0.50)/0.24;
      ringY(d*(0.50 + (0.24 - flex*0.08)*p), yOmb + bracoY*p, flex*0.16*p, 0.03, 0.03, 10, pele, 1);
    }
    const yJoe = 0.46 - agacha*0.5, zJoe = flex*0.12, yQua = 0.86 - agacha;
    for(let c=0.14; c<=0.44; c+=0.06) ringY(d*0.16, c, zJoe*((c-0.11)/(yJoe-0.11||1)), 0.042, 0.042, 10, pele, 1);
    for(let x=0.50; x<=0.82; x+=0.06) {
      const k = (x-yJoe)/(yQua-yJoe||1);
      ringY(d*0.16, x, zJoe*(1-k), 0.058, 0.058, 12, pele, 1);
    }
  });
}

function loop() {
  cx.clearRect(0, 0, cv.width, cv.height);
  pulso += 0.08;

  if (montando) {
    explosao -= 0.015;
    if (explosao <= 0) { explosao = 0; montando = false; }
  }

  if (testarMov && explosao === 0) faseMov += (cargaAtual > 80 ? 0.025 : 0.07);
  const flex = (testarMov && explosao === 0) ? Math.sin(faseMov) * 0.5 + 0.5 : 0;
  const agacha = flex * 0.14, bracoY = flex * 0.22;

  ringY(0, 0, 0, 0.92, 0.92, 48, 'rgba(0,243,255,0.45)', 1.8);
  ringY(0, 0, 0, 0.65, 0.65, 36, 'rgba(0,243,255,0.25)', 1.2);

  if (comOperador) desenharHumano(agacha, flex, bracoY);

  const offPerna = explosao * 0.28;
  const offBraco = explosao * 0.35;
  const offCostas = explosao * 0.42;
  const offMotor = explosao * 0.18;

  [-0.16, 0.16].forEach(lx => {
    line(lx-0.06, 0.01, -0.09, lx-0.06, 0.01, 0.19, '#80deea', 2.2, 6);
    line(lx+0.06, 0.01, -0.09, lx+0.06, 0.01, 0.19, '#80deea', 2.2, 6);
    line(lx-0.06, 0.01, 0.19, lx+0.06, 0.01, 0.19, '#80deea', 2.2);
    line(lx-0.06, 0.01, -0.09, lx+0.06, 0.01, -0.09, '#80deea', 2.2);
    ringY(lx, 0.11, 0, 0.068, 0.078, 16, '#80deea', 1.6);
  });

  const yJoelho = 0.46 - agacha * 0.5, zJoelho = flex * 0.12, yQuadril = 0.86 - agacha;
  [-1, 1].forEach(d => {
    const dx = d * offPerna;
    strut(d*0.18+dx, 0.11, 0, d*0.21+dx, yJoelho, zJoelho, 0.022);
    ringY(d*0.17+dx, (0.11+yJoelho)/2, zJoelho/2, 0.065, 0.065, 16, '#00f3ff', 1.3);
    strut(d*0.21+dx, yJoelho, zJoelho, d*0.23+dx, yQuadril, 0, 0.026);
    ringY(d*0.18+dx, (yJoelho+yQuadril)/2, zJoelho/2, 0.082, 0.082, 16, '#00f3ff', 1.4);
  });

  ringY(0, yQuadril, -offCostas*0.5, 0.22, 0.13, 24, '#00f3ff', 2.4);
  for(let vy=0.06; vy<=0.48; vy+=0.045) ringY(0, yQuadril+vy, -0.11 - offCostas, 0.046, 0.032, 14, '#00f3ff', 1.6);
  strut(0, yQuadril+0.02, -0.11 - offCostas, 0, yQuadril+0.50, -0.11 - offCostas, 0.02, '#80deea');
  for(let by=0.12; by<=0.44; by+=0.06) ringY(0, yQuadril+by, -0.18 - offCostas*1.3, 0.115, 0.048, 16, '#00e5ff', 1.6);

  const yOmbro = yQuadril + 0.48;
  line(-0.26, yOmbro, -offCostas*0.6, 0.26, yOmbro, -offCostas*0.6, '#00f3ff', 2.2);
  [-1, 1].forEach(d => {
    const bx = d * offBraco;
    ringY(d*0.26+bx, yOmbro, 0, 0.042, 0.042, 14, '#80deea', 1.6);
    strut(d*0.26+bx, yOmbro, 0, d*0.50+bx, yOmbro, 0, 0.018);
    strut(d*0.50+bx, yOmbro, 0, d*(0.74 - flex*0.08)+bx, yOmbro + bracoY, flex*0.16, 0.015);
    ringY(d*(0.76 - flex*0.08)+bx, yOmbro + bracoY, flex*0.16, 0.032, 0.022, 12, '#80deea', 1.6);
  });

  actuator(-0.22 - offPerna - offMotor, yJoelho, zJoelho, 0.055, 'M1-JOELHO', -4.2);
  actuator( 0.22 + offPerna + offMotor, yJoelho, zJoelho, 0.055, 'M2-JOELHO',  1);
  actuator(-0.24 - offPerna - offMotor, yQuadril, 0, 0.062, 'M3-QUADRIL', -4.4);
  actuator( 0.24 + offPerna + offMotor, yQuadril, 0, 0.062, 'M4-QUADRIL',  1);
  actuator(-0.50 - offBraco, yOmbro + offMotor, 0, 0.046, 'M5-COTOVELO', -4.8);
  actuator( 0.50 + offBraco, yOmbro + offMotor, 0, 0.046, 'M6-COTOVELO',  1);

  cx.fillStyle = '#00f3ff'; cx.font = '11px Consolas';
  const statusStr = montando ? 'ACOPLANDO MÓDULOS ESTRUTURAIS...' : (comOperador ? 'MODO: OPERADOR ACOPLADO (1500mm)' : 'MODO: CHASSI EM STANDBY (FREIOS TRAVADOS)');
  cx.fillText(statusStr, 14, 22);
  if (explosao === 0 && !montando) {
    cx.fillStyle = '#00e676';
    cx.fillText('TRAVAS MECÂNICAS: 100% ENCAIXADAS', 14, 38);
  }

  if (girar && !drag) ang += 0.012;
  requestAnimationFrame(loop);
}
loop();

cv.onmousedown = e => { drag = true; lastX = e.clientX; };
window.onmouseup = () => drag = false;
window.onmousemove = e => { if(drag) { ang += (e.clientX - lastX)*0.012; lastX = e.clientX; } };
