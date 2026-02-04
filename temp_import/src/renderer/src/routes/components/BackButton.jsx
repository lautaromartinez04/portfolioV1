import React from 'react'
import { useTransition } from './TransitionContext'
import '../../styles/backButton.css'

export const BackButton = ({ lugar = '/' }) => {
  const { triggerTransition } = useTransition()

  if (lugar === '-1') {
    lugar = -1
  }

  return (
    <button className="BackButton" onClick={() => triggerTransition(lugar)}>
      <i className="fa-solid fa-arrow-left mr-2"></i>
      Volver
    </button>
  )
}
