# Dossier de sustentación — Angelyn Lizbeth Lemos Rodríguez

Material para la defensa del proyecto de grado. Contiene el mapeo explícito entre la memoria
técnica y los módulos del sistema, y el guion sugerido de demostración en vivo.

## 1. Mapeo memoria técnica → módulos del sistema

| Elemento de la memoria técnica | Módulo del sistema | Cómo se cumple |
|---|---|---|
| Planteamiento del problema (Punto 1) | M11 «Acerca del proyecto» y M5 «Manual», sección 2 | Texto íntegro del planteamiento y la triple consecuencia |
| Objetivo general y específicos (Punto 4) | M11 y M5, sección 3 | Textos oficiales completos |
| Tabla 1 — Categorías de fallas | M4 «Fichas técnicas» y M5, sección 5 | Las 4 categorías literales como navegación de la biblioteca |
| Figura 2 — Flujo de atención | M3 «Clasificador de síntomas» y M11 | Diagrama visual del flujo + cuestionario guiado interactivo |
| Anexo A — Ficha modelo FT-OF-01 | M4 | Las 12 fichas siguen la estructura exacta (código, falla, causas, procedimiento, recurso QR, soporte, prevención) |
| Anexo B — Checklist (Tabla A2) | M7 | Los 10 ítems literales, interactivos, con veredicto |
| Anexo C — Registro de fallas | M6 | Digitalizado completo: formulario, filtros, CSV, persistencia local |
| Anexo D — Validación del manual | M8 | 6 criterios, escala 1–5, resumen agregado por criterio |
| Anexo E — Glosario (Tabla A5) | M9 | Los 9 términos con buscador instantáneo |
| Bibliografía con URLs oficiales | M10 «Recursos y QR» + cada ficha | 5 recursos con QR generados en cliente hacia las URLs reales |
| Recomendación 4 (respaldo previo) | M4 | Aviso de respaldo visible en toda ficha que modifica configuración |
| Objetivo específico 2 (versión PDF) | M5 | Ruta PDF funcional por impresión del navegador |

## 2. Guion sugerido de demostración en vivo (8–10 minutos)

1. **(0:00–0:45) Splash.** Abre la URL desplegada ante el jurado: emblema levitando, título en
   gradient, créditos de la autora. Señala que el splash aparece en cada carga.
2. **(0:45–2:00) Identidad del proyecto.** Pulsa «Iniciar diagnóstico» y ejecuta el modo
   **Medio** sobre la computadora del aula. Explica: «el sistema analiza realmente el equipo
   donde se abre, esté donde esté desplegado; nada está simulado».
3. **(2:00–3:30) Informe.** Muestra la puntuación de salud y la tabla de comprobaciones. Lee en
   voz alta la línea de transparencia («Análisis ejecutado dentro del entorno seguro del
   navegador sobre este equipo…»). Exporta el informe a PDF.
4. **(3:30–4:30) Cuestionario guiado (Profundo).** Si hay tiempo, ejecuta el modo Profundo y
   recorre 2–3 preguntas del cuestionario de síntomas hasta llegar a una ficha.
5. **(4:30–5:30) Ficha técnica.** Abre la ficha FT-OF-01 (ficha modelo del Anexo A): causas,
   procedimiento paso a paso, QR del recurso oficial de Microsoft y advertencia de respaldo.
   Escanea el QR con tu teléfono ante el jurado.
6. **(5:30–6:30) Checklist y registro.** Marca 2–3 ítems de la checklist (Anexo B) y registra un
   caso en el Registro de Fallas (Anexo C); recarga la página para demostrar la persistencia y
   exporta el CSV.
7. **(6:30–7:30) Manual y PDF.** Abre el visor del manual, usa el buscador y genera el PDF
   imprimible con portada institucional.
8. **(7:30–8:30) Cierre.** Muestra el módulo «Acerca»: flujo de la Figura 2 como diagrama,
   categorías de la Tabla 1 y supuestos honestos. Cierra con la analogía: «como el manual del
   televisor, pero vivo: diagnostica, orienta y registra».

## 3. Preguntas probables del jurado y respuestas técnicas

- **¿Cómo puede ser "real" un diagnóstico desde el navegador?** El sistema usa las APIs que el
  propio navegador expone (hardwareConcurrency, deviceMemory, Storage estimate, WebGL, Battery,
  Network Information, UA-CH). Cada comprobación declara qué API usó y qué midió; lo no
  medible se declara «No disponible» con su motivo técnico — jamás se fabrican valores.
- **¿Dónde se guardan los registros?** En el almacenamiento local del dispositivo
  (IndexedDB con fallback a localStorage). No hay backend ni servidores: privacidad total y
  despliegue gratuito en Cloudflare Pages.
- **¿Cómo se actualizaron los contenidos?** Todo vive en `src/data/*.json`: editar un JSON y
  redesplegar actualiza fichas, glosario y checklist sin tocar el código.
- **¿Qué pasa si un docente usa un navegador antiguo?** El propio diagnóstico lo detecta
  (comprobación SW-03) y advierte amablemente; el sistema funciona en las 2 últimas versiones
  de Chrome, Edge y Firefox.
- **¿Y si falla la conexión?** El sistema es estático; una vez cargado funciona en local y la
  exportación a PDF por impresión no requiere Internet.
