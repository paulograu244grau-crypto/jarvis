let sistemaAtivo = true;
let timerInatividade = null;
let aviso30sJaFoiDado = false;
let historicoChat = [];
let nomeUsuarioAtual = '';
let audioAtual = null;

let memoriaAprendida = JSON.parse(localStorage.getItem('jarvis_memoria_paulo') || '[]');

function salvarNovoAprendizado(gatilho, conhecimento) {
  const limpo = normalizarTexto(gatilho);
  if (!limpo || memoriaAprendida.some(m => m.gatilho === limpo)) return;
  memoriaAprendida.push({ gatilho: limpo, conhecimento: conhecimento });
  localStorage.setItem('jarvis_memoria_paulo', JSON.stringify(memoriaAprendida));
}

function normalizarTexto(txt) {
  return txt
    .toLowerCase()
    .normalize('NFD').replace(/[\u0300-\u036f]/g, '')
    .replace(/[?!.,]/g, '')
    .replace(/\bprogeto\b|\bproieto\b|\bprgeto\b|\brpogeto\b/g, 'projeto')
    .replace(/\bvaslor\b|\bvalro\b/g, 'valor')
    .replace(/\bgasatndo\b|\bgatsando\b/g, 'gastando')
    .replace(/\bgatsar\b/g, 'gastar')
    .replace(/\bfla\b|\bfalr\b/g, 'falar')
    .trim();
}

async function falarJarvis(texto) {
  if (audioAtual) { audioAtual.pause(); audioAtual = null; }
  if ('speechSynthesis' in window) window.speechSynthesis.cancel();

  const textoNatural = texto
    .replace(/J\.A\.R\.V\.I\.S\./g, 'Jarvis')
    .replace(/ARC-01-M-150/g, 'Arc zero um')
    .replace(/ARC-01/g, 'Arc zero um')
    .replace(/QDD/g, 'Quê Dê Dê')
    .replace(/72V/g, '72 Volts')
    .replace(/20Ah/g, '20 Amperes hora')
    .replace(/Nm/g, 'Newton metros')
    .replace(/[*#_]/g, '');

  const isLocal = (window.location.hostname === 'localhost' || window.location.hostname === '127.0.0.1');
  const urlVoz = isLocal ? '/api/voz' : 'https://vercel.app';

  try {
    const res = await fetch(urlVoz, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ texto: textoNatural })
    });
    if (res.ok) {
      const blob = await res.blob();
      if (blob.size > 100) {
        const url = URL.createObjectURL(blob);
        audioAtual = new Audio(url);
        audioAtual.playbackRate = 1.03;
        await audioAtual.play();
        return;
      }
    }
  } catch (e) {}

  if ('speechSynthesis' in window) {
    const fala = new SpeechSynthesisUtterance(textoNatural);
    fala.lang = 'pt-BR';
    fala.pitch = 0.78;
    window.speechSynthesis.speak(fala);
  }
}

function exportarCodigoAprendido() {
  const conteudo = `const aprendizadosExportados = ${JSON.stringify(memoriaAprendida, null, 2)};`;
  const blob = new Blob([conteudo], { type: 'application/javascript' });
  const link = document.createElement('a');
  link.href = URL.createObjectURL(blob);
  link.download = 'jarvis_memoria_atualizada.js';
  link.click();
}
