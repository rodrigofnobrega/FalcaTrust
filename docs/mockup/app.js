// Mockup da issue #2: dados fictícios em memória, sem relação com o código em src/.

const $ = (seletor, raiz = document) => raiz.querySelector(seletor)
const $$ = (seletor, raiz = document) => [...raiz.querySelectorAll(seletor)]

// ---------- Ícones ----------

const TRACOS = {
  saida: '<path d="M7 17L17 7M9 7h8v8"/>',
  entrada: '<path d="M17 7L7 17M15 17H7V9"/>',
  esquerda: '<path d="M15 5l-7 7 7 7"/>',
  direita: '<path d="M9 5l7 7-7 7"/>',
  mais: '<path d="M12 5v14M5 12h14"/>',
  fechar: '<path d="M6 6l12 12M18 6L6 18"/>',
  abaixo: '<path d="M6 9l6 6 6-6"/>',
  certo: '<path d="M5 12l5 5 9-10"/>',
  calendario: '<rect x="4" y="5" width="16" height="15" rx="2"/><path d="M4 10h16M8 3v4M16 3v4"/>',
  alerta: '<circle cx="12" cy="12" r="9"/><path d="M12 7.5v5M12 16.2v.1"/>',
  lupa: '<circle cx="10.5" cy="10.5" r="6.5"/><path d="M15.5 15.5L21 21"/>',
  repetir: '<path d="M4 11a8 8 0 0 1 14-4l2 2M20 4v5h-5M20 13a8 8 0 0 1-14 4l-2-2M4 20v-5h5"/>',
  lapis: '<path d="M4 20l1-4L16 5l3 3L8 19zM14 7l3 3"/>',
  resumo: '<path d="M5 20v-9M12 20V4M19 20v-6"/>',
  historico: '<path d="M4 6h16M4 12h16M4 18h10"/>',
  ajustes: '<path d="M4 8h9M19 8h1M4 16h1M11 16h9"/><circle cx="16" cy="8" r="2.5"/><circle cx="8" cy="16" r="2.5"/>',
}
const icone = (nome, tamanho = 22, classe = '') =>
  `<svg class="${classe}" width="${tamanho}" height="${tamanho}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${TRACOS[nome]}</svg>`

// ---------- Datas e dinheiro ----------

const HOJE = new Date(2026, 11, 22)
const paraIso = (d) => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`
const deIso = (iso) => new Date(...iso.split('-').map((n, i) => n - (i === 1)))
const somaDias = (d, n) => new Date(d.getFullYear(), d.getMonth(), d.getDate() + n)
const formataData = (d, opcoes) => new Intl.DateTimeFormat('pt-BR', opcoes).format(d)
const DIA_E_MES = { day: 'numeric', month: 'long' }

const reais = new Intl.NumberFormat('pt-BR', { style: 'currency', currency: 'BRL' })
const formataReais = (centavos) => reais.format(centavos / 100)
const comSinal = (tipo, centavos) => (tipo === 'entrada' ? '+' : '−') + formataReais(centavos)

const escapa = (texto) => texto.replace(/[&<>"]/g, (c) => `&#${c.charCodeAt(0)};`)
const plural = (n, um, varios) => `${n} ${n === 1 ? um : varios}`

// ---------- Dados fictícios ----------

const NOMES = ['Moradia', 'Mercado', 'Transporte', 'Delivery', 'Lazer', 'Saúde', 'Presentes', 'Salário', 'Viagem']
const DEZEMBRO = [
  [22, 'saida', 6290, 'Delivery', 'Só um lanchinho'],
  [22, 'saida', 18745, 'Mercado', 'Compra da semana'],
  [22, 'saida', 2480, 'Transporte', ''],
  [21, 'saida', 9800, 'Lazer', 'Cinema com pipoca de ouro'],
  [21, 'saida', 4120, 'Transporte', 'Corrida na chuva'],
  [20, 'entrada', 15000, 'Presentes', 'Pix da vó'],
  [19, 'saida', 15990, 'Presentes', 'Amigo secreto do trabalho'],
  [18, 'saida', 9630, 'Mercado', 'Só pão e leite'],
  [17, 'saida', 4850, 'Delivery', 'Preguiça de cozinhar'],
  [15, 'saida', 7490, 'Saúde', 'Farmácia'],
  [14, 'saida', 12000, 'Transporte', 'Gasolina'],
  [12, 'saida', 13400, 'Lazer', 'Churrasco na casa do Beto'],
  [11, 'saida', 24315, 'Mercado', 'Compra da semana'],
  [10, 'saida', 18970, 'Moradia', 'Luz e internet'],
  [8, 'saida', 7120, 'Delivery', 'Pizza de terça'],
  [4, 'saida', 31260, 'Mercado', 'Compra do mês'],
  [3, 'saida', 3560, 'Transporte', ''],
  [2, 'saida', 3390, 'Delivery', 'Café que virou almoço'],
]
const RECORRENCIAS = [
  [5, 'entrada', 520000, 'Salário', 'Pagamento'],
  [5, 'saida', 145000, 'Moradia', 'Aluguel'],
  [10, 'saida', 3990, 'Lazer', 'Streaming que ninguém vê'],
  [31, 'saida', 9990, 'Saúde', 'Academia que eu não vou'],
]

const SALDO_DE_EXEMPLO = 431827

let categorias, lancamentos, recorrencias, proximoId
/** Quanto havia na conta antes de todos os lançamentos, ou null se a pessoa ainda não informou. */
let saldoInicial

const nomeDe = (id) => categorias.find((c) => c.id === id)?.nome ?? ''
const novoId = () => proximoId++

function carregaDados({ vazio = false } = {}) {
  proximoId = 1
  categorias = NOMES.map((nome) => ({ id: novoId(), nome }))
  lancamentos = []
  recorrencias = []
  saldoInicial = null
  if (vazio) return

  const idDe = (nome) => categorias.find((c) => c.nome === nome).id
  const registra = (mes, [dia, tipo, valor, categoria, descricao]) => {
    const ultimoDia = new Date(2026, mes + 1, 0).getDate()
    const data = paraIso(new Date(2026, mes, Math.min(dia, ultimoDia)))
    if (data <= paraIso(HOJE)) lancamentos.push({ id: novoId(), tipo, valor, data, categoriaId: idDe(categoria), descricao })
  }
  recorrencias = RECORRENCIAS.map(([diaDoMes, tipo, valor, categoria, descricao]) => ({
    id: novoId(), tipo, valor, categoriaId: idDe(categoria), descricao, diaDoMes,
  }))
  for (let mes = 0; mes < 12; mes++) RECORRENCIAS.forEach((r) => registra(mes, r))
  // Os meses anteriores repetem parte de dezembro com valores variados, para o ano ter o que mostrar.
  for (let mes = 0; mes < 11; mes++) {
    DEZEMBRO.filter((_, i) => i % 3 !== mes % 3).forEach(([dia, tipo, valor, categoria], i) => {
      const variacao = 1 + 0.35 * Math.sin(mes * 2.3 + i * 1.7)
      registra(mes, [dia, tipo, Math.round(valor * variacao), categoria, ''])
    })
  }
  DEZEMBRO.toReversed().forEach((l) => registra(11, l))
  saldoInicial = SALDO_DE_EXEMPLO - movimentoAteHoje()
}

// ---------- Componentes ----------

