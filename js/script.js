// Guardamos aquí la API Key mientras dura la sesión, se recoge del formulario, nunca del código fuente
let apiKeyActual = "";

// Iconos SVG de "ojo abierto" / "ojo tachado" (fijos, no dependen de emojis del sistema operativo)
const ICONO_OJO_ABIERTO = '<svg viewBox="0 0 24 24" width="18" height="18"><path fill="currentColor" d="M12 5c-7 0-11 7-11 7s4 7 11 7 11-7 11-7-4-7-11-7zm0 12a5 5 0 1 1 0-10 5 5 0 0 1 0 10zm0-8a3 3 0 1 0 0 6 3 3 0 0 0 0-6z"/></svg>';
const ICONO_OJO_TACHADO = '<svg viewBox="0 0 24 24" width="18" height="18"><path fill="currentColor" d="M2 4.27l2.28 2.28.46.46A11.8 11.8 0 0 0 1 12s4 7 11 7c1.6 0 3.02-.36 4.27-.94l.44.44L19 21l1.5-1.5L3.5 2.77 2 4.27zM12 17a5 5 0 0 1-5-5c0-.77.2-1.5.53-2.13l1.5 1.5a3 3 0 0 0 4.1 4.1l1.5 1.5A5 5 0 0 1 12 17zm0-10c7 0 11 7 11 7a13.5 13.5 0 0 1-2.55 3.35l-1.44-1.44A11.6 11.6 0 0 0 21 12s-4-7-9-7c-.9 0-1.75.13-2.55.36L8.1 4.02A12.9 12.9 0 0 1 12 3.5V3z"/></svg>';

// Bloque de HTML reutilizable para mostrar el spinner de carga con un mensaje
function crearHtmlCargando(mensaje) {
    return `<p class="spinner-carga">${mensaje}</p>`;
}

// Diccionario con todos los códigos de tiempo de Tomorrow.io: texto e icono (emoji) para cada uno
const INFO_TIEMPO = {
    0: { texto: "Desconocido", icono: "❓" },
    1000: { texto: "Despejado", icono: "☀️" },
    1001: { texto: "Nublado", icono: "☁️" },
    1100: { texto: "Mayormente despejado", icono: "🌤️" },
    1101: { texto: "Parcialmente nublado", icono: "⛅" },
    1102: { texto: "Mayormente nublado", icono: "🌥️" },
    2000: { texto: "Niebla", icono: "🌫️" },
    2100: { texto: "Niebla ligera", icono: "🌫️" },
    4000: { texto: "Llovizna", icono: "🌦️" },
    4001: { texto: "Lluvia", icono: "🌧️" },
    4200: { texto: "Lluvia ligera", icono: "🌦️" },
    4201: { texto: "Lluvia intensa", icono: "🌧️" },
    5000: { texto: "Nieve", icono: "🌨️" },
    5001: { texto: "Copos de nieve", icono: "🌨️" },
    5100: { texto: "Nieve ligera", icono: "🌨️" },
    5101: { texto: "Nieve intensa", icono: "❄️" },
    6000: { texto: "Llovizna helada", icono: "🌧️" },
    6001: { texto: "Lluvia helada", icono: "🧊" },
    6200: { texto: "Lluvia helada ligera", icono: "🧊" },
    6201: { texto: "Lluvia helada intensa", icono: "🧊" },
    7000: { texto: "Granizo", icono: "🧊" },
    7101: { texto: "Granizo intenso", icono: "🧊" },
    7102: { texto: "Granizo ligero", icono: "🧊" },
    8000: { texto: "Tormenta", icono: "⛈️" },
};

// Devuelve el texto y el icono correspondientes a un código de tiempo (o "Desconocido" si no existe)
function obtenerInfoTiempo(codigoTiempo) {
    return INFO_TIEMPO[codigoTiempo] || INFO_TIEMPO[0];
}

// Busca, dentro de la lista de previsiones por hora, la más cercana a X horas desde ahora
function buscarPrevisionMasCercanaA(listaPrevisiones, horasObjetivo) {
    let ahora = new Date();
    let momentoObjetivo = ahora.getTime() + horasObjetivo * 60 * 60 * 1000;

    let previsionMasCercana = listaPrevisiones[0];
    let menorDiferencia = Math.abs(new Date(previsionMasCercana.time).getTime() - momentoObjetivo);

    for (let prevision of listaPrevisiones) {
        let diferenciaActual = Math.abs(new Date(prevision.time).getTime() - momentoObjetivo);
        if (diferenciaActual < menorDiferencia) {
            menorDiferencia = diferenciaActual;
            previsionMasCercana = prevision;
        }
    }

    return previsionMasCercana;
}

