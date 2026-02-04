import '../../styles/menu.css'
import { useTransition } from '../components/TransitionContext'

export const Menu = () => {
  const { triggerTransition } = useTransition()

  return (
    <div className="Menu">
      <h1 className="MenuH1">Precios Don Emilio</h1>
      <div className="MenuButtons">
        <button className="MenuButton" onClick={() => triggerTransition('/CambioDePrecios')}>
          Cambio de Precios
        </button>
        <button className="MenuButton" onClick={() => triggerTransition('/OfertasActivas')}>
          Ofertas Activas
        </button>
        <button className="MenuButton" onClick={() => triggerTransition('/generar-cartel')}>
          Generar Cartel
        </button>
      </div>
    </div>
  )
}
