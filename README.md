# Repositorio de Pruebas Psicológicas — Perú

[![DOI](https://zenodo.org/badge/DOI/10.5281/zenodo.25871983.svg)](https://doi.org/10.5281/zenodo.25871983)

Selector web interactivo de **455 instrumentos psicológicos** (`P002`–`P456`) con evidencia psicométrica en población peruana, organizado en 13 dominios (incluye `Forense / Riesgo de violencia`, instrumentos de discapacidad y calidad de vida dentro de `Bienestar psicológico`, y adaptaciones en quechua y aymara).

**Sitio publicado:** https://littlebeunique.github.io/repositorio-de-pruebas-psicologicas/

## Funcionalidades principales (v2.0)

- **Búsqueda rápida global (`Ctrl+K` o `/`) y PWA sin conexión:** salta desde cualquier pestaña a cualquiera de las 455 pruebas o accesos rápidos, e instala el repositorio como app web progresiva (PWA) para trabajar offline en campo.
- **Asistente guiado (doble ruta):** pregunta inicial para distinguir **Fines de investigación** (tesis/artículos) vs. **Fines aplicativos** (clínica/escolar/organizacional), ajustando filtros, orden de preguntas, chips de historial navegables y ficha final.
- **Explorar catálogo (Tarjetas y Tabla compacta):** búsqueda insensible a tildes y multipalabra, **chips de filtros activos removibles en 1 clic**, filtros colapsables en móvil, ordenamiento (semáforo, duración, ítems, revisiones, A–Z), filtros por dominio, propósito, edad, permiso, semáforo normativo, **nivel A/B/C**, **duración**, perfil, revisiones/metaanálisis, **adaptación en quechua / lenguas originarias** y **DOI/enlace público**, con paginación progresiva y URL compartible (`?view=table`, etc.).
- **Comparador lado a lado (2 a 3 pruebas):** bandeja flotante persistente (`localStorage`), tabla comparativa completa, selector para agregar una 3.ª prueba y exportación en texto plano o enlace directo (`?compare=P037,P038`).
- **Mis baterías múltiples, plantillas Perú y generador APA 7 / Word:** administra varias baterías con nombre (`Tesis`, `Clínica`, etc.), carga en 1 clic **6 plantillas validadas en Perú** (APS, Quechua, Burnout docente, Adulto mayor, Pareja/Ciberabuso e IA/Tecnoestrés), estima ítems y tiempo total, genera automáticamente la **sección «Instrumentos» en APA 7** (con Tabla 1 y Referencias) lista para copiar o descargar en **Word (`.doc`)**, comparte por enlace (`?battery=P037,P038&bname=...`) y exporta a **CSV**, **RIS**, **BibTeX** o **PDF**.
- **Enlaces directos por prueba:** `?id=P037` abre directamente la ficha del instrumento con recomendaciones relacionadas.
- **Estadísticas y brechas en Perú:** gráficos interactivos (todos clicables para filtrar el catálogo) por dominio, semáforo normativo, permisos y grupos etarios, además de brechas de investigación.
- **Citas, permisos y tema oscuro:** botones **`Copiar cita APA 7`**, **`Copiar BibTeX`**, **`Exportar RIS`**, **`Copiar justificación`**, **`Copiar ficha técnica`**, **`Copiar plantilla de correo de solicitud`** y modo claro/oscuro persistente.

## Validación automática

Puedes verificar la integridad del catálogo y las referencias del DOM ejecutando:

```bash
node --check app.js && node --check data.js && node scripts/validate_catalog.mjs
```

## Nota ética y metodológica

Esta herramienta es un apoyo técnico y académico. Diferencia entre artículos revisados por pares, tesis locales y pruebas con baremos extranjeros o desactualizados. Verifica siempre la fuente original, la cualificación del aplicador (Nivel A/B/C) y los derechos de autor.

## Versión en Excel y CSV sincronizada (`web y excel`)

El repositorio incluye un libro de Excel y un CSV completamente sincronizados con `data.js` bajo el esquema exacto de `00_Indice_General_de_Pruebas`:

- **`Repositorio_Pruebas_Psicologicas_Peru.xlsx`:** libro de 3 hojas con formato profesional, filtros automáticos, encabezados congelados, enlaces clicables y fórmulas dinámicas (`00_Indice_General_de_Pruebas`, `01_Resumen_por_Dominio` y `02_Permisos_y_Contactos`).
- **`00_Indice_General_de_Pruebas.csv`:** tabla maestra en UTF-8 (con BOM) lista para importar directamente a Excel o Google Sheets.

Para regenerar ambos archivos cada vez que se actualice `data.js`:

```bash
python3 scripts/export_catalog_to_excel.py
```

## Sincronizar cambios desde Google Sheets

Exporta la pestaña `00_Indice_General_de_Pruebas` como CSV (`Archivo → Descargar → Valores separados por comas (.csv)`) y ejecuta:

```powershell
powershell -NoProfile -ExecutionPolicy Bypass -File scripts/sync_sheet_to_data.ps1 -CsvPath "00_Indice_General_de_Pruebas.csv"
```

Esto regenera `data.js` automáticamente con todos los campos, edades inferidas, semáforo normativo y permisos.

## Sugerir una prueba o reportar un error

Abre un Issue en [GitHub Issues](https://github.com/littlebeunique/repositorio-de-pruebas-psicologicas/issues/new) indicando sigla, constructo, referencia o enlace de validación en Perú y tipo de licencia.

## Cómo citar

Si utilizas este repositorio, su catálogo de instrumentos (web, Excel o CSV) o sus materiales en una tesis, artículo o informe, por favor cítalo así (también disponible en el botón **«Cite this repository»** de GitHub mediante [CITATION.cff](CITATION.cff)):

**APA 7:**

> Roman Carranza, J. A. (2027). *KhipuPsi — Repositorio de Pruebas Psicológicas del Perú* (Versión 3.0.1) [Conjunto de datos y software]. Zenodo. https://doi.org/10.5281/zenodo.25871983

**ORCID del autor:** [0000-0003-0514-9165](https://orcid.org/0000-0003-0514-9165)

**DOI permanente (Zenodo):** [https://doi.org/10.5281/zenodo.25871983](https://doi.org/10.5281/zenodo.25871983)

## Licencia

Este repositorio utiliza una doble licencia:

- **Código y scripts** (`app.js`, `sw.js`, `peru-map-data.js`, HTML, CSS, Python, PowerShell): licenciados bajo la [Licencia MIT](LICENSE). Se permite su uso, copia, modificación y distribución manteniendo el aviso de copyright y atribución.
- **Investigación, datos del catálogo y documentación** (`data.js`, Excel, CSV, `README.md`): licenciados bajo [Creative Commons Atribución-NoComercial 4.0 Internacional (CC BY-NC 4.0)](https://creativecommons.org/licenses/by-nc/4.0/). Se permite compartir y adaptar el material con fines **no comerciales**, siempre otorgando la atribución correspondiente al autor.

> **Nota:** Los instrumentos psicológicos referenciados dentro del catálogo conservan los derechos de autor y condiciones de licencia de sus respectivos autores y editoriales originales.