$(function () {
    $("#botonMostrarClave").html(ICONO_OJO_ABIERTO);
    $("#formularioBusqueda").on("submit", gestionarBusqueda);
    $("#listaCiudades").on("click", "li", seleccionarCiudad);
    $("#botonMostrarClave").on("click", alternarVisibilidadClave);
});

function alternarVisibilidadClave() {
    let campoClave = $("#apiKey");
    let mostrandoAhora = campoClave.attr("type") === "text";

    if (mostrandoAhora) {
        campoClave.attr("type", "password");
        $("#botonMostrarClave").html(ICONO_OJO_ABIERTO).removeClass("mostrando");
    } else {
        campoClave.attr("type", "text");
        $("#botonMostrarClave").html(ICONO_OJO_TACHADO).addClass("mostrando");
    }
}

function gestionarBusqueda(evento) {
    evento.preventDefault();

    let nombreLocalidad = $("#localidad").val().trim();
    let apiKeyEscrita = $("#apiKey").val().trim();
    let tieneComa = nombreLocalidad.includes(",");
    nombreLocalidad = nombreLocalidad.replace(",", "");

    $("#mensajeError").html("");

    if (apiKeyEscrita === "") {
        $("#mensajeError").html("Debes introducir tu API Key de Tomorrow.io.");
        return;
    }

    if (nombreLocalidad === "") {
        $("#mensajeError").html("Debes introducir una población.");
        return;
    }

    apiKeyActual = apiKeyEscrita;

    let urlCiudades = crearUrlCiudades(nombreLocalidad);
    buscarCiudades(urlCiudades, tieneComa);
}

function crearUrlCiudades(nombreLocalidad) {
    let urlCiudades = "https://geodb-free-service.wirefreethought.com/v1/geo/places";
    urlCiudades += "?limit=5";
    urlCiudades += "&offset=0";
    urlCiudades += "&types=CITY";
    urlCiudades += "&namePrefix=" + encodeURIComponent(nombreLocalidad);
    urlCiudades += "&languageCode=es";
    return urlCiudades;
}

async function buscarCiudades(urlCiudades, tieneComa) {
    $("#listaCiudades").html("<li>" + crearHtmlCargando("Buscando ciudades...") + "</li>");
    try {
        let respuestaServidor = await fetch(urlCiudades);
        if (!respuestaServidor.ok) {
            throw new Error("No se han podido cargar las ciudades.");
        }
        let datosCiudades = await respuestaServidor.json();
        $("#listaCiudades").html("");

        let hayCiudadesPintadas = false;
        for (let ciudad of datosCiudades.data) {
            if (tieneComa || ciudad.countryCode === "ES") {
                hayCiudadesPintadas = true;
                $("#listaCiudades").append(`
                    <li
                        data-nombre="${ciudad.name}"
                        data-pais="${ciudad.country}"
                        data-region="${ciudad.region}"
                        data-poblacion="${ciudad.population}"
                        data-latitud="${ciudad.latitude}"
                        data-longitud="${ciudad.longitude}"
                    >
                        ${ciudad.name} - ${ciudad.country}
                    </li>
                `);
            }
        }

        if (!hayCiudadesPintadas) {
            $("#listaCiudades").html("<li>No se han encontrado ciudades.</li>");
        }
    } catch (error) {
        $("#listaCiudades").html("");
        $("#mensajeError").html("Ha ocurrido un error al buscar las ciudades.");
    }
}

function seleccionarCiudad() {
    let paisCiudad = $(this).data("pais");
    let regionCiudad = $(this).data("region");
    let poblacionCiudad = $(this).data("poblacion");
    let latitudCiudad = $(this).data("latitud");
    let longitudCiudad = $(this).data("longitud");

    $("#pais").html(paisCiudad);
    $("#region").html(regionCiudad);
    $("#poblacion").html(poblacionCiudad);

    let urlTiempoActual = crearUrlTiempoActual(latitudCiudad, longitudCiudad);
    buscarTiempoActual(urlTiempoActual);

    let urlPrevision = crearUrlPrevision(latitudCiudad, longitudCiudad);
    buscarPrevision(urlPrevision);
}

function crearUrlTiempoActual(latitudCiudad, longitudCiudad) {
    let urlTiempoActual = "https://api.tomorrow.io/v4/weather/realtime";
    urlTiempoActual += "?location=" + latitudCiudad + "," + longitudCiudad;
    urlTiempoActual += "&units=metric";
    urlTiempoActual += "&apikey=" + apiKeyActual;
    return urlTiempoActual;
}

