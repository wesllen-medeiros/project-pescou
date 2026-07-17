export function useSidebar() {
  const aberta = useState('sidebar-aberta', () => true)

  function alternarSidebar() {
    aberta.value = !aberta.value
  }

  return {
    aberta,
    alternarSidebar,
  }
}