function segmentado(el, valor, aoMudar) {
  const botoes = $$('button', el)
  el.setAttribute('role', 'radiogroup')
  el.style.setProperty('--n', botoes.length)
  el.define = (v) => {
    el.valor = v
    botoes.forEach((b, i) => {
      const marcado = b.dataset.v === v
      b.setAttribute('aria-checked', marcado)
      b.tabIndex = marcado ? 0 : -1
      if (marcado) el.style.setProperty('--i', i)
    })
  }
  const escolhe = (b) => {
    el.define(b.dataset.v)
    aoMudar?.(b.dataset.v)
  }
  botoes.forEach((b, i) => {
    b.type = 'button'
    b.setAttribute('role', 'radio')
    b.onclick = () => escolhe(b)
    b.onkeydown = (e) => {
      const passo = { ArrowRight: 1, ArrowDown: 1, ArrowLeft: -1, ArrowUp: -1 }[e.key]
      if (!passo) return
      e.preventDefault()
      const outro = botoes[(i + passo + botoes.length) % botoes.length]
      escolhe(outro)
      outro.focus()
    }
  })
  el.define(valor)
  return el
}

let contador = 0

/** Botão com aparência de campo que abre um popover. */
function campoSuspenso(host, rotulo, rotuloOculto) {
  const id = `campo${++contador}`
  host.classList.add('campo')
  host.innerHTML = `<span class="${rotuloOculto ? 'so-leitor' : 'rotulo'}" id="${id}-rotulo">${rotulo}</span>
    <button type="button" class="caixa" id="${id}" aria-labelledby="${id}-rotulo ${id}" aria-expanded="false"></button>
    <div class="suspenso" popover></div>`
  const botao = $('.caixa', host)
  const painel = $('.suspenso', host)
  botao.popoverTargetElement = painel
  painel.addEventListener('toggle', (e) => botao.setAttribute('aria-expanded', e.newState === 'open'))
  return { id, botao, painel }
}

/** Abre abaixo do campo, ou acima quando falta espaço. */
function posiciona(painel, botao, altura, largura) {
  const r = botao.getBoundingClientRect()
  const acima = innerHeight - r.bottom < altura + 12 && r.top > innerHeight - r.bottom
  const limite = (v) => Math.max(8, Math.min(v, innerHeight - altura - 8))
  const esquerda = Math.max(8, Math.min(r.left + (r.width - largura) / 2, innerWidth - largura - 8))
  const vertical = acima ? `bottom:${limite(innerHeight - r.top + 6)}px` : `top:${limite(r.bottom + 6)}px`
  painel.style.cssText = `width:${largura}px;left:${esquerda}px;${vertical};--de:${acima ? 8 : -8}px;--origem:${acima ? 'bottom' : 'top'}`
}

function mostraErro(campo, controle, mensagem) {
  $('.erro', campo)?.remove()
  controle.removeAttribute('aria-invalid')
  controle.removeAttribute('aria-describedby')
  if (!mensagem) return
  const p = document.createElement('p')
  p.className = 'erro'
  p.id = `erro${++contador}`
  p.innerHTML = icone('alerta', 18) + `<span>${escapa(mensagem)}</span>`
  campo.append(p)
  controle.setAttribute('aria-invalid', 'true')
  controle.setAttribute('aria-describedby', p.id)
}

function select(host, { rotulo, opcoes, valor = '', semValor = '', rotuloOculto, aoMudar }) {
  const { id, botao, painel } = campoSuspenso(host, rotulo, rotuloOculto)
  let atual = 0
  let busca = ''
  let relogio
  painel.classList.add('opcoes')
  painel.setAttribute('role', 'listbox')
  painel.setAttribute('aria-labelledby', `${id}-rotulo`)
  painel.tabIndex = -1
  botao.setAttribute('aria-haspopup', 'listbox')

  const desenha = () => {
    const escolhida = opcoes.find(([v]) => v === valor)
    botao.innerHTML = `<span class="${escolhida ? '' : 'sem-valor'}">${escapa(escolhida?.[1] ?? semValor)}</span>${icone('abaixo', 20, 'seta')}`
    painel.innerHTML = opcoes
      .map(([v, texto], i) => `<div class="opcao" role="option" id="${id}-${i}" aria-selected="${v === valor}">${escapa(texto)}${icone('certo', 20)}</div>`)
      .join('')
  }
  const marca = (i) => {
    atual = Math.max(0, Math.min(i, opcoes.length - 1))
    $$('.opcao', painel).forEach((o, k) => o.classList.toggle('atual', k === atual))
    painel.setAttribute('aria-activedescendant', `${id}-${atual}`)
    $(`#${id}-${atual}`)?.scrollIntoView({ block: 'nearest' })
  }
  const escolhe = (i) => {
    valor = opcoes[i][0]
    desenha()
    painel.hidePopover()
    botao.focus()
    aoMudar?.(valor)
  }
  const buscaPorTexto = (tecla) => {
    busca += tecla.toLowerCase()
    clearTimeout(relogio)
    relogio = setTimeout(() => (busca = ''), 500)
    const i = opcoes.findIndex(([, texto]) => texto.toLowerCase().startsWith(busca))
    if (i >= 0) marca(i)
  }

  painel.addEventListener('beforetoggle', (e) => {
    if (e.newState === 'open') posiciona(painel, botao, Math.min(280, opcoes.length * 44 + 10), botao.offsetWidth)
  })
  painel.addEventListener('toggle', (e) => {
    if (e.newState !== 'open') return
    painel.focus({ preventScroll: true })
    marca(opcoes.findIndex(([v]) => v === valor))
  })
  painel.onclick = (e) => {
    const opcao = e.target.closest('.opcao')
    if (opcao) escolhe($$('.opcao', painel).indexOf(opcao))
  }
  painel.onpointermove = () => $('.atual', painel)?.classList.remove('atual')
  painel.onkeydown = (e) => {
    const destino = { ArrowDown: atual + 1, ArrowUp: atual - 1, Home: 0, End: opcoes.length - 1 }[e.key]
    if (destino !== undefined) {
      e.preventDefault()
      return marca(destino)
    }
    if (e.key === 'Enter' || (e.key === ' ' && !busca)) {
      e.preventDefault()
      return escolhe(atual)
    }
    if (e.key === 'Tab') return painel.hidePopover()
    if (e.key.length === 1) buscaPorTexto(e.key)
  }
  botao.onkeydown = (e) => {
    if (e.key !== 'ArrowDown' && e.key !== 'ArrowUp') return
    e.preventDefault()
    painel.showPopover()
  }
  desenha()
  return {
    host,
    botao,
    erro: (mensagem) => mostraErro(host, botao, mensagem),
    get valor() { return valor },
    set valor(v) { valor = v; desenha() },
    set opcoes(o) { opcoes = o; desenha() },
  }
}

const NIVEL_DO_RECORTE = { dia: 'dias', semana: 'dias', mes: 'meses', ano: 'anos' }
const ANOS_POR_PAGINA = 12
const domingoDe = (d) => somaDias(d, -d.getDay())
const primeiroAnoDaPagina = (d) => d.getFullYear() - (d.getFullYear() % ANOS_POR_PAGINA)

/** Soma meses sem pular para o mês seguinte quando o dia não existe no destino. */
function somaMeses(d, n) {
  const ultimoDia = new Date(d.getFullYear(), d.getMonth() + n + 1, 0).getDate()
  return new Date(d.getFullYear(), d.getMonth() + n, Math.min(d.getDate(), ultimoDia))
}

/**
 * Painel que escolhe um dia, uma semana, um mês ou um ano.
 * O título sobe de dias para meses e de meses para anos, para chegar rápido a datas distantes.
 */
