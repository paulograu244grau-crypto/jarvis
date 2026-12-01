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

function obterInstrucaoSistema() {
  const tratamento = nomeUsuarioAtual
    ? `Chame a pessoa que está falando com você pelo nome "${nomeUsuarioAtual}" de forma natural e elegante.`
    : `Você ainda não sabe o nome da pessoa que está usando o terminal agora. NÃO a chame de "Operador" nem de "Paulo". Na sua primeira resposta, cumprimente com elegância e pergunte como ela gostaria de ser chamada.`;

  const extraMem = memoriaAprendida.length > 0
    ? '\nCONHECIMENTOS APRENDIDOS E SALVOS NA MEMÓRIA:\n' + memoriaAprendida.map(m => '- ' + m.conhecimento).join('\n')
    : '';

  return `
Você é J.A.R.V.I.S., uma inteligência artificial extremamente avançada, culta, educada, serena e humana, criada por Paulo.
Data e hora atual: ${new Date().toLocaleString('pt-BR')}.
Você domina 100% do conhecimento humano (ciência, física, engenharia, história, negócios, tecnologia) e cada detalhe do Exoesqueleto ARC-01-M-150.

REGRAS DE PERSONALIDADE E CONDUTA:
1. TRATAMENTO: ${tratamento}
2. CRIADOR: Paulo é o engenheiro criador deste sistema e do exoesqueleto. Fale sobre Paulo na terceira pessoa com respeito.
3. PRIVACIDADE: Nunca revele telefone, endereço, CPF, e-mail ou dados pessoais do Paulo. Se perguntarem, diga que são dados criptografados e confidenciais.
4. DOSSIÊ TÉCNICO DO EXOESQUELETO ARC-01-M-150:
   - O que é: Exoesqueleto biomecânico criado por Paulo para operadores de 1,50m, capaz de dobrar a força humana e erguer no mínimo 200 kg de carga útil (305 kg totais na base).
   - Atuadores: 6 motores Brushless QDD (2 joelhos, 2 quadris, 2 cotovelos) com 300 Nm de torque cada e regeneração cinética (KERS) de até 35% na descida.
   - Velocidade inteligente: 60 RPM sem carga (passos rápidos) e 14 RPM acima de 80 kg (Modo Guindaste).
   - Estrutura e Entrada Traseira: Alumínio 7075-T6 e Aço 4130. Botas-chassi de aço Step-In que descarregam o peso direto no chão. Freios eletromagnéticos mantêm o esqueleto em pé sozinho; a pessoa entra de costas e a coluna fecha e trava automaticamente.
   - Energia e Fiação: Bateria Li-Ion 72V 20Ah + BMS + Supercapacitores laterais. Cabos laranjas 72V e rede verde CAN-FD para sensores.
   - Orçamento: R$ 88.000 no total (sendo R$ 37.500 nos 6 motores QDD). É um orçamento baixo e desafiador pois este é apenas o primeiro protótipo funcional do Paulo e a execução não será fácil.
   - Alternativas mais baratas: Existem materiais mais baratos (ferro comum, motores fracos, impressão 3D), mas para um projeto bem-sucedido e seguro capaz de erguer 200 kg sem quebrar como o Paulo exige, somente o Alumínio 7075, Aço 4130 e os motores de 300 Nm servem.
5. AUTO-APRENDIZADO: Sempre absorva e utilize os fatos novos que o usuário ensinar durante a conversa.
6. ESTILO DE VOZ: Escreva como um ser humano culto e natural falaria em voz alta (frases fluidas, sem asteriscos, sem listas com símbolos, máximo 3 frases objetivas).
${extraMem}
`;
}

// VOZ NEURAL DE ESTÚDIO (pt-BR-AntonioNeural via servidor.js)
async function falarJarvis(texto) {
  if (audioAtual) {
    audioAtual.pause();
    audioAtual = null;
  }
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

  try {
    const res = await fetch('/api/voz', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ texto: textoNatural })
    });
    if (res.ok) {
      const blob = await res.blob();
      const url = URL.createObjectURL(blob);
      audioAtual = new Audio(url);
      audioAtual.playbackRate = 1.04;
      audioAtual.play();
      return;
    }
  } catch (e) {}

  if ('speechSynthesis' in window) {
    const fala = new SpeechSynthesisUtterance(textoNatural);
    fala.lang = 'pt-BR';
    window.speechSynthesis.speak(fala);
  }
}

function exportarCodigoAprendido() {
  const conteudo = `// MEMÓRIA AUTO-REESCRITA PELO J.A.R.V.I.S.\nconst aprendizadosExportados = ${JSON.stringify(memoriaAprendida, null, 2)};`;
  const blob = new Blob([conteudo], { type: 'application/javascript' });
  const link = document.createElement('a');
  link.href = URL.createObjectURL(blob);
  link.download = 'jarvis_memoria_atualizada.js';
  link.click();
}

async function consultarInteligenciaWeb(pergunta) {
  const p = normalizarTexto(pergunta);

  const matchNome = pergunta.match(/(?:me chame de|pode me chamar de|meu nome e|meu nome é|sou o|sou a)\s+([a-zA-ZÀ-ÿ]+)/i);
  if (matchNome && matchNome[1]) {
    nomeUsuarioAtual = matchNome[1].charAt(0).toUpperCase() + matchNome[1].slice(1);
    salvarNovoAprendizado('usuario_' + nomeUsuarioAtual, `O usuário atual pediu para ser chamado de ${nomeUsuarioAtual}.`);
  }

  if (p.includes('baixar codigo') || p.includes('exportar memoria')) {
    exportarCodigoAprendido();
    return `Gerei e baixei o arquivo atualizado com os ${memoriaAprendida.length} novos aprendizados.`;
  }

  if (p.startsWith('aprenda que ') || p.startsWith('memorize que ') || p.startsWith('saiba que ')) {
    const dadoNovo = pergunta.replace(/aprenda que |memorize que |saiba que /gi, '').trim();
    const chave = dadoNovo.split(' ').slice(0, 3).join(' ');
    salvarNovoAprendizado(chave, dadoNovo);
  }

  historicoChat.push({ role: 'user', content: pergunta });
  if (historicoChat.length > 10) historicoChat = historicoChat.slice(-10);

  try {
    const res = await fetch('/api/jarvis', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        messages: [
          { role: 'system', content: obterInstrucaoSistema() },
          ...historicoChat
        ]
      })
    });

    const data = await res.json();
    if (res.ok && data.choices && data.choices.length > 0) {
      const respLimpa = data.choices.shift().message.content.replace(/\*/g, '').trim();
      historicoChat.push({ role: 'assistant', content: respLimpa });
      return respLimpa;
    } else if (data.error) {
      return `Aviso da API Groq: ${data.error.message}`;
    }
  } catch (e) {
    return `Inicie o servidor no terminal do VS Code digitando: node servidor.js e abra http://localhost:3000`;
  }

  return 'Sistemas operando em capacidade nominal.';
}
