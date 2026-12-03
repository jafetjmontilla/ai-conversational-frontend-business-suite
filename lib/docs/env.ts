/** Documentación técnica / de arquitectura: solo en desarrollo. */
export function isDeveloperDocsEnabled(): boolean {
  return process.env.NODE_ENV === "development";
}