function seletorDeData(botao, painel, { recorte, valor, aoEscolher }) {
  let foco, nivel
  painel.classList.add('calendario')
  painel.setAttribute('role', 'dialog')
  painel.setAttribute('aria-label', 'Escolher data')
  botao.setAttribute('aria-haspopup', 'dialog')

  const mesmoPeriodo = (a, b, unidade) =>
    ({
      dia: paraIso(a) === paraIso(b),
      semana: paraIso(domingoDe(a)) === paraIso(domingoDe(b)),
      mes: paraIso(a).slice(0, 7) === paraIso(b).slice(0, 7),
      ano: a.getFullYear() === b.getFullYear(),
    })[unidade]

  const celula = (d, unidade, texto, rotulo = '') => {
    const escolhida = mesmoPeriodo(d, valor(), unidade === 'dia' ? recorte() : unidade)
    const atual = mesmoPeriodo(d, HOJE, unidade)
    const vizinho = unidade === 'dia' && !mesmoPeriodo(d, foco, 'mes')
    return `<button type="button" data-d="${paraIso(d)}" tabindex="${mesmoPeriodo(d, foco, unidade) ? 0 : -1}" class="${atual ? 'hoje' : ''} ${vizinho ? 'vizinho' : ''}" aria-pressed="${escolhida}" ${rotulo && `aria-label="${rotulo}"`}>${texto}</button>`
  }

  const celulaDeDia = (d) => {
    // Só a semana mostra dias do mês vizinho, porque ela pode começar em um mês e terminar em outro.
    if (recorte() !== 'semana' && !mesmoPeriodo(d, foco, 'mes')) return '<td></td>'
    const rotulo = recorte() === 'semana' ? `Semana de ${formataData(domingoDe(d), DIA_E_MES)}, dia ${d.getDate()}` : formataData(d, { ...DIA_E_MES, weekday: 'long' })
    return `<td>${celula(d, 'dia', d.getDate(), rotulo)}</td>`
  }

  const NIVEIS = {
    dias: {
      titulo: () => formataData(foco, { month: 'long', year: 'numeric' }),
      acima: 'meses',
      pagina: ['Mês anterior', 'Próximo mês'],
      viraPagina: (n) => somaMeses(foco, n),
      anda: (casas) => somaDias(foco, casas),
      colunas: 7,
      coluna: () => foco.getDay(),
      corpo: () => {
        const primeiro = new Date(foco.getFullYear(), foco.getMonth(), 1)
        const diasNoMes = new Date(foco.getFullYear(), foco.getMonth() + 1, 0).getDate()
        const semanas = Array.from({ length: Math.ceil((primeiro.getDay() + diasNoMes) / 7) }, (_, i) => somaDias(domingoDe(primeiro), i * 7))
        return `<table class="${recorte() === 'semana' ? 'por-semana' : ''}">
          <thead><tr>${['domingo', 'segunda', 'terça', 'quarta', 'quinta', 'sexta', 'sábado'].map((d) => `<th scope="col" abbr="${d}">${d[0].toUpperCase()}</th>`).join('')}</tr></thead>
          <tbody>${semanas.map((s) => `<tr>${[0, 1, 2, 3, 4, 5, 6].map((d) => celulaDeDia(somaDias(s, d))).join('')}</tr>`).join('')}</tbody>
        </table>`
      },
    },
    meses: {
      titulo: () => String(foco.getFullYear()),
      acima: 'anos',
      abaixo: 'dias',
      pagina: ['Ano anterior', 'Próximo ano'],
      viraPagina: (n) => somaMeses(foco, n * 12),
      anda: (casas) => somaMeses(foco, casas),
      colunas: 3,
      coluna: () => foco.getMonth() % 3,
      corpo: () => {
        const meses = Array.from({ length: 12 }, (_, i) => new Date(foco.getFullYear(), i, 1))
        return `<div class="grade">${meses.map((d) => celula(d, 'mes', formataData(d, { month: 'long' }))).join('')}</div>`
      },
    },
    anos: {
      titulo: () => `${primeiroAnoDaPagina(foco)} a ${primeiroAnoDaPagina(foco) + ANOS_POR_PAGINA - 1}`,
      abaixo: 'meses',
      pagina: ['Anos anteriores', 'Próximos anos'],
      viraPagina: (n) => somaMeses(foco, n * 12 * ANOS_POR_PAGINA),
      anda: (casas) => somaMeses(foco, casas * 12),
      colunas: 3,
      coluna: () => (foco.getFullYear() - primeiroAnoDaPagina(foco)) % 3,
      corpo: () => {
        const anos = Array.from({ length: ANOS_POR_PAGINA }, (_, i) => new Date(primeiroAnoDaPagina(foco) + i, 0, 1))
        return `<div class="grade">${anos.map((d) => celula(d, 'ano', d.getFullYear())).join('')}</div>`
      },
    },
  }

  const desenha = () => {
    const { titulo, acima, pagina, corpo } = NIVEIS[nivel]
    const cabecalho = acima
      ? `<button type="button" class="titulo" data-subir aria-label="${titulo()}, escolher ${acima === 'meses' ? 'o mês' : 'o ano'}">${titulo()}${icone('abaixo', 18)}</button>`
      : `<strong>${titulo()}</strong>`
    painel.innerHTML = `<header>
        <button type="button" class="icone" data-pagina="-1" aria-label="${pagina[0]}">${icone('esquerda')}</button>
        ${cabecalho}
        <button type="button" class="icone" data-pagina="1" aria-label="${pagina[1]}">${icone('direita')}</button>
      </header>${corpo()}`
  }
  const focaCelula = () => $('[data-d][tabindex="0"]', painel).focus({ preventScroll: true })
  const mudaNivel = (novo) => {
    nivel = novo
    desenha()
    focaCelula()
  }
  const escolhe = (d) => {
    if (nivel !== NIVEL_DO_RECORTE[recorte()]) {
      // Mantém o dia em foco ao descer de nível, quando ele existe no mês escolhido.
      foco = somaMeses(foco, (d.getFullYear() - foco.getFullYear()) * 12 + (nivel === 'meses' ? d.getMonth() - foco.getMonth() : 0))
      return mudaNivel(NIVEIS[nivel].abaixo)
    }
    painel.hidePopover()
    botao.focus()
    aoEscolher(d)
  }

  painel.addEventListener('beforetoggle', (e) => {
    if (e.newState !== 'open') return
    foco = valor()
    nivel = NIVEL_DO_RECORTE[recorte()]
    desenha()
    posiciona(painel, botao, nivel === 'dias' ? 356 : 286, 320)
  })
  painel.addEventListener('toggle', (e) => {
    if (e.newState === 'open') focaCelula()
  })
  painel.onclick = (e) => {
    const passo = e.target.closest('[data-pagina]')?.dataset.pagina
    const data = e.target.closest('[data-d]')?.dataset.d
    if (e.target.closest('[data-subir]')) return mudaNivel(NIVEIS[nivel].acima)
    if (data) return escolhe(deIso(data))
    if (!passo) return
    foco = NIVEIS[nivel].viraPagina(Number(passo))
    desenha()
    $(`[data-pagina="${passo}"]`, painel).focus()
  }
  painel.onkeydown = (e) => {
    if (!e.target.dataset.d) return
    const { colunas, coluna, anda, viraPagina } = NIVEIS[nivel]
    const casas = { ArrowLeft: -1, ArrowRight: 1, ArrowUp: -colunas, ArrowDown: colunas, Home: -coluna(), End: colunas - 1 - coluna() }[e.key]
    const pagina = { PageUp: -1, PageDown: 1 }[e.key]
    if (casas === undefined && !pagina) return
    e.preventDefault()
    foco = pagina ? viraPagina(pagina) : anda(casas)
    desenha()
    focaCelula()
  }
}

