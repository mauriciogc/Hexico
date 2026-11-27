// Fichas con historia: un texto corto y educativo para cada joya y rincón (por qué es parte del estado).
// Lo leen la Colección (ficha de la derecha) y la isla (clic sobre la pieza puesta).
// BORRADOR 26 nov: textos redactados por Claude, pendientes de revisión del usuario.

const H = {
  CDMX: {
    // ---------- joyas ----------
    angel: 'Se inauguró en 1910 para celebrar los cien años de la Independencia. La figura dorada no es un ángel sino una Victoria alada, y al pie de la columna descansan los restos de varios héroes de la Independencia. Se cayó en el sismo de 1957 y la volvieron a armar. Hoy es donde la gente sale a festejar.',
    bellas: 'Se empezó en 1904 y, con la Revolución de por medio, se terminó hasta 1934: por eso es blanco y de mármol por fuera y de otro estilo por dentro. Adentro hay murales de Rivera, Orozco y Siqueiros, y un telón de cristal con los volcanes. Como está sobre lo que era lago, se ha ido hundiendo poco a poco.',
    zocalo: 'Está justo encima del corazón de Tenochtitlan. Se llama «zócalo» porque en el siglo XIX se puso la base de un monumento que nunca se terminó, y el nombre se quedó. La rodean la Catedral, que tardó casi 250 años en construirse, y el Palacio Nacional. Es una de las plazas más grandes del mundo.',
    torre: 'Cuando se terminó, en 1956, era el edificio más alto de América Latina. Está sobre suelo blando de lago y aun así aguantó los grandes sismos de 1957 y 1985, porque se construyó sobre pilotes hundidos muy hondo. Desde su mirador se ve todo el centro.',
    templo: 'Era el centro de Tenochtitlan: dos templos sobre una sola pirámide, uno para Huitzilopochtli, dios de la guerra, y otro para Tláloc, dios de la lluvia. Se construyó siete veces, una capa encima de otra. Se redescubrió en 1978, cuando unos trabajadores de la luz encontraron la gran piedra de la Coyolxauhqui.',
    castillo: 'Chapultepec quiere decir «cerro del chapulín» en náhuatl. El castillo empezó como casa de campo de los virreyes, fue Colegio Militar, ahí pelearon los Niños Héroes en 1847 y luego vivieron el emperador Maximiliano y Carlota. Hoy es el Museo Nacional de Historia.',
    antropologia: 'Se abrió en 1964 y guarda piezas de todas las culturas antiguas de México, como la Piedra del Sol. En su patio está «el paraguas»: un techo enorme sostenido por una sola columna, de la que cae agua como cascada.',
    basilica: 'Según la tradición, en 1531 la Virgen de Guadalupe se le apareció a Juan Diego en el cerro del Tepeyac. La basílica antigua se fue hundiendo e inclinando, así que en 1976 se abrió la nueva, redonda, para que todos vean el altar. Cada 12 de diciembre llegan millones de personas.',
    xochimilco: 'Sus canales son lo que queda de los antiguos lagos del valle. Entre ellos están las chinampas, islas de cultivo que los pueblos antiguos hicieron con lodo y troncos y que siguen dando flores y verduras. Es Patrimonio de la Humanidad desde 1987.',
    hemiciclo: 'Es un monumento de mármol blanco a Benito Juárez, inaugurado en 1910. Está en la Alameda Central, que se abrió en 1592 y es el parque público más antiguo de América.',
    revolucion: 'Iba a ser el Palacio Legislativo de Porfirio Díaz, pero la Revolución detuvo la obra y solo quedó el esqueleto de la cúpula. Años después se convirtió en monumento a la Revolución, y en sus columnas descansan algunos de sus líderes. Hoy se puede subir a su mirador.',
    lagoChapultepec: 'El Bosque de Chapultepec es uno de los parques más grandes dentro de una ciudad. En su lago se rema en lancha desde hace más de cien años, y la Casa del Lago, de principios del siglo XX, hoy es un centro cultural.',
    casaazul: 'Aquí nació y murió Frida Kahlo, la pintora de los autorretratos, y aquí vivió con Diego Rivera. Sus muros azul cobalto la hicieron famosa. Desde 1958 es un museo con sus pinceles, sus vestidos y su jardín.',
    coyotes: 'Coyoacán quiere decir «lugar de coyotes» en náhuatl, y por eso su plaza tiene una fuente con coyotes de bronce. Después de la caída de Tenochtitlan, aquí estuvo el primer gobierno de los españoles. Hoy es un barrio de plazas, cafés y nieves.',
    garibaldi: 'Desde hace casi cien años es la plaza de los mariachis: la gente llega de noche a pedir canciones. El mariachi nació en el occidente de México y en 2011 se reconoció como patrimonio de la humanidad.',
    cu: 'La Biblioteca Central de la UNAM está cubierta por un mural hecho con piedritas de colores traídas de todo México, obra de Juan O’Gorman. Cuenta la historia del país desde los tiempos antiguos. La Ciudad Universitaria es Patrimonio de la Humanidad.',
    estadio: 'Se inauguró en 1966 y es el único estadio que ha tenido partidos de tres Copas del Mundo: 1970, 1986 y 2026. Ahí se jugaron dos finales del Mundial.',
    cuicuilco: 'Es una de las ciudades más antiguas del valle, de hace unos 2,500 años. Su pirámide es redonda, no de escalones. La erupción del volcán Xitle la cubrió de lava, y de esa lava salió el Pedregal del sur de la ciudad.',
    insurgentes: 'La estación es de la Línea 1, la primera del Metro, que se abrió en 1969. Arriba, la glorieta es una plaza redonda y hundida de la que salen pasos a varias calles. Por ahí pasa Insurgentes, la avenida más larga de la ciudad.',
    arenaMexico: 'Se abrió en 1956 en la colonia Doctores y la llaman «la catedral de la lucha libre». Ahí se enfrentan rudos y técnicos con sus máscaras de colores. La lucha libre es patrimonio cultural de la ciudad.',
    morisco: 'Es de hierro y se hizo para el pabellón de México en una feria mundial en Nueva Orleans, en 1884. Luego estuvo en la Alameda Central y desde 1910 vive en la Alameda de Santa María la Ribera, donde se volvió el corazón del barrio.',
    munecas: 'Es una isla entre los canales de Xochimilco. Cuenta la leyenda que su cuidador, don Julián Santana, encontró a una niña ahogada y empezó a colgar muñecas para alejar a los malos espíritus. Hoy hay cientos, y se volvió uno de los lugares más famosos de los canales.',
    // ---------- rincones ----------
    calle: 'En barrios como la Roma o Santa María la Ribera hay calles de casas de dos o tres pisos con balcones de herrería. Arriba, en las azoteas, casi todas tienen tinaco: ahí se guarda el agua para que llegue a toda la casa.',
    vecindad: 'Muchas familias viven alrededor de un mismo patio, con lavaderos y escaleras que se comparten. Nacieron en el Centro, cuando casonas antiguas se dividieron en cuartos. Son tan de la ciudad que salen en muchas películas y programas de tele.',
    avenida: 'Cada primavera la ciudad se pinta de morado: las jacarandas florecen entre marzo y abril. Las trajo de Sudamérica un jardinero japonés, Tatsugoro Matsumoto, y hoy llenan los camellones de las avenidas.',
    glorieta: 'Paseo de la Reforma está hecho de glorietas, cada una con su monumento o su fuente. En ellas se juntan varias avenidas, y los coches dan la vuelta para salir hacia la que quieran.',
    tianguis: 'La palabra viene del náhuatl tianquiztli, mercado. Una vez a la semana se pone en la calle con sus lonas rosas y azules, como los mercados de los mexicas: el de Tlatelolco era tan grande que asombró a los españoles.',
    mercadoFlores: 'En Xochimilco, «el lugar donde se siembran flores», se cultivan flores desde hace siglos. Hay grandes mercados de plantas junto a los canales, y en Día de Muertos el cempasúchil se va en chalupas.',
    pulqueria: 'El pulque sale del maguey y ya lo tomaban los mexicas. Las pulquerías se reconocen por sus fachadas pintadas, sus puertas de vaivén y sus nombres chistosos.',
    jardin: 'Cada barrio tiene su jardín con fuente y bancas. Los domingos llegan el globero y el organillero, que toca un organillo de manivela traído de Alemania hace más de cien años y pasa la gorra para que le den una moneda.',
    trajinera: 'Las trajineras son lanchas planas con un arco de colores donde va pintado su nombre. Antes servían para trajinar, o sea, llevar verduras y flores por los canales; hoy llevan paseantes, música y comida.',
    metro: 'El Metro se abrió en 1969 y cada estación tiene su dibujo para que cualquiera se ubique aunque no sepa leer: un chapulín, un pato, una campana. Afuera, en los paraderos, esperan los micros y los puestos de comida.',
    mercado: 'La ciudad tiene más de trescientos mercados públicos, uno en casi cada colonia. Adentro hay fondas, frutas, jugos, flores y papel picado, y cada puesto tiene su marchante de siempre.',
    kiosko: 'Casi todas las plazas tienen su kiosko al centro, sobre unos escalones. Se hicieron para que la banda tocara los domingos, y alrededor la gente paseaba, platicaba y comía un elote.',
  },
};

export const historiaDe = (state, id) => H[state]?.[id] || '';
