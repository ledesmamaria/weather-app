// Guardamos aquí la API Key mientras dura la sesión, se recoge del formulario, nunca del código fuente
let apiKeyActual = "";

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

$(function () {
    $("#formularioBusqueda").on("submit", gestionarBusqueda);
    $("#listaCiudades").on("click", "li", seleccionarCiudad);
});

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

    // Guardamos la key para usarla luego, cuando el usuario pinche una ciudad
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
    $("#listaCiudades").html("<li>Buscando ciudades...</li>");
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
    $("#tiempoActual").html("<h3>Tiempo actual</h3><p>Cargando tiempo actual...</p>");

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
                textoLluvia = "Sí llueve. Intensidad: " + intensidadLluvia;
            }

            $("#tiempoActual").html(`
                <h3>Tiempo actual</h3>
                <span class="iconoTiempo">${infoTiempo.icono}</span>
                <p><strong>Temperatura:</strong> ${temperaturaActual} ºC</p>
                <p><strong>Humedad:</strong> ${humedadActual}%</p>
                <p><strong>Estado del tiempo:</strong> ${infoTiempo.texto}</p>
                <p><strong>Lluvia:</strong> ${textoLluvia}</p>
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
    $("#previsionTiempo").html("<h3>Previsión</h3><p>Cargando previsión...</p>");

    axios.get(urlPrevision)
        .then(function (respuestaPrevision) {
            let datosPrevision = respuestaPrevision.data;
            let listaPrevisiones = datosPrevision.timelines.minutely;
            let primeraPrevision = listaPrevisiones[0];
            let ultimaPrevision = listaPrevisiones[listaPrevisiones.length - 1];

            let infoPrimeraPrevision = obtenerInfoTiempo(primeraPrevision.values.weatherCode);
            let infoUltimaPrevision = obtenerInfoTiempo(ultimaPrevision.values.weatherCode);

            let fechaPrimeraPrevision = new Date(primeraPrevision.time).toLocaleString("es-ES");
            let fechaUltimaPrevision = new Date(ultimaPrevision.time).toLocaleString("es-ES");

            let lluviaPrimeraPrevision = primeraPrevision.values.rainIntensity > 0 ? "Sí llueve" : "No llueve";
            let lluviaUltimaPrevision = ultimaPrevision.values.rainIntensity > 0 ? "Sí llueve" : "No llueve";

            $("#previsionTiempo").html(`
                <h3>Previsión</h3>
                <div class="bloque-prevision">
                    <strong>Primera previsión</strong><br>
                    <span class="iconoTiempo">${infoPrimeraPrevision.icono}</span><br>
                    Fecha: ${fechaPrimeraPrevision}<br>
                    Temperatura: ${primeraPrevision.values.temperature} ºC<br>
                    Estado del tiempo: ${infoPrimeraPrevision.texto}<br>
                    Lluvia: ${lluviaPrimeraPrevision}
                </div>
                <div class="bloque-prevision">
                    <strong>Última previsión</strong><br>
                    <span class="iconoTiempo">${infoUltimaPrevision.icono}</span><br>
                    Fecha: ${fechaUltimaPrevision}<br>
                    Temperatura: ${ultimaPrevision.values.temperature} ºC<br>
                    Estado del tiempo: ${infoUltimaPrevision.texto}<br>
                    Lluvia: ${lluviaUltimaPrevision}
                </div>
            `);
        })
        .catch(function () {
            $("#previsionTiempo").html("<h3>Previsión</h3><p>No se ha podido cargar la previsión.</p>");
        });
}