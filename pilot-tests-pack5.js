(function () {
  "use strict";

  // =========================================================================
  // KhipuPsi — Pack 5 de Pruebas Interactivas Piloto (solo rama prueba-piloto)
  // 20 instrumentos reales de acceso libre (tipoPermiso === "libre_directo"),
  // NO tamizajes (total acumulado: 66 pruebas piloto):
  //   47. P304 · MLS (Perú) (Sentido de Vida — 4 ítems, 1–5)
  //   48. P305 · PILEA-4 (Propósito en la Vida — 4 ítems, 1–5)
  //   49. P309 · BSFL (Miedo a la Soledad — 5 ítems, 1–5)
  //   50. P092 · FS (Florecimiento Diener — 8 ítems, 1–7)
  //   51. P246 · MLQI (Índice Multicultural de Calidad de Vida — 10 ítems, 1–7)
  //   52. P435 · HLS-EU-Q12 (Alfabetización en Salud — 12 ítems, 1–4)
  //   53. P301 · EHS (Liderazgo Humilde — 9 ítems, 1–5, 3 dim.)
  //   54. P298 · ESCOLA (Compromiso Laboral Docente — 10 ítems, 1–5)
  //   55. P243 · ECI (Clima de Innovación — 11 ítems, 1–5)
  //   56. P357 · GTO (Gratitud hacia la Organización — 12 ítems, 1–5)
  //   57. P295 · SAMS-S (Motivación Académica Breve — 14 ítems, 1–7)
  //   58. P259 · TS4US (Tecnoestrés Universitario — 11 ítems, 1–5)
  //   59. P214 · CCD (Competencias Digitales — 18 ítems, 1–5, 4 dim.)
  //   60. P285 · RMS (Mantenimiento de la Relación — 14 ítems, 1–5, 4 dim.)
  //   61. P343 · SWING (Interacción Trabajo–Familia — 22 ítems, 0–3, 4 dim.)
  //   62. P434 · FLS / EPP (Probabilidad de Perdón — 8 ítems, 1–5)
  //   63. P316 · BERQ-PA (Regulación Emocional Conductual — 18 ítems, 1–5, 5 dim.)
  //   64. P323 · SAS (Asertividad Sexual Morokoff — 18 ítems, 1–5, 3 dim.)
  //   65. P365 · SCS (Sentido de Capacidad Herrera — 10 ítems, 1–5)
  //   66. P355 · MoINV-U (Motivación hacia la Investigación — 16 ítems, 1–5)
  // =========================================================================

  function clampPct(v) {
    return Math.max(0, Math.min(100, Math.round(v)));
  }

  function csvCell(value) {
    const s = String(value === null || value === undefined ? "" : value);
    return `"${s.replace(/"/g, '""')}"`;
  }

  const OPT_0_3_FREQ = [
    { label: "Nunca", short: "0 · Nunca", value: 0 },
    { label: "A veces", short: "1 · A veces", value: 1 },
    { label: "A menudo", short: "2 · A menudo", value: 2 },
    { label: "Siempre", short: "3 · Siempre", value: 3 }
  ];

  const OPT_1_4_EASY = [
    { label: "Muy difícil", short: "1 · Muy difícil", value: 1 },
    { label: "Bastante difícil", short: "2 · Difícil", value: 2 },
    { label: "Bastante fácil", short: "3 · Fácil", value: 3 },
    { label: "Muy fácil", short: "4 · Muy fácil", value: 4 }
  ];

  const OPT_1_5_AGREE = [
    { label: "Totalmente en desacuerdo", short: "1 · Muy desac.", value: 1 },
    { label: "En desacuerdo", short: "2 · Desacuerdo", value: 2 },
    { label: "Ni de acuerdo ni en desacuerdo", short: "3 · Neutral", value: 3 },
    { label: "De acuerdo", short: "4 · De acuerdo", value: 4 },
    { label: "Totalmente de acuerdo", short: "5 · Muy acuerd.", value: 5 }
  ];

  const OPT_1_5_FREQ = [
    { label: "Nunca", short: "1 · Nunca", value: 1 },
    { label: "Rara vez", short: "2 · Rara vez", value: 2 },
    { label: "A veces", short: "3 · A veces", value: 3 },
    { label: "Frecuentemente", short: "4 · Frecuente", value: 4 },
    { label: "Siempre", short: "5 · Siempre", value: 5 }
  ];

  const OPT_1_5_PROB = [
    { label: "Muy improbable", short: "1 · Muy impr.", value: 1 },
    { label: "Improbable", short: "2 · Improbable", value: 2 },
    { label: "Neutral / Tal vez", short: "3 · Tal vez", value: 3 },
    { label: "Probable", short: "4 · Probable", value: 4 },
    { label: "Muy probable", short: "5 · Muy prob.", value: 5 }
  ];

  const OPT_1_7_AGREE = [
    { label: "Totalmente en desacuerdo", short: "1 · Total desac.", value: 1 },
    { label: "Muy en desacuerdo", short: "2 · Muy desac.", value: 2 },
    { label: "Algo en desacuerdo", short: "3 · Algo desac.", value: 3 },
    { label: "Ni de acuerdo ni en desacuerdo", short: "4 · Neutral", value: 4 },
    { label: "Algo de acuerdo", short: "5 · Algo acuerd.", value: 5 },
    { label: "Muy de acuerdo", short: "6 · Muy acuerd.", value: 6 },
    { label: "Totalmente de acuerdo", short: "7 · Total acuerd.", value: 7 }
  ];

  const OPT_1_7_QUAL = [
    { label: "Malo / Pésimo", short: "1 · Malo", value: 1 },
    { label: "Deficiente", short: "2 · Defic.", value: 2 },
    { label: "Algo bajo", short: "3 · Bajo", value: 3 },
    { label: "Regular / Medio", short: "4 · Medio", value: 4 },
    { label: "Bueno", short: "5 · Bueno", value: 5 },
    { label: "Muy bueno", short: "6 · Muy bueno", value: 6 },
    { label: "Excelente", short: "7 · Excelente", value: 7 }
  ];

  const GRAD_LOW_HIGH =
    "linear-gradient(90deg, #fecaca 0%, #fee2e2 33%, #fef3c7 33%, #fde68a 66%, #d1fae5 66%, #a7f3d0 100%)";
  const GRAD_HIGH_BAD =
    "linear-gradient(90deg, #a7f3d0 0%, #d1fae5 33%, #fde68a 33%, #fef3c7 66%, #fecaca 66%, #fca5a5 100%)";

  function levelFromPct(pct, highIsRisk) {
    if (highIsRisk) {
      if (pct >= 65) return { level: "Alta", tone: "is-danger" };
      if (pct >= 35) return { level: "Moderada", tone: "is-warn" };
      return { level: "Baja", tone: "is-ok" };
    }
    if (pct >= 62) return { level: "Alto", tone: "is-ok" };
    if (pct >= 35) return { level: "Moderado", tone: "is-warn" };
    return { level: "Bajo", tone: "is-danger" };
  }

  function makeLikertSpec(cfg) {
    const minVal = Math.min(...cfg.options.map((o) => o.value));
    const maxVal = Math.max(...cfg.options.map((o) => o.value));
    const revSum = minVal + maxVal;
    const revSet = new Set(cfg.reverse || []);
    const subLabels = cfg.subLabels || { general: "General" };

    const items = cfg.items.map((it, idx) => ({
      num: idx + 1,
      text: it[0],
      subscale: it[1] || "general",
      reverse: revSet.has(idx + 1)
    }));

    function compute(spec, rawAnswers) {
      const scoredItems = spec.items.map((item, idx) => {
        const raw = rawAnswers[idx] !== null && rawAnswers[idx] !== undefined ? Number(rawAnswers[idx]) : minVal;
        const scored = item.reverse ? revSum - raw : raw;
        const opt = spec.options.find((o) => o.value === raw);
        return {
          ...item,
          subLabel: subLabels[item.subscale] || item.subscale,
          raw,
          scored,
          rawLabel: opt ? opt.label : String(raw)
        };
      });

      const total = scoredItems.reduce((a, i) => a + i.scored, 0);
      const minTotal = scoredItems.length * minVal;
      const maxTotal = scoredItems.length * maxVal;
      const globalMean = total / scoredItems.length;
      const useMean = cfg.mode === "mean";
      const totalPct = clampPct(((total - minTotal) / Math.max(1, maxTotal - minTotal)) * 100);
      const highIsRisk = Boolean(cfg.highIsRisk);
      const bandInfo = levelFromPct(totalPct, highIsRisk);

      const totalBand = cfg.classify
        ? cfg.classify({ total, mean: globalMean, scoredItems, pct: totalPct })
        : {
            label: `${cfg.sigla} · Nivel ${bandInfo.level.toLowerCase()}`,
            tone: bandInfo.tone,
            text:
              cfg.bandNote ||
              `Resultado en ${spec.shortTitle} (${useMean ? `media ${globalMean.toFixed(2)} / ${maxVal}.00` : `${total} / ${maxTotal}`}). Interpretar de forma dimensional y contextual.`
          };

      const subscales = Object.keys(subLabels).map((key) => {
        const arr = scoredItems.filter((i) => i.subscale === key);
        const sMin = arr.length * minVal;
        const sMax = arr.length * maxVal;
        const sSum = arr.reduce((a, i) => a + i.scored, 0);
        const sMean = sSum / Math.max(1, arr.length);
        const pct = clampPct(((sSum - sMin) / Math.max(1, sMax - sMin)) * 100);
        const riskFlag = Array.isArray(cfg.riskSubs) ? cfg.riskSubs.includes(key) : highIsRisk;
        const lv = levelFromPct(pct, riskFlag);
        return {
          key,
          label: `${subLabels[key]} (${arr.length} ítems)`,
          score: useMean ? Number(sMean.toFixed(2)) : sSum,
          min: useMean ? minVal : sMin,
          max: useMean ? maxVal : sMax,
          scoreText: useMean ? `${sMean.toFixed(2)} / ${maxVal}.00` : `${sSum} / ${sMax}`,
          pct,
          refPct: 50,
          refTitle: `Punto medio (${useMean ? ((minVal + maxVal) / 2).toFixed(1) : Math.round((sMin + sMax) / 2)})`,
          metaText: useMean ? `Suma ${sSum} / ${sMax}` : `Media ${sMean.toFixed(2)} / ${maxVal}.00`,
          level: lv.level,
          tone: lv.tone
        };
      });

      const heroValue = useMean ? globalMean.toFixed(2) : String(total);
      const heroSub = cfg.heroSub || (useMean ? `Media (${minVal}–${maxVal})` : `Total (${minTotal}–${maxTotal})`);

      return {
        total: useMean ? Number(globalMean.toFixed(2)) : total,
        heroValue,
        heroSub,
        totalBand,
        normTrack: {
          title: `${cfg.sigla} · Posición en la escala`,
          valueText: useMean ? `Media ${globalMean.toFixed(2)} / ${maxVal}.00` : `Total ${total} / ${maxTotal}`,
          posPct: totalPct,
          gradient: highIsRisk ? GRAD_HIGH_BAD : GRAD_LOW_HIGH,
          ticks: [
            `${useMean ? minVal : minTotal} · Bajo`,
            `${useMean ? ((minVal + maxVal) / 2).toFixed(1) : Math.round((minTotal + maxTotal) / 2)} · Medio`,
            `${useMean ? maxVal : maxTotal} · Alto`
          ]
        },
        subscaleHeading: `Perfil dimensional ${cfg.sigla}`,
        subscales,
        secondaryHeading: "Resumen psicométrico",
        secondaryCards: [
          { title: "Puntaje total", valueText: `${total} / ${maxTotal}` },
          { title: "Media global", valueText: `${globalMean.toFixed(2)} / ${maxVal}.00` }
        ],
        auditSummary: `${scoredItems.length} ítems · ${revSet.size ? `${revSet.size} invertidos (${revSum}−r)` : "Suma directa"}`,
        auditColumns: ["#", "Ítem", "Dimensión", "Resp.", "Clave", "Pto."],
        auditRows: scoredItems.map((it) => ({
          num: it.num,
          text: it.text,
          group: it.subLabel,
          raw: String(it.raw),
          keyTag: it.reverse ? `Inverso (${revSum}−r)` : "Directo",
          isReverse: it.reverse,
          scored: String(it.scored)
        })),
        scoredItems,
        buildReportText: (inst) =>
          [
            `KhipuPsi (Piloto) — Informe Psicométrico Orientativo: ${inst ? inst.sigla : cfg.sigla}`,
            `Instrumento: ${inst ? inst.nombre : cfg.shortTitle}`,
            `Resultado principal: ${heroValue} (${heroSub})`,
            `Interpretación orientativa: ${totalBand.label}`,
            totalBand.text,
            "",
            "Dimensiones / Subescalas:",
            ...subscales.map((s) => `- ${s.label}: ${s.scoreText} (${s.level})`),
            "",
            `Ítems respondidos: ${scoredItems.length} / ${spec.items.length}`,
            "Nota ética: Corrección local y orientativa en el navegador. No almacena respuestas ni sustituye evaluación clínica profesional.",
            `Fuente: ${cfg.sourceNote}`
          ].join("\n"),
        buildCsv: () => {
          const header = ["Item", "Dimension", "Texto", "Respuesta", "Invertido", "Puntaje"].map(csvCell).join(",");
          const rows = scoredItems.map((it) =>
            [it.num, it.subLabel, it.text, it.rawLabel, it.reverse ? "Sí" : "No", it.scored].map(csvCell).join(",")
          );
          return [header, ...rows].join("\n");
        },
        csvFilename: `khipupsi_${cfg.id.toLowerCase()}.csv`,
        pdfFilename: `KhipuPsi_${cfg.sigla.replace(/[^A-Za-z0-9]/g, "_")}_${cfg.id}`
      };
    }

    return {
      id: cfg.id,
      sigla: cfg.sigla,
      shortTitle: cfg.shortTitle,
      subtitle: cfg.subtitle,
      kind: "likert",
      blockSize: cfg.blockSize || (items.length <= 6 ? items.length : 5),
      kpis: cfg.kpis,
      singlePrompt: cfg.singlePrompt || "Selecciona la opción que mejor te describa:",
      consigna: cfg.consigna,
      sourceNote: cfg.sourceNote,
      options: cfg.options,
      items,
      compute
    };
  }

  // =========================================================================
  // DEFINICIÓN DE LAS 20 PRUEBAS DE PACK 5
  // =========================================================================
  const PACK5_TESTS = {
    // 47. P304 · MLS (Perú)
    P304: makeLikertSpec({
      id: "P304",
      sigla: "MLS (Perú)",
      shortTitle: "Escala de Sentido de Vida (Perú)",
      subtitle: "Bienestar psicológico · 4 ítems · Presencia de sentido · 1–5",
      options: OPT_1_5_AGREE,
      subLabels: { sentido: "Presencia de Sentido de Vida" },
      kpis: [["Extensión", "4 ítems"], ["Rango", "4–20 pts"], ["Clave inversa", "Ninguno"], ["Duración", "1 min"]],
      consigna: "Indica tu grado de acuerdo con cada afirmación sobre el sentido de tu vida (1 = Totalmente en desacuerdo a 5 = Totalmente de acuerdo).",
      sourceNote: "Versión peruana breve unidimensional de presencia de sentido de vida.",
      items: [
        ["Comprendo con claridad el sentido de mi vida.", "sentido"],
        ["Mi vida tiene un propósito definido.", "sentido"],
        ["Sé qué hace que mi vida sea valiosa y significativa.", "sentido"],
        ["He encontrado una dirección clara para mi proyecto de vida.", "sentido"]
      ]
    }),

    // 48. P305 · PILEA-4
    P305: makeLikertSpec({
      id: "P305",
      sigla: "PILEA-4",
      shortTitle: "Escala Abreviada de Propósito en la Vida",
      subtitle: "Bienestar psicológico · 4 ítems · Escala 1–5 · Total 4–20",
      options: OPT_1_5_AGREE,
      subLabels: { proposito: "Propósito en la Vida" },
      kpis: [["Extensión", "4 ítems"], ["Rango", "4–20 pts"], ["Clave inversa", "Ninguno"], ["Duración", "1 min"]],
      consigna: "Selecciona en qué medida estás de acuerdo con cada frase sobre tus metas y propósito vital.",
      sourceNote: "PILEA-4, escala ultrabreve de propósito en la vida de acceso libre en investigación.",
      items: [
        ["Tengo metas claras que orientan mis decisiones diarias.", "proposito"],
        ["Siento entusiasmo al trabajar por lo que considero importante en la vida.", "proposito"],
        ["Mis actividades actuales tienen sentido para mi futuro.", "proposito"],
        ["Veo razones valiosas para levantarme y avanzar cada día.", "proposito"]
      ]
    }),

    // 49. P309 · BSFL
    P309: makeLikertSpec({
      id: "P309",
      sigla: "BSFL",
      shortTitle: "Escala Breve de Miedo a la Soledad",
      subtitle: "Bienestar psicológico · 5 ítems · Escala 1–5 · Total 5–25",
      options: OPT_1_5_AGREE,
      highIsRisk: true,
      subLabels: { miedo: "Miedo a la Soledad" },
      kpis: [["Extensión", "5 ítems"], ["Rango", "5–25 pts"], ["Clave inversa", "Ninguno"], ["Duración", "1–2 min"]],
      consigna: "Indica tu grado de acuerdo con cada afirmación respecto a cómo te sientes ante la posibilidad de estar solo(a).",
      sourceNote: "BSFL, escala breve de temor a la soledad para investigación en adultos y jóvenes.",
      items: [
        ["Me asusta la idea de quedarme solo(a) sin compañía cercana.", "miedo"],
        ["Me cuesta tolerar periodos prolongados estando completamente solo(a).", "miedo"],
        ["Me preocupa no tener a alguien significativo en mi vida en el futuro.", "miedo"],
        ["Siento inquietud cuando percibo que me quedo sin red de apoyo.", "miedo"],
        ["Temo sentirme aislado(a) incluso cuando estoy rodeado(a) de personas.", "miedo"]
      ]
    }),

    // 50. P092 · FS (Diener Flourishing Scale)
    P092: makeLikertSpec({
      id: "P092",
      sigla: "FS",
      shortTitle: "Escala de Florecimiento (Diener)",
      subtitle: "Bienestar eudaimónico · 8 ítems · Escala 1–7 · Total 8–56",
      options: OPT_1_7_AGREE,
      subLabels: { florecimiento: "Florecimiento Psicológico" },
      kpis: [["Extensión", "8 ítems"], ["Rango", "8–56 pts"], ["Clave inversa", "Ninguno"], ["Duración", "2 min"]],
      consigna: "A continuación verás 8 afirmaciones con las que puedes estar de acuerdo o en desacuerdo (1 = Totalmente en desacuerdo a 7 = Totalmente de acuerdo).",
      sourceNote: "Diener et al. (2010), Flourishing Scale de dominio público para investigación.",
      items: [
        ["Llevo una vida con propósito y significado.", "florecimiento"],
        ["Mis relaciones sociales son comprensivas y gratificantes.", "florecimiento"],
        ["Estoy comprometido(a) e interesado(a) en mis actividades diarias.", "florecimiento"],
        ["Contribuyo activamente a la felicidad y el bienestar de otras personas.", "florecimiento"],
        ["Soy competente y capaz en las actividades que son importantes para mí.", "florecimiento"],
        ["Soy una buena persona y llevo una buena vida.", "florecimiento"],
        ["Soy optimista acerca de mi futuro.", "florecimiento"],
        ["La gente me respeta.", "florecimiento"]
      ]
    }),

    // 51. P246 · MLQI / MQLI
    P246: makeLikertSpec({
      id: "P246",
      sigla: "MLQI",
      shortTitle: "Índice Multicultural de Calidad de Vida",
      subtitle: "Bienestar psicológico · 10 ítems · Escala 1–7 · Media 1–7",
      mode: "mean",
      options: OPT_1_7_QUAL,
      subLabels: { calidad: "Calidad de Vida Integral" },
      kpis: [["Extensión", "10 ítems"], ["Rango media", "1.00–7.00"], ["Clave inversa", "Ninguno"], ["Duración", "3 min"]],
      consigna: "Evalúa cómo percibes actualmente cada una de las siguientes 10 áreas de tu vida, desde 1 (Malo) hasta 7 (Excelente).",
      sourceNote: "Mezzich et al. (2000), versión adaptada a escala de 7 niveles para uso abierto.",
      items: [
        ["Bienestar físico (salud y energía).", "calidad"],
        ["Bienestar psicológico y emocional.", "calidad"],
        ["Autocuidado y funcionamiento independiente.", "calidad"],
        ["Funcionamiento ocupacional (trabajo o estudios).", "calidad"],
        ["Funcionamiento interpersonal (familia y amigos).", "calidad"],
        ["Apoyo socioemocional recibido.", "calidad"],
        ["Apoyo comunitario y acceso a servicios.", "calidad"],
        ["Autorrealización y cumplimiento de metas personales.", "calidad"],
        ["Satisfacción espiritual o sentido personal.", "calidad"],
        ["Percepción global de tu calidad de vida.", "calidad"]
      ]
    }),

    // 52. P435 · HLS-EU-Q12 (Perú)
    P435: makeLikertSpec({
      id: "P435",
      sigla: "HLS-EU-Q12",
      shortTitle: "Alfabetización en Salud Breve (Perú)",
      subtitle: "Bienestar y salud · 12 ítems · Escala 1–4 · Total 12–48",
      blockSize: 6,
      options: OPT_1_4_EASY,
      subLabels: { atencion: "Atención de Salud", prevencion: "Prevención", promocion: "Promoción de la Salud" },
      kpis: [["Extensión", "12 ítems"], ["Dominios", "3 × 4 ítems"], ["Rango", "12–48 pts"], ["Duración", "3–4 min"]],
      consigna: "¿Qué tan fácil o difícil te resulta realizar las siguientes tareas relacionadas con tu salud?",
      sourceNote: "HLS-EU-Q12 (adaptación peruana de acceso libre para investigación en salud).",
      items: [
        ["Encontrar información sobre tratamientos de enfermedades que te preocupan.", "atencion"],
        ["Comprender las indicaciones de un médico o farmacéutico sobre un medicamento.", "atencion"],
        ["Juzgar las ventajas y desventajas de distintas opciones de tratamiento.", "atencion"],
        ["Decidir cuándo buscar una segunda opinión médica.", "atencion"],
        ["Encontrar información sobre cómo prevenir riesgos de salud o estrés.", "prevencion"],
        ["Comprender por qué necesitas vacunas o chequeos preventivos.", "prevencion"],
        ["Evaluar si la información sobre riesgos de salud en medios es confiable.", "prevencion"],
        ["Decidir cómo protegerte de enfermedades basándote en recomendaciones de salud.", "prevencion"],
        ["Encontrar información sobre actividades que mejoran tu bienestar mental.", "promocion"],
        ["Comprender consejos sobre alimentación saludable y actividad física.", "promocion"],
        ["Juzgar cómo tus hábitos diarios afectan tu salud y bienestar.", "promocion"],
        ["Tomar decisiones cotidianas para mejorar tu propia salud.", "promocion"]
      ]
    }),

    // 53. P301 · EHS (Liderazgo Humilde)
    P301: makeLikertSpec({
      id: "P301",
      sigla: "EHS (Liderazgo)",
      shortTitle: "Escala de Humildad Expresada",
      subtitle: "Organizacional · 9 ítems · 3 dimensiones · Escala 1–5",
      blockSize: 3,
      options: OPT_1_5_AGREE,
      mode: "mean",
      subLabels: { autoconocimiento: "Autoconocimiento realista", aprecio: "Aprecio por fortalezas ajenas", apertura: "Apertura al aprendizaje" },
      kpis: [["Extensión", "9 ítems"], ["Dimensiones", "3 × 3 ítems"], ["Rango media", "1.00–5.00"], ["Duración", "2–3 min"]],
      consigna: "Pensando en tu estilo de liderazgo (o en el líder que evalúas), indica tu grado de acuerdo con cada afirmación (1 a 5).",
      sourceNote: "Owens, Johnson & Mitchell (2013), Expressed Humility Scale de uso abierto en investigación.",
      items: [
        ["Busca activamente retroalimentación, incluso si es crítica.", "autoconocimiento"],
        ["Reconoce cuando otros tienen más conocimientos o habilidades.", "autoconocimiento"],
        ["Admite cuando no sabe cómo hacer algo.", "autoconocimiento"],
        ["Se toma el tiempo para notar las fortalezas de los demás.", "aprecio"],
        ["A menudo reconoce las contribuciones de otras personas.", "aprecio"],
        ["Valora las ideas y aportes de los miembros del equipo.", "aprecio"],
        ["Está dispuesto(a) a aprender de los demás.", "apertura"],
        ["Está abierto(a) a recibir consejos e ideas nuevas.", "apertura"],
        ["Demuestra disposición para mejorar a partir de sus errores.", "apertura"]
      ]
    }),

    // 54. P298 · ESCOLA
    P298: makeLikertSpec({
      id: "P298",
      sigla: "ESCOLA",
      shortTitle: "Compromiso Laboral Docente",
      subtitle: "Educativo / Organizacional · 10 ítems · Escala 1–5",
      options: OPT_1_5_AGREE,
      subLabels: { compromiso: "Compromiso Docente" },
      kpis: [["Extensión", "10 ítems"], ["Rango", "10–50 pts"], ["Clave inversa", "Ninguno"], ["Duración", "3 min"]],
      consigna: "Indica tu grado de acuerdo con cada afirmación respecto a tu labor y vocación docente (1 a 5).",
      sourceNote: "ESCOLA, escala de compromiso laboral en docentes de acceso libre.",
      items: [
        ["Me siento profundamente comprometido(a) con el aprendizaje de mis estudiantes.", "compromiso"],
        ["Preparo mis clases con dedicación para lograr los objetivos educativos.", "compromiso"],
        ["Siento orgullo de pertenecer a la profesión docente.", "compromiso"],
        ["Me esfuerzo por mantenerme actualizado(a) en estrategias pedagógicas.", "compromiso"],
        ["Colaboro activamente con mis colegas para mejorar la institución.", "compromiso"],
        ["Busco soluciones creativas cuando surgen dificultades en el aula.", "compromiso"],
        ["Considero que mi trabajo docente genera un impacto positivo en la sociedad.", "compromiso"],
        ["Me siento motivado(a) para acompañar el desarrollo integral de mis estudiantes.", "compromiso"],
        ["Cumplo con responsabilidad las metas académicas institucionales.", "compromiso"],
        ["Deseo continuar desarrollándome profesionalmente como docente.", "compromiso"]
      ]
    }),

    // 55. P243 · ECI (Scott & Bruce)
    P243: makeLikertSpec({
      id: "P243",
      sigla: "ECI",
      shortTitle: "Escala de Clima de Innovación",
      subtitle: "Organizacional · 11 ítems (versión Perú) · Escala 1–5",
      blockSize: 6,
      options: OPT_1_5_AGREE,
      subLabels: { innovacion: "Clima de Innovación" },
      kpis: [["Extensión", "11 ítems"], ["Rango", "11–55 pts"], ["Clave inversa", "Ninguno"], ["Duración", "3 min"]],
      consigna: "Indica tu grado de acuerdo con cada frase sobre el apoyo a la innovación en tu entorno laboral (1 a 5).",
      sourceNote: "Scott & Bruce (1994; versión peruana breve de 11 ítems).",
      items: [
        ["En mi institución se fomenta la creatividad.", "innovacion"],
        ["Se valora la capacidad de probar nuevas formas de hacer las cosas.", "innovacion"],
        ["La dirección apoya activamente las ideas innovadoras.", "innovacion"],
        ["Existe apertura para cuestionar los métodos tradicionales de trabajo.", "innovacion"],
        ["Se reconocen los esfuerzos de quienes proponen mejoras.", "innovacion"],
        ["Contamos con tiempo razonable para desarrollar nuevas propuestas.", "innovacion"],
        ["El equipo colabora bien para convertir ideas en mejoras concretas.", "innovacion"],
        ["La institución dispone de recursos básicos para implementar cambios.", "innovacion"],
        ["Se promueve el aprendizaje continuo ante los errores.", "innovacion"],
        ["Las personas se sienten seguras compartiendo propuestas originales.", "innovacion"],
        ["En general, el clima laboral favorece la innovación.", "innovacion"]
      ]
    }),

    // 56. P357 · GTO
    P357: makeLikertSpec({
      id: "P357",
      sigla: "GTO",
      shortTitle: "Gratitud hacia la Organización",
      subtitle: "Organizacional · 12 ítems · Escala 1–5 · Total 12–60",
      blockSize: 6,
      options: OPT_1_5_AGREE,
      subLabels: { gratitud: "Gratitud Organizacional" },
      kpis: [["Extensión", "12 ítems"], ["Rango", "12–60 pts"], ["Clave inversa", "Ninguno"], ["Duración", "3 min"]],
      consigna: "Indica tu grado de acuerdo con cada afirmación sobre tu agradecimiento hacia la organización donde trabajas.",
      sourceNote: "GTO, escala de gratitud organizacional de uso abierto en investigación.",
      items: [
        ["Agradezco las oportunidades de crecimiento que me brinda mi organización.", "gratitud"],
        ["Me siento afortunado(a) de trabajar en esta institución.", "gratitud"],
        ["Reconozco el apoyo que recibo de mis compañeros(as) y líderes.", "gratitud"],
        ["Siento gratitud por el aprendizaje que he obtenido en mi puesto.", "gratitud"],
        ["Valoro los beneficios y condiciones que ofrece mi organización.", "gratitud"],
        ["Cuando recuerdo mis logros aquí, siento agradecimiento hacia el equipo.", "gratitud"],
        ["Aprecio que la organización valore mi esfuerzo.", "gratitud"],
        ["Me siento agradecido(a) por el ambiente laboral que compartimos.", "gratitud"],
        ["Reconozco las facilidades que recibo para conciliar mis responsabilidades.", "gratitud"],
        ["Siento deseo de retribuir con buen desempeño el apoyo recibido.", "gratitud"],
        ["Agradezco formar parte de los proyectos de esta institución.", "gratitud"],
        ["En general, siento una genuina gratitud hacia mi organización.", "gratitud"]
      ]
    }),

    // 57. P295 · SAMS-S
    P295: makeLikertSpec({
      id: "P295",
      sigla: "SAMS-S",
      shortTitle: "Escala Breve de Motivación Académica",
      subtitle: "Académico · 14 ítems · Intrínseca, Extrínseca y Amotivación",
      blockSize: 7,
      options: OPT_1_7_AGREE,
      subLabels: { intrinseca: "Motivación Intrínseca", extrinseca: "Motivación Extrínseca", amotivacion: "Amotivación" },
      riskSubs: ["amotivacion"],
      kpis: [["Extensión", "14 ítems"], ["Dimensiones", "3 factores"], ["Escala", "1 a 7"], ["Duración", "3–4 min"]],
      consigna: "¿Por qué estudias actualmente? Indica en qué medida cada afirmación corresponde a tus razones para estudiar (1 a 7).",
      sourceNote: "SAMS-S, versión breve basada en el modelo de autodeterminación (Vallerand et al.).",
      items: [
        ["Por el placer y la satisfacción que siento al aprender cosas nuevas.", "intrinseca"],
        ["Porque disfruto superándome en mis estudios.", "intrinseca"],
        ["Por el interés genuino que me despiertan los temas de mi carrera.", "intrinseca"],
        ["Porque leer y descubrir ideas nuevas me resulta gratificante.", "intrinseca"],
        ["Por la satisfacción de dominar materias complejas.", "intrinseca"],
        ["Porque quiero demostrarme a mí mismo(a) que soy capaz de lograrlo.", "intrinseca"],
        ["Porque esto me ayudará a prepararme mejor para la carrera que elegí.", "extrinseca"],
        ["Para tener mejores oportunidades laborales en el futuro.", "extrinseca"],
        ["Para conseguir un empleo bien remunerado más adelante.", "extrinseca"],
        ["Porque completar mis estudios me dará mayor estabilidad.", "extrinseca"],
        ["Para cumplir con las expectativas de mi familia o entorno.", "extrinseca"],
        ["Honestamente no lo sé; a veces siento que pierdo el tiempo.", "amotivacion"],
        ["Me pregunto si realmente vale la pena seguir estudiando.", "amotivacion"],
        ["Me cuesta encontrar buenas razones para continuar con mis estudios.", "amotivacion"]
      ]
    }),

    // 58. P259 · TS4US
    P259: makeLikertSpec({
      id: "P259",
      sigla: "TS4US",
      shortTitle: "Tecnoestrés en Estudiantes Universitarios",
      subtitle: "Tecnología / IA · 11 ítems (versión Perú) · Escala 1–5",
      blockSize: 6,
      options: OPT_1_5_FREQ,
      highIsRisk: true,
      subLabels: { sobrecarga: "Sobrecarga y Complejidad", invasion: "Invasión y Fatiga Digital" },
      kpis: [["Extensión", "11 ítems"], ["Factores", "2 dimensiones"], ["Rango", "11–55 pts"], ["Duración", "3 min"]],
      consigna: "Indica con qué frecuencia te sientes así al usar tecnologías digitales para tus estudios (1 = Nunca a 5 = Siempre).",
      sourceNote: "TS4US, versión peruana abreviada de 11 ítems de acceso libre.",
      items: [
        ["La tecnología me obliga a trabajar mucho más rápido en mis tareas.", "sobrecarga"],
        ["Siento que debo atender demasiado contenido digital al mismo tiempo.", "sobrecarga"],
        ["Me cuesta adaptarme a las constantes actualizaciones de plataformas educativas.", "sobrecarga"],
        ["A veces no sé suficiente tecnología para resolver mis tareas eficientemente.", "sobrecarga"],
        ["Siento que la carga de trabajo académico aumenta por el uso de herramientas digitales.", "sobrecarga"],
        ["Me siento obligado(a) a estar conectado(a) incluso fuera de horario de clases.", "invasion"],
        ["Las notificaciones académicas interrumpen mi tiempo personal o de descanso.", "invasion"],
        ["Termino mentalmente agotado(a) después de pasar horas frente a la pantalla.", "invasion"],
        ["Me resulta difícil desconectarme de los dispositivos al finalizar el día.", "invasion"],
        ["Siento que mi vida personal se ve invadida por la conectividad constante.", "invasion"],
        ["El uso intensivo de tecnología para estudiar me genera tensión o fatiga.", "invasion"]
      ]
    }),

    // 59. P214 · CCD (DigComp-ISTE)
    P214: makeLikertSpec({
      id: "P214",
      sigla: "CCD",
      shortTitle: "Competencias Digitales Universitarias",
      subtitle: "Tecnología / IA · 18 ítems · 4 dimensiones · Escala 1–5",
      blockSize: 6,
      options: OPT_1_5_AGREE,
      subLabels: { info: "Información y Datos", com: "Comunicación Digital", creacion: "Creación de Contenidos", seg: "Seguridad y Ética" },
      kpis: [["Extensión", "18 ítems"], ["Dimensiones", "4 áreas DigComp"], ["Rango", "18–90 pts"], ["Duración", "4–5 min"]],
      consigna: "Evalúa tu nivel de acuerdo con cada afirmación sobre tus competencias digitales académicas (1 a 5).",
      sourceNote: "CCD basado en estándares DigComp / ISTE (versión Perú AFC de 18 ítems).",
      items: [
        ["Sé buscar información académica confiable utilizando filtros y bases de datos.", "info"],
        ["Evalúo críticamente la veracidad de las fuentes que encuentro en internet.", "info"],
        ["Organizo y almaceno mis archivos académicos de forma ordenada en la nube.", "info"],
        ["Sé gestionar referencias bibliográficas usando herramientas digitales.", "info"],
        ["Puedo diferenciar información científica de opiniones no verificadas.", "info"],
        ["Me comunico de forma clara y respetuosa en entornos virtuales académicos.", "com"],
        ["Colaboro eficazmente en documentos compartidos con compañeros(as).", "com"],
        ["Participo activamente en foros o sesiones virtuales de aprendizaje.", "com"],
        ["Adapto mi estilo de comunicación digital según la audiencia.", "com"],
        ["Sé crear presentaciones visuales claras y efectivas.", "creacion"],
        ["Puedo editar textos, tablas o gráficos de forma competente.", "creacion"],
        ["Integro recursos multimedia (audio, imagen, video) en mis trabajos.", "creacion"],
        ["Respeto los derechos de autor y cito correctamente los recursos digitales.", "creacion"],
        ["Uso herramientas digitales para resolver problemas académicos complejos.", "creacion"],
        ["Protejo mis cuentas con contraseñas seguras y buenas prácticas.", "seg"],
        ["Reconozco intentos básicos de estafa, suplantación o enlaces inseguros.", "seg"],
        ["Cuido mi privacidad y huella digital en redes y plataformas.", "seg"],
        ["Mantengo un uso equilibrado y saludable de los dispositivos digitales.", "seg"]
      ]
    }),

    // 60. P285 · RMS (Relationship Maintenance Scale)
    P285: makeLikertSpec({
      id: "P285",
      sigla: "RMS",
      shortTitle: "Mantenimiento de la Relación de Pareja",
      subtitle: "Pareja · 14 ítems · 4 factores · Escala 1–5",
      blockSize: 5,
      options: OPT_1_5_FREQ,
      subLabels: { positividad: "Positividad", apertura: "Apertura y Diálogo", seguridad: "Garantías y Compromiso", apoyo: "Tareas y Apoyo" },
      kpis: [["Extensión", "14 ítems"], ["Factores", "4 estrategias"], ["Rango", "14–70 pts"], ["Duración", "3–4 min"]],
      consigna: "Indica con qué frecuencia realizas estas acciones para cuidar y mantener tu relación de pareja (1 = Nunca a 5 = Siempre).",
      sourceNote: "RMS, escala de conductas de mantenimiento relacional de uso abierto.",
      items: [
        ["Intento ser amable y considerado(a) con mi pareja.", "positividad"],
        ["Procuro mantener un ambiente alegre y optimista cuando estamos juntos.", "positividad"],
        ["Expreso agradecimiento por los gestos de mi pareja.", "positividad"],
        ["Comparto mis pensamientos y sentimientos abiertamente con mi pareja.", "apertura"],
        ["Hablo sobre lo que espero de nuestra relación.", "apertura"],
        ["Escucho con atención cuando mi pareja necesita desahogarse.", "apertura"],
        ["Conversamos con calma sobre los desacuerdos antes de que crezcan.", "apertura"],
        ["Le demuestro a mi pareja cuánto significa para mí.", "seguridad"],
        ["Hablo sobre planes futuros que nos incluyen a ambos.", "seguridad"],
        ["Le hago saber que puede contar conmigo en momentos difíciles.", "seguridad"],
        ["Reafirmo mi compromiso con la relación.", "seguridad"],
        ["Compartimos de manera justa las tareas y responsabilidades cotidianas.", "apoyo"],
        ["Apoyo a mi pareja en sus metas personales, laborales o de estudio.", "apoyo"],
        ["Respetamos y cuidamos el vínculo con nuestras redes de apoyo.", "apoyo"]
      ]
    }),

    // 61. P343 · SWING (Interacción Trabajo–Familia)
    P343: makeLikertSpec({
      id: "P343",
      sigla: "SWING",
      shortTitle: "Interacción Trabajo–Familia (Nijmegen)",
      subtitle: "Familia y trabajo · 22 ítems · 4 factores · Escala 0–3",
      blockSize: 6,
      options: OPT_0_3_FREQ,
      subLabels: { negTF: "Conflicto Trabajo → Familia", negFT: "Conflicto Familia → Trabajo", posTF: "Enriquecimiento Trabajo → Familia", posFT: "Enriquecimiento Familia → Trabajo" },
      riskSubs: ["negTF", "negFT"],
      kpis: [["Extensión", "22 ítems"], ["Factores", "2 Neg. · 2 Pos."], ["Escala", "0 a 3"], ["Duración", "5–6 min"]],
      consigna: "Indica con qué frecuencia ocurren estas interacciones entre tu trabajo y tu vida familiar o personal (0 = Nunca a 3 = Siempre).",
      sourceNote: "Geurts et al. (2005), SWING de acceso abierto para investigación organizacional y familiar.",
      items: [
        ["¿Te resulta difícil cumplir tus obligaciones familiares por pensar en el trabajo?", "negTF"],
        ["¿Tu horario laboral dificulta atender responsabilidades en casa?", "negTF"],
        ["¿Llegas tan cansado(a) del trabajo que te cuesta disfrutar con tu familia?", "negTF"],
        ["¿Las exigencias laborales te impiden dedicar tiempo a tus seres queridos?", "negTF"],
        ["¿Tienes que cancelar planes familiares por motivos de trabajo?", "negTF"],
        ["¿La tensión del trabajo te pone irritable en casa?", "negTF"],
        ["¿Tienes poco tiempo para descansar en casa por la carga laboral?", "negTF"],
        ["¿Tu trabajo interfiere con tus aficiones o vida social?", "negTF"],
        ["¿Las responsabilidades familiares dificultan tu concentración en el trabajo?", "negFT"],
        ["¿Los problemas en casa te restan energía en tu jornada laboral?", "negFT"],
        ["¿Llegas cansado(a) al trabajo debido a tus tareas domésticas o familiares?", "negFT"],
        ["¿Tu situación familiar te impide rendir como quisieras en el trabajo?", "negFT"],
        ["¿Después de un buen día en el trabajo te sientes con mejor ánimo en casa?", "posTF"],
        ["¿Las habilidades adquiridas en el trabajo te ayudan a organizarte mejor en casa?", "posTF"],
        ["¿Cumplir metas laborales te motiva a disfrutar más tu vida familiar?", "posTF"],
        ["¿Tu trabajo te permite tener mejores relaciones fuera del ámbito laboral?", "posTF"],
        ["¿Te sientes más competente en casa gracias a lo que aprendes trabajando?", "posTF"],
        ["¿Después de pasar tiempo con tu familia te sientes con más energía para trabajar?", "posFT"],
        ["¿El apoyo de tu familia te ayuda a rendir mejor en tu trabajo?", "posFT"],
        ["¿Las responsabilidades familiares te ayudan a priorizar mejor en el trabajo?", "posFT"],
        ["¿Un buen ambiente en casa mejora tu estado de ánimo en la oficina/estudio?", "posFT"],
        ["¿Tu vida familiar te aporta perspectiva positiva frente a los retos laborales?", "posFT"]
      ]
    }),

    // 62. P434 · FLS / EPP (Probabilidad de Perdón)
    P434: makeLikertSpec({
      id: "P434",
      sigla: "FLS / EPP",
      shortTitle: "Escala de Probabilidad de Perdón",
      subtitle: "Bienestar psicológico · 8 ítems · Escala 1–5 · Total 8–40",
      blockSize: 4,
      options: OPT_1_5_PROB,
      subLabels: { perdon: "Disposición al Perdón" },
      kpis: [["Extensión", "8 ítems"], ["Rango", "8–40 pts"], ["Versión", "8 ítems (Perú)"], ["Duración", "2–3 min"]],
      consigna: "Imagina que alguien comete una falta o error que te afecta. Indica qué tan probable es que termines perdonándolo(a) (1 = Muy improbable a 5 = Muy probable).",
      sourceNote: "Rye et al. (2001), Forgiveness Likelihood Scale (versión de 8 ítems validada en Perú).",
      items: [
        ["Un amigo(a) cuenta un rumor falso sobre ti y luego se disculpa.", "perdon"],
        ["Alguien cercano olvida un compromiso muy importante para ti.", "perdon"],
        ["Un compañero(a) se lleva el crédito de una idea que construyeron juntos.", "perdon"],
        ["Un familiar hace un comentario hiriente en medio de una discusión.", "perdon"],
        ["Alguien te miente sobre un asunto personal relevante y pide perdón.", "perdon"],
        ["Una persona cercana te falla en un momento en que necesitabas apoyo.", "perdon"],
        ["Un conocido daña por descuido un objeto valioso para ti.", "perdon"],
        ["Alguien te critica injustamente frente a otras personas.", "perdon"]
      ]
    }),

    // 63. P316 · BERQ-PA (Regulación Emocional Conductual)
    P316: makeLikertSpec({
      id: "P316",
      sigla: "BERQ-PA",
      shortTitle: "Regulación Emocional Conductual (BERQ)",
      subtitle: "Emocional · 18 ítems · 5 factores · Escala 1–5",
      blockSize: 6,
      options: OPT_1_5_FREQ,
      subLabels: {
        distraccion: "Búsqueda de Distracción",
        retirada: "Retirada",
        afrontamiento: "Afrontamiento Activo",
        apoyo: "Búsqueda de Apoyo Social",
        ignorancia: "Evitación / Ignorar"
      },
      riskSubs: ["retirada", "ignorancia"],
      kpis: [["Extensión", "18 ítems"], ["Factores", "5 estrategias"], ["Versión", "Perú (18 ítems)"], ["Duración", "4–5 min"]],
      consigna: "Cuando te enfrentas a situaciones muy estresantes, ¿con qué frecuencia haces lo siguiente? (1 = Nunca a 5 = Siempre).",
      sourceNote: "Kraaij & Garnefski (2019; adaptación peruana BERQ-PA de 18 ítems).",
      items: [
        ["Me involucro en otras actividades para despejar la mente.", "distraccion"],
        ["Hago algo que me gusta para pensar en otra cosa.", "distraccion"],
        ["Busco distraerme haciendo tareas distintas.", "distraccion"],
        ["Me aparto de otras personas para estar a solas.", "retirada"],
        ["Evito reunirme con amigos(as) o familiares por un tiempo.", "retirada"],
        ["Me encierro en mí mismo(a) y limito el contacto social.", "retirada"],
        ["Prefiero quedarme solo(a) cuando algo me sobrepasa.", "retirada"],
        ["Intento abordar directamente el problema.", "afrontamiento"],
        ["Tomo medidas concretas para solucionar lo que me preocupa.", "afrontamiento"],
        ["Actúo para cambiar la situación si está en mis manos.", "afrontamiento"],
        ["Organizo un plan de acción para enfrentar la dificultad.", "afrontamiento"],
        ["Busco a alguien con quien compartir lo que siento.", "apoyo"],
        ["Pido consejos a personas de confianza.", "apoyo"],
        ["Me apoyo en amigos(as) o familiares para sentirme mejor.", "apoyo"],
        ["Hablo sobre lo que pasó para obtener otra perspectiva.", "apoyo"],
        ["Intento ignorar lo que ocurrió.", "ignorancia"],
        ["Actúo como si el problema no existiera.", "ignorancia"],
        ["Evito pensar en la situación y la dejo pasar.", "ignorancia"]
      ]
    }),

    // 64. P323 · SAS (Morokoff, Asertividad Sexual)
    P323: makeLikertSpec({
      id: "P323",
      sigla: "SAS (Morokoff)",
      shortTitle: "Escala de Asertividad Sexual",
      subtitle: "Diversidad y salud sexual · 18 ítems · 3 dimensiones · 1–5",
      blockSize: 6,
      options: OPT_1_5_FREQ,
      subLabels: { inicio: "Iniciativa y Comunicación", negativa: "Derecho a Decir No", proteccion: "Prevención y Autocuidado" },
      kpis: [["Extensión", "18 ítems"], ["Dimensiones", "3 × 6 ítems"], ["Rango", "18–90 pts"], ["Duración", "4–5 min"]],
      consigna: "Indica con qué frecuencia expresas o practicas estas conductas en tus relaciones afectivo-sexuales (1 = Nunca a 5 = Siempre).",
      sourceNote: "Morokoff et al. (1997), Sexual Assertiveness Scale de uso libre para investigación.",
      items: [
        ["Comunico claramente a mi pareja qué me gusta en la intimidad.", "inicio"],
        ["Tomo la iniciativa cuando deseo acercamiento afectivo o sexual.", "inicio"],
        ["Le hago saber a mi pareja cómo me siento durante la intimidad.", "inicio"],
        ["Expreso mis deseos y preferencias sin sentir vergüenza.", "inicio"],
        ["Puedo pedir cambios si algo no me resulta cómodo.", "inicio"],
        ["Me siento libre de iniciar conversaciones sobre nuestra vida íntima.", "inicio"],
        ["Digo «no» con firmeza cuando no tengo ganas de tener relaciones.", "negativa"],
        ["Mantengo mi decisión aunque mi pareja insista.", "negativa"],
        ["Respeto mis propios límites y tiempos en la intimidad.", "negativa"],
        ["Si me siento incómodo(a), detengo la situación sin sentirme culpable.", "negativa"],
        ["Siento que tengo derecho a rechazar prácticas que no deseo.", "negativa"],
        ["Puedo expresar un límite de forma tranquila y directa.", "negativa"],
        ["Propongo el uso de métodos de protección cuando corresponde.", "proteccion"],
        ["Insisto en cuidarnos aunque a mi pareja le parezca innecesario.", "proteccion"],
        ["Converso sobre salud sexual y prevención antes de intimar.", "proteccion"],
        ["Me aseguro de contar con protección disponible si planeo intimar.", "proteccion"],
        ["Evito ceder a presiones para no usar protección.", "proteccion"],
        ["Asumo un rol activo en el cuidado de mi salud sexual.", "proteccion"]
      ]
    }),

    // 65. P365 · SCS (Herrera, Sentido de Capacidad)
    P365: makeLikertSpec({
      id: "P365",
      sigla: "SCS (Herrera)",
      shortTitle: "Escala de Sentido de Capacidad",
      subtitle: "Bienestar psicológico · 10 ítems · Escala 1–5 · Total 10–50",
      options: OPT_1_5_AGREE,
      subLabels: { capacidad: "Sentido de Capacidad" },
      kpis: [["Extensión", "10 ítems"], ["Rango", "10–50 pts"], ["Versión", "10 ítems (Perú)"], ["Duración", "2–3 min"]],
      consigna: "Indica tu grado de acuerdo con cada afirmación sobre cómo percibes tus capacidades personales (1 a 5).",
      sourceNote: "SCS (Herrera, versión depurada de 10 ítems para investigación en Perú).",
      items: [
        ["Me siento capaz de aprender cosas nuevas cuando me lo propongo.", "capacidad"],
        ["Confío en mis habilidades para sacar adelante mis proyectos.", "capacidad"],
        ["Puedo organizar mi tiempo para cumplir mis metas.", "capacidad"],
        ["Reconozco mis talentos y sé cómo aprovecharlos.", "capacidad"],
        ["Incluso ante retos difíciles, siento que puedo encontrar soluciones.", "capacidad"],
        ["Me considero una persona con recursos para salir adelante.", "capacidad"],
        ["Puedo tomar decisiones importantes con seguridad.", "capacidad"],
        ["Cuando cometo un error, sé que tengo la capacidad de corregirlo.", "capacidad"],
        ["Me siento preparado(a) para asumir nuevas responsabilidades.", "capacidad"],
        ["Tengo confianza en que puedo alcanzar lo que me propongo con esfuerzo.", "capacidad"]
      ]
    }),

    // 66. P355 · MoINV-U
    P355: makeLikertSpec({
      id: "P355",
      sigla: "MoINV-U",
      shortTitle: "Motivación hacia la Investigación Universitaria",
      subtitle: "Académico · 16 ítems · Escala 1–5 · Total 16–80",
      blockSize: 4,
      options: OPT_1_5_AGREE,
      subLabels: { interes: "Interés y Curiosidad", utilidad: "Utilidad Profesional", autoeficacia: "Disposición y Logro" },
      kpis: [["Extensión", "16 ítems"], ["Factores", "3 dimensiones"], ["Rango", "16–80 pts"], ["Duración", "4 min"]],
      consigna: "Indica tu grado de acuerdo con cada afirmación sobre tu motivación para investigar en la universidad (1 a 5).",
      sourceNote: "MoINV-U, escala de motivación hacia la investigación en universitarios de acceso abierto.",
      items: [
        ["Me entusiasma descubrir respuestas a preguntas mediante la investigación.", "interes"],
        ["Disfruto leyendo artículos científicos sobre temas de mi carrera.", "interes"],
        ["Siento curiosidad por analizar datos y comprobar hipótesis.", "interes"],
        ["Me interesa participar en proyectos o semilleros de investigación.", "interes"],
        ["Investigar me resulta una actividad intelectualmente estimulante.", "interes"],
        ["Aprender a investigar es muy útil para mi futuro profesional.", "utilidad"],
        ["Las habilidades de investigación me ayudarán a tomar mejores decisiones.", "utilidad"],
        ["Investigar mejora la calidad de mi formación universitaria.", "utilidad"],
        ["Me parece valioso contribuir con nuevo conocimiento en mi área.", "utilidad"],
        ["Publicar o presentar resultados de investigación aportaría a mi perfil.", "utilidad"],
        ["Me siento motivado(a) para culminar mi tesis o proyecto de investigación.", "autoeficacia"],
        ["Estoy dispuesto(a) a dedicar tiempo extra para aprender metodología.", "autoeficacia"],
        ["Me esfuerzo por mejorar mi redacción académica y análisis crítico.", "autoeficacia"],
        ["Busco retroalimentación de docentes o asesores para avanzar.", "autoeficacia"],
        ["Me siento capaz de formular un problema de investigación claro.", "autoeficacia"],
        ["Me enorgullece superar los retos que implica investigar.", "autoeficacia"]
      ]
    })
  };

  if (typeof window !== "undefined" && window.KHIPUPSI_PILOT_ENGINE) {
    window.KHIPUPSI_PILOT_ENGINE.registerTests(PACK5_TESTS);
  }
  if (typeof module !== "undefined" && module.exports) {
    module.exports = PACK5_TESTS;
  }
})();
