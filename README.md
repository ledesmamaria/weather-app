# 🌤️ Weather App

Aplicación web que permite buscar cualquier población española (o de cualquier país) y consultar su tiempo actual y previsión a 24h y 48h, usando la API de **Tomorrow.io** y la API de ciudades de **GeoDB Cities**.

## Demo

🎮 Pruébala aquí: **[https://ledesmamaria.github.io/weather-app/](https://ledesmamaria.github.io/weather-app/)**

![Demostración de la aplicación](demo-weather.gif)

**Nota**: para usar la demo necesitas tu propia API Key gratuita de Tomorrow.io. Puedes conseguirla en 2 minutos registrándote en [tomorrow.io](https://app.tomorrow.io/signin). La aplicación nunca guarda ni envía tu clave a ningún sitio salvo directamente a Tomorrow.io.

## Funcionalidades

- Búsqueda de poblaciones por nombre, con listado de resultados.
- Visualización de país, región y población del lugar elegido.
- Tiempo actual: temperatura, estado del tiempo (24 códigos distintos soportados), humedad y lluvia.
- Previsión meteorológica a 24h ("Mañana") y 48h ("Pasado mañana").
- Campo de API Key oculto por defecto, con opción de mostrar/ocultar (como un campo de contraseña).
- Indicador de carga (spinner) mientras se esperan las respuestas de las APIs.
- Gestión de errores clara en cada consulta, sin dejar la interfaz "colgada".
- Tres formas distintas de consumir APIs en el mismo proyecto: `fetch`, `$.ajax` de jQuery y `Axios`.

## Tecnologías

- HTML
- CSS (Grid, animaciones)
- JavaScript (ES6+, async/await)
- jQuery
- Axios
- API REST de [Tomorrow.io](https://www.tomorrow.io/) (datos meteorológicos)
- API REST de [GeoDB Cities](https://geodb-cities-api.wirefreethought.com/) (datos de poblaciones)

## Cómo ejecutarlo en local

No requiere instalación ni dependencias. Solo hace falta:

1. Clonar el repositorio: `git clone https://github.com/ledesmamaria/weather-app.git`
2. Abrir el archivo `index.html` en cualquier navegador.
3. Registrarte gratis en [tomorrow.io](https://app.tomorrow.io/signin) para obtener tu API Key y pegarla en el formulario.

## Qué demuestra este proyecto

Este proyecto surge de una tarea del ciclo de Desarrollo de Aplicaciones Web (DAW), centrada en aplicaciones híbridas que combinan datos de distintas fuentes externas mediante AJAX. Pone en práctica:

- Consumo de APIs REST externas con 3 técnicas distintas (fetch, jQuery AJAX, Axios).
- Manejo de peticiones asíncronas con `async/await` y con promesas (`.then/.catch`).
- Buenas prácticas de seguridad en formularios: nunca exponer claves sensibles en el código fuente, ocultarlas visualmente y desactivar el autocompletado del navegador.
- Gestión de estados de carga y error en interfaces que dependen de servicios externos.
- Manipulación del DOM con jQuery.

## Estructura del proyecto

- `index.html` — página principal
- `css/style.css` — estilos de la aplicación
- `js/script.js` — lógica de la aplicación
- `demo-weather.gif` — GIF de demostración usado en este README

## Autora

María Ledesma