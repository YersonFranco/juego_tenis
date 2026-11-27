# 🎾 Marcador de Tenis en Vivo — Explicación completa del código

Este README explica **qué hace cada variable, cada función y cada línea** de `app.js`, y cómo se conecta con `index.html` (qué `id` usa cada cosa, cómo el JS cambia el HTML y cómo el HTML llama al JS).

---

## 1. ¿Qué es este proyecto?

Una página web donde **tú indicas quién gana cada punto** y la página actualiza sola: el marcador, el saque, los sets, las alertas (Break Point, Set Point, Match Point), las estadísticas y el historial.

| Archivo | Para qué sirve |
|---|---|
| `index.html` | La **estructura** de la página (los "cajones" vacíos y los botones). |
| `app.js` | La **lógica** del tenis y el código que **llena** esos cajones. |

Tecnologías usadas por CDN (links en el `<head>`):
- **Tailwind CSS:** da estilos con clases (`bg-green-600`, `rounded`, `p-2`...), sin escribir CSS.
- **SweetAlert2:** ventanas bonitas (`Swal.fire`) para configurar el partido y dar avisos.

**Cómo ejecutarlo:** abre la carpeta en VS Code → clic derecho en `index.html` → *Open with Live Server*. Necesitas internet por los CDN.

---

## 2. La idea central: cómo hablan el HTML y el JS

Piensa en la página como un **tablero con casillas con nombre**:

- El **HTML** pone las casillas y les da un nombre con `id` (por ejemplo `id="tablero"`).
- El **JS** busca la casilla por su nombre con `document.getElementById("tablero")` y **cambia lo que hay dentro**.
- El **HTML también llama al JS**: los botones tienen `onclick="ganarPunto(0, 'normal')"`, que ejecuta la función `ganarPunto` de `app.js`.

```
 Usuario hace clic ──► onclick (HTML) ──► función del JS ──► cambia la variable partido
        ▲                                                           │
        │                                                           ▼
   ve el cambio ◄── HTML actualizado ◄── dibujar() usa getElementById
```

### Las 4 herramientas que usa el JS para tocar el HTML

| Herramienta | Qué hace | Dónde se usa |
|---|---|---|
| `document.getElementById("x")` | Busca el elemento cuyo `id` es `x`. | En todas las funciones `dibujar...` |
| `.textContent = "texto"` | Reemplaza el contenido por **texto plano** (no interpreta HTML). | `info`, `lider`, botones `btnPunto` |
| `.innerHTML = "<b>hola</b>"` | Reemplaza el contenido por **HTML** (sí interpreta las etiquetas). | `tablero`, `alertas`, `barras`, `historial` |
| `.style.display = "none"` / `"block"` | Oculta o muestra un elemento. | `btnAce` y `btnDoble` |

> **Regla clave:** si el `id` del JS no es exactamente igual al del HTML (mayúsculas incluidas), `getElementById` devuelve `null` y la página falla con un error en la consola.

---

## 3. Mapa completo de IDs: HTML ↔ JS

| `id` en el HTML | Elemento | Quién lo modifica en el JS | Cómo lo modifica |
|---|---|---|---|
| `info` | `<p>` bajo el título | `dibujar()` | `textContent` → "A vs B - Mejor de 3 sets" |
| `tablero` | `<table>` | `dibujarTablero()` | `innerHTML` → arma filas y columnas completas |
| `alertas` | `<section>` de badges | `dibujarAlertas()` | `innerHTML` → pone etiquetas Deuce / Break Point / etc. |
| `btnPunto0` | Botón "+ Punto" del Jugador 1 | `dibujarBotones()` | `textContent` → "+ Punto A" |
| `btnPunto1` | Botón "+ Punto" del Jugador 2 | `dibujarBotones()` | `textContent` → "+ Punto B" |
| `btnAce0` / `btnAce1` | Botón Ace de cada jugador | `dibujarBotones()` | `style.display` → solo se ve si ese jugador saca |
| `btnDoble0` / `btnDoble1` | Botón Doble falta del rival | `dibujarBotones()` | `style.display` → solo se ve si ese jugador **no** saca |
| `resumen` | `<aside>` del resumen | `verResumen()` | `scrollIntoView` → lleva la pantalla hasta él |
| `lider` | `<p>` de "Lidera X" | `dibujarResumen()` | `textContent` |
| `barras` | `<div>` de barras comparativas | `dibujarResumen()` | `innerHTML` → crea las 4 barras |
| `historial` | `<ul>` de últimos eventos | `dibujarResumen()` | `innerHTML` → crea los `<li>` |

