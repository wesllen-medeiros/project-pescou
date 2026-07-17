interface Toast {
  id: number
  mensagem: string
  tipo: 'sucesso' | 'erro' | 'alerta'
}

export function useToast() {
  const toasts = useState<Toast[]>('toasts', () => [])
  let contador = 0

  function exibir(mensagem: string, tipo: Toast['tipo'] = 'sucesso') {
    const id = ++contador
    toasts.value.push({ id, mensagem, tipo })

    setTimeout(() => {
      toasts.value = toasts.value.filter((t) => t.id !== id)
    }, 4000)
  }

  function fechar(id: number) {
    toasts.value = toasts.value.filter((t) => t.id !== id)
  }

  return { toasts, exibir, fechar }
}
