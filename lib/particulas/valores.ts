export const DURACION_INTRO = 1.6; // s

// Ola
export const COLUMNAS_OLA = 150;
export const FILAS_OLA = 64;

// Imagen del primer proyecto
export const DISOLUCION = 2.2; // 1/s, al aparecer la imagen real
export const APARICION = 10; // 1/s, al cambiar de proyecto
export const ESPERA_CAMBIO = 0.15; // s entre que aparecen y empiezan a moverse
export const NUBE_CAMBIO = 160; // px que se abren al pasar de una imagen a otra

// Hilo de "Cómo trabajo"
export const PUNTOS_LINEA = 1300;
export const PUNTOS_NUDO = 170; // por nudo; algunos forman el centro, que se enciende cuando llega el trazo
export const GROSOR_HILO = 2.5; // px
export const ONDA_HILO = 1.5; // px que ondula la línea

// Polvo (después de Proyectos)
export const PARTE_POLVO = 0.35; // proporción de puntos que se ven
export const BRILLO_POLVO = 0.32; // brillo máximo
export const PARALAJE_POLVO = 0.35; // cuánto se corren con el scroll los más cercanos (1 = como la página)

// Rastro del mouse fuera de la cara
export const RASTRO = 12; // puntos del rastro
export const PASO_RASTRO = 14; // px que tiene que moverse el cursor para sumar un punto
export const VIDA_RASTRO = 2.2; // 1/s
export const EMPUJE_RASTRO = 26; // px que corre a los puntos que tiene justo encima
export const RADIO_RASTRO = 70; // px de alcance

// Pulso: al hacer clic se abre un hueco en las partículas y se vuelve a cerrar
export const PULSOS = 4; // cuántos puede haber a la vez
export const RADIO_PULSO = 75; // px del hueco en escritorio; en celular se achica como el del mouse
export const RADIO_PULSO_ENVIO = 170; // px, al enviar un mensaje
export const ABRE_PULSO = 0.35; // s
export const CIERRA_PULSO = 1; // s
export const INCLINACION_PULSO = 1.8; // en la ola, que se ve en perspectiva, el hueco se achata (1 = redondo)

// Cantidad de puntos: uno cada PX_POR_PUNTO px² de pantalla, entre un mínimo y un máximo.
export const PX_POR_PUNTO = 68;
export const PUNTOS_MIN = 6500;
export const PUNTOS_MAX = 18000;

// Retrato
export const MARGEN_CARA_CELULAR = 28; // px libres arriba de la foto en celular (la barra va encima)
export const ESCALA_RETRATO = 0.8; // tamaño de la foto en escritorio (1 = toda la altura); el pecho llega al borde de abajo
export const EXTENSION_PECHO = 0.25; // pecho agregado debajo de la foto, en proporción a su alto
export const MARGEN_HOMBROS = 0.18; // cuánto pueden salir los hombros y brazos de cada costado de la foto
export const LADO_MUESTRA = 300; // resolución a la que se lee la foto
export const REALCE_RASGOS = 0.9; // cuánto se marcan cejas, ojos y boca (0 = sin realce)
export const RADIO_REALCE = 0.012; // tamaño del desenfoque que define "rasgo", relativo al lado
export const CURVA_BRILLO = 1.7; // > 1: los puntos se concentran más en lo claro
export const PISO_DENSIDAD = 0.06; // densidad mínima en lo oscuro (pelo) para que no desaparezca
export const INICIO_CAIDA = 0.8; // desde qué altura (0 arriba, 1 abajo, con el pecho agregado) se apaga el pecho
export const TAM_PUNTO_MIN = 0.9; // px, punto más oscuro
export const TAM_PUNTO_MAX = 2.7; // px, punto más claro
export const GRIS_MIN = 0.22; // gris del punto más oscuro (1 = blanco)

// Movimiento en reposo
export const VAIVEN = 1.4; // px que se mece cada punto
export const ONDA = 1.1; // px de una ondulación lenta que recorre toda la cara
export const TITILEO = 0.18; // cuánto varía el brillo de cada punto (0 = nada)

// Mouse (resortes). Los puntos vuelven despacio y sin rebote: el paso del cursor deja una estela.
export const RADIO_MOUSE = 130; // px de alcance en escritorio
export const RADIO_MOUSE_CELULAR = 95;
export const REPULSION = 900; // px/s² con que el cursor aparta los puntos (quieto, los corre ~REPULSION/RIGIDEZ px)
export const ARRASTRE = 1.6; // cuánto se llevan los puntos la velocidad del cursor
export const RIGIDEZ = 22; // fuerza del resorte que los devuelve a su lugar (más bajo = vuelven más lento)
export const AMORTIGUACION = 11; // más bajo = rebotan al volver; desde ~2·√RIGIDEZ vuelven sin pasarse
export const DISPERSION = 0.5; // cuánto varía la fuerza entre puntos (0 = todos igual, borde marcado)
export const TINTE_MOUSE = 1; // 1 = los puntos que corre el cursor se tiñen del acento; 0 = siguen blancos
export const ACENTO = [1.0, 0.353, 0.122]; // #ff5a1f, el --acento de globals.css