Además, los `id` `j1`, `j2`, `formato` y `saca` **no están en `index.html`**: los crea el JS dentro de la ventana de SweetAlert2 (`nuevoPartido()`), y luego los lee con `getElementById(...).value`.

### Los `onclick` (HTML → JS)

| Botón en el HTML | Código `onclick` | Función de `app.js` que ejecuta |
|---|---|---|
| + Punto A | `ganarPunto(0, 'normal')` | `ganarPunto(j, tipo)` con `j = 0` |
| ⚡ Ace de A | `ganarPunto(0, 'ace')` | igual, con `tipo = 'ace'` |
| ✖ Doble falta (en el lado de A) | `ganarPunto(0, 'doble')` | igual, con `tipo = 'doble'` |
| + Punto B / Ace B / Doble B | `ganarPunto(1, ...)` | igual, con `j = 1` |
| 📊 Cómo va el partido | `verResumen()` | `verResumen()` |
| ↩ Deshacer | `deshacer()` | `deshacer()` |
| 🔄 Nuevo partido | `nuevoPartido()` | `nuevoPartido()` |

Por eso **los nombres de las funciones no se pueden cambiar** sin cambiar también el HTML.

### Por qué el `<script>` está al final del `<body>`

```html
  <script src="app.js"></script>
</body>
```
El navegador lee el HTML de arriba hacia abajo. Si el script estuviera arriba, se ejecutaría **antes** de que existan los elementos y `getElementById` no los encontraría. Al ponerlo al final, todos los `id` ya existen.

### Estructura del HTML (resumen)

- `<header>`: título y el `<p id="info">`.
- `<main>`: cuadrícula de 3 columnas en pantallas grandes (`lg:grid-cols-3`).
  - Columna izquierda (`lg:col-span-2`): `tablero`, `alertas`, los dos cuadros de botones de punto y la fila de botones (Resumen / Deshacer / Nuevo).
  - Columna derecha: `<aside id="resumen">` con `lider`, `barras` e `historial`.

---

## 4. Variables globales de `app.js`

Son las que están **fuera de las funciones**, así que todas las funciones las pueden usar.

```js
let partido = null;
let copias = [];
const etiquetas = ["0", "15", "30", "40"];
```

| Variable | Tipo | Qué guarda | Por qué `let`/`const` |
|---|---|---|---|
| `partido` | objeto (o `null` al inicio) | **Todo el estado** del partido. | `let`: se reasigna en `crearPartido()` y en `deshacer()`. |
| `copias` | arreglo | Fotos (texto) del `partido` antes de cada punto, para deshacer. | `let`: se reasigna (`copias = []`) al crear un partido nuevo. |
| `etiquetas` | arreglo | Los textos de los puntos: posición 0 → "0", 1 → "15", 2 → "30", 3 → "40". | `const`: nunca cambia. |

### El objeto `partido`, propiedad por propiedad

Casi todo son **arreglos de 2 posiciones**: posición `0` = Jugador 1, posición `1` = Jugador 2.

| Propiedad | Valor inicial | Qué significa | Qué cambia en el HTML |
|---|---|---|---|
| `nombres` | `[nombre1, nombre2]` | Nombres de los jugadores. | Tablero, botones, resumen, `info`. |
| `formato` | `3` o `5` | Mejor de 3 o 5 sets. | Texto de `info`. |
| `setsParaGanar` | `2` o `3` | Sets necesarios para ganar el partido. | Define cuándo aparece "Campeón" y el Match Point. |
| `saque` | `0` o `1` | Quién saca ahora. | 🎾 en el tablero y qué botones (Ace/Doble) se ven. |
| `puntos` | `[0, 0]` | Puntos del juego actual (0, 1, 2, 3...). Se traducen a 0/15/30/40/AD. | Columna "Juego" del tablero. |
| `juegos` | `[0, 0]` | Juegos del set actual. | Columna del set en curso. |
| `sets` | `[]` | Sets terminados, ej. `[[6,4],[3,6]]`. | Una columna "Set N" por cada set terminado. |
| `setsGanados` | `[0, 0]` | Cuántos sets lleva cada uno. | Texto de `lider`; decide el fin del partido. |
| `tiebreak` | `false` | `true` si se está jugando un tie-break. | Badge TIE-BREAK y números en vez de 15/30/40. |
| `primerSacadorTB` | `0` | Quién sacó el primer punto del tie-break. | Define quién saca el siguiente set. |
| `aces` | `[0, 0]` | Aces de cada jugador. | Barra "Aces". |
| `dobles` | `[0, 0]` | Dobles faltas **cometidas** por cada jugador. | Barra "Dobles faltas". |
| `puntosTotales` | `[0, 0]` | Todos los puntos ganados en el partido. | Barra "Puntos ganados" y quién lidera. |
| `juegosTotales` | `[0, 0]` | Todos los juegos ganados en el partido. | Barra "Juegos ganados". |
| `historial` | `[]` | Textos de lo que ha pasado. | Lista `historial`. |
| `terminado` | `false` | `true` cuando alguien gana el partido. | Bloquea los puntos, muestra "Ganador". |
| `ganador` | `-1` | Índice del ganador (`-1` = nadie). | Mensaje de campeón. |

> **Truco `1 - j`:** si `j` es 0, `1 - 0 = 1`; si `j` es 1, `1 - 1 = 0`. Siempre da el **índice del rival**.

---

## 5. Funciones, línea por línea

Las funciones están en el mismo orden que en `app.js`.

### 5.1 `crearPartido(nombre1, nombre2, formato, quienSaca)`

```js
function crearPartido(nombre1, nombre2, formato, quienSaca) {
  partido = { ...todas las propiedades de la tabla anterior... };
  copias = [];
  dibujar();
}
```
- **Parámetros:** los 4 datos que el usuario escribe en la ventana inicial.
- `partido = {...}`: **reemplaza** el estado entero por uno nuevo en cero. `nombres: [nombre1, nombre2]` guarda los nombres; `setsParaGanar: formato === 3 ? 2 : 3` significa "si el formato es 3, 2 sets; si no, 3 sets"; `saque: quienSaca` guarda quién empieza sacando.
- `copias = []`: vacía el historial de deshacer (un partido nuevo no puede deshacer cosas del anterior).
- `dibujar()`: pinta todo en pantalla por primera vez.
- **Quién la llama:** `nuevoPartido()`, después de que el usuario confirma el formulario.

### 5.2 `juegoTerminado(j)` — ¿ya ganó el juego el jugador `j`?

```js
function juegoTerminado(j) {
  const mios = partido.puntos[j];
  const rival = partido.puntos[1 - j];
  let minimo = 4;
  if (partido.tiebreak) {
    minimo = 7;
  }
  return mios >= minimo && mios - rival >= 2;
}
```
- `mios`: puntos de `j`. `rival`: puntos del otro (`1 - j`).
- `let minimo = 4`: en un juego normal hacen falta 4 puntos (15, 30, 40 y juego).
- `if (partido.tiebreak) minimo = 7`: en el tie-break hacen falta 7.
- `return ...`: da `true` solo si tiene el mínimo **y** 2 puntos de diferencia. Por eso en 40-40 (3-3) el siguiente punto (4-3) **no** termina el juego: la diferencia es 1. Eso es el Deuce/Ventaja, sin escribir código especial.
- Se llama **después** de sumar el punto.

### 5.3 `ganariaElJuego(j)` — ¿ganaría el juego con el SIGUIENTE punto?

Es igual a la anterior, pero con `const mios = partido.puntos[j] + 1;` (le suma 1 imaginario, sin cambiar `partido`). Sirve para detectar **Break Point, Set Point y Match Point** *antes* de que se juegue el punto.

### 5.4 `ganariaElSet(j)` — ¿ganaría el set con el siguiente punto?

```js
if (!ganariaElJuego(j)) { return false; }
if (partido.tiebreak) { return true; }
const mios = partido.juegos[j] + 1;
const rival = partido.juegos[1 - j];
return mios >= 6 && mios - rival >= 2;
```
- Si ni siquiera ganaría el juego → no puede ganar el set (`return false`, y la función termina ahí).
- Si es tie-break y ganaría el juego → ganaría el set (7-6).
- Si no, suma 1 juego imaginario y revisa la regla: 6 juegos con 2 de diferencia.

### 5.5 `ganariaElPartido(j)` — ¿ganaría el partido con el siguiente punto?

