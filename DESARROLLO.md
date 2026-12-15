# Hexico para desarrolladores

Cómo correrlo, sus herramientas y qué hace cada archivo. Para conocer el juego, ve el [README](README.md).

## Correrlo

HTML, CSS y JavaScript puro con módulos, sin paso de compilación. Hace falta Python 3 para el servidor local.

```bash
npm start    # http://localhost:5175, sin caché
```

Los módulos no funcionan abriendo el archivo directo (`file://`): usa `npm start`. Three.js (`vendor/`) y las letras (`fonts/`) van dentro del proyecto, así que funciona sin internet.

## Herramientas

Con `npm start` corriendo:

| Comando | Qué hace |
|---|---|
| `node tools/portadas.mjs [CDMX VER …]` | Vuelve a sacar las portadas de los estados (`img/portadas/`) |
| `node tools/shot.mjs URL salida.png [ancho alto] [acciones]` | Captura de pantalla real con Chrome sin ventana |
| `node tools/auditoria.mjs` | Revisa que todas las piezas se dibujen y no pasen de su presupuesto |

## Estructura

| Archivo | Qué hace |
|---|---|
| `js/engine.js` | Las reglas: puntos, mazo, oficios, evoluciones, encargos, retos y estrellas. El dibujo y la interfaz solo leen de aquí |
| `js/island.js` | Una isla en juego: la mano, poner y girar losetas, deshacer y guardado |
| `js/world.js` | Escena 3D, cámara, luz, hora del día, estaciones y animaciones |
| `js/models.js`, `js/styles.js`, `js/ink.js` | Losetas y piezas hechas con código, el estilo acuarela y la línea de tinta |
| `js/estados.js`, `js/estados-reglas.js` | Los 32 estados y el mazo de cada uno |
| `js/<clave>.js` | Rincones y joyas de cada estado, modelados a mano (`cdmx.js`, `yuc.js`, `oax.js`…) |
| `js/mano-kit.js`, `js/grandes.js`, `js/decor-mx.js` | Piezas que comparten varios estados |
| `js/buildings.js`, `js/bld-*.js` | Oficios y sus modelos |
| `js/historias.js` | La historia de cada rincón y cada joya |
| `js/mapa.js`, `js/abiertos.js`, `js/sellos.js` | El mapa, los estados que se abren y los sellos |
| `js/hud.js`, `js/ajustes.js`, `js/intro.js`, `js/tutorial.js` | Interfaz, ajustes, introducción y tutorial |
| `js/libre.js`, `js/mezclador.js` | La isla libre y el mezclador de losetas |
| `js/sfx.js` | Sonidos sintetizados, sin archivos |
| `js/store.js` | Guardado en el navegador, por partida |
