# Playlist MP3 Downloader for Myspoti

Primera versión experimental de una fuente `download.source`.

## Funciones
- Se integra con el sistema de descargas de Myspoti mediante la acción `download.source`.
- Busca grabaciones en Internet Archive.
- Solo devuelve MP3 cuando el elemento declara una licencia abierta admitida: CC0, CC BY, CC BY-SA o dominio público.
- Comprueba aproximadamente la duración.
- Ordena los archivos por tamaño como aproximación; el tamaño no garantiza el bitrate.

## Límites
- No descarga desde Y2mate, YouTube ni Spotify.
- No elimina DRM ni evade controles de acceso.
- No garantiza encontrar todas las canciones ni obtener 320 kbps.
- Requiere probarse en la versión instalada de Myspoti y validar el esquema exacto del catálogo.

## Instalación
En Myspoti, abre Ajustes > Extensiones y añade el catálogo de este repositorio:
`https://raw.githubusercontent.com/elcaca119-jpg/Myspoti-MP3-Downloader-Extension/main/index.json`

## Desarrollo
Código en `package/main.js`; manifiesto en `package/manifest.json`.