```js
return ganariaElSet(j) && partido.setsGanados[j] + 1 === partido.setsParaGanar;
```
Ganaría el set **y** ese set sería el que le falta para llegar a `setsParaGanar`.

### 5.6 `ganarPunto(j, tipo)` — la función principal

Se ejecuta cada vez que haces clic en un botón de punto.

```js
function ganarPunto(j, tipo) {
  if (partido.terminado) { return; }
```
- `j`: quién ganó el punto (0 o 1). `tipo`: `"normal"`, `"ace"` o `"doble"`.
- Si el partido ya terminó, **sale sin hacer nada**.

```js
  copias.push(JSON.stringify(partido));
```
- `JSON.stringify` convierte el objeto `partido` en **texto**. Se guarda esa "foto" en `copias` **antes** de cambiar nada. Es lo que permite deshacer.

```js
  const otro = 1 - j;
  const mensajes = [];
```
- `otro`: el rival. `mensajes`: lista vacía donde se irán agregando avisos ("Cambio de lado", "Set para..."). Es `const` porque solo se le hace `.push()`, nunca se reasigna.

```js
  partido.puntos[j]++;
  partido.puntosTotales[j]++;
```
- Suma 1 al punto del juego actual y 1 al total del partido (`++` = sumar 1).

```js
  let texto = "Punto para " + partido.nombres[j];
  if (tipo === "ace") { partido.aces[j]++; texto = texto + " (ace)"; }
  if (tipo === "doble") { partido.dobles[otro]++; texto = texto + " (doble falta de " + partido.nombres[otro] + ")"; }
  partido.historial.push(texto);
```
- Arma el texto del historial. Un **ace** lo suma al que ganó el punto (`aces[j]`). Una **doble falta** la comete el rival, por eso se suma a `dobles[otro]`.
- `historial.push(texto)`: agrega el texto al final del arreglo (luego aparece en la lista `historial`).

```js
  if (juegoTerminado(j)) {
    terminarJuego(j, mensajes);
  } else if (partido.tiebreak) {
    const total = partido.puntos[0] + partido.puntos[1];
    if (total % 2 === 1) { partido.saque = 1 - partido.saque; }
    if (total % 6 === 0) { mensajes.push("Cambio de lado"); }
  }
```
- Si ganó el juego → `terminarJuego(...)`.
- Si no, y estamos en tie-break: `total` = puntos jugados en el tie-break. **El saque cambia cuando `total` es impar** (después del 1.er punto, 3.º, 5.º...), lo que da el patrón oficial: 1 punto el primero y luego de 2 en 2. `% ` es el **resto de la división**: `total % 2 === 1` significa "es impar". Cada 6 puntos (`total % 6 === 0`) hay cambio de lado.

```js
  dibujar();
  avisar(mensajes);
}
```
- `dibujar()`: **actualiza toda la pantalla** con el nuevo `partido`.
- `avisar(mensajes)`: muestra las ventanitas de SweetAlert2 si hay algo que avisar.

### 5.7 `terminarJuego(j, mensajes)` — cuando alguien gana un juego

```js
const otro = 1 - j;
const eraTiebreak = partido.tiebreak;
partido.juegos[j]++;
partido.juegosTotales[j]++;
partido.historial.push("Juego para " + partido.nombres[j] + " (" + partido.juegos[0] + "-" + partido.juegos[1] + ")");
partido.puntos = [0, 0];
partido.tiebreak = false;
```
- Guarda si el juego **era** tie-break (`eraTiebreak`) antes de apagarlo.
- Suma el juego (al set actual y al total) y lo anota en el historial.
- `puntos = [0, 0]`: el siguiente juego empieza en 0-0. `tiebreak = false`: apaga el tie-break.

```js
if (eraTiebreak) { partido.saque = 1 - partido.primerSacadorTB; }
else { partido.saque = 1 - partido.saque; }
```
- **Saque:** cada juego nuevo cambia el que saca. Tras un tie-break saca quien **no** sacó primero en él.

```js
const sumaJuegos = partido.juegos[0] + partido.juegos[1];
const ganoSet = eraTiebreak || (partido.juegos[j] >= 6 && partido.juegos[j] - partido.juegos[otro] >= 2);
```
- `sumaJuegos`: se usa para el cambio de lado. `ganoSet`: ganó el tie-break (7-6) **o** llegó a 6 con 2 de diferencia.