function campoDeData(host, { rotulo, valor, aoMudar }) {
  const { botao, painel } = campoSuspenso(host, rotulo)
  const desenhaBotao = () => {
    const texto = formataData(deIso(valor), { ...DIA_E_MES, year: 'numeric' })
    botao.innerHTML = `<span>${valor === paraIso(HOJE) ? 'Hoje, ' : ''}${texto}</span>${icone('calendario', 20)}`
  }
  seletorDeData(botao, painel, {
    recorte: () => 'dia',
    valor: () => deIso(valor),
    aoEscolher: (d) => {
      valor = paraIso(d)
      desenhaBotao()
      aoMudar?.(valor)
    },
  })
  desenhaBotao()
  return {
    host,
    get valor() { return valor },
    set valor(v) { valor = v; desenhaBotao() },
  }
}

const estadoVazio = (nomeIcone, titulo, texto) =>
  `<div class="vazio">${icone(nomeIcone, 44)}<strong>${titulo}</strong><p>${texto}</p></div>`

let relogioDoAviso
function avisa(mensagem) {
  const aviso = $('.aviso')
  // Fora do diálogo aberto o aviso ficaria atrás dele e não seria lido.
  ;($$('dialog[open]').at(-1) ?? document.body).append(aviso)
  aviso.textContent = mensagem
  aviso.offsetWidth
  aviso.classList.add('visivel')
  clearTimeout(relogioDoAviso)
  relogioDoAviso = setTimeout(() => aviso.classList.remove('visivel'), 2600)
}

// ---------- Navegação ----------

const ABAS = [['resumo', 'Resumo'], ['historico', 'Histórico'], ['ajustes', 'Ajustes']]
const ORDEM = ['resumo', 'historico', 'ajustes', 'categorias', 'recorrencias']
let telaAtual = 'resumo'

function vaiPara(tela, { animado = true } = {}) {
  const troca = () => {
    ORDEM.forEach((t) => ($(`#${t}`).hidden = t !== tela))
    const aba = Math.min(ORDEM.indexOf(tela), 2)
    $$('nav button').forEach((b, i) => (i === aba ? b.setAttribute('aria-current', i === ORDEM.indexOf(tela) ? 'page' : 'true') : b.removeAttribute('aria-current')))
    $('nav').style.setProperty('--i', aba)
    $('#lancar').hidden = aba === 2
    scrollTo(0, 0)
    if (animado) $(`#${tela} h1`).focus({ preventScroll: true })
  }
  document.documentElement.style.setProperty('--sentido', ORDEM.indexOf(tela) > ORDEM.indexOf(telaAtual) ? 1 : -1)
  const mudou = tela !== telaAtual
  telaAtual = tela
  if (mudou && animado && document.startViewTransition) document.startViewTransition(troca)
  else troca()
}

// ---------- Resumo ----------

/** Qualquer data dentro do período mostrado. */
let referencia = HOJE

function periodoAtual() {
  const [ano, mes] = [referencia.getFullYear(), referencia.getMonth()]
  const domingo = domingoDe(referencia)
  const sabado = somaDias(domingo, 6)
  const curta = (d) => formataData(d, { day: 'numeric', month: 'short' })
  const outroAno = ano === HOJE.getFullYear() ? '' : ` de ${ano}`
  const hoje = paraIso(referencia) === paraIso(HOJE) ? 'Hoje, ' : ''
  return {
    dia: () => ({ inicio: referencia, fim: referencia, rotulo: hoje + formataData(referencia, DIA_E_MES) + outroAno }),
    semana: () => ({ inicio: domingo, fim: sabado, rotulo: `${curta(domingo)} a ${curta(sabado)}${sabado.getFullYear() === HOJE.getFullYear() ? '' : ` ${sabado.getFullYear()}`}` }),
    mes: () => ({ inicio: new Date(ano, mes, 1), fim: new Date(ano, mes + 1, 0), rotulo: formataData(referencia, { month: 'long', year: 'numeric' }) }),
    ano: () => ({ inicio: new Date(ano, 0, 1), fim: new Date(ano, 11, 31), rotulo: String(ano) }),
  }[$('#recorte').valor]()
}

function mostraPeriodoDe(data) {
  referencia = data
  desenhaResumo()
}

function andaPeriodo(n) {
  const passos = { dia: () => somaDias(referencia, n), semana: () => somaDias(referencia, n * 7), mes: () => somaMeses(referencia, n), ano: () => somaMeses(referencia, n * 12) }
  mostraPeriodoDe(passos[$('#recorte').valor]())
}

const soma = (itens) => itens.reduce((total, l) => total + l.valor, 0)

/** Os algarismos rolam até o novo valor, então os elementos são reaproveitados. */
function rolaAlgarismos(el, centavos) {
  const novos = [...(centavos / 100).toLocaleString('pt-BR', { minimumFractionDigits: 2 })].reverse()
  const antigos = [...el.children].reverse()
  novos.forEach((caractere, i) => {
    let casa = antigos[i]
    const numero = /\d/.test(caractere)
    if (!casa) {
      casa = document.createElement('span')
      if (numero) {
        casa.className = 'algarismo'
        casa.innerHTML = `<span>${[...'0123456789'].map((n) => `<i>${n}</i>`).join('')}</span>`
        casa.style.setProperty('--v', 0)
      } else casa.textContent = caractere
      el.prepend(casa)
      casa.offsetWidth
    }
    if (!numero) return
    casa.style.setProperty('--k', i)
    casa.style.setProperty('--v', caractere)
  })
  antigos.slice(novos.length).forEach((casa) => casa.remove())
}

function desenhaBarras(saidas) {
  const porCategoria = Object.entries(Object.groupBy(saidas, (l) => l.categoriaId))
    .map(([id, itens]) => [nomeDe(Number(id)), soma(itens)])
    .sort((a, b) => b[1] - a[1])
  const barras = $('#barras')
  if (barras.children.length !== porCategoria.length) {
    barras.innerHTML = porCategoria.map(() => '<div class="barra"><span></span><b></b><div><i style="--w: 0%"></i></div></div>').join('')
    barras.offsetWidth
  }
  porCategoria.forEach(([nome, valor], i) => {
    const barra = barras.children[i]
    $('span', barra).textContent = nome
    $('b', barra).textContent = formataReais(valor)
    $('i', barra).style.setProperty('--w', `${(valor / porCategoria[0][1]) * 100}%`)
  })
}

function desenhaEvolucao(saidas, { inicio, fim }) {
  const recorte = $('#recorte').valor
  if (recorte === 'dia') return ($('#evolucao').innerHTML = '')

  const anual = recorte === 'ano'
  const quantidade = anual ? 12 : fim.getDate() - inicio.getDate() + 1
  const datas = Array.from({ length: recorte === 'semana' ? 7 : quantidade }, (_, i) =>
    anual ? new Date(inicio.getFullYear(), i, 1) : somaDias(inicio, i),
  )
  const chave = (iso) => (anual ? iso.slice(0, 7) : iso)
  const totais = datas.map((d) => soma(saidas.filter((l) => chave(l.data) === chave(paraIso(d)))))
  const maior = Math.max(...totais)
  const pior = datas[totais.indexOf(maior)]
  const eixo = (d, i) => ({ semana: 'DSTQQSS'[i], mes: i % 7 === 0 ? i + 1 : '', ano: 'JFMAMJJASOND'[i] })[recorte]
  const frase = `Pior ${anual ? 'mês' : 'dia'}: ${formataData(pior, anual ? { month: 'long' } : DIA_E_MES)}, com ${formataReais(maior)}.`
  $('#evolucao').innerHTML = `<h2>Quando foi</h2>
    <p class="apoio">${frase}</p>
    <div class="colunas" role="img" aria-label="Gastos por ${anual ? 'mês' : 'dia'}. ${frase}">${totais.map((t) => `<i style="--h: ${(t / maior) * 100}%"></i>`).join('')}</div>
    <div class="eixo" aria-hidden="true">${datas.map((d, i) => `<span>${eixo(d, i)}</span>`).join('')}</div>`
}

