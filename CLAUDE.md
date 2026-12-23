# Luxury Skincar's – carpeta principal y formulario de envío Shalom

Esta carpeta contiene todos los proyectos web del negocio. El repositorio de la raíz (`envio-shalom`) solo versiona el
formulario Shalom; cada subcarpeta de abajo tiene su propio repositorio y su propio CLAUDE.md (léelo antes de tocarla).

| Carpeta | Qué es | Link | Repositorio |
|---|---|---|---|
| `.` + `shalom-form/` | Formulario de envío a provincia (Shalom) | https://envios.luxuryskincars.com | KriikeTT/envio-shalom |
| `envio-lima/` | Formulario de envío Lima y Callao | https://lima.luxuryskincars.com | KriikeTT/envio-lima |
| `ventas/` | Registro de ventas + panel Admin | https://ventas.luxuryskincars.com | KriikeTT/ventas |
| `almacen/` | Localizador de pisos en el almacén | https://almacen.luxuryskincars.com | KriikeTT/almacen |
| `catalogo/` | Catálogo para iPad | https://catalogo.luxuryskincars.com | KriikeTT/catalogo (privado) |
| `alpormayor/` | Catálogo al por mayor con código por cliente | https://alpormayor.luxuryskincars.com | KriikeTT/alpormayor (privado) |
| `extension-shalom/` | Extensión de Chrome: avisos de envío por WhatsApp | (se instala en Chrome) | KriikeTT/extension-shalom (privado) |

Las carpetas deben quedar una al lado de la otra dentro de `C:\Luxury Skincars Claude`: ventas y almacén toman el logo
de `shalom-form/img-logo.txt`. El resto de archivos de la raíz (flyers, PDF) está fuera de git por el `.gitignore`, que es una lista blanca.

## Excel que alimentan las webs

`MODELOS.xlsx` (ventas, almacén, catálogo y alpormayor) y `ALMACEN.xlsx` (almacén) están en el Escritorio de OneDrive:
`%USERPROFILE%\OneDrive\Escritorio`. No van a GitHub. Si en otro equipo la carpeta se llama distinto (por ejemplo `Desktop`),
pasa la ruta: `construir.ps1 -Modelos "ruta\MODELOS.xlsx"` (en almacén también `-Almacen`).
"Actualizar todos los formularios" = ejecutar `construir.ps1` en ventas, almacén, catálogo y alpormayor, revisar el diff y subir cada repositorio.
Los Excel tienen columnas que no se publican: nunca subir los archivos ni mostrar costos.

## Formulario Shalom: qué hace

El cliente lo llena al confirmar el pago: DNI (el nombre sale solo de RENIEC) o carnet de extranjería, celular, boleta o factura
(RUC validado en SUNAT y placa), método de pago, destino y agencia Shalom. Los datos llegan por WhatsApp al negocio.

## Cómo está armado

- `shalom-form/plantilla.html`: aquí se edita el formulario. `formulario-envio-shalom.html` es generado, no se toca a mano.
- `shalom-form/actualizar.ps1`: regenera el formulario; con `-Entrada <archivo>` carga agencias nuevas y con `-Publicar` hace commit y push si la lista cambió (también anota el historial de este archivo).
- `shalom-form/agencias.json`, `ubigeo.json`: agencias y distritos. `extraer-agencias.js`: saca la lista de Shalom Pro con la sesión del usuario (solo lectura).
- Si Shalom usa un nombre de distrito distinto, se agrega en `ALIAS` de la plantilla.
- `shalom-form/dni-proxy-worker.js`: Cloudflare Worker `dni-luxury`, compartido con el formulario de Lima.
- La lógica de DNI, RUC, boleta/factura y método de pago está repetida en `envio-lima/index.html`: un arreglo se hace en los dos.

## Cómo se despliega

- Página: GitHub Pages, rama `main`. Con `git push` queda publicada en 1 o 2 minutos. Cloudflare solo tiene el DNS (CNAME a `kriikett.github.io`, "solo DNS"). No borrar el archivo `CNAME`.
- Worker `dni-luxury`: no se despliega con git. Se edita en el panel de Cloudflare (Workers) con la sesión del usuario y luego se pulsa Deploy. Variables: `DECOLECTA_TOKEN` (Secret, lo pone el usuario) y `ORIGENES` (dominios permitidos, separados por coma).