function buscarTiempoActual(urlTiempoActual) {
    $("#tiempoActual").html("<h3>Tiempo actual</h3>" + crearHtmlCargando("Cargando tiempo actual..."));

    $.ajax({
        async: true,
        url: urlTiempoActual,
        type: "GET",
        dataType: "json",
        success: function (datosTiempoActual) {
            let valoresTiempoActual = datosTiempoActual.data.values;
            let temperaturaActual = valoresTiempoActual.temperature;
            let humedadActual = valoresTiempoActual.humidity;
            let codigoTiempo = valoresTiempoActual.weatherCode;
            let infoTiempo = obtenerInfoTiempo(codigoTiempo);

            let intensidadLluvia = valoresTiempoActual.rainIntensity;
            let textoLluvia = "No llueve";
            if (intensidadLluvia > 0) {
                textoLluvia = "Sí (" + intensidadLluvia + ")";
            }

            $("#tiempoActual").html(`
                <h3>Tiempo actual</h3>
                <div class="tarjeta-tiempo-principal">
                    <span class="icono-grande">${infoTiempo.icono}</span>
                    <div>
                        <p class="temperatura-grande">${temperaturaActual} ºC</p>
                        <p class="estado-tiempo-texto">${infoTiempo.texto}</p>
                    </div>
                </div>
                <div class="grid-datos-secundarios">
                    <div class="mini-dato">
                        <span class="etiqueta">Humedad</span>
                        <span class="valor">${humedadActual}%</span>
                    </div>
                    <div class="mini-dato">
                        <span class="etiqueta">Lluvia</span>
                        <span class="valor">${textoLluvia}</span>
                    </div>
                </div>
            `);
        },
        error: function () {
            $("#tiempoActual").html("<h3>Tiempo actual</h3><p>No se ha podido cargar el tiempo actual.</p>");
        },
    });
}

function crearUrlPrevision(latitudCiudad, longitudCiudad) {
    let urlPrevision = "https://api.tomorrow.io/v4/weather/forecast";
    urlPrevision += "?location=" + latitudCiudad + "," + longitudCiudad;
    urlPrevision += "&units=metric";
    urlPrevision += "&apikey=" + apiKeyActual;
    return urlPrevision;
}

function buscarPrevision(urlPrevision) {
    $("#previsionTiempo").html("<h3>Previsión</h3>" + crearHtmlCargando("Cargando previsión..."));

    axios.get(urlPrevision)
        .then(function (respuestaPrevision) {
            let listaPrevisiones = respuestaPrevision.data.timelines.hourly;

            let previsionManana = buscarPrevisionMasCercanaA(listaPrevisiones, 24);
            let previsionPasadoManana = buscarPrevisionMasCercanaA(listaPrevisiones, 48);

            $("#previsionTiempo").html(`
                <h3>Previsión</h3>
                <div class="filas-prevision">
                    ${crearTarjetaPrevision(previsionManana, "Mañana")}
                    ${crearTarjetaPrevision(previsionPasadoManana, "Pasado mañana")}
                </div>
            `);
        })
        .catch(function () {
            $("#previsionTiempo").html("<h3>Previsión</h3><p>No se ha podido cargar la previsión.</p>");
        });
}

// Genera el HTML de una tarjeta de previsión individual, con una etiqueta fija ("Mañana", "Pasado mañana"...)
function crearTarjetaPrevision(prevision, etiquetaMomento) {
    let infoTiempoPrevision = obtenerInfoTiempo(prevision.values.weatherCode);
    let fechaFormateada = new Date(prevision.time).toLocaleString("es-ES", {
        day: "2-digit",
        month: "2-digit",
        hour: "2-digit",
        minute: "2-digit",
    });
    let textoLluviaPrevision = prevision.values.rainIntensity > 0 ? "Sí llueve" : "No llueve";

    return `
        <div class="tarjeta-prevision">
            <p class="momento">${etiquetaMomento}</p>
            <span class="icono-mediano">${infoTiempoPrevision.icono}</span>
            <p class="fecha-exacta">${fechaFormateada}</p>
            <p class="dato-linea"><strong>${prevision.values.temperature} ºC</strong></p>
            <p class="dato-linea">${infoTiempoPrevision.texto}</p>
            <p class="dato-linea">${textoLluviaPrevision}</p>
        </div>
    `;
}