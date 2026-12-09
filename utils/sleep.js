/** Espera alguns segundos (usado nas novas tentativas de conexão) */
export const sleep = (seconds) => new Promise((resolve) => setTimeout(resolve, Number(seconds) * 1000))
