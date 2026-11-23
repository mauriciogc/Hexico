// Registro de los modelos de los estados (a partir de Puebla). Cada estado vive en su archivo
// y aquí se juntan con su clave como prefijo: «pue.catedral», «oax.monteAlban»…
const FACT = {};
export function registrar(clave, fabrica) { FACT[clave] = fabrica; }
export function estadosModels(ctx) {
  const out = {};
  for (const [k, f] of Object.entries(FACT)) for (const [n, fn] of Object.entries(f(ctx))) out[k + '.' + n] = fn;
  return out;
}
