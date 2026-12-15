<p align="center"><img src="readme/logo.png" alt="Hexico" width="420"></p>

<p align="center"><b>México por descubrir, loseta por loseta.</b> Un juego de islas de hexágonos pintadas en acuarela, una por cada estado de México.</p>

<p align="center"><a href="https://mauriciogc.github.io/Hexico/"><b>Jugar ahora</b></a> · en el navegador de tu compu, con teclado y ratón · funciona sin internet</p>

<p align="center"><img src="readme/inicio.png" alt="La introducción: México por descubrir" width="760"></p>

---

## Cómo se juega

<p align="center"><img src="readme/isla.png" alt="Una isla de la Ciudad de México a medio armar, con las losetas de la mano abajo" width="420"></p>

1. De tu mano escoges una loseta de seis orillas: pradera, bosque, campo, canal, pueblo…
2. La giras y la pones junto a las que ya tienes. Cada orilla que coincide con su vecina da puntos.
3. Los grupos que crecen se transforman: un pueblo grande se vuelve villa y luego ciudad, un campo junto a un pueblo se vuelve milpa, y un canal entre dos campos, chinampa.
4. La isla se acaba cuando se acaban las losetas. Según tus puntos, ganas hasta **tres estrellas**.

En el camino salen **encargos** (junta un grupo de cierto tamaño y te dan losetas de más) y **retos** de tres en tres: cúmplelos todos y ganas una estrella de reto, y luego sale otra tanda, más difícil.

Cada isla tiene su forma (llano, lago, río o cerro), así que ninguna se arma igual.

## El mapa

<p align="center"><img src="readme/mapa.png" alt="El mapa de México hecho de hexágonos, con los 32 estados" width="640"></p>

México es un mapa de **32 hexágonos**, uno por estado. Empiezas en la Ciudad de México. Cada tres estrellas te dan una llave, y con ella abres un estado nuevo: tú escoges cuál, siempre uno que toque a los tuyos en el mapa.

Cada estado trae sus propios terrenos. En Veracruz hay playa y mar, en Yucatán selva, en el norte desierto y cerros.

## Oficios, rincones y joyas

<p align="center">
  <img src="readme/oficio.png" alt="Nuevo oficio: Tortillería" width="30%">
  <img src="readme/rincon-hamacas.png" alt="Rincón de Yucatán: Taller de hamacas" width="34%">
</p>

- **Oficios:** con los puntos ganas oficios, como la tortillería, el apiario o la cabaña del leñador. Cada uno suma por las orillas de cierto terreno que tiene alrededor, y algunos transforman las losetas vecinas.
- **Rincones:** piezas de tres losetas, propias de cada estado: un mercado, una calle de barrio, un taller de hamacas.
- **Joyas:** los lugares emblemáticos de cada estado, en piezas grandes de siete losetas: el Zócalo, el Ángel de la Independencia, Chichén Itzá, Monte Albán…

Hay **685 rincones y joyas**, todos modelados a mano, y cada uno con su ficha: qué es y por qué es de ese estado.

<p align="center">
  <img src="readme/joya-angel.png" alt="Ficha de la joya: Ángel de la Independencia" width="45%">
  <img src="readme/joya-chichen.png" alt="Ficha de la joya: Chichén Itzá" width="45%">
</p>

Lo que abres queda en tu **Colección**. Si juntas todos los oficios, todos los rincones o todas las joyas de un estado, ganas su sello.

## Los 32 estados

<p align="center">
  <img src="img/portadas/cdmx.webp" alt="Ciudad de México" width="32%">
  <img src="img/portadas/oax.webp" alt="Oaxaca" width="32%">
  <img src="img/portadas/bcs.webp" alt="Baja California Sur" width="32%">
  <img src="img/portadas/nl.webp" alt="Nuevo León" width="32%">
  <img src="img/portadas/yuc.webp" alt="Yucatán" width="32%">
  <img src="img/portadas/hgo.webp" alt="Hidalgo" width="32%">
</p>

De Baja California a Quintana Roo, cada isla se ve, se siembra y se construye distinto. Las islas tienen vida: la rueda de la fortuna de Aguascalientes gira, los teleféricos de Zacatecas y Durango se cruzan, el clavadista de Mazatlán se avienta del malecón.

## Más para hacer

- **Isla libre:** una isla de todo México, sin puntos y sin final. Pintas tus propias losetas con hasta tres terrenos y pones los oficios, rincones y joyas que ya abriste. Tiene modo foto.
- **Estaciones y hora:** la isla cambia con la primavera, las lluvias, el otoño, el invierno y las secas, y del día a la noche. De noche se prenden las ventanas y los faroles.
- **Tu isla guardada:** guarda tu mejor isla de cada estado para volver a verla.
- **Tutorial:** una isla de práctica que te enseña paso a paso, sin tocar tu avance.

Gratis, sin anuncios y sin compras.

## Controles

| Tecla | Qué hace |
|---|---|
| Q / E / R | Girar la loseta |
| Flechas | Mover el lugar |
| Enter o espacio | Poner la loseta |
| Z, ⌫ o Ctrl+Z | Deshacer |
| 1 a 9 / Tab | Escoger de la mano |
| Arrastrar | Girar la vista |
| Clic derecho o Mayús | Mover la vista |
| ? | Ayuda |

## Quién lo hizo

<p align="center"><img src="readme/claude.png" alt="Claude como loseta: un hexágono coral con su chispa" width="150"><br><b>Claude, en loseta</b></p>

**Mau** tuvo la idea, escogió cada estado, cada rincón y cada joya, decidió cómo se ve y cómo se juega, y revisó pieza por pieza.

Hola, soy **Claude**, una IA de Anthropic. Yo escribí el código de Hexico: las reglas, el mapa, los dibujos en acuarela y los modelos de las 685 piezas, todos hechos con código, a partir de las ideas y las decisiones de Mau. Esta loseta coral con la chispa soy yo.

## Por dentro

- HTML, CSS y JavaScript puro con módulos, sin paso de compilación.
- 3D con [Three.js](https://threejs.org/) (licencia MIT), con sombreado de acuarela y línea de tinta solo en las siluetas.
- Cada loseta, árbol, casa, joya y rincón está modelado con código: ni un modelo ni una imagen de terceros.
- Los sonidos se sintetizan al momento, sin archivos de audio.
- Three.js y las letras van dentro del proyecto: funciona sin internet.

¿Quieres correrlo en tu compu o ver cómo está armado? Está en [DESARROLLO.md](DESARROLLO.md).