/** Lançamentos com data futura só entram na conta quando o dia chega. */
function movimentoAteHoje() {
  const ateHoje = lancamentos.filter((l) => l.data <= paraIso(HOJE))
  return soma(ateHoje.filter((l) => l.tipo === 'entrada')) - soma(ateHoje.filter((l) => l.tipo === 'saida'))
}

const saldoDaConta = () => (saldoInicial ?? 0) + movimentoAteHoje()
const formataSaldo = (centavos) => (centavos < 0 ? '−' : '') + formataReais(Math.abs(centavos))

function desenhaSaldo() {
  const saldo = saldoDaConta()
  $('.total').classList.toggle('longo', Math.abs(saldo) >= 1_000_000)
  $('.total').classList.toggle('negativo', saldo < 0)
  $('#prefixo').textContent = `${saldo < 0 ? '−' : ''}R$\u00a0`
  $('#total-lido').textContent = formataSaldo(saldo)
  rolaAlgarismos($('#algarismos'), Math.abs(saldo))
  $('#informar-saldo').hidden = saldoInicial !== null
  $('#resumo-do-saldo').textContent = saldoInicial === null ? 'Ainda não informado' : formataSaldo(saldo)
}

function desenhaResumo() {
  const periodo = periodoAtual()
  const [inicio, fim] = [paraIso(periodo.inicio), paraIso(periodo.fim)]
  const noPeriodo = lancamentos.filter((l) => l.data >= inicio && l.data <= fim)
  const saidas = noPeriodo.filter((l) => l.tipo === 'saida')
  const entrou = soma(noPeriodo.filter((l) => l.tipo === 'entrada'))
  const sumiu = soma(saidas)
  const saldo = entrou - sumiu
  const movimento = (tipo, valor) => (valor ? icone(tipo, 18) + comSinal(tipo, valor) : formataReais(0))

  $('#periodo').textContent = periodo.rotulo
  $('#entrou').className = entrou ? 'entrada' : ''
  $('#entrou').innerHTML = movimento('entrada', entrou)
  $('#sumiram').className = sumiu ? 'saida' : ''
  $('#sumiram').innerHTML = movimento('saida', sumiu)
  $('#rotulo-saldo').textContent = saldo < 0 ? 'Faltou' : 'Sobrou'
  $('#sobrou').textContent = formataReais(Math.abs(saldo))

  $('#graficos').hidden = !sumiu
  $('#resumo-vazio').innerHTML = sumiu ? '' : vazioDoResumo()
  if (!sumiu) return
  desenhaBarras(saidas)
  desenhaEvolucao(saidas, periodo)
}

const vazioDoResumo = () =>
  lancamentos.length
    ? estadoVazio('lupa', 'Nenhuma falcatrua por aqui', 'Ou você foi santo neste período, ou falta lançar alguma coisa.')
    : estadoVazio('lupa', 'Nenhuma falcatrua ainda', 'Toque em Lançar, registre o primeiro gasto e a investigação começa.')

// ---------- Histórico ----------

let filtroTipo, filtroCategoria

const valorComSeta = ({ tipo, valor }) =>
  `<b class="${tipo}">${icone(tipo, 18)}<span class="so-leitor">${tipo === 'entrada' ? 'Entrada' : 'Saída'}: </span>${comSinal(tipo, valor)}</b>`

function linhaDeLancamento(l, idNovo) {
  const categoria = escapa(nomeDe(l.categoriaId))
  const texto = l.descricao ? `<strong>${escapa(l.descricao)}</strong><small>${categoria}</small>` : `<strong>${categoria}</strong>`
  return `<div class="linha ${l.id === idNovo ? 'nova' : ''}" data-id="${l.id}"><div><button class="item"><span>${texto}</span>${valorComSeta(l)}</button></div></div>`
}

function rotuloDoDia(iso) {
  if (iso === paraIso(HOJE)) return 'Hoje'
  if (iso === paraIso(somaDias(HOJE, -1))) return 'Ontem'
  const outroAno = !iso.startsWith(String(HOJE.getFullYear()))
  return formataData(deIso(iso), outroAno ? { ...DIA_E_MES, year: 'numeric' } : DIA_E_MES)
}

function desenhaHistorico(idNovo) {
  const filtrando = Boolean(filtroTipo.valor || filtroCategoria.valor)
  const encontrados = lancamentos
    .filter((l) => (!filtroTipo.valor || l.tipo === filtroTipo.valor) && (!filtroCategoria.valor || l.categoriaId === filtroCategoria.valor))
    .sort((a, b) => b.data.localeCompare(a.data) || b.id - a.id)

  $('.filtros').hidden = !lancamentos.length
  $('#limpar').hidden = !filtrando
  ;[filtroTipo, filtroCategoria].forEach((f) => f.botao.classList.toggle('ligado', Boolean(f.valor)))

  if (!lancamentos.length) {
    $('#lista').innerHTML = estadoVazio('historico', 'Ficha limpa, por enquanto', 'Tudo o que você lançar aparece aqui, dia por dia. Toque em Lançar para começar.')
    return
  }
  if (!encontrados.length) {
    $('#lista').innerHTML = estadoVazio('lupa', 'Nenhum suspeito encontrado', 'Nada combina com esses filtros. Troque ou limpe um deles.')
    return
  }
  $('#lista').innerHTML = Object.entries(Object.groupBy(encontrados, (l) => l.data))
    .map(([data, itens]) => `<h2 class="dia">${rotuloDoDia(data)}</h2>${itens.map((l) => linhaDeLancamento(l, idNovo)).join('')}`)
    .join('')
}

function limpaFiltros() {
  filtroTipo.valor = ''
  filtroCategoria.valor = ''
  desenhaHistorico()
}

// ---------- Ajustes ----------

function usoDe(categoriaId) {
  const conta = (itens) => itens.filter((i) => i.categoriaId === categoriaId).length
  const partes = []
  if (conta(lancamentos)) partes.push(plural(conta(lancamentos), 'lançamento', 'lançamentos'))
  if (conta(recorrencias)) partes.push(plural(conta(recorrencias), 'recorrência', 'recorrências'))
  return partes.join(' e ')
}

const categoriasEmOrdem = () => categorias.toSorted((a, b) => a.nome.localeCompare(b.nome, 'pt-BR'))
const opcoesDeCategoria = (exceto) => categoriasEmOrdem().filter((c) => c.id !== exceto).map((c) => [c.id, c.nome])

