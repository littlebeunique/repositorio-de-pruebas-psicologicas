#!/usr/bin/env node
import fs from "node:fs";
import path from "node:path";
import vm from "node:vm";
import { fileURLToPath } from "node:url";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const rootDir = path.resolve(__dirname, "..");

const errors = [];
const warnings = [];

function readRepoFile(relPath) {
  return fs.readFileSync(path.join(rootDir, relPath), "utf8");
}

const dataSrc = readRepoFile("data.js");
const appSrc = readRepoFile("app.js");
const htmlSrc = readRepoFile("index.html");

// 1. Parse data.js
const sandbox = { window: {} };
try {
  vm.runInNewContext(dataSrc, sandbox, { filename: "data.js" });
} catch (err) {
  errors.push(`Error de sintaxis en data.js: ${err.message}`);
}

const catalog = sandbox.window.PRUEBAS_CATALOG;
if (!catalog || !catalog.instruments || typeof catalog.instruments !== "object") {
  errors.push("data.js debe definir window.PRUEBAS_CATALOG.instruments");
}

// 2. Check all DOM IDs referenced in app.js exist in index.html
const referencedIds = [...appSrc.matchAll(/document\.getElementById\("([^"]+)"\)/g)].map(
  (m) => m[1]
);
const missingIds = referencedIds.filter((id) => !htmlSrc.includes(`id="${id}"`));
if (missingIds.length > 0) {
  errors.push(`IDs referenciados en app.js ausentes en index.html: ${missingIds.join(", ")}`);
}

// 3. Extract DOMAIN_META and USO_META keys from app.js
function extractObjectKeys(src, constName) {
  const re = new RegExp(`const\\s+${constName}\\s*=\\s*\\{([\\s\\S]*?)\\n\\s*\\};`);
  const m = src.match(re);
  if (!m) return null;
  const keys = new Set();
  for (const lineMatch of m[1].matchAll(/^\s*"([^"]+)"\s*:/gm)) {
    keys.add(lineMatch[1]);
  }
  return keys;
}

const domainMetaKeys = extractObjectKeys(appSrc, "DOMAIN_META");
const usoMetaKeys = extractObjectKeys(appSrc, "USO_META");