## Pendiente

- La lista de agencias se actualiza los lunes con una tarea programada de Claude que vive solo en la PC de escritorio; necesita la PC encendida, la app abierta y la sesión de Shalom Pro iniciada.

## Equipos y herramientas

Windows con PowerShell 5.1, Git Bash, `gh`, `curl` y `perl`. En la PC no hay Node ni Python. Los `.ps1` con tildes o Ñ se guardan en UTF-8 con BOM.
El usuario inicia sesión en Cloudflare, GitHub y Shalom; Claude nunca escribe sus claves.

## Instalar en otro equipo (laptop)

1. Instalar Git y GitHub CLI (`winget install Git.Git GitHub.cli`), abrir una terminal nueva y hacer `gh auth login` con la cuenta KriikeTT.
2. Identidad de git: `git config --global user.name "KriikeTT"` y `git config --global user.email "324351676+KriikeTT@users.noreply.github.com"`.
3. `git clone https://github.com/KriikeTT/envio-shalom.git "C:\Luxury Skincars Claude"` y, dentro de esa carpeta, clonar `envio-lima`, `ventas`, `almacen`, `catalogo`, `alpormayor` y `extension-shalom` (mismo nombre de carpeta que de repositorio).
4. Iniciar OneDrive con la misma cuenta para tener los Excel.
5. No están en GitHub: los Excel, `.claude/launch.json` (vistas previas locales), las tareas programadas y la memoria de Claude de la PC.

## Regla para Claude (siempre)

1. Antes de empezar: `git pull --rebase` (se trabaja desde dos equipos, la PC y la laptop).
2. Después de cada cambio: agrega una línea arriba del todo en "Historial de cambios" (`- DD/MM/AAAA — qué cambió`), actualiza "Pendiente" si corresponde y sube todo a GitHub en el mismo commit.
3. Este repositorio es PÚBLICO y este archivo se puede leer en internet: nunca escribas aquí claves, PIN, tokens, tarifas de pago, costos ni datos de clientes.
4. Responde en español.

## Historial de cambios

- 21/12/2026 — Nuevo proyecto alpormayor: catálogo al por mayor con código por cliente (repositorio privado)
<!-- historial: lo más nuevo arriba -->
- 23/12/2026 — El repositorio catalogo pasa a ser privado y su link lo atiende el Worker de alpormayor
- 23/12/2026 — Actualizar agencias Shalom: 513 agencias, 4 nuevas, 1 retiradas
- 21/12/2026 — La extensión de avisos Shalom ya tiene repositorio privado (KriikeTT/extension-shalom)
- 19/12/2026 — `actualizar.ps1 -Publicar` anota el historial de este archivo, junta los cambios de la laptop antes de subir y avisa si el commit falla
- 19/12/2026 — Se crea este CLAUDE.md con el contexto del proyecto para trabajar también desde la laptop
- 15/12/2026 — Actualizar agencias Shalom (15/12/2026)
- 07/12/2026 — Método de pago: Yape o tarjeta de crédito (aviso informativo de 5% adicional, también en el WhatsApp)
- 28/11/2026 — DNI o carnet de extranjería (C.E. con nombre manual), también en la boleta
- 28/11/2026 — Actualizar agencias Shalom (28/11/2026)
- 26/11/2026 — Agencias solo del distrito elegido; lista actualizada desde la nueva API de Shalom Pro (504 agencias)
- 26/11/2026 — Boleta o factura (RUC validado en SUNAT y placa) y alerta de datos incompletos
- 13/11/2026 — Plantilla con imágenes incrustadas para verse en cualquier vista
- 13/11/2026 — Logo en alta resolución
- 13/11/2026 — Logo más grande
- 13/11/2026 — Botón rojo 'Agencia SHALOM' con la van
- 13/11/2026 — Imágenes del logo y la van incrustadas en el formulario
- 13/11/2026 — Título '¡Pago confirmado!', imagen de envío en Agencia Shalom y botones compactos
- 13/11/2026 — Rediseño con colores de marca (franja negra, verde y azul) y logo
- 13/11/2026 — README: link con dominio propio
- 13/11/2026 — Dominio propio: envios.luxuryskincars.com
- 13/11/2026 — Formulario de envío Shalom con agencias y autollenado por DNI