```js
if (ganoSet) {
  partido.sets.push([partido.juegos[0], partido.juegos[1]]);
  partido.setsGanados[j]++;
  partido.juegos = [0, 0];
  mensajes.push("Set para " + partido.nombres[j]);
  if (partido.setsGanados[j] === partido.setsParaGanar) {
    partido.terminado = true;
    partido.ganador = j;
    partido.historial.push("Partido para " + partido.nombres[j]);
    return;
  }
}
```
- Guarda el set terminado (esto crea una **nueva columna "Set N"** en el tablero), suma un set al jugador y reinicia los juegos.
- Si llegó a `setsParaGanar` → `terminado = true`, guarda el `ganador` y `return` (sale: no hay cambio de lado al terminar).

```js
else if (partido.juegos[0] === 6 && partido.juegos[1] === 6) {
  partido.tiebreak = true;
  partido.primerSacadorTB = partido.saque;
  mensajes.push("Comienza el Tie-Break");
}
```
- Si no ganó set y están **6-6**: activa el tie-break y recuerda quién lo empieza sacando (`partido.saque` ya cambió arriba).

```js
if (sumaJuegos % 2 === 1) { mensajes.push("Cambio de lado"); }
```
- Si la suma de juegos del set es impar (1, 3, 5...), hay cambio de lado. Esto incluye el primer juego de cada set.

### 5.8 `deshacer()`

```js
if (copias.length === 0) { Swal.fire({ toast: true, ... title: "No hay nada que deshacer" ... }); return; }
partido = JSON.parse(copias.pop());
dibujar();
Swal.fire({ toast: true, ... title: "Último punto deshecho" ... });
```
- Si `copias` está vacío, avisa y sale.
- `copias.pop()`: saca y devuelve la **última** foto guardada. `JSON.parse(...)`: convierte ese texto otra vez en objeto. Se asigna a `partido`: el estado vuelve a como estaba antes del último punto (incluido historial, sets, saque y todo).
- `dibujar()` repinta la pantalla con ese estado antiguo.
- **Botón que la llama:** `onclick="deshacer()"`.

### 5.9 `textoPunto(j)` — traduce puntos a 0 / 15 / 30 / 40 / AD

```js
if (partido.tiebreak) { return partido.puntos[j]; }
const mios = partido.puntos[j];
const rival = partido.puntos[1 - j];
if (mios >= 3 && rival >= 3) {
  if (mios > rival) { return "AD"; }
  return "40";
}
return etiquetas[mios];
```
- En tie-break muestra el número tal cual (0, 1, 2...).
- Si ambos tienen 3 o más (zona de Deuce): el que va adelante muestra `"AD"` y el otro `"40"`; si empatan, ambos `"40"`.
- Si no, usa el arreglo: `etiquetas[2]` es `"30"`.

### 5.10 `dibujar()` — el "director de orquesta"

```js
document.getElementById("info").textContent = partido.nombres[0] + " vs " + partido.nombres[1] + " - Mejor de " + partido.formato + " sets";
dibujarTablero();
dibujarBotones();
dibujarAlertas();
dibujarResumen();
```
- Cambia el `<p id="info">` con `textContent` y llama a las 4 funciones que pintan el resto. **Después de cualquier cambio en `partido`, siempre se llama `dibujar()`.**

### 5.11 `dibujarTablero()` — llena `<table id="tablero">`

La función **construye un texto HTML** en la variable `html` y al final lo mete en la tabla.

```js
let html = "<tr class='text-blue-300 text-sm'><th class='p-2 text-left'>Jugador</th>";
```
- Empieza la fila de encabezados con la columna "Jugador". `let` porque `html` se irá alargando.

```js
for (let i = 0; i < partido.sets.length; i++) {
  html = html + "<th class='p-2'>Set " + (i + 1) + "</th>";
}
if (!partido.terminado) {
  html = html + "<th class='p-2'>Set " + (partido.sets.length + 1) + "</th>";
}
html = html + "<th class='p-2'>Juego</th></tr>";
```
- Un encabezado "Set 1", "Set 2"... por cada set terminado, más uno para el set en curso (si el partido sigue). `i + 1` porque los arreglos empiezan en 0 pero los sets en 1. Luego el encabezado "Juego" y se cierra la fila.

```js
for (let j = 0; j < 2; j++) {
  let pelota = "";
  if (partido.saque === j && !partido.terminado) { pelota = "🎾 "; }
  html = html + "<tr ...><td class='p-2 font-bold'>" + pelota + partido.nombres[j] + "</td>";
```
- Repite para los dos jugadores (`j` = 0 y 1). La 🎾 aparece **solo** junto a quien saca. Se crea la celda con el nombre.

