// =====================================================
// MARCADOR DE TENIS - JavaScript básico 
// =====================================================

// ---------- 1) DATOS ----------
let partido = null;                    // aquí vive todo el estado del partido
let copias = [];                       // copias guardadas para poder deshacer
const etiquetas = ["0", "15", "30", "40"];

// Crea un partido nuevo con todo en cero
function crearPartido(nombre1, nombre2, formato, quienSaca) {
  partido = {
    nombres: [nombre1, nombre2],
    formato: formato,                          // 3 o 5 sets
    setsParaGanar: formato === 3 ? 2 : 3,      // 2 sets si es de 3, 3 sets si es de 5
    saque: quienSaca,                          // 0 o 1: quién saca
    puntos: [0, 0],                            // puntos del juego actual
    juegos: [0, 0],                            // juegos del set actual
    sets: [],                                  // sets terminados, ej: [[6,4],[3,6]]
    setsGanados: [0, 0],
    tiebreak: false,
    primerSacadorTB: 0,
    aces: [0, 0],
    dobles: [0, 0],                            // dobles faltas cometidas
    puntosTotales: [0, 0],
    juegosTotales: [0, 0],
    historial: [],
    terminado: false,
    ganador: -1
  };
  copias = [];
  dibujar();
}

// ---------- 2) REGLAS DEL TENIS ----------

// ¿El jugador j ganó el juego? (se pregunta después de sumarle el punto)
function juegoTerminado(j) {
  const mios = partido.puntos[j];
  const rival = partido.puntos[1 - j];
  let minimo = 4;                  // en un juego normal se necesitan 4 puntos
  if (partido.tiebreak) {
    minimo = 7;                    // en el tie-break se necesitan 7
  }
  return mios >= minimo && mios - rival >= 2;   // y 2 de diferencia
}

// ¿El jugador j ganaría el juego con el SIGUIENTE punto?
function ganariaElJuego(j) {
  const mios = partido.puntos[j] + 1;
  const rival = partido.puntos[1 - j];
  let minimo = 4;
  if (partido.tiebreak) {
    minimo = 7;
  }
  return mios >= minimo && mios - rival >= 2;
}

// ¿Ganaría el set con el siguiente punto?
function ganariaElSet(j) {
  if (!ganariaElJuego(j)) {
    return false;
  }
  if (partido.tiebreak) {
    return true;
  }
  const mios = partido.juegos[j] + 1;
  const rival = partido.juegos[1 - j];
  return mios >= 6 && mios - rival >= 2;
}

// ¿Ganaría el partido con el siguiente punto?
function ganariaElPartido(j) {
  return ganariaElSet(j) && partido.setsGanados[j] + 1 === partido.setsParaGanar;
}

// Registra un punto. tipo puede ser: "normal", "ace" o "doble" (doble falta del rival)
function ganarPunto(j, tipo) {
  if (partido.terminado) {
    return;
  }
  copias.push(JSON.stringify(partido));   // guardo una copia ANTES de cambiar nada
  const otro = 1 - j;
  const mensajes = [];                      // avisos para mostrar con SweetAlert2

  partido.puntos[j]++;
  partido.puntosTotales[j]++;

  let texto = "Punto para " + partido.nombres[j];
  if (tipo === "ace") {
    partido.aces[j]++;
    texto = texto + " (ace)";
  }
  if (tipo === "doble") {
    partido.dobles[otro]++;
    texto = texto + " (doble falta de " + partido.nombres[otro] + ")";
  }
  partido.historial.push(texto);

  if (juegoTerminado(j)) {
    terminarJuego(j, mensajes);
  } else if (partido.tiebreak) {
    // En el tie-break el saque cambia tras el 1er punto y luego cada 2 puntos
    const total = partido.puntos[0] + partido.puntos[1];
    if (total % 2 === 1) {
      partido.saque = 1 - partido.saque;
    }
    if (total % 6 === 0) {
      mensajes.push("Cambio de lado");
    }
  }

  dibujar();
  avisar(mensajes);
}

