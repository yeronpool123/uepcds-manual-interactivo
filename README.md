<div align="center">
  <img src="public/assets/img/logo.png" alt="Emblema de la UEPCDS" width="112" />

  <h1>Manual Técnico Interactivo<br />para Detección y Corrección de Fallas en Software</h1>
  <p><strong>Una guía práctica para diagnosticar, atender y documentar problemas de software en el entorno educativo.</strong></p>

  <p>
    <img alt="JavaScript ES2022" src="https://img.shields.io/badge/JavaScript-ES2022-f7df1e?logo=javascript&logoColor=222" />
    <img alt="HTML5" src="https://img.shields.io/badge/HTML5-sem%C3%A1ntico-e34f26?logo=html5&logoColor=white" />
    <img alt="CSS3" src="https://img.shields.io/badge/CSS3-modular-1572b6?logo=css3&logoColor=white" />
    <img alt="Vite" src="https://img.shields.io/badge/Vite-5.4-646cff?logo=vite&logoColor=white" />
    <img alt="Cloudflare Pages" src="https://img.shields.io/badge/Cloudflare_Pages-deployable-f38020?logo=cloudflarepages&logoColor=white" />
    <img alt="Sin backend" src="https://img.shields.io/badge/Backend-sin_backend-6b7280" />
  </p>

  <p>
    <strong>Unidad Educativa Particular Cristiana Del Salvador (UEPCDS)</strong><br />
    Esmeraldas, Ecuador · Periodo lectivo 2026–2027
  </p>
</div>

---

## Acerca del proyecto

Este proyecto implementa la versión web interactiva del **Manual Técnico para la Detección y Corrección de Fallas en Software** de la UEPCDS. Reúne en un solo sitio el contenido de consulta y herramientas para orientar la atención de problemas de software en los equipos de la institución.

El desarrollo técnico se realizó **por encargo de una clienta** para apoyar su proyecto de grado. La autora del proyecto académico identificada en la documentación es **Angelyn Lizbeth Lemos Rodríguez**, estudiante de 3ro de Bachillerato Técnico en Informática, paralelo «A». La asesora indicada es **Ing. Vanessa Cedeño Rodríguez**.

> **Nota de atribución:** los archivos disponibles identifican a la autora y a la asesora, pero no incluyen el nombre ni los datos profesionales del desarrollador que atendió el encargo. Por ello, no se publican datos personales no verificados.

## El problema y el propósito

Ante una falla de software, docentes y personal educativo pueden carecer de una guía común para reconocer el problema, aplicar pasos seguros, saber cuándo escalarlo y dejar constancia de lo atendido. Esto puede dificultar la solución oportuna y la continuidad del soporte en los equipos.

El sistema busca **facilitar una atención ordenada y comprensible** mediante un manual consultable, procedimientos paso a paso, orientación inicial basada en síntomas y herramientas para registrar y revisar las acciones realizadas. Está dirigido principalmente a docentes y personal de la institución; no sustituye al soporte técnico especializado.

## Qué incluye

| Área | Funcionalidad |
|---|---|
| **Diagnóstico del equipo** | Comprobaciones agrupadas en tres niveles: Rápido, Medio y Profundo. Presenta mediciones que el navegador permite obtener, una puntuación orientativa y un informe imprimible o exportable mediante la función de impresión del navegador. |
| **Orientación por síntomas** | Cuestionario guiado que ayuda a identificar una categoría de falla y encontrar una ficha técnica relacionada. |
| **Biblioteca técnica** | 12 fichas organizadas para consultar causas, procedimientos, prevención y recursos de apoyo. |
| **Manual interactivo** | Contenido organizado por secciones, con navegación y búsqueda; se puede imprimir o guardar como PDF desde el navegador. |
| **Registro de fallas** | Permite documentar casos, buscar y filtrar registros, eliminarlos y exportarlos a CSV. |
| **Herramientas de apoyo** | Checklist de 10 ítems, validación del manual, glosario y 5 recursos con códigos QR generados en el navegador. |

El diagnóstico corre en el entorno del navegador y **no instala software ni solicita privilegios de administrador**. Sus resultados están limitados a la información que las APIs disponibles en ese navegador pueden exponer; cuando una medición no se puede realizar, se muestra como no disponible. No es un análisis antivirus ni una inspección completa del sistema operativo.

## Tecnologías

<div align="center">
  <img alt="JavaScript" src="https://img.shields.io/badge/JavaScript-ES2022-f7df1e?logo=javascript&logoColor=222" />
  <img alt="HTML5" src="https://img.shields.io/badge/HTML5-e34f26?logo=html5&logoColor=white" />
  <img alt="CSS3" src="https://img.shields.io/badge/CSS3-1572b6?logo=css3&logoColor=white" />
  <img alt="Vite" src="https://img.shields.io/badge/Vite-5.4-646cff?logo=vite&logoColor=white" />
  <img alt="JSON" src="https://img.shields.io/badge/Datos-JSON-292929?logo=json&logoColor=white" />
  <img alt="QRCode" src="https://img.shields.io/badge/QR-qrcode_1.5.4-7c3a0b" />
</div>

| Componente | Tecnología / decisión |
|---|---|
| Interfaz | HTML5 semántico y CSS3 modular, con variables de diseño y hoja de estilos para impresión. |
| Lógica | JavaScript nativo con módulos ES y destino ES2022; no usa un framework de interfaz. |
| Desarrollo y build | Vite 5.4.11; genera archivos estáticos en `dist/`. |
| Contenido | Archivos JSON versionados en `src/data/`, importados y empaquetados por Vite. |
| Persistencia en el dispositivo | IndexedDB con fallback a `localStorage`; no requiere una base de datos remota. |
| Códigos QR | `qrcode` 1.5.4; crea los códigos en el cliente y permite descargar su imagen PNG. |
| Enrutamiento | Navegación cliente mediante rutas hash gestionadas por el router del proyecto. |
| Publicación | Sitio estático; la configuración incluida permite desplegarlo en Cloudflare Pages. No hay servidor de aplicación ni API propia. |

## Arquitectura

La aplicación se organiza por capas: el navegador carga la interfaz; los módulos implementan cada área funcional; los datos de contenido se mantienen separados en JSON; y el almacenamiento del navegador conserva los registros y las valoraciones localmente. Vite resuelve los módulos y produce el sitio estático que puede publicarse en Cloudflare Pages.

```mermaid
flowchart TD
    U["Usuario / navegador"]
    UI["Interfaz<br/>HTML + CSS"]
    APP["Aplicación JavaScript<br/>router · estado · módulos"]
    MOD["Módulos funcionales<br/>diagnóstico · síntomas · fichas<br/>manual · registro · recursos"]
    JSON["Contenido empaquetado<br/>JSON en src/data/"]
    API["APIs disponibles<br/>en el navegador"]
    LOCAL["Almacenamiento local<br/>IndexedDB → fallback localStorage"]
    QR["Generación de QR<br/>qrcode en el cliente"]
    VITE["Vite<br/>desarrollo y build"]
    STATIC["Archivos estáticos<br/>dist/"]
    CF["Cloudflare Pages<br/>u otro hosting estático"]

    U --> UI --> APP --> MOD
    MOD --> JSON
    MOD --> API
    MOD --> LOCAL
    MOD --> QR
    APP -. "desarrollo / compilación" .-> VITE
    VITE --> STATIC --> CF
    CF --> U
```

### Privacidad y límites

- Los registros, el estado del checklist y las valoraciones se almacenan en el dispositivo del usuario. La aplicación no tiene backend ni transmite esos datos a una API propia.
- La disponibilidad de las mediciones depende del navegador, del dispositivo y de sus permisos; los resultados no representan una inspección de bajo nivel del sistema.
- El documento HTML solicita tipografías a **Google Fonts** cuando hay conexión; si no están disponibles, se usan fuentes de respaldo. Esa solicitud de recursos externos es independiente del almacenamiento local de la aplicación.
- El sitio es estático y puede cargarse sin un servidor de aplicación; los enlaces a recursos oficiales y las tipografías externas sí requieren conexión para acceder a ellos.

## Arquitectura del repositorio

```text
.
├── index.html                 # Documento HTML y punto de montaje de la aplicación
├── package.json               # Scripts y dependencias
├── vite.config.js             # Configuración de Vite y salida dist/
├── public/
│   ├── _headers               # Cabeceras de Cloudflare Pages
│   ├── _redirects             # Fallback de rutas para el sitio
│   └── assets/img/logo.png    # Emblema institucional
└── src/
    ├── main.js                # Ensamblaje de módulos y rutas
    ├── data/                  # Contenido y catálogos JSON
    ├── js/
    │   ├── core/              # Router, estado, persistencia, utilidades e iconos
    │   ├── diagnostico/       # Comprobaciones, puntuación e informe
    │   ├── sintomas/          # Árbol de decisión y orientación
    │   ├── fichas/            # Biblioteca de fichas técnicas
    │   ├── manual/            # Visor del manual
    │   ├── registro/          # Registro de fallas y exportación CSV
    │   ├── qr/                # Recursos y códigos QR
    │   └── modulos/           # Inicio, checklist, validación y acerca
    └── styles/                # Tokens, estilos base, componentes e impresión
```

## Empezar en local

**Requisitos:** Node.js y npm instalados.

```bash
npm install
npm run dev
```

Vite muestra en la terminal la dirección local de desarrollo (por defecto, `http://localhost:5173`).

| Comando | Uso |
|---|---|
| `npm run dev` | Inicia el servidor de desarrollo con recarga en caliente. |
| `npm run build` | Genera el sitio de producción en `dist/`. |
| `npm run preview` | Sirve localmente el build de `dist/` para revisarlo antes del despliegue. |

## Publicar en Cloudflare Pages

### Con conexión al repositorio

1. Sube el proyecto a GitHub.
2. En Cloudflare Pages, crea un proyecto conectado a ese repositorio.
3. Configura el comando de compilación como `npm run build`.
4. Configura el directorio de salida como `dist`.
5. Inicia el despliegue.

### Con Wrangler

```bash
npm install -g wrangler
wrangler login
npm run build
wrangler pages deploy dist
```

Los archivos `public/_headers` y `public/_redirects` se incorporan al sitio estático durante el build.

## Documentación del proyecto

- [Guía de uso](GUIA-DE-USO.md): instrucciones para utilizar los módulos del sistema.
- [Dossier de sustentación](DOSSIER-SUSTENTACION.md): relación entre la memoria técnica, los módulos y la demostración del proyecto.

## Estructura del contenido

El contenido del sistema se mantiene en `src/data/`. Por ejemplo, las fichas, el checklist, el glosario, las comprobaciones, los recursos QR y el árbol de síntomas se pueden revisar o actualizar allí. Después de un cambio, ejecuta `npm run build` para comprobar que el proyecto compila.

## Estado del proyecto

Proyecto académico de la **Unidad Educativa Particular Cristiana Del Salvador**, Esmeraldas, Ecuador. La documentación identifica como autora a Angelyn Lizbeth Lemos Rodríguez y como asesora a la Ing. Vanessa Cedeño Rodríguez. La información de publicación y contacto del desarrollador técnico no consta en los archivos disponibles.
