export function getToken(): string | null {
  const match = document.cookie.match(/(?:^|;\s*)auth_token=([^;]*)/)
  return match ? decodeURIComponent(match[1]) : null
}

export function requireAuth(): void {
  if (!getToken()) {
    window.location.href = '/login.html'
  }
}

export function getErrorMessage(err: unknown): string {
  if (err && typeof err === 'object' && 'response' in err) {
    const e = err as { response?: { data?: { error?: string } } }
    return e.response?.data?.error ?? 'Erro desconhecido'
  }
  if (err instanceof Error) return err.message
  return 'Erro desconhecido'
}
