import { useRef, useState, type ChangeEvent } from 'react'
import { exportarDados, importarDados, lerArquivo, type Dados } from '../backup'
import { Aviso } from '../componentes/Aviso'
import { Botao } from '../componentes/Botao'
import { Confirmacao } from '../componentes/Confirmacao'
import { MensagemDeErro } from '../componentes/MensagemDeErro'
import { Presenca } from '../componentes/Presenca'
import { plural } from '../plural'

// Em telas baixas, a mensagem nasceria escondida atrás da navegação.
const trazerParaAVista = (elemento: HTMLElement | null) => elemento?.scrollIntoView({ block: 'center' })

/** Seção de Ajustes que exporta e importa todos os dados. */
export function Backup() {
  const campoArquivo = useRef<HTMLInputElement>(null)
  const confirmacao = useRef<HTMLDialogElement>(null)
  /** Já conferido, à espera da confirmação. */
  const [arquivo, setArquivo] = useState<{ nome: string; dados: Dados }>()
  const [erro, setErro] = useState<string | null>(null)
  const [aviso, setAviso] = useState<{ vez: number; texto?: string }>({ vez: 0 })

  function avisar(texto: string) {
    setAviso(({ vez }) => ({ vez: vez + 1, texto }))
  }

  async function exportar() {
    setErro(null)
    try {
      await exportarDados()
      avisar('Backup gerado. Guarde bem as provas.')
    } catch {
      setErro('O aparelho não deixou gerar o backup. Tente de novo.')
    }
  }

  async function conferir({ target: campo }: ChangeEvent<HTMLInputElement>) {
    const escolhido = campo.files?.[0]
    // Sem limpar, escolher o mesmo arquivo de novo não dispararia o evento.
    campo.value = ''
    if (!escolhido) return

    setErro(null)
    try {
      const resultado = lerArquivo(await escolhido.text())
      if ('erro' in resultado) return setErro(resultado.erro)
      setArquivo({ nome: escolhido.name, dados: resultado.dados })
    } catch {
      setErro('O aparelho não deixou ler esse arquivo. Nada foi alterado. Tente de novo.')
    }
  }

  async function importar(dados: Dados) {
    // Um toque duplo importaria de novo durante a animação de saída.
    if (!confirmacao.current?.open) return
    confirmacao.current.close()

    try {
      await importarDados(dados)
      avisar('Dados importados. O caso foi reaberto.')
    } catch {
      setErro('O aparelho não deixou gravar. Seus dados continuam como estavam: tente de novo.')
    }
  }

  return (
    <>
      <h2 className="mt-8 mb-2 text-secao">Backup</h2>
      <p className="text-rotulo text-pretty text-apoio">
        Tudo fica guardado só neste aparelho. Exporte de vez em quando para as provas não sumirem junto com ele.
      </p>
      <div className="mt-4 flex flex-col gap-2">
        <Botao variante="secundario" onClick={exportar}>
          Exportar dados
        </Botao>
        <Botao variante="secundario" onClick={() => campoArquivo.current?.click()}>
          Importar dados
        </Botao>
        <input ref={campoArquivo} type="file" accept=".json,application/json" hidden onChange={conferir} />
        {/* Nasce com a altura final, para a rolagem alcançar a mensagem inteira. */}
        <Presenca className="abre -mt-2 *:*:mt-2 starting:grid-rows-[1fr]">
          {erro && (
            <div ref={trazerParaAVista}>
              <MensagemDeErro>{erro}</MensagemDeErro>
            </div>
          )}
        </Presenca>
      </div>
      <Aviso {...aviso} />

      {arquivo && (
        <Confirmacao
          ref={confirmacao}
          titulo="Trocar todas as provas?"
          texto={`${arquivo.nome} traz ${descreverDados(arquivo.dados)}. Tudo o que está neste aparelho será apagado e trocado por isso. Não dá para desfazer.`}
          acao="Substituir"
          aoConfirmar={() => importar(arquivo.dados)}
          aoFechar={() => setArquivo(undefined)}
        />
      )}
    </>
  )
}

function descreverDados({ categorias, lancamentos, recorrencias }: Dados): string {
  const partes = [
    plural(lancamentos.length, 'lançamento', 'lançamentos'),
    plural(categorias.length, 'categoria', 'categorias'),
  ]
  return `${partes.join(', ')} e ${plural(recorrencias.length, 'recorrência', 'recorrências')}`
}