```js
  for (let k = 0; k < partido.sets.length; k++) {
    html = html + "<td class='p-2 text-center text-2xl'>" + partido.sets[k][j] + "</td>";
  }
```
- Una celda por cada set terminado. `partido.sets[k][j]` = juegos que hizo el jugador `j` en el set `k`.

```js
  if (!partido.terminado) {
    html = html + "<td ...>" + partido.juegos[j] + "</td>";
    html = html + "<td ...><span class='bg-yellow-300 ...'>" + textoPunto(j) + "</span></td>";
  } else {
    html = html + "<td class='p-2 text-center'>-</td>";
  }
  html = html + "</tr>";
}
document.getElementById("tablero").innerHTML = html;
```
- Si el partido sigue: celda con los juegos del set actual y celda amarilla con `textoPunto(j)`. Si terminó: un guion.
- **Última línea:** mete todo el HTML armado dentro de `<table id="tablero">`. Cada vez que se llama, **borra lo anterior y pone lo nuevo**.

### 5.12 `dibujarBotones()` — nombres de botones y Ace/Doble falta

```js
for (let j = 0; j < 2; j++) {
  document.getElementById("btnPunto" + j).textContent = "+ Punto " + partido.nombres[j];
  const saca = partido.saque === j;
  document.getElementById("btnAce" + j).style.display = saca ? "block" : "none";
  document.getElementById("btnDoble" + j).style.display = saca ? "none" : "block";
}
```
- `"btnPunto" + j` arma el id: con `j = 0` → `"btnPunto0"`; con `j = 1` → `"btnPunto1"`. Por eso los ids del HTML terminan en 0 y 1.
- `saca`: `true` si ese jugador saca.
- `saca ? "block" : "none"` es un **if corto**: "si saca, `block`, si no, `none`".
  - Si el jugador **saca**: se ve su botón **Ace** y se oculta el de Doble falta.
  - Si **resta**: se oculta el Ace y se ve el botón de **Doble falta del rival**.
- Así no se pueden registrar cosas imposibles (un ace de quien no saca).

### 5.13 `dibujarAlertas()` — llena `<section id="alertas">`

```js
let html = "";
const estilo = "rounded-full px-3 py-1 text-sm font-bold ";
```
- `html` empieza vacío; `estilo` son las clases de Tailwind que comparten todos los badges (const: no cambia).

```js
if (partido.terminado) {
  html = "<span class='" + estilo + "bg-green-600'>🏆 Ganador: " + partido.nombres[partido.ganador] + "</span>";
} else {
  if (partido.tiebreak) { ...badge morado "TIE-BREAK" }
  if (!partido.tiebreak && partido.puntos[0] >= 3 && partido.puntos[0] === partido.puntos[1]) { ...badge "40 - 40 (Deuce)" }
  for (let j = 0; j < 2; j++) {
    if (ganariaElPartido(j)) { ...badge rojo "MATCH POINT - nombre" }
    else if (ganariaElSet(j)) { ...badge naranja "SET POINT - nombre" }
    if (!partido.tiebreak && partido.saque !== j && ganariaElJuego(j)) { ...badge amarillo "BREAK POINT - nombre" }
  }
}
document.getElementById("alertas").innerHTML = html;
```
- Si el partido terminó: solo el badge de ganador.
- Si no: **Deuce** = ambos con 3 o más puntos e iguales. **Match Point** y **Set Point** usan las funciones `ganariaEl...` (un `else if` porque el Match Point ya incluye el Set Point). **Break Point** = el jugador **no saca** (`partido.saque !== j`), no es tie-break y ganaría el juego con el próximo punto.
- Al final se pone todo en `<section id="alertas">`. Si no hay nada, queda vacío (sin badges).

### 5.14 `porcentaje(a, b)` y `barra(titulo, a, b)` — las barras

```js
function porcentaje(a, b) {
  if (a + b === 0) { return 50; }
  return Math.round(a / (a + b) * 100);
}
```
- Calcula qué porcentaje de la barra es del jugador 1. Si ambos tienen 0, devuelve 50 (barra mitad y mitad; así se evita dividir entre 0). `Math.round` redondea.

