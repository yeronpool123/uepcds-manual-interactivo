/**
 * video-guides.js ? URLs reales de YouTube para recursos de apoyo.
 * Fuente ?nica (centralizada) para QR y enlaces de video.
 */
export const VIDEO_GUIDES = {
  // Video principal para el Paso 3 del Flujo de Atenci?n (General / Arranque y fallas comunes)
  general: 'http://www.youtube.com/watch?v=1GVQjNs2ysY',
  // Reparaci?n de Windows / lentitud / SFC / DISM / archivos temporales
  sistemaOperativo: 'http://www.youtube.com/watch?v=FY5jL1ib_4s',
  // Reparaci?n r?pida de archivos del sistema con un comando
  comandoRapido: 'http://www.youtube.com/watch?v=ousILkmNL0E',
  // Mantenimiento preventivo b?sico y gratuito
  mantenimiento: 'http://www.youtube.com/watch?v=4A80TPXqg6I',
  // Problemas de impresora, red, sonido o video
  perifericosYRed: 'http://www.youtube.com/watch?v=6vxAZicY1nI',
  // Error de programas que no inician (DLL faltante / incompatibilidad)
  incompatibilidadDLL: 'http://www.youtube.com/watch?v=2-ghEhXinf8'
};

/** Devuelve el video recomendado seg?n la categor?a de la ficha. */
export function videoPorCategoria(categoriaId) {
  const mapa = {
    so: VIDEO_GUIDES.sistemaOperativo,
    of: VIDEO_GUIDES.incompatibilidadDLL,
    av: VIDEO_GUIDES.mantenimiento,
    ic: VIDEO_GUIDES.perifericosYRed
  };
  return mapa[categoriaId] || VIDEO_GUIDES.general;
}