function desenhaAjustes() {
  $('#conta-categorias').textContent = plural(categorias.length, 'cadastrada', 'cadastradas')
  $('#conta-recorrencias').textContent = recorrencias.length ? plural(recorrencias.length, 'ativa', 'ativas') : 'Nada se repete'
  $('#lista-categorias').innerHTML = categoriasEmOrdem()
    .map((c) => `<button class="item" data-id="${c.id}"><span><strong>${escapa(c.nome)}</strong><small>${usoDe(c.id) || 'Sem uso'}</small></span>${icone('lapis', 20)}</button>`)
    .join('')

  $('#dica-recorrencias').hidden = !recorrencias.length
  $('#lista-recorrencias').innerHTML = recorrencias.length
    ? recorrencias
        .toSorted((a, b) => a.diaDoMes - b.diaDoMes)
        .map((r) => `<button class="item" data-id="${r.id}"><span><strong>${escapa(r.descricao || nomeDe(r.categoriaId))}</strong><small>Todo dia ${r.diaDoMes}${r.descricao ? `, ${escapa(nomeDe(r.categoriaId))}` : ''}</small></span>${valorComSeta(r)}</button>`)
        .join('')
    : estadoVazio('repetir', 'Nada se repete por aqui', 'Aluguel, salário, aquela assinatura esquecida: ligue "Repetir todo mês" ao lançar.')
}

function desenhaTudo(idNovo) {
  filtroCategoria.opcoes = [['', 'Categorias'], ...opcoesDeCategoria()]
  campoCategoria.opcoes = opcoesDeCategoria()
  desenhaSaldo()
  desenhaResumo()
  desenhaHistorico(idNovo)
  desenhaAjustes()
}

function exporta() {
  avisa('Backup gerado. Guarde bem as provas.')
}

/** No app, o seletor de arquivos abre antes. Aqui o arquivo é sempre este. */
function importa() {
  mostraErro($('.empilhados'), $('#importar'))
  pedeConfirmacao({
    titulo: 'Trocar todas as provas?',
    texto: `Tudo o que está neste aparelho (${plural(lancamentos.length, 'lançamento', 'lançamentos')}, ${plural(categorias.length, 'categoria', 'categorias')} e ${plural(recorrencias.length, 'recorrência', 'recorrências')}) será substituído pelo arquivo falcatrust-2026-12-01.json. Não dá para desfazer.`,
    acao: 'Substituir',
    aoConfirmar: () => avisa('Dados importados. O caso foi reaberto.'),
  })
}

function mostraArquivoInvalido() {
  mostraErro($('.empilhados'), $('#importar'), 'Esse arquivo não cola: não é um backup do FalcaTrust. Nada foi alterado. Escolha um JSON exportado por aqui.')
  $('.empilhados').scrollIntoView({ block: 'center' })
}

// ---------- Confirmação ----------

let aoConfirmar

function pedeConfirmacao({ titulo, texto, acao, aoConfirmar: acaoConfirmada, destinos }) {
  $('#titulo-confirma').textContent = titulo
  $('#texto-confirma').textContent = texto
  $('#confirmar').textContent = acao
  $('#campo-destino').hidden = !destinos
  if (destinos) {
    campoDestino.opcoes = destinos
    campoDestino.valor = ''
    campoDestino.erro()
  }
  aoConfirmar = acaoConfirmada
  $('#confirma').showModal()
  $('#cancelar').focus()
}

function confirma() {
  if (!$('#campo-destino').hidden && !campoDestino.valor) {
    campoDestino.erro('Alguém tem que assumir. Escolha uma categoria.')
    campoDestino.botao.focus()
    return
  }
  $$('dialog[open]').forEach((d) => d.close())
  aoConfirmar()
}

// ---------- Folha de lançamento e de recorrência ----------

const folha = $('#folha-lancamento')
let editado = null
let modoRecorrencia = false

const centavosDe = (campo) => Math.min(Number(campo.value.replace(/\D/g, '')), 99_999_999_999)
const centavosDigitados = () => centavosDe($('#valor'))
const repete = () => $('#repetir').getAttribute('aria-checked') === 'true'

function atualizaDicaDeRepeticao() {
  const dia = modoRecorrencia ? campoDia.valor : deIso(campoData.valor).getDate()
  const mesesCurtos = dia > 28 ? ' Nos meses mais curtos, cai no último dia.' : ''
  $('#dica-repetir').textContent = modoRecorrencia
    ? `Vale só para os próximos. O que já foi lançado fica como está.${mesesCurtos}`
    : repete() ? `Todo dia ${dia}, até você mandar parar em Ajustes.${mesesCurtos}` : ''
}

function preencheFolha(item, { recorrencia = false, data = paraIso(HOJE) } = {}) {
  editado = item ?? null
  modoRecorrencia = recorrencia
  $('#titulo-lancamento').textContent = recorrencia ? 'Editar recorrência' : item ? 'Editar lançamento' : 'Novo lançamento'
  $('#tipo').define(item?.tipo ?? 'saida')
  $('#valor').value = formataReais(item?.valor ?? 0)
  campoCategoria.valor = item?.categoriaId ?? ''
  campoData.valor = item?.data ?? data
  campoDia.valor = item?.diaDoMes ?? 1
  $('#descricao').value = item?.descricao ?? ''
  $('#repetir').setAttribute('aria-checked', 'false')
  $('#campo-data').hidden = recorrencia
  $('#campo-dia').hidden = !recorrencia
  $('#repetir').hidden = Boolean(item)
  $('#salvar-outro').hidden = Boolean(item)
  $('#excluir-lancamento').hidden = !item
  $('#excluir-lancamento').textContent = recorrencia ? 'Excluir recorrência' : 'Excluir lançamento'
  mostraErro($('#campo-valor'), $('#valor'))
  campoCategoria.erro()
  atualizaDicaDeRepeticao()
}

function abreFolha(item, opcoes) {
  preencheFolha(item, opcoes)
  folha.showModal()
  folha.scrollTop = 0
  $('#valor').focus()
}

function validaFolha() {
  const semValor = !centavosDigitados()
  const semCategoria = !campoCategoria.valor
  mostraErro($('#campo-valor'), $('#valor'), semValor && 'Valor zerado não engana ninguém. Digite quanto foi.')
  campoCategoria.erro(semCategoria && 'Falta o culpado. Escolha uma categoria.')
  if (semValor) $('#valor').focus()
  else if (semCategoria) campoCategoria.botao.focus()
  return !semValor && !semCategoria
}

function salvaFolha() {
  const comum = {
    id: editado?.id ?? novoId(),
    tipo: $('#tipo').valor,
    valor: centavosDigitados(),
    categoriaId: campoCategoria.valor,
    descricao: $('#descricao').value.trim(),
  }
  const troca = (lista, item) => [...lista.filter((i) => i.id !== item.id), item]
  if (modoRecorrencia) recorrencias = troca(recorrencias, { ...comum, diaDoMes: campoDia.valor })
  else lancamentos = troca(lancamentos, { ...comum, data: campoData.valor })
  if (repete()) recorrencias.push({ ...comum, id: novoId(), diaDoMes: deIso(campoData.valor).getDate() })
  desenhaTudo(comum.id)
}

function mensagemDeSalvo() {
  if (editado) return 'Versão dos fatos atualizada.'
  if (repete()) return 'Falcatrua registrada. Mês que vem tem mais.'
  return $('#tipo').valor === 'entrada' ? 'Dinheiro na conta. Por enquanto.' : 'Falcatrua registrada.'
}