// Se ejecuta cuando alguien gana un juego
function terminarJuego(j, mensajes) {
  const otro = 1 - j;
  const eraTiebreak = partido.tiebreak;

  partido.juegos[j]++;
  partido.juegosTotales[j]++;
  partido.historial.push("Juego para " + partido.nombres[j] + " (" + partido.juegos[0] + "-" + partido.juegos[1] + ")");

  partido.puntos = [0, 0];
  partido.tiebreak = false;

  // El saque cambia en cada juego nuevo
  if (eraTiebreak) {
    partido.saque = 1 - partido.primerSacadorTB;
  } else {
    partido.saque = 1 - partido.saque;
  }

  const sumaJuegos = partido.juegos[0] + partido.juegos[1];

  // ¿Ganó el set? (6 juegos con 2 de diferencia, o ganó el tie-break)
  const ganoSet = eraTiebreak || (partido.juegos[j] >= 6 && partido.juegos[j] - partido.juegos[otro] >= 2);

  if (ganoSet) {
    partido.sets.push([partido.juegos[0], partido.juegos[1]]);
    partido.setsGanados[j]++;
    partido.juegos = [0, 0];
    mensajes.push("Set para " + partido.nombres[j]);

    if (partido.setsGanados[j] === partido.setsParaGanar) {
      partido.terminado = true;
      partido.ganador = j;
      partido.historial.push("Partido para " + partido.nombres[j]);
      return;                              // el partido acabó: no hay más avisos
    }
  } else if (partido.juegos[0] === 6 && partido.juegos[1] === 6) {
    partido.tiebreak = true;               // 6-6: empieza el tie-break
    partido.primerSacadorTB = partido.saque;
    mensajes.push("Comienza el Tie-Break");
  }

  // Cambio de lado cuando la suma de juegos del set es impar
  if (sumaJuegos % 2 === 1) {
    mensajes.push("Cambio de lado");
  }
}

// Vuelve a la copia guardada antes del último punto
function deshacer() {
  if (copias.length === 0) {
    Swal.fire({ toast: true, position: "top-end", icon: "warning", title: "No hay nada que deshacer", showConfirmButton: false, timer: 1800 });
    return;
  }
  partido = JSON.parse(copias.pop());     // convierto el texto guardado otra vez en objeto
  dibujar();
  Swal.fire({ toast: true, position: "top-end", icon: "info", title: "Último punto deshecho", showConfirmButton: false, timer: 1800 });
}

// ---------- 3) MOSTRAR EN PANTALLA ----------

// Lo que se ve en el marcador para cada jugador: 0, 15, 30, 40 o AD
function textoPunto(j) {
  if (partido.tiebreak) {
    return partido.puntos[j];              // en tie-break se muestra el número
  }
  const mios = partido.puntos[j];
  const rival = partido.puntos[1 - j];
  if (mios >= 3 && rival >= 3) {           // zona de Deuce
    if (mios > rival) {
      return "AD";
    }
    return "40";
  }
  return etiquetas[mios];
}

function dibujar() {
  document.getElementById("info").textContent = partido.nombres[0] + " vs " + partido.nombres[1] + " - Mejor de " + partido.formato + " sets";
  dibujarTablero();
  dibujarBotones();
  dibujarAlertas();
  dibujarResumen();
}

function dibujarTablero() {
  let html = "<tr class='text-blue-300 text-sm'><th class='p-2 text-left'>Jugador</th>";
  // una columna por cada set terminado
  for (let i = 0; i < partido.sets.length; i++) {
    html = html + "<th class='p-2'>Set " + (i + 1) + "</th>";
  }
  if (!partido.terminado) {
    html = html + "<th class='p-2'>Set " + (partido.sets.length + 1) + "</th>";
  }
  html = html + "<th class='p-2'>Juego</th></tr>";

  for (let j = 0; j < 2; j++) {
    let pelota = "";
    if (partido.saque === j && !partido.terminado) {
      pelota = "🎾 ";                      // pelota junto a quien saca
    }
    html = html + "<tr class='border-t border-blue-800'><td class='p-2 font-bold'>" + pelota + partido.nombres[j] + "</td>";
    for (let k = 0; k < partido.sets.length; k++) {
      html = html + "<td class='p-2 text-center text-2xl'>" + partido.sets[k][j] + "</td>";
    }
    if (!partido.terminado) {
      html = html + "<td class='p-2 text-center text-2xl'>" + partido.juegos[j] + "</td>";
      html = html + "<td class='p-2 text-center'><span class='bg-yellow-300 text-slate-900 font-bold text-2xl px-3 rounded'>" + textoPunto(j) + "</span></td>";
    } else {
      html = html + "<td class='p-2 text-center'>-</td>";
    }
    html = html + "</tr>";
  }
  document.getElementById("tablero").innerHTML = html;
}

// Pone el nombre en los botones y muestra Ace o Doble falta según quién saca
function dibujarBotones() {
  for (let j = 0; j < 2; j++) {
    document.getElementById("btnPunto" + j).textContent = "+ Punto " + partido.nombres[j];
    const saca = partido.saque === j;
    document.getElementById("btnAce" + j).style.display = saca ? "block" : "none";
    document.getElementById("btnDoble" + j).style.display = saca ? "none" : "block";
  }
}

function dibujarAlertas() {
  let html = "";
  const estilo = "rounded-full px-3 py-1 text-sm font-bold ";
  if (partido.terminado) {
    html = "<span class='" + estilo + "bg-green-600'>🏆 Ganador: " + partido.nombres[partido.ganador] + "</span>";
  } else {
    if (partido.tiebreak) {
      html = html + "<span class='" + estilo + "bg-purple-600'>TIE-BREAK</span>";
    }
    if (!partido.tiebreak && partido.puntos[0] >= 3 && partido.puntos[0] === partido.puntos[1]) {
      html = html + "<span class='" + estilo + "bg-slate-600'>40 - 40 (Deuce)</span>";
    }
    for (let j = 0; j < 2; j++) {
      if (ganariaElPartido(j)) {
        html = html + "<span class='" + estilo + "bg-red-600'>MATCH POINT - " + partido.nombres[j] + "</span>";
      } else if (ganariaElSet(j)) {
        html = html + "<span class='" + estilo + "bg-orange-500'>SET POINT - " + partido.nombres[j] + "</span>";
      }
      // Break point: quien resta puede ganar el juego (no existe en tie-break)
      if (!partido.tiebreak && partido.saque !== j && ganariaElJuego(j)) {
        html = html + "<span class='" + estilo + "bg-yellow-500 text-slate-900'>BREAK POINT - " + partido.nombres[j] + "</span>";
      }
    }
  }
  document.getElementById("alertas").innerHTML = html;
}

// Calcula qué porcentaje de la barra le toca al jugador 1
function porcentaje(a, b) {
  if (a + b === 0) {
    return 50;
  }
  return Math.round(a / (a + b) * 100);
}

// Dibuja una barra comparativa
function barra(titulo, a, b) {
  const p = porcentaje(a, b);
  return "<div><div class='flex justify-between text-sm font-semibold'><span>" + a + "</span><span>" + titulo + "</span><span>" + b + "</span></div>" +
    "<div class='flex h-3 bg-slate-200 rounded overflow-hidden'><div class='bg-green-600' style='width:" + p + "%'></div>" +
    "<div class='bg-blue-800' style='width:" + (100 - p) + "%'></div></div></div>";
}