```js
function barra(titulo, a, b) {
  const p = porcentaje(a, b);
  return "<div>...<span>" + a + "</span><span>" + titulo + "</span><span>" + b + "</span>...
    <div class='bg-green-600' style='width:" + p + "%'></div>
    <div class='bg-blue-800' style='width:" + (100 - p) + "%'></div>...";
}
```
- Devuelve el **HTML de una barra**: el número de A, el título, el número de B, y dos bloques de color (verde para A con `width: p%`, azul para B con `width: 100-p%`). Ejemplo: A=3 y B=1 → `p = 75` → verde ocupa 75 % y azul 25 %.

### 5.15 `dibujarResumen()` — llena `lider`, `barras` e `historial`

```js
let lider = "Partido igualado";
if (partido.setsGanados[0] > partido.setsGanados[1]) { lider = "Lidera " + partido.nombres[0]; }
else if (partido.setsGanados[1] > partido.setsGanados[0]) { lider = "Lidera " + partido.nombres[1]; }
else if (partido.puntosTotales[0] > partido.puntosTotales[1]) { lider = "Lidera " + partido.nombres[0] + " (más puntos ganados)"; }
else if (partido.puntosTotales[1] > partido.puntosTotales[0]) { lider = "Lidera " + partido.nombres[1] + " (más puntos ganados)"; }
if (partido.terminado) { lider = "🏆 Campeón: " + partido.nombres[partido.ganador]; }
document.getElementById("lider").textContent = lider + " | Sets: " + partido.setsGanados[0] + "-" + partido.setsGanados[1];
```
- Lidera quien tenga más sets; si empatan, quien tenga más puntos totales; si también empatan, "Partido igualado". Si el partido terminó, se muestra el campeón. El resultado va al `<p id="lider">` con `textContent`.

```js
document.getElementById("barras").innerHTML =
  "<div ...>nombre A ... nombre B</div>" +
  barra("Puntos ganados", partido.puntosTotales[0], partido.puntosTotales[1]) +
  barra("Juegos ganados", partido.juegosTotales[0], partido.juegosTotales[1]) +
  barra("Aces", partido.aces[0], partido.aces[1]) +
  barra("Dobles faltas", partido.dobles[0], partido.dobles[1]);
```
- Arma la fila con los nombres y las 4 barras llamando a `barra(...)`, y todo entra en `<div id="barras">`.

```js
let html = "";
let inicio = partido.historial.length - 8;
if (inicio < 0) { inicio = 0; }
for (let i = partido.historial.length - 1; i >= inicio; i--) {
  html = html + "<li>" + partido.historial[i] + "</li>";
}
document.getElementById("historial").innerHTML = html;
```
- Muestra los **últimos 8 eventos**. `inicio` es la posición desde donde empezar (si hay menos de 8, empieza en 0). El `for` va **hacia atrás** (`i--`), así lo más reciente aparece primero. Cada evento es un `<li>` dentro de `<ul id="historial">`.

### 5.16 `verResumen()`

```js
dibujarResumen();
document.getElementById("resumen").scrollIntoView({ behavior: "smooth" });
```
- Refresca el resumen y **desplaza la pantalla** hasta `<aside id="resumen">` con animación suave (útil sobre todo en celular, donde el resumen queda abajo). Se llama desde `onclick="verResumen()"`.

### 5.17 `avisar(mensajes)` — SweetAlert2 después de cada punto

```js
if (partido.terminado) {
  Swal.fire({ icon: "success", title: "¡Campeón: " + partido.nombres[partido.ganador] + "!",
    confirmButtonText: "Nuevo partido", showCancelButton: true, cancelButtonText: "Ver resumen"
  }).then(function (respuesta) {
    if (respuesta.isConfirmed) { nuevoPartido(); }
  });
  return;
}
if (mensajes.length > 0) {
  Swal.fire({ toast: true, position: "top-end", icon: "info", title: mensajes.join(" | "), showConfirmButton: false, timer: 2500 });
}
```
- Si el partido terminó: ventana grande de campeón con dos botones. `.then(...)` espera a que el usuario elija; `respuesta.isConfirmed` es `true` si pulsó "Nuevo partido".
- Si hay mensajes (cambio de lado, set, tie-break...): una **notificación pequeña** (`toast: true`) arriba a la derecha que desaparece sola en 2.5 s. `mensajes.join(" | ")` une todos los mensajes en un texto.