function excluiEditado() {
  const { id, valor, tipo } = editado
  const nome = editado.descricao || nomeDe(editado.categoriaId)
  if (modoRecorrencia) {
    return pedeConfirmacao({
      titulo: 'Encerrar o esquema?',
      texto: `${nome}, de ${formataReais(valor)}, não será mais lançado todo mês. O que já foi lançado continua no Histórico.`,
      acao: 'Excluir',
      aoConfirmar: () => {
        recorrencias = recorrencias.filter((r) => r.id !== id)
        desenhaTudo()
        avisa('Recorrência excluída.')
      },
    })
  }
  pedeConfirmacao({
    titulo: 'Apagar as provas?',
    texto: `${nome}, ${tipo === 'entrada' ? 'entrada' : 'saída'} de ${formataReais(valor)}, será excluído. Não dá para desfazer.`,
    acao: 'Excluir',
    aoConfirmar: () => {
      $(`#lista [data-id="${id}"]`)?.classList.add('some')
      lancamentos = lancamentos.filter((l) => l.id !== id)
      setTimeout(desenhaTudo, 240)
      avisa('Lançamento excluído.')
    },
  })
}

// ---------- Folha de categoria ----------

const folhaCategoria = $('#folha-categoria')
let categoriaEditada = null

function abreCategoria(categoria) {
  categoriaEditada = categoria ?? null
  $('#titulo-categoria').textContent = categoria ? 'Editar categoria' : 'Nova categoria'
  $('#nome').value = categoria?.nome ?? ''
  $('#excluir-categoria').hidden = !categoria
  mostraErro($('#campo-nome'), $('#nome'))
  folhaCategoria.showModal()
  $('#nome').focus()
}

function erroDoNome(nome) {
  if (!nome) return 'Suspeito sem nome não dá. Escreva um.'
  const repetida = categorias.find((c) => c !== categoriaEditada && c.nome.toLowerCase() === nome.toLowerCase())
  return repetida && `${repetida.nome} já está na lista. Escolha outro nome.`
}

function salvaCategoria() {
  const nome = $('#nome').value.trim()
  const erro = erroDoNome(nome)
  mostraErro($('#campo-nome'), $('#nome'), erro)
  if (erro) return $('#nome').focus()
  if (categoriaEditada) categoriaEditada.nome = nome
  else categorias.push({ id: novoId(), nome })
  folhaCategoria.close()
  desenhaTudo()
  avisa(categoriaEditada ? 'Identidade trocada.' : 'Novo suspeito na lista.')
}

function excluiCategoria() {
  const { id, nome } = categoriaEditada
  if (categorias.length === 1) {
    mostraErro($('#campo-nome'), $('#nome'), 'É a única que restou. Crie outra antes de excluir esta.')
    return
  }
  const uso = usoDe(id)
  pedeConfirmacao({
    titulo: uso ? 'Quem assume a culpa?' : 'Riscar da lista?',
    texto: uso
      ? `${nome} tem ${uso}. Escolha a categoria que fica com tudo. Não dá para desfazer.`
      : `${nome} não está em uso e será excluída. Não dá para desfazer.`,
    acao: 'Excluir',
    destinos: uso && opcoesDeCategoria(id),
    aoConfirmar: () => {
      const passaAdiante = (i) => (i.categoriaId === id ? { ...i, categoriaId: campoDestino.valor } : i)
      lancamentos = lancamentos.map(passaAdiante)
      recorrencias = recorrencias.map(passaAdiante)
      categorias = categorias.filter((c) => c.id !== id)
      if (filtroCategoria.valor === id) filtroCategoria.valor = ''
      desenhaTudo()
      avisa(uso ? `${nome} saiu. ${nomeDe(campoDestino.valor)} assumiu tudo.` : 'Categoria excluída.')
    },
  })
}

// ---------- Folha de saldo ----------

const folhaSaldo = $('#folha-saldo')

function abreSaldo() {
  const saldo = saldoDaConta()
  $('#sinal-saldo').define(saldo < 0 ? 'vermelho' : 'azul')
  $('#valor-saldo').value = formataReais(Math.abs(saldo))
  folhaSaldo.showModal()
  $('#valor-saldo').focus()
}

function salvaSaldo() {
  const informado = centavosDe($('#valor-saldo')) * ($('#sinal-saldo').valor === 'vermelho' ? -1 : 1)
  saldoInicial = informado - movimentoAteHoje()
  folhaSaldo.close()
  desenhaTudo()
  avisa('Saldo acertado. Agora é ficar de olho.')
}

// ---------- Ligações ----------

$('#anterior').innerHTML = icone('esquerda')
$('#seguinte').innerHTML = icone('direita')
$('#abrir-periodo').insertAdjacentHTML('beforeend', icone('abaixo', 18, 'seta'))
$('#lancar').innerHTML = icone('mais') + 'Lançar'
$('#nova-categoria').innerHTML = icone('mais', 20) + 'Nova'
$('#tipo [data-v=saida]').innerHTML = icone('saida', 18) + 'Saiu'
$('#tipo [data-v=entrada]').innerHTML = icone('entrada', 18) + 'Entrou'
$$('[data-voltar]').forEach((b) => (b.innerHTML = icone('esquerda')))
$$('[data-fechar]').forEach((b) => (b.innerHTML = icone('fechar')))
$$('#abrir-saldo, #abrir-categorias, #abrir-recorrencias').forEach((b) => b.insertAdjacentHTML('beforeend', icone('direita', 20)))
$('nav').innerHTML = ABAS.map(([tela, texto]) => `<button data-tela="${tela}">${icone(tela)}${texto}</button>`).join('')

segmentado($('#recorte'), 'mes', () => mostraPeriodoDe(HOJE))
segmentado($('#tema'), 'sistema', aplicaTema)
segmentado($('#tipo'), 'saida')
segmentado($('#sinal-saldo'), 'azul')
filtroTipo = select($('#filtro-tipo'), {
  rotulo: 'Filtrar por tipo', rotuloOculto: true, opcoes: [['', 'Tipos'], ['saida', 'Saídas'], ['entrada', 'Entradas']], aoMudar: () => desenhaHistorico(),
})
filtroCategoria = select($('#filtro-categoria'), { rotulo: 'Filtrar por categoria', rotuloOculto: true, opcoes: [], aoMudar: () => desenhaHistorico() })
const campoCategoria = select($('#campo-categoria'), { rotulo: 'Categoria', opcoes: [], semValor: 'Quem levou?', aoMudar: () => campoCategoria.erro() })
const campoDestino = select($('#campo-destino'), { rotulo: 'Passar para', opcoes: [], semValor: 'Escolha a categoria', aoMudar: () => campoDestino.erro() })
const campoData = campoDeData($('#campo-data'), { rotulo: 'Data', valor: paraIso(HOJE), aoMudar: atualizaDicaDeRepeticao })
const campoDia = select($('#campo-dia'), {
  rotulo: 'Dia do mês', opcoes: Array.from({ length: 31 }, (_, i) => [i + 1, `Dia ${i + 1}`]), valor: 1, aoMudar: atualizaDicaDeRepeticao,
})

$('#painel-periodo').addEventListener('toggle', (e) => $('#abrir-periodo').setAttribute('aria-expanded', e.newState === 'open'))
seletorDeData($('#abrir-periodo'), $('#painel-periodo'), { recorte: () => $('#recorte').valor, valor: () => referencia, aoEscolher: mostraPeriodoDe })

function aplicaTema(tema) {
  document.documentElement.dataset.tema = tema
  $('#tema').define(tema)
}

$('#anterior').onclick = () => andaPeriodo(-1)
$('#seguinte').onclick = () => andaPeriodo(1)
$('#lancar').onclick = () => abreFolha()
$('#limpar').onclick = limpaFiltros
$$('nav button').forEach((b) => (b.onclick = () => vaiPara(b.dataset.tela)))
$('#abrir-categorias').onclick = () => vaiPara('categorias')
$('#abrir-recorrencias').onclick = () => vaiPara('recorrencias')
$$('[data-voltar]').forEach((b) => (b.onclick = () => vaiPara('ajustes')))
$('#exportar').onclick = exporta
$('#importar').onclick = importa
$('#nova-categoria').onclick = () => abreCategoria()