function dibujarResumen() {
  // Quién lidera: primero por sets, si empatan por puntos totales
  let lider = "Partido igualado";
  if (partido.setsGanados[0] > partido.setsGanados[1]) {
    lider = "Lidera " + partido.nombres[0];
  } else if (partido.setsGanados[1] > partido.setsGanados[0]) {
    lider = "Lidera " + partido.nombres[1];
  } else if (partido.puntosTotales[0] > partido.puntosTotales[1]) {
    lider = "Lidera " + partido.nombres[0] + " (más puntos ganados)";
  } else if (partido.puntosTotales[1] > partido.puntosTotales[0]) {
    lider = "Lidera " + partido.nombres[1] + " (más puntos ganados)";
  }
  if (partido.terminado) {
    lider = "🏆 Campeón: " + partido.nombres[partido.ganador];
  }
  document.getElementById("lider").textContent = lider + " | Sets: " + partido.setsGanados[0] + "-" + partido.setsGanados[1];

  document.getElementById("barras").innerHTML =
    "<div class='flex justify-between font-bold text-sm'><span class='text-green-700'>" + partido.nombres[0] + "</span><span class='text-blue-900'>" + partido.nombres[1] + "</span></div>" +
    barra("Puntos ganados", partido.puntosTotales[0], partido.puntosTotales[1]) +
    barra("Juegos ganados", partido.juegosTotales[0], partido.juegosTotales[1]) +
    barra("Aces", partido.aces[0], partido.aces[1]) +
    barra("Dobles faltas", partido.dobles[0], partido.dobles[1]);

  // Últimos 8 eventos, el más reciente primero
  let html = "";
  let inicio = partido.historial.length - 8;
  if (inicio < 0) {
    inicio = 0;
  }
  for (let i = partido.historial.length - 1; i >= inicio; i--) {
    html = html + "<li>" + partido.historial[i] + "</li>";
  }
  document.getElementById("historial").innerHTML = html;
}

// Botón "Cómo va el partido": actualiza y lleva la vista al resumen
function verResumen() {
  dibujarResumen();
  document.getElementById("resumen").scrollIntoView({ behavior: "smooth" });
}

// ---------- 4) SWEETALERT2 ----------

// Avisos después de cada punto
function avisar(mensajes) {
  if (partido.terminado) {
    Swal.fire({
      icon: "success",
      title: "¡Campeón: " + partido.nombres[partido.ganador] + "!",
      confirmButtonText: "Nuevo partido",
      showCancelButton: true,
      cancelButtonText: "Ver resumen"
    }).then(function (respuesta) {
      if (respuesta.isConfirmed) {
        nuevoPartido();
      }
    });
    return;
  }
  if (mensajes.length > 0) {
    Swal.fire({ toast: true, position: "top-end", icon: "info", title: mensajes.join(" | "), showConfirmButton: false, timer: 2500 });
  }
}

// Formulario inicial para configurar el partido
function nuevoPartido() {
  Swal.fire({
    title: "Nuevo partido",
    allowOutsideClick: false,
    confirmButtonText: "Comenzar",
    html:
      "<input id='j1' class='swal2-input' placeholder='Jugador 1'>" +
      "<input id='j2' class='swal2-input' placeholder='Jugador 2'>" +
      "<select id='formato' class='swal2-select'><option value='3'>Mejor de 3 sets</option><option value='5'>Mejor de 5 sets</option></select>" +
      "<select id='saca' class='swal2-select'><option value='0'>Saca primero: Jugador 1</option><option value='1'>Saca primero: Jugador 2</option></select>",
    preConfirm: function () {
      const n1 = document.getElementById("j1").value.trim();
      const n2 = document.getElementById("j2").value.trim();
      if (n1 === "" || n2 === "") {
        Swal.showValidationMessage("Escribe el nombre de los dos jugadores");
        return false;
      }
      return {
        n1: n1,
        n2: n2,
        formato: Number(document.getElementById("formato").value),
        saca: Number(document.getElementById("saca").value)
      };
    }
  }).then(function (respuesta) {
    if (respuesta.isConfirmed) {
      crearPartido(respuesta.value.n1, respuesta.value.n2, respuesta.value.formato, respuesta.value.saca);
    }
  });
}

// Al abrir la página se pide la configuración
nuevoPartido();
