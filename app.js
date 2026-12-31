(function () {
  "use strict";

  let catalog = structuredClone(window.PRUEBAS_CATALOG);

  const AGE_LABELS = {
    ninos: { label: "Niños (5–12 años)", desc: "Infancia y primaria" },
    adolescentes: { label: "Adolescentes (12–17 años)", desc: "Secundaria / pubertad" },
    jovenes: { label: "Jóvenes / Universitarios (18–25 años)", desc: "Educación superior / adultez temprana" },
    adultos: { label: "Adultos (26–59 años)", desc: "Población adulta general o laboral" },
    adultos_mayores: { label: "Adultos mayores (60+ años)", desc: "Evaluación geriátrica o cognitiva" }
  };

  const DOMAIN_META = {
    "Emocional/Clínico": "Depresión, ansiedad, estrés, regulación emocional, afrontamiento, trauma, sueño, suicidio, autoestima o IE",
    "Bienestar psicológico": "Salud mental positiva, bienestar, afectividad, apoyo social, autoeficacia, soledad y resiliencia (BIEPS, MHC-SF, WHO-5, SWLS, PANAS, MSPSS, EAG, DJGLS, CD-RISC-10)",
    "Pareja / Amor e infidelidad": "Amor romántico, mitos, estilos de amor, infidelidad, celos, apego adulto, dependencia emocional y violencia en noviazgo",
    "Familia": "Funcionalidad familiar, APGAR familiar y clima social familiar (FACES-III, APGAR-F, FES)",
    "Organizacional / Académico": "Clima y satisfacción laboral, engagement, burnout, estrés y ansiedad ante exámenes (CL-SPC, SL-SPC, UWES, MBI, SISCO, EPA, TAI-E)",
    "Adicciones / Conductas de riesgo": "Consumo de alcohol/sustancias, adicción a internet y trastorno por videojuegos (AUDIT, ASSIST, CAGE, IAT, IGDS9-SF)",
    "Diversidad sexual y LGBTIQ+": "Estudios en población LGBTIQ+ (EAH, Florecimiento, Discriminación) y actitudes sociales hacia diversidad (EAH-10, EANT)",
    "Tecnología / IA": "Uso, aceptación, actitudes y dependencia hacia la inteligencia artificial y ChatGPT",
    "Personalidad": "Rasgos normales, estilos de personalidad o psicopatología de la personalidad",
    "Cognitiva": "Tamizaje cognitivo (MMSE, MoCA, RUDAS, T@M, Reloj), lectura (PROLEC-R) o atención (CARAS-R, d2)",
    "Inteligencia": "Capacidad intelectual general, factor g o aptitudes mentales (Raven, PMA, TONI-2, BARSIT, WISC-V, WAIS-IV)",
    "Neuropsicológica": "Evaluación neuropsicológica, desarrollo psicomotor infantil (TEPSI, EEDP, M-CHAT-R/F), funciones ejecutivas y visomotricidad (NEUROPSI, Stroop, BANFE, Bender-II, ROCF, WCST, TMT)",
    "Forense / Riesgo de violencia": "Valoración estructurada de riesgo de violencia, psicopatía, agresividad y simulación (PCL-R, HCR-20, SARA, AQ Buss-Perry, SIMS)"
  };

  const USO_META = {
    "Tamizaje / Cribado clínico": "Detección rápida de sospecha clínica o riesgo en pocos minutos",
    "Diagnóstico / Apoyo clínico": "Evaluación profunda para formulación diagnóstica o seguimiento",
    "Evaluación normal (rasgos/adaptación)": "Caracterización de rasgos, aptitudes, bienestar, inteligencia emocional o adaptación",
    "Solo investigación / Tamizaje grupal": "Estudios académicos o muestreo grupal (con reserva para diagnóstico individual)"
  };

  const TIME_META = {
    breve: { label: "Breve (hasta 10 minutos)", desc: "Aplicación ágil, ideal para tamizaje o encuestas" },
    moderado: { label: "Moderado (11 a 25 minutos)", desc: "Equilibrio entre extensión y detalle" },
    extenso: { label: "Extenso (26+ minutos)", desc: "Evaluación amplia o multifacética" }
  };

  function isAppliedSuitable(inst) {
    return inst.uso !== "Solo investigación / Tamizaje grupal";
  }

  function levelAllows(instNivel, chosen) {
    const n = (instNivel || "").toUpperCase();
    if (chosen === "C") return true;
    if (chosen === "B") return n.includes("A") || n.includes("B");
    if (chosen === "A") return n.includes("A");
    return true;
  }

  function normalizeText(str) {
    return String(str || "")
      .normalize("NFD")
      .replace(/[\u0300-\u036f]/g, "")
      .toLowerCase();
  }

  const INDIGENOUS_LANG_RE =
    /\b(quechua|aimara|aymara|shipibo|ashaninka|awajun|lenguas?\s+originarias?|lenguas?\s+indigenas?|lenguas?\s+nativas?)\b/;

  function matchesIndigenousLanguage(inst) {
    const ctxText = normalizeText(
      [
        inst.adaptacionPeru,
        inst.rangoEdad,
        inst.vigencia,
        inst.observaciones,
        inst.baremos,
        inst.nombre
      ].join(" ")
    );
    return INDIGENOUS_LANG_RE.test(ctxText);
  }

  function parseItems(val) {
    const raw = String(val || "").trim();
    if (!raw) return null;
    const norm = normalizeText(raw);

    // Explicit item count inside descriptive text, e.g. "14 líneas (658 ítems)"
    const explicitMatch = norm.match(/(\d+)\s*items?\b/);
    if (explicitMatch) return Number(explicitMatch[1]);

    // Exclude non-item structural units (subtests, plates, cards, figures, tetrads)
    if (/\b(subtests?|subpruebas?|laminas?|figuras?|tarjetas?|tetradas?)\b/.test(norm)) {
      return null;
    }

    // Leading range like "9-10" or "12-24 (según subescala)"
    const rangeMatch = norm.match(/^\s*(\d+)\s*[-–]\s*(\d+)/);
    if (rangeMatch) {
      return Math.round((Number(rangeMatch[1]) + Number(rangeMatch[2])) / 2);
    }

    // Leading primary count like "57 / 83", "10 (9 sin ítem 8)", "77 (cribado)"
    const leadMatch = norm.match(/^\s*(\d+)/);
    return leadMatch ? Number(leadMatch[1]) : null;
  }

  const STOP_WORDS = new Set([
    "para", "como", "sobre", "entre", "desde", "hasta", "segun", "hacia",
    "nivel", "grado", "escala", "prueba", "indice", "medida", "general",
    "percibida", "percibido", "evaluacion", "cribado", "tamizaje", "uso"
  ]);

  function extractKeywords(text) {
    return normalizeText(text)
      .split(/[^a-z0-9]+/)
      .filter((w) => w.length >= 4 && !STOP_WORDS.has(w));
  }

  function getRelatedInstruments(inst, pool, limit) {
    const baseKeywords = new Set(extractKeywords(inst.constructo));
    const baseAges = new Set(inst.edades || []);
    const vigenciaRank = {
      vigente: 4,
      local_tesis: 3,
      por_actualizar: 2,
      desactualizado: 1,
      sin_baremos: 0
    };

    return (pool || [])
      .filter((p) => p.id !== inst.id)
      .map((cand) => {
        let score = 0;
        if (cand.dominio === inst.dominio) score += 50;
        if (cand.uso === inst.uso) score += 15;

        const candKeywords = new Set(extractKeywords(cand.constructo));
        candKeywords.forEach((w) => {
          if (baseKeywords.has(w)) score += 12;
        });

        (cand.edades || []).forEach((age) => {
          if (baseAges.has(age)) score += 4;
        });

        score += vigenciaRank[cand.vigenciaBucket] || 0;
        return { cand, score };
      })
      .sort((a, b) => b.score - a.score || a.cand.id.localeCompare(b.cand.id))
      .slice(0, limit)
      .map((entry) => entry.cand);
  }

  function getSemaphore(inst, track) {
    switch (inst.vigenciaBucket) {
      case "vigente":
        return {
          level: "verde",
          shortLabel: "Vigente Perú",
          pillClass: "sem-pill sem-verde",
          bannerClass: "semaphore-banner sem-verde",
          explanation:
            track === "investigacion"
              ? `Semáforo VERDE (${inst.vigencia}): cuenta con evidencia psicométrica peruana vigente apta para investigación.`
              : `Semáforo normativo VERDE (${inst.vigencia}): cuenta con estudios o baremos peruanos vigentes.`
        };
      case "local_tesis":
      case "por_actualizar":
        return {
          level: "ambar",
          shortLabel: inst.vigenciaBucket === "local_tesis" ? "Tesis local" : "Por actualizar",
          pillClass: "sem-pill sem-ambar",
          bannerClass: "semaphore-banner sem-ambar",
          explanation:
            track === "investigacion"
              ? `Semáforo ÁMBAR (${inst.vigencia}): antecedente en tesis regionales o con antigüedad moderada; reporta esta limitación en el método de tu estudio.`
              : `Semáforo normativo ÁMBAR (${inst.vigencia}): normas provenientes de tesis regionales o con antigüedad moderada; verifica que tu muestra coincida.`
        };
      default:
        return {
          level: "rojo",
          shortLabel: inst.vigenciaBucket === "desactualizado" ? "Desactualizado" : "Sin baremos Perú",
          pillClass: "sem-pill sem-rojo",
          bannerClass: "semaphore-banner sem-rojo",
          explanation:
            track === "investigacion"
              ? `Modo investigación (${inst.vigencia}): aunque no tenga baremos nacionales vigentes, puede ser útil para análisis cuantitativo/estructural (AFC, correlaciones, SEM) si declaras la reserva normativa.`
              : `Semáforo normativo ALERTA (${inst.vigencia}): baremos antiguos o extranjeros; úsala con mucha cautela en evaluación individual.`
        };
    }
  }

  // --- PASOS COMPARTIDOS Y DIFERENCIADOS POR ENFOQUE ---
  const ENTRY_STEP = {
    id: "enfoque",
    context: "Pregunta inicial · Propósito",
    question: "¿Para qué fines vas a utilizar el instrumento?",
    help: "Las preguntas siguientes y el criterio de la ficha se adaptarán automáticamente a tu objetivo.",
    getOptions(candidates) {
      const aplCount = candidates.filter(isAppliedSuitable).length;
      return [
        {
          value: "investigacion",
          label: "Fines de investigación (tesis / artículos)",
          description: "Prioriza validez estructural (AFC/invarianza), confiabilidad (α/ω), acceso abierto y revisiones/metaanálisis.",
          count: candidates.length,
          track: "investigacion",
          predicate: () => true
        },
        {
          value: "aplicativo",
          label: "Fines aplicativos (clínica / escolar / organizacional)",
          description: "Excluye pruebas de 'Solo investigación', prioriza baremos vigentes, nivel A/B/C y criterios éticos de aplicación.",
          count: aplCount,
          track: "aplicativo",
          predicate: isAppliedSuitable
        }
      ];
    }
  };

  function makeDomainStep(contextLabel, questionText) {
    return {
      id: "dominio",
      context: contextLabel,
      question: questionText,
      help: "Solo se muestran dominios con pruebas compatibles en tu catálogo.",
      getOptions(candidates) {
        const counts = countBy(candidates, (p) => p.dominio);
        return Object.keys(counts)
          .sort((a, b) => counts[b] - counts[a])
          .map((dom) => ({
            value: dom,
            label: dom,
            description: DOMAIN_META[dom] || "Instrumentos registrados en esta categoría",
            count: counts[dom],
            predicate: (p) => p.dominio === dom
          }));
      }
    };
  }

  const USO_STEP = {
    id: "uso",
    context: "Finalidad aplicada",
    question: "¿Qué tipo de intervención o evaluación aplicada necesitas?",
    help: "Distingue entre cribado breve, apoyo diagnóstico o evaluación de rasgos normales.",
    getOptions(candidates) {
      const counts = countBy(candidates, (p) => p.uso);
      return Object.keys(counts).map((uso) => ({
        value: uso,
        label: uso,
        description: USO_META[uso] || "",
        count: counts[uso],
        predicate: (p) => p.uso === uso
      }));
    }
  };

  const AGE_STEP = {
    id: "edad",
    context: "Población objetivo",
    question: "¿A qué grupo etario está dirigida la evaluación?",
    help: "Solo aparecen rangos etarios cubiertos por las pruebas restantes.",
    getOptions(candidates) {
      return Object.keys(AGE_LABELS)
        .map((ageKey) => {
          const matching = candidates.filter((p) => (p.edades || []).includes(ageKey));
          return {
            value: ageKey,
            label: AGE_LABELS[ageKey].label,
            description: AGE_LABELS[ageKey].desc,
            count: matching.length,
            predicate: (p) => (p.edades || []).includes(ageKey)
          };
        })
        .filter((o) => o.count > 0);
    }
  };

  const ACCESS_STEP = {
    id: "acceso",
    context: "Permisos y autorización",
    question: "¿Qué tipo de permiso o autorización puedes gestionar?",
    help: "Los comités de ética y jurados de tesis suelen pedir autorización cuando la prueba no es de uso libre directo.",
    getOptions(candidates) {
      const directos = candidates.filter((p) => p.tipoPermiso === "libre_directo");
      const hastaAutor = candidates.filter(
        (p) => p.tipoPermiso === "libre_directo" || p.tipoPermiso === "solicitud_autor"
      );
      const todos = candidates;
      if (directos.length === todos.length) return [];
      const opts = [];
      if (directos.length > 0) {
        opts.push({
          value: "solo_directo",
          label: "Solo uso libre directo (sin trámite ni licencia)",
          description: "Dominio público o acceso abierto; basta citar al autor y la validación peruana.",
          count: directos.length,
          predicate: (p) => p.tipoPermiso === "libre_directo"
        });
      }
      if (hastaAutor.length > directos.length) {
        opts.push({
          value: "hasta_autor",
          label: "Libre directo + puedo solicitar autorización al autor",
          description: "Incluye pruebas que piden correo o formulario al autor/creador.",
          count: hastaAutor.length,
          predicate: (p) => p.tipoPermiso === "libre_directo" || p.tipoPermiso === "solicitud_autor"
        });
      }
      opts.push({
        value: "cualquiera",
        label: "Cualquier prueba (incluye licencias editoriales/comerciales)",
        description: "Incluye editoriales como Giunti/Pearson, Hogrefe TEA, MHS, PAR o Mind Garden.",
        count: todos.length,
        predicate: () => true
      });
      return opts.length >= 2 ? opts : [];
    }
  };

  const REVIEWS_STEP = {
    id: "revisiones",
    context: "Síntesis de evidencia",
    question: "¿Priorizas instrumentos con revisiones sistemáticas o metaanálisis vinculados?",
    help: "En investigación, contar con una revisión o metaanálisis fortalece la justificación del marco metodológico.",
    getOptions(candidates) {
      const conRev = candidates.filter(
        (p) => p.revisionesMeta && p.revisionesMeta.estado === "con_evidencia"
      );
      const sinRev = candidates.filter(
        (p) => !p.revisionesMeta || p.revisionesMeta.estado !== "con_evidencia"
      );
      if (conRev.length === 0 || sinRev.length === 0) return [];
      return [
        {
          value: "solo_con_revision",
          label: "Sí, mostrar solo con revisión sistemática o metaanálisis",
          description: "Respaldo de síntesis previa en Perú o RG global.",
          count: conRev.length,
          predicate: (p) => p.revisionesMeta && p.revisionesMeta.estado === "con_evidencia"
        },
        {
          value: "todas_investigacion",
          label: "Incluir también pruebas con validaciones primarias",
          description: "Mantiene instrumentos válidos aunque aún no tengan revisión sistemática.",
          count: candidates.length,
          predicate: () => true
        }
      ];
    }
  };

  const LEVEL_STEP = {
    id: "nivel",
    context: "Cualificación del aplicador",
    question: "¿Qué nivel de aplicador (A/B/C) tienes habilitado para la evaluación?",
    help: "Según estándares APA/ITC: Nivel A (básico), Nivel B (psicólogo capacitado), Nivel C (especialista clínico).",
    getOptions(candidates) {
      const aOnly = candidates.filter((p) => levelAllows(p.nivel, "A"));
      const bMax = candidates.filter((p) => levelAllows(p.nivel, "B"));
      const cAll = candidates.filter((p) => levelAllows(p.nivel, "C"));
      if (aOnly.length === bMax.length && bMax.length === cAll.length) return [];
      const opts = [];
      if (aOnly.length > 0 && aOnly.length < cAll.length) {
        opts.push({
          value: "A",
          label: "Nivel A (tamizaje básico / sin restricción clínica)",
          description: "Solo pruebas de menor restricción de aplicación.",
          count: aOnly.length,
          predicate: (p) => levelAllows(p.nivel, "A")
        });
      }
      if (bMax.length > 0 && bMax.length < cAll.length) {
        opts.push({
          value: "B",
          label: "Nivel A o B (psicólogo general)",
          description: "Excluye pruebas estrictamente reservadas a Nivel C.",
          count: bMax.length,
          predicate: (p) => levelAllows(p.nivel, "B")
        });
      }
      opts.push({
        value: "C",
        label: "Nivel A, B o C (especialista clínico / sin restricción)",
        description: "Incluye baterías diagnósticas de mayor especialización.",
        count: cAll.length,
        predicate: () => true
      });
      return opts.length >= 2 ? opts : [];
    }
  };

  const VIGENCIA_STEP = {
    id: "vigencia",
    context: "Semáforo normativo peruano",
    question: "¿Qué nivel de respaldo normativo peruano requieres?",
    help: "Para uso aplicado se recomienda priorizar baremos peruanos vigentes o puntos de corte locales.",
    getOptions(candidates) {
      const vigentes = candidates.filter(
        (p) => p.vigenciaBucket === "vigente" || p.vigenciaBucket === "local_tesis"
      );
      const otros = candidates.filter(
        (p) => p.vigenciaBucket !== "vigente" && p.vigenciaBucket !== "local_tesis"
      );
      if (vigentes.length === 0 || otros.length === 0) return [];
      return [
        {
          value: "priorizar_vigentes",
          label: "Solo semáforo Verde o Ámbar (vigentes o tesis locales)",
          description: "Descarta baremos desactualizados o únicamente extranjeros.",
          count: vigentes.length,
          predicate: (p) => p.vigenciaBucket === "vigente" || p.vigenciaBucket === "local_tesis"
        },
        {
          value: "incluir_todos",
          label: "Incluir todos (revisando advertencias normativas)",
          description: "Mantiene pruebas con validación peruana aunque sus baremos requieran cautela.",
          count: candidates.length,
          predicate: () => true
        }
      ];
    }
  };

  const TIME_STEP = {
    id: "tiempo",
    context: "Tiempo disponible",
    question: "¿De cuánto tiempo dispones para administrar el instrumento?",
    help: "Ayuda a separar escalas breves de inventarios o baterías más extensas.",
    getOptions(candidates) {
      const counts = countBy(candidates, (p) => p.tiempoBucket);
      if (Object.keys(counts).length <= 1) return [];
      return ["breve", "moderado", "extenso"]
        .filter((k) => counts[k] > 0)
        .map((k) => ({
          value: k,
          label: TIME_META[k].label,
          description: TIME_META[k].desc,
          count: counts[k],
          predicate: (p) => p.tiempoBucket === k
        }));
    }
  };

  function makeFinalStep(track) {
    return {
      id: "seleccion_final",
      context: "Paso final · Constructo específico",
      question: "Estas pruebas cumplen tus criterios. ¿Cuál se ajusta mejor?",
      help:
        track === "investigacion"
          ? "Elige según el constructo exacto, tiempo y presencia de revisiones/metaanálisis."
          : "Revisa el constructo, tiempo, nivel A/B/C y semáforo normativo.",
      getOptions(candidates) {
        if (candidates.length <= 1) return [];
        return candidates.map((p) => ({
          value: p.id,
          label: `${p.sigla} — ${p.nombre}`,
          description: `${p.constructo} · ${p.tiempo} min · Nivel ${p.nivel} · ${p.vigencia}`,
          semaphore: getSemaphore(p, track),
          predicate: (cand) => cand.id === p.id
        }));
      }
    };
  }

  function getStepsForTrack(track) {
    if (track === "investigacion") {
      return [
        ENTRY_STEP,
        makeDomainStep("Investigación · Dominio", "¿Qué área o dominio psicológico vas a investigar?"),
        AGE_STEP,
        ACCESS_STEP,
        REVIEWS_STEP,
        TIME_STEP,
        makeFinalStep("investigacion")
      ];
    }
    if (track === "aplicativo") {
      return [
        ENTRY_STEP,
        makeDomainStep("Aplicativo · Dominio", "¿Qué área o dominio necesitas evaluar en tu caso?"),
        USO_STEP,
        AGE_STEP,
        LEVEL_STEP,
        VIGENCIA_STEP,
        ACCESS_STEP,
        TIME_STEP,
        makeFinalStep("aplicativo")
      ];
    }
    return [ENTRY_STEP];
  }

  function defaultCatalogFilters() {
    return {
      search: "",
      dominio: "",
      uso: "",
      edad: "",
      permiso: "",
      semaforo: "",
      nivel: "",
      tiempo: "",
      perfil: "",
      revision: "",
      contexto: "",
      region: "",
      enlace: "",
      sort: "default"
    };
  }

  const CATALOG_VIEW_STORAGE_KEY = "selector_catalog_view_v2";
  const CATALOG_PAGE_SIZE = 48;

  function loadStoredCatalogView() {
    try {
      return localStorage.getItem(CATALOG_VIEW_STORAGE_KEY) === "table" ? "table" : "cards";
    } catch {
      return "cards";
    }
  }

  let state = {
    mode: "wizard", // "wizard" | "catalog" | "stats"
    resultOrigin: "wizard",
    compareOrigin: "catalog",
    batteryOrigin: "catalog",
    track: null, // "investigacion" | "aplicativo" | null
    history: [],
    selectedResultId: null,
    compareIds: [],
    compareHighlightDiffs: true,
    batteryIds: [],
    batteries: [],
    activeBatteryId: "default",
    thesisPanelOpen: false,
    protocolBuilderOpen: false,
    generatedProtocolIds: [],
    recentIds: [],
    batteryNotes: {},
    selectedPeruRegion: "Lima",
    catalogFilters: defaultCatalogFilters(),
    catalogViewMode: loadStoredCatalogView(), // "cards" | "table"
    catalogLimit: CATALOG_PAGE_SIZE,
    quickSearchOpen: false,
    quickSearchIndex: 0,
    quickSearchItems: []
  };

  const els = {
    catalogSubtitle: document.getElementById("catalogSubtitle"),
    offlineBadge: document.getElementById("offlineBadge"),
    quickSearchBtn: document.getElementById("quickSearchBtn"),
    pwaInstallBtn: document.getElementById("pwaInstallBtn"),
    themeToggleBtn: document.getElementById("themeToggleBtn"),
    catalogNotice: document.getElementById("catalogNotice"),
    tabWizard: document.getElementById("tabWizard"),
    tabCatalog: document.getElementById("tabCatalog"),
    tabStats: document.getElementById("tabStats"),
    tabTools: document.getElementById("tabTools"),
    mobileNavWizard: document.getElementById("mobileNavWizard"),
    mobileNavCatalog: document.getElementById("mobileNavCatalog"),
    mobileNavStats: document.getElementById("mobileNavStats"),
    mobileNavTools: document.getElementById("mobileNavTools"),
    mobileNavBattery: document.getElementById("mobileNavBattery"),
    mobileBatteryBadge: document.getElementById("mobileBatteryBadge"),
    wizardView: document.getElementById("wizardView"),
    catalogView: document.getElementById("catalogView"),
    statsView: document.getElementById("statsView"),
    toolsView: document.getElementById("toolsView"),

    sampleSyncBatteryBtn: document.getElementById("sampleSyncBatteryBtn"),
    samplePopN: document.getElementById("samplePopN"),
    sampleConf: document.getElementById("sampleConf"),
    sampleError: document.getElementById("sampleError"),
    sampleDrop: document.getElementById("sampleDrop"),
    sampleItems: document.getElementById("sampleItems"),
    sampleMins: document.getElementById("sampleMins"),
    sampleOutN: document.getElementById("sampleOutN"),
    sampleOutBase: document.getElementById("sampleOutBase"),
    sampleOutPsi: document.getElementById("sampleOutPsi"),
    sampleFatigueBox: document.getElementById("sampleFatigueBox"),

    cutoffOpenResultBtn: document.getElementById("cutoffOpenResultBtn"),
    cutoffTestSelect: document.getElementById("cutoffTestSelect"),
    cutoffScoreRange: document.getElementById("cutoffScoreRange"),
    cutoffScoreNum: document.getElementById("cutoffScoreNum"),
    cutoffPhq9Item9Wrap: document.getElementById("cutoffPhq9Item9Wrap"),
    cutoffPhq9Item9Check: document.getElementById("cutoffPhq9Item9Check"),
    cutoffResultBox: document.getElementById("cutoffResultBox"),

    consentSyncBatteryBtn: document.getElementById("consentSyncBatteryBtn"),
    copyConsentBtn: document.getElementById("copyConsentBtn"),
    exportConsentWordBtn: document.getElementById("exportConsentWordBtn"),
    consentTitleInput: document.getElementById("consentTitleInput"),
    consentInstitutionInput: document.getElementById("consentInstitutionInput"),
    consentResearcherInput: document.getElementById("consentResearcherInput"),
    consentTypeSelect: document.getElementById("consentTypeSelect"),
    consentInstrumentsInput: document.getElementById("consentInstrumentsInput"),
    consentPreviewBox: document.getElementById("consentPreviewBox"),

    statsMeta: document.getElementById("statsMeta"),
    statsSummaryCards: document.getElementById("statsSummaryCards"),
    statsDomainChart: document.getElementById("statsDomainChart"),
    statsSemaphoreChart: document.getElementById("statsSemaphoreChart"),
    statsPermissionChart: document.getElementById("statsPermissionChart"),
    statsAgeChart: document.getElementById("statsAgeChart"),
    statsGapsBox: document.getElementById("statsGapsBox"),

    stepCounter: document.getElementById("stepCounter"),
    candidateBadge: document.getElementById("candidateBadge"),
    progressTrack: document.getElementById("progressTrack"),
    progressFill: document.getElementById("progressFill"),
    historyChips: document.getElementById("historyChips"),

    questionView: document.getElementById("questionView"),
    questionContext: document.getElementById("questionContext"),
    questionTitle: document.getElementById("questionTitle"),
    questionHelp: document.getElementById("questionHelp"),
    optionsContainer: document.getElementById("optionsContainer"),
    backBtn: document.getElementById("backBtn"),
    resetBtn: document.getElementById("resetBtn"),

    searchInput: document.getElementById("searchInput"),
    toggleFiltersBtn: document.getElementById("toggleFiltersBtn"),
    filtersActiveBadge: document.getElementById("filtersActiveBadge"),
    filtersCollapseWrap: document.getElementById("filtersCollapseWrap"),
    activeFilterChips: document.getElementById("activeFilterChips"),
    clearFiltersBtn: document.getElementById("clearFiltersBtn"),
    filterDominio: document.getElementById("filterDominio"),
    filterUso: document.getElementById("filterUso"),
    filterEdad: document.getElementById("filterEdad"),
    filterPermiso: document.getElementById("filterPermiso"),
    filterSemaforo: document.getElementById("filterSemaforo"),
    filterNivel: document.getElementById("filterNivel"),
    filterTiempo: document.getElementById("filterTiempo"),
    filterPerfil: document.getElementById("filterPerfil"),
    filterRevision: document.getElementById("filterRevision"),
    filterContexto: document.getElementById("filterContexto"),
    filterRegion: document.getElementById("filterRegion"),
    filterEnlace: document.getElementById("filterEnlace"),
    statsPeruMapCard: document.getElementById("statsPeruMapCard"),
    peruMapSubtitle: document.getElementById("peruMapSubtitle"),
    peruNationalBtn: document.getElementById("peruNationalBtn"),
    peruMapStage: document.getElementById("peruMapStage"),
    peruMapSvg: document.getElementById("peruMapSvg"),
    peruMapTooltip: document.getElementById("peruMapTooltip"),
    peruRegionDetail: document.getElementById("peruRegionDetail"),
    peruCoverageHint: document.getElementById("peruCoverageHint"),
    peruRegionRankList: document.getElementById("peruRegionRankList"),
    peruRegionGaps: document.getElementById("peruRegionGaps"),
    sortCatalog: document.getElementById("sortCatalog"),
    viewCardsBtn: document.getElementById("viewCardsBtn"),
    viewTableBtn: document.getElementById("viewTableBtn"),
    copyCatalogLinkBtn: document.getElementById("copyCatalogLinkBtn"),
    catalogCountLabel: document.getElementById("catalogCountLabel"),
    catalogGrid: document.getElementById("catalogGrid"),
    catalogPagination: document.getElementById("catalogPagination"),

    resultView: document.getElementById("resultView"),
    recBadges: document.getElementById("recBadges"),
    recTitle: document.getElementById("recTitle"),
    recMeta: document.getElementById("recMeta"),
    recSemaphoreBanner: document.getElementById("recSemaphoreBanner"),
    resultTabs: document.getElementById("resultTabs"),
    resultPaneResumen: document.getElementById("resultPaneResumen"),
    resultPaneEvidencia: document.getElementById("resultPaneEvidencia"),
    resultPanePermisos: document.getElementById("resultPanePermisos"),
    recSpecs: document.getElementById("recSpecs"),
    reasonsHeading: document.getElementById("reasonsHeading"),
    recReasons: document.getElementById("recReasons"),
    evidenceHeading: document.getElementById("evidenceHeading"),
    recEvidenceList: document.getElementById("recEvidenceList"),
    recReviewsBlock: document.getElementById("recReviewsBlock"),
    recReviewsSummary: document.getElementById("recReviewsSummary"),
    recReviewsList: document.getElementById("recReviewsList"),
    recPermissionBox: document.getElementById("recPermissionBox"),
    recPermissionBadge: document.getElementById("recPermissionBadge"),
    recPermissionContact: document.getElementById("recPermissionContact"),
    copyRequestEmailBtn: document.getElementById("copyRequestEmailBtn"),
    recLocationRow: document.getElementById("recLocationRow"),
    alternativesBlock: document.getElementById("alternativesBlock"),
    alternativesHeading: document.getElementById("alternativesHeading"),
    alternativesList: document.getElementById("alternativesList"),

    resultBackBtn: document.getElementById("resultBackBtn"),
    restartResultBtn: document.getElementById("restartResultBtn"),
    takeTestResultBtn: document.getElementById("takeTestResultBtn"),
    batteryResultBtn: document.getElementById("batteryResultBtn"),
    compareResultBtn: document.getElementById("compareResultBtn"),
    copyLinkBtn: document.getElementById("copyLinkBtn"),
    copyApaBtn: document.getElementById("copyApaBtn"),
    copyResultBibtexBtn: document.getElementById("copyResultBibtexBtn"),
    downloadResultRisBtn: document.getElementById("downloadResultRisBtn"),
    copyCitationBtn: document.getElementById("copyCitationBtn"),
    copySummaryBtn: document.getElementById("copySummaryBtn"),
    printResultBtn: document.getElementById("printResultBtn"),
    reportErrorLink: document.getElementById("reportErrorLink"),
    jsonUpload: document.getElementById("jsonUpload"),

    testRunnerModal: document.getElementById("testRunnerModal"),
    testRunnerBackdrop: document.getElementById("testRunnerBackdrop"),
    testRunnerIcon: document.getElementById("testRunnerIcon"),
    testRunnerTitle: document.getElementById("testRunnerTitle"),
    testRunnerSubtitle: document.getElementById("testRunnerSubtitle"),
    testRunnerCloseBtn: document.getElementById("testRunnerCloseBtn"),
    testRunnerBody: document.getElementById("testRunnerBody"),
    testRunnerFooter: document.getElementById("testRunnerFooter"),
    testRunnerPrevBtn: document.getElementById("testRunnerPrevBtn"),
    testRunnerRestartBtn: document.getElementById("testRunnerRestartBtn"),
    testRunnerNextBtn: document.getElementById("testRunnerNextBtn"),

    batteryHeaderBtn: document.getElementById("batteryHeaderBtn"),
    batteryView: document.getElementById("batteryView"),
    batteryHeading: document.getElementById("batteryHeading"),
    batteryMeta: document.getElementById("batteryMeta"),
    batterySelect: document.getElementById("batterySelect"),
    toggleProtocolBuilderBtn: document.getElementById("toggleProtocolBuilderBtn"),
    protocolBuilderPanel: document.getElementById("protocolBuilderPanel"),
    saveGeneratedProtocolBtn: document.getElementById("saveGeneratedProtocolBtn"),
    protoDomainSelect: document.getElementById("protoDomainSelect"),
    protoAgeSelect: document.getElementById("protoAgeSelect"),
    protoMaxTimeSelect: document.getElementById("protoMaxTimeSelect"),
    protoStrictCheck: document.getElementById("protoStrictCheck"),
    protoSummaryBar: document.getElementById("protoSummaryBar"),
    protoResultsList: document.getElementById("protoResultsList"),
    newBatteryBtn: document.getElementById("newBatteryBtn"),
    renameBatteryBtn: document.getElementById("renameBatteryBtn"),
    deleteBatteryBtn: document.getElementById("deleteBatteryBtn"),
    batteryModal: document.getElementById("batteryModal"),
    batteryModalBackdrop: document.getElementById("batteryModalBackdrop"),
    batteryModalForm: document.getElementById("batteryModalForm"),
    batteryModalIcon: document.getElementById("batteryModalIcon"),
    batteryModalTitle: document.getElementById("batteryModalTitle"),
    batteryModalSubtitle: document.getElementById("batteryModalSubtitle"),
    batteryModalMessage: document.getElementById("batteryModalMessage"),
    batteryModalInputGroup: document.getElementById("batteryModalInputGroup"),
    batteryModalInput: document.getElementById("batteryModalInput"),
    batteryModalClearBtn: document.getElementById("batteryModalClearBtn"),
    batteryModalHint: document.getElementById("batteryModalHint"),
    batteryModalCount: document.getElementById("batteryModalCount"),
    batteryModalCloseBtn: document.getElementById("batteryModalCloseBtn"),
    batteryModalCancelBtn: document.getElementById("batteryModalCancelBtn"),
    batteryModalConfirmBtn: document.getElementById("batteryModalConfirmBtn"),
    toggleThesisBuilderBtn: document.getElementById("toggleThesisBuilderBtn"),
    batteryThesisPanel: document.getElementById("batteryThesisPanel"),
    copyBatteryThesisBtn: document.getElementById("copyBatteryThesisBtn"),
    exportBatteryWordBtn: document.getElementById("exportBatteryWordBtn"),
    thesisTitleInput: document.getElementById("thesisTitleInput"),
    thesisPopulationInput: document.getElementById("thesisPopulationInput"),
    thesisIncludeTable: document.getElementById("thesisIncludeTable"),
    thesisIncludeRefs: document.getElementById("thesisIncludeRefs"),
    thesisPreviewBox: document.getElementById("thesisPreviewBox"),
    batteryTemplatesBlock: document.getElementById("batteryTemplatesBlock"),
    batteryTemplatesGrid: document.getElementById("batteryTemplatesGrid"),
    batteryStats: document.getElementById("batteryStats"),
    batteryList: document.getElementById("batteryList"),
    copyBatteryLinkBtn: document.getElementById("copyBatteryLinkBtn"),
    exportBatteryRisBtn: document.getElementById("exportBatteryRisBtn"),
    exportBatteryBibtexBtn: document.getElementById("exportBatteryBibtexBtn"),
    copyBatteryBtn: document.getElementById("copyBatteryBtn"),
    printBatteryBtn: document.getElementById("printBatteryBtn"),
    exportBatteriesBackupBtn: document.getElementById("exportBatteriesBackupBtn"),
    importBatteriesBackupBtn: document.getElementById("importBatteriesBackupBtn"),
    importBatteriesFileInput: document.getElementById("importBatteriesFileInput"),
    clearBatteryBtn: document.getElementById("clearBatteryBtn"),
    batteryBackBtn: document.getElementById("batteryBackBtn"),
    copyRepoCitationBtn: document.getElementById("copyRepoCitationBtn"),

    compareView: document.getElementById("compareView"),
    compareMeta: document.getElementById("compareMeta"),
    compareTable: document.getElementById("compareTable"),
    compareDiffToggleBtn: document.getElementById("compareDiffToggleBtn"),
    compareAddSelect: document.getElementById("compareAddSelect"),
    compareBackBtn: document.getElementById("compareBackBtn"),
    copyCompareLinkBtn: document.getElementById("copyCompareLinkBtn"),
    copyCompareTextBtn: document.getElementById("copyCompareTextBtn"),
    clearCompareViewBtn: document.getElementById("clearCompareViewBtn"),

    compareTray: document.getElementById("compareTray"),
    compareTrayLabel: document.getElementById("compareTrayLabel"),
    compareChips: document.getElementById("compareChips"),
    compareClearBtn: document.getElementById("compareClearBtn"),
    compareOpenBtn: document.getElementById("compareOpenBtn"),

    quickSearchModal: document.getElementById("quickSearchModal"),
    quickSearchBackdrop: document.getElementById("quickSearchBackdrop"),
    quickSearchInput: document.getElementById("quickSearchInput"),
    quickSearchCloseBtn: document.getElementById("quickSearchCloseBtn"),
    quickSearchMeta: document.getElementById("quickSearchMeta"),
    quickSearchResults: document.getElementById("quickSearchResults"),

    toastStack: document.getElementById("toastStack")
  };

  const THEME_STORAGE_KEY = "selector_theme_v1";

  const TOAST_ICONS = {
    ok: "✓",
    warn: "!",
    danger: "✕",
    info: "★"
  };

  function showToast(message, tone = "info", duration = 3200) {
    if (!els.toastStack) return;
    const item = document.createElement("div");
    item.className = `toast-item is-${tone}`;
    item.setAttribute("role", tone === "danger" || tone === "warn" ? "alert" : "status");

    const ico = document.createElement("span");
    ico.className = "toast-icon";
    ico.setAttribute("aria-hidden", "true");
    ico.textContent = TOAST_ICONS[tone] || TOAST_ICONS.info;

    const text = document.createElement("span");
    text.textContent = message;

    item.append(ico, text);
    els.toastStack.appendChild(item);

    while (els.toastStack.children.length > 4) {
      els.toastStack.firstElementChild.remove();
    }

    let removed = false;
    const dismiss = () => {
      if (removed) return;
      removed = true;
      item.classList.add("is-leaving");
      setTimeout(() => item.remove(), 220);
    };

    item.addEventListener("click", dismiss);
    setTimeout(dismiss, duration);
  }

  // --- KHIPUPSI v3.0: SINÓNIMOS CLÍNICOS, RECIENTES, NOTAS Y ARMADOR DE PROTOCOLO ---
  const RECENT_STORAGE_KEY = "selector_recent_v1";
  const BATTERY_NOTES_STORAGE_KEY = "selector_battery_notes_v1";

  const SEARCH_STOP_WORDS = new Set([
    "en", "de", "del", "la", "el", "los", "las", "para", "por", "con", "sin",
    "un", "una", "unos", "unas", "sobre", "y", "e", "o", "u", "al", "mi", "mis", "sus", "que"
  ]);

  const CLINICAL_SYNONYMS = {
    tristeza: ["depresion", "depresiv", "animo", "distimia", "melancolia"],
    animo: ["depresion", "bienestar", "emocional", "afecto"],
    llanto: ["depresion", "depresiv", "tristeza"],
    desgano: ["depresion", "anhedonia", "fatiga", "burnout"],
    insomnio: ["sueno", "dormir", "somnolencia", "circadiano"],
    dormir: ["sueno", "insomnio", "descanso"],
    pesadillas: ["sueno", "trauma", "tept"],
    nervios: ["ansiedad", "ansios", "preocupacion", "panico"],
    preocupacion: ["ansiedad", "tag", "estres"],
    panico: ["ansiedad", "agorafobia", "fobia"],
    miedo: ["ansiedad", "fobia", "temor"],
    fobia: ["ansiedad", "social", "panico"],
    agotamiento: ["burnout", "desgaste", "fatiga", "estres", "laboral"],
    cansancio: ["burnout", "fatiga", "desgaste", "sueno", "depresion"],
    desgaste: ["burnout", "laboral", "docente", "estres"],
    quemado: ["burnout", "desgaste", "laboral"],
    presion: ["estres", "sobrecarga", "ansiedad", "laboral"],
    sobrecarga: ["estres", "burnout", "cuidador", "laboral"],
    suicidio: ["suicid", "ideacion", "autolesion", "riesgo"],
    autolesion: ["suicid", "ideacion", "riesgo"],
    alcohol: ["consumo", "bebida", "adiccion", "audit", "sustancias"],
    trago: ["alcohol", "consumo", "adiccion"],
    drogas: ["sustancias", "consumo", "adiccion", "dependencia"],
    tabaco: ["fumar", "nicotina", "consumo", "adiccion"],
    ludopatia: ["juego", "apuestas", "adiccion"],
    maltrato: ["violencia", "abuso", "agresion", "pareja", "infantil"],
    golpes: ["violencia", "agresion", "pareja", "fisica"],
    abuso: ["violencia", "maltrato", "trauma", "ciberabuso"],
    bullying: ["acoso", "escolar", "violencia", "agresion", "ciberacoso"],
    acoso: ["violencia", "bullying", "ciberacoso", "laboral"],
    memoria: ["cognitiv", "neuropsicol", "deterioro", "demencia", "ejecutiv"],
    olvido: ["memoria", "deterioro", "cognitiv", "demencia"],
    demencia: ["cognitiv", "neuropsicol", "alzheimer", "deterioro", "adultos mayores"],
    alzheimer: ["cognitiv", "demencia", "memoria", "neuropsicol"],
    tdah: ["atencion", "hiperactividad", "ejecutiv", "impulsividad"],
    hiperactividad: ["tdah", "atencion", "conducta"],
    celos: ["pareja", "infidelidad", "amor", "relacion"],
    matrimonio: ["pareja", "conyugal", "familia", "satisfaccion"],
    divorcio: ["pareja", "familia", "duelo"],
    noviazgo: ["pareja", "amor", "violencia"],
    crianza: ["familia", "padres", "parental", "hijos"],
    padres: ["familia", "crianza", "parental"],
    hijos: ["familia", "crianza", "ninos", "adolescentes"],
    docente: ["docentes", "profesor", "educat", "burnout", "organizacional", "laboral"],
    docentes: ["docente", "profesor", "educat", "burnout", "organizacional", "laboral"],
    profesor: ["docente", "docentes", "educat", "burnout", "laboral"],
    enfermera: ["salud", "hospital", "burnout", "estres", "laboral", "trabajadores"],
    enfermeras: ["salud", "hospital", "burnout", "estres", "laboral", "trabajadores"],
    medico: ["salud", "hospital", "burnout", "estres", "laboral"],
    empresa: ["organizacional", "laboral", "clima", "liderazgo", "trabajo"],
    trabajo: ["laboral", "organizacional", "burnout", "estres", "engagement"],
    universitario: ["universitarios", "academico", "jovenes", "estudiantes"],
    universitarios: ["universitario", "academico", "jovenes", "estudiantes"],
    colegio: ["escolar", "adolescentes", "ninos", "academico"],
    escuela: ["escolar", "ninos", "academico", "educat"],
    procrastinacion: ["academico", "autorregulacion", "estudios"],
    celular: ["smartphone", "movil", "tecnologia", "internet", "redes", "adiccion"],
    redes: ["internet", "social", "tecnologia", "celular", "ciber"],
    pantalla: ["internet", "tecnologia", "celular", "videojuegos"],
    ia: ["inteligencia artificial", "tecnologia", "tecnoestres"],
    videojuegos: ["juego", "tecnologia", "internet", "adiccion"],
    autoestima: ["bienestar", "autoconcepto", "satisfaccion"],
    felicidad: ["bienestar", "satisfaccion", "calidad de vida", "positivo"],
    resiliencia: ["bienestar", "afrontamiento", "estres"],
    trauma: ["tept", "estres postraumatico", "violencia", "abuso"],
    tept: ["trauma", "postraumatico", "estres"],
    duelo: ["perdida", "depresion", "emocional"],
    comida: ["aliment", "anorexia", "bulimia", "imagen corporal"],
    anorexia: ["aliment", "conducta alimentaria", "imagen corporal"],
    bulimia: ["aliment", "conducta alimentaria"],
    andino: ["quechua", "intercultural", "rural", "aymara"],
    rural: ["quechua", "intercultural", "andino", "regiones"],
    lgbt: ["lgbtiq", "diversidad", "sexual", "homofobia", "genero"],
    trans: ["lgbtiq", "diversidad", "genero", "identidad"]
  };

  function parseSearchGroups(rawText) {
    const rawTokens = normalizeText(rawText || "").trim().split(/\s+/).filter(Boolean);
    if (rawTokens.length === 0) return { groups: [], usedSynonyms: false };
    const filtered =
      rawTokens.length >= 2
        ? rawTokens.filter((t) => t.length > 1 && !SEARCH_STOP_WORDS.has(t))
        : rawTokens;
    const effective = filtered.length > 0 ? filtered : rawTokens;
    let usedSynonyms = false;
    const groups = effective.map((tok) => {
      const syns = CLINICAL_SYNONYMS[tok];
      if (syns && syns.length > 0) {
        usedSynonyms = true;
        return { raw: tok, terms: [tok, ...syns] };
      }
      return { raw: tok, terms: [tok] };
    });
    return { groups, usedSynonyms };
  }

  function haystackMatchesSearchGroups(haystack, groups) {
    if (!groups || groups.length === 0) return { matched: true, exactCount: 0, synonymHits: 0 };
    let exactCount = 0;
    let synonymHits = 0;
    for (const g of groups) {
      if (haystack.includes(g.raw)) {
        exactCount += 1;
      } else if (g.terms.some((term) => haystack.includes(term))) {
        synonymHits += 1;
      } else {
        return { matched: false, exactCount: 0, synonymHits: 0 };
      }
    }
    return { matched: true, exactCount, synonymHits };
  }

  function loadRecentIds() {
    try {
      const raw = window.localStorage.getItem(RECENT_STORAGE_KEY);
      if (raw) {
        const parsed = JSON.parse(raw);
        if (Array.isArray(parsed)) {
          state.recentIds = parsed.filter((id) => Boolean(catalog.instruments[id])).slice(0, 5);
          return state.recentIds;
        }
      }
    } catch {
      // Ignore storage errors
    }
    state.recentIds = [];
    return state.recentIds;
  }

  function recordRecentInstrument(instId) {
    if (!instId || !catalog.instruments[instId]) return;
    state.recentIds = [instId, ...state.recentIds.filter((id) => id !== instId)].slice(0, 5);
    try {
      window.localStorage.setItem(RECENT_STORAGE_KEY, JSON.stringify(state.recentIds));
    } catch {
      // Ignore storage errors
    }
  }

  function loadBatteryNotes() {
    try {
      const raw = window.localStorage.getItem(BATTERY_NOTES_STORAGE_KEY);
      if (raw) {
        const parsed = JSON.parse(raw);
        if (parsed && typeof parsed === "object" && !Array.isArray(parsed)) {
          state.batteryNotes = parsed;
          return state.batteryNotes;
        }
      }
    } catch {
      // Ignore storage errors
    }
    state.batteryNotes = {};
    return state.batteryNotes;
  }

  function saveBatteryNotes() {
    try {
      window.localStorage.setItem(BATTERY_NOTES_STORAGE_KEY, JSON.stringify(state.batteryNotes));
    } catch {
      // Ignore storage errors
    }
  }

  function getBatteryNote(batteryId, instId) {
    const bucket = state.batteryNotes && state.batteryNotes[batteryId];
    return bucket && typeof bucket[instId] === "string" ? bucket[instId] : "";
  }

  function setBatteryNote(batteryId, instId, text) {
    if (!batteryId || !instId) return;
    if (!state.batteryNotes || typeof state.batteryNotes !== "object") {
      state.batteryNotes = {};
    }
    if (!state.batteryNotes[batteryId] || typeof state.batteryNotes[batteryId] !== "object") {
      state.batteryNotes[batteryId] = {};
    }
    const clean = String(text || "").slice(0, 600);
    if (clean.trim()) {
      state.batteryNotes[batteryId][instId] = clean;
    } else {
      delete state.batteryNotes[batteryId][instId];
    }
    saveBatteryNotes();
  }

  function exportBatteriesBackup() {
    const payload = {
      app: "KhipuPsi",
      version: 3,
      exportedAt: new Date().toISOString(),
      activeId: state.activeBatteryId,
      batteries: state.batteries,
      notes: state.batteryNotes
    };
    downloadTextFile(
      JSON.stringify(payload, null, 2),
      "khipupsi_baterias_respaldo.json",
      "application/json;charset=utf-8;"
    );
    showToast("Respaldo de baterías y notas descargado.", "ok");
  }

  function importBatteriesBackup(file) {
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      try {
        const parsed = JSON.parse(String(reader.result || ""));
        const incoming = Array.isArray(parsed && parsed.batteries) ? parsed.batteries : null;
        if (!incoming || incoming.length === 0) {
          throw new Error("El archivo no contiene baterías válidas de KhipuPsi.");
        }
        let added = 0;
        let updated = 0;
        incoming.forEach((b) => {
          if (!b || typeof b.name !== "string") return;
          const cleanName = b.name.trim().slice(0, 80) || DEFAULT_BATTERY_NAME;
          const cleanIds = sanitizeInstrumentIds(b.ids);
          const id = typeof b.id === "string" && b.id.trim() ? b.id.trim() : `bat_${Date.now().toString(36)}_${Math.random().toString(36).slice(2, 6)}`;
          const existing = state.batteries.find((cur) => cur.id === id);
          if (existing) {
            existing.name = cleanName;
            existing.ids = cleanIds;
            updated += 1;
          } else {
            state.batteries.push({ id, name: cleanName, ids: cleanIds });
            added += 1;
          }
        });
        if (parsed.notes && typeof parsed.notes === "object" && !Array.isArray(parsed.notes)) {
          Object.entries(parsed.notes).forEach(([batId, map]) => {
            if (!map || typeof map !== "object") return;
            if (!state.batteryNotes[batId]) state.batteryNotes[batId] = {};
            Object.entries(map).forEach(([instId, txt]) => {
              if (catalog.instruments[instId] && typeof txt === "string" && txt.trim()) {
                state.batteryNotes[batId][instId] = txt.slice(0, 600);
              }
            });
          });
          saveBatteryNotes();
        }
        const active = getActiveBattery();
        state.batteryIds = sanitizeInstrumentIds(active.ids);
        saveStoredBatteryIds();
        renderBatteryHeaderCount();
        renderBatteryView();
        if (!els.catalogView.hidden) renderCatalogGrid();
        showToast(
          `Respaldo importado: ${added} ${added === 1 ? "nueva" : "nuevas"}, ${updated} ${updated === 1 ? "actualizada" : "actualizadas"}.`,
          "ok",
          3800
        );
      } catch (err) {
        showToast(`No se pudo importar el respaldo: ${err.message}`, "danger", 4500);
      }
    };
    reader.readAsText(file);
  }

  function populateProtocolBuilderDomains() {
    if (!els.protoDomainSelect) return;
    const prev = els.protoDomainSelect.value;
    const domains = [...new Set(allInstruments().map((p) => p.dominio).filter(Boolean))].sort((a, b) =>
      a.localeCompare(b, "es")
    );
    els.protoDomainSelect.innerHTML = "";
    const allOpt = document.createElement("option");
    allOpt.value = "";
    allOpt.textContent = "Todos los dominios (tamizaje general)";
    els.protoDomainSelect.appendChild(allOpt);
    domains.forEach((dom) => {
      const opt = document.createElement("option");
      opt.value = dom;
      opt.textContent = dom;
      els.protoDomainSelect.appendChild(opt);
    });
    if (prev && domains.includes(prev)) {
      els.protoDomainSelect.value = prev;
    } else if (domains.includes("Emocional/Clínico")) {
      els.protoDomainSelect.value = "Emocional/Clínico";
    }
  }

  function buildSuggestedProtocol() {
    const dominio = els.protoDomainSelect ? els.protoDomainSelect.value : "";
    const edad = els.protoAgeSelect ? els.protoAgeSelect.value : "";
    const maxMin = Number((els.protoMaxTimeSelect && els.protoMaxTimeSelect.value) || 25);
    const strict = els.protoStrictCheck ? els.protoStrictCheck.checked : true;

    let pool = allInstruments().filter((p) => {
      if (dominio && p.dominio !== dominio) return false;
      if (edad && !(p.edades || []).includes(edad)) return false;
      return true;
    });

    if (strict) {
      const strictPool = pool.filter(
        (p) =>
          p.vigenciaBucket === "vigente" &&
          p.estado === "libre" &&
          p.tipoPermiso !== "licencia_editorial"
      );
      if (strictPool.length >= 2) pool = strictPool;
    }

    const scoreForProtocol = (p) => {
      let s = 0;
      if (p.vigenciaBucket === "vigente") s += 40;
      else if (p.vigenciaBucket === "local_tesis") s += 18;
      if (p.estado === "libre" && p.tipoPermiso !== "licencia_editorial") s += 26;
      else if (p.tipoPermiso === "solicitud_autor") s += 10;
      if (hasPublicLink(p)) s += 12;
      if (p.revisionesMeta && p.revisionesMeta.estado === "con_evidencia") s += 8;
      const mins = parseMinutes(p.tiempo) || 15;
      if (mins <= 10) s += 8;
      else if (mins <= 20) s += 4;
      return s;
    };

    const ranked = [...pool].sort(
      (a, b) =>
        scoreForProtocol(b) - scoreForProtocol(a) ||
        (parseMinutes(a.tiempo) || 999) - (parseMinutes(b.tiempo) || 999)
    );

    const picks = [];
    const usedConstructKeys = new Set();
    let totalMin = 0;

    for (const p of ranked) {
      if (picks.length >= 4) break;
      const mins = parseMinutes(p.tiempo) || 8;
      const cKey = normalizeText(p.constructo || "")
        .split(/\s+/)
        .filter((w) => w.length > 4)
        .slice(0, 2)
        .join("_");
      if (cKey && usedConstructKeys.has(cKey) && ranked.length > 8) continue;
      if (totalMin + mins <= maxMin || picks.length === 0) {
        picks.push(p);
        totalMin += mins;
        if (cKey) usedConstructKeys.add(cKey);
      }
    }

    return { picks, totalMin, dominio, edad, maxMin };
  }

  function renderProtocolBuilder() {
    if (!els.protocolBuilderPanel || !els.protoSummaryBar || !els.protoResultsList) return;
    const { picks, totalMin } = buildSuggestedProtocol();
    state.generatedProtocolIds = picks.map((p) => p.id);

    const vigentes = picks.filter((p) => p.vigenciaBucket === "vigente").length;
    const libres = picks.filter((p) => p.estado === "libre" && p.tipoPermiso !== "licencia_editorial").length;

    els.protoSummaryBar.textContent =
      picks.length > 0
        ? `${picks.length} ${picks.length === 1 ? "prueba sugerida" : "pruebas sugeridas"} · ~${totalMin} min · ${vigentes}/${picks.length} vigentes en Perú · ${libres}/${picks.length} de acceso libre`
        : "No se encontraron pruebas con esta combinación. Prueba ampliando el tiempo máximo o quitando el filtro estricto.";

    if (els.saveGeneratedProtocolBtn) {
      els.saveGeneratedProtocolBtn.disabled = picks.length === 0;
    }

    els.protoResultsList.innerHTML = "";
    picks.forEach((inst) => {
      const iconMeta = getDomainIconMeta(inst.dominio);
      const sem = getSemaphore(inst, "aplicativo");
      const row = document.createElement("div");
      row.className = "protocol-pick-row";

      const left = document.createElement("div");
      left.className = "protocol-pick-left";

      const ico = document.createElement("span");
      ico.className = `domain-icon-badge domain-icon-sm tone-${iconMeta.tone}`;
      ico.setAttribute("aria-hidden", "true");
      ico.innerHTML = `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.85" stroke-linecap="round" stroke-linejoin="round">${iconMeta.svg}</svg>`;

      const info = document.createElement("div");
      info.className = "protocol-pick-info";
      const strong = document.createElement("strong");
      strong.textContent = `${inst.sigla} — ${inst.nombre}`;
      const sub = document.createElement("span");
      sub.textContent = `${inst.constructo} · ${inst.rangoEdad}`;
      info.append(strong, sub);
      left.append(ico, info);

      const meta = document.createElement("div");
      meta.className = "protocol-pick-meta";
      const pill = document.createElement("span");
      pill.className = sem.pillClass;
      pill.textContent = sem.shortLabel;
      const dur = document.createElement("span");
      dur.textContent = `${inst.numItems} ítems · ~${inst.tiempo} min`;
      meta.append(pill, dur);

      row.append(left, meta);
      els.protoResultsList.appendChild(row);
    });
  }

  function isDarkTheme() {
    return document.documentElement.getAttribute("data-theme") === "dark";
  }

  function syncThemeButton() {
    if (!els.themeToggleBtn) return;
    const dark = isDarkTheme();
    els.themeToggleBtn.textContent = dark ? "☀️" : "🌙";
    els.themeToggleBtn.setAttribute("aria-label", dark ? "Cambiar a tema claro" : "Cambiar a tema oscuro");
    els.themeToggleBtn.title = dark ? "Cambiar a tema claro" : "Cambiar a tema oscuro";
    els.themeToggleBtn.setAttribute("aria-pressed", String(dark));
  }

  function toggleTheme() {
    const nextDark = !isDarkTheme();
    if (nextDark) {
      document.documentElement.setAttribute("data-theme", "dark");
    } else {
      document.documentElement.removeAttribute("data-theme");
    }
    try {
      window.localStorage.setItem(THEME_STORAGE_KEY, nextDark ? "dark" : "light");
    } catch {
      // Ignore storage errors
    }
    syncThemeButton();
  }

  function isSafeHttpUrl(url) {
    const raw = String(url || "").trim();
    if (!raw) return false;
    try {
      const parsed = new URL(raw);
      return parsed.protocol === "https:" || parsed.protocol === "http:";
    } catch {
      return false;
    }
  }

  function hasPublicLink(inst) {
    return Boolean(
      inst &&
      isSafeHttpUrl(inst.enlace) &&
      !String(inst.enlace).includes("drive.google.com")
    );
  }

  function allInstruments() {
    return Object.values(catalog.instruments);
  }

  function countBy(items, fn) {
    return items.reduce((acc, item) => {
      const key = fn(item) || "Otro";
      acc[key] = (acc[key] || 0) + 1;
      return acc;
    }, {});
  }

  const MANAGED_URL_PARAMS = [
    "id",
    "compare",
    "battery",
    "bname",
    "tab",
    "paso",
    "ruta",
    "w",
    "panel",
    "q",
    "dominio",
    "uso",
    "edad",
    "permiso",
    "semaforo",
    "nivel",
    "tiempo",
    "perfil",
    "revision",
    "contexto",
    "region",
    "enlace",
    "sort",
    "view"
  ];

  let isRestoringHistory = false;
  let hasInitializedHistory = false;

  function setUrlParam(params, { push = false } = {}) {
    if (isRestoringHistory) return;
    try {
      const url = new URL(window.location.href);
      MANAGED_URL_PARAMS.forEach((k) => url.searchParams.delete(k));
      Object.entries(params || {}).forEach(([k, v]) => {
        if (v !== undefined && v !== null && v !== "") url.searchParams.set(k, String(v));
      });
      const nextRel = url.pathname + url.search + url.hash;
      const currRel = window.location.pathname + window.location.search + window.location.hash;
      const navState = { khipu: true, url: nextRel };
      if (push && hasInitializedHistory && nextRel !== currRel) {
        window.history.pushState(navState, "", nextRel);
      } else {
        window.history.replaceState(navState, "", nextRel);
      }
    } catch {
      // Ignore in restricted environments
    }
  }

  function getWizardUrlParams() {
    if (!state.history || state.history.length === 0) return null;
    const encodedSteps = state.history
      .map((entry) => {
        const raw =
          entry.option && entry.option.value !== undefined
            ? entry.option.value
            : entry.option && entry.option.track !== undefined
            ? entry.option.track
            : entry.option && entry.option.label !== undefined
            ? entry.option.label
            : "";
        return `${entry.stepId}:${encodeURIComponent(String(raw))}`;
      })
      .join("|");
    const params = { paso: String(state.history.length), w: encodedSteps };
    if (state.track) params.ruta = state.track;
    return params;
  }

  function syncWizardUrl(push = true) {
    if (state.mode !== "wizard" || els.wizardView.hidden || !els.resultView.hidden) return;
    setUrlParam(getWizardUrlParams(), { push });
  }

  function buildShareUrl(params) {
    const url = new URL(window.location.href);
    MANAGED_URL_PARAMS.forEach((k) => url.searchParams.delete(k));
    Object.entries(params || {}).forEach(([k, v]) => {
      if (v) url.searchParams.set(k, v);
    });
    return url.toString();
  }

  function getCatalogUrlParams() {
    const f = state.catalogFilters;
    const params = { tab: "catalog" };
    if (f.search.trim()) params.q = f.search.trim();
    if (f.dominio) params.dominio = f.dominio;
    if (f.uso) params.uso = f.uso;
    if (f.edad) params.edad = f.edad;
    if (f.permiso) params.permiso = f.permiso;
    if (f.semaforo) params.semaforo = f.semaforo;
    if (f.nivel) params.nivel = f.nivel;
    if (f.tiempo) params.tiempo = f.tiempo;
    if (f.perfil) params.perfil = f.perfil;
    if (f.revision) params.revision = f.revision;
    if (f.contexto) params.contexto = f.contexto;
    if (f.region) params.region = f.region;
    if (f.enlace) params.enlace = f.enlace;
    if (f.sort && f.sort !== "default") params.sort = f.sort;
    if (state.catalogViewMode === "table") params.view = "table";
    return params;
  }

  function syncCatalogControlsFromState() {
    const f = state.catalogFilters;
    els.searchInput.value = f.search;
    els.filterDominio.value = f.dominio;
    els.filterUso.value = f.uso;
    els.filterEdad.value = f.edad;
    els.filterPermiso.value = f.permiso;
    els.filterSemaforo.value = f.semaforo;
    els.filterNivel.value = f.nivel;
    els.filterTiempo.value = f.tiempo;
    els.filterPerfil.value = f.perfil;
    els.filterRevision.value = f.revision;
    els.filterContexto.value = f.contexto;
    if (els.filterRegion) els.filterRegion.value = f.region;
    els.filterEnlace.value = f.enlace;
    els.sortCatalog.value = f.sort || "default";
  }

  function resetCatalogFilters() {
    state.catalogFilters = defaultCatalogFilters();
    state.catalogLimit = CATALOG_PAGE_SIZE;
    syncCatalogControlsFromState();
  }

  function syncCatalogUrl(push = false) {
    if (state.mode !== "catalog" || els.catalogView.hidden) return;
    setUrlParam(getCatalogUrlParams(), { push });
  }

  function syncMobileBottomNav(activeKey) {
    const pairs = [
      ["wizard", els.mobileNavWizard],
      ["catalog", els.mobileNavCatalog],
      ["stats", els.mobileNavStats],
      ["tools", els.mobileNavTools],
      ["battery", els.mobileNavBattery]
    ];
    pairs.forEach(([key, btn]) => {
      if (!btn) return;
      const on = key === activeKey;
      btn.classList.toggle("is-active", on);
      if (on) {
        btn.setAttribute("aria-current", "page");
      } else {
        btn.removeAttribute("aria-current");
      }
    });
  }

  function switchMode(newMode) {
    state.mode = newMode;
    state.selectedResultId = null;
    els.resultView.hidden = true;
    els.compareView.hidden = true;
    els.batteryView.hidden = true;
    if (els.alternativesBlock) els.alternativesBlock.hidden = true;
    renderCompareTray();

    const isWizard = newMode === "wizard";
    const isCatalog = newMode === "catalog";
    const isStats = newMode === "stats";
    const isTools = newMode === "tools";
    els.tabWizard.classList.toggle("active", isWizard);
    els.tabCatalog.classList.toggle("active", isCatalog);
    els.tabStats.classList.toggle("active", isStats);
    if (els.tabTools) els.tabTools.classList.toggle("active", isTools);
    els.tabWizard.setAttribute("aria-selected", String(isWizard));
    els.tabCatalog.setAttribute("aria-selected", String(isCatalog));
    els.tabStats.setAttribute("aria-selected", String(isStats));
    if (els.tabTools) els.tabTools.setAttribute("aria-selected", String(isTools));
    syncMobileBottomNav(newMode);

    els.wizardView.hidden = !isWizard;
    els.catalogView.hidden = !isCatalog;
    els.statsView.hidden = !isStats;
    if (els.toolsView) els.toolsView.hidden = !isTools;

    if (isWizard) {
      renderWizardStep();
    } else if (isCatalog) {
      els.resetBtn.hidden = true;
      setUrlParam(getCatalogUrlParams(), { push: true });
      renderCatalogGrid();
    } else if (isTools) {
      setUrlParam({ tab: "tools" }, { push: true });
      els.resetBtn.hidden = true;
      renderToolsView();
    } else {
      setUrlParam({ tab: "stats" }, { push: true });
      els.resetBtn.hidden = true;
      renderStatsView();
    }
  }

  function renderNotice() {
    const count = allInstruments().length;
    if (els.catalogSubtitle) {
      els.catalogSubtitle.textContent = `Instrumentos con evidencia psicométrica en población peruana (${count} ${count === 1 ? "prueba" : "pruebas"})`;
    }
    if (els.catalogCountLabel) {
      els.catalogCountLabel.textContent = `Mostrando ${count} de ${count} instrumentos`;
    }
    els.catalogNotice.replaceChildren();
    const strong = document.createElement("strong");
    strong.textContent = "Catálogo activo:";
    els.catalogNotice.append(
      strong,
      ` ${catalog.source || "Catálogo local"} (${count} instrumentos indexados).`
    );
  }

  // --- MODO 1: ASISTENTE GUIADO CON DOBLE RUTA (INVESTIGACIÓN / APLICATIVO) ---
  function getWizardCandidates() {
    return state.history.reduce(
      (list, entry) => list.filter(entry.option.predicate),
      allInstruments()
    );
  }

  function getNextQuestion(candidates) {
    const askedIds = new Set(state.history.map((h) => h.stepId));
    const steps = getStepsForTrack(state.track);
    for (const step of steps) {
      if (askedIds.has(step.id)) continue;
      const opts = step.getOptions(candidates);
      if (opts.length >= 2) {
        return { step, options: opts };
      }
    }
    return null;
  }

  function renderHistoryChips(currentStepTitle) {
    if (!els.historyChips) return;
    els.historyChips.innerHTML = "";
    els.historyChips.classList.add("wizard-stepper");

    const addSep = () => {
      const sep = document.createElement("span");
      sep.className = "step-sep";
      sep.setAttribute("aria-hidden", "true");
      sep.textContent = "›";
      els.historyChips.appendChild(sep);
    };

    state.history.forEach((entry, idx) => {
      if (idx > 0) addSep();
      const chip = document.createElement("button");
      chip.type = "button";
      chip.className = "step-pill is-done";
      chip.title = `Volver a la pregunta "${entry.question}"`;
      chip.setAttribute("aria-label", `Cambiar respuesta: ${entry.option.label}`);

      const check = document.createElement("span");
      check.setAttribute("aria-hidden", "true");
      check.textContent = "✓";

      const txt = document.createElement("span");
      const rawLabel = String(entry.option.label || "");
      txt.textContent = rawLabel.length > 26 ? `${rawLabel.slice(0, 25)}…` : rawLabel;

      chip.append(check, txt);
      chip.addEventListener("click", () => {
        state.history = state.history.slice(0, idx);
        if (idx === 0 || !state.history.some((h) => h.stepId === "enfoque")) {
          state.track = null;
        }
        state.selectedResultId = null;
        setUrlParam(null);
        renderWizardStep();
      });
      els.historyChips.appendChild(chip);
    });

    if (currentStepTitle) {
      if (state.history.length > 0) addSep();
      const nowPill = document.createElement("span");
      nowPill.className = "step-pill is-now";
      nowPill.textContent = `${state.history.length + 1} · ${currentStepTitle}`;
      els.historyChips.appendChild(nowPill);

      addSep();
      const nextPill = document.createElement("span");
      nextPill.className = "step-pill is-next";
      nextPill.textContent = "Resultado";
      els.historyChips.appendChild(nextPill);
    }
  }

  function renderWizardStep() {
    const candidates = getWizardCandidates();

    if (candidates.length <= 1 && state.history.length > 0) {
      showResult(candidates[0] || allInstruments()[0], candidates, "wizard");
      return;
    }

    const next = getNextQuestion(candidates);
    if (!next) {
      showResult(candidates[0], candidates, "wizard");
      return;
    }

    const { step, options } = next;
    const stepNum = state.history.length + 1;
    const estTotal = state.track === "aplicativo" ? 7 : 6;
    const pct = Math.min(92, Math.round((stepNum / estTotal) * 100));

    els.wizardView.hidden = false;
    els.questionView.hidden = false;
    els.resultView.hidden = true;
    if (els.alternativesBlock) els.alternativesBlock.hidden = true;
    syncWizardUrl(true);

    const isWelcome = state.history.length === 0 && !state.track;
    els.wizardView.classList.toggle("is-welcome-step", isWelcome);

    const trackLabel =
      state.track === "investigacion"
        ? " · Investigación"
        : state.track === "aplicativo"
        ? " · Aplicativo"
        : "";
    els.stepCounter.textContent = `Pregunta ${stepNum}${trackLabel}`;
    els.candidateBadge.textContent = `${candidates.length} pruebas compatibles`;
    els.progressFill.style.width = `${pct}%`;
    if (els.progressTrack) {
      els.progressTrack.setAttribute("aria-valuenow", String(pct));
    }

    if (isWelcome) {
      els.questionContext.textContent = `${candidates.length} instrumentos validados en Perú`;
      els.questionTitle.textContent = "¿Qué instrumento buscas?";
      els.questionHelp.textContent = "Elige tu enfoque para recibir recomendaciones claras en pocos pasos.";
    } else {
      els.questionContext.textContent = step.context;
      els.questionTitle.textContent = step.question;
      els.questionHelp.textContent = step.help;
    }

    const DOMAIN_SHORT_META = {
      "Emocional/Clínico": "Depresión · ansiedad · estrés",
      "Bienestar psicológico": "Resiliencia · apoyo · vida",
      "Organizacional / Académico": "Clima · burnout · estudio",
      "Personalidad": "Rasgos · estilos · perfil",
      "Neuropsicológica": "Funciones · desarrollo",
      "Cognitiva": "Tamizaje · lectura · atención",
      "Pareja / Amor e infidelidad": "Apego · celos · noviazgo",
      "Familia": "Funcionalidad · clima",
      "Adicciones / Conductas de riesgo": "Alcohol · internet · juego",
      "Forense / Riesgo de violencia": "Riesgo · agresividad",
      "Inteligencia": "Factor g · aptitudes",
      "Tecnología / IA": "Uso y actitudes hacia IA",
      "Diversidad sexual y LGBTIQ+": "Actitudes y discriminación"
    };

    const isDomainStep = step.id === "dominio";
    els.optionsContainer.classList.toggle("options-domain-grid", isDomainStep);
    els.optionsContainer.innerHTML = "";
    options.forEach((opt, idx) => {
      const btn = document.createElement("button");
      btn.type = "button";
      btn.className = isWelcome
        ? "option-btn welcome-route-btn"
        : isDomainStep
        ? "option-btn domain-choice-card"
        : "option-btn";

      if (isWelcome) {
        const isInv = opt.track === "investigacion";
        const ico = document.createElement("span");
        ico.className = `welcome-route-icon${isInv ? "" : " is-emerald"}`;
        ico.setAttribute("aria-hidden", "true");
        ico.innerHTML = isInv
          ? '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><path d="M4 19.5A2.5 2.5 0 0 1 6.5 17H20"/><path d="M6.5 2H20v20H6.5A2.5 2.5 0 0 1 4 19.5v-15A2.5 2.5 0 0 1 6.5 2z"/></svg>'
          : '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><path d="M22 12h-4l-3 7-4-14-3 7H2"/></svg>';

        const copy = document.createElement("span");
        copy.className = "welcome-route-copy";
        const lbl = document.createElement("strong");
        lbl.textContent = isInv ? "Investigación" : "Aplicativo";
        const sub = document.createElement("small");
        const countTxt = typeof opt.count === "number" ? ` · ${opt.count} pruebas` : "";
        sub.textContent = isInv
          ? `Tesis y artículos${countTxt}`
          : `Clínica, escolar u org.${countTxt}`;
        copy.append(lbl, sub);

        btn.append(ico, copy);
      } else if (isDomainStep) {
        const iconMeta = getDomainIconMeta(opt.value);
        if (opt.description) btn.title = opt.description;

        const dTop = document.createElement("span");
        dTop.className = "domain-choice-top";

        const ico = document.createElement("span");
        ico.className = `domain-icon-badge domain-icon-sm tone-${iconMeta.tone}`;
        ico.setAttribute("aria-hidden", "true");
        ico.innerHTML = `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.85" stroke-linecap="round" stroke-linejoin="round">${iconMeta.svg}</svg>`;

        const cnt = document.createElement("span");
        cnt.className = "domain-choice-count";
        cnt.textContent = `${opt.count}`;

        dTop.append(ico, cnt);

        const copy = document.createElement("span");
        copy.className = "domain-choice-copy";
        const lbl = document.createElement("strong");
        lbl.textContent = opt.label;
        const sub = document.createElement("small");
        sub.textContent = DOMAIN_SHORT_META[opt.value] || "Ver instrumentos";
        copy.append(lbl, sub);

        btn.append(dTop, copy);
      } else {
        const keySpan = document.createElement("span");
        keySpan.className = "option-key";
        keySpan.textContent = String(idx + 1);

        const content = document.createElement("span");
        content.className = "option-content";

        const top = document.createElement("span");
        top.className = "option-top";

        const label = document.createElement("span");
        label.className = "option-label";
        label.textContent = opt.label;
        top.appendChild(label);

        const metaRight = document.createElement("span");
        metaRight.className = "option-meta-right";

        if (opt.semaphore) {
          const sem = document.createElement("span");
          sem.className = opt.semaphore.pillClass;
          sem.textContent = opt.semaphore.shortLabel;
          metaRight.appendChild(sem);
        }

        if (typeof opt.count === "number" && step.id !== "seleccion_final") {
          const countBadge = document.createElement("span");
          countBadge.className = "option-count";
          countBadge.textContent = `${opt.count} ${opt.count === 1 ? "prueba" : "pruebas"}`;
          metaRight.appendChild(countBadge);
        }

        top.appendChild(metaRight);
        content.appendChild(top);

        if (opt.description) {
          const desc = document.createElement("span");
          desc.className = "option-desc";
          desc.textContent = opt.description;
          content.appendChild(desc);
        }

        btn.appendChild(keySpan);
        btn.appendChild(content);
      }

      btn.addEventListener("click", () => {
        if (opt.track) state.track = opt.track;
        state.history.push({
          stepId: step.id,
          question: step.question,
          option: opt
        });
        state.selectedResultId = null;
        renderWizardStep();
      });
      els.optionsContainer.appendChild(btn);
    });

    const hasHistory = state.history.length > 0;
    els.backBtn.hidden = !hasHistory;
    els.resetBtn.hidden = !hasHistory;
    const stepShortLabel = isWelcome
      ? ""
      : step.id === "dominio"
      ? "Dominio"
      : step.id === "edad"
      ? "Población"
      : step.id === "uso"
      ? "Uso"
      : step.id === "tiempo"
      ? "Duración"
      : step.id === "permiso"
      ? "Permiso"
      : String(step.context || "").replace(/^Paso\s+\d+\s*·?\s*/i, "").trim() || `Pregunta ${stepNum}`;
    renderHistoryChips(stepShortLabel);
  }

  // --- MODO 2: EXPLORADOR DIRECTO DEL CATÁLOGO ---
  function populateCatalogFilters() {
    const items = allInstruments();
    const dominios = [...new Set(items.map((p) => p.dominio).filter(Boolean))].sort();
    const usos = [...new Set(items.map((p) => p.uso).filter(Boolean))].sort();

    fillSelect(els.filterDominio, "Todos", dominios.map((v) => [v, v]));
    fillSelect(els.filterUso, "Todos", usos.map((v) => [v, v]));
    fillSelect(
      els.filterEdad,
      "Todas las edades",
      Object.entries(AGE_LABELS).map(([k, v]) => [k, v.label])
    );
    if (els.filterRegion) {
      const regionOpts = [
        ["__nacional__", "Alcance nacional / multirregional"],
        ...PERU_REGION_RULES.map(([name]) => [name, name]).sort((a, b) => a[1].localeCompare(b[1], "es"))
      ];
      fillSelect(els.filterRegion, "Todas las regiones", regionOpts);
    }
  }

  function fillSelect(selectEl, defaultLabel, pairs) {
    selectEl.innerHTML = "";
    const defOpt = document.createElement("option");
    defOpt.value = "";
    defOpt.textContent = defaultLabel;
    selectEl.appendChild(defOpt);
    pairs.forEach(([val, label]) => {
      const opt = document.createElement("option");
      opt.value = val;
      opt.textContent = label;
      selectEl.appendChild(opt);
    });
  }

  function getCatalogFiltered() {
    const f = state.catalogFilters;
    const { groups: searchGroups } = parseSearchGroups(f.search);

    const filtered = allInstruments().filter((p) => {
      if (f.dominio && p.dominio !== f.dominio) return false;
      if (f.uso && p.uso !== f.uso) return false;
      if (f.edad && !(p.edades || []).includes(f.edad)) return false;
      if (f.permiso === "solo_libre") {
        if (p.tipoPermiso === "licencia_editorial" || p.estado !== "libre") return false;
      } else if (f.permiso && p.tipoPermiso !== f.permiso) {
        return false;
      }
      if (f.semaforo && getSemaphore(p, "aplicativo").level !== f.semaforo) return false;
      if (f.nivel === "A" && !levelAllows(p.nivel, "A")) return false;
      if (f.nivel === "B" && !levelAllows(p.nivel, "B")) return false;
      if (f.nivel === "C_only" && !(p.nivel || "").toUpperCase().includes("C")) return false;
      if (f.tiempo && p.tiempoBucket !== f.tiempo) return false;
      if (f.perfil === "aplicativo" && !isAppliedSuitable(p)) return false;
      if (f.perfil === "solo_inv" && isAppliedSuitable(p)) return false;
      if (f.revision) {
        const revEstado = (p.revisionesMeta && p.revisionesMeta.estado) || "sin_sintesis_peru";
        if (revEstado !== f.revision) return false;
      }
      if (f.contexto === "quechua" && !matchesIndigenousLanguage(p)) {
        return false;
      }
      if (f.region && !matchesPeruvianRegion(p, f.region)) {
        return false;
      }
      if (f.enlace === "con_enlace" && !hasPublicLink(p)) {
        return false;
      }

      if (searchGroups.length > 0) {
        const revText = p.revisionesMeta
          ? [
              p.revisionesMeta.resumen,
              ...(p.revisionesMeta.referencias || []).map((r) => `${r.tipo} ${r.cita}`)
            ].join(" ")
          : "";
        const haystack = normalizeText(
          [
            p.id,
            p.sigla,
            p.nombre,
            p.dominio,
            p.constructo,
            p.autores,
            p.adaptacionPeru,
            p.baremos,
            p.rangoEdad,
            p.observaciones,
            revText
          ].join(" ")
        );
        if (!haystackMatchesSearchGroups(haystack, searchGroups).matched) return false;
      }
      return true;
    });

    const vigenciaOrder = {
      vigente: 0,
      local_tesis: 1,
      por_actualizar: 2,
      desactualizado: 3,
      sin_baremos: 4
    };

    if (f.sort === "semaforo") {
      filtered.sort(
        (a, b) =>
          (vigenciaOrder[a.vigenciaBucket] ?? 9) - (vigenciaOrder[b.vigenciaBucket] ?? 9) ||
          a.id.localeCompare(b.id)
      );
    } else if (f.sort === "tiempo_asc") {
      filtered.sort(
        (a, b) =>
          (parseMinutes(a.tiempo) || 9999) - (parseMinutes(b.tiempo) || 9999) ||
          a.id.localeCompare(b.id)
      );
    } else if (f.sort === "items_asc") {
      filtered.sort((a, b) => {
        const ai = parseItems(a.numItems);
        const bi = parseItems(b.numItems);
        return (ai ?? 99999) - (bi ?? 99999) || a.id.localeCompare(b.id);
      });
    } else if (f.sort === "revisiones") {
      filtered.sort((a, b) => {
        const aHas = a.revisionesMeta && a.revisionesMeta.estado === "con_evidencia" ? 0 : 1;
        const bHas = b.revisionesMeta && b.revisionesMeta.estado === "con_evidencia" ? 0 : 1;
        if (aHas !== bHas) return aHas - bHas;
        const aRefs = (a.revisionesMeta && (a.revisionesMeta.referencias || []).length) || 0;
        const bRefs = (b.revisionesMeta && (b.revisionesMeta.referencias || []).length) || 0;
        if (aRefs !== bRefs) return bRefs - aRefs;
        return (vigenciaOrder[a.vigenciaBucket] ?? 9) - (vigenciaOrder[b.vigenciaBucket] ?? 9);
      });
    } else if (f.sort === "sigla_asc") {
      filtered.sort((a, b) => a.sigla.localeCompare(b.sigla, "es"));
    }

    return filtered;
  }

  function syncCatalogViewButtons() {
    const isTable = state.catalogViewMode === "table";
    if (els.viewCardsBtn) {
      els.viewCardsBtn.classList.toggle("active", !isTable);
      els.viewCardsBtn.setAttribute("aria-pressed", String(!isTable));
    }
    if (els.viewTableBtn) {
      els.viewTableBtn.classList.toggle("active", isTable);
      els.viewTableBtn.setAttribute("aria-pressed", String(isTable));
    }
    els.catalogGrid.classList.toggle("catalog-grid-table", isTable);
  }

  function setCatalogViewMode(mode, persist = true) {
    state.catalogViewMode = mode === "table" ? "table" : "cards";
    if (persist) {
      try {
        localStorage.setItem(CATALOG_VIEW_STORAGE_KEY, state.catalogViewMode);
      } catch {
        // Ignore storage errors
      }
    }
    syncCatalogViewButtons();
    if (!els.catalogView.hidden) {
      renderCatalogGrid();
    }
  }

  function getSelectedOptionLabel(selectEl, fallback) {
    if (!selectEl) return fallback;
    const opt = selectEl.options[selectEl.selectedIndex];
    return opt && opt.value ? opt.textContent.trim() : fallback;
  }

  function renderActiveFilterChips() {
    const f = state.catalogFilters;
    const chips = [];

    if (f.search && f.search.trim()) {
      chips.push({ key: "search", label: `Búsqueda: "${f.search.trim()}"` });
    }
    if (f.dominio) chips.push({ key: "dominio", label: `Dominio: ${f.dominio}` });
    if (f.uso) chips.push({ key: "uso", label: `Uso: ${f.uso}` });
    if (f.edad) {
      chips.push({ key: "edad", label: `Edad: ${getSelectedOptionLabel(els.filterEdad, f.edad)}` });
    }
    if (f.permiso) {
      chips.push({
        key: "permiso",
        label: `Permiso: ${getSelectedOptionLabel(els.filterPermiso, f.permiso)}`
      });
    }
    if (f.semaforo) {
      chips.push({
        key: "semaforo",
        label: `Semáforo: ${getSelectedOptionLabel(els.filterSemaforo, f.semaforo)}`
      });
    }
    if (f.nivel) {
      chips.push({
        key: "nivel",
        label: `Nivel: ${getSelectedOptionLabel(els.filterNivel, f.nivel)}`
      });
    }
    if (f.tiempo) {
      chips.push({
        key: "tiempo",
        label: `Duración: ${getSelectedOptionLabel(els.filterTiempo, f.tiempo)}`
      });
    }
    if (f.perfil) {
      chips.push({
        key: "perfil",
        label: `Perfil: ${getSelectedOptionLabel(els.filterPerfil, f.perfil)}`
      });
    }
    if (f.revision) {
      chips.push({
        key: "revision",
        label: `Revisiones: ${getSelectedOptionLabel(els.filterRevision, f.revision)}`
      });
    }
    if (f.contexto) {
      chips.push({
        key: "contexto",
        label: `Idioma: ${getSelectedOptionLabel(els.filterContexto, f.contexto)}`
      });
    }
    if (f.region) {
      chips.push({
        key: "region",
        label: `Región: ${
          f.region === "__nacional__"
            ? "Alcance nacional / multirregional"
            : getSelectedOptionLabel(els.filterRegion, f.region)
        }`
      });
    }
    if (f.enlace) {
      chips.push({
        key: "enlace",
        label: `Enlace: ${getSelectedOptionLabel(els.filterEnlace, f.enlace)}`
      });
    }
    if (f.sort && f.sort !== "default") {
      chips.push({
        key: "sort",
        label: `Orden: ${getSelectedOptionLabel(els.sortCatalog, f.sort)}`
      });
    }

    if (els.filtersActiveBadge) {
      const nonSearchCount = chips.filter((c) => c.key !== "search").length;
      els.filtersActiveBadge.textContent = String(nonSearchCount);
      els.filtersActiveBadge.hidden = nonSearchCount === 0;
    }

    if (!els.activeFilterChips) return;
    els.activeFilterChips.innerHTML = "";
    if (chips.length === 0) {
      els.activeFilterChips.hidden = true;
      return;
    }

    els.activeFilterChips.hidden = false;
    chips.forEach((chip) => {
      const btn = document.createElement("button");
      btn.type = "button";
      btn.className = "active-filter-chip";
      btn.title = `Quitar filtro: ${chip.label}`;
      btn.append(document.createTextNode(chip.label + " "));
      const x = document.createElement("span");
      x.className = "active-filter-chip-x";
      x.setAttribute("aria-hidden", "true");
      x.textContent = "×";
      btn.appendChild(x);
      btn.addEventListener("click", () => {
        state.catalogFilters[chip.key] = chip.key === "sort" ? "default" : "";
        state.catalogLimit = CATALOG_PAGE_SIZE;
        syncCatalogControlsFromState();
        renderCatalogGrid();
      });
      els.activeFilterChips.appendChild(btn);
    });

    if (chips.length >= 2) {
      const clearAll = document.createElement("button");
      clearAll.type = "button";
      clearAll.className = "active-filter-clear";
      clearAll.textContent = "Quitar todos";
      clearAll.addEventListener("click", () => {
        resetCatalogFilters();
        renderCatalogGrid();
      });
      els.activeFilterChips.appendChild(clearAll);
    }
  }

  function renderCatalogTable(visibleItems, allFiltered) {
    const wrap = document.createElement("div");
    wrap.className = "catalog-table-wrap";

    const table = document.createElement("table");
    table.className = "catalog-table";

    const thead = document.createElement("thead");
    const hr = document.createElement("tr");
    ["Sigla / ID", "Instrumento y constructo", "Dominio", "Semáforo", "Ítems · Tiempo", "Permiso", "Acciones"].forEach(
      (label) => {
        const th = document.createElement("th");
        th.textContent = label;
        hr.appendChild(th);
      }
    );
    thead.appendChild(hr);

    const tbody = document.createElement("tbody");
    visibleItems.forEach((inst) => {
      const sem = getSemaphore(inst, "aplicativo");
      const perm = getPermisoMeta(inst);
      const tr = document.createElement("tr");

      // Col 1: Sigla + ID
      const tdSigla = document.createElement("td");
      const siglaSpan = document.createElement("span");
      siglaSpan.className = "ct-sigla";
      siglaSpan.textContent = inst.sigla;
      const idSpan = document.createElement("span");
      idSpan.className = "ct-id";
      idSpan.textContent = `${inst.id} · N.${inst.nivel}`;
      tdSigla.append(siglaSpan, idSpan);

      // Col 2: Name + construct
      const tdName = document.createElement("td");
      const nameSpan = document.createElement("span");
      nameSpan.className = "ct-name";
      nameSpan.textContent = inst.nombre;
      const conSpan = document.createElement("span");
      conSpan.className = "ct-construct";
      conSpan.textContent = inst.constructo;
      tdName.append(nameSpan, conSpan);

      // Col 3: Domain
      const tdDom = document.createElement("td");
      tdDom.className = "ct-domain";
      tdDom.textContent = inst.dominio;

      // Col 4: Semaphore
      const tdSem = document.createElement("td");
      const semPill = document.createElement("span");
      semPill.className = sem.pillClass;
      semPill.textContent = sem.shortLabel;
      tdSem.appendChild(semPill);

      // Col 5: Items / Time
      const tdMeta = document.createElement("td");
      tdMeta.className = "ct-meta-col";
      const timeStrong = document.createElement("strong");
      timeStrong.textContent = `${inst.tiempo} min`;
      const itemsSub = document.createElement("span");
      itemsSub.textContent = `${inst.numItems} ítems`;
      tdMeta.append(timeStrong, itemsSub);

      // Col 6: Permission
      const tdPerm = document.createElement("td");
      const permPill = document.createElement("span");
      permPill.className = perm.pillClass;
      permPill.textContent = perm.label;
      tdPerm.appendChild(permPill);

      // Col 7: Actions
      const tdAct = document.createElement("td");
      const actWrap = document.createElement("div");
      actWrap.className = "ct-actions";

      const isSaved = state.batteryIds.includes(inst.id);
      const batBtn = document.createElement("button");
      batBtn.type = "button";
      batBtn.className = isSaved ? "btn btn-secondary btn-sm btn-compare-active" : "btn btn-ghost btn-sm";
      batBtn.textContent = isSaved ? "★" : "☆";
      batBtn.title = isSaved ? "Quitar de mi batería" : "Guardar en mi batería";
      batBtn.setAttribute("aria-label", batBtn.title);
      batBtn.addEventListener("click", () => toggleBattery(inst.id));

      const isCompared = state.compareIds.includes(inst.id);
      const cmpBtn = document.createElement("button");
      cmpBtn.type = "button";
      cmpBtn.className = isCompared ? "btn btn-secondary btn-sm btn-compare-active" : "btn btn-ghost btn-sm";
      cmpBtn.textContent = isCompared ? "✓" : "+";
      cmpBtn.title = isCompared ? "Quitar del comparador" : "Agregar al comparador";
      cmpBtn.setAttribute("aria-label", cmpBtn.title);
      cmpBtn.addEventListener("click", () => toggleCompare(inst.id));

      const viewBtn = document.createElement("button");
      viewBtn.type = "button";
      viewBtn.className = "btn btn-outline btn-sm";
      viewBtn.textContent = "Ver ficha";
      viewBtn.addEventListener("click", () => showResult(inst, allFiltered, "catalog"));

      actWrap.append(batBtn, cmpBtn, viewBtn);
      tdAct.appendChild(actWrap);

      tr.append(tdSigla, tdName, tdDom, tdSem, tdMeta, tdPerm, tdAct);
      tbody.appendChild(tr);
    });

    table.append(thead, tbody);
    wrap.appendChild(table);
    els.catalogGrid.appendChild(wrap);
  }

  function renderCatalogPagination(shownCount, totalFiltered) {
    if (!els.catalogPagination) return;
    els.catalogPagination.innerHTML = "";

    if (totalFiltered <= shownCount) {
      els.catalogPagination.hidden = true;
      return;
    }

    els.catalogPagination.hidden = false;
    const remaining = totalFiltered - shownCount;
    const nextStep = Math.min(CATALOG_PAGE_SIZE, remaining);

    const info = document.createElement("span");
    info.className = "catalog-pagination-info";
    info.textContent = `Visualizando ${shownCount} de ${totalFiltered} resultados`;

    const moreBtn = document.createElement("button");
    moreBtn.type = "button";
    moreBtn.className = "btn btn-outline btn-sm";
    moreBtn.textContent = `Mostrar ${nextStep} más`;
    moreBtn.addEventListener("click", () => {
      state.catalogLimit += CATALOG_PAGE_SIZE;
      renderCatalogGrid();
    });

    const allBtn = document.createElement("button");
    allBtn.type = "button";
    allBtn.className = "btn btn-ghost btn-sm";
    allBtn.textContent = `Ver los ${totalFiltered}`;
    allBtn.addEventListener("click", () => {
      state.catalogLimit = totalFiltered;
      renderCatalogGrid();
    });

    els.catalogPagination.append(info, moreBtn, allBtn);
  }

  function renderCatalogGrid() {
    const all = allInstruments();
    const filtered = getCatalogFiltered();
    syncCatalogUrl();
    syncCatalogViewButtons();
    renderActiveFilterChips();

    els.catalogCountLabel.textContent = `Mostrando ${filtered.length} de ${all.length} instrumentos`;
    els.catalogGrid.innerHTML = "";

    if (filtered.length === 0) {
      if (els.catalogPagination) els.catalogPagination.hidden = true;
      const empty = document.createElement("div");
      empty.className = "empty-state";
      empty.textContent =
        "Ningún instrumento coincide con los filtros actuales. Prueba limpiar los filtros o cambiar el texto de búsqueda.";
      els.catalogGrid.appendChild(empty);
      return;
    }

    const visible = filtered.slice(0, state.catalogLimit);

    if (state.catalogViewMode === "table") {
      renderCatalogTable(visible, filtered);
      renderCatalogPagination(visible.length, filtered.length);
      return;
    }

    visible.forEach((inst) => {
      const sem = getSemaphore(inst, "aplicativo");
      const iconMeta = getDomainIconMeta(inst.dominio);
      const card = document.createElement("article");
      card.className = "catalog-card";

      const body = document.createElement("div");

      const top = document.createElement("div");
      top.className = "catalog-card-top";

      const headLeft = document.createElement("div");
      headLeft.className = "catalog-card-head";

      const iconBadge = document.createElement("span");
      iconBadge.className = `domain-icon-badge tone-${iconMeta.tone}`;
      iconBadge.setAttribute("aria-hidden", "true");
      iconBadge.title = inst.dominio;
      iconBadge.innerHTML = `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.85" stroke-linecap="round" stroke-linejoin="round">${iconMeta.svg}</svg>`;

      const titleWrap = document.createElement("div");
      titleWrap.className = "catalog-title-wrap";

      const title = document.createElement("h3");
      title.textContent = inst.sigla;

      const fullName = document.createElement("p");
      fullName.className = "catalog-fullname";
      fullName.textContent = inst.nombre;

      titleWrap.append(title, fullName);
      headLeft.append(iconBadge, titleWrap);

      const semPill = document.createElement("span");
      semPill.className = sem.pillClass;
      semPill.textContent = sem.shortLabel;

      top.append(headLeft, semPill);

      const construct = document.createElement("p");
      construct.className = "catalog-construct";
      construct.textContent = inst.constructo;

      const parsedCount = parseItems(inst.numItems);
      const itemsShort = parsedCount
        ? `${parsedCount} ítems`
        : inst.numItems
        ? String(inst.numItems).split("(")[0].trim().slice(0, 18)
        : "N/D";
      const timeShort = inst.tiempo ? `${inst.tiempo} min` : "N/D";
      const levelShort = inst.nivel ? `Nivel ${inst.nivel}` : "N/D";

      const metricsStrip = document.createElement("div");
      metricsStrip.className = "catalog-metrics-strip";
      [
        ["Ítems", itemsShort, inst.numItems || "No especificado"],
        ["Duración", timeShort, inst.tiempo ? `${inst.tiempo} minutos aprox.` : "No especificado"],
        ["Nivel", levelShort, inst.rangoEdad ? `Nivel ${inst.nivel} · ${inst.rangoEdad}` : levelShort]
      ].forEach(([lbl, val, tip]) => {
        const cell = document.createElement("div");
        cell.className = "catalog-metric-cell";
        cell.title = tip;
        const sm = document.createElement("small");
        sm.textContent = lbl;
        const st = document.createElement("strong");
        st.textContent = val;
        cell.append(sm, st);
        metricsStrip.appendChild(cell);
      });

      body.append(top, construct, metricsStrip);

      const footer = document.createElement("div");
      footer.className = "catalog-card-footer";

      const accessMeta = document.createElement("div");
      accessMeta.className = "catalog-access-meta";
      const accessPill = document.createElement("span");
      const permType = inst.tipoPermiso || (inst.estado === "libre" ? "libre_directo" : "comercial");
      if (permType === "libre_directo" || inst.estado === "libre") {
        accessPill.className = "catalog-access-pill is-free";
        accessPill.textContent = "✓ Acceso libre";
      } else if (permType === "pedir_autor") {
        accessPill.className = "catalog-access-pill is-author";
        accessPill.textContent = "✉ Pedir autor";
      } else {
        accessPill.className = "catalog-access-pill is-commercial";
        accessPill.textContent = "🔒 Comercial";
      }
      const idTag = document.createElement("span");
      idTag.className = "catalog-id-tag";
      idTag.textContent = `· ${inst.id}`;
      idTag.title = `${inst.dominio} · ${inst.rangoEdad || ""}`;
      accessMeta.append(accessPill, idTag);

      const usoSpan = accessMeta;

      const actions = document.createElement("div");
      actions.className = "catalog-card-actions";

      const isSaved = state.batteryIds.includes(inst.id);
      const batBtn = document.createElement("button");
      batBtn.type = "button";
      batBtn.className = isSaved
        ? "btn btn-secondary btn-sm btn-card-icon btn-compare-active"
        : "btn btn-ghost btn-sm btn-card-icon";
      batBtn.textContent = isSaved ? "★" : "☆";
      batBtn.title = isSaved ? "Quitar de mi batería" : "Guardar en mi batería";
      batBtn.setAttribute("aria-label", batBtn.title);
      batBtn.addEventListener("click", () => toggleBattery(inst.id));

      const isCompared = state.compareIds.includes(inst.id);
      const cmpBtn = document.createElement("button");
      cmpBtn.type = "button";
      cmpBtn.className = isCompared
        ? "btn btn-secondary btn-sm btn-card-icon btn-compare-active"
        : "btn btn-ghost btn-sm btn-card-icon";
      cmpBtn.textContent = isCompared ? "✓" : "⇄";
      cmpBtn.title = isCompared ? "Quitar del comparador" : "Añadir al comparador";
      cmpBtn.setAttribute("aria-label", cmpBtn.title);
      cmpBtn.addEventListener("click", () => toggleCompare(inst.id));

      const viewBtn = document.createElement("button");
      viewBtn.type = "button";
      viewBtn.className = "btn btn-primary btn-sm";
      viewBtn.textContent = "Ver ficha";
      viewBtn.addEventListener("click", () => {
        showResult(inst, filtered, "catalog");
      });

      actions.append(batBtn, cmpBtn, viewBtn);
      footer.append(usoSpan, actions);
      card.append(body, footer);
      els.catalogGrid.appendChild(card);
    });

    renderCatalogPagination(visible.length, filtered.length);
  }

  // --- VISTA DE FICHA / RECOMENDACIÓN COMPARTIDA ---
  function appendSpecs(container, rows) {
    container.innerHTML = "";
    rows.forEach(([dtText, ddText]) => {
      const dt = document.createElement("dt");
      dt.textContent = dtText;
      const dd = document.createElement("dd");
      dd.textContent = ddText || "No especificado";
      container.appendChild(dt);
      container.appendChild(dd);
    });
  }

  function setResultTab(tabKey = "resumen") {
    const panes = {
      resumen: els.resultPaneResumen,
      evidencia: els.resultPaneEvidencia,
      permisos: els.resultPanePermisos
    };
    const activeKey = panes[tabKey] ? tabKey : "resumen";
    Object.entries(panes).forEach(([key, pane]) => {
      if (!pane) return;
      const isAct = key === activeKey;
      pane.hidden = !isAct;
      pane.classList.toggle("is-active", isAct);
    });
    if (els.resultTabs) {
      els.resultTabs.querySelectorAll("[data-result-tab]").forEach((btn) => {
        const isAct = btn.dataset.resultTab === activeKey;
        btn.classList.toggle("is-active", isAct);
        btn.setAttribute("aria-selected", String(isAct));
      });
    }
  }

  function showResult(primary, pool, origin) {
    state.resultOrigin = origin || state.mode;
    const activeTrack =
      state.resultOrigin === "wizard" && state.track ? state.track : "aplicativo";
    if (state.resultOrigin !== "wizard") {
      state.selectedResultId = null;
    }
    const inst =
      state.resultOrigin === "wizard" && state.selectedResultId
        ? catalog.instruments[state.selectedResultId] || primary
        : primary;
    if (!inst) return;

    els.wizardView.hidden = state.resultOrigin !== "wizard";
    els.wizardView.classList.remove("is-welcome-step");
    els.questionView.hidden = true;
    els.catalogView.hidden = true;
    els.statsView.hidden = true;
    if (els.toolsView) els.toolsView.hidden = true;
    els.compareView.hidden = true;
    els.batteryView.hidden = true;
    els.resultView.hidden = false;
    if (els.alternativesBlock) els.alternativesBlock.hidden = true;
    setResultTab("resumen");
    recordRecentInstrument(inst.id);
    renderCompareTray();
    setUrlParam({ id: inst.id }, { push: true });

    if (state.resultOrigin === "wizard") {
      els.resetBtn.hidden = false;
      const trackSuffix = activeTrack === "investigacion" ? " · Investigación" : " · Aplicativo";
      els.stepCounter.textContent = `Completado en ${state.history.length} ${state.history.length === 1 ? "pregunta" : "preguntas"}${trackSuffix}`;
      els.candidateBadge.textContent = "Recomendación lista";
      els.progressFill.style.width = "100%";
      if (els.progressTrack) {
        els.progressTrack.setAttribute("aria-valuenow", "100");
      }
      renderHistoryChips();
      els.resultBackBtn.textContent = "← Cambiar última respuesta";
      els.restartResultBtn.hidden = false;
    } else if (state.resultOrigin === "battery") {
      els.resultBackBtn.textContent = "← Volver a mis baterías";
      els.restartResultBtn.hidden = true;
    } else if (state.resultOrigin === "compare") {
      els.resultBackBtn.textContent = "← Volver al comparador";
      els.restartResultBtn.hidden = true;
    } else {
      els.resultBackBtn.textContent = "← Volver al catálogo";
      els.restartResultBtn.hidden = true;
    }

    const sem = getSemaphore(inst, activeTrack);
    const pm = getPermisoMeta(inst);
    const iconMeta = getDomainIconMeta(inst.dominio);

    const recIconBadge = document.getElementById("recIconBadge");
    if (recIconBadge) {
      recIconBadge.className = `domain-icon-badge result-hero-icon tone-${iconMeta.tone}`;
      recIconBadge.title = inst.dominio;
      recIconBadge.innerHTML = `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.85" stroke-linecap="round" stroke-linejoin="round">${iconMeta.svg}</svg>`;
    }

    els.recTitle.textContent = `${inst.nombre} (${inst.sigla})`;
    els.recMeta.textContent = `${inst.autores} (${inst.anioOriginal}) · ${inst.dominio}`;

    if (els.takeTestResultBtn) {
      const interactiveSpec = getInteractiveTest(inst.id);
      els.takeTestResultBtn.hidden = !interactiveSpec;
      els.takeTestResultBtn.dataset.instrumentId = interactiveSpec ? inst.id : "";
      if (interactiveSpec) {
        els.takeTestResultBtn.title = `Tomar ${inst.sigla} interactivamente y calcular tu puntuación en este navegador`;
      }
    }

    els.recBadges.innerHTML = "";
    const semSpan = document.createElement("span");
    semSpan.className = sem.pillClass;
    semSpan.textContent = sem.shortLabel;
    els.recBadges.appendChild(semSpan);

    const permSpan = document.createElement("span");
    permSpan.className = pm.pillClass;
    permSpan.textContent = pm.label;
    els.recBadges.appendChild(permSpan);

    const idSpan = document.createElement("span");
    idSpan.className = "result-tag tag-neutral";
    idSpan.textContent = inst.id;
    els.recBadges.appendChild(idSpan);

    if (inst.revisionesMeta && inst.revisionesMeta.estado === "con_evidencia") {
      const revSpan = document.createElement("span");
      revSpan.className = "result-tag";
      revSpan.textContent = "Con revisión / meta";
      els.recBadges.appendChild(revSpan);
    }

    const recKpis = document.getElementById("recKpis");
    if (recKpis) {
      recKpis.innerHTML = "";
      [
        ["Ítems", inst.numItems ? `${inst.numItems} ítems` : "N/D"],
        ["Duración", inst.tiempo ? `${inst.tiempo} min` : "N/D"],
        ["Cualificación", inst.nivel ? `Nivel ${inst.nivel}` : "N/D"],
        ["Población", inst.rangoEdad || "N/D"]
      ].forEach(([lbl, val]) => {
        const box = document.createElement("div");
        box.className = "result-kpi-tile";
        const s = document.createElement("small");
        s.textContent = lbl;
        const st = document.createElement("strong");
        st.textContent = val;
        box.append(s, st);
        recKpis.appendChild(box);
      });
    }

    els.recSemaphoreBanner.className = `result-status-inline is-${sem.level}`;
    els.recSemaphoreBanner.innerHTML = "";
    const statusDot = document.createElement("span");
    statusDot.className = "result-status-dot";
    statusDot.setAttribute("aria-hidden", "true");
    const statusCopy = document.createElement("span");
    const statusStrong = document.createElement("strong");
    statusStrong.textContent =
      sem.level === "verde"
        ? "Evidencia vigente en Perú: "
        : sem.level === "ambar"
        ? "Evidencia por actualizar: "
        : "Cautela normativa: ";
    const statusDetail = document.createTextNode(
      inst.vigencia
        ? `${inst.vigencia}.`
        : sem.explanation.replace(/^Semáforo normativo [A-Z]+[^:]*:\s*/i, "")
    );
    statusCopy.append(statusStrong, statusDetail);
    els.recSemaphoreBanner.append(statusDot, statusCopy);

    appendSpecs(els.recSpecs, [
      ["Constructo", inst.constructo],
      ["Uso recomendado", inst.uso],
      ["Aplicación", inst.aplicacion],
      ["Tipo de licencia", inst.licencia]
    ]);

    els.recReasons.innerHTML = "";
    els.reasonsHeading.textContent =
      activeTrack === "investigacion"
        ? "Puntos clave para tu tesis"
        : "Puntos clave para tu aplicación";

    const keyPoints = [
      {
        mark: "✓",
        tone: "ok",
        label: activeTrack === "investigacion" ? "Confiabilidad y validez:" : "Vigencia y baremos:",
        text: activeTrack === "investigacion"
          ? `${inst.confiabilidad}`
          : `${inst.vigencia || sem.shortLabel} · ${inst.baremos || "Consultar baremos locales"}`
      },
      {
        mark: "✓",
        tone: "ok",
        label: activeTrack === "investigacion" ? "Vigencia en Perú:" : "Nivel de aplicador:",
        text: activeTrack === "investigacion"
          ? `${inst.vigencia || sem.shortLabel}`
          : `Nivel ${inst.nivel} · ${inst.uso}`
      },
      {
        mark: inst.tipoPermiso === "libre_directo" ? "✓" : "!",
        tone: inst.tipoPermiso === "libre_directo" ? "ok" : "warn",
        label: "Acceso y permisos:",
        text: inst.tipoPermiso === "libre_directo"
          ? "Acceso libre directo, sin trámite previo."
          : `${pm.label} (${inst.licencia}). Revisa la sección de contacto abajo.`
      }
    ];
    if (inst.observaciones) {
      keyPoints.push({
        mark: "!",
        tone: "warn",
        label: "Nota técnica:",
        text: inst.observaciones
      });
    }
    keyPoints.forEach((kp) => {
      const li = document.createElement("li");
      li.className = "result-key-item";
      const dot = document.createElement("span");
      dot.className = `result-key-dot is-${kp.tone}`;
      dot.setAttribute("aria-hidden", "true");
      dot.textContent = kp.mark;
      const body = document.createElement("span");
      const strong = document.createElement("strong");
      strong.textContent = kp.label + " ";
      body.append(strong, document.createTextNode(kp.text));
      li.append(dot, body);
      els.recReasons.appendChild(li);
    });

    // En modo investigación, las revisiones/metaanálisis van arriba del bloque de evidencia
    els.evidenceHeading.textContent =
      activeTrack === "investigacion"
        ? "Evidencia psicométrica y síntesis para tu estudio"
        : "Evidencia psicométrica y baremos en Perú";
    els.recReviewsBlock.classList.toggle("reviews-top", activeTrack === "investigacion");
    if (activeTrack === "investigacion") {
      els.evidenceHeading.after(els.recReviewsBlock);
    } else {
      els.recEvidenceList.after(els.recReviewsBlock);
    }

    appendSpecs(els.recEvidenceList, [
      ["Adaptación Perú", inst.adaptacionPeru],
      ["Confiabilidad", inst.confiabilidad],
      ["Validez", inst.validez],
      ["Baremos locales", inst.baremos],
      ["Vigencia", inst.vigencia],
      ["Observaciones", inst.observaciones]
    ]);

    const rev = inst.revisionesMeta || {
      estado: "sin_sintesis_peru",
      resumen: "Sin metaanálisis ni revisión sistemática específica registrada.",
      referencias: []
    };
    els.recReviewsSummary.textContent = rev.resumen;
    els.recReviewsList.innerHTML = "";
    (rev.referencias || []).forEach((ref) => {
      const li = document.createElement("li");
      li.className = "review-item";

      const body = document.createElement("div");
      body.className = "review-item-body";

      const typePill = document.createElement("span");
      typePill.className = "review-type-pill";
      typePill.textContent = ref.tipo;

      const citeSpan = document.createElement("span");
      citeSpan.textContent = ref.cita;

      body.append(typePill, citeSpan);
      li.appendChild(body);

      if (isSafeHttpUrl(ref.enlace)) {
        const a = document.createElement("a");
        a.href = ref.enlace;
        a.target = "_blank";
        a.rel = "noopener noreferrer";
        a.className = "btn btn-ghost btn-sm";
        a.textContent = "Ver ↗";
        li.appendChild(a);
      }

      els.recReviewsList.appendChild(li);
    });

    // Bloque de permisos y contacto del titular
    const tipoPerm = inst.tipoPermiso || (inst.estado === "libre" ? "libre_directo" : "licencia_editorial");
    if (tipoPerm === "libre_directo") {
      els.recPermissionBadge.className = "sem-pill sem-verde";
      els.recPermissionBadge.textContent = "Libre directo";
      els.copyRequestEmailBtn.hidden = true;
    } else if (tipoPerm === "solicitud_autor") {
      els.recPermissionBadge.className = "sem-pill sem-ambar";
      els.recPermissionBadge.textContent = "Solicitud al autor";
      els.copyRequestEmailBtn.hidden = false;
    } else {
      els.recPermissionBadge.className = "sem-pill sem-rojo";
      els.recPermissionBadge.textContent = "Licencia editorial";
      els.copyRequestEmailBtn.hidden = false;
    }
    renderTextWithSafeLinks(
      els.recPermissionContact,
      inst.contactoPermiso || "Sin datos de contacto registrados aún."
    );
    els.copyRequestEmailBtn.dataset.instrumentId = inst.id;

    els.recLocationRow.replaceChildren();
    if (hasPublicLink(inst)) {
      els.recLocationRow.hidden = false;
      const link = document.createElement("a");
      link.href = inst.enlace;
      link.target = "_blank";
      link.rel = "noopener noreferrer";
      link.className = "btn btn-outline btn-sm";
      link.textContent = "Abrir enlace / estudio ↗";
      els.recLocationRow.appendChild(link);
    } else {
      els.recLocationRow.hidden = true;
    }

    const others =
      state.resultOrigin === "wizard"
        ? (pool || []).filter((p) => p.id !== inst.id).slice(0, 6)
        : getRelatedInstruments(inst, pool && pool.length > 1 ? pool : allInstruments(), 6);
    const openDrawerBtn = document.getElementById("openSimilarDrawerBtn");
    const drawerSub = document.getElementById("similarDrawerSub");
    if (els.alternativesHeading) {
      els.alternativesHeading.textContent =
        state.resultOrigin === "wizard"
          ? `Similares a ${inst.sigla}`
          : `Alternativas a ${inst.sigla}`;
    }
    if (drawerSub) {
      drawerSub.textContent = `${others.length} ${others.length === 1 ? "prueba recomendada" : "pruebas recomendadas"}`;
    }
    // Siempre inicia cerrado al abrir una ficha
    els.alternativesBlock.hidden = true;
    els.alternativesList.innerHTML = "";
    if (openDrawerBtn) {
      if (others.length > 0) {
        openDrawerBtn.hidden = false;
        openDrawerBtn.textContent = "Similares";
      } else {
        openDrawerBtn.hidden = true;
      }
    }
    if (others.length > 0) {
      others.forEach((alt) => {
        const altSem = getSemaphore(alt, activeTrack);
        const altIcon = getDomainIconMeta(alt.dominio);
        const card = document.createElement("div");
        card.className = "drawer-rec-card";

        const top = document.createElement("div");
        top.className = "drawer-rec-top";

        const iconBadge = document.createElement("span");
        iconBadge.className = `domain-icon-badge domain-icon-sm tone-${altIcon.tone}`;
        iconBadge.setAttribute("aria-hidden", "true");
        iconBadge.innerHTML = `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.85" stroke-linecap="round" stroke-linejoin="round">${altIcon.svg}</svg>`;

        const info = document.createElement("div");
        info.className = "drawer-rec-info";
        const title = document.createElement("strong");
        title.textContent = alt.sigla;
        const name = document.createElement("span");
        name.className = "drawer-rec-name";
        name.textContent = alt.nombre;
        const meta = document.createElement("div");
        meta.className = "drawer-rec-meta";
        const metaText = document.createElement("small");
        metaText.textContent = `${alt.id} · ${alt.tiempo} min`;
        const semBadge = document.createElement("span");
        semBadge.className = altSem.pillClass;
        semBadge.textContent = altSem.shortLabel;
        meta.append(metaText, semBadge);
        info.append(title, name, meta);

        top.append(iconBadge, info);

        const altActions = document.createElement("div");
        altActions.className = "drawer-rec-actions";

        const isAltCompared = state.compareIds.includes(alt.id);
        const cmpAltBtn = document.createElement("button");
        cmpAltBtn.type = "button";
        cmpAltBtn.className = isAltCompared
          ? "btn btn-secondary btn-sm btn-compare-active"
          : "btn btn-ghost btn-sm";
        cmpAltBtn.textContent = isAltCompared ? "✓ Comparando" : "+ Comparar";
        cmpAltBtn.addEventListener("click", () => {
          toggleCompare(alt.id);
          const nowIn = state.compareIds.includes(alt.id);
          cmpAltBtn.className = nowIn
            ? "btn btn-secondary btn-sm btn-compare-active"
            : "btn btn-ghost btn-sm";
          cmpAltBtn.textContent = nowIn ? "✓ Comparando" : "+ Comparar";
        });

        const btn = document.createElement("button");
        btn.type = "button";
        btn.className = "btn btn-primary btn-sm";
        btn.textContent = "Ver ficha →";
        btn.addEventListener("click", () => {
          els.alternativesBlock.hidden = true;
          state.selectedResultId = alt.id;
          showResult(alt, pool, state.resultOrigin);
        });

        altActions.append(cmpAltBtn, btn);
        card.append(top, altActions);
        els.alternativesList.appendChild(card);
      });
    }

    els.batteryResultBtn.dataset.instrumentId = inst.id;
    syncBatteryResultButton(inst.id);
    els.compareResultBtn.dataset.instrumentId = inst.id;
    syncCompareResultButton(inst.id);
    els.copyLinkBtn.dataset.instrumentId = inst.id;
    els.copyApaBtn.dataset.instrumentId = inst.id;
    els.copyResultBibtexBtn.dataset.instrumentId = inst.id;
    els.downloadResultRisBtn.dataset.instrumentId = inst.id;
    els.reportErrorLink.href = buildIssueReportUrl(inst);
    els.copyCitationBtn.textContent =
      activeTrack === "investigacion"
        ? "Copiar justificación (tesis/artículo)"
        : "Copiar justificación (informe)";
    els.copyCitationBtn.dataset.instrumentId = inst.id;
    els.copySummaryBtn.dataset.instrumentId = inst.id;
  }

  // --- COMPARADOR LADO A LADO (2 A 3 PRUEBAS) ---
  const COMPARE_STORAGE_KEY = "selector_compare_ids_v1";

  function loadStoredCompareIds() {
    try {
      const raw = window.localStorage.getItem(COMPARE_STORAGE_KEY);
      if (!raw) return [];
      const parsed = JSON.parse(raw);
      return Array.isArray(parsed)
        ? parsed.filter((id) => Boolean(catalog.instruments[id])).slice(0, 3)
        : [];
    } catch {
      return [];
    }
  }

  function saveStoredCompareIds() {
    try {
      window.localStorage.setItem(COMPARE_STORAGE_KEY, JSON.stringify(state.compareIds));
    } catch {
      // Ignore storage errors
    }
  }

  function syncCompareResultButton(instId) {
    if (!instId) return;
    const active = state.compareIds.includes(instId);
    els.compareResultBtn.textContent = active ? "✓ Guardada para comparar" : "+ Comparar";
    els.compareResultBtn.classList.toggle("btn-compare-active", active);
  }

  function renderCompareTray() {
    const validIds = state.compareIds.filter((id) => Boolean(catalog.instruments[id]));
    state.compareIds = validIds;
    saveStoredCompareIds();
    const hasAny = validIds.length > 0;
    const showTray = hasAny && els.compareView.hidden;
    els.compareTray.hidden = !showTray;
    document.body.classList.toggle("has-compare-tray", showTray);

    els.compareTrayLabel.textContent =
      validIds.length === 1
        ? `Comparar (1/3) · agrega otra prueba`
        : `Comparar (${validIds.length}/3)`;
    els.compareChips.innerHTML = "";
    validIds.forEach((id) => {
      const inst = catalog.instruments[id];
      const chip = document.createElement("span");
      chip.className = "compare-chip";
      chip.textContent = inst.sigla;

      const rmBtn = document.createElement("button");
      rmBtn.type = "button";
      rmBtn.setAttribute("aria-label", `Quitar ${inst.sigla}`);
      rmBtn.textContent = "×";
      rmBtn.addEventListener("click", () => toggleCompare(id));
      chip.appendChild(rmBtn);
      els.compareChips.appendChild(chip);
    });

    const ready = validIds.length >= 2;
    els.compareOpenBtn.classList.toggle("btn-primary", ready);
    els.compareOpenBtn.classList.toggle("btn-outline", !ready);
    els.compareOpenBtn.classList.remove("is-waiting");
    els.compareOpenBtn.removeAttribute("aria-disabled");
    els.compareOpenBtn.textContent = ready
      ? `Comparar ahora (${validIds.length})`
      : "Buscar 2.ª prueba →";
    if (els.compareResultBtn.dataset.instrumentId) {
      syncCompareResultButton(els.compareResultBtn.dataset.instrumentId);
    }
  }

  function goPickAnotherForCompare() {
    const first = state.compareIds.map((id) => catalog.instruments[id]).find(Boolean);
    switchMode("catalog");
    if (first && first.dominio) {
      state.catalogFilters.dominio = first.dominio;
      els.filterDominio.value = first.dominio;
      renderCatalogGrid();
    }
    window.scrollTo({ top: 0, behavior: "smooth" });
  }

  function populateCompareAddSelect(currentItems) {
    if (currentItems.length >= 3) {
      els.compareAddSelect.hidden = true;
      return;
    }
    els.compareAddSelect.hidden = false;
    els.compareAddSelect.innerHTML = "";
    const defOpt = document.createElement("option");
    defOpt.value = "";
    defOpt.textContent = "+ Agregar 3.ª prueba...";
    els.compareAddSelect.appendChild(defOpt);

    const usedIds = new Set(currentItems.map((i) => i.id));
    const preferredDomain = currentItems[0]?.dominio || "";
    const candidates = allInstruments()
      .filter((p) => !usedIds.has(p.id))
      .sort((a, b) => {
        const aSame = a.dominio === preferredDomain ? 0 : 1;
        const bSame = b.dominio === preferredDomain ? 0 : 1;
        if (aSame !== bSame) return aSame - bSame;
        return a.sigla.localeCompare(b.sigla);
      });

    candidates.forEach((p) => {
      const opt = document.createElement("option");
      opt.value = p.id;
      opt.textContent = `${p.sigla} — ${p.dominio}`;
      els.compareAddSelect.appendChild(opt);
    });
  }

  function toggleCompare(id) {
    const idx = state.compareIds.indexOf(id);
    if (idx >= 0) {
      state.compareIds.splice(idx, 1);
    } else {
      if (state.compareIds.length >= 3) {
        showToast("Puedes comparar hasta 3 pruebas a la vez. Quita una para agregar otra.", "warn");
        return;
      }
      state.compareIds.push(id);
    }
    renderCompareTray();
    if (!els.catalogView.hidden) {
      renderCatalogGrid();
    }
    if (!els.batteryView.hidden) {
      renderBatteryView();
    }
    if (!els.compareView.hidden) {
      if (state.compareIds.length < 2) {
        closeCompareView();
      } else {
        setUrlParam({ compare: state.compareIds.join(",") });
        renderCompareTable();
      }
    }
  }

  function clearCompare() {
    state.compareIds = [];
    renderCompareTray();
    if (!els.compareView.hidden) {
      closeCompareView();
    } else {
      if (!els.catalogView.hidden) renderCatalogGrid();
      if (!els.batteryView.hidden) renderBatteryView();
    }
  }

  function getPermisoMeta(inst) {
    const tipoPerm = inst.tipoPermiso || (inst.estado === "libre" ? "libre_directo" : "licencia_editorial");
    if (tipoPerm === "libre_directo") {
      return { label: "Libre directo", pillClass: "sem-pill sem-verde" };
    }
    if (tipoPerm === "solicitud_autor") {
      return { label: "Solicitud al autor", pillClass: "sem-pill sem-ambar" };
    }
    return { label: "Licencia editorial", pillClass: "sem-pill sem-rojo" };
  }

  function openCompareView(origin) {
    const valid = state.compareIds.map((id) => catalog.instruments[id]).filter(Boolean);
    if (valid.length < 2) {
      goPickAnotherForCompare();
      return;
    }
    state.selectedResultId = null;
    if (origin) {
      state.compareOrigin = origin;
    } else if (els.compareView.hidden) {
      if (!els.resultView.hidden) {
        state.compareOrigin = state.resultOrigin === "compare" ? state.compareOrigin || "catalog" : "result";
      } else if (!els.batteryView.hidden) {
        state.compareOrigin = "battery";
      } else if (!els.catalogView.hidden) {
        state.compareOrigin = "catalog";
      } else {
        state.compareOrigin = "wizard";
      }
    }

    els.wizardView.hidden = true;
    els.catalogView.hidden = true;
    els.statsView.hidden = true;
    if (els.toolsView) els.toolsView.hidden = true;
    els.resultView.hidden = true;
    els.batteryView.hidden = true;
    els.compareView.hidden = false;
    if (els.compareBackBtn) {
      els.compareBackBtn.textContent =
        state.compareOrigin === "battery"
          ? "← Volver a mis baterías"
          : state.compareOrigin === "result"
            ? "← Volver a la ficha"
            : state.compareOrigin === "wizard"
              ? "← Volver al asistente"
              : "← Volver al catálogo";
    }
    renderCompareTray();
    setUrlParam({ compare: valid.map((p) => p.id).join(",") }, { push: true });
    renderCompareTable();
    window.scrollTo({ top: 0, behavior: "smooth" });
  }

  function closeCompareView() {
    els.compareView.hidden = true;
    renderCompareTray();
    if (
      state.compareOrigin === "result" &&
      state.resultOrigin !== "compare" &&
      els.copyLinkBtn.dataset.instrumentId
    ) {
      const inst = catalog.instruments[els.copyLinkBtn.dataset.instrumentId];
      if (inst) {
        showResult(inst, allInstruments(), state.resultOrigin);
        return;
      }
    }
    if (state.compareOrigin === "battery") {
      openBatteryView(state.batteryOrigin);
      return;
    }
    if (state.compareOrigin === "wizard") {
      els.wizardView.hidden = false;
      renderWizardStep();
      return;
    }
    switchMode("catalog");
  }

  function renderCompareTable() {
    const items = state.compareIds.map((id) => catalog.instruments[id]).filter(Boolean);
    els.compareMeta.textContent = `Comparando ${items.length} instrumentos: ${items.map((i) => i.sigla).join(" vs. ")}.`;
    populateCompareAddSelect(items);
    els.compareTable.innerHTML = "";
    els.compareTable.classList.toggle("is-highlight-diffs", Boolean(state.compareHighlightDiffs));
    if (els.compareDiffToggleBtn) {
      els.compareDiffToggleBtn.classList.toggle("is-active", Boolean(state.compareHighlightDiffs));
      els.compareDiffToggleBtn.setAttribute("aria-pressed", String(Boolean(state.compareHighlightDiffs)));
      els.compareDiffToggleBtn.textContent = state.compareHighlightDiffs
        ? "✓ Resaltar diferencias"
        : "Resaltar diferencias";
    }

    const thead = document.createElement("thead");
    const headRow = document.createElement("tr");
    const cornerTh = document.createElement("th");
    cornerTh.className = "compare-row-label";
    cornerTh.textContent = "Criterio";
    headRow.appendChild(cornerTh);

    items.forEach((inst) => {
      const th = document.createElement("th");
      const wrap = document.createElement("div");
      wrap.className = "compare-col-head";

      const headTop = document.createElement("div");
      headTop.className = "compare-col-head-top";

      const iconMeta = getDomainIconMeta(inst.dominio);
      const iconBadge = document.createElement("span");
      iconBadge.className = `domain-icon-badge compare-col-icon tone-${iconMeta.tone}`;
      iconBadge.setAttribute("aria-hidden", "true");
      iconBadge.innerHTML = `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.85" stroke-linecap="round" stroke-linejoin="round">${iconMeta.svg}</svg>`;

      const title = document.createElement("span");
      title.className = "compare-col-title";
      title.textContent = `${inst.sigla} (${inst.id})`;

      headTop.append(iconBadge, title);

      const sub = document.createElement("span");
      sub.className = "compare-col-sub";
      sub.textContent = inst.nombre;

      const actions = document.createElement("div");
      actions.className = "compare-col-actions";

      const viewBtn = document.createElement("button");
      viewBtn.type = "button";
      viewBtn.className = "btn btn-outline btn-sm";
      viewBtn.textContent = "Ver ficha";
      viewBtn.addEventListener("click", () => {
        showResult(inst, items, "compare");
      });

      const rmBtn = document.createElement("button");
      rmBtn.type = "button";
      rmBtn.className = "btn btn-ghost btn-sm";
      rmBtn.textContent = "Quitar";
      rmBtn.addEventListener("click", () => toggleCompare(inst.id));

      actions.append(viewBtn, rmBtn);
      wrap.append(headTop, sub, actions);
      th.appendChild(wrap);
      headRow.appendChild(th);
    });
    thead.appendChild(headRow);
    els.compareTable.appendChild(thead);

    const tbody = document.createElement("tbody");
    const rows = [
      { label: "Dominio", render: (p) => document.createTextNode(p.dominio || "—") },
      { label: "Uso recomendado", render: (p) => document.createTextNode(p.uso || "—") },
      { label: "Constructo", render: (p) => document.createTextNode(p.constructo || "—") },
      { label: "Rango de edad", render: (p) => document.createTextNode(p.rangoEdad || "—") },
      { label: "Ítems / Tiempo", render: (p) => document.createTextNode(`${p.numItems} ítems · ${p.tiempo} min`) },
      { label: "Aplicación / Nivel", render: (p) => document.createTextNode(`${p.aplicacion} · Nivel ${p.nivel}`) },
      {
        label: "Permiso / Licencia",
        render: (p) => {
          const frag = document.createDocumentFragment();
          const pm = getPermisoMeta(p);
          const pill = document.createElement("span");
          pill.className = pm.pillClass;
          pill.textContent = pm.label;
          frag.appendChild(pill);
          if (p.licencia) {
            const br = document.createElement("div");
            br.style.marginTop = "4px";
            br.textContent = p.licencia;
            frag.appendChild(br);
          }
          return frag;
        }
      },
      {
        label: "Semáforo Perú",
        render: (p) => {
          const frag = document.createDocumentFragment();
          const sem = getSemaphore(p, "aplicativo");
          const pill = document.createElement("span");
          pill.className = sem.pillClass;
          pill.textContent = sem.shortLabel;
          frag.appendChild(pill);
          if (p.vigencia) {
            const note = document.createElement("div");
            note.style.marginTop = "4px";
            note.textContent = p.vigencia;
            frag.appendChild(note);
          }
          return frag;
        }
      },
      { label: "Adaptación Perú", render: (p) => document.createTextNode(p.adaptacionPeru || "No especificado") },
      { label: "Confiabilidad (α/ω)", render: (p) => document.createTextNode(p.confiabilidad || "No especificado") },
      { label: "Validez", render: (p) => document.createTextNode(p.validez || "No especificado") },
      { label: "Baremos locales", render: (p) => document.createTextNode(p.baremos || "No especificado") },
      {
        label: "Revisiones / Meta",
        render: (p) =>
          document.createTextNode(
            p.revisionesMeta && p.revisionesMeta.resumen
              ? p.revisionesMeta.resumen
              : "Sin síntesis registrada en Perú"
          )
      }
    ];

    rows.forEach((row) => {
      const tr = document.createElement("tr");
      const th = document.createElement("th");
      th.className = "compare-row-label";
      th.textContent = row.label;
      tr.appendChild(th);

      const cellValues = [];
      items.forEach((inst) => {
        const td = document.createElement("td");
        td.appendChild(row.render(inst));
        cellValues.push(normalizeText(td.textContent || "").trim());
        tr.appendChild(td);
      });

      if (items.length >= 2 && new Set(cellValues).size > 1) {
        tr.classList.add("is-diff-row");
      }

      tbody.appendChild(tr);
    });

    els.compareTable.appendChild(tbody);
  }

  function buildCompareText(items) {
    const header = `COMPARACIÓN DE INSTRUMENTOS (${items.map((i) => i.sigla).join(" vs. ")})`;
    const sections = [
      ["Dominio", (p) => p.dominio],
      ["Uso recomendado", (p) => p.uso],
      ["Constructo", (p) => p.constructo],
      ["Rango de edad", (p) => p.rangoEdad],
      ["Ítems / Tiempo", (p) => `${p.numItems} ítems · ${p.tiempo} min`],
      ["Aplicación / Nivel", (p) => `${p.aplicacion} · Nivel ${p.nivel}`],
      ["Permiso / Licencia", (p) => `${getPermisoMeta(p).label} — ${p.licencia}`],
      ["Vigencia baremos", (p) => p.vigencia],
      ["Adaptación Perú", (p) => p.adaptacionPeru],
      ["Confiabilidad", (p) => p.confiabilidad],
      ["Validez", (p) => p.validez],
      ["Baremos locales", (p) => p.baremos],
      ["Revisiones / Meta", (p) => (p.revisionesMeta ? p.revisionesMeta.resumen : "Sin síntesis registrada")]
    ];
    const lines = [header, `Enlace directo: ${buildShareUrl({ compare: items.map((i) => i.id).join(",") })}`, ""];
    sections.forEach(([label, getter]) => {
      lines.push(`▸ ${label}`);
      items.forEach((p) => lines.push(`  - ${p.sigla}: ${getter(p) || "No especificado"}`));
    });
    return lines.join("\n");
  }

  // --- MI BATERÍA / MÚLTIPLES BATERÍAS, PLANTILLAS Y GENERADOR APA 7 / WORD ---
  const BATTERY_STORAGE_KEY = "selector_battery_ids_v1";
  const BATTERIES_V2_STORAGE_KEY = "selector_batteries_v2";
  const DEFAULT_BATTERY_NAME = "Mi batería principal";

  const BATTERY_TEMPLATES = [
    {
      id: "tpl_aps_peru",
      category: "Clínica · APS",
      name: "Tamizaje salud mental (APS Perú)",
      description:
        "Protocolo breve y de acceso libre para tamizaje de depresión, ansiedad, estrés percibido, bienestar y consumo de alcohol en atención primaria.",
      ids: ["P037", "P038", "P042", "P043", "P088"]
    },
    {
      id: "tpl_quechua",
      category: "Intercultural · Quechua",
      name: "Protocolo intercultural en quechua",
      description:
        "Instrumentos vigentes con evidencia psicométrica en población quechuahablante del Perú (depresión, ansiedad, ideación suicida y violencia de pareja).",
      ids: ["P037", "P038", "P166", "P250", "P126"]
    },
    {
      id: "tpl_docente_org",
      category: "Organizacional · Tesis",
      name: "Burnout, carga laboral y bienestar docente",
      description:
        "Batería vigente en Perú para tesis organizacionales y educativas sobre desgaste profesional, carga de trabajo, engagement, satisfacción vital e innovación.",
      ids: ["P241", "P242", "P077", "P072", "P243"]
    },
    {
      id: "tpl_neuro_mayor",
      category: "Neuropsicología",
      name: "Evaluación cognitiva adulto mayor (Perú)",
      description:
        "Combinación de tamizaje cognitivo, memoria episódica, funcionalidad cotidiana, batería neuropsicológica UDS3-NB y tamizaje depresivo geriátrico.",
      ids: ["P025", "P224", "P227", "P223", "P120"]
    },
    {
      id: "tpl_pareja_violencia",
      category: "Pareja · Forense",
      name: "Violencia de pareja y ciberabuso juvenil",
      description:
        "Protocolo para investigación con jóvenes y universitarios peruanos sobre violencia en el noviazgo, ciberabuso y aceptación de mitos de agresión sexual.",
      ids: ["P126", "P219", "P234", "P235", "P128"]
    },
    {
      id: "tpl_ia_digital",
      category: "Tecnología · IA",
      name: "Uso de IA, tecnoestrés y conductas digitales",
      description:
        "Batería contemporánea validada en Perú para estudiar dependencia/actitud hacia la IA, regulación emocional con IA, tecnoestrés, videojuegos y smartphone.",
      ids: ["P055", "P057", "P215", "P216", "P236", "P237"]
    }
  ];

  function sanitizeInstrumentIds(ids) {
    if (!Array.isArray(ids)) return [];
    const seen = new Set();
    const out = [];
    ids.forEach((id) => {
      if (catalog.instruments[id] && !seen.has(id)) {
        seen.add(id);
        out.push(id);
      }
    });
    return out;
  }

  function loadStoredBatteries() {
    let list = [];
    let activeId = "default";

    try {
      const rawV2 = window.localStorage.getItem(BATTERIES_V2_STORAGE_KEY);
      if (rawV2) {
        const parsed = JSON.parse(rawV2);
        if (parsed && Array.isArray(parsed.list) && parsed.list.length > 0) {
          list = parsed.list
            .filter((b) => b && typeof b.id === "string" && typeof b.name === "string")
            .map((b) => ({
              id: b.id,
              name: b.name.trim() || DEFAULT_BATTERY_NAME,
              ids: sanitizeInstrumentIds(b.ids)
            }));
          if (typeof parsed.activeId === "string" && list.some((b) => b.id === parsed.activeId)) {
            activeId = parsed.activeId;
          } else if (list.length > 0) {
            activeId = list[0].id;
          }
        }
      }
    } catch {
      list = [];
    }

    if (list.length === 0) {
      let legacyIds = [];
      try {
        const rawV1 = window.localStorage.getItem(BATTERY_STORAGE_KEY);
        if (rawV1) legacyIds = sanitizeInstrumentIds(JSON.parse(rawV1));
      } catch {
        legacyIds = [];
      }
      list = [{ id: "default", name: DEFAULT_BATTERY_NAME, ids: legacyIds }];
      activeId = "default";
    }

    state.batteries = list;
    state.activeBatteryId = activeId;
    const active = getActiveBattery();
    state.batteryIds = active.ids;
    return state.batteryIds;
  }

  function getActiveBattery() {
    if (!Array.isArray(state.batteries) || state.batteries.length === 0) {
      state.batteries = [{ id: "default", name: DEFAULT_BATTERY_NAME, ids: [] }];
      state.activeBatteryId = "default";
    }
    let active = state.batteries.find((b) => b.id === state.activeBatteryId);
    if (!active) {
      active = state.batteries[0];
      state.activeBatteryId = active.id;
    }
    return active;
  }

  function saveStoredBatteryIds() {
    const active = getActiveBattery();
    active.ids = sanitizeInstrumentIds(state.batteryIds);
    state.batteryIds = active.ids;
    try {
      window.localStorage.setItem(
        BATTERIES_V2_STORAGE_KEY,
        JSON.stringify({
          activeId: state.activeBatteryId,
          list: state.batteries
        })
      );
      window.localStorage.setItem(BATTERY_STORAGE_KEY, JSON.stringify(active.ids));
    } catch {
      // Ignore storage errors
    }
  }

  function selectBattery(batteryId) {
    const found = state.batteries.find((b) => b.id === batteryId);
    if (!found) return;
    state.activeBatteryId = found.id;
    state.batteryIds = sanitizeInstrumentIds(found.ids);
    found.ids = state.batteryIds;
    renderBatteryHeaderCount();
    syncBatteryUrl();
    renderBatteryView();
    if (!els.catalogView.hidden) renderCatalogGrid();
  }

  function createBattery(name, ids = []) {
    const cleanName = String(name || "").trim();
    if (!cleanName) return null;
    const newId = `bat_${Date.now().toString(36)}_${Math.random().toString(36).slice(2, 6)}`;
    const entry = {
      id: newId,
      name: cleanName.slice(0, 80),
      ids: sanitizeInstrumentIds(ids)
    };
    state.batteries.push(entry);
    state.activeBatteryId = entry.id;
    state.batteryIds = entry.ids;
    renderBatteryHeaderCount();
    syncBatteryUrl();
    renderBatteryView();
    if (!els.catalogView.hidden) renderCatalogGrid();
    return entry;
  }

  const BATTERY_MODAL_ICONS = {
    edit: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><path d="M12 20h9"/><path d="M16.5 3.5a2.12 2.12 0 0 1 3 3L7 19l-4 1 1-4Z"/></svg>',
    plus: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><rect x="8" y="2" width="8" height="4" rx="1"/><path d="M16 4h2a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2V6a2 2 0 0 1 2-2h2"/><path d="M12 11v6"/><path d="M9 14h6"/></svg>',
    trash: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><path d="M3 6h18"/><path d="M8 6V4h8v2"/><path d="M19 6l-1 14H6L5 6"/><path d="M10 11v6"/><path d="M14 11v6"/></svg>'
  };

  let batteryModalOnConfirm = null;

  function updateBatteryModalCount() {
    if (!els.batteryModalInput || !els.batteryModalCount) return;
    els.batteryModalCount.textContent = `${els.batteryModalInput.value.length} / 80`;
  }

  function closeBatteryModal() {
    if (!els.batteryModal) return;
    els.batteryModal.hidden = true;
    batteryModalOnConfirm = null;
  }

  function openBatteryModal({
    mode = "input",
    icon = "edit",
    title = "",
    subtitle = "",
    messageHtml = "",
    initialValue = "",
    placeholder = "",
    hint = "",
    confirmLabel = "Guardar",
    danger = false,
    onConfirm
  }) {
    if (!els.batteryModal) return;
    els.batteryModalTitle.textContent = title;
    els.batteryModalSubtitle.textContent = subtitle;
    els.batteryModalIcon.innerHTML = BATTERY_MODAL_ICONS[icon] || BATTERY_MODAL_ICONS.edit;
    els.batteryModalIcon.classList.toggle("is-danger", Boolean(danger));

    const isConfirm = mode === "confirm";
    els.batteryModalInputGroup.hidden = isConfirm;
    els.batteryModalMessage.hidden = !isConfirm;
    if (isConfirm) {
      els.batteryModalMessage.innerHTML = messageHtml;
    } else {
      els.batteryModalInput.value = initialValue;
      els.batteryModalInput.placeholder = placeholder;
      els.batteryModalHint.textContent = hint;
      updateBatteryModalCount();
    }

    els.batteryModalConfirmBtn.textContent = confirmLabel;
    els.batteryModalConfirmBtn.className = danger
      ? "btn btn-danger-solid btn-sm"
      : "btn btn-primary btn-sm";

    batteryModalOnConfirm = typeof onConfirm === "function" ? onConfirm : null;
    els.batteryModal.hidden = false;

    window.requestAnimationFrame(() => {
      if (isConfirm) {
        els.batteryModalCancelBtn.focus();
      } else {
        els.batteryModalInput.focus();
        els.batteryModalInput.select();
      }
    });
  }

  function renameActiveBattery() {
    const active = getActiveBattery();
    openBatteryModal({
      mode: "input",
      icon: "edit",
      title: "Renombrar batería",
      subtitle: "Personaliza cómo se mostrará en tu lista y enlaces",
      initialValue: active.name,
      placeholder: DEFAULT_BATTERY_NAME,
      hint: `Déjalo vacío para volver a «${DEFAULT_BATTERY_NAME}».`,
      confirmLabel: "Guardar nombre",
      onConfirm: (rawValue) => {
        const clean = String(rawValue || "").trim();
        active.name = clean ? clean.slice(0, 80) : DEFAULT_BATTERY_NAME;
        saveStoredBatteryIds();
        renderBatteryHeaderCount();
        syncBatteryUrl();
        renderBatteryView();
      }
    });
  }

  function deleteActiveBattery() {
    const active = getActiveBattery();
    const isLast = state.batteries.length <= 1;
    if (isLast && active.name === DEFAULT_BATTERY_NAME && active.ids.length === 0) {
      return;
    }
    const countLabel = `${active.ids.length} ${active.ids.length === 1 ? "instrumento" : "instrumentos"}`;
    const safeName = escapeHtml(active.name);
    const safeDefault = escapeHtml(DEFAULT_BATTERY_NAME);
    openBatteryModal({
      mode: "confirm",
      icon: "trash",
      title: "Eliminar batería",
      subtitle: isLast ? "Se restablecerá la batería principal vacía" : "Esta acción no borra tus otras baterías",
      messageHtml: isLast
        ? `¿Eliminar la batería <strong>«${safeName}»</strong> (${countLabel}) y volver a <strong>«${safeDefault}»</strong> vacía?`
        : `¿Eliminar la batería <strong>«${safeName}»</strong> (${countLabel})? Esta acción no se puede deshacer.`,
      confirmLabel: "Eliminar batería",
      danger: true,
      onConfirm: () => {
        if (isLast) {
          state.batteries = [{ id: "default", name: DEFAULT_BATTERY_NAME, ids: [] }];
          state.activeBatteryId = "default";
          state.batteryIds = [];
        } else {
          state.batteries = state.batteries.filter((b) => b.id !== active.id);
          state.activeBatteryId = state.batteries[0].id;
          state.batteryIds = state.batteries[0].ids;
        }
        renderBatteryHeaderCount();
        syncBatteryUrl();
        renderBatteryView();
        if (!els.catalogView.hidden) renderCatalogGrid();
      }
    });
  }

  function loadBatteryTemplate(tpl) {
    const validIds = sanitizeInstrumentIds(tpl.ids);
    const existing = state.batteries.find(
      (b) => normalizeText(b.name) === normalizeText(tpl.name)
    );
    if (existing) {
      existing.ids = validIds;
      selectBattery(existing.id);
    } else {
      createBattery(tpl.name, validIds);
    }
    window.scrollTo({ top: 0, behavior: "smooth" });
  }

  function syncBatteryResultButton(instId) {
    if (!instId) return;
    const saved = state.batteryIds.includes(instId);
    els.batteryResultBtn.textContent = saved ? "★ En mi batería" : "☆ Mi batería";
    els.batteryResultBtn.classList.toggle("btn-compare-active", saved);
  }

  function renderBatteryHeaderCount() {
    state.batteryIds = sanitizeInstrumentIds(state.batteryIds);
    saveStoredBatteryIds();
    const active = getActiveBattery();
    const shortLabel =
      state.batteries.length > 1 && active.name !== DEFAULT_BATTERY_NAME
        ? `★ ${active.name.length > 18 ? active.name.slice(0, 17) + "…" : active.name} (${state.batteryIds.length})`
        : `★ Mi batería (${state.batteryIds.length})`;
    els.batteryHeaderBtn.textContent = shortLabel;
    els.batteryHeaderBtn.title = `Batería activa: ${active.name} (${state.batteryIds.length} pruebas)`;
    if (els.mobileBatteryBadge) {
      els.mobileBatteryBadge.textContent = String(state.batteryIds.length);
      els.mobileBatteryBadge.hidden = state.batteryIds.length === 0;
    }
    if (els.batteryResultBtn.dataset.instrumentId) {
      syncBatteryResultButton(els.batteryResultBtn.dataset.instrumentId);
    }
  }

  function syncBatteryUrl(push = false) {
    if (els.batteryView.hidden) return;
    const active = getActiveBattery();
    const params = { tab: "battery" };
    if (state.batteryIds.length > 0) {
      params.battery = state.batteryIds.join(",");
      if (active.name && active.name !== DEFAULT_BATTERY_NAME) {
        params.bname = active.name;
      }
    }
    setUrlParam(params, { push });
  }

  function toggleBattery(id) {
    const idx = state.batteryIds.indexOf(id);
    if (idx >= 0) {
      state.batteryIds.splice(idx, 1);
    } else {
      state.batteryIds.push(id);
    }
    renderBatteryHeaderCount();
    if (!els.catalogView.hidden) renderCatalogGrid();
    if (!els.batteryView.hidden) {
      syncBatteryUrl(false);
      renderBatteryView();
    }
  }

  function parseMinutes(val) {
    const nums = String(val || "").match(/\d+/g);
    if (!nums || nums.length === 0) return 0;
    if (nums.length === 1) return Number(nums[0]);
    return Math.round((Number(nums[0]) + Number(nums[1])) / 2);
  }

  function openBatteryView(origin, openThesis = false) {
    state.selectedResultId = null;
    if (origin) {
      state.batteryOrigin = origin;
    } else if (els.batteryView.hidden) {
      if (!els.resultView.hidden) {
        state.batteryOrigin = state.resultOrigin === "battery" ? state.batteryOrigin || "catalog" : "result";
      } else if (!els.compareView.hidden) {
        state.batteryOrigin = "compare";
      } else if (!els.catalogView.hidden) {
        state.batteryOrigin = "catalog";
      } else {
        state.batteryOrigin = "wizard";
      }
    }

    if (openThesis) {
      state.thesisPanelOpen = true;
    }

    els.wizardView.hidden = true;
    els.catalogView.hidden = true;
    els.statsView.hidden = true;
    if (els.toolsView) els.toolsView.hidden = true;
    els.resultView.hidden = true;
    els.compareView.hidden = true;
    if (els.alternativesBlock) els.alternativesBlock.hidden = true;
    els.batteryView.hidden = false;
    syncMobileBottomNav("battery");
    renderCompareTray();
    syncBatteryUrl(true);
    renderBatteryView();
    window.scrollTo({ top: 0, behavior: "smooth" });
  }

  function closeBatteryView() {
    els.batteryView.hidden = true;
    if (
      state.batteryOrigin === "result" &&
      state.resultOrigin !== "battery" &&
      els.copyLinkBtn.dataset.instrumentId
    ) {
      const inst = catalog.instruments[els.copyLinkBtn.dataset.instrumentId];
      if (inst) {
        showResult(inst, allInstruments(), state.resultOrigin);
        return;
      }
    }
    if (state.batteryOrigin === "compare" && state.compareIds.length >= 2) {
      openCompareView(state.compareOrigin);
      return;
    }
    if (state.batteryOrigin === "wizard") {
      els.wizardView.hidden = false;
      renderWizardStep();
      return;
    }
    switchMode("catalog");
  }

  function summarizeBatteryItems(items) {
    let totalItems = 0;
    let nonNumericItems = 0;
    items.forEach((p) => {
      const parsed = parseItems(p.numItems);
      if (parsed === null) {
        nonNumericItems++;
      } else {
        totalItems += parsed;
      }
    });
    const label =
      totalItems > 0
        ? nonNumericItems > 0
          ? `~${totalItems} (+${nonNumericItems} var./subp.)`
          : `~${totalItems}`
        : "N/D";
    return { totalItems, nonNumericItems, label };
  }

  function escapeHtml(str) {
    return String(str || "")
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;")
      .replace(/'/g, "&#39;");
  }

  function buildBatteryReferenceLines(items) {
    const refs = [];
    const seen = new Set();

    function pushUnique(line) {
      const clean = String(line || "").trim();
      if (!clean) return;
      const key = normalizeText(clean);
      if (!seen.has(key)) {
        seen.add(key);
        refs.push(clean);
      }
    }

    items.forEach((inst) => {
      const origLine = `${inst.autores} (${inst.anioOriginal}). ${inst.nombre} (${inst.sigla}).`;
      pushUnique(origLine);
      if (inst.adaptacionPeru) {
        const linkPart = hasPublicLink(inst) ? ` ${inst.enlace}` : "";
        pushUnique(`${inst.adaptacionPeru}.${linkPart}`.replace(/\.\./g, "."));
      }
      if (
        inst.revisionesMeta &&
        inst.revisionesMeta.estado === "con_evidencia" &&
        Array.isArray(inst.revisionesMeta.referencias)
      ) {
        inst.revisionesMeta.referencias.forEach((r) => {
          const linkPart = r.enlace && isSafeHttpUrl(r.enlace) ? ` ${r.enlace}` : "";
          pushUnique(`${r.cita}${linkPart}`);
        });
      }
    });

    return refs.sort((a, b) => a.localeCompare(b, "es"));
  }

  function buildBatteryThesisModel(items) {
    const active = getActiveBattery();
    const studyTitle = els.thesisTitleInput ? els.thesisTitleInput.value.trim() : "";
    const population = els.thesisPopulationInput ? els.thesisPopulationInput.value.trim() : "";
    const includeTable = els.thesisIncludeTable ? els.thesisIncludeTable.checked : true;
    const includeRefs = els.thesisIncludeRefs ? els.thesisIncludeRefs.checked : true;

    const totalMin = items.reduce((sum, p) => sum + parseMinutes(p.tiempo), 0);
    const itemsSummary = summarizeBatteryItems(items);
    const reqPerm = items.filter((p) => p.tipoPermiso !== "libre_directo");

    const titlePhrase = studyTitle
      ? ` en el marco del estudio «${studyTitle}»`
      : "";
    const popPhrase = population
      ? ` en ${population}`
      : " en población peruana";
    const cargaPhrase =
      itemsSummary.label !== "N/D" || totalMin > 0
        ? ` En conjunto, la batería comprende ${itemsSummary.label !== "N/D" ? `${itemsSummary.label} ítems` : "un conjunto modular de reactivos"} con un tiempo estimado total de aplicación de ${totalMin > 0 ? `aproximadamente ${totalMin} minutos` : "duración variable según subpruebas"}.`
        : "";
    const ethicsPhrase =
      reqPerm.length > 0
        ? ` Respecto a los aspectos éticos y derechos de autor, se verificó que ${reqPerm.length} de los ${items.length} instrumentos (${reqPerm.map((p) => p.sigla).join(", ")}) requieren solicitud al autor o licencia editorial vigente antes de su administración.`
        : " Todos los instrumentos seleccionados cuentan con acceso libre para fines académicos y de investigación, garantizando la citación adecuada de los autores originales y las validaciones locales.";

    const intro = `Para la recolección de datos${titlePhrase}${popPhrase}, se conformó la batería «${active.name}», integrada por ${items.length} ${items.length === 1 ? "instrumento psicológico" : "instrumentos psicológicos"} con antecedentes psicométricos documentados en el Perú.${cargaPhrase}${ethicsPhrase}`;

    const sections = items.map((inst) => ({
      heading: `${inst.nombre} (${inst.sigla})`,
      paragraph: buildThesisParagraph(inst)
    }));

    const tableRows = items.map((inst) => ({
      instrumento: `${inst.sigla} — ${inst.nombre}`,
      constructo: inst.constructo,
      carga: `${inst.numItems} ítems · ${inst.tiempo} min`,
      evidencia: `${inst.confiabilidad} [${inst.vigencia}]`,
      permiso: getPermisoMeta(inst).label
    }));

    const references = buildBatteryReferenceLines(items);

    return {
      batteryName: active.name,
      studyTitle,
      intro,
      sections,
      includeTable,
      tableRows,
      includeRefs,
      references
    };
  }

  function buildBatteryThesisPlainText(items) {
    const model = buildBatteryThesisModel(items);
    const lines = ["Instrumentos", "", model.intro, ""];

    model.sections.forEach((sec) => {
      lines.push(sec.heading, sec.paragraph, "");
    });

    if (model.includeTable) {
      lines.push("Tabla 1", "Resumen técnico y psicométrico de los instrumentos seleccionados", "");
      model.tableRows.forEach((r, idx) => {
        lines.push(
          `${idx + 1}. ${r.instrumento} | Constructo: ${r.constructo} | ${r.carga} | Evidencia Perú: ${r.evidencia} | Permiso: ${r.permiso}`
        );
      });
      lines.push("");
    }

    if (model.includeRefs) {
      lines.push("Referencias", "");
      model.references.forEach((ref) => lines.push(ref));
      lines.push("");
    }

    return lines.join("\n").trim() + "\n";
  }

  function buildBatteryThesisWordHtml(items) {
    const model = buildBatteryThesisModel(items);
    const titleHeader = model.studyTitle
      ? `<p style="font-size:11pt;color:#475569;margin-bottom:14pt;"><strong>Proyecto / Tesis:</strong> ${escapeHtml(model.studyTitle)}</p>`
      : "";

    const sectionsHtml = model.sections
      .map(
        (sec) =>
          `<h2 style="font-size:12pt;font-weight:bold;margin:14pt 0 4pt 0;">${escapeHtml(sec.heading)}</h2>` +
          `<p style="margin:0 0 10pt 0;text-align:justify;text-indent:1.27cm;">${escapeHtml(sec.paragraph)}</p>`
      )
      .join("");

    const tableHtml = model.includeTable
      ? `<p style="margin:18pt 0 2pt 0;font-weight:bold;">Tabla 1</p>` +
        `<p style="margin:0 0 8pt 0;font-style:italic;">Resumen técnico y psicométrico de los instrumentos seleccionados</p>` +
        `<table style="width:100%;border-collapse:collapse;font-size:10pt;border-top:1.5pt solid #000;border-bottom:1.5pt solid #000;margin-bottom:14pt;">` +
        `<thead><tr>` +
        `<th style="text-align:left;padding:5pt;border-bottom:1pt solid #000;">Instrumento</th>` +
        `<th style="text-align:left;padding:5pt;border-bottom:1pt solid #000;">Constructo</th>` +
        `<th style="text-align:left;padding:5pt;border-bottom:1pt solid #000;">Ítems / Tiempo</th>` +
        `<th style="text-align:left;padding:5pt;border-bottom:1pt solid #000;">Evidencia psicométrica en Perú</th>` +
        `<th style="text-align:left;padding:5pt;border-bottom:1pt solid #000;">Permiso</th>` +
        `</tr></thead><tbody>` +
        model.tableRows
          .map(
            (r) =>
              `<tr>` +
              `<td style="padding:5pt;vertical-align:top;">${escapeHtml(r.instrumento)}</td>` +
              `<td style="padding:5pt;vertical-align:top;">${escapeHtml(r.constructo)}</td>` +
              `<td style="padding:5pt;vertical-align:top;">${escapeHtml(r.carga)}</td>` +
              `<td style="padding:5pt;vertical-align:top;">${escapeHtml(r.evidencia)}</td>` +
              `<td style="padding:5pt;vertical-align:top;">${escapeHtml(r.permiso)}</td>` +
              `</tr>`
          )
          .join("") +
        `</tbody></table>` +
        `<p style="font-size:9.5pt;font-style:italic;margin:0 0 14pt 0;">Nota. Elaborado con datos del Repositorio de Pruebas Psicológicas — Perú (v2.0). Verificar siempre la fuente primaria y el manual original antes de la entrega final.</p>`
      : "";

    const refsHtml = model.includeRefs
      ? `<h1 style="font-size:12pt;font-weight:bold;text-align:center;margin:20pt 0 10pt 0;">Referencias</h1>` +
        model.references
          .map(
            (ref) =>
              `<p style="margin:0 0 8pt 1.27cm;text-indent:-1.27cm;text-align:left;">${escapeHtml(ref)}</p>`
          )
          .join("")
      : "";

    return `<!DOCTYPE html>
<html xmlns:o="urn:schemas-microsoft-com:office:office"
      xmlns:w="urn:schemas-microsoft-com:office:word"
      xmlns="http://www.w3.org/TR/REC-html40" lang="es">
<head>
  <meta charset="utf-8" />
  <title>Instrumentos (APA 7) — ${escapeHtml(model.batteryName)}</title>
  <style>
    @page { size: A4; margin: 2.54cm; }
    body { font-family: "Times New Roman", Georgia, serif; font-size: 12pt; line-height: 1.5; color: #111111; }
  </style>
</head>
<body>
  ${titleHeader}
  <h1 style="font-size:12pt;font-weight:bold;margin:0 0 10pt 0;">Instrumentos</h1>
  <p style="margin:0 0 10pt 0;text-align:justify;text-indent:1.27cm;">${escapeHtml(model.intro)}</p>
  ${sectionsHtml}
  ${tableHtml}
  ${refsHtml}
</body>
</html>`;
  }

  function renderThesisBuilder(items) {
    if (!els.batteryThesisPanel || !els.thesisPreviewBox) return;
    const canShow = state.thesisPanelOpen && items.length > 0;
    els.batteryThesisPanel.hidden = !canShow;
    if (els.toggleThesisBuilderBtn) {
      els.toggleThesisBuilderBtn.textContent = canShow
        ? "Ocultar generador APA 7"
        : "Sección Instrumentos (APA 7 / Word)";
    }
    if (!canShow) return;

    const model = buildBatteryThesisModel(items);
    els.thesisPreviewBox.innerHTML = "";

    const h4 = document.createElement("h4");
    h4.textContent = "Instrumentos";
    const pIntro = document.createElement("p");
    pIntro.textContent = model.intro;
    els.thesisPreviewBox.append(h4, pIntro);

    model.sections.forEach((sec) => {
      const h5 = document.createElement("h5");
      h5.textContent = sec.heading;
      const p = document.createElement("p");
      p.textContent = sec.paragraph;
      els.thesisPreviewBox.append(h5, p);
    });

    if (model.includeTable) {
      const tTitle = document.createElement("h5");
      tTitle.textContent = "Tabla 1. Resumen técnico y psicométrico de los instrumentos seleccionados";
      const wrap = document.createElement("div");
      wrap.className = "thesis-apa-table-wrap";
      const tbl = document.createElement("table");
      tbl.className = "thesis-apa-table";

      const thead = document.createElement("thead");
      const hrow = document.createElement("tr");
      ["Instrumento", "Constructo", "Ítems / Tiempo", "Evidencia Perú", "Permiso"].forEach((lbl) => {
        const th = document.createElement("th");
        th.textContent = lbl;
        hrow.appendChild(th);
      });
      thead.appendChild(hrow);

      const tbody = document.createElement("tbody");
      model.tableRows.forEach((r) => {
        const tr = document.createElement("tr");
        [r.instrumento, r.constructo, r.carga, r.evidencia, r.permiso].forEach((val) => {
          const td = document.createElement("td");
          td.textContent = val;
          tr.appendChild(td);
        });
        tbody.appendChild(tr);
      });

      tbl.append(thead, tbody);
      wrap.appendChild(tbl);
      els.thesisPreviewBox.append(tTitle, wrap);
    }

    if (model.includeRefs) {
      const rTitle = document.createElement("h5");
      rTitle.textContent = "Referencias (APA 7)";
      els.thesisPreviewBox.appendChild(rTitle);

      model.references.forEach((ref) => {
        const p = document.createElement("p");
        p.className = "thesis-ref-item";
        p.textContent = ref;
        els.thesisPreviewBox.appendChild(p);
      });
    }
  }

  function renderBatterySelector() {
    if (!els.batterySelect) return;
    const active = getActiveBattery();
    els.batterySelect.innerHTML = "";
    state.batteries.forEach((bat) => {
      const opt = document.createElement("option");
      opt.value = bat.id;
      opt.textContent = `${bat.name} (${bat.ids.length})`;
      if (bat.id === active.id) opt.selected = true;
      els.batterySelect.appendChild(opt);
    });
    if (els.batteryHeading) {
      els.batteryHeading.textContent = active.name;
    }
    if (els.deleteBatteryBtn) {
      const canResetSingle =
        active.name !== DEFAULT_BATTERY_NAME || active.ids.length > 0;
      els.deleteBatteryBtn.hidden = state.batteries.length <= 1 && !canResetSingle;
      els.deleteBatteryBtn.title =
        state.batteries.length > 1
          ? "Eliminar esta batería"
          : "Eliminar esta batería y volver a la batería principal vacía";
    }
  }

  function renderBatteryTemplates() {
    if (!els.batteryTemplatesGrid) return;
    els.batteryTemplatesGrid.innerHTML = "";

    BATTERY_TEMPLATES.forEach((tpl) => {
      const items = tpl.ids.map((id) => catalog.instruments[id]).filter(Boolean);
      if (items.length === 0) return;
      const totalMin = items.reduce((sum, p) => sum + parseMinutes(p.tiempo), 0);

      const card = document.createElement("article");
      card.className = "template-card";

      const topBlock = document.createElement("div");

      const topRow = document.createElement("div");
      topRow.className = "template-card-top";
      const cat = document.createElement("span");
      cat.className = "mini-tag mini-tag-accent";
      cat.textContent = tpl.category;
      const cnt = document.createElement("span");
      cnt.className = "template-meta";
      cnt.textContent = `${items.length} pruebas · ~${totalMin} min`;
      topRow.append(cat, cnt);

      const h4 = document.createElement("h4");
      h4.textContent = tpl.name;

      const desc = document.createElement("p");
      desc.className = "template-card-desc";
      desc.textContent = tpl.description;

      const siglas = document.createElement("div");
      siglas.className = "template-siglas";
      items.forEach((inst) => {
        const tag = document.createElement("span");
        tag.className = "mini-tag";
        tag.textContent = inst.sigla;
        siglas.appendChild(tag);
      });

      topBlock.append(topRow, h4, desc, siglas);

      const footer = document.createElement("div");
      footer.className = "template-card-footer";
      const allVigente = items.filter((i) => i.vigenciaBucket === "vigente").length;
      const meta = document.createElement("span");
      meta.className = "template-meta";
      meta.textContent = `${allVigente}/${items.length} vigentes Perú`;

      const loadBtn = document.createElement("button");
      loadBtn.type = "button";
      loadBtn.className = "btn btn-outline btn-sm";
      loadBtn.textContent = "+ Cargar plantilla";
      loadBtn.addEventListener("click", () => loadBatteryTemplate(tpl));

      footer.append(meta, loadBtn);
      card.append(topBlock, footer);
      els.batteryTemplatesGrid.appendChild(card);
    });
  }

  const DOMAIN_ICON_META = {
    "Emocional/Clínico": {
      tone: "indigo",
      svg: '<path d="M22 12h-4l-3 7-4-14-3 7H2"/>'
    },
    "Personalidad": {
      tone: "violet",
      svg: '<circle cx="12" cy="8" r="4"/><path d="M5 20c0-3.8 3.1-7 7-7s7 3.2 7 7"/>'
    },
    "Bienestar psicológico": {
      tone: "emerald",
      svg: '<circle cx="12" cy="12" r="4"/><path d="M12 2v2M12 20v2M4.93 4.93l1.41 1.41M17.66 17.66l1.41 1.41M2 12h2M20 12h2M4.93 19.07l1.41-1.41M17.66 6.34l1.41-1.41"/>'
    },
    "Neuropsicológica": {
      tone: "teal",
      svg: '<path d="M9.5 4A2.5 2.5 0 0 0 7 6.5V7a3 3 0 0 0-2 5.2A3 3 0 0 0 7 17v.5A2.5 2.5 0 0 0 9.5 20H12V4H9.5Z"/><path d="M14.5 4A2.5 2.5 0 0 1 17 6.5V7a3 3 0 0 1 2 5.2A3 3 0 0 1 17 17v.5a2.5 2.5 0 0 1-2.5 2.5H12V4h2.5Z"/>'
    },
    "Cognitiva": {
      tone: "sky",
      svg: '<path d="M9 18h6M10 22h4M12 2a7 7 0 0 0-4 12.7c.7.5 1 1.2 1 2v.3h6v-.3c0-.8.3-1.5 1-2A7 7 0 0 0 12 2Z"/>'
    },
    "Inteligencia": {
      tone: "amber",
      svg: '<polygon points="12 2 15 9 22 9.5 16.8 14.2 18.4 21 12 17.3 5.6 21 7.2 14.2 2 9.5 9 9 12 2"/>'
    },
    "Organizacional / Académico": {
      tone: "blue",
      svg: '<rect x="3" y="7" width="18" height="13" rx="2"/><path d="M8 7V5a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2M3 13h18"/>'
    },
    "Adicciones / Conductas de riesgo": {
      tone: "rose",
      svg: '<path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10Z"/><path d="M12 8v4M12 16h.01"/>'
    },
    "Familia": {
      tone: "orange",
      svg: '<path d="M3 10.5 12 3l9 7.5"/><path d="M5 9.5V20h14V9.5M9.5 20v-6h5v6"/>'
    },
    "Pareja / Amor e infidelidad": {
      tone: "pink",
      svg: '<path d="M20.84 4.61a5.5 5.5 0 0 0-7.78 0L12 5.67l-1.06-1.06a5.5 5.5 0 0 0-7.78 7.78L12 21.23l8.84-8.84a5.5 5.5 0 0 0 0-7.78Z"/>'
    },
    "Forense / Riesgo de violencia": {
      tone: "slate",
      svg: '<path d="M12 3v18M5 7h14M7 7l-3 7h6l-3-7ZM17 7l-3 7h6l-3-7ZM8 21h8"/>'
    },
    "Diversidad sexual y LGBTIQ+": {
      tone: "fuchsia",
      svg: '<path d="M4 17a8 8 0 0 1 16 0"/><path d="M7.5 17a4.5 4.5 0 0 1 9 0"/><circle cx="12" cy="17" r="1"/>'
    },
    "Tecnología / IA": {
      tone: "cyan",
      svg: '<rect x="7" y="7" width="10" height="10" rx="2"/><path d="M9 2v3M15 2v3M9 19v3M15 19v3M2 9h3M2 15h3M19 9h3M19 15h3"/>'
    }
  };

  function getDomainIconMeta(domain) {
    return (
      DOMAIN_ICON_META[domain] || {
        tone: "indigo",
        svg: '<path d="M4 19.5A2.5 2.5 0 0 1 6.5 17H20"/><path d="M6.5 2H20v20H6.5A2.5 2.5 0 0 1 4 19.5v-15A2.5 2.5 0 0 1 6.5 2Z"/>'
      }
    );
  }

  function renderBatteryView() {
    renderBatterySelector();
    renderBatteryTemplates();

    const items = state.batteryIds.map((id) => catalog.instruments[id]).filter(Boolean);
    els.batteryStats.innerHTML = "";
    els.batteryList.innerHTML = "";

    if (items.length === 0) {
      els.batteryMeta.textContent =
        "Esta batería aún está vacía. Agrega pruebas desde el catálogo o carga una de las 6 plantillas listas para Perú.";
      renderThesisBuilder(items);
      const empty = document.createElement("div");
      empty.className = "empty-state";
      empty.textContent =
        "Usa el botón ☆ Guardar en el catálogo, ☆ Mi batería dentro de cualquier ficha, o carga una plantilla de abajo en 1 clic.";
      els.batteryList.appendChild(empty);
      return;
    }

    const totalMin = items.reduce((sum, p) => sum + parseMinutes(p.tiempo), 0);
    const itemsSummary = summarizeBatteryItems(items);
    const reqPerm = items.filter((p) => p.tipoPermiso !== "libre_directo").length;
    const conAlerta = items.filter((p) => getSemaphore(p, "aplicativo").level === "rojo").length;

    els.batteryMeta.textContent = `${items.length} ${items.length === 1 ? "prueba" : "pruebas"} · ${itemsSummary.label} ítems · ${totalMin > 0 ? `~${totalMin} min` : "N/D"} · ${conAlerta} ${conAlerta === 1 ? "alerta" : "alertas"}`;

    [
      ["Total pruebas", `${items.length}`, "neutral"],
      ["Ítems estimados", itemsSummary.label, "neutral"],
      ["Tiempo estimado", totalMin > 0 ? `~${totalMin} min` : "N/D", "neutral"],
      ["Requieren permiso", `${reqPerm} de ${items.length}`, reqPerm === 0 ? "ok" : "warn"],
      ["Alerta normativa", `${conAlerta}`, conAlerta === 0 ? "ok" : "danger"]
    ].forEach(([lbl, val, tone]) => {
      const box = document.createElement("div");
      box.className = `battery-stat battery-stat-${tone}`;
      const l = document.createElement("span");
      l.className = "battery-stat-label";
      l.textContent = lbl;
      const v = document.createElement("span");
      v.className = "battery-stat-val";
      v.textContent = val;
      box.append(l, v);
      els.batteryStats.appendChild(box);
    });

    renderThesisBuilder(items);

    const activeBattery = getActiveBattery();
    if (els.protocolBuilderPanel && state.protocolBuilderOpen) {
      renderProtocolBuilder();
    }

    items.forEach((inst, idx) => {
      const sem = getSemaphore(inst, "aplicativo");
      const pm = getPermisoMeta(inst);
      const iconMeta = getDomainIconMeta(inst.dominio);
      const isExpanded = idx === 0;
      const savedNote = getBatteryNote(activeBattery.id, inst.id);

      const row = document.createElement("div");
      row.className = `battery-check-row${isExpanded ? " is-open" : ""}`;

      const head = document.createElement("div");
      head.className = "battery-check-head";

      const checkMark = document.createElement("span");
      checkMark.className = "battery-check-mark";
      checkMark.setAttribute("aria-hidden", "true");
      checkMark.textContent = "✓";

      const iconBadge = document.createElement("span");
      iconBadge.className = `domain-icon-badge domain-icon-sm tone-${iconMeta.tone}`;
      iconBadge.setAttribute("aria-hidden", "true");
      iconBadge.title = inst.dominio;
      iconBadge.innerHTML = `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.85" stroke-linecap="round" stroke-linejoin="round">${iconMeta.svg}</svg>`;

      const info = document.createElement("div");
      info.className = "battery-check-info";

      const titleLine = document.createElement("div");
      titleLine.className = "battery-check-title-line";

      const title = document.createElement("strong");
      title.textContent = inst.sigla;

      const fullName = document.createElement("span");
      fullName.className = "battery-check-fullname";
      fullName.textContent = inst.nombre;

      titleLine.append(title, fullName);
      info.appendChild(titleLine);

      const statusWrap = document.createElement("div");
      statusWrap.className = "battery-check-meta";

      const noteBadge = document.createElement("span");
      noteBadge.className = "battery-note-badge";
      noteBadge.textContent = "✎ Nota";
      noteBadge.hidden = !savedNote.trim();

      const bSem = document.createElement("span");
      bSem.className = sem.pillClass;
      bSem.textContent = sem.shortLabel;

      const countSpan = document.createElement("span");
      countSpan.className = "battery-check-count";
      countSpan.textContent = `${inst.numItems} ítems · ${inst.tiempo} min`;

      statusWrap.append(noteBadge, bSem, countSpan);

      const actions = document.createElement("div");
      actions.className = "battery-check-actions";

      const detailBtn = document.createElement("button");
      detailBtn.type = "button";
      detailBtn.className = "btn btn-ghost btn-sm battery-detail-toggle";
      detailBtn.textContent = isExpanded ? "Detalle ▴" : "Detalle ▾";
      detailBtn.setAttribute("aria-expanded", String(isExpanded));

      const viewBtn = document.createElement("button");
      viewBtn.type = "button";
      viewBtn.className = "btn btn-outline btn-sm";
      viewBtn.textContent = "Ver ficha";
      viewBtn.addEventListener("click", () => showResult(inst, items, "battery"));

      const isCmp = state.compareIds.includes(inst.id);
      const cmpBtn = document.createElement("button");
      cmpBtn.type = "button";
      cmpBtn.className = isCmp
        ? "btn btn-secondary btn-sm btn-card-icon btn-compare-active"
        : "btn btn-ghost btn-sm btn-card-icon";
      cmpBtn.textContent = isCmp ? "✓" : "⇄";
      cmpBtn.title = isCmp ? "Quitar del comparador" : "Añadir al comparador";
      cmpBtn.setAttribute("aria-label", cmpBtn.title);
      cmpBtn.addEventListener("click", () => {
        toggleCompare(inst.id);
        renderBatteryView();
      });

      const rmBtn = document.createElement("button");
      rmBtn.type = "button";
      rmBtn.className = "btn btn-ghost btn-sm btn-card-icon battery-remove-btn";
      rmBtn.textContent = "✕";
      rmBtn.title = "Quitar de esta batería";
      rmBtn.setAttribute("aria-label", `Quitar ${inst.sigla} de esta batería`);
      rmBtn.addEventListener("click", () => toggleBattery(inst.id));

      actions.append(detailBtn, viewBtn, cmpBtn, rmBtn);
      head.append(checkMark, iconBadge, info, statusWrap, actions);

      const detail = document.createElement("div");
      detail.className = "battery-check-detail";
      detail.hidden = !isExpanded;

      const dBadges = document.createElement("div");
      dBadges.className = "catalog-tags";
      dBadges.style.marginTop = "0";
      const dId = document.createElement("span");
      dId.className = "mini-tag";
      dId.textContent = `${inst.id} · ${inst.dominio} · Nivel ${inst.nivel}`;
      const dAge = document.createElement("span");
      dAge.className = "mini-tag";
      dAge.textContent = `Edad: ${inst.rangoEdad}`;
      const dPerm = document.createElement("span");
      dPerm.className = pm.pillClass;
      dPerm.textContent = pm.label;
      dBadges.append(dId, dAge, dPerm);

      const p1 = document.createElement("p");
      p1.textContent = `Constructo: ${inst.constructo}`;

      const p2 = document.createElement("p");
      p2.textContent = `Evidencia Perú: ${inst.adaptacionPeru} | ${inst.confiabilidad}`;

      const noteBox = document.createElement("div");
      noteBox.className = "battery-note-box";

      const noteLabel = document.createElement("div");
      noteLabel.className = "battery-note-label";
      const noteTitle = document.createElement("span");
      noteTitle.textContent = "Nota privada (solo en tu navegador)";
      const noteSavedHint = document.createElement("span");
      noteSavedHint.textContent = savedNote.trim() ? "Guardada" : "";
      noteLabel.append(noteTitle, noteSavedHint);

      const noteInput = document.createElement("textarea");
      noteInput.className = "battery-note-input";
      noteInput.placeholder = "Ej. Aplicar en sesión 1 como línea base. Punto de corte ≥ 10.";
      noteInput.maxLength = 600;
      noteInput.value = savedNote;
      noteInput.setAttribute("aria-label", `Nota privada para ${inst.sigla}`);
      noteInput.addEventListener("input", () => {
        setBatteryNote(activeBattery.id, inst.id, noteInput.value);
        const hasText = Boolean(noteInput.value.trim());
        noteBadge.hidden = !hasText;
        noteSavedHint.textContent = hasText ? "Guardada" : "";
      });

      noteBox.append(noteLabel, noteInput);
      detail.append(dBadges, p1, p2, noteBox);

      detailBtn.addEventListener("click", () => {
        const open = !detail.hidden;
        detail.hidden = open;
        row.classList.toggle("is-open", !open);
        detailBtn.textContent = open ? "Detalle ▾" : "Detalle ▴";
        detailBtn.setAttribute("aria-expanded", String(!open));
      });

      row.append(head, detail);
      els.batteryList.appendChild(row);
    });
  }

  function buildBatterySummaryText(items) {
    const active = getActiveBattery();
    const totalMin = items.reduce((sum, p) => sum + parseMinutes(p.tiempo), 0);
    const itemsSummary = summarizeBatteryItems(items);
    const itemsText =
      itemsSummary.label === "N/D" ? "N/D" : `${itemsSummary.label} ítems`;
    const lines = [
      `BATERÍA: ${active.name.toUpperCase()} (${items.length} pruebas)`,
      `Estimado total: ${itemsText} | ${totalMin > 0 ? `~${totalMin} min` : "N/D"} de aplicación`,
      ""
    ];
    items.forEach((p, idx) => {
      const pm = getPermisoMeta(p);
      lines.push(
        `${idx + 1}. [${p.id}] ${p.nombre} (${p.sigla}) — ${p.dominio}`,
        `   Constructo: ${p.constructo}`,
        `   Edad: ${p.rangoEdad} | Ítems: ${p.numItems} | Tiempo: ${p.tiempo} min | Nivel: ${p.nivel}`,
        `   Permiso: ${pm.label} (${p.licencia})`,
        `   Evidencia Perú: ${p.adaptacionPeru} | ${p.confiabilidad}`,
        `   Baremos: ${p.baremos} [${p.vigencia}]`,
        `   Enlace ficha: ${buildShareUrl({ id: p.id })}`,
        ""
      );
    });
    return lines.join("\n");
  }

  function buildIssueReportUrl(inst) {
    const title = `Error en ficha [${inst.id}] ${inst.sigla}`;
    const body = [
      `**Instrumento:** ${inst.id} — ${inst.nombre} (${inst.sigla})`,
      `**Enlace directo:** ${buildShareUrl({ id: inst.id })}`,
      `**Campo con error o dato por actualizar:** (ej. baremos, confiabilidad, enlace, permiso)`,
      `**Detalle / fuente verificada:** `
    ].join("\n");
    return `https://github.com/littlebeunique/repositorio-de-pruebas-psicologicas/issues/new?title=${encodeURIComponent(title)}&body=${encodeURIComponent(body)}`;
  }

  function buildApa7Reference(inst) {
    const lines = [
      `Instrumento original:`,
      `${inst.autores} (${inst.anioOriginal}). ${inst.nombre} (${inst.sigla}).`
    ];
    if (inst.adaptacionPeru) {
      lines.push(
        "",
        `Evidencia/adaptación en Perú (verifica revista, volumen, páginas y DOI en la fuente original):`,
        `${inst.adaptacionPeru}`
      );
    }
    if (
      inst.revisionesMeta &&
      inst.revisionesMeta.estado === "con_evidencia" &&
      (inst.revisionesMeta.referencias || []).length > 0
    ) {
      lines.push("", `Revisiones sistemáticas / metaanálisis vinculados:`);
      inst.revisionesMeta.referencias.forEach((r) => {
        lines.push(`- ${r.cita}${r.enlace ? ` ${r.enlace}` : ""}`);
      });
    }
    return lines.join("\n");
  }

  function extractDoi(url) {
    const m = String(url || "").match(/doi\.org\/(10\.\d{4,9}\/\S+)/i);
    return m ? m[1].replace(/[.,;)\]]+$/, "") : "";
  }

  function escapeBibtex(str) {
    return String(str || "")
      .replace(/\r?\n/g, " ")
      .replace(/[{}]/g, "")
      .trim();
  }

  function makeBibtexKey(inst) {
    const cleanSigla = normalizeText(inst.sigla || inst.id).replace(/[^a-z0-9]+/g, "");
    const yearMatch = String(inst.anioOriginal || "").match(/\d{4}/);
    const year = yearMatch ? yearMatch[0] : "nd";
    return `${inst.id}_${cleanSigla || "inst"}_${year}`;
  }

  function buildBibtexEntry(inst) {
    const key = makeBibtexKey(inst);
    const yearMatch = String(inst.anioOriginal || "").match(/\d{4}/);
    const year = yearMatch ? yearMatch[0] : escapeBibtex(inst.anioOriginal || "s.f.");
    const doi = extractDoi(inst.enlace);
    const url = hasPublicLink(inst) ? inst.enlace : buildShareUrl({ id: inst.id });
    const noteParts = [
      `Dominio: ${inst.dominio}`,
      inst.adaptacionPeru ? `Adaptación Perú: ${String(inst.adaptacionPeru).replace(/\.+$/, "")}` : "",
      inst.vigencia ? `Vigencia baremos: ${String(inst.vigencia).replace(/\.+$/, "")}` : ""
    ].filter(Boolean);

    const fields = [
      `  author = {${escapeBibtex(inst.autores || "Autor no especificado")}}`,
      `  title = {{${escapeBibtex(inst.nombre)} (${escapeBibtex(inst.sigla)})}}`,
      `  year = {${year}}`,
      `  howpublished = {Instrumento psicológico (${escapeBibtex(inst.licencia || inst.estado)})}`,
      `  note = {${escapeBibtex(noteParts.join(". "))}}`,
      doi ? `  doi = {${doi}}` : "",
      `  url = {${url}}`
    ].filter(Boolean);

    return `@misc{${key},\n${fields.join(",\n")}\n}`;
  }

  function buildRisEntry(inst) {
    const yearMatch = String(inst.anioOriginal || "").match(/\d{4}/);
    const doi = extractDoi(inst.enlace);
    const url = hasPublicLink(inst) ? inst.enlace : buildShareUrl({ id: inst.id });
    const authors = String(inst.autores || "Autor no especificado")
      .split(/;| y | & |,(?=\s*[A-ZÁÉÍÓÚÑ][a-záéíóúñ]+(?:,|\s+[A-ZÁÉÍÓÚÑ]))/)
      .map((a) => a.trim())
      .filter(Boolean);

    const lines = ["TY  - GEN"];
    authors.forEach((au) => lines.push(`AU  - ${au}`));
    lines.push(`TI  - ${inst.nombre} (${inst.sigla})`);
    if (yearMatch) lines.push(`PY  - ${yearMatch[0]}`);
    lines.push(`KW  - ${inst.dominio}`);
    if (inst.constructo) lines.push(`AB  - Constructo: ${String(inst.constructo).replace(/\.+$/, "")}.`);
    if (inst.adaptacionPeru) {
      const cleanAdapt = String(inst.adaptacionPeru).replace(/\.+$/, "");
      const cleanConf = String(inst.confiabilidad || "N/D").replace(/\.+$/, "");
      const cleanBar = String(inst.baremos || "N/D").replace(/\.+$/, "");
      lines.push(
        `N1  - Adaptación Perú: ${cleanAdapt}. Confiabilidad: ${cleanConf}. Baremos: ${cleanBar} [${inst.vigencia || "N/D"}].`
      );
    }
    if (doi) lines.push(`DO  - ${doi}`);
    lines.push(`UR  - ${url}`);
    lines.push("ER  - ");
    return lines.join("\r\n");
  }

  function downloadTextFile(content, filename, mimeType) {
    const blob = new Blob([content], { type: mimeType || "text/plain;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = filename;
    document.body.appendChild(a);
    a.click();
    a.remove();
    URL.revokeObjectURL(url);
  }

  // --- MAPA / ESTADÍSTICAS DEL CATÁLOGO Y EXPORTACIÓN CSV ---
  function renderBarChart(container, rows, total, fillClass, onClickRow) {
    container.innerHTML = "";
    const maxVal = Math.max(1, ...rows.map((r) => r.count));
    rows.forEach((row) => {
      const wrap = document.createElement("div");
      wrap.className = onClickRow ? "bar-row bar-row-clickable" : "bar-row";
      if (onClickRow) {
        wrap.setAttribute("role", "button");
        wrap.tabIndex = 0;
        wrap.title = `Filtrar catálogo por ${row.label}`;
        wrap.addEventListener("click", () => onClickRow(row));
        wrap.addEventListener("keydown", (e) => {
          if (e.key === "Enter" || e.key === " ") {
            e.preventDefault();
            onClickRow(row);
          }
        });
      }

      const labelRow = document.createElement("div");
      labelRow.className = "bar-label-row";
      const l = document.createElement("span");
      l.textContent = row.label;
      const pct = total > 0 ? Math.round((row.count / total) * 100) : 0;
      const v = document.createElement("span");
      v.textContent = `${row.count} (${pct}%)`;
      labelRow.append(l, v);

      const track = document.createElement("div");
      track.className = "bar-track";
      const fill = document.createElement("div");
      fill.className = `bar-fill ${row.fillClass || fillClass || ""}`.trim();
      fill.style.width = `${Math.max(2, Math.round((row.count / maxVal) * 100))}%`;
      track.appendChild(fill);

      wrap.append(labelRow, track);
      container.appendChild(wrap);
    });
  }

  function applyStatsFilter(filterKey, filterVal) {
    resetCatalogFilters();
    state.catalogFilters[filterKey] = filterVal;
    syncCatalogControlsFromState();
    switchMode("catalog");
    window.scrollTo({ top: 0, behavior: "smooth" });
  }

  const PERU_REGION_RULES = [
    ["Lima", [/\blima\b/, /\bhuacho\b/, /\bcanete\b/, /\bunmsm\b/, /\bpucp\b/, /\bupch\b/, /\busmp\b/]],
    ["Callao", [/\bcallao\b/]],
    ["Arequipa", [/\barequipa\b/, /\bunsa\b/, /\bucsp\b/, /\bucsm\b/]],
    ["Cusco", [/\bcusco\b/, /\bcuzco\b/, /\bunsaac\b/]],
    ["La Libertad", [/\bla libertad\b/, /\btrujillo\b/, /\bupao\b/]],
    ["Lambayeque", [/\blambayeque\b/, /\bchiclayo\b/, /\bunprg\b/, /\busat\b/]],
    ["Piura", [/\bpiura\b/, /\bsullana\b/, /\budep\b/]],
    ["Junín", [/\bjunin\b/, /\bhuancayo\b/, /\buncp\b/]],
    ["Puno", [/\bpuno\b/, /\bjuliaca\b/]],
    ["Áncash", [/\bancash\b/, /\bhuaraz\b/, /\bchimbote\b/, /\bunasam\b/]],
    ["Ica", [/\bica\b/, /\bchincha\b/, /\bpisco\b/]],
    ["Cajamarca", [/\bcajamarca\b/]],
    ["Tacna", [/\btacna\b/, /\bunjbg\b/]],
    ["Ayacucho", [/\bayacucho\b/, /\bhuamanga\b/, /\bunsch\b/]],
    ["Loreto", [/\bloreto\b/, /\biquitos\b/]],
    ["San Martín", [/\bsan martin\b/, /\btarapoto\b/, /\bmoyobamba\b/]],
    ["Huánuco", [/\bhuanuco\b/, /\bunheval\b/]],
    ["Apurímac", [/\bapurimac\b/, /\babancay\b/, /\bandahuaylas\b/]],
    ["Ucayali", [/\bucayali\b/, /\bpucallpa\b/]],
    ["Moquegua", [/\bmoquegua\b/, /\bilo\b/]],
    ["Huancavelica", [/\bhuancavelica\b/]],
    ["Amazonas", [/\bamazonas\b/, /\bchachapoyas\b/]],
    ["Tumbes", [/\btumbes\b/]],
    ["Pasco", [/\bpasco\b/]],
    ["Madre de Dios", [/\bmadre de dios\b/, /\bpuerto maldonado\b/]]
  ];

  const PERU_REGION_MAP = new Map(PERU_REGION_RULES);
  const PERU_NATIONAL_RE = /\bnacional\b|\bmultirregional\b|\bvarias regiones\b|\bregiones del peru\b/;

  function getInstrumentRegionText(inst) {
    return normalizeText(
      [
        inst.adaptacionPeru,
        inst.baremos,
        inst.observaciones,
        inst.revisionesMeta && inst.revisionesMeta.resumen
      ].join(" ")
    );
  }

  function matchesPeruvianRegion(inst, regionKey) {
    if (!regionKey) return true;
    const txt = getInstrumentRegionText(inst);
    if (regionKey === "__nacional__") {
      return PERU_NATIONAL_RE.test(txt);
    }
    const patterns = PERU_REGION_MAP.get(regionKey);
    if (!patterns) return false;
    return patterns.some((re) => re.test(txt));
  }

  function computePeruvianRegionStats(items) {
    const byRegion = {};
    PERU_REGION_RULES.forEach(([name]) => {
      byRegion[name] = { count: 0, samples: [] };
    });
    let withRegionCount = 0;
    let nationalCount = 0;

    items.forEach((inst) => {
      const txt = getInstrumentRegionText(inst);
      if (PERU_NATIONAL_RE.test(txt)) nationalCount += 1;
      let matchedAny = false;
      PERU_REGION_RULES.forEach(([name, patterns]) => {
        if (patterns.some((re) => re.test(txt))) {
          byRegion[name].count += 1;
          if (byRegion[name].samples.length < 4) {
            byRegion[name].samples.push(inst.sigla);
          }
          matchedAny = true;
        }
      });
      if (matchedAny) withRegionCount += 1;
    });

    const coveredRegions = Object.values(byRegion).filter((r) => r.count > 0).length;
    const gapRegions = Object.entries(byRegion)
      .filter(([, r]) => r.count === 0)
      .map(([name]) => name);

    return { byRegion, withRegionCount, nationalCount, coveredRegions, gapRegions };
  }

  function getPeruLevelClass(count) {
    if (count === 0) return "is-l0";
    if (count <= 5) return "is-l1";
    if (count <= 15) return "is-l2";
    if (count <= 50) return "is-l3";
    return "is-l4";
  }

  function renderPeruMapSection(items) {
    if (!els.statsPeruMapCard || !els.peruMapSvg) return;
    const mapPaths = Array.isArray(window.PERU_MAP_PATHS) ? window.PERU_MAP_PATHS : [];
    if (mapPaths.length === 0) {
      els.statsPeruMapCard.hidden = true;
      return;
    }
    els.statsPeruMapCard.hidden = false;

    const total = items.length;
    const stats = computePeruvianRegionStats(items);
    const { byRegion, withRegionCount, nationalCount, coveredRegions, gapRegions } = stats;

    if (!byRegion[state.selectedPeruRegion]) {
      state.selectedPeruRegion = "Lima";
    }

    if (els.peruMapSubtitle) {
      els.peruMapSubtitle.textContent = `${coveredRegions} de 25 regiones con evidencia explícita (${withRegionCount} instrumentos) · Haz clic en un departamento para explorar.`;
    }
    if (els.peruNationalBtn) {
      els.peruNationalBtn.textContent = `Alcance nacional (${nationalCount})`;
      els.peruNationalBtn.disabled = nationalCount === 0;
    }
    if (els.peruCoverageHint) {
      els.peruCoverageHint.textContent = `${coveredRegions}/25 regiones`;
    }

    const showTip = (evt, name) => {
      if (!els.peruMapTooltip || !els.peruMapStage) return;
      const d = byRegion[name] || { count: 0 };
      els.peruMapTooltip.innerHTML = "";
      const st = document.createElement("strong");
      st.textContent = name;
      const sp = document.createElement("span");
      sp.textContent = `${d.count} ${d.count === 1 ? "prueba" : "pruebas"} · clic para ver`;
      els.peruMapTooltip.append(st, sp);
      const rect = els.peruMapStage.getBoundingClientRect();
      els.peruMapTooltip.style.left = `${evt.clientX - rect.left}px`;
      els.peruMapTooltip.style.top = `${evt.clientY - rect.top}px`;
      els.peruMapTooltip.classList.add("show");
    };

    const hideTip = () => {
      if (els.peruMapTooltip) els.peruMapTooltip.classList.remove("show");
    };

    const renderMapSvg = () => {
      els.peruMapSvg.innerHTML = "";
      mapPaths.forEach((dept) => {
        const d = byRegion[dept.name] || { count: 0 };
        const path = document.createElementNS("http://www.w3.org/2000/svg", "path");
        path.setAttribute("d", dept.d);
        path.setAttribute(
          "class",
          `peru-dept-path ${getPeruLevelClass(d.count)}${dept.name === state.selectedPeruRegion ? " is-selected" : ""}`
        );
        path.setAttribute("tabindex", "0");
        path.setAttribute("role", "button");
        path.setAttribute("aria-label", `${dept.name}: ${d.count} ${d.count === 1 ? "prueba" : "pruebas"}`);
        path.addEventListener("mousemove", (e) => showTip(e, dept.name));
        path.addEventListener("mouseleave", hideTip);
        path.addEventListener("click", () => selectPeruRegion(dept.name));
        path.addEventListener("keydown", (e) => {
          if (e.key === "Enter" || e.key === " ") {
            e.preventDefault();
            selectPeruRegion(dept.name);
          }
        });
        els.peruMapSvg.appendChild(path);
      });

      const callao = mapPaths.find((p) => p.name === "Callao");
      if (callao) {
        const cData = byRegion["Callao"] || { count: 0 };
        const dot = document.createElementNS("http://www.w3.org/2000/svg", "circle");
        dot.setAttribute("cx", String(callao.cx - 4));
        dot.setAttribute("cy", String(callao.cy + 1));
        dot.setAttribute("r", "5.5");
        dot.setAttribute(
          "class",
          `peru-dept-path ${getPeruLevelClass(cData.count)}${state.selectedPeruRegion === "Callao" ? " is-selected" : ""}`
        );
        dot.setAttribute("role", "button");
        dot.setAttribute("aria-label", `Callao: ${cData.count} ${cData.count === 1 ? "prueba" : "pruebas"}`);
        dot.addEventListener("mousemove", (e) => showTip(e, "Callao"));
        dot.addEventListener("mouseleave", hideTip);
        dot.addEventListener("click", () => selectPeruRegion("Callao"));
        els.peruMapSvg.appendChild(dot);
      }
    };

    const renderRegionDetail = () => {
      if (!els.peruRegionDetail) return;
      const name = state.selectedPeruRegion;
      const d = byRegion[name] || { count: 0, samples: [] };
      const pctStr = total > 0 ? ((d.count / total) * 100).toFixed(1) : "0.0";

      els.peruRegionDetail.innerHTML = "";
      const top = document.createElement("div");
      top.className = "peru-detail-top";

      const left = document.createElement("div");
      const tag = document.createElement("span");
      tag.className = "result-tag";
      tag.textContent = "Región seleccionada";
      const h4 = document.createElement("h4");
      h4.textContent = name;
      const sub = document.createElement("p");
      sub.className = "peru-detail-sub";
      sub.textContent =
        d.count > 0
          ? `${pctStr}% de los ${total} instrumentos mencionan evidencia en ${name}.`
          : `Sin estudios explícitos registrados aún en ${name} — oportunidad para futuras validaciones locales.`;
      left.append(tag, h4, sub);

      const right = document.createElement("div");
      right.className = "peru-detail-count";
      const strong = document.createElement("strong");
      strong.textContent = String(d.count);
      const small = document.createElement("small");
      small.textContent = d.count === 1 ? "prueba" : "pruebas";
      right.append(strong, small);

      top.append(left, right);

      const chips = document.createElement("div");
      chips.className = "peru-sample-chips";
      if (d.samples.length > 0) {
        d.samples.forEach((sigla) => {
          const ch = document.createElement("span");
          ch.className = "peru-sample-chip";
          ch.textContent = sigla;
          chips.appendChild(ch);
        });
      } else {
        const ch = document.createElement("span");
        ch.className = "peru-sample-chip";
        ch.textContent = "Brecha territorial en el catálogo";
        chips.appendChild(ch);
      }

      const jumpBtn = document.createElement("button");
      jumpBtn.type = "button";
      jumpBtn.className = "btn btn-primary btn-sm peru-jump-btn";
      jumpBtn.disabled = d.count === 0;
      jumpBtn.textContent =
        d.count > 0
          ? `Ver ${d.count === 1 ? "la prueba" : `las ${d.count} pruebas`} de ${name} en Catálogo →`
          : `Sin pruebas registradas en ${name}`;
      if (d.count > 0) {
        jumpBtn.addEventListener("click", () => applyStatsFilter("region", name));
      }

      els.peruRegionDetail.append(top, chips, jumpBtn);
    };

    const renderRank = () => {
      if (!els.peruRegionRankList) return;
      els.peruRegionRankList.innerHTML = "";
      const ranked = Object.entries(byRegion)
        .filter(([, v]) => v.count > 0)
        .sort((a, b) => b[1].count - a[1].count || a[0].localeCompare(b[0], "es"))
        .slice(0, 10);

      ranked.forEach(([name, v]) => {
        const btn = document.createElement("button");
        btn.type = "button";
        btn.className = `peru-rank-btn${name === state.selectedPeruRegion ? " is-selected" : ""}`;
        const label = document.createElement("span");
        label.textContent = name;
        const num = document.createElement("span");
        num.className = "peru-rank-num";
        num.textContent = String(v.count);
        btn.append(label, num);
        btn.addEventListener("click", () => selectPeruRegion(name));
        els.peruRegionRankList.appendChild(btn);
      });
    };

    const selectPeruRegion = (name) => {
      state.selectedPeruRegion = name;
      renderMapSvg();
      renderRegionDetail();
      renderRank();
    };

    if (els.peruRegionGaps) {
      if (gapRegions.length > 0) {
        els.peruRegionGaps.hidden = false;
        els.peruRegionGaps.innerHTML = "";
        const st = document.createElement("strong");
        st.textContent = "Brecha territorial detectada: ";
        const txt = document.createTextNode(
          `${gapRegions.length} ${gapRegions.length === 1 ? "departamento aún sin" : "departamentos aún sin"} estudios psicométricos explícitos en el catálogo (${gapRegions.join(", ")}).`
        );
        els.peruRegionGaps.append(st, txt);
      } else {
        els.peruRegionGaps.hidden = true;
      }
    }

    renderMapSvg();
    renderRegionDetail();
    renderRank();
  }

  function renderStatsView() {
    const items = allInstruments();
    const total = items.length;
    const domCounts = countBy(items, (p) => p.dominio);
    const domainRows = Object.keys(domCounts)
      .sort((a, b) => domCounts[b] - domCounts[a])
      .map((dom) => ({ label: dom, value: dom, count: domCounts[dom] }));

    const semCounts = { verde: 0, ambar: 0, rojo: 0 };
    const permCounts = { libre_directo: 0, solicitud_autor: 0, licencia_editorial: 0 };
    let conRev = 0;
    let conEnlace = 0;
    items.forEach((p) => {
      semCounts[getSemaphore(p, "aplicativo").level]++;
      const perm = p.tipoPermiso || (p.estado === "libre" ? "libre_directo" : "licencia_editorial");
      permCounts[perm] = (permCounts[perm] || 0) + 1;
      if (p.revisionesMeta && p.revisionesMeta.estado === "con_evidencia") conRev++;
      if (hasPublicLink(p)) conEnlace++;
    });

    const pct = (n) => (total > 0 ? Math.round((n / total) * 100) : 0);
    const pct1 = (n) => (total > 0 ? ((n / total) * 100).toFixed(1) : "0.0");

    els.statsMeta.textContent = `Cobertura, vigencia normativa y brechas de investigación en ${total} instrumentos.`;
    renderPeruMapSection(items);

    // 4 KPI Bento cards with SVG icon badges
    els.statsSummaryCards.innerHTML = "";
    const kpiDefs = [
      {
        tone: "indigo",
        val: `${total}`,
        title: "Instrumentos",
        sub: "Catalogados en Perú",
        svg: '<path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8Z"/><path d="M14 2v6h6M8 13h8M8 17h6"/>',
        onClick: null
      },
      {
        tone: "cyan",
        val: `${domainRows.length}`,
        title: "Dominios",
        sub: "Áreas de evaluación",
        svg: '<rect x="3" y="3" width="7" height="7" rx="1.5"/><rect x="14" y="3" width="7" height="7" rx="1.5"/><rect x="3" y="14" width="7" height="7" rx="1.5"/><rect x="14" y="14" width="7" height="7" rx="1.5"/>',
        onClick: null
      },
      {
        tone: "emerald",
        val: `${pct(semCounts.verde)}%`,
        title: "Con baremo vigente",
        sub: `${semCounts.verde} pruebas vigentes`,
        svg: '<path d="M22 11.08V12a10 10 0 1 1-5.93-9.14"/><path d="m9 11 3 3L22 4"/>',
        onClick: () => applyStatsFilter("semaforo", "verde")
      },
      {
        tone: "violet",
        val: `${conEnlace}`,
        title: "Con DOI / enlace",
        sub: `${conRev} con revisión o meta`,
        svg: '<path d="M10 13a5 5 0 0 0 7.54.54l3-3a5 5 0 0 0-7.07-7.07l-1.72 1.71"/><path d="M14 11a5 5 0 0 0-7.54-.54l-3 3a5 5 0 0 0 7.07 7.07l1.71-1.71"/>',
        onClick: () => applyStatsFilter("enlace", "con_enlace")
      }
    ];

    kpiDefs.forEach((k) => {
      const box = document.createElement(k.onClick ? "button" : "div");
      if (k.onClick) {
        box.type = "button";
        box.addEventListener("click", k.onClick);
      }
      box.className = `stats-kpi-card${k.onClick ? " stats-kpi-clickable" : ""}`;

      const icon = document.createElement("span");
      icon.className = `domain-icon-badge domain-icon-sm tone-${k.tone}`;
      icon.setAttribute("aria-hidden", "true");
      icon.innerHTML = `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round">${k.svg}</svg>`;

      const copy = document.createElement("div");
      copy.className = "stats-kpi-copy";
      const v = document.createElement("span");
      v.className = "stats-kpi-val";
      v.textContent = k.val;
      const t = document.createElement("span");
      t.className = "stats-kpi-title";
      t.textContent = k.title;
      const s = document.createElement("span");
      s.className = "stats-kpi-sub";
      s.textContent = k.sub;
      copy.append(v, t, s);

      box.append(icon, copy);
      els.statsSummaryCards.appendChild(box);
    });

    // Enhanced Domain horizontal bars with domain color dots + percentages
    const domainColorMap = {
      indigo: "#818cf8",
      violet: "#a78bfa",
      emerald: "#34d399",
      teal: "#2dd4bf",
      sky: "#38bdf8",
      amber: "#fbbf24",
      blue: "#60a5fa",
      rose: "#fb7185",
      orange: "#fb923c",
      pink: "#f472b6",
      slate: "#94a3b8",
      fuchsia: "#e879f9",
      cyan: "#22d3ee"
    };
    const maxDom = Math.max(1, ...domainRows.map((d) => d.count));
    els.statsDomainChart.innerHTML = "";
    domainRows.forEach((row) => {
      const iconMeta = getDomainIconMeta(row.value);
      const color = domainColorMap[iconMeta.tone] || "#818cf8";
      const btn = document.createElement("div");
      btn.className = "bar-row bar-row-clickable stats-domain-row";
      btn.setAttribute("role", "button");
      btn.setAttribute("tabindex", "0");
      btn.setAttribute("aria-label", `Filtrar por dominio ${row.label}: ${row.count} instrumentos`);
      btn.addEventListener("click", () => applyStatsFilter("dominio", row.value));
      btn.addEventListener("keydown", (e) => {
        if (e.key === "Enter" || e.key === " ") {
          e.preventDefault();
          applyStatsFilter("dominio", row.value);
        }
      });

      const lblRow = document.createElement("div");
      lblRow.className = "bar-label-row";

      const left = document.createElement("span");
      left.className = "stats-domain-name";
      const dot = document.createElement("span");
      dot.className = "stats-dot";
      dot.style.background = color;
      const txt = document.createElement("span");
      txt.textContent = row.label;
      left.append(dot, txt);

      const right = document.createElement("span");
      right.className = "stats-domain-nums";
      right.innerHTML = `<span class="stats-muted-num">${row.count}</span> <strong>${pct1(row.count)}%</strong>`;

      lblRow.append(left, right);

      const track = document.createElement("div");
      track.className = "bar-track stats-bento-track";
      const fill = document.createElement("div");
      fill.className = "bar-fill";
      fill.style.width = `${Math.max(4, Math.round((row.count / maxDom) * 100))}%`;
      fill.style.background = `linear-gradient(90deg, ${color}, color-mix(in srgb, ${color} 72%, #ffffff))`;
      track.appendChild(fill);

      btn.append(lblRow, track);
      els.statsDomainChart.appendChild(btn);
    });

    // Luminous SVG Donut Ring Chart for Semáforo normativo
    const semDefs = [
      { key: "verde", label: "Vigente Perú", count: semCounts.verde, color: "#34d399" },
      { key: "ambar", label: "Tesis / Por actualizar", count: semCounts.ambar, color: "#fbbf24" },
      { key: "rojo", label: "Alerta / Sin baremos", count: semCounts.rojo, color: "#fb7185" }
    ];
    const r = 42;
    const circ = 2 * Math.PI * r;
    let offset = 0;
    const segmentsSvg = semDefs
      .map((seg) => {
        const frac = total > 0 ? seg.count / total : 0;
        const len = frac * circ;
        const dash = `${Math.max(0, len - 2)} ${circ}`;
        const out = `<circle cx="56" cy="56" r="${r}" fill="none" stroke="${seg.color}" stroke-width="12" stroke-linecap="round" stroke-dasharray="${dash}" stroke-dashoffset="${-offset}" transform="rotate(-90 56 56)"/>`;
        offset += len;
        return out;
      })
      .join("");

    els.statsSemaphoreChart.innerHTML = "";
    const donutWrap = document.createElement("div");
    donutWrap.className = "stats-donut-wrap";

    const svgBox = document.createElement("div");
    svgBox.className = "stats-donut-svg";
    svgBox.innerHTML = `
      <svg viewBox="0 0 112 112" aria-label="Distribución del semáforo normativo">
        <circle cx="56" cy="56" r="${r}" fill="none" stroke="rgba(148,163,184,0.16)" stroke-width="12"/>
        ${segmentsSvg}
      </svg>
      <div class="stats-donut-center">
        <strong>${pct(semCounts.verde)}%</strong>
        <span>Vigente</span>
      </div>
    `;

    const legend = document.createElement("div");
    legend.className = "stats-donut-legend";
    semDefs.forEach((seg) => {
      const btn = document.createElement("button");
      btn.type = "button";
      btn.className = "stats-legend-row";
      btn.addEventListener("click", () => applyStatsFilter("semaforo", seg.key));

      const left = document.createElement("span");
      left.className = "stats-legend-label";
      const dot = document.createElement("span");
      dot.className = "stats-dot";
      dot.style.background = seg.color;
      const txt = document.createElement("span");
      txt.textContent = seg.label;
      left.append(dot, txt);

      const val = document.createElement("span");
      val.className = "stats-legend-val";
      val.textContent = `${seg.count} (${pct(seg.count)}%)`;

      btn.append(left, val);
      legend.appendChild(btn);
    });

    donutWrap.append(svgBox, legend);
    els.statsSemaphoreChart.appendChild(donutWrap);

    // Segmented Proportional Bar for Acceso y permisos
    const permDefs = [
      { key: "libre_directo", label: "Libre directo", count: permCounts.libre_directo, color: "#34d399" },
      { key: "solicitud_autor", label: "Solicitud autor", count: permCounts.solicitud_autor, color: "#a78bfa" },
      { key: "licencia_editorial", label: "Licencia", count: permCounts.licencia_editorial, color: "#fb7185" }
    ];

    els.statsPermissionChart.innerHTML = "";
    const segBar = document.createElement("div");
    segBar.className = "stats-seg-bar";
    permDefs.forEach((seg) => {
      if (seg.count <= 0) return;
      const piece = document.createElement("button");
      piece.type = "button";
      piece.className = "stats-seg-piece";
      piece.style.flexGrow = String(seg.count);
      piece.style.background = seg.color;
      piece.title = `${seg.label}: ${seg.count} (${pct(seg.count)}%)`;
      piece.setAttribute("aria-label", `Filtrar por ${seg.label}`);
      piece.addEventListener("click", () => applyStatsFilter("permiso", seg.key));
      segBar.appendChild(piece);
    });

    const permLegend = document.createElement("div");
    permLegend.className = "stats-perm-legend";
    permDefs.forEach((seg) => {
      const btn = document.createElement("button");
      btn.type = "button";
      btn.className = "stats-perm-item";
      btn.addEventListener("click", () => applyStatsFilter("permiso", seg.key));
      btn.innerHTML = `<span class="stats-perm-top"><span class="stats-dot" style="background:${seg.color}"></span>${seg.label}</span><span class="stats-perm-num">${seg.count} · ${pct(seg.count)}%</span>`;
      permLegend.appendChild(btn);
    });

    els.statsPermissionChart.append(segBar, permLegend);

    // Age group coverage
    const ageRows = Object.entries(AGE_LABELS).map(([k, info]) => ({
      label: info.label,
      value: k,
      count: items.filter((p) => (p.edades || []).includes(k)).length,
      fillClass: "fill-blue"
    }));
    renderBarChart(els.statsAgeChart, ageRows, total, "fill-blue", (row) => {
      applyStatsFilter("edad", row.value);
    });

    // Enhanced Brechas insight banner
    const lowDomains = domainRows.filter((d) => d.count <= 4).map((d) => `${d.label} (${d.count})`);
    const sinSintesis = total - conRev;
    els.statsGapsBox.innerHTML = "";
    const gBody = document.createElement("div");
    gBody.className = "stats-gaps-copy";
    const gTitle = document.createElement("strong");
    gTitle.textContent = "Brechas en Perú · Oportunidades para tesis e investigación";
    const gText = document.createElement("span");
    gText.textContent =
      `Dominios con menor cobertura (≤ 4 pruebas): ${lowDomains.length ? lowDomains.join(", ") : "ninguno"}. ` +
      `${sinSintesis} de ${total} instrumentos aún no cuentan con revisión sistemática o metaanálisis en Perú, ` +
      `y ${semCounts.rojo} requieren cautela normativa.`;
    gBody.append(gTitle, gText);

    const gBadge = document.createElement("span");
    gBadge.className = "stats-gap-pill";
    gBadge.textContent = "Prioridad alta";

    els.statsGapsBox.append(gBody, gBadge);
  }

  function csvCell(val) {
    const s = String(val ?? "").replace(/\r?\n/g, " ");
    return `"${s.replace(/"/g, '""')}"`;
  }

  function downloadInstrumentsCsv(items, filename) {
    if (!items || items.length === 0) {
      showToast("No hay instrumentos para exportar.", "warn");
      return;
    }
    const headers = [
      "ID",
      "Sigla",
      "Nombre",
      "Dominio",
      "Uso recomendado",
      "Constructo",
      "Autores",
      "Año",
      "Edad",
      "Ítems",
      "Tiempo (min)",
      "Nivel",
      "Tipo de permiso",
      "Licencia",
      "Vigencia baremos",
      "Adaptación Perú",
      "Confiabilidad",
      "Validez",
      "Baremos",
      "Revisiones / Metaanálisis",
      "Enlace ficha"
    ];
    const rows = [headers.map(csvCell).join(",")];
    items.forEach((p) => {
      rows.push(
        [
          p.id,
          p.sigla,
          p.nombre,
          p.dominio,
          p.uso,
          p.constructo,
          p.autores,
          p.anioOriginal,
          p.rangoEdad,
          p.numItems,
          p.tiempo,
          p.nivel,
          getPermisoMeta(p).label,
          p.licencia,
          p.vigencia,
          p.adaptacionPeru,
          p.confiabilidad,
          p.validez,
          p.baremos,
          p.revisionesMeta ? p.revisionesMeta.resumen : "",
          buildShareUrl({ id: p.id })
        ]
          .map(csvCell)
          .join(",")
      );
    });
    const blob = new Blob(["\uFEFF" + rows.join("\n")], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = filename;
    document.body.appendChild(a);
    a.click();
    a.remove();
    URL.revokeObjectURL(url);
  }

  function renderTextWithSafeLinks(container, text) {
    container.replaceChildren();
    const str = String(text || "");
    const tokenRe = /(https?:\/\/[^\s|()]+|[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,})/g;
    let lastIdx = 0;
    let match;

    while ((match = tokenRe.exec(str)) !== null) {
      if (match.index > lastIdx) {
        container.appendChild(document.createTextNode(str.slice(lastIdx, match.index)));
      }
      let token = match[0];
      let trailing = "";
      while (/[.,;:)]$/.test(token)) {
        trailing = token.slice(-1) + trailing;
        token = token.slice(0, -1);
      }

      if (/^https?:\/\//i.test(token) && isSafeHttpUrl(token)) {
        const a = document.createElement("a");
        a.href = token;
        a.target = "_blank";
        a.rel = "noopener noreferrer";
        a.className = "inline-issue-link";
        a.textContent = token;
        container.appendChild(a);
      } else if (token.includes("@")) {
        const a = document.createElement("a");
        a.href = `mailto:${token}`;
        a.className = "inline-issue-link";
        a.textContent = token;
        container.appendChild(a);
      } else {
        container.appendChild(document.createTextNode(token));
      }

      if (trailing) {
        container.appendChild(document.createTextNode(trailing));
      }
      lastIdx = tokenRe.lastIndex;
    }

    if (lastIdx < str.length) {
      container.appendChild(document.createTextNode(str.slice(lastIdx)));
    }
  }

  function buildPermissionEmail(inst) {
    const contactLine = inst.contactoPermiso
      ? `Contacto / Portal registrado: ${inst.contactoPermiso}`
      : "";
    return [
      contactLine,
      `Asunto: Solicitud de autorización para uso académico del instrumento ${inst.sigla} (${inst.nombre})`,
      "",
      `Estimado/a ${inst.autores || "titular de derechos"} / equipo responsable:`,
      "",
      `Le saludo cordialmente. Mi nombre es [TU NOMBRE], estudiante/investigador(a) de [UNIVERSIDAD / INSTITUCIÓN] en Perú. Actualmente me encuentro desarrollando el estudio titulado "[TÍTULO DE TU INVESTIGACIÓN O TESIS]".`,
      "",
      `Por medio de la presente solicito su autorización para utilizar el instrumento "${inst.nombre}" (${inst.sigla}) con fines estrictamente académicos y sin fines de lucro, en una muestra estimada de [N.º DE PARTICIPANTES] participantes (${inst.rangoEdad}).`,
      "",
      `Me comprometo a respetar íntegramente los derechos de autor, no difundir ni comercializar el cuadernillo completo, aplicar el instrumento bajo criterios éticos y citar adecuadamente la fuente original y las validaciones correspondientes en Perú.`,
      "",
      `Quedo atento(a) a las indicaciones, condiciones o formularios necesarios para formalizar la autorización.`,
      "",
      `Atentamente,`,
      `[TU NOMBRE]`,
      `[CARRERA / PROGRAMA — UNIVERSIDAD]`,
      `[CORREO INSTITUCIONAL] | [TELÉFONO]`
    ]
      .filter((line, idx) => idx > 0 || Boolean(line))
      .join("\n");
  }

  function lowercaseInitial(str) {
    const clean = String(str || "").trim();
    if (!clean) return "";
    // Preserve acronyms at the start (e.g., IA, TDAH, TEPT, CIE-11, LGBTIQ+)
    if (/^[A-ZÁÉÍÓÚÑ0-9+-]{2,}(?:\b|\/|-)/.test(clean)) {
      return clean;
    }
    return clean.charAt(0).toLowerCase() + clean.slice(1);
  }

  function buildThesisParagraph(inst) {
    const revNote =
      inst.revisionesMeta &&
      inst.revisionesMeta.estado === "con_evidencia" &&
      (inst.revisionesMeta.referencias || []).length > 0
        ? `Síntesis vinculadas: ${inst.revisionesMeta.referencias.map((r) => r.cita).join(" ")}`
        : "";
    return [
      `Para evaluar ${lowercaseInitial(inst.constructo)}, se seleccionó el ${inst.nombre} (${inst.sigla}), desarrollado originalmente por ${inst.autores} (${inst.anioOriginal}) y compuesto por ${inst.numItems} ítems (${inst.tiempo} min aprox., aplicación ${lowercaseInitial(inst.aplicacion)}).`,
      `En el contexto peruano, el instrumento cuenta con antecedentes psicométricos reportados por ${inst.adaptacionPeru}.`,
      `En dichas muestras se informaron evidencias de confiabilidad (${inst.confiabilidad}) y de validez (${inst.validez}), con referencias normativas basadas en ${inst.baremos} [estado: ${inst.vigencia}].`,
      revNote,
      inst.observaciones ? `Consideración metodológica: ${inst.observaciones}` : ""
    ]
      .filter(Boolean)
      .join(" ");
  }

  async function copyTextWithFeedback(buttonEl, text) {
    try {
      if (navigator.clipboard && navigator.clipboard.writeText) {
        await navigator.clipboard.writeText(text);
      } else {
        const ta = document.createElement("textarea");
        ta.value = text;
        ta.setAttribute("readonly", "");
        ta.style.position = "fixed";
        ta.style.opacity = "0";
        document.body.appendChild(ta);
        ta.select();
        const ok = document.execCommand("copy");
        ta.remove();
        if (!ok) throw new Error("copy failed");
      }
      if (!buttonEl.dataset.originalLabel) {
        buttonEl.dataset.originalLabel = buttonEl.textContent;
      }
      if (buttonEl._copyTimer) {
        clearTimeout(buttonEl._copyTimer);
      }
      buttonEl.textContent = "Copiado";
      showToast("Copiado al portapapeles.", "ok", 2200);
      buttonEl._copyTimer = setTimeout(() => {
        buttonEl.textContent = buttonEl.dataset.originalLabel || buttonEl.textContent;
        delete buttonEl.dataset.originalLabel;
        buttonEl._copyTimer = null;
      }, 1600);
    } catch {
      showToast("No se pudo copiar automáticamente.", "danger");
    }
  }

  function goBack() {
    if (state.resultOrigin === "battery") {
      state.selectedResultId = null;
      els.resultView.hidden = true;
      openBatteryView(state.batteryOrigin);
      return;
    }
    if (state.resultOrigin === "compare") {
      state.selectedResultId = null;
      els.resultView.hidden = true;
      if (state.compareIds.length >= 2) {
        openCompareView(state.compareOrigin);
      } else {
        switchMode("catalog");
      }
      return;
    }
    if (state.resultOrigin === "catalog") {
      state.selectedResultId = null;
      els.resultView.hidden = true;
      switchMode("catalog");
      return;
    }

    if (state.history.length === 0) {
      resetAll();
      return;
    }
    const popped = state.history.pop();
    if (popped.stepId === "enfoque") {
      state.track = null;
    }
    state.selectedResultId = null;
    renderWizardStep();
  }

  function resetAll() {
    state.history = [];
    state.track = null;
    state.selectedResultId = null;
    switchMode("wizard");
  }

  function handleJsonUpload(event) {
    const file = event.target.files?.[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = () => {
      try {
        const parsed = JSON.parse(String(reader.result));
        if (!parsed.instruments || typeof parsed.instruments !== "object") {
          throw new Error("El JSON debe incluir la propiedad 'instruments'.");
        }
        catalog = parsed;
        catalog.source = file.name;
        catalog.total = Object.keys(catalog.instruments).length;

        // Depurar IDs guardados que no existan en el catálogo cargado
        state.compareIds = state.compareIds.filter((id) => Boolean(catalog.instruments[id]));
        state.batteries.forEach((b) => {
          b.ids = sanitizeInstrumentIds(b.ids);
        });
        state.batteryIds = getActiveBattery().ids;
        saveStoredCompareIds();
        saveStoredBatteryIds();

        renderNotice();
        populateCatalogFilters();
        renderCompareTray();
        renderBatteryHeaderCount();
        renderStatsView();
        resetAll();
      } catch (err) {
        showToast(`Error al leer JSON: ${err.message}`, "danger", 4500);
      } finally {
        event.target.value = "";
      }
    };
    reader.readAsText(file);
  }

  // --- BÚSQUEDA RÁPIDA GLOBAL (CTRL+K / /) ---
  function getQuickSearchActions() {
    return [];
  }

  function scoreInstrumentQuickSearch(inst, rawNorm, searchGroups) {
    const sigla = normalizeText(inst.sigla);
    const id = normalizeText(inst.id);
    const nombre = normalizeText(inst.nombre);
    const constructo = normalizeText(inst.constructo);
    const dominio = normalizeText(inst.dominio);
    const haystack = normalizeText(
      [
        inst.id,
        inst.sigla,
        inst.nombre,
        inst.constructo,
        inst.dominio,
        inst.autores,
        inst.adaptacionPeru,
        inst.baremos,
        inst.rangoEdad,
        inst.observaciones
      ].join(" ")
    );

    const match = haystackMatchesSearchGroups(haystack, searchGroups);
    if (!match.matched) return -1;

    let score = 10 + match.exactCount * 8 + match.synonymHits * 3;
    if (sigla === rawNorm || id === rawNorm) score += 100;
    else if (sigla.startsWith(rawNorm) || id.startsWith(rawNorm)) score += 60;
    else if (sigla.includes(rawNorm)) score += 35;

    if (nombre.includes(rawNorm)) score += 25;
    if (constructo.includes(rawNorm)) score += 18;
    if (dominio.includes(rawNorm)) score += 12;
    if (inst.vigenciaBucket === "vigente") score += 4;
    return score;
  }

  function renderQuickSearchResults() {
    if (!els.quickSearchResults || !els.quickSearchInput) return;
    const raw = els.quickSearchInput.value.trim();
    const rawNorm = normalizeText(raw);
    const { groups: searchGroups, usedSynonyms } = parseSearchGroups(raw);
    const actions = getQuickSearchActions();
    const flatItems = [];

    els.quickSearchResults.innerHTML = "";

    const matchedActions =
      searchGroups.length === 0
        ? actions
        : actions.filter((a) => {
            const hay = normalizeText(`${a.title} ${a.sub} ${a.keywords}`);
            return haystackMatchesSearchGroups(hay, searchGroups).matched;
          });

    let matchedInstruments = [];
    let recentInstruments = [];
    if (searchGroups.length > 0) {
      matchedInstruments = allInstruments()
        .map((inst) => ({ inst, score: scoreInstrumentQuickSearch(inst, rawNorm, searchGroups) }))
        .filter((x) => x.score > 0)
        .sort((a, b) => b.score - a.score || a.inst.sigla.localeCompare(b.inst.sigla, "es"))
        .slice(0, 12)
        .map((x) => x.inst);
    } else {
      recentInstruments = (state.recentIds || [])
        .map((id) => catalog.instruments[id])
        .filter(Boolean)
        .slice(0, 5);
      const recentSet = new Set(recentInstruments.map((i) => i.id));
      matchedInstruments = allInstruments()
        .filter((i) => ["P037", "P038", "P215", "P223", "P250", "P241"].includes(i.id) && !recentSet.has(i.id))
        .slice(0, 6);
    }

    if (els.quickSearchMeta) {
      if (searchGroups.length === 0) {
        els.quickSearchMeta.textContent = `Catálogo de ${allInstruments().length} pruebas · Busca por sigla, síntoma o caso (↑ ↓ y Enter).`;
      } else {
        const synNote = usedSynonyms ? " · incluye sinónimos clínicos" : "";
        els.quickSearchMeta.textContent = `${matchedInstruments.length} ${matchedInstruments.length === 1 ? "instrumento" : "instrumentos"} para "${raw}"${synNote}.`;
      }
    }

    function appendSection(heading, entries) {
      if (entries.length === 0) return;
      const label = document.createElement("div");
      label.className = "qs-section-label";
      label.textContent = heading;
      els.quickSearchResults.appendChild(label);

      entries.forEach((entry) => {
        const idx = flatItems.length;
        flatItems.push(entry);

        const btn = document.createElement("button");
        btn.type = "button";
        btn.className = "qs-item" + (idx === state.quickSearchIndex ? " active" : "");
        btn.setAttribute("role", "option");
        btn.setAttribute("aria-selected", String(idx === state.quickSearchIndex));
        btn.dataset.qsIndex = String(idx);

        const left = document.createElement("div");
        left.className = "qs-item-left";

        if (entry.domain) {
          const iconMeta = getDomainIconMeta(entry.domain);
          const ico = document.createElement("span");
          ico.className = `domain-icon-badge domain-icon-sm qs-domain-icon tone-${iconMeta.tone}`;
          ico.setAttribute("aria-hidden", "true");
          ico.innerHTML = `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.85" stroke-linecap="round" stroke-linejoin="round">${iconMeta.svg}</svg>`;
          left.appendChild(ico);
        }

        const main = document.createElement("div");
        main.className = "qs-item-main";
        const t = document.createElement("span");
        t.className = "qs-item-title";
        t.textContent = entry.title;
        const s = document.createElement("span");
        s.className = "qs-item-sub";
        s.textContent = entry.sub;
        main.append(t, s);
        left.appendChild(main);

        const right = document.createElement("div");
        right.className = "qs-item-right";
        const pill = document.createElement("span");
        pill.className = entry.pillClass || "mini-tag";
        pill.textContent = entry.badge;
        right.appendChild(pill);

        btn.append(left, right);
        btn.addEventListener("mouseenter", () => {
          state.quickSearchIndex = idx;
          syncQuickSearchActiveItem();
        });
        btn.addEventListener("click", () => {
          closeQuickSearch();
          entry.run();
        });
        els.quickSearchResults.appendChild(btn);
      });
    }

    const toInstEntry = (inst) => {
      const sem = getSemaphore(inst, "aplicativo");
      return {
        kind: "instrument",
        domain: inst.dominio,
        title: `${inst.sigla} — ${inst.nombre}`,
        sub: `${inst.id} · ${inst.dominio} · ${inst.tiempo} min · ${inst.constructo}`,
        badge: sem.shortLabel,
        pillClass: sem.pillClass,
        run: () => {
          activateCatalogTabVisual();
          showResult(inst, allInstruments(), "catalog");
        }
      };
    };

    const instEntries = matchedInstruments.map(toInstEntry);
    const recentEntries = recentInstruments.map(toInstEntry);

    if (searchGroups.length > 0) {
      appendSection("Instrumentos", instEntries);
      appendSection("Accesos rápidos", matchedActions);
    } else {
      appendSection("Vistas recientemente", recentEntries);
      appendSection("Accesos rápidos", matchedActions);
      appendSection("Destacados del catálogo", instEntries);
    }

    state.quickSearchItems = flatItems;
    if (flatItems.length === 0) {
      const empty = document.createElement("div");
      empty.className = "qs-empty";
      empty.textContent = `Sin coincidencias para "${raw}". Prueba con otra sigla, constructo o ciudad.`;
      els.quickSearchResults.appendChild(empty);
      state.quickSearchIndex = 0;
    } else if (state.quickSearchIndex >= flatItems.length) {
      state.quickSearchIndex = 0;
      syncQuickSearchActiveItem();
    }
  }

  function syncQuickSearchActiveItem() {
    if (!els.quickSearchResults) return;
    const nodes = els.quickSearchResults.querySelectorAll(".qs-item");
    nodes.forEach((node, idx) => {
      const isAct = idx === state.quickSearchIndex;
      node.classList.toggle("active", isAct);
      node.setAttribute("aria-selected", String(isAct));
      if (isAct) {
        node.scrollIntoView({ block: "nearest" });
      }
    });
  }

  function openQuickSearch() {
    if (!els.quickSearchModal || !els.quickSearchInput) return;
    state.quickSearchOpen = true;
    state.quickSearchIndex = 0;
    els.quickSearchModal.hidden = false;
    els.quickSearchInput.value = "";
    renderQuickSearchResults();
    setTimeout(() => els.quickSearchInput.focus(), 10);
  }

  function closeQuickSearch() {
    if (!els.quickSearchModal) return;
    state.quickSearchOpen = false;
    els.quickSearchModal.hidden = true;
  }

  // --- PWA / MODO OFFLINE ---
  let deferredInstallPrompt = null;

  function syncOnlineBadge() {
    if (!els.offlineBadge) return;
    els.offlineBadge.hidden = navigator.onLine !== false;
  }

  function initPwaSupport() {
    syncOnlineBadge();
    window.addEventListener("online", syncOnlineBadge);
    window.addEventListener("offline", syncOnlineBadge);

    window.addEventListener("beforeinstallprompt", (e) => {
      e.preventDefault();
      deferredInstallPrompt = e;
      if (els.pwaInstallBtn) els.pwaInstallBtn.hidden = false;
    });

    window.addEventListener("appinstalled", () => {
      deferredInstallPrompt = null;
      if (els.pwaInstallBtn) els.pwaInstallBtn.hidden = true;
    });

    if (els.pwaInstallBtn) {
      els.pwaInstallBtn.addEventListener("click", async () => {
        if (!deferredInstallPrompt) return;
        deferredInstallPrompt.prompt();
        try {
          await deferredInstallPrompt.userChoice;
        } catch {
          // Ignore dismissed prompt
        }
        deferredInstallPrompt = null;
        els.pwaInstallBtn.hidden = true;
      });
    }

    if (
      "serviceWorker" in navigator &&
      (window.location.protocol === "https:" || window.location.hostname === "localhost")
    ) {
      window.addEventListener("load", () => {
        navigator.serviceWorker.register("./sw.js").catch(() => {
          // Fail silently if blocked by browser policy
        });
      });
    }
  }

  // Listeners
  if (els.themeToggleBtn) {
    els.themeToggleBtn.addEventListener("click", toggleTheme);
  }
  if (els.quickSearchBtn) {
    els.quickSearchBtn.addEventListener("click", openQuickSearch);
  }
  if (els.quickSearchBackdrop) {
    els.quickSearchBackdrop.addEventListener("click", closeQuickSearch);
  }
  if (els.quickSearchCloseBtn) {
    els.quickSearchCloseBtn.addEventListener("click", closeQuickSearch);
  }
  if (els.quickSearchInput) {
    els.quickSearchInput.addEventListener("input", () => {
      state.quickSearchIndex = 0;
      renderQuickSearchResults();
    });
    els.quickSearchInput.addEventListener("keydown", (e) => {
      if (e.key === "Escape") {
        e.preventDefault();
        closeQuickSearch();
      } else if (e.key === "ArrowDown") {
        e.preventDefault();
        if (state.quickSearchItems.length > 0) {
          state.quickSearchIndex = (state.quickSearchIndex + 1) % state.quickSearchItems.length;
          syncQuickSearchActiveItem();
        }
      } else if (e.key === "ArrowUp") {
        e.preventDefault();
        if (state.quickSearchItems.length > 0) {
          state.quickSearchIndex =
            (state.quickSearchIndex - 1 + state.quickSearchItems.length) %
            state.quickSearchItems.length;
          syncQuickSearchActiveItem();
        }
      } else if (e.key === "Enter") {
        e.preventDefault();
        const item = state.quickSearchItems[state.quickSearchIndex];
        if (item) {
          closeQuickSearch();
          item.run();
        }
      }
    });
  }

  if (els.toggleFiltersBtn && els.filtersCollapseWrap) {
    els.toggleFiltersBtn.addEventListener("click", () => {
      const open = els.filtersCollapseWrap.classList.toggle("is-open");
      els.toggleFiltersBtn.setAttribute("aria-expanded", String(open));
    });
  }
  if (els.viewCardsBtn) {
    els.viewCardsBtn.addEventListener("click", () => setCatalogViewMode("cards"));
  }
  if (els.viewTableBtn) {
    els.viewTableBtn.addEventListener("click", () => setCatalogViewMode("table"));
  }

  els.tabWizard.addEventListener("click", () => switchMode("wizard"));
  els.tabCatalog.addEventListener("click", () => switchMode("catalog"));
  els.tabStats.addEventListener("click", () => switchMode("stats"));
  if (els.tabTools) els.tabTools.addEventListener("click", () => switchMode("tools"));

  els.searchInput.addEventListener("input", (e) => {
    state.catalogFilters.search = e.target.value;
    state.catalogLimit = CATALOG_PAGE_SIZE;
    renderCatalogGrid();
  });

  [
    ["filterDominio", "dominio"],
    ["filterUso", "uso"],
    ["filterEdad", "edad"],
    ["filterPermiso", "permiso"],
    ["filterSemaforo", "semaforo"],
    ["filterNivel", "nivel"],
    ["filterTiempo", "tiempo"],
    ["filterPerfil", "perfil"],
    ["filterRevision", "revision"],
    ["filterContexto", "contexto"],
    ["filterRegion", "region"],
    ["filterEnlace", "enlace"],
    ["sortCatalog", "sort"]
  ].forEach(([elKey, filterKey]) => {
    els[elKey].addEventListener("change", (e) => {
      state.catalogFilters[filterKey] = e.target.value;
      state.catalogLimit = CATALOG_PAGE_SIZE;
      renderCatalogGrid();
    });
  });

  els.clearFiltersBtn.addEventListener("click", () => {
    resetCatalogFilters();
    renderCatalogGrid();
  });

  els.copyCatalogLinkBtn.addEventListener("click", () => {
    copyTextWithFeedback(els.copyCatalogLinkBtn, buildShareUrl(getCatalogUrlParams()));
  });

  document.addEventListener("keydown", (e) => {
    if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === "k") {
      e.preventDefault();
      if (state.quickSearchOpen) closeQuickSearch();
      else openQuickSearch();
      return;
    }

    if (e.key === "Escape" && state.quickSearchOpen) {
      e.preventDefault();
      closeQuickSearch();
      return;
    }

    if (state.quickSearchOpen) return;
    if (e.ctrlKey || e.metaKey || e.altKey) return;
    const tag = e.target && e.target.tagName;
    if (tag === "INPUT" || tag === "TEXTAREA" || tag === "SELECT" || (e.target && e.target.isContentEditable)) {
      return;
    }

    if (e.key === "/") {
      e.preventDefault();
      openQuickSearch();
      return;
    }

    if (state.mode === "wizard" && !els.wizardView.hidden && !els.questionView.hidden) {
      const idx = Number(e.key) - 1;
      if (Number.isInteger(idx) && idx >= 0 && idx < 9) {
        const btn = els.optionsContainer.querySelectorAll(".option-btn")[idx];
        if (btn) btn.click();
      }
    }
  });

  els.backBtn.addEventListener("click", goBack);
  els.resultBackBtn.addEventListener("click", goBack);
  if (els.resultTabs) {
    els.resultTabs.addEventListener("click", (e) => {
      const tabBtn = e.target.closest("[data-result-tab]");
      if (tabBtn) {
        setResultTab(tabBtn.dataset.resultTab);
      }
    });
  }
  els.resetBtn.addEventListener("click", resetAll);
  els.restartResultBtn.addEventListener("click", resetAll);

  els.copyCitationBtn.addEventListener("click", () => {
    const inst = catalog.instruments[els.copyCitationBtn.dataset.instrumentId];
    if (inst) copyTextWithFeedback(els.copyCitationBtn, buildThesisParagraph(inst));
  });

  els.copyRequestEmailBtn.addEventListener("click", () => {
    const inst = catalog.instruments[els.copyRequestEmailBtn.dataset.instrumentId];
    if (inst) copyTextWithFeedback(els.copyRequestEmailBtn, buildPermissionEmail(inst));
  });

  els.copySummaryBtn.addEventListener("click", () => {
    const inst = catalog.instruments[els.copySummaryBtn.dataset.instrumentId];
    if (!inst) return;
    const pathLines = state.history.map((h, i) => `${i + 1}. ${h.question} -> ${h.option.label}`);
    const text = [
      `RECOMENDACIÓN (${inst.id}): ${inst.nombre} (${inst.sigla})`,
      `Dominio: ${inst.dominio} | Uso: ${inst.uso}`,
      `Constructo: ${inst.constructo}`,
      `Edad: ${inst.rangoEdad} | Ítems: ${inst.numItems} | Tiempo: ${inst.tiempo} min | Nivel: ${inst.nivel}`,
      `Licencia: ${inst.licencia} (${inst.estado})`,
      `Adaptación Perú: ${inst.adaptacionPeru}`,
      `Confiabilidad: ${inst.confiabilidad}`,
      `Validez: ${inst.validez}`,
      `Baremos: ${inst.baremos} [${inst.vigencia}]`,
      `Revisiones / Metaanálisis: ${inst.revisionesMeta ? inst.revisionesMeta.resumen : "No especificado"}`,
      `Observaciones: ${inst.observaciones}`,
      ...(pathLines.length ? ["", "Criterios seleccionados:", ...pathLines] : [])
    ].join("\n");
    copyTextWithFeedback(els.copySummaryBtn, text);
  });

  els.copyApaBtn.addEventListener("click", () => {
    const inst = catalog.instruments[els.copyApaBtn.dataset.instrumentId];
    if (inst) copyTextWithFeedback(els.copyApaBtn, buildApa7Reference(inst));
  });

  els.copyResultBibtexBtn.addEventListener("click", () => {
    const inst = catalog.instruments[els.copyResultBibtexBtn.dataset.instrumentId];
    if (inst) copyTextWithFeedback(els.copyResultBibtexBtn, buildBibtexEntry(inst));
  });

  els.downloadResultRisBtn.addEventListener("click", () => {
    const inst = catalog.instruments[els.downloadResultRisBtn.dataset.instrumentId];
    if (!inst) return;
    const slug = normalizeText(inst.sigla || inst.id).replace(/[^a-z0-9]+/g, "_");
    downloadTextFile(
      buildRisEntry(inst) + "\r\n",
      `${inst.id}_${slug}.ris`,
      "application/x-research-info-systems;charset=utf-8;"
    );
  });

  els.batteryHeaderBtn.addEventListener("click", () => openBatteryView());
  els.batteryBackBtn.addEventListener("click", closeBatteryView);
  els.batteryResultBtn.addEventListener("click", () => {
    const id = els.batteryResultBtn.dataset.instrumentId;
    if (id) toggleBattery(id);
  });

  if (els.batterySelect) {
    els.batterySelect.addEventListener("change", (e) => {
      if (e.target.value) selectBattery(e.target.value);
    });
  }
  if (els.newBatteryBtn) {
    els.newBatteryBtn.addEventListener("click", () => {
      openBatteryModal({
        mode: "input",
        icon: "plus",
        title: "Nueva batería",
        subtitle: "Organiza los instrumentos de tu tesis, caso o protocolo",
        initialValue: "",
        placeholder: "Ej. Tesis Maestría, Evaluación Clínica",
        hint: "Puedes agregar pruebas después desde el catálogo o las fichas.",
        confirmLabel: "Crear batería",
        onConfirm: (rawValue) => {
          const clean = String(rawValue || "").trim();
          if (clean) createBattery(clean, []);
        }
      });
    });
  }
  if (els.renameBatteryBtn) {
    els.renameBatteryBtn.addEventListener("click", renameActiveBattery);
  }
  if (els.deleteBatteryBtn) {
    els.deleteBatteryBtn.addEventListener("click", deleteActiveBattery);
  }

  if (els.batteryModalForm) {
    els.batteryModalForm.addEventListener("submit", (e) => {
      e.preventDefault();
      const cb = batteryModalOnConfirm;
      const val = els.batteryModalInput ? els.batteryModalInput.value : "";
      closeBatteryModal();
      if (cb) cb(val);
    });
  }
  if (els.batteryModalInput) {
    els.batteryModalInput.addEventListener("input", updateBatteryModalCount);
  }
  if (els.batteryModalClearBtn) {
    els.batteryModalClearBtn.addEventListener("click", () => {
      if (!els.batteryModalInput) return;
      els.batteryModalInput.value = "";
      updateBatteryModalCount();
      els.batteryModalInput.focus();
    });
  }
  [els.batteryModalBackdrop, els.batteryModalCloseBtn, els.batteryModalCancelBtn].forEach((el) => {
    if (el) el.addEventListener("click", closeBatteryModal);
  });
  document.addEventListener("keydown", (e) => {
    if (e.key === "Escape" && els.batteryModal && !els.batteryModal.hidden) {
      e.preventDefault();
      closeBatteryModal();
    }
  });

  if (els.toggleThesisBuilderBtn) {
    els.toggleThesisBuilderBtn.addEventListener("click", () => {
      if (state.batteryIds.length === 0) {
        showToast("Agrega al menos un instrumento a la batería (o carga una plantilla) para generar la sección APA 7.", "warn");
        return;
      }
      state.thesisPanelOpen = !state.thesisPanelOpen;
      const items = state.batteryIds.map((id) => catalog.instruments[id]).filter(Boolean);
      renderThesisBuilder(items);
    });
  }

  [els.thesisTitleInput, els.thesisPopulationInput].forEach((inp) => {
    if (inp) {
      inp.addEventListener("input", () => {
        const items = state.batteryIds.map((id) => catalog.instruments[id]).filter(Boolean);
        renderThesisBuilder(items);
      });
    }
  });
  [els.thesisIncludeTable, els.thesisIncludeRefs].forEach((chk) => {
    if (chk) {
      chk.addEventListener("change", () => {
        const items = state.batteryIds.map((id) => catalog.instruments[id]).filter(Boolean);
        renderThesisBuilder(items);
      });
    }
  });

  if (els.copyBatteryThesisBtn) {
    els.copyBatteryThesisBtn.addEventListener("click", () => {
      const items = state.batteryIds.map((id) => catalog.instruments[id]).filter(Boolean);
      if (items.length === 0) return;
      copyTextWithFeedback(els.copyBatteryThesisBtn, buildBatteryThesisPlainText(items));
    });
  }
  if (els.exportBatteryWordBtn) {
    els.exportBatteryWordBtn.addEventListener("click", () => {
      const items = state.batteryIds.map((id) => catalog.instruments[id]).filter(Boolean);
      if (items.length === 0) {
        showToast("No hay instrumentos en tu batería para exportar a Word.", "warn");
        return;
      }
      const active = getActiveBattery();
      const slug =
        normalizeText(active.name)
          .replace(/[^a-z0-9]+/g, "_")
          .replace(/^_|_$/g, "") || "mi_bateria";
      downloadTextFile(
        "\uFEFF" + buildBatteryThesisWordHtml(items),
        `${slug}_instrumentos_apa7.doc`,
        "application/msword;charset=utf-8;"
      );
    });
  }

  els.copyBatteryLinkBtn.addEventListener("click", () => {
    if (state.batteryIds.length === 0) {
      showToast("Agrega al menos una prueba a tu batería para compartir el enlace.", "warn");
      return;
    }
    const active = getActiveBattery();
    const params = { battery: state.batteryIds.join(",") };
    if (active.name && active.name !== DEFAULT_BATTERY_NAME) {
      params.bname = active.name;
    }
    copyTextWithFeedback(els.copyBatteryLinkBtn, buildShareUrl(params));
  });
  els.exportBatteryRisBtn.addEventListener("click", () => {
    const items = state.batteryIds.map((id) => catalog.instruments[id]).filter(Boolean);
    if (items.length === 0) {
      showToast("No hay instrumentos en tu batería para exportar.", "warn");
      return;
    }
    const content = items.map(buildRisEntry).join("\r\n\r\n") + "\r\n";
    downloadTextFile(
      content,
      "mi_bateria_pruebas_peru.ris",
      "application/x-research-info-systems;charset=utf-8;"
    );
  });
  els.exportBatteryBibtexBtn.addEventListener("click", () => {
    const items = state.batteryIds.map((id) => catalog.instruments[id]).filter(Boolean);
    if (items.length === 0) {
      showToast("No hay instrumentos en tu batería para exportar.", "warn");
      return;
    }
    const content = items.map(buildBibtexEntry).join("\n\n") + "\n";
    downloadTextFile(
      content,
      "mi_bateria_pruebas_peru.bib",
      "application/x-bibtex;charset=utf-8;"
    );
  });
  els.copyRepoCitationBtn.addEventListener("click", () => {
    const year = new Date().getFullYear();
    const total = allInstruments().length;
    const cite = `KhipuPsi — Repositorio de Pruebas Psicológicas (Perú) (${year}). Selector interactivo de ${total} instrumentos con evidencia psicométrica en población peruana (v3.0). GitHub Pages. https://littlebeunique.github.io/repositorio-de-pruebas-psicologicas/`;
    copyTextWithFeedback(els.copyRepoCitationBtn, cite);
  });

  if (els.printResultBtn) {
    els.printResultBtn.addEventListener("click", () => {
      document.querySelectorAll(".export-dropdown[open]").forEach((d) => d.removeAttribute("open"));
      window.print();
    });
  }

  if (els.exportBatteriesBackupBtn) {
    els.exportBatteriesBackupBtn.addEventListener("click", () => {
      document.querySelectorAll(".export-dropdown[open]").forEach((d) => d.removeAttribute("open"));
      exportBatteriesBackup();
    });
  }
  if (els.importBatteriesBackupBtn && els.importBatteriesFileInput) {
    els.importBatteriesBackupBtn.addEventListener("click", () => {
      document.querySelectorAll(".export-dropdown[open]").forEach((d) => d.removeAttribute("open"));
      els.importBatteriesFileInput.click();
    });
    els.importBatteriesFileInput.addEventListener("change", (e) => {
      const file = e.target.files && e.target.files[0];
      if (file) importBatteriesBackup(file);
      e.target.value = "";
    });
  }

  if (els.toggleProtocolBuilderBtn && els.protocolBuilderPanel) {
    els.toggleProtocolBuilderBtn.addEventListener("click", () => {
      state.protocolBuilderOpen = !state.protocolBuilderOpen;
      els.protocolBuilderPanel.hidden = !state.protocolBuilderOpen;
      els.toggleProtocolBuilderBtn.setAttribute("aria-expanded", String(state.protocolBuilderOpen));
      els.toggleProtocolBuilderBtn.classList.toggle("btn-compare-active", state.protocolBuilderOpen);
      if (state.protocolBuilderOpen) {
        populateProtocolBuilderDomains();
        renderProtocolBuilder();
      }
    });
  }

  [els.protoDomainSelect, els.protoAgeSelect, els.protoMaxTimeSelect, els.protoStrictCheck].forEach((ctrl) => {
    if (ctrl) {
      ctrl.addEventListener("change", () => {
        if (state.protocolBuilderOpen) renderProtocolBuilder();
      });
    }
  });

  if (els.saveGeneratedProtocolBtn) {
    els.saveGeneratedProtocolBtn.addEventListener("click", () => {
      const ids = state.generatedProtocolIds || [];
      if (ids.length === 0) {
        showToast("No hay pruebas sugeridas para guardar.", "warn");
        return;
      }
      const domLabel = (els.protoDomainSelect && els.protoDomainSelect.value) || "Tamizaje general";
      const ageOpt =
        els.protoAgeSelect && els.protoAgeSelect.selectedOptions[0]
          ? els.protoAgeSelect.selectedOptions[0].textContent
          : "";
      const name =
        els.protoAgeSelect && els.protoAgeSelect.value
          ? `Protocolo ${domLabel} (${ageOpt})`
          : `Protocolo ${domLabel}`;
      createBattery(name, ids);
      state.protocolBuilderOpen = false;
      if (els.protocolBuilderPanel) els.protocolBuilderPanel.hidden = true;
      if (els.toggleProtocolBuilderBtn) {
        els.toggleProtocolBuilderBtn.setAttribute("aria-expanded", "false");
        els.toggleProtocolBuilderBtn.classList.remove("btn-compare-active");
      }
      showToast(`Protocolo guardado con ${ids.length} instrumentos.`, "ok");
    });
  }

  els.clearBatteryBtn.addEventListener("click", () => {
    state.batteryIds = [];
    saveStoredBatteryIds();
    renderBatteryHeaderCount();
    syncBatteryUrl();
    renderBatteryView();
    if (!els.catalogView.hidden) renderCatalogGrid();
  });
  els.copyBatteryBtn.addEventListener("click", () => {
    const items = state.batteryIds.map((id) => catalog.instruments[id]).filter(Boolean);
    if (items.length > 0) copyTextWithFeedback(els.copyBatteryBtn, buildBatterySummaryText(items));
  });
  els.printBatteryBtn.addEventListener("click", () => {
    document.querySelectorAll(".export-dropdown[open]").forEach((d) => d.removeAttribute("open"));
    window.print();
  });

  els.compareResultBtn.addEventListener("click", () => {
    const id = els.compareResultBtn.dataset.instrumentId;
    if (id) toggleCompare(id);
  });

  els.copyLinkBtn.addEventListener("click", () => {
    const id = els.copyLinkBtn.dataset.instrumentId;
    if (id) copyTextWithFeedback(els.copyLinkBtn, buildShareUrl({ id }));
  });

  els.compareOpenBtn.addEventListener("click", () => openCompareView());
  if (els.compareDiffToggleBtn) {
    els.compareDiffToggleBtn.addEventListener("click", () => {
      state.compareHighlightDiffs = !state.compareHighlightDiffs;
      renderCompareTable();
    });
  }
  els.compareClearBtn.addEventListener("click", clearCompare);
  els.clearCompareViewBtn.addEventListener("click", clearCompare);
  els.compareBackBtn.addEventListener("click", closeCompareView);

  els.compareAddSelect.addEventListener("change", (e) => {
    const id = e.target.value;
    if (id) {
      toggleCompare(id);
      e.target.value = "";
    }
  });

  els.copyCompareLinkBtn.addEventListener("click", () => {
    if (state.compareIds.length >= 2) {
      copyTextWithFeedback(
        els.copyCompareLinkBtn,
        buildShareUrl({ compare: state.compareIds.join(",") })
      );
    }
  });

  els.copyCompareTextBtn.addEventListener("click", () => {
    const items = state.compareIds.map((id) => catalog.instruments[id]).filter(Boolean);
    if (items.length >= 2) {
      copyTextWithFeedback(els.copyCompareTextBtn, buildCompareText(items));
    }
  });

  els.jsonUpload.addEventListener("change", handleJsonUpload);

  if (els.peruNationalBtn) {
    els.peruNationalBtn.addEventListener("click", () => {
      applyStatsFilter("region", "__nacional__");
    });
  }

  // --- MODO 4: HERRAMIENTAS PRÁCTICAS (v57) ---
  const CUTOFF_TOOLS = {
    phq9: {
      id: "P037",
      max: 27,
      defaultVal: 10,
      hasItem9: true,
      evaluate: (v, item9) => {
        let label = "Mínima (0–4)";
        let tone = "is-ok";
        let text = "Sin sintomatología depresiva clínicamente significativa en el tamizaje.";
        if (v >= 20) {
          label = "Severa (20–27)";
          tone = "is-danger";
          text = "Sintomatología depresiva severa. Se recomienda evaluación clínica prioritaria e intervención especializada.";
        } else if (v >= 15) {
          label = "Moderadamente severa (15–19)";
          tone = "is-danger";
          text = "Alta probabilidad de episodio depresivo; amerita evaluación clínica completa y plan terapéutico.";
        } else if (v >= 10) {
          label = "Moderada (10–14)";
          tone = "is-warn";
          text = "Punto de corte estándar en tamizaje (≥ 10): confirmar mediante entrevista clínica estructurada.";
        } else if (v >= 5) {
          label = "Leve (5–9)";
          tone = "is-warn";
          text = "Síntomas leves; se sugiere seguimiento, psicoeducación y reevaluación.";
        }
        const alertNote = item9
          ? "Alerta crítica (Ítem 9 ≥ 1): activar de inmediato protocolo de evaluación y manejo de riesgo suicida, independientemente del puntaje total."
          : "";
        return { label, tone, text, alertNote };
      }
    },
    gad7: {
      id: "P038",
      max: 21,
      defaultVal: 10,
      hasItem9: false,
      evaluate: (v) => {
        if (v >= 15) {
          return {
            label: "Ansiedad severa (15–21)",
            tone: "is-danger",
            text: "Alta probabilidad de trastorno de ansiedad generalizada; se recomienda evaluación clínica y derivación."
          };
        }
        if (v >= 10) {
          return {
            label: "Ansiedad moderada (10–14)",
            tone: "is-warn",
            text: "Punto de corte clínico estándar (≥ 10): ampliar evaluación diagnóstica y explorar deterioro funcional."
          };
        }
        if (v >= 5) {
          return {
            label: "Ansiedad leve (5–9)",
            tone: "is-warn",
            text: "Sintomatología ansiosa leve; útil para monitoreo preventivo y estrategias de regulación."
          };
        }
        return {
          label: "Ansiedad mínima (0–4)",
          tone: "is-ok",
          text: "Nivel de ansiedad dentro del rango esperado en tamizaje general."
        };
      }
    },
    who5: {
      id: "P043",
      max: 25,
      defaultVal: 14,
      hasItem9: false,
      evaluate: (v) => {
        const pct = v * 4;
        if (v < 13) {
          return {
            label: `Bienestar bajo (${pct}%)`,
            tone: "is-warn",
            text: "Puntaje bruto < 13 (< 52%): indicador de malestar subjetivo; se recomienda aplicar tamizaje de depresión (p. ej. PHQ-9)."
          };
        }
        return {
          label: `Bienestar adecuado (${pct}%)`,
          tone: "is-ok",
          text: "Por encima del umbral de referencia (≥ 13 / 52%). Sugiere bienestar psicológico subjetivo conservado."
        };
      }
    },
    pss10: {
      id: "P042",
      max: 40,
      defaultVal: 18,
      hasItem9: false,
      evaluate: (v) => {
        if (v >= 27) {
          return {
            label: "Estrés percibido alto (27–40)",
            tone: "is-danger",
            text: "Percepción elevada de sobrecarga y baja sensación de control durante el último mes."
          };
        }
        if (v >= 14) {
          return {
            label: "Estrés percibido moderado (14–26)",
            tone: "is-warn",
            text: "Nivel moderado de estrés percibido; valorar factores estresores y recursos de afrontamiento."
          };
        }
        return {
          label: "Estrés percibido bajo (0–13)",
          tone: "is-ok",
          text: "Nivel bajo de estrés percibido en referencia a rangos orientativos internacionales."
        };
      }
    },
    auditc: {
      id: "P088",
      max: 12,
      defaultVal: 4,
      hasItem9: false,
      evaluate: (v) => {
        if (v >= 8) {
          return {
            label: "Riesgo alto / probable dependencia (8–12)",
            tone: "is-danger",
            text: "Consumo de alto riesgo. Se recomienda aplicar AUDIT completo y valoración clínica especializada."
          };
        }
        if (v >= 4) {
          return {
            label: "Tamizaje positivo de consumo de riesgo (4–7)",
            tone: "is-warn",
            text: "Punto de corte orientativo ≥ 4 en varones (≥ 3 en mujeres): explorar patrón de consumo e intervención breve."
          };
        }
        if (v === 3) {
          return {
            label: "Zona límite (3)",
            tone: "is-warn",
            text: "Positivo en el punto de corte habitual para mujeres (≥ 3); bajo riesgo orientativo en varones."
          };
        }
        return {
          label: "Bajo riesgo (0–2)",
          tone: "is-ok",
          text: "Consumo por debajo del umbral de tamizaje de riesgo."
        };
      }
    }
  };

  function getActiveBatteryMetrics() {
    const items = state.batteryIds.map((id) => catalog.instruments[id]).filter(Boolean);
    const totalMin = items.reduce((sum, p) => sum + parseMinutes(p.tiempo), 0);
    const itemSummary = summarizeBatteryItems(items);
    const totalItems = items.reduce((sum, p) => sum + (parseItems(p.numItems) || 0), 0);
    return { items, totalMin, totalItems, itemLabel: itemSummary.label };
  }

  function renderSampleCalculator() {
    if (!els.samplePopN || !els.sampleOutN || !els.sampleFatigueBox) return;
    const N = Math.max(0, Number(els.samplePopN.value) || 0);
    const z = Number((els.sampleConf && els.sampleConf.value) || 1.96);
    const e = Number((els.sampleError && els.sampleError.value) || 0.05);
    const drop = Math.min(50, Math.max(0, Number(els.sampleDrop && els.sampleDrop.value) || 0)) / 100;
    const items = Math.max(1, Number(els.sampleItems && els.sampleItems.value) || 1);
    const mins = Math.max(1, Number(els.sampleMins && els.sampleMins.value) || 1);

    const p = 0.5;
    const n0 = (z * z * p * (1 - p)) / (e * e);
    const nBase = Math.ceil(N > 0 ? n0 / (1 + (n0 - 1) / N) : n0);
    const nAdj = Math.ceil(nBase / (1 - drop));

    els.sampleOutN.textContent = String(nAdj);
    if (els.sampleOutBase) {
      els.sampleOutBase.textContent = `Base sin pérdida: ${nBase}${N > 0 ? ` (N = ${N})` : " (población infinita)"}`;
    }
    if (els.sampleOutPsi) {
      els.sampleOutPsi.textContent = `${items * 5} – ${items * 10}`;
    }

    const totalFieldMin = mins + 4; // +4 min por consentimiento y ficha sociodemográfica
    let tone = "is-ok";
    let badgeText = `Fatiga baja (~${totalFieldMin} min en campo)`;
    let desc = "Duración cómoda (incluyendo ~4 min de consentimiento y datos sociodemográficos). Ideal para alta tasa de respuesta.";
    if (totalFieldMin > 40 || items > 120) {
      tone = "is-danger";
      badgeText = `Riesgo alto de fatiga (~${totalFieldMin} min · ${items} ítems)`;
      desc = "Batería extensa: considera dividir en 2 sesiones o reemplazar escalas largas por versiones breves para evitar abandono y sesgo de respuesta.";
    } else if (totalFieldMin > 25 || items > 75) {
      tone = "is-warn";
      badgeText = `Fatiga moderada (~${totalFieldMin} min · ${items} ítems)`;
      desc = "Duración aceptable para aplicación presencial; en encuestas digitales conviene vigilar el % de abandono.";
    }

    els.sampleFatigueBox.innerHTML = "";
    const pill = document.createElement("span");
    pill.className = `tool-status-pill ${tone}`;
    pill.textContent = badgeText;
    const txt = document.createElement("div");
    txt.textContent = desc;
    els.sampleFatigueBox.append(pill, txt);
  }

  function syncSampleFromActiveBattery(silent = false) {
    const m = getActiveBatteryMetrics();
    if (m.items.length === 0) {
      if (!silent) showToast("Tu batería activa está vacía. Agrega pruebas primero o ingresa valores manuales.", "warn");
      return;
    }
    if (els.sampleItems && m.totalItems > 0) els.sampleItems.value = String(m.totalItems);
    if (els.sampleMins && m.totalMin > 0) els.sampleMins.value = String(m.totalMin);
    renderSampleCalculator();
    if (!silent) {
      showToast(`Datos cargados de «${getActiveBattery().name}» (${m.items.length} pruebas).`, "ok");
    }
  }

  function renderCutoffCalculator(resetDefault = false) {
    if (!els.cutoffTestSelect || !els.cutoffScoreRange || !els.cutoffScoreNum || !els.cutoffResultBox) return;
    const key = els.cutoffTestSelect.value || "phq9";
    const def = CUTOFF_TOOLS[key] || CUTOFF_TOOLS.phq9;

    els.cutoffScoreRange.max = String(def.max);
    els.cutoffScoreNum.max = String(def.max);

    let val = resetDefault ? def.defaultVal : Number(els.cutoffScoreNum.value);
    if (Number.isNaN(val)) val = def.defaultVal;
    val = Math.max(0, Math.min(def.max, Math.round(val)));

    els.cutoffScoreRange.value = String(val);
    els.cutoffScoreNum.value = String(val);

    if (els.cutoffPhq9Item9Wrap) {
      els.cutoffPhq9Item9Wrap.hidden = !def.hasItem9;
    }

    const item9Flag = Boolean(def.hasItem9 && els.cutoffPhq9Item9Check && els.cutoffPhq9Item9Check.checked);
    const res = def.evaluate(val, item9Flag);

    els.cutoffResultBox.innerHTML = "";
    const pill = document.createElement("span");
    pill.className = `tool-status-pill ${res.tone}`;
    pill.textContent = res.label;
    const body = document.createElement("div");
    body.textContent = res.text;
    els.cutoffResultBox.append(pill, body);

    if (res.alertNote) {
      const alertDiv = document.createElement("div");
      alertDiv.className = "tool-alert-note";
      alertDiv.textContent = res.alertNote;
      els.cutoffResultBox.appendChild(alertDiv);
    }
  }

  function syncConsentFromActiveBattery(silent = false) {
    if (!els.consentInstrumentsInput) return;
    const m = getActiveBatteryMetrics();
    if (m.items.length === 0) {
      if (!silent) showToast("Tu batería activa está vacía. Puedes escribir los instrumentos manualmente.", "warn");
      return;
    }
    const listStr = m.items.map((p) => p.sigla).join(", ");
    const timeStr = m.totalMin > 0 ? ` (~${m.totalMin} minutos en total)` : "";
    els.consentInstrumentsInput.value = `${listStr}${timeStr}`;
    renderConsentGenerator();
    if (!silent) {
      showToast(`Instrumentos cargados desde «${getActiveBattery().name}».`, "ok");
    }
  }

  function buildConsentModel() {
    const title =
      (els.consentTitleInput && els.consentTitleInput.value.trim()) ||
      "[Título del estudio o proyecto de investigación]";
    const institution =
      (els.consentInstitutionInput && els.consentInstitutionInput.value.trim()) ||
      "[Facultad / Universidad o Institución en Perú]";
    const researcher =
      (els.consentResearcherInput && els.consentResearcherInput.value.trim()) ||
      "[Nombre del investigador(a) y correo de contacto]";
    const type = (els.consentTypeSelect && els.consentTypeSelect.value) || "adulto";
    const instruments =
      (els.consentInstrumentsInput && els.consentInstrumentsInput.value.trim()) ||
      "PHQ-9, GAD-7 y WHO-5 (~10 minutos en total)";

    const isMinor = type === "menor";
    const heading = isMinor
      ? "CONSENTIMIENTO INFORMADO PARA PADRES / APODERADOS Y ASENTIMIENTO DEL MENOR"
      : "CONSENTIMIENTO INFORMADO PARA PARTICIPANTES";

    const paragraphs = [
      `Estudio: ${title}.`,
      `Institución responsable: ${institution}. Investigador(a) y contacto: ${researcher}.`,
      isMinor
        ? `Propósito y procedimiento: Se invita a su menor hijo(a) o representado(a) a participar de forma voluntaria respondiendo los siguientes instrumentos psicológicos: ${instruments}.`
        : `Propósito y procedimiento: Se le invita a participar de forma voluntaria en este estudio respondiendo los siguientes instrumentos psicológicos: ${instruments}.`,
      "Confidencialidad y protección de datos (Perú): Toda la información recopilada será estrictamente confidencial y utilizada únicamente con fines académicos y/o de investigación, conforme a la Ley N.° 29733 (Ley de Protección de Datos Personales del Perú) y su Reglamento. Los resultados se reportarán de manera agregada sin identificar a ningún participante.",
      "Voluntariedad y riesgos: La participación es completamente voluntaria y no conlleva riesgo físico ni perjuicio académico, laboral o clínico. Puede omitir cualquier pregunta o retirarse en cualquier momento sin dar explicaciones.",
      isMinor
        ? "Declaración: Declaro haber leído la información, haber resuelto mis dudas y autorizo voluntariamente la participación de mi menor hijo(a) / representado(a). Asimismo, el/la menor manifiesta su asentimiento libre para participar."
        : "Declaración: Declaro haber leído la información presentada, comprender el propósito del estudio y aceptar voluntariamente mi participación."
    ];

    return { heading, paragraphs, isMinor, title };
  }

  function buildConsentPlainText() {
    const m = buildConsentModel();
    const signature = m.isMinor
      ? "\nFirma del padre/madre/apoderado: _____________________   DNI: ____________\nAsentimiento del menor (nombre/iniciales): _____________________   Fecha: ____/____/20__"
      : "\nFirma del participante: _____________________   Fecha: ____/____/20__";
    return `${m.heading}\n\n${m.paragraphs.join("\n\n")}\n${signature}`;
  }

  function buildConsentWordHtml() {
    const m = buildConsentModel();
    const sigHtml = m.isMinor
      ? `<p style="margin-top:26pt;">Firma del padre / madre / apoderado: ___________________________ &nbsp;&nbsp; DNI: ______________</p>
         <p style="margin-top:16pt;">Asentimiento del menor: ________________________________________ &nbsp;&nbsp; Fecha: ____/____/20__</p>`
      : `<p style="margin-top:26pt;">Firma del participante: ________________________________________ &nbsp;&nbsp; Fecha: ____/____/20__</p>`;
    return `<!DOCTYPE html>
<html lang="es"><head><meta charset="UTF-8"><title>${escapeHtml(m.heading)}</title>
<style>body{font-family:"Times New Roman",serif;font-size:12pt;line-height:1.6;color:#111;margin:2.5cm;}h1{font-size:13pt;text-align:center;margin-bottom:16pt;}p{text-align:justify;margin:0 0 10pt;}</style>
</head><body>
<h1>${escapeHtml(m.heading)}</h1>
${m.paragraphs.map((p) => `<p>${escapeHtml(p)}</p>`).join("\n")}
${sigHtml}
</body></html>`;
  }

  function renderConsentGenerator() {
    if (!els.consentPreviewBox) return;
    const m = buildConsentModel();
    els.consentPreviewBox.innerHTML = "";
    const h4 = document.createElement("h4");
    h4.textContent = m.heading;
    els.consentPreviewBox.appendChild(h4);
    m.paragraphs.forEach((pText) => {
      const p = document.createElement("p");
      p.textContent = pText;
      els.consentPreviewBox.appendChild(p);
    });
  }

  function renderToolsView() {
    const m = getActiveBatteryMetrics();
    if (m.items.length > 0 && els.consentInstrumentsInput && !els.consentInstrumentsInput.value.trim()) {
      syncConsentFromActiveBattery(true);
    }
    if (m.items.length > 0 && els.sampleItems && els.sampleItems.dataset.userEdited !== "1") {
      syncSampleFromActiveBattery(true);
    }
    renderSampleCalculator();
    renderCutoffCalculator(false);
    renderConsentGenerator();
  }

  if (els.sampleSyncBatteryBtn) {
    els.sampleSyncBatteryBtn.addEventListener("click", () => syncSampleFromActiveBattery(false));
  }
  [els.samplePopN, els.sampleConf, els.sampleError, els.sampleDrop, els.sampleItems, els.sampleMins].forEach((el) => {
    if (el) {
      el.addEventListener("input", () => {
        if (el === els.sampleItems || el === els.sampleMins) {
          els.sampleItems.dataset.userEdited = "1";
        }
        renderSampleCalculator();
      });
    }
  });

  if (els.cutoffTestSelect) {
    els.cutoffTestSelect.addEventListener("change", () => renderCutoffCalculator(true));
  }
  if (els.cutoffScoreRange) {
    els.cutoffScoreRange.addEventListener("input", () => {
      if (els.cutoffScoreNum) els.cutoffScoreNum.value = els.cutoffScoreRange.value;
      renderCutoffCalculator(false);
    });
  }
  if (els.cutoffScoreNum) {
    els.cutoffScoreNum.addEventListener("input", () => {
      if (els.cutoffScoreRange) els.cutoffScoreRange.value = els.cutoffScoreNum.value;
      renderCutoffCalculator(false);
    });
  }
  if (els.cutoffPhq9Item9Check) {
    els.cutoffPhq9Item9Check.addEventListener("change", () => renderCutoffCalculator(false));
  }
  if (els.cutoffOpenResultBtn) {
    els.cutoffOpenResultBtn.addEventListener("click", () => {
      const key = (els.cutoffTestSelect && els.cutoffTestSelect.value) || "phq9";
      const def = CUTOFF_TOOLS[key] || CUTOFF_TOOLS.phq9;
      const inst = catalog.instruments[def.id];
      if (inst) {
        activateCatalogTabVisual();
        showResult(inst, allInstruments(), "catalog");
      }
    });
  }

  // --- PILOTO (rama prueba-piloto): APLICADOR INTERACTIVO EXCLUSIVO BIS-11 (P176) ---
  const BIS11_OPTIONS = [
    { label: "Raramente o nunca", short: "Raramente / nunca", value: 1 },
    { label: "Ocasionalmente", short: "Ocasionalmente", value: 2 },
    { label: "A menudo", short: "A menudo", value: 3 },
    { label: "Siempre o casi siempre", short: "Siempre / casi siempre", value: 4 }
  ];

  const BIS11_SUBSCALES = [
    {
      key: "atencional",
      label: "Impulsividad Atencional",
      min: 8,
      max: 32,
      refMean: 16.7,
      refSd: 4.1,
      highCut: 21,
      lowCut: 12,
      desc: "Dificultad para sostener la atención, tendencia a la distracción e inestabilidad cognitiva."
    },
    {
      key: "motora",
      label: "Impulsividad Motora",
      min: 11,
      max: 44,
      refMean: 22.0,
      refSd: 4.0,
      highCut: 26,
      lowCut: 17,
      desc: "Tendencia a actuar de forma súbita sin medir consecuencias y dificultad para sostener rutinas."
    },
    {
      key: "no_planeada",
      label: "Impulsividad No Planeada",
      min: 11,
      max: 44,
      refMean: 23.6,
      refSd: 4.9,
      highCut: 29,
      lowCut: 18,
      desc: "Baja orientación a la planificación futura, menor autocontrol y preferencia por lo inmediato."
    }
  ];

  const BIS11_FIRST_ORDER = [
    { key: "atencion", label: "Atención", parent: "Atencional", min: 5, max: 20 },
    { key: "inestabilidad", label: "Inestabilidad cognitiva", parent: "Atencional", min: 3, max: 12 },
    { key: "motora", label: "Motora", parent: "Motora", min: 7, max: 28 },
    { key: "perseverancia", label: "Perseverancia", parent: "Motora", min: 4, max: 16 },
    { key: "autocontrol", label: "Autocontrol", parent: "No Planeada", min: 6, max: 24 },
    { key: "complejidad", label: "Complejidad cognitiva", parent: "No Planeada", min: 5, max: 20 }
  ];

  const BIS11_ITEMS = [
    { num: 1, text: "Planifico mis tareas con cuidado.", reverse: true, subscale: "no_planeada", firstOrder: "autocontrol" },
    { num: 2, text: "Hago las cosas sin pensarlas.", reverse: false, subscale: "motora", firstOrder: "motora" },
    { num: 3, text: "Tomo decisiones rápidamente.", reverse: false, subscale: "motora", firstOrder: "motora" },
    { num: 4, text: "Soy despreocupado(a) y me tomo las cosas a la ligera.", reverse: false, subscale: "motora", firstOrder: "motora" },
    { num: 5, text: "No presto atención.", reverse: false, subscale: "atencional", firstOrder: "atencion" },
    { num: 6, text: "Mis pensamientos van muy rápido (tengo pensamientos acelerados).", reverse: false, subscale: "atencional", firstOrder: "inestabilidad" },
    { num: 7, text: "Planifico mis viajes con bastante anticipación.", reverse: true, subscale: "no_planeada", firstOrder: "autocontrol" },
    { num: 8, text: "Tengo autocontrol (me controlo bien).", reverse: true, subscale: "no_planeada", firstOrder: "autocontrol" },
    { num: 9, text: "Me concentro con facilidad.", reverse: true, subscale: "atencional", firstOrder: "atencion" },
    { num: 10, text: "Ahorro dinero con regularidad.", reverse: true, subscale: "no_planeada", firstOrder: "complejidad" },
    { num: 11, text: "Me muevo inquieto(a) en obras de teatro, charlas o conferencias.", reverse: false, subscale: "atencional", firstOrder: "atencion" },
    { num: 12, text: "Pienso las cosas con cuidado.", reverse: true, subscale: "no_planeada", firstOrder: "autocontrol" },
    { num: 13, text: "Planifico para tener estabilidad laboral o económica.", reverse: true, subscale: "no_planeada", firstOrder: "autocontrol" },
    { num: 14, text: "Digo las cosas sin pensarlas.", reverse: false, subscale: "no_planeada", firstOrder: "autocontrol" },
    { num: 15, text: "Me gusta pensar sobre problemas complejos.", reverse: true, subscale: "no_planeada", firstOrder: "complejidad" },
    { num: 16, text: "Cambio de trabajo con frecuencia.", reverse: false, subscale: "motora", firstOrder: "perseverancia" },
    { num: 17, text: "Actúo por impulso.", reverse: false, subscale: "motora", firstOrder: "motora" },
    { num: 18, text: "Me aburro con facilidad al resolver problemas que requieren pensar.", reverse: false, subscale: "no_planeada", firstOrder: "complejidad" },
    { num: 19, text: "Actúo impulsivamente en el momento (sin premeditación).", reverse: false, subscale: "motora", firstOrder: "motora" },
    { num: 20, text: "Soy constante y ordenado(a) al pensar.", reverse: true, subscale: "atencional", firstOrder: "atencion" },
    { num: 21, text: "Cambio de vivienda o lugar de residencia con frecuencia.", reverse: false, subscale: "motora", firstOrder: "perseverancia" },
    { num: 22, text: "Compro cosas por impulso.", reverse: false, subscale: "motora", firstOrder: "motora" },
    { num: 23, text: "Solo puedo pensar en una cosa a la vez.", reverse: false, subscale: "motora", firstOrder: "perseverancia" },
    { num: 24, text: "Cambio frecuentemente de pasatiempos o aficiones.", reverse: false, subscale: "atencional", firstOrder: "inestabilidad" },
    { num: 25, text: "Gasto o me endeudo más de lo que gano.", reverse: false, subscale: "motora", firstOrder: "motora" },
    { num: 26, text: "A menudo tengo pensamientos ajenos o distractores cuando estoy pensando.", reverse: false, subscale: "atencional", firstOrder: "inestabilidad" },
    { num: 27, text: "Me interesa más el presente que el futuro.", reverse: false, subscale: "no_planeada", firstOrder: "complejidad" },
    { num: 28, text: "Me siento inquieto(a) en el cine, teatro o conferencias.", reverse: false, subscale: "atencional", firstOrder: "atencion" },
    { num: 29, text: "Me gustan los acertijos o rompecabezas mentales.", reverse: true, subscale: "no_planeada", firstOrder: "complejidad" },
    { num: 30, text: "Pienso en el futuro (me oriento hacia el futuro).", reverse: true, subscale: "motora", firstOrder: "perseverancia" }
  ];

  const INTERACTIVE_TESTS = {
    P176: {
      id: "P176",
      sigla: "BIS-11",
      minScore: 30,
      maxScore: 120,
      blockSize: 5,
      reverseCount: 11,
      consigna:
        "Las personas son diferentes en cuanto a la forma en que se comportan y piensan en distintas situaciones. Esta escala evalúa algunas de las formas en que usted actúa y piensa habitualmente. No se detenga demasiado tiempo en ninguna afirmación: responda de manera rápida y honesta.",
      sourceNote:
        "Clave psicométrica oficial de Patton, Stanford & Barratt (1995) y bandas referenciales internacionales de Stanford et al. (2009; n = 1,577). Los 11 ítems inversos (1, 7, 8, 9, 10, 12, 13, 15, 20, 29 y 30) se recodifican automáticamente (5 − respuesta).",
      options: BIS11_OPTIONS,
      subscales: BIS11_SUBSCALES,
      firstOrder: BIS11_FIRST_ORDER,
      items: BIS11_ITEMS
    }
  };

  function getInteractiveTest(instId) {
    return (instId && INTERACTIVE_TESTS[instId]) || null;
  }

  const testRunnerState = {
    instId: null,
    phase: "intro", // "intro" | "apply" | "result"
    layout: "blocks", // "blocks" | "single"
    page: 0,
    answers: []
  };

  function computeBis11Profile(spec, rawAnswers) {
    const scoredItems = spec.items.map((item, idx) => {
      const raw = Number(rawAnswers[idx]) || 1;
      const scored = item.reverse ? 5 - raw : raw;
      const opt = spec.options.find((o) => o.value === raw);
      return { ...item, raw, scored, rawLabel: opt ? opt.label : String(raw) };
    });

    const total = scoredItems.reduce((acc, it) => acc + it.scored, 0);

    let totalBand = {
      label: "Rango normativo esperado (52–71)",
      tone: "is-ok",
      text: "Puntaje global dentro de los límites normativos de referencia en población adulta (Stanford et al., 2009; media ~62.3 ± 10.3)."
    };
    if (total >= 72) {
      totalBand = {
        label: "Impulsividad elevada (≥ 72)",
        tone: "is-danger",
        text: "Puntaje por encima del umbral referencial (≥ 72; Stanford et al., 2009). Sugiere una tendencia marcada a la conducta impulsiva que conviene explorar en entrevista clínica y contrastar con baremos locales."
      };
    } else if (total < 52) {
      totalBand = {
        label: "Control elevado / baja impulsividad (30–51)",
        tone: "is-warn",
        text: "Puntaje por debajo del rango normativo habitual (< 52; Stanford et al., 2009). Indica un estilo altamente controlado o reflexivo; en contexto clínico conviene explorar posible rigidez o sobreinhibición."
      };
    }

    const subscales = spec.subscales.map((sub) => {
      const score = scoredItems
        .filter((it) => it.subscale === sub.key)
        .reduce((acc, it) => acc + it.scored, 0);
      const pct = Math.round(((score - sub.min) / (sub.max - sub.min)) * 100);
      const refPct = Math.round(((sub.refMean - sub.min) / (sub.max - sub.min)) * 100);
      let level = "Normativo";
      let tone = "is-ok";
      if (score >= sub.highCut) {
        level = "Elevado";
        tone = "is-danger";
      } else if (score <= sub.lowCut) {
        level = "Bajo";
        tone = "is-warn";
      }
      return { ...sub, score, pct, refPct, level, tone };
    });

    const firstOrder = spec.firstOrder.map((fo) => {
      const score = scoredItems
        .filter((it) => it.firstOrder === fo.key)
        .reduce((acc, it) => acc + it.scored, 0);
      return { ...fo, score };
    });

    return { total, totalBand, subscales, firstOrder, scoredItems };
  }

  function buildBis11ReportText(inst, spec, profile) {
    const lines = [
      `KhipuPsi (Piloto) — Informe Psicométrico Orientativo: ${inst.sigla}`,
      `Instrumento: ${inst.nombre} (${inst.id})`,
      `Puntaje Total BIS-11: ${profile.total} / ${spec.maxScore} (rango ${spec.minScore}–${spec.maxScore})`,
      `Banda referencial (Stanford et al., 2009): ${profile.totalBand.label}`,
      "",
      "Subescalas de 2.º orden (Patton, Stanford & Barratt, 1995):"
    ];
    profile.subscales.forEach((s) => {
      lines.push(`- ${s.label}: ${s.score} / ${s.max} [${s.level}] (ref. media ${s.refMean} ± ${s.refSd})`);
    });
    lines.push("", "Factores de 1.º orden:");
    profile.firstOrder.forEach((f) => {
      lines.push(`- ${f.label} (${f.parent}): ${f.score} / ${f.max}`);
    });
    lines.push(
      "",
      "Clave aplicada: 11 ítems inversos recodificados automáticamente (5 − respuesta): 1, 7, 8, 9, 10, 12, 13, 15, 20, 29, 30.",
      "Nota ética: Resultado de apoyo orientativo calculado localmente sin persistencia de datos. No constituye diagnóstico clínico; contrastar con entrevista clínica y baremos locales peruanos."
    );
    return lines.join("\n");
  }

  function buildBis11Csv(profile) {
    const header = "item,subescala_2do_orden,factor_1er_orden,clave,respuesta_bruta_1a4,etiqueta_respuesta,puntaje_corregido";
    const rows = profile.scoredItems.map((it) => {
      const safeLabel = `"${String(it.rawLabel).replace(/"/g, '""')}"`;
      return [
        it.num,
        it.subscale,
        it.firstOrder,
        it.reverse ? "inverso" : "directo",
        it.raw,
        safeLabel,
        it.scored
      ].join(",");
    });
    return [header, ...rows].join("\n");
  }

  function buildBis11PrintableHtml(inst, spec, profile) {
    const nowStr = new Date().toLocaleString("es-PE", {
      dateStyle: "long",
      timeStyle: "short"
    });
    const normPos = Math.max(0, Math.min(100, ((profile.total - spec.minScore) / (spec.maxScore - spec.minScore)) * 100));
    const subLabelMap = {
      atencional: "Atencional",
      motora: "Motora",
      no_planeada: "No Planeada"
    };
    const toneColors = {
      "is-ok": { bg: "#ecfdf5", fg: "#047857", border: "#10b981", bar: "#059669" },
      "is-warn": { bg: "#fffbeb", fg: "#b45309", border: "#f59e0b", bar: "#d97706" },
      "is-danger": { bg: "#fef2f2", fg: "#dc2626", border: "#ef4444", bar: "#dc2626" }
    };
    const mainC = toneColors[profile.totalBand.tone] || toneColors["is-ok"];

    const subHtml = profile.subscales
      .map((s) => {
        const c = toneColors[s.tone] || toneColors["is-ok"];
        return `<div class="sub-card">
          <div class="sub-top">
            <strong>${escapeHtml(s.label)}</strong>
            <span><strong>${s.score} / ${s.max}</strong> <span class="badge" style="background:${c.bg};color:${c.fg};border-color:${c.border}">${escapeHtml(s.level)}</span></span>
          </div>
          <div class="bar-track">
            <div class="bar-fill" style="width:${Math.max(4, s.pct)}%;background:${c.bar}"></div>
            <span class="ref-pin" style="left:${s.refPct}%"></span>
          </div>
          <p class="sub-desc">${escapeHtml(s.desc)} (Rango ${s.min}–${s.max} · Media ref. ${s.refMean} ± ${s.refSd}).</p>
        </div>`;
      })
      .join("");

    const foHtml = profile.firstOrder
      .map(
        (f) => `<div class="fo-box"><small>${escapeHtml(f.label)} · ${escapeHtml(f.parent)}</small><strong>${f.score} / ${f.max}</strong></div>`
      )
      .join("");

    const rowsHtml = profile.scoredItems
      .map(
        (it) => `<tr>
          <td><strong>${it.num}</strong></td>
          <td>${escapeHtml(it.text)}</td>
          <td>${subLabelMap[it.subscale] || it.subscale}</td>
          <td>${it.raw}</td>
          <td>${it.reverse ? '<span class="inv">Inverso (5−r)</span>' : "Directo"}</td>
          <td><strong>${it.scored}</strong></td>
        </tr>`
      )
      .join("");

    return `<!DOCTYPE html>
<html lang="es">
<head>
  <meta charset="UTF-8" />
  <title>Informe BIS-11 — KhipuPsi</title>
  <style>
    * { box-sizing: border-box; -webkit-print-color-adjust: exact !important; print-color-adjust: exact !important; }
    body { margin: 0; font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, Inter, sans-serif; color: #18212f; background: #ffffff; padding: 24px 28px; line-height: 1.45; }
    .toolbar { display: flex; justify-content: space-between; align-items: center; gap: 12px; padding: 10px 14px; margin-bottom: 18px; border-radius: 12px; background: #eef2ff; border: 1px solid #c7d2fe; font-size: 13px; }
    .toolbar button { font: inherit; font-weight: 700; padding: 7px 14px; border-radius: 999px; border: 0; background: #4f46e5; color: #fff; cursor: pointer; }
    .page { max-width: 780px; margin: 0 auto; }
    .header { display: flex; justify-content: space-between; align-items: flex-start; border-bottom: 2px solid #4f46e5; padding-bottom: 12px; margin-bottom: 16px; gap: 12px; }
    .brand { font-size: 12px; font-weight: 800; color: #4f46e5; text-transform: uppercase; letter-spacing: 0.06em; }
    h1 { margin: 3px 0 2px; font-size: 20px; letter-spacing: -0.02em; }
    .meta { margin: 0; font-size: 12px; color: #5a6577; }
    .hero { display: flex; align-items: center; gap: 16px; padding: 14px 16px; border-radius: 14px; border: 1px solid #e2e8f0; background: #f8fafc; margin-bottom: 14px; }
    .ring { width: 78px; height: 78px; border-radius: 50%; flex-shrink: 0; display: flex; flex-direction: column; align-items: center; justify-content: center; border: 3px solid ${mainC.border}; background: ${mainC.bg}; }
    .ring b { font-size: 24px; line-height: 1; }
    .ring small { font-size: 10px; color: #5a6577; font-weight: 700; margin-top: 2px; }
    .badge { display: inline-block; padding: 2px 9px; border-radius: 999px; font-size: 11px; font-weight: 700; border: 1px solid transparent; }
    .norm-box { padding: 12px 14px; border-radius: 12px; border: 1px solid #e2e8f0; margin-bottom: 14px; }
    .norm-head { display: flex; justify-content: space-between; font-size: 11.5px; font-weight: 700; color: #475569; margin-bottom: 8px; }
    .norm-track { position: relative; height: 13px; border-radius: 999px; background: linear-gradient(90deg, #d1fae5 0%, #d1fae5 24.4%, #e0e7ff 24.4%, #e0e7ff 46.7%, #fee2e2 46.7%, #fecaca 100%); border: 1px solid #cbd5e1; }
    .norm-marker { position: absolute; top: 50%; width: 14px; height: 14px; border-radius: 50%; background: #4f46e5; border: 2px solid #fff; transform: translate(-50%, -50%); }
    .norm-ticks { display: flex; justify-content: space-between; margin-top: 5px; font-size: 10.5px; color: #64748b; }
    h2 { margin: 14px 0 8px; font-size: 12px; text-transform: uppercase; letter-spacing: 0.05em; color: #475569; }
    .sub-card { padding: 10px 12px; border-radius: 12px; border: 1px solid #e2e8f0; margin-bottom: 8px; }
    .sub-top { display: flex; justify-content: space-between; align-items: center; font-size: 13px; margin-bottom: 6px; }
    .bar-track { position: relative; height: 8px; border-radius: 999px; background: #e2e8f0; margin-bottom: 6px; }
    .bar-fill { height: 100%; border-radius: 999px; }
    .ref-pin { position: absolute; top: -3px; bottom: -3px; width: 2px; background: #1e293b; }
    .sub-desc { margin: 0; font-size: 11px; color: #475569; }
    .fo-grid { display: grid; grid-template-columns: repeat(3, 1fr); gap: 8px; margin-bottom: 14px; }
    .fo-box { padding: 8px 10px; border-radius: 10px; border: 1px solid #e2e8f0; background: #f8fafc; }
    .fo-box small { display: block; font-size: 10px; color: #64748b; font-weight: 700; }
    .fo-box strong { font-size: 13px; }
    .ethics { padding: 10px 12px; border-radius: 10px; background: #eef2ff; border: 1px solid #c7d2fe; font-size: 11px; color: #334155; margin-bottom: 14px; }
    .page-break { page-break-before: always; }
    table { width: 100%; border-collapse: collapse; font-size: 10.5px; }
    th, td { padding: 4px 6px; border-bottom: 1px solid #e2e8f0; text-align: left; }
    th { font-size: 9.5px; text-transform: uppercase; color: #475569; background: #f8fafc; }
    .inv { padding: 1px 5px; border-radius: 4px; font-size: 9.5px; font-weight: 700; background: #fef3c7; color: #92400e; }
    @media print {
      body { padding: 0; }
      .toolbar { display: none !important; }
    }
  </style>
</head>
<body>
  <div class="page">
    <div class="toolbar">
      <span>Vista lista para guardar como <strong>PDF</strong> (elige «Guardar como PDF» en el destino de impresión).</span>
      <button type="button" onclick="window.print()">Guardar como PDF / Imprimir</button>
    </div>

    <div class="header">
      <div>
        <div class="brand">KhipuPsi · Informe Psicométrico Orientativo (Piloto)</div>
        <h1>${escapeHtml(inst.nombre)} (${escapeHtml(inst.sigla)})</h1>
        <p class="meta">Código catálogo: ${escapeHtml(inst.id)} · Aplicación local sin almacenamiento de datos</p>
      </div>
      <div class="meta" style="text-align:right"><strong>Fecha:</strong><br/>${escapeHtml(nowStr)}</div>
    </div>

    <div class="hero">
      <div class="ring"><b>${profile.total}</b><small>rango 30–120</small></div>
      <div>
        <span class="badge" style="background:${mainC.bg};color:${mainC.fg};border-color:${mainC.border}">${escapeHtml(profile.totalBand.label)}</span>
        <p style="margin:6px 0 0;font-size:12.5px">${escapeHtml(profile.totalBand.text)}</p>
      </div>
    </div>

    <div class="norm-box">
      <div class="norm-head"><span>Posición en escala continua BIS-11 (Stanford et al., 2009)</span><span>Puntaje: ${profile.total}</span></div>
      <div class="norm-track"><div class="norm-marker" style="left:${normPos.toFixed(1)}%"></div></div>
      <div class="norm-ticks"><span>30 · Control elevado</span><span>52 – 71 · Rango normativo</span><span>72 – 120 · Elevada</span></div>
    </div>

    <h2>Perfil por subescalas de 2.º orden (línea vertical = media de referencia)</h2>
    ${subHtml}

    <h2>Desglose en 6 factores de 1.º orden (Patton et al., 1995)</h2>
    <div class="fo-grid">${foHtml}</div>

    <div class="ethics">
      <strong>Nota metodológica y ética:</strong> ${escapeHtml(spec.sourceNote)} Este documento es únicamente orientativo, no constituye diagnóstico clínico y debe interpretarse junto con entrevista clínica y baremos locales peruanos.
    </div>

    <div class="page-break">
      <h2>Auditoría de respuestas y corrección (30 ítems · 11 ítems inversos recodificados)</h2>
      <table>
        <thead><tr><th>#</th><th>Ítem</th><th>Subescala</th><th>Resp.</th><th>Clave</th><th>Pto.</th></tr></thead>
        <tbody>${rowsHtml}</tbody>
      </table>
    </div>
  </div>
</body>
</html>`;
  }

  function openBis11PdfReport(inst, spec, profile) {
    const html = buildBis11PrintableHtml(inst, spec, profile);
    const win = window.open("", "_blank", "width=860,height=920");
    if (win) {
      win.document.open();
      win.document.write(html);
      win.document.close();
      win.focus();
      setTimeout(() => {
        try {
          win.print();
        } catch (_err) {
          // El usuario puede usar el botón manual en la ventana abierta
        }
      }, 280);
      showToast("Informe listo para guardar en PDF.", "ok");
    } else {
      downloadTextFile(html, "KhipuPsi_Informe_BIS11_PDF.html", "text/html;charset=utf-8;");
      showToast("Tu navegador bloqueó la ventana emergente: descargamos el informe imprimible (ábrelo y guarda como PDF).", "warn");
    }
  }

  function countAnswered() {
    return testRunnerState.answers.filter((v) => v !== null && v !== undefined).length;
  }

  function findFirstUnansweredIndex(total) {
    for (let i = 0; i < total; i += 1) {
      if (testRunnerState.answers[i] === null || testRunnerState.answers[i] === undefined) {
        return i;
      }
    }
    return -1;
  }

  function openTestRunner(instId) {
    const spec = getInteractiveTest(instId);
    const inst = catalog.instruments[instId];
    if (!spec || !inst || !els.testRunnerModal) return;

    testRunnerState.instId = instId;
    testRunnerState.phase = "intro";
    testRunnerState.layout = window.innerWidth <= 640 ? "single" : "blocks";
    testRunnerState.page = 0;
    testRunnerState.answers = new Array(spec.items.length).fill(null);

    const iconMeta = getDomainIconMeta(inst.dominio);
    if (els.testRunnerIcon) {
      els.testRunnerIcon.className = `domain-icon-badge domain-icon-sm tone-${iconMeta.tone}`;
      els.testRunnerIcon.innerHTML = `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.85" stroke-linecap="round" stroke-linejoin="round">${iconMeta.svg}</svg>`;
    }
    if (els.testRunnerTitle) {
      els.testRunnerTitle.textContent = `${inst.sigla} · Escala de Impulsividad de Barratt`;
    }
    if (els.testRunnerSubtitle) {
      els.testRunnerSubtitle.textContent = `Evaluación multidimensional de apoyo clínico · ${spec.items.length} ítems · 3 subescalas`;
    }

    els.testRunnerModal.hidden = false;
    renderTestRunner();
    if (els.testRunnerCloseBtn) els.testRunnerCloseBtn.focus();
  }

  function closeTestRunner() {
    if (!els.testRunnerModal) return;
    els.testRunnerModal.hidden = true;
    testRunnerState.answers = [];
  }

  function setRunnerLayout(newLayout) {
    const spec = getInteractiveTest(testRunnerState.instId);
    if (!spec || testRunnerState.layout === newLayout) return;
    if (newLayout === "blocks") {
      testRunnerState.page = Math.floor(testRunnerState.page / spec.blockSize);
    } else {
      testRunnerState.page = testRunnerState.page * spec.blockSize;
    }
    testRunnerState.layout = newLayout;
    renderTestRunner();
  }

  function jumpToItemIndex(itemIdx) {
    const spec = getInteractiveTest(testRunnerState.instId);
    if (!spec) return;
    testRunnerState.phase = "apply";
    testRunnerState.page =
      testRunnerState.layout === "blocks" ? Math.floor(itemIdx / spec.blockSize) : itemIdx;
    renderTestRunner();
  }

  function tryFinishTestRunner() {
    const spec = getInteractiveTest(testRunnerState.instId);
    if (!spec) return;
    const missingIdx = findFirstUnansweredIndex(spec.items.length);
    if (missingIdx !== -1) {
      showToast(`Falta responder el ítem ${missingIdx + 1}. Te llevamos a él para completar los 30 ítems.`, "warn");
      jumpToItemIndex(missingIdx);
      return;
    }
    testRunnerState.phase = "result";
    renderTestRunner();
    if (els.testRunnerBody) els.testRunnerBody.scrollTop = 0;
  }

  function renderTestRunner() {
    const spec = getInteractiveTest(testRunnerState.instId);
    const inst = catalog.instruments[testRunnerState.instId];
    if (!spec || !inst || !els.testRunnerBody) return;

    const totalItems = spec.items.length;
    const answered = countAnswered();
    const totalBlocks = Math.ceil(totalItems / spec.blockSize);
    els.testRunnerBody.innerHTML = "";

    // FASE 1: ENCUADRE E INSTRUCCIONES
    if (testRunnerState.phase === "intro") {
      const wrap = document.createElement("div");
      wrap.className = "tr-intro-wrap";

      const quote = document.createElement("div");
      quote.className = "tr-intro-quote";
      quote.innerHTML = `<strong>Consigna estándar de aplicación</strong>${escapeHtml(spec.consigna)}`;

      const kpis = document.createElement("div");
      kpis.className = "tr-intro-kpis";
      [
        ["Extensión", "30 ítems"],
        ["Dimensiones", "3 subescalas"],
        ["Clave inversa", "11 ítems (R)"],
        ["Duración aprox.", "5–8 min"]
      ].forEach(([lbl, val]) => {
        const tile = document.createElement("div");
        tile.className = "tr-intro-kpi";
        tile.innerHTML = `<small>${lbl}</small><strong>${val}</strong>`;
        kpis.appendChild(tile);
      });

      const modeSection = document.createElement("div");
      const modeLabel = document.createElement("p");
      modeLabel.className = "tr-mode-section-label";
      modeLabel.textContent = "Elige cómo prefieres responder (puedes cambiarlo en cualquier momento):";

      const modeGrid = document.createElement("div");
      modeGrid.className = "tr-mode-grid";

      [
        {
          id: "blocks",
          title: "Modo Hoja · Bloques de 5 ítems",
          desc: "Vista de protocolo clínico (6 bloques × 5 ítems). Más rápida para escritorio."
        },
        {
          id: "single",
          title: "Modo Guiado · 1 ítem a la vez",
          desc: "Enfoque total en cada afirmación con atajos de teclado 1–4. Ideal para celular."
        }
      ].forEach((m) => {
        const card = document.createElement("button");
        card.type = "button";
        card.className = `tr-mode-card${testRunnerState.layout === m.id ? " is-active" : ""}`;
        card.innerHTML = `<strong>${escapeHtml(m.title)}</strong><span>${escapeHtml(m.desc)}</span>`;
        card.addEventListener("click", () => {
          testRunnerState.layout = m.id;
          renderTestRunner();
        });
        modeGrid.appendChild(card);
      });

      modeSection.append(modeLabel, modeGrid);

      const ctaRow = document.createElement("div");
      ctaRow.className = "tr-intro-cta";
      const note = document.createElement("span");
      note.className = "tr-kbd-tip";
      note.style.margin = "0";
      note.textContent = "Sin claves visibles durante la aplicación para evitar sesgo de respuesta.";

      const startBtn = document.createElement("button");
      startBtn.type = "button";
      startBtn.className = "btn btn-primary";
      startBtn.textContent = "Comenzar aplicación →";
      startBtn.addEventListener("click", () => {
        testRunnerState.phase = "apply";
        testRunnerState.page = 0;
        renderTestRunner();
        if (els.testRunnerBody) els.testRunnerBody.scrollTop = 0;
      });

      ctaRow.append(note, startBtn);
      wrap.append(quote, kpis, modeSection, ctaRow);
      els.testRunnerBody.appendChild(wrap);

      if (els.testRunnerPrevBtn) els.testRunnerPrevBtn.hidden = true;
      if (els.testRunnerRestartBtn) els.testRunnerRestartBtn.hidden = true;
      if (els.testRunnerNextBtn) els.testRunnerNextBtn.hidden = true;
      return;
    }

    // FASE 2: APLICACIÓN INTERACTIVA (BLOQUES DE 5 O 1×1)
    if (testRunnerState.phase === "apply") {
      const pct = Math.round((answered / totalItems) * 100);
      const isBlocks = testRunnerState.layout === "blocks";

      const progHead = document.createElement("div");
      progHead.className = "tr-progress-head";

      const progText = document.createElement("span");
      progText.textContent = isBlocks
        ? `Bloque ${testRunnerState.page + 1} de ${totalBlocks} · ${answered}/${totalItems} respondidos (${pct}%)`
        : `Ítem ${testRunnerState.page + 1} de ${totalItems} · ${answered}/${totalItems} respondidos (${pct}%)`;

      const modeSwitch = document.createElement("div");
      modeSwitch.className = "tr-mode-switch";
      [
        ["blocks", "Bloques (5)"],
        ["single", "1 por pantalla"]
      ].forEach(([modeKey, lbl]) => {
        const b = document.createElement("button");
        b.type = "button";
        b.className = testRunnerState.layout === modeKey ? "is-active" : "";
        b.textContent = lbl;
        b.addEventListener("click", () => setRunnerLayout(modeKey));
        modeSwitch.appendChild(b);
      });

      progHead.append(progText, modeSwitch);

      const track = document.createElement("div");
      track.className = "tr-progress-track";
      const fill = document.createElement("div");
      fill.className = "tr-progress-fill";
      fill.style.width = `${Math.max(4, pct)}%`;
      track.appendChild(fill);

      // Mapa navegable de los 30 ítems
      const itemMap = document.createElement("div");
      itemMap.className = "tr-item-map";
      itemMap.setAttribute("aria-label", "Mapa de los 30 ítems");
      const rangeStart = isBlocks ? testRunnerState.page * spec.blockSize : testRunnerState.page;
      const rangeEnd = isBlocks ? Math.min(totalItems - 1, rangeStart + spec.blockSize - 1) : testRunnerState.page;

      for (let i = 0; i < totalItems; i += 1) {
        const dot = document.createElement("button");
        dot.type = "button";
        const isCurr = i >= rangeStart && i <= rangeEnd;
        const isAns = testRunnerState.answers[i] !== null;
        dot.className = `tr-map-dot${isCurr ? " is-current" : isAns ? " is-answered" : ""}`;
        dot.textContent = String(i + 1);
        dot.title = `Ir al ítem ${i + 1}${isAns ? " (respondido)" : " (pendiente)"}`;
        dot.addEventListener("click", () => jumpToItemIndex(i));
        itemMap.appendChild(dot);
      }

      els.testRunnerBody.append(progHead, track, itemMap);

      if (isBlocks) {
        const list = document.createElement("div");
        list.className = "tr-block-list";

        for (let i = rangeStart; i <= rangeEnd; i += 1) {
          const item = spec.items[i];
          const currVal = testRunnerState.answers[i];
          const card = document.createElement("div");
          card.className = `tr-block-card${currVal !== null ? " is-answered" : ""}`;

          const q = document.createElement("p");
          q.className = "tr-block-q";
          q.textContent = `${item.num}. ${item.text}`;

          const row = document.createElement("div");
          row.className = "tr-likert-row";
          spec.options.forEach((opt) => {
            const btn = document.createElement("button");
            btn.type = "button";
            const isSel = currVal === opt.value;
            btn.className = `tr-likert-pill is-opt-${opt.value}${isSel ? " is-selected" : ""}`;
            btn.innerHTML = `<span class="tr-opt-dot" aria-hidden="true"></span><span>${escapeHtml(opt.short)}</span>${isSel ? '<span aria-hidden="true">✓</span>' : ""}`;
            btn.addEventListener("click", () => {
              testRunnerState.answers[i] = opt.value;
              renderTestRunner();
            });
            row.appendChild(btn);
          });

          card.append(q, row);
          list.appendChild(card);
        }

        els.testRunnerBody.appendChild(list);
      } else {
        const idx = testRunnerState.page;
        const item = spec.items[idx];
        const currVal = testRunnerState.answers[idx];

        const instrP = document.createElement("p");
        instrP.className = "tr-instruction";
        instrP.textContent = "Marca la frecuencia con la que actúas o piensas de esta manera habitualmente:";

        const qH4 = document.createElement("h4");
        qH4.className = "tr-question";
        qH4.textContent = `${item.num}. ${item.text}`;

        const optsWrap = document.createElement("div");
        optsWrap.className = "tr-options";
        spec.options.forEach((opt, optIdx) => {
          const btn = document.createElement("button");
          btn.type = "button";
          btn.className = `tr-option is-opt-${opt.value}${currVal === opt.value ? " is-selected" : ""}`;
          btn.innerHTML = `
            <span class="tr-option-left">
              <span class="tr-option-key">${optIdx + 1}</span>
              <span class="tr-option-label">${escapeHtml(opt.label)}</span>
            </span>
            <span class="tr-opt-check" aria-hidden="true">✓</span>
          `;
          btn.addEventListener("click", () => {
            testRunnerState.answers[idx] = opt.value;
            if (idx < totalItems - 1) {
              testRunnerState.page = idx + 1;
              renderTestRunner();
            } else if (countAnswered() === totalItems) {
              testRunnerState.phase = "result";
              renderTestRunner();
            } else {
              renderTestRunner();
            }
          });
          optsWrap.appendChild(btn);
        });

        const tip = document.createElement("p");
        tip.className = "tr-kbd-tip";
        tip.textContent = "Atajo: puedes responder rápidamente usando las teclas 1, 2, 3 o 4.";

        els.testRunnerBody.append(instrP, qH4, optsWrap, tip);
      }

      const isFirstPage = testRunnerState.page === 0;
      const isLastPage = isBlocks ? testRunnerState.page >= totalBlocks - 1 : testRunnerState.page >= totalItems - 1;

      if (els.testRunnerPrevBtn) {
        els.testRunnerPrevBtn.hidden = false;
        els.testRunnerPrevBtn.textContent = isFirstPage ? "← Consigna" : "← Anterior";
      }
      if (els.testRunnerRestartBtn) {
        els.testRunnerRestartBtn.hidden = answered === 0;
      }
      if (els.testRunnerNextBtn) {
        els.testRunnerNextBtn.hidden = false;
        if (isLastPage || answered === totalItems) {
          els.testRunnerNextBtn.textContent =
            answered === totalItems ? "Calcular perfil BIS-11 →" : `Faltan ${totalItems - answered} ítems →`;
        } else {
          els.testRunnerNextBtn.textContent = isBlocks ? "Siguiente bloque →" : "Siguiente →";
        }
      }
      return;
    }

    // FASE 3: PERFIL MULTIDIMENSIONAL Y AUDITORÍA PSICOMÉTRICA
    const profile = computeBis11Profile(spec, testRunnerState.answers);
    const panel = document.createElement("div");
    panel.className = "tr-score-panel";

    // Hero Total
    const hero = document.createElement("div");
    hero.className = "tr-score-hero";

    const ring = document.createElement("div");
    ring.className = `tr-score-ring ${profile.totalBand.tone}`;
    ring.innerHTML = `
      <span class="tr-score-num">${profile.total}</span>
      <span class="tr-score-max">rango 30–120</span>
    `;

    const copy = document.createElement("div");
    copy.className = "tr-score-copy";
    const pill = document.createElement("span");
    pill.className = `tool-status-pill ${profile.totalBand.tone}`;
    pill.textContent = profile.totalBand.label;
    const interp = document.createElement("p");
    interp.textContent = profile.totalBand.text;
    copy.append(pill, interp);
    hero.append(ring, copy);
    panel.appendChild(hero);

    // Banda normativa continua 30-120
    const normPos = Math.max(0, Math.min(100, ((profile.total - spec.minScore) / (spec.maxScore - spec.minScore)) * 100));
    const normBox = document.createElement("div");
    normBox.className = "tr-norm-box";
    normBox.innerHTML = `
      <div class="tr-norm-head">
        <span>Posición en escala continua BIS-11 (Stanford et al., 2009)</span>
        <span>Puntaje: ${profile.total}</span>
      </div>
      <div class="tr-norm-track">
        <div class="tr-norm-marker" style="left:${normPos.toFixed(1)}%" title="Tu puntaje: ${profile.total}"></div>
      </div>
      <div class="tr-norm-ticks">
        <span>30 · Control elevado</span>
        <span>52 – 71 · Rango normativo</span>
        <span>72 – 120 · Elevada</span>
      </div>
    `;
    panel.appendChild(normBox);

    // Perfil de 3 subescalas de 2do orden
    const subHeading = document.createElement("h4");
    subHeading.className = "tr-section-title";
    subHeading.textContent = "Perfil por subescalas de 2.º orden (la línea vertical indica la media de referencia)";
    panel.appendChild(subHeading);

    const subGrid = document.createElement("div");
    subGrid.className = "tr-subscales-grid";
    profile.subscales.forEach((s) => {
      const card = document.createElement("div");
      card.className = "tr-subscale-card";
      card.innerHTML = `
        <div class="tr-sub-top">
          <span class="tr-sub-title">${escapeHtml(s.label)}</span>
          <span class="tr-sub-score">
            <span>${s.score} / ${s.max}</span>
            <span class="tool-status-pill ${s.tone}">${escapeHtml(s.level)}</span>
          </span>
        </div>
        <div class="tr-sub-bar-wrap" title="Media referencial adultos: ${s.refMean} ± ${s.refSd}">
          <div class="tr-sub-bar-fill ${s.tone}" style="width:${Math.max(4, s.pct)}%"></div>
          <span class="tr-sub-ref-pin" style="left:${s.refPct}%"></span>
        </div>
        <p class="tr-sub-desc">${escapeHtml(s.desc)} (Rango ${s.min}–${s.max} · Media ref. ${s.refMean} ± ${s.refSd}).</p>
      `;
      subGrid.appendChild(card);
    });
    panel.appendChild(subGrid);

    // Desglose en 6 factores de 1er orden
    const foHeading = document.createElement("h4");
    foHeading.className = "tr-section-title";
    foHeading.textContent = "Desglose en 6 factores de 1.º orden (Patton et al., 1995)";
    panel.appendChild(foHeading);

    const foGrid = document.createElement("div");
    foGrid.className = "tr-fo-grid";
    profile.firstOrder.forEach((fo) => {
      const tile = document.createElement("div");
      tile.className = "tr-fo-card";
      tile.innerHTML = `<small>${escapeHtml(fo.label)} · ${escapeHtml(fo.parent)}</small><strong>${fo.score} / ${fo.max}</strong>`;
      foGrid.appendChild(tile);
    });
    panel.appendChild(foGrid);

    // Acciones del informe
    const actions = document.createElement("div");
    actions.className = "tr-result-actions";

    const pdfBtn = document.createElement("button");
    pdfBtn.type = "button";
    pdfBtn.className = "btn btn-primary btn-sm";
    pdfBtn.textContent = "Descargar informe (PDF)";
    pdfBtn.addEventListener("click", () => {
      openBis11PdfReport(inst, spec, profile);
    });

    const copyBtn = document.createElement("button");
    copyBtn.type = "button";
    copyBtn.className = "btn btn-secondary btn-sm";
    copyBtn.textContent = "Copiar informe";
    copyBtn.addEventListener("click", () => {
      copyTextWithFeedback(copyBtn, buildBis11ReportText(inst, spec, profile));
    });

    const csvBtn = document.createElement("button");
    csvBtn.type = "button";
    csvBtn.className = "btn btn-outline btn-sm";
    csvBtn.textContent = "Exportar CSV";
    csvBtn.addEventListener("click", () => {
      downloadTextFile("\uFEFF" + buildBis11Csv(profile), "KhipuPsi_BIS11_respuestas.csv", "text/csv;charset=utf-8;");
      showToast("Hoja de respuestas BIS-11 exportada en CSV.", "ok");
    });

    const repeatBtn = document.createElement("button");
    repeatBtn.type = "button";
    repeatBtn.className = "btn btn-secondary btn-sm";
    repeatBtn.textContent = "Nueva aplicación";
    repeatBtn.addEventListener("click", () => {
      testRunnerState.phase = "intro";
      testRunnerState.page = 0;
      testRunnerState.answers = new Array(spec.items.length).fill(null);
      renderTestRunner();
    });

    const doneBtn = document.createElement("button");
    doneBtn.type = "button";
    doneBtn.className = "btn btn-ghost btn-sm";
    doneBtn.textContent = "Cerrar";
    doneBtn.addEventListener("click", closeTestRunner);

    actions.append(pdfBtn, copyBtn, csvBtn, repeatBtn, doneBtn);
    panel.appendChild(actions);

    // Tabla de auditoría de corrección (verifica los 11 ítems inversos)
    const details = document.createElement("details");
    details.className = "tr-review-details";
    const summary = document.createElement("summary");
    summary.textContent = "Ver tabla de auditoría de corrección (30 ítems · 11 ítems inversos recodificados)";
    details.appendChild(summary);

    const subLabelMap = {
      atencional: "Atencional",
      motora: "Motora",
      no_planeada: "No Planeada"
    };

    const auditWrap = document.createElement("div");
    auditWrap.className = "tr-audit-wrap";
    const rowsHtml = profile.scoredItems
      .map(
        (it) => `<tr>
          <td><strong>${it.num}</strong></td>
          <td>${escapeHtml(it.text)}</td>
          <td>${subLabelMap[it.subscale] || it.subscale}</td>
          <td>${it.raw}</td>
          <td>${it.reverse ? '<span class="tr-inv-badge">Inverso (5−r)</span>' : "Directo"}</td>
          <td><strong>${it.scored}</strong></td>
        </tr>`
      )
      .join("");
    auditWrap.innerHTML = `
      <table class="tr-audit-table">
        <thead>
          <tr><th>#</th><th>Ítem</th><th>Subescala</th><th>Resp.</th><th>Clave</th><th>Pto.</th></tr>
        </thead>
        <tbody>${rowsHtml}</tbody>
      </table>
    `;
    details.appendChild(auditWrap);
    panel.appendChild(details);

    const ethics = document.createElement("div");
    ethics.className = "tr-ethics-box";
    ethics.textContent = `${spec.sourceNote} Este resultado es de apoyo orientativo, no constituye diagnóstico clínico y debe interpretarse junto con entrevista clínica y baremos locales peruanos. Las respuestas se eliminan de la memoria al cerrar esta ventana.`;
    panel.appendChild(ethics);

    els.testRunnerBody.appendChild(panel);

    if (els.testRunnerPrevBtn) {
      els.testRunnerPrevBtn.hidden = false;
      els.testRunnerPrevBtn.textContent = "← Revisar respuestas";
    }
    if (els.testRunnerRestartBtn) els.testRunnerRestartBtn.hidden = true;
    if (els.testRunnerNextBtn) els.testRunnerNextBtn.hidden = true;
  }

  if (els.takeTestResultBtn) {
    els.takeTestResultBtn.addEventListener("click", () => {
      const id = els.takeTestResultBtn.dataset.instrumentId;
      if (id) openTestRunner(id);
    });
  }
  if (els.testRunnerCloseBtn) {
    els.testRunnerCloseBtn.addEventListener("click", closeTestRunner);
  }
  if (els.testRunnerBackdrop) {
    els.testRunnerBackdrop.addEventListener("click", closeTestRunner);
  }
  if (els.testRunnerPrevBtn) {
    els.testRunnerPrevBtn.addEventListener("click", () => {
      const spec = getInteractiveTest(testRunnerState.instId);
      if (!spec) return;
      if (testRunnerState.phase === "result") {
        testRunnerState.phase = "apply";
        testRunnerState.page =
          testRunnerState.layout === "blocks"
            ? Math.ceil(spec.items.length / spec.blockSize) - 1
            : spec.items.length - 1;
        renderTestRunner();
        return;
      }
      if (testRunnerState.phase === "apply") {
        if (testRunnerState.page > 0) {
          testRunnerState.page -= 1;
        } else {
          testRunnerState.phase = "intro";
        }
        renderTestRunner();
        if (els.testRunnerBody) els.testRunnerBody.scrollTop = 0;
      }
    });
  }
  if (els.testRunnerNextBtn) {
    els.testRunnerNextBtn.addEventListener("click", () => {
      const spec = getInteractiveTest(testRunnerState.instId);
      if (!spec || testRunnerState.phase !== "apply") return;
      const isBlocks = testRunnerState.layout === "blocks";
      const lastPage = isBlocks ? Math.ceil(spec.items.length / spec.blockSize) - 1 : spec.items.length - 1;
      if (testRunnerState.page >= lastPage || countAnswered() === spec.items.length) {
        tryFinishTestRunner();
      } else {
        testRunnerState.page += 1;
        renderTestRunner();
        if (els.testRunnerBody) els.testRunnerBody.scrollTop = 0;
      }
    });
  }
  if (els.testRunnerRestartBtn) {
    els.testRunnerRestartBtn.addEventListener("click", () => {
      const spec = getInteractiveTest(testRunnerState.instId);
      if (!spec) return;
      testRunnerState.phase = "apply";
      testRunnerState.page = 0;
      testRunnerState.answers = new Array(spec.items.length).fill(null);
      renderTestRunner();
    });
  }
  document.addEventListener("keydown", (e) => {
    if (!els.testRunnerModal || els.testRunnerModal.hidden) return;
    if (e.key === "Escape") {
      e.preventDefault();
      closeTestRunner();
      return;
    }
    if (e.ctrlKey || e.metaKey || e.altKey) return;
    const spec = getInteractiveTest(testRunnerState.instId);
    if (!spec || testRunnerState.phase !== "apply" || testRunnerState.layout !== "single") return;
    const num = Number(e.key);
    if (Number.isInteger(num) && num >= 1 && num <= spec.options.length) {
      e.preventDefault();
      const idx = testRunnerState.page;
      testRunnerState.answers[idx] = spec.options[num - 1].value;
      if (idx < spec.items.length - 1) {
        testRunnerState.page = idx + 1;
        renderTestRunner();
      } else if (countAnswered() === spec.items.length) {
        testRunnerState.phase = "result";
        renderTestRunner();
      } else {
        renderTestRunner();
      }
    }
  });

  if (els.consentSyncBatteryBtn) {
    els.consentSyncBatteryBtn.addEventListener("click", () => syncConsentFromActiveBattery(false));
  }
  [els.consentTitleInput, els.consentInstitutionInput, els.consentResearcherInput, els.consentTypeSelect, els.consentInstrumentsInput].forEach((el) => {
    if (el) el.addEventListener("input", renderConsentGenerator);
  });
  if (els.copyConsentBtn) {
    els.copyConsentBtn.addEventListener("click", () => {
      copyTextWithFeedback(els.copyConsentBtn, buildConsentPlainText());
    });
  }
  if (els.exportConsentWordBtn) {
    els.exportConsentWordBtn.addEventListener("click", () => {
      const isMinor = els.consentTypeSelect && els.consentTypeSelect.value === "menor";
      downloadTextFile(
        "\uFEFF" + buildConsentWordHtml(),
        isMinor ? "consentimiento_asentimiento_peru.doc" : "consentimiento_informado_peru.doc",
        "application/msword;charset=utf-8;"
      );
      showToast("Borrador de consentimiento descargado en Word (.doc).", "ok");
    });
  }

  if (els.mobileNavWizard) {
    els.mobileNavWizard.addEventListener("click", () => {
      switchMode("wizard");
      window.scrollTo({ top: 0, behavior: "smooth" });
    });
  }
  if (els.mobileNavCatalog) {
    els.mobileNavCatalog.addEventListener("click", () => {
      switchMode("catalog");
      window.scrollTo({ top: 0, behavior: "smooth" });
    });
  }
  if (els.mobileNavStats) {
    els.mobileNavStats.addEventListener("click", () => {
      switchMode("stats");
      window.scrollTo({ top: 0, behavior: "smooth" });
    });
  }
  if (els.mobileNavTools) {
    els.mobileNavTools.addEventListener("click", () => {
      switchMode("tools");
      window.scrollTo({ top: 0, behavior: "smooth" });
    });
  }
  if (els.mobileNavBattery) {
    els.mobileNavBattery.addEventListener("click", () => {
      openBatteryView();
    });
  }

  function activateCatalogTabVisual() {
    state.mode = "catalog";
    els.tabWizard.classList.remove("active");
    els.tabStats.classList.remove("active");
    if (els.tabTools) els.tabTools.classList.remove("active");
    els.tabCatalog.classList.add("active");
    els.tabWizard.setAttribute("aria-selected", "false");
    els.tabStats.setAttribute("aria-selected", "false");
    if (els.tabTools) els.tabTools.setAttribute("aria-selected", "false");
    els.tabCatalog.setAttribute("aria-selected", "true");
    syncMobileBottomNav("catalog");
  }

  function applyCatalogParamsFromUrl(params) {
    const mapping = [
      ["q", "search"],
      ["dominio", "dominio"],
      ["uso", "uso"],
      ["edad", "edad"],
      ["permiso", "permiso"],
      ["semaforo", "semaforo"],
      ["nivel", "nivel"],
      ["tiempo", "tiempo"],
      ["perfil", "perfil"],
      ["revision", "revision"],
      ["contexto", "contexto"],
      ["region", "region"],
      ["enlace", "enlace"],
      ["sort", "sort"]
    ];
    let hasCatalogParam = params.get("tab") === "catalog";
    mapping.forEach(([paramKey, filterKey]) => {
      const val = params.get(paramKey);
      if (val) {
        state.catalogFilters[filterKey] = val;
        hasCatalogParam = true;
      }
    });
    const viewParam = params.get("view");
    if (viewParam === "table" || viewParam === "cards") {
      state.catalogViewMode = viewParam;
      hasCatalogParam = true;
    }
    if (hasCatalogParam) {
      syncCatalogControlsFromState();
      syncCatalogViewButtons();
    }
    return hasCatalogParam;
  }

  // Init
  syncThemeButton();
  syncCatalogViewButtons();
  initPwaSupport();
  renderNotice();
  populateCatalogFilters();
  populateProtocolBuilderDomains();
  state.compareIds = loadStoredCompareIds();
  loadRecentIds();
  loadBatteryNotes();
  loadStoredBatteries();
  renderCompareTray();
  renderBatteryHeaderCount();

  function restoreWizardFromUrl(params) {
    state.history = [];
    state.track = null;
    state.selectedResultId = null;
    const rawW = params.get("w") || "";
    if (rawW) {
      const pairs = rawW.split("|").filter(Boolean);
      for (let i = 0; i < pairs.length; i += 1) {
        const sep = pairs[i].indexOf(":");
        if (sep < 0) continue;
        const stepId = pairs[i].slice(0, sep);
        let rawVal = pairs[i].slice(sep + 1);
        try {
          rawVal = decodeURIComponent(rawVal);
        } catch {
          // Keep original string if malformed
        }
        const candidates = getWizardCandidates();
        const next = getNextQuestion(candidates);
        if (!next || next.step.id !== stepId) break;
        const matched = next.options.find(
          (o) =>
            String(o.value) === rawVal ||
            (o.track && String(o.track) === rawVal) ||
            String(o.label) === rawVal
        );
        if (!matched) break;
        if (matched.track) state.track = matched.track;
        state.history.push({
          stepId: next.step.id,
          question: next.step.question,
          option: matched
        });
      }
    }
    switchMode("wizard");
  }

  function applyRouteFromUrl(params) {
    // Cerrar modales transitorios al navegar con historial
    if (els.quickSearchModal && !els.quickSearchModal.hidden) {
      closeQuickSearch();
    }
    if (els.batteryModal && !els.batteryModal.hidden) {
      closeBatteryModal();
    }

    const routeId = params.get("id");
    const routeCompare = params.get("compare");
    const routeBattery = params.get("battery");
    const routeBatteryName = (params.get("bname") || "").trim();
    const routeTab = params.get("tab");
    const routePanel = params.get("panel");

    if (routeId && catalog.instruments[routeId]) {
      activateCatalogTabVisual();
      showResult(catalog.instruments[routeId], allInstruments(), "catalog");
      if (els.alternativesBlock) {
        els.alternativesBlock.hidden = routePanel !== "similares";
      }
      return;
    }

    if (els.alternativesBlock) els.alternativesBlock.hidden = true;

    if (routeCompare) {
      const ids = routeCompare
        .split(",")
        .map((s) => s.trim())
        .filter((id) => Boolean(catalog.instruments[id]))
        .slice(0, 3);
      if (ids.length >= 2) {
        state.compareIds = ids;
        renderCompareTray();
        activateCatalogTabVisual();
        openCompareView("catalog");
        return;
      }
    }

    if (routeBattery || routeTab === "battery") {
      if (routeBattery) {
        const ids = sanitizeInstrumentIds(routeBattery.split(",").map((s) => s.trim()));
        if (ids.length >= 1) {
          const sig = ids.join(",");
          const existing = state.batteries.find(
            (b) =>
              b.ids.join(",") === sig &&
              (!routeBatteryName || normalizeText(b.name) === normalizeText(routeBatteryName))
          );
          if (existing) {
            state.activeBatteryId = existing.id;
            state.batteryIds = existing.ids;
          } else if (state.batteries.length === 1 && state.batteries[0].ids.length === 0 && !routeBatteryName) {
            state.batteries[0].ids = ids;
            state.batteryIds = ids;
          } else {
            const sharedName = routeBatteryName || "Batería compartida";
            const entry = {
              id: `bat_${Date.now().toString(36)}`,
              name: sharedName.slice(0, 80),
              ids
            };
            state.batteries.push(entry);
            state.activeBatteryId = entry.id;
            state.batteryIds = entry.ids;
          }
          renderBatteryHeaderCount();
        }
      }
      activateCatalogTabVisual();
      openBatteryView("catalog");
      return;
    }

    if (routeTab === "stats") {
      switchMode("stats");
      return;
    }

    if (routeTab === "tools") {
      switchMode("tools");
      return;
    }

    resetCatalogFilters();
    state.catalogViewMode = "cards";
    if (applyCatalogParamsFromUrl(params)) {
      switchMode("catalog");
      return;
    }

    restoreWizardFromUrl(params);
  }

  // Carga inicial desde la URL actual (sin agregar entrada extra al historial)
  isRestoringHistory = true;
  try {
    applyRouteFromUrl(new URLSearchParams(window.location.search));
  } finally {
    isRestoringHistory = false;
    hasInitializedHistory = true;
    try {
      const currRel = window.location.pathname + window.location.search + window.location.hash;
      window.history.replaceState({ khipu: true, url: currRel }, "", currRel);
    } catch {
      // Ignore in restricted environments
    }
  }

  window.addEventListener("popstate", () => {
    isRestoringHistory = true;
    try {
      applyRouteFromUrl(new URLSearchParams(window.location.search));
    } finally {
      isRestoringHistory = false;
    }
  });

  const openSimilarDrawerBtn = document.getElementById("openSimilarDrawerBtn");
  const closeSimilarDrawerBtn = document.getElementById("closeSimilarDrawerBtn");
  const similarDrawerBackdrop = document.getElementById("similarDrawerBackdrop");
  const closeSimilarDrawer = () => {
    const params = new URLSearchParams(window.location.search);
    if (params.get("panel") === "similares" && window.history.state && window.history.state.khipu) {
      window.history.back();
      return;
    }
    if (els.alternativesBlock) els.alternativesBlock.hidden = true;
  };
  if (openSimilarDrawerBtn && els.alternativesBlock) {
    openSimilarDrawerBtn.addEventListener("click", () => {
      els.alternativesBlock.hidden = false;
      const currentId = els.copyLinkBtn && els.copyLinkBtn.dataset.instrumentId;
      if (currentId) {
        setUrlParam({ id: currentId, panel: "similares" }, { push: true });
      }
      if (closeSimilarDrawerBtn) closeSimilarDrawerBtn.focus();
    });
  }
  if (closeSimilarDrawerBtn) {
    closeSimilarDrawerBtn.addEventListener("click", closeSimilarDrawer);
  }
  if (similarDrawerBackdrop) {
    similarDrawerBackdrop.addEventListener("click", closeSimilarDrawer);
  }
  document.addEventListener("keydown", (e) => {
    if (e.key === "Escape" && els.alternativesBlock && !els.alternativesBlock.hidden) {
      closeSimilarDrawer();
    }
  });

  document.addEventListener("click", (e) => {
    document.querySelectorAll("details.export-dropdown[open]").forEach((dd) => {
      const clickedItem = e.target.closest(".export-menu-item");
      if (!dd.contains(e.target) || (clickedItem && dd.contains(clickedItem))) {
        dd.open = false;
      }
    });
  });
})();