if (catalog && catalog.instruments) {
  const requiredFields = [
    "id",
    "nombre",
    "sigla",
    "dominio",
    "uso",
    "constructo",
    "rangoEdad",
    "autores",
    "numItems",
    "tiempo",
    "tiempoBucket",
    "nivel",
    "vigencia",
    "vigenciaBucket",
    "tipoPermiso"
  ];
  const validTimeBuckets = new Set(["breve", "moderado", "extenso"]);
  const validVigenciaBuckets = new Set([
    "vigente",
    "local_tesis",
    "por_actualizar",
    "desactualizado",
    "sin_baremos"
  ]);
  const validPermisos = new Set(["libre_directo", "solicitud_autor", "licencia_editorial"]);
  const validAges = new Set(["ninos", "adolescentes", "jovenes", "adultos", "adultos_mayores"]);

  const seenSiglas = new Map();
  let publicLinks = 0;

  for (const [key, inst] of Object.entries(catalog.instruments)) {
    if (inst.id !== key) {
      errors.push(`Clave "${key}" no coincide con inst.id "${inst.id}"`);
    }

    for (const field of requiredFields) {
      if (!inst[field] || String(inst[field]).trim() === "") {
        errors.push(`[${key}] Campo obligatorio vacío: ${field}`);
      }
    }

    if (!Array.isArray(inst.edades) || inst.edades.length === 0) {
      errors.push(`[${key}] edades debe ser un array no vacío`);
    } else {
      for (const age of inst.edades) {
        if (!validAges.has(age)) {
          errors.push(`[${key}] Edad desconocida: "${age}"`);
        }
      }
    }

    if (!validTimeBuckets.has(inst.tiempoBucket)) {
      errors.push(`[${key}] tiempoBucket inválido: "${inst.tiempoBucket}"`);
    }
    if (!validVigenciaBuckets.has(inst.vigenciaBucket)) {
      errors.push(`[${key}] vigenciaBucket inválido: "${inst.vigenciaBucket}"`);
    }
    if (!validPermisos.has(inst.tipoPermiso)) {
      errors.push(`[${key}] tipoPermiso inválido: "${inst.tipoPermiso}"`);
    }

    if (domainMetaKeys && !domainMetaKeys.has(inst.dominio)) {
      errors.push(`[${key}] Dominio "${inst.dominio}" no existe en DOMAIN_META de app.js`);
    }
    if (usoMetaKeys && !usoMetaKeys.has(inst.uso)) {
      errors.push(`[${key}] Uso "${inst.uso}" no existe en USO_META de app.js`);
    }

    const siglaKey = String(inst.sigla || "").trim().toLowerCase();
    if (seenSiglas.has(siglaKey)) {
      errors.push(
        `Sigla duplicada "${inst.sigla}": ${seenSiglas.get(siglaKey)} y ${key}`
      );
    } else if (siglaKey) {
      seenSiglas.set(siglaKey, key);
    }

    if (inst.enlace && String(inst.enlace).trim() !== "") {
      try {
        const parsedUrl = new URL(inst.enlace);
        if (parsedUrl.protocol !== "http:" && parsedUrl.protocol !== "https:") {
          errors.push(`[${key}] Enlace con protocolo no válido: ${inst.enlace}`);
        } else if (inst.enlace.includes("drive.google.com")) {
          warnings.push(`[${key}] Enlace apunta a drive.google.com (preferir DOI/repositorio público)`);
        } else {
          if (parsedUrl.protocol === "http:") {
            warnings.push(`[${key}] Enlace usa http:// en lugar de https://: ${inst.enlace}`);
          }
          publicLinks++;
        }
      } catch {
        errors.push(`[${key}] Enlace malformado: ${inst.enlace}`);
      }
    }

    if (inst.revisionesMeta && inst.revisionesMeta.estado === "con_evidencia") {
      const refs = inst.revisionesMeta.referencias;
      if (!Array.isArray(refs) || refs.length === 0) {
        warnings.push(`[${key}] revisionesMeta marcado con_evidencia pero sin array referencias`);
      }
    }

    if (inst.tipoPermiso !== "libre_directo") {
      const contact = String(inst.contactoPermiso || "").trim();
      if (!/https?:\/\/|@|www\.|\.(com|org|pe|es|edu|net)\b/i.test(contact)) {
        errors.push(
          `[${key}] Requiere permiso (${inst.tipoPermiso}) pero contactoPermiso no incluye correo ni portal oficial`
        );
      }
    }
  }

  const total = Object.keys(catalog.instruments).length;
  if (typeof catalog.total === "number" && catalog.total !== total) {
    errors.push(`catalog.total (${catalog.total}) no coincide con el número real de instrumentos (${total})`);
  }

  // 4. Verify duplicate HTML IDs
  const htmlIds = [...htmlSrc.matchAll(/\bid="([^"]+)"/g)].map((m) => m[1]);
  const seenHtmlIds = new Set();
  for (const hid of htmlIds) {
    if (seenHtmlIds.has(hid)) {
      errors.push(`ID duplicado en index.html: "${hid}"`);
    }
    seenHtmlIds.add(hid);
  }

  // 5. Verify BATTERY_TEMPLATES IDs in app.js exist in catalog
  const tplMatch = appSrc.match(/const BATTERY_TEMPLATES = (\[[\s\S]*?\n  \]);/);
  if (tplMatch) {
    try {
      const templates = vm.runInNewContext(tplMatch[1], {});
      for (const tpl of templates) {
        for (const tid of tpl.ids || []) {
          if (!catalog.instruments[tid]) {
            errors.push(`Plantilla "${tpl.id}" referencia ID inexistente: "${tid}"`);
          }
        }
      }
    } catch (err) {
      warnings.push(`No se pudo analizar BATTERY_TEMPLATES: ${err.message}`);
    }
  }

  // 6. Verify index.html and sw.js cache-busting versions match
  if (fs.existsSync(path.join(rootDir, "sw.js"))) {
    const swSrc = readRepoFile("sw.js");
    const htmlAssets = [
      ...htmlSrc.matchAll(/(?:href|src)="((?:styles\.css|data\.js|app\.js)\?v=\d+)"/g)
    ].map((m) => m[1]);
    const swAssets = [
      ...swSrc.matchAll(/"\.\/((?:styles\.css|data\.js|app\.js)\?v=\d+)"/g)
    ].map((m) => m[1]);
    if (htmlAssets.join(",") !== swAssets.join(",")) {
      errors.push(
        `Desfase de versiones de caché entre index.html (${htmlAssets.join(", ")}) y sw.js (${swAssets.join(", ")})`
      );
    }
  }

  console.log(
    `Catálogo verificado: ${total} instrumentos | ${referencedIds.length} IDs DOM | ${publicLinks} enlaces públicos/DOI`
  );
}

if (warnings.length > 0) {
  console.warn("\nAdvertencias:");
  warnings.forEach((w) => console.warn(`  - ${w}`));
}

if (errors.length > 0) {
  console.error("\nErrores detectados:");
  errors.forEach((e) => console.error(`  - ${e}`));
  process.exit(1);
}

console.log("✓ Validación completada sin errores.");