const aoTocarItem = (lista, abre) => {
  $(lista).onclick = (e) => {
    const id = Number(e.target.closest('[data-id]')?.dataset.id)
    if (id) abre(id)
  }
}
aoTocarItem('#lista', (id) => abreFolha(lancamentos.find((l) => l.id === id)))
aoTocarItem('#lista-categorias', (id) => abreCategoria(categorias.find((c) => c.id === id)))
aoTocarItem('#lista-recorrencias', (id) => abreFolha(recorrencias.find((r) => r.id === id), { recorrencia: true }))

$('#valor').oninput = (e) => {
  e.target.value = formataReais(centavosDigitados())
  mostraErro($('#campo-valor'), e.target)
}
$('#valor-saldo').oninput = (e) => (e.target.value = formataReais(centavosDe(e.target)))
$('form', folhaSaldo).onsubmit = (e) => { e.preventDefault(); salvaSaldo() }
$$('#abrir-saldo, #informar-saldo').forEach((b) => (b.onclick = abreSaldo))
$('#nome').oninput = () => mostraErro($('#campo-nome'), $('#nome'))
$('#repetir').onclick = () => {
  $('#repetir').setAttribute('aria-checked', !repete())
  atualizaDicaDeRepeticao()
}
$('form', folha).onsubmit = (e) => {
  e.preventDefault()
  if (!validaFolha()) return
  salvaFolha()
  folha.close()
  avisa(mensagemDeSalvo())
}
$('#salvar-outro').onclick = () => {
  if (!validaFolha()) return
  salvaFolha()
  avisa(mensagemDeSalvo())
  preencheFolha(null, { data: campoData.valor })
  folha.scrollTop = 0
  $('#valor').focus()
}
$('#excluir-lancamento').onclick = excluiEditado
$('form', folhaCategoria).onsubmit = (e) => { e.preventDefault(); salvaCategoria() }
$('#excluir-categoria').onclick = excluiCategoria
$('#cancelar').onclick = () => $('#confirma').close()
$('#confirmar').onclick = confirma
$$('.folha').forEach((d) => {
  $('[data-fechar]', d).onclick = () => d.close()
  // O clique no fundo escurecido chega ao próprio dialog.
  d.onclick = (e) => { if (e.target === d && e.clientY < d.getBoundingClientRect().top) d.close() }
})

// ---------- Cenas da prévia ----------

const lancamentoCom = (descricao) => lancamentos.find((l) => l.descricao === descricao)
const recorrenciaCom = (descricao) => recorrencias.find((r) => r.descricao === descricao)
const categoriaCom = (nome) => categorias.find((c) => c.nome === nome)
const recorte = (valor) => () => { $('#recorte').define(valor); desenhaResumo() }
const escolha = (valor) => () => { recorte(valor)(); $('#painel-periodo').showPopover() }
const semDados = (tela) => ({ tela, vazio: true })

const CENAS = {
  resumo: { tela: 'resumo' },
  'resumo-dia': { tela: 'resumo', monta: recorte('dia') },
  'resumo-semana': { tela: 'resumo', monta: recorte('semana') },
  'resumo-ano': { tela: 'resumo', monta: recorte('ano') },
  'escolher-dia': { tela: 'resumo', monta: escolha('dia') },
  'escolher-semana': { tela: 'resumo', monta: escolha('semana') },
  'escolher-mes': { tela: 'resumo', monta: escolha('mes') },
  'escolher-ano': { tela: 'resumo', monta: escolha('ano') },
  'conta-no-vermelho': { tela: 'resumo', monta: () => { saldoInicial -= SALDO_DE_EXEMPLO + 26435; desenhaTudo() } },
  'resumo-vazio': semDados('resumo'),
  historico: { tela: 'historico' },
  'historico-filtrado': { tela: 'historico', monta: () => { filtroCategoria.valor = categoriaCom('Mercado').id; desenhaHistorico() } },
  'historico-sem-resultado': {
    tela: 'historico',
    monta: () => { filtroTipo.valor = 'entrada'; filtroCategoria.valor = categoriaCom('Mercado').id; desenhaHistorico() },
  },
  'historico-vazio': semDados('historico'),
  lancamento: { tela: 'historico', monta: () => abreFolha() },
  'lancamento-erro': { tela: 'historico', monta: () => { abreFolha(); validaFolha() } },
  'lancamento-recorrente': {
    tela: 'historico',
    monta: () => {
      abreFolha()
      $('#valor').value = formataReais(8990)
      campoCategoria.valor = categoriaCom('Moradia').id
      $('#descricao').value = 'Internet'
      $('#repetir').click()
    },
  },
  'lancamento-edicao': { tela: 'historico', monta: () => abreFolha(lancamentoCom('Só um lanchinho')) },
  'lancamento-exclusao': { tela: 'historico', monta: () => { abreFolha(lancamentoCom('Só um lanchinho')); excluiEditado() } },
  ajustes: { tela: 'ajustes' },
  saldo: { tela: 'ajustes', monta: abreSaldo },
  'importar-confirmacao': { tela: 'ajustes', monta: importa },
  'importar-erro': { tela: 'ajustes', monta: mostraArquivoInvalido },
  categorias: { tela: 'categorias' },
  'categoria-nova': { tela: 'categorias', monta: () => abreCategoria() },
  'categoria-edicao': { tela: 'categorias', monta: () => abreCategoria(categoriaCom('Mercado')) },
  'categoria-erro': { tela: 'categorias', monta: () => { abreCategoria(); $('#nome').value = 'mercado'; salvaCategoria() } },
  'categoria-exclusao': { tela: 'categorias', monta: () => { abreCategoria(categoriaCom('Mercado')); excluiCategoria() } },
  recorrencias: { tela: 'recorrencias' },
  'recorrencia-edicao': { tela: 'recorrencias', monta: () => abreFolha(recorrenciaCom('Academia que eu não vou'), { recorrencia: true }) },
  'recorrencia-exclusao': {
    tela: 'recorrencias',
    monta: () => { abreFolha(recorrenciaCom('Streaming que ninguém vê'), { recorrencia: true }); excluiEditado() },
  },
  'recorrencias-vazio': semDados('recorrencias'),
}

function mostraCena(nome) {
  const { tela, vazio, monta } = CENAS[nome] ?? CENAS.resumo
  $$('.suspenso:popover-open').forEach((s) => s.hidePopover())
  $$('dialog[open]').forEach((d) => d.close())
  mostraErro($('.empilhados'), $('#importar'))
  $('.aviso').classList.remove('visivel')
  carregaDados({ vazio })
  referencia = HOJE
  $('#recorte').define('mes')
  filtroTipo.valor = ''
  filtroCategoria.valor = ''
  desenhaTudo()
  vaiPara(tela, { animado: false })
  monta?.()
}

/** A lista da prévia fica em outro quadro e escolhe a cena pelo endereço. */
function leEndereco() {
  const alvo = location.hash.slice(1)
  if (!alvo) return
  // Limpa o endereço para que a mesma cena possa ser pedida de novo. Vem antes da cena porque volta a página ao topo.
  location.replace('#')
  if (alvo.startsWith('tema-')) aplicaTema(alvo.slice(5))
  else mostraCena(alvo)
}

addEventListener('hashchange', leEndereco)
mostraCena('resumo')
leEndereco()
