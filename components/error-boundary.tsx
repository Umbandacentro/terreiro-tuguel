"use client"

import { Component, type ReactNode } from "react"

type Props = {
  children: ReactNode
  fallback?: ReactNode
}

type State = {
  temErro: boolean
}

export class ErrorBoundary extends Component<Props, State> {
  constructor(props: Props) {
    super(props)
    this.state = { temErro: false }
  }

  static getDerivedStateFromError(): State {
    return { temErro: true }
  }

  componentDidCatch(error: Error, errorInfo: { componentStack?: string | null }) {
    // Loga no console do navegador (fica visível no Vercel também)
    console.error("[ErrorBoundary] Componente quebrou:", error)
    console.error("[ErrorBoundary] Stack:", errorInfo.componentStack)
  }

  render() {
    if (this.state.temErro) {
      return this.props.fallback ?? null
    }
    return this.props.children
  }
}