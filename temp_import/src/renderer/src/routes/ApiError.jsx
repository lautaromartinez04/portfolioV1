import React from 'react'
import '../styles/apiError.css'
import Logo from '../media/DonEmilio.png'
import { API_URL } from '../config'

export const ApiError = () => {
  return (
    <>
      <div className="apiError-BG">
        <img className="apiError-Logo" src={Logo} alt="" />
        <hr className="apiError-HR" />
        <h1 className="apiError-H1">ESTE SOFTWARE ES SOLO PARA USO PRIVADO</h1>
        <h2 className="apiError-H2">Lo invitamos a desinstalarlo, gracias.</h2>
        <h3 className="apiError-H3">
          En caso contrario se borraran de forma permanente sus datos.
        </h3>
        <p style={{ color: 'white', textAlign: 'center' }}>API URL: {API_URL}</p>
      </div>
      <div className="apiError-Footer">
        <p>Powered By Don Emilio DEV's</p>
      </div>
    </>
  )
}
