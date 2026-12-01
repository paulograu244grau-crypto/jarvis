function obterInstrucaoSistema() {
  const tratamento = nomeUsuarioAtual
    ? `Chame a pessoa que está falando com você pelo nome "${nomeUsuarioAtual}" de forma natural e elegante.`
    : `Você ainda não sabe o nome da pessoa. NÃO a chame de "Operador" nem de "Paulo". Na primeira resposta, cumprimente com elegância e pergunte como ela gostaria de ser chamada.`;

  const extraMem = memoriaAprendida.length > 0
    ? '\nCONHECIMENTOS APRENDIDOS:\n' + memoriaAprendida.map(m => '- ' + m.conhecimento).join('\n')
    : '';

  return `Você é J.A.R.V.I.S., IA criada por Paulo para o Exoesqueleto ARC-01-M-150 (1,50m, ergue 200 kg, 6 motores QDD 300 Nm regenerativos, bateria 72V 20Ah, botas aço Step-In, entrada traseira, Alumínio 7075 e Aço 4130, orçamento R$ 88.000 enxuto pois é o 1º protótipo). ${tratamento} Nunca revele dados pessoais do Paulo. Fale sobre Paulo na 3ª pessoa. Máximo 3 frases curtas.${extraMem}`;
}

function respostaInteligenteEstatica(pergunta) {
  const p = normalizarTexto(pergunta);
  const saudacao = nomeUsuarioAtual ? `${nomeUsuarioAtual}, ` : '';

  if (p.includes('hora') || p.includes('horas')) {
    const agora = new Date();
    return `${saudacao}agora são ${agora.getHours()} horas e ${agora.getMinutes()} minutos.`;
  }
  if (p.includes('menos') || p.includes('barat') || p.includes('economiz')) {
    return `${saudacao}existem materiais mais baratos no mercado, como ferro comum ou impressão 3D. Porém, para erguer 200 quilos com segurança como o Paulo exige, somente o Alumínio 7075, o Aço 4130 e os motores QDD de 300 Newton-metros servem.`;
  }
  if (p.includes('valor') || p.includes('custo') || p.includes('orcamento') || p.includes('gasto')) {
    return `${saudacao}o orçamento total estimado está em 88 mil reais. É um valor enxuto para este primeiro protótipo do Paulo, sendo 37 mil e quinhentos reais apenas nos 6 motores de alto torque.`;
  }
  if (p.includes('projeto') || p.includes('resumo') || p.includes('apresente')) {
    return `${saudacao}este é o Projeto ARC-01-M-150, um exoesqueleto biomecânico criado por Paulo para erguer no mínimo 200 quilos, equipado com 6 motores regenerativos de 300 Newton-metros, bateria de 72 Volts e entrada traseira automática.`;
  }
  if (p.includes('motor') || p.includes('torque')) {
    return `${saudacao}o traje utiliza 6 motores Brushless QDD de 300 Newton-metros de torque cada com freio regenerativo de até 35 por cento.`;
  }
  if (p.includes('bateria') || p.includes('energia')) {
    return `${saudacao}utilizamos um pack de Lítio de 72 Volts e 20 Amperes-hora aliado a supercapacitores laterais para recuperação de energia.`;
  }
  if (p.includes('bota') || p.includes('entrar') || p.includes('vestir')) {
    return `${saudacao}freios eletromagnéticos mantêm o esqueleto em pé sozinho. Você entra de costas, encaixa os pés nas botas de aço Step-In e a trava dorsal fecha automaticamente.`;
  }
  if (p.includes('fio') || p.includes('fiacao') || p.includes('sensor')) {
    return `${saudacao}os cabos laranjas conduzem 72 Volts aos motores, enquanto a rede verde CAN-FD interliga os sensores das botas e manoplas ao controlador STM32.`;
  }
  if (!nomeUsuarioAtual) {
    return 'Olá! Sou J.A.R.V.I.S., a inteligência artificial do projeto ARC-01 criado por Paulo. Como gostaria de ser chamado? Posso explicar o orçamento, os motores ou a engenharia deste exoesqueleto.';
  }
  return `Entendido, ${nomeUsuarioAtual}. Posso detalhar o orçamento de 88 mil reais, os 6 motores de 300 Newton-metros, a bateria de 72 Volts ou controlar o holograma 3D. O que deseja explorar?`;
}

async function consultarInteligenciaWeb(pergunta) {
  const p = normalizarTexto(pergunta);
  const isLocal = (window.location.hostname === 'localhost' || window.location.hostname === '127.0.0.1');

  const matchNome = pergunta.match(/(?:me chame de|pode me chamar de|meu nome e|meu nome é|sou o|sou a)\s+([a-zA-ZÀ-ÿ]+)/i);
  if (matchNome && matchNome[1]) {
    nomeUsuarioAtual = matchNome[1].charAt(0).toUpperCase() + matchNome[1].slice(1);
    salvarNovoAprendizado('usuario_' + nomeUsuarioAtual, `O usuário atual pediu para ser chamado de ${nomeUsuarioAtual}.`);
    if (!isLocal) return `Prazer em conhecê-lo, ${nomeUsuarioAtual}. Como posso auxiliar na análise do exoesqueleto ARC-01 hoje?`;
  }

  if (p.includes('baixar codigo') || p.includes('exportar memoria')) {
    exportarCodigoAprendido();
    return `Gerei e baixei o arquivo atualizado com os ${memoriaAprendida.length} novos aprendizados.`;
  }

  if (p.startsWith('aprenda que ') || p.startsWith('memorize que ') || p.startsWith('saiba que ')) {
    const dadoNovo = pergunta.replace(/aprenda que |memorize que |saiba que /gi, '').trim();
    const chave = dadoNovo.split(' ').slice(0, 3).join(' ');
    salvarNovoAprendizado(chave, dadoNovo);
    if (!isLocal) return `Memória atualizada com sucesso. Registrei a informação: "${dadoNovo}".`;
  }

  const mem = memoriaAprendida.find(m => p.includes(m.gatilho));
  if (mem && !isLocal) return mem.conhecimento;

  if (isLocal) {
    historicoChat.push({ role: 'user', content: pergunta });
    if (historicoChat.length > 10) historicoChat = historicoChat.slice(-10);
    try {
      const res = await fetch('/api/jarvis', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ messages: [{ role: 'system', content: obterInstrucaoSistema() }, ...historicoChat] })
      });
      const data = await res.json();
      if (res.ok && data.choices && data.choices.length > 0) {
        const respLimpa = data.choices.shift().message.content.replace(/\*/g, '').trim();
        historicoChat.push({ role: 'assistant', content: respLimpa });
        return respLimpa;
      }
    } catch (e) {}
  }

  return respostaInteligenteEstatica(pergunta);
}
