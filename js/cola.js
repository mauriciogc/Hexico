// Cola de presentaciones: todo lo que sale en grande (oficio, rincón, joya, evolución nueva, final de isla) pasa
// por aquí y sale de uno en uno; el siguiente espera a que se cierre el anterior.
let tail = Promise.resolve();
export function enqueue(task) {
  const run = tail.then(() => task()).catch(e => console.warn('presentación', e));
  tail = run;
  return run;
}
