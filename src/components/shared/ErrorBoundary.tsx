import React from 'react'
import { Button } from './Button'

interface State {
  hasError: boolean
  error?: Error
}

interface Props {
  children: React.ReactNode
  fallback?: React.ReactNode
  onReset?: () => void
}

export class ErrorBoundary extends React.Component<Props, State> {
  constructor(props: Props) {
    super(props)
    this.state = { hasError: false }
  }

  static getDerivedStateFromError(error: Error): State {
    return { hasError: true, error }
  }

  componentDidCatch(error: Error, info: React.ErrorInfo) {
    console.error('[ErrorBoundary] Caught error:', error, info)
  }

  handleReset = () => {
    this.setState({ hasError: false, error: undefined })
    this.props.onReset?.()
  }

  render() {
    if (!this.state.hasError) return this.props.children
    if (this.props.fallback) return this.props.fallback

    return (
      <div className="flex flex-col items-center justify-center h-full gap-6 p-8 text-center">
        <div className="text-4xl text-gray-600">⚠</div>
        <div>
          <p className="text-sm text-gray-300 mb-1">Something went wrong</p>
          <p className="text-xs text-gray-600 font-mono max-w-sm break-all">
            {this.state.error?.message ?? 'Unknown error'}
          </p>
        </div>
        <Button variant="secondary" size="sm" onClick={this.handleReset}>
          Try again
        </Button>
      </div>
    )
  }
}