### 5.18 `nuevoPartido()` — formulario inicial

```js
Swal.fire({
  title: "Nuevo partido",
  allowOutsideClick: false,
  confirmButtonText: "Comenzar",
  html: "<input id='j1' ...><input id='j2' ...><select id='formato' ...>...<select id='saca' ...>...",
  preConfirm: function () { ... }
}).then(function (respuesta) { ... });
```
- Abre una ventana con 2 campos de texto y 2 listas desplegables. **Aquí se crean los ids `j1`, `j2`, `formato` y `saca`.** `allowOutsideClick: false` impide cerrarla haciendo clic fuera.

```js
preConfirm: function () {
  const n1 = document.getElementById("j1").value.trim();
  const n2 = document.getElementById("j2").value.trim();
  if (n1 === "" || n2 === "") {
    Swal.showValidationMessage("Escribe el nombre de los dos jugadores");
    return false;
  }
  return { n1: n1, n2: n2, formato: Number(...("formato").value), saca: Number(...("saca").value) };
}
```
- Se ejecuta al pulsar "Comenzar", **antes de cerrar** la ventana. `.value` lee lo escrito/elegido; `.trim()` quita espacios sobrantes.
- Si falta algún nombre: muestra el error dentro de la ventana y `return false` (no se cierra).
- Si todo está bien devuelve un objeto con los datos. `Number(...)` convierte el texto `"3"` en el número `3` (los `.value` siempre son texto).

```js
.then(function (respuesta) {
  if (respuesta.isConfirmed) {
    crearPartido(respuesta.value.n1, respuesta.value.n2, respuesta.value.formato, respuesta.value.saca);
  }
});
```
- `respuesta.value` es lo que devolvió `preConfirm`. Se lo pasa a `crearPartido(...)`, que crea el estado y pinta la pantalla.

### 5.19 Última línea del archivo

```js
nuevoPartido();
```
- Está **fuera de cualquier función**, así que se ejecuta apenas carga la página: abre el formulario inicial. Mientras no se confirme, `partido` sigue en `null` (por eso `dibujar()` no se llama antes).

---

## 6. Recorrido completo de un clic

Ejemplo: el partido está 30-15, saca A, y haces clic en **"+ Punto A"**.

1. El HTML ejecuta `onclick="ganarPunto(0, 'normal')"`.
2. `ganarPunto` guarda una copia en `copias`, suma `partido.puntos[0]` (de 2 a 3) y escribe "Punto para A" en `historial`.
3. `juegoTerminado(0)` da `false` (3 puntos no bastan). No es tie-break, así que no hay más lógica.
4. `dibujar()` repinta: `tablero` muestra 40 – 15, `dibujarAlertas()` calcula si hay alertas, `dibujarResumen()` actualiza barras e historial.
5. `avisar([])` no muestra nada (no hay mensajes).

Si ese punto hubiera cerrado un juego: `terminarJuego` cambia el saque (se mueve la 🎾 y se intercambian los botones Ace/Doble), puede agregar "Cambio de lado" a `mensajes` y `avisar` lo mostraría en un toast.

---

## 7. Resumen: qué afecta a qué

| Si cambia esto en el JS... | ...se modifica esto en el HTML |
|---|---|
| `partido.puntos` | Celda amarilla del tablero y badges de Deuce/Break/Set/Match Point. |
| `partido.juegos` | Columna del set en curso. |
| `partido.sets` | Se agregan columnas "Set N" al tablero. |
| `partido.saque` | La 🎾 y qué botones (Ace / Doble falta) se muestran. |
| `partido.nombres` | Tablero, botones, resumen e `info`. |
| `partido.aces`, `dobles`, `puntosTotales`, `juegosTotales` | Las barras del resumen. |
| `partido.historial` | La lista "Últimos eventos". |
| `partido.terminado` | Se quitan los puntos del tablero y aparece el badge de ganador. |

| Si cambias esto en el HTML... | ...afecta esto en el JS |
|---|---|
| Un `id` (por ejemplo `tablero`) | Hay que cambiarlo también en `getElementById`, o la página falla. |
| El nombre en un `onclick` | Debe seguir existiendo una función con ese nombre exacto en `app.js`. |
| Quitar un elemento (por ejemplo `historial`) | `getElementById` devuelve `null` y da error al intentar escribir en él. |
| Las clases de Tailwind en el HTML | Solo cambian el aspecto; no afectan la lógica. |

---