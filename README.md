# Repositorio de Pruebas Psicológicas — Perú

Selector web interactivo de **148 instrumentos psicológicos** (`P002`–`P149`) con evidencia psicométrica en población peruana, organizado en 13 dominios (incluye `Forense / Riesgo de violencia`, instrumentos de discapacidad y calidad de vida dentro de `Bienestar psicológico`, y adaptaciones en quechua).

**Sitio publicado:** https://littlebeunique.github.io/repositorio-de-pruebas-psicologicas/

## Funcionalidades principales

- **Asistente guiado (doble ruta):** pregunta inicial para distinguir **Fines de investigación** (tesis/artículos) vs. **Fines aplicativos** (clínica/escolar/organizacional), ajustando filtros, orden de preguntas y ficha final.
- **Explorar catálogo:** búsqueda libre y filtros por dominio, propósito, edad, tipo de permiso (libre directo / solicitud al autor / licencia editorial), semáforo normativo en Perú, perfil, revisiones/metaanálisis y **adaptación en quechua / lenguas originarias**.
- **Comparador lado a lado (2 a 3 pruebas):** bandeja flotante persistente (`localStorage`), tabla comparativa completa, selector para agregar una 3.ª prueba y exportación en texto plano o enlace directo (`?compare=P037,P038`).
- **Mi batería (favoritos):** guarda tus instrumentos, estima ítems/tiempo total, y exporta a **resumen de texto**, **CSV (Excel)** o **impresión/PDF**.
- **Enlaces directos por prueba:** `?id=P037` abre directamente la ficha del instrumento.
- **Estadísticas y brechas en Perú:** gráficos por dominio (con clic para filtrar), semáforo normativo, permisos, grupos etarios y brechas de investigación.
- **Citas y permisos:** botón **`Copiar cita APA 7`**, **`Copiar justificación`**, **`Copiar ficha técnica`**, **`Copiar plantilla de correo de solicitud`** (solo cuando requiere autorización) y enlaces de reporte/sugerencia por GitHub Issues.

## Nota ética y metodológica

Esta herramienta es un apoyo técnico y académico. Diferencia entre artículos revisados por pares, tesis locales y pruebas con baremos extranjeros o desactualizados. Verifica siempre la fuente original, la cualificación del aplicador (Nivel A/B/C) y los derechos de autor.

## Sincronizar cambios desde Google Sheets

Exporta la pestaña `00_Indice_General_de_Pruebas` como CSV (`Archivo → Descargar → Valores separados por comas (.csv)`) y ejecuta:

```powershell
powershell -NoProfile -ExecutionPolicy Bypass -File scripts/sync_sheet_to_data.ps1 -CsvPath "00_Indice_General_de_Pruebas.csv"
```

Esto regenera `data.js` automáticamente con todos los campos, edades inferidas, semáforo normativo y permisos.

## Sugerir una prueba o reportar un error

Abre un Issue en [GitHub Issues](https://github.com/littlebeunique/repositorio-de-pruebas-psicologicas/issues/new) indicando sigla, constructo, referencia o enlace de validación en Perú y tipo de licencia.
