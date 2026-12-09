/** Copia un texto al portapapeles (el texto lo arma el servidor). */
export async function copyText(text: string): Promise<void> {
  await navigator.clipboard.writeText(text);
}
