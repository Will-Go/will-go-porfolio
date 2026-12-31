"use client";

import { Component, type ReactNode } from "react";

export interface WebGLErrorBoundaryProps {
  children: ReactNode;
  onError: () => void;
}

interface IWebGLErrorBoundaryState {
  failed: boolean;
}

export default class WebGLErrorBoundary extends Component<
  WebGLErrorBoundaryProps,
  IWebGLErrorBoundaryState
> {
  state: IWebGLErrorBoundaryState = { failed: false };

  static getDerivedStateFromError(): IWebGLErrorBoundaryState {
    return { failed: true };
  }

  componentDidCatch() {
    this.props.onError();
  }

  render() {
    if (this.state.failed) return null;
    return this.props.children;
  }
}
