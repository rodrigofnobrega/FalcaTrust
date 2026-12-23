import { useEffect, type RefObject } from 'react'

type AreaVisivel = Pick<VisualViewport, 'height' | 'offsetTop' | 'scale'>

/**
 * A folha encosta no fim da área visível, mas o iOS ainda mostra a página atrás da barra e dos cantos do teclado.
 * A imagem de borda pinta essa faixa com a cor dela sem mudar a caixa nem a rolagem.
 * A área segura fica sob o teclado, então a margem de baixo volta a ser a das laterais.
 */
const BASE_DA_FOLHA = {
  paddingBottom: '20px',
  borderImage: 'linear-gradient(var(--color-fundo) 0 0) 0 0 100% / 0 0 100vh / 0 0 100vh',
}

export const SEM_AJUSTE = { top: '', bottom: '', maxHeight: '', paddingBottom: '', borderImage: '' }

/**
 * Estilo que mantém um elemento fixo dentro do que o teclado deixou à vista, ou `null` quando nada o cobre.
 * No navegador que já redimensiona a página, as duas alturas encolhem juntas e nada é compensado duas vezes.
 */
export function ajusteAoTeclado(alturaDaPagina: number, { height, offsetTop, scale }: AreaVisivel, ehFolha: boolean) {
  // O zoom de pinça também encolhe a área visível, e o diálogo não deve acompanhar.
  if (Math.abs(scale - 1) > 0.01 || alturaDaPagina - height < 1) return null

  return {
    top: `${offsetTop}px`,
    // A porcentagem é da altura em que o navegador posiciona o elemento fixo, que o script não lê com segurança.
    bottom: `calc(100% - ${offsetTop + height}px)`,
    maxHeight: `${height * 0.94}px`,
    ...(ehFolha && BASE_DA_FOLHA),
  }
}

/**
 * Ajusta o diálogo ao teclado virtual e mantém à vista o campo em foco, com rótulo e erro.
 * O Safari do iOS e o Chrome do Android encolhem só a área visível, sem redimensionar a página.
 */
export function useAreaVisivel(ref: RefObject<HTMLDialogElement | null>) {
  useEffect(() => {
    const dialogo = ref.current
    const area = window.visualViewport
    if (!dialogo || !area) return

    // A confirmação é centralizada: não encosta no teclado nem pode esticar até ele.
    const ehFolha = dialogo.getAttribute('role') !== 'alertdialog'

    function ajustar() {
      // Fechando, o diálogo sai de onde está em vez de pular para a base.
      if (!dialogo!.open) return
      const ajuste = ajusteAoTeclado(document.documentElement.clientHeight, area!, ehFolha)
      Object.assign(dialogo!.style, ajuste ?? SEM_AJUSTE)
    }

    function mostrarCampo() {
      const bloco = (document.activeElement as HTMLInputElement | null)?.labels?.[0]?.parentElement
      if (bloco && dialogo!.contains(bloco)) bloco.scrollIntoView({ block: 'nearest' })
    }

    function aoRedimensionar() {
      ajustar()
      mostrarCampo()
    }

    // O erro que acompanha o foco só é desenhado depois dele.
    const aoFocar = () => requestAnimationFrame(mostrarCampo)

    ajustar()
    area.addEventListener('resize', aoRedimensionar)
    // Ao deslizar a área visível só a posição muda. Puxar o campo de volta impediria chegar ao Salvar.
    area.addEventListener('scroll', ajustar)
    dialogo.addEventListener('focusin', aoFocar)
    return () => {
      area.removeEventListener('resize', aoRedimensionar)
      area.removeEventListener('scroll', ajustar)
      dialogo.removeEventListener('focusin', aoFocar)
    }
  }, [ref])
}
