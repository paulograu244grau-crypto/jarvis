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

function obterVozNaturalPT() {
  const vozes = window.speechSynthesis.getVoices();
  const ptVozes = vozes.filter(v => v.lang.toLowerCase().includes('pt'));
  // Prioriza vozes masculinas naturais e ignora vozes femininas padrao (Maria/Francisca)
  const masculinas = ptVozes.filter(v =>
    !v.name.includes('Maria') &&
    !v.name.includes('Francisca') &&
    !v.name.includes('Luciana') &&
    !v.name.includes('Fernanda') &&
    !v.name.includes('Thalita')
  );

  return (
    masculinas.find(v => v.name.includes('Antonio') && v.name.includes('Natural')) ||
    masculinas.find(v => v.name.includes('Antonio')) ||
    masculinas.find(v => v.name.includes('Daniel')) ||
    masculinas.find(v => v.name.includes('Felipe')) ||
    masculinas.find(v => v.name.includes('Tiago')) ||
    masculinas.find(v => v.name.includes('Google')) ||
    ptVozes.shift()
  );
}

if ('speechSynthesis' in window) {
  window.speechSynthesis.getVoices();
  window.speechSynthesis.onvoiceschanged = () => window.speechSynthesis.getVoices();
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

  // No PC local com servidor.js, usa MP3 neural de estudio
  if (window.location.hostname === 'localhost' || window.location.hostname === '127.0.0.1') {
    try {
      const res = await fetch('/api/voz', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ texto: textoNatural })
      });
      if (res.ok) {
        const blob = await res.blob();
        audioAtual = new Audio(URL.createObjectURL(blob));
        audioAtual.playbackRate = 1.04;
        audioAtual.play();
        return;
      }
    } catch (e) {}
  }

  // No GitHub Pages, aplica voz masculina grave e serena
  if ('speechSynthesis' in window) {
    const dispararFala = () => {
      const voz = obterVozNaturalPT();
      const fala = new SpeechSynthesisUtterance(textoNatural);
      fala.lang = 'pt-BR';
      const ehMasculinaNativa = voz && (voz.name.includes('Antonio') || voz.name.includes('Daniel') || voz.name.includes('Felipe'));
      fala.pitch = ehMasculinaNativa ? 0.92 : 0.72; // Ajusta o grave automaticamente se cair em voz padrao
      fala.rate = 1.02;
      if (voz) fala.voice = voz;
      window.speechSynthesis.speak(fala);
    };

    if (window.speechSynthesis.getVoices().length === 0) {
      window.speechSynthesis.onvoiceschanged = dispararFala;
    } else {
      dispararFala();
    }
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
