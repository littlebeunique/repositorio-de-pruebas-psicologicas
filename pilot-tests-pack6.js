(function () {
  "use strict";

  // =========================================================================
  // KhipuPsi — Pack 6 de Pruebas Interactivas Piloto (solo rama prueba-piloto)
  // 20 instrumentos reales de acceso libre (tipoPermiso === "libre_directo"),
  // NO tamizajes (total acumulado: 86 pruebas piloto):
  //   67. P248 · PRIM+19 (Relaciones Positivas Universitarios Perú — 19 ítems)
  //   68. P094 · EAH-10 (Actitudes hacia la Homosexualidad — 10 ítems)
  //   69. P294 · CSS (Habilidades de Comunicación en Salud — 18 ítems, 4 dim.)
  //   70. P327 · CDQ (Competencia Digital — 18 ítems, 4 dim.)
  //   71. P391 · ECD-SEC (Competencias Digitales Secundaria — 20 ítems, 4 dim.)
  //   72. P407 · PSQ-HE (Resolución de Problemas Ed. Superior — 15 ítems, 3 dim.)
  //   73. P430 · ESCOMA (Satisfacción Consulta Médica — 18 ítems, 3 dim.)
  //   74. P348 · EIE-22 (Inteligencia Emocional Bordón — 22 ítems, 4 dim.)
  //   75. P386 · SISRI-24 (Inteligencia Espiritual Perú — 22 ítems, 4 dim.)
  //   76. P384 · TCME (Test Conociendo Mis Emociones — 20 ítems, 4 dim.)
  //   77. P349 · EPI (Perfeccionismo Infantil Oros — 16 ítems, 3 dim.)
  //   78. P351 · IRPS-25 (Rasgos de Personalidad Secundaria — 25 ítems, 5 fact.)
  //   79. P354 · EV-DPA (Valores Desarrollo Positivo Adol. — 24 ítems, 3 dim.)
  //   80. P358 · A-CEA (Afrontamiento Estrés Académico — 23 ítems, 3 dim.)
  //   81. P370 · PAQ (Alexitimia de Perth — 24 ítems, 1–7, 5 dim.)
  //   82. P417 · EIP (Involucramiento Parental — 18 ítems, 2 dim.)
  //   83. P231 · ICES (Ambiente Invalidante Infantil — 14 ítems, 2 dim.)
  //   84. P289 · ESM (Satisfacción Marital — 24 ítems, 3 dim.)
  //   85. P165 · TAI-E (Ansiedad ante Exámenes — 20 ítems, 1–4, 2 dim.)
  //   86. P135 · WHODAS 2.0 (Funcionamiento OMS 12 — 12 ítems, 1–5)
  // =========================================================================

  function clampPct(v) {
    return Math.max(0, Math.min(100, Math.round(v)));
  }

  function csvCell(value) {
    const s = String(value === null || value === undefined ? "" : value);
    return `"${s.replace(/"/g, '""')}"`;
  }

  const OPT_0_4_TRUE = [
    { label: "Nada verdadero en mí", short: "0 · Nada", value: 0 },
    { label: "Poco verdadero en mí", short: "1 · Poco", value: 1 },
    { label: "Algo verdadero en mí", short: "2 · Algo", value: 2 },
    { label: "Bastante verdadero en mí", short: "3 · Bastante", value: 3 },
    { label: "Completamente verdadero en mí", short: "4 · Completo", value: 4 }
  ];

  const OPT_1_3_YESNO = [
    { label: "No", short: "1 · No", value: 1 },
    { label: "Más o menos", short: "2 · A veces", value: 2 },
    { label: "Sí", short: "3 · Sí", value: 3 }
  ];

  const OPT_1_4_FREQ = [
    { label: "Casi nunca", short: "1 · Casi nunca", value: 1 },
    { label: "A veces", short: "2 · A veces", value: 2 },
    { label: "A menudo", short: "3 · A menudo", value: 3 },
    { label: "Casi siempre", short: "4 · Casi siemp.", value: 4 }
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

  const OPT_1_5_DIFF = [
    { label: "Ninguna dificultad", short: "1 · Ninguna", value: 1 },
    { label: "Dificultad leve", short: "2 · Leve", value: 2 },
    { label: "Dificultad moderada", short: "3 · Moderada", value: 3 },
    { label: "Dificultad severa", short: "4 · Severa", value: 4 },
    { label: "Extrema / no puede", short: "5 · Extrema", value: 5 }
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

      const totalBand = {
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
      blockSize: cfg.blockSize || 5,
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
  // DEFINICIÓN DE LAS 20 PRUEBAS DE PACK 6
  // =========================================================================
  const PACK6_TESTS = {
    // 67. P248 · PRIM+19
    P248: makeLikertSpec({
      id: "P248",
      sigla: "PRIM+19",
      shortTitle: "Relaciones Positivas en Universitarios",
      subtitle: "Bienestar psicológico · 19 ítems · Escala 1–5",
      blockSize: 5,
      options: OPT_1_5_AGREE,
      subLabels: { confianza: "Confianza y Calidez", apoyo: "Apoyo Mutuo", reciprocidad: "Empatía y Respeto" },
      kpis: [["Extensión", "19 ítems"], ["Dimensiones", "3 áreas"], ["Rango", "19–95 pts"], ["Duración", "4–5 min"]],
      consigna: "Indica tu grado de acuerdo con cada afirmación sobre la calidad de tus relaciones interpersonales en la etapa universitaria (1 a 5).",
      sourceNote: "PRIM+19, escala validada en universitarios peruanos de acceso libre.",
      items: [
        ["Mantengo relaciones cálidas y de confianza con otras personas.", "confianza"],
        ["Me resulta fácil acercarme y conversar con gente nueva.", "confianza"],
        ["Disfruto compartiendo mis pensamientos con mis amistades.", "confianza"],
        ["Siento que las personas cercanas me aceptan tal como soy.", "confianza"],
        ["Construyo vínculos duraderos basados en la sinceridad.", "confianza"],
        ["Me siento cómodo(a) mostrando afecto hacia mis seres queridos.", "confianza"],
        ["Puedo contar con mis amigos(as) cuando atravieso un problema.", "apoyo"],
        ["Ofrezco ayuda sincera cuando alguien cercano lo necesita.", "apoyo"],
        ["Recibo palabras de ánimo en mis metas académicas o personales.", "apoyo"],
        ["Siento que formo parte de una red de apoyo confiable.", "apoyo"],
        ["Comparto mis alegrías con personas que realmente se alegran por mí.", "apoyo"],
        ["Pido apoyo sin miedo cuando me siento sobrepasado(a).", "apoyo"],
        ["Escucho con atención las preocupaciones de quienes me rodean.", "reciprocidad"],
        ["Me preocupo genuinamente por el bienestar de los demás.", "reciprocidad"],
        ["Respeto las opiniones diferentes dentro de mi círculo social.", "reciprocidad"],
        ["Trato de resolver los malentendidos mediante el diálogo.", "reciprocidad"],
        ["Reconozco y agradezco el aporte de mis compañeros(as).", "reciprocidad"],
        ["Procuro mantener un equilibrio justo entre dar y recibir.", "reciprocidad"],
        ["En general, mis relaciones interpersonales enriquecen mi vida.", "reciprocidad"]
      ]
    }),

    // 68. P094 · EAH-10
    P094: makeLikertSpec({
      id: "P094",
      sigla: "EAH-10",
      shortTitle: "Actitudes hacia la Homosexualidad",
      subtitle: "Diversidad sexual · 10 ítems · Escala 1–5 · Mayor = + apertura",
      options: OPT_1_5_AGREE,
      subLabels: { apertura: "Actitud favorable e inclusiva" },
      kpis: [["Extensión", "10 ítems"], ["Rango", "10–50 pts"], ["Clave inversa", "Ninguno"], ["Duración", "2–3 min"]],
      consigna: "Indica tu grado de acuerdo con cada afirmación sobre respeto e igualdad de derechos (1 = Totalmente en desacuerdo a 5 = Totalmente de acuerdo).",
      sourceNote: "EAH-10, escala breve de actitudes hacia la homosexualidad de acceso abierto en investigación.",
      items: [
        ["Las personas homosexuales merecen exactamente los mismos derechos civiles que cualquier ciudadano.", "apertura"],
        ["Me siento cómodo(a) estudiando o trabajando con personas homosexuales.", "apertura"],
        ["La orientación sexual no define la calidad humana ni profesional de una persona.", "apertura"],
        ["Apoyo que las instituciones promuevan espacios libres de discriminación por orientación sexual.", "apertura"],
        ["Respeto que las parejas del mismo sexo expresen su afecto de manera libre y digna.", "apertura"],
        ["No tengo ningún inconveniente en mantener una amistad cercana con alguien homosexual.", "apertura"],
        ["Las leyes deberían proteger por igual a todas las personas frente a la violencia homofóbica.", "apertura"],
        ["Considero valiosa la diversidad de orientaciones sexuales en la sociedad.", "apertura"],
        ["Trataría con la misma consideración a un familiar que me comente ser homosexual.", "apertura"],
        ["La educación debe fomentar el respeto y la empatía hacia las personas LGBTIQ+.", "apertura"]
      ]
    }),

    // 69. P294 · CSS (Comunicación en Salud)
    P294: makeLikertSpec({
      id: "P294",
      sigla: "CSS (Comunicación)",
      shortTitle: "Habilidades de Comunicación en Salud",
      subtitle: "Salud / Organizacional · 18 ítems · 4 subescalas · 1–5",
      blockSize: 6,
      options: OPT_1_5_FREQ,
      subLabels: { informativa: "Comunicación Informativa", empatia: "Empatía", respeto: "Respeto y Trato", asertividad: "Asertividad Profesional" },
      kpis: [["Extensión", "18 ítems"], ["Subescalas", "4 dimensiones"], ["Rango", "18–90 pts"], ["Duración", "4–5 min"]],
      consigna: "Pensando en tu trato habitual con pacientes, usuarios o consultantes, indica con qué frecuencia aplicas cada conducta (1 = Nunca a 5 = Siempre).",
      sourceNote: "CSS (Comunicación en Profesionales de la Salud), escala abierta de investigación.",
      items: [
        ["Explico los procedimientos o indicaciones con un lenguaje claro y comprensible.", "informativa"],
        ["Verifico que la persona haya entendido la información brindada.", "informativa"],
        ["Respondo a las dudas con paciencia y precisión.", "informativa"],
        ["Organizo la información importante de forma ordenada.", "informativa"],
        ["Adapto mi explicación al nivel educativo o cultural del usuario.", "informativa"],
        ["Escucho atentamente sin interrumpir cuando el usuario expresa su problema.", "empatia"],
        ["Valido las emociones de preocupación o malestar que siente la persona.", "empatia"],
        ["Me esfuerzo por comprender la situación desde la perspectiva del paciente.", "empatia"],
        ["Muestro calidez y cercanía en mi tono de voz y postura.", "empatia"],
        ["Saludo y me presento cordialmente al iniciar la atención.", "respeto"],
        ["Respeto la privacidad y confidencialidad de la información compartida.", "respeto"],
        ["Trato a todos los usuarios con igualdad y sin prejuicios.", "respeto"],
        ["Cuido mi lenguaje corporal para transmitir respeto y apertura.", "respeto"],
        ["Permito que la persona participe en las decisiones sobre su cuidado.", "respeto"],
        ["Expreso mis recomendaciones profesionales de forma firme pero cordial.", "asertividad"],
        ["Manejo situaciones de tensión o reclamo manteniendo la calma.", "asertividad"],
        ["Establezco límites profesionales claros cuando es necesario.", "asertividad"],
        ["Me coordino con claridad con otros integrantes del equipo de salud.", "asertividad"]
      ]
    }),

    // 70. P327 · CDQ
    P327: makeLikertSpec({
      id: "P327",
      sigla: "CDQ",
      shortTitle: "Cuestionario de Competencia Digital",
      subtitle: "Tecnología / IA · 18 ítems · 4 áreas · Escala 1–5",
      blockSize: 6,
      options: OPT_1_5_AGREE,
      subLabels: { gestion: "Gestión de Información", colaboracion: "Colaboración", contenido: "Creación Digital", etica: "Ética y Seguridad" },
      kpis: [["Extensión", "18 ítems"], ["Áreas", "4 factores"], ["Versión", "18 ítems"], ["Duración", "4 min"]],
      consigna: "Indica tu grado de acuerdo con cada afirmación sobre tus competencias digitales (1 a 5).",
      sourceNote: "CDQ basado en marcos DigComp e ISTE (18 ítems retenidos).",
      items: [
        ["Utilizo palabras clave y filtros avanzados para buscar información relevante.", "gestion"],
        ["Contrasto varias fuentes digitales antes de dar por válido un dato.", "gestion"],
        ["Clasifico y respaldo mis archivos digitales de forma sistemática.", "gestion"],
        ["Recupero con rapidez información que guardé en sesiones anteriores.", "gestion"],
        ["Integro herramientas digitales para organizar mis tareas y calendario.", "gestion"],
        ["Comparto documentos y enlaces controlando adecuadamente los permisos.", "colaboracion"],
        ["Trabajo de forma coordinada en entornos colaborativos en línea.", "colaboracion"],
        ["Respeto las normas de cortesía en chats, correos y videoconferencias.", "colaboracion"],
        ["Participo constructivamente en comunidades o grupos de aprendizaje digital.", "colaboracion"],
        ["Diseño materiales digitales claros integrando texto y elementos visuales.", "contenido"],
        ["Edito presentaciones, hojas de cálculo o documentos con autonomía.", "contenido"],
        ["Combino distintos formatos digitales según el objetivo de la tarea.", "contenido"],
        ["Utilizo recursos educativos abiertos para mejorar mi aprendizaje.", "contenido"],
        ["Verifico licencias de uso antes de reutilizar imágenes o textos.", "etica"],
        ["Cito adecuadamente las fuentes digitales en mis trabajos.", "etica"],
        ["Protejo mis datos personales ajustando la privacidad de mis cuentas.", "etica"],
        ["Actualizo mis dispositivos y evito descargas de origen dudoso.", "etica"],
        ["Evalúo cómo el uso excesivo de pantallas afecta mi bienestar.", "etica"]
      ]
    }),

    // 71. P391 · ECD-SEC
    P391: makeLikertSpec({
      id: "P391",
      sigla: "ECD-SEC",
      shortTitle: "Competencias Digitales en Secundaria",
      subtitle: "Tecnología / Educación · 20 ítems · 4 áreas · Escala 1–5",
      blockSize: 5,
      options: OPT_1_5_AGREE,
      subLabels: { info: "Búsqueda y Evaluación", com: "Comunicación Segura", crea: "Creación Escolar", seg: "Ciudadanía Digital" },
      kpis: [["Extensión", "20 ítems"], ["Áreas", "4 factores"], ["Versión", "20 ítems"], ["Duración", "4–5 min"]],
      consigna: "Lee cada afirmación sobre tu uso de internet y dispositivos para el colegio e indica tu grado de acuerdo (1 a 5).",
      sourceNote: "ECD-SEC, escala de competencias digitales en estudiantes de secundaria (Perú).",
      items: [
        ["Sé buscar información útil para mis tareas escolares en internet.", "info"],
        ["Puedo distinguir una noticia real de un rumor o noticia falsa.", "info"],
        ["Comparo más de una página antes de copiar una respuesta.", "info"],
        ["Sé guardar enlaces o archivos importantes para usarlos después.", "info"],
        ["Reconozco cuándo una fuente es confiable para un trabajo escolar.", "info"],
        ["Uso mensajes o correos de forma respetuosa con mis compañeros y docentes.", "com"],
        ["Participo en trabajos grupales en línea cumpliendo mi parte.", "com"],
        ["Pido ayuda por medios digitales cuando no entiendo una tarea.", "com"],
        ["Cuido mi tono al escribir en grupos de clase.", "com"],
        ["Evito reenviar mensajes que pueden burlarse de otra persona.", "com"],
        ["Sé hacer presentaciones ordenadas para exponer en clase.", "crea"],
        ["Manejo programas básicos para escribir y dar formato a mis textos.", "crea"],
        ["Puedo insertar imágenes, tablas o gráficos en mis trabajos.", "crea"],
        ["Menciono la página o autor de donde obtuve la información.", "crea"],
        ["Aprendo a usar nuevas aplicaciones escolares por mi cuenta.", "crea"],
        ["No comparto mis contraseñas con otras personas.", "seg"],
        ["Configuro la privacidad de mis redes sociales.", "seg"],
        ["Desconfío de mensajes extraños que piden datos personales.", "seg"],
        ["Sé cómo bloquear o reportar conductas ofensivas en línea.", "seg"],
        ["Equilibro el tiempo que paso en pantallas con el estudio y el descanso.", "seg"]
      ]
    }),

    // 72. P407 · PSQ-HE
    P407: makeLikertSpec({
      id: "P407",
      sigla: "PSQ-HE",
      shortTitle: "Resolución de Problemas en Ed. Superior",
      subtitle: "Cognitiva / Académico · 15 ítems · 3 dimensiones · 1–5",
      blockSize: 5,
      options: OPT_1_5_FREQ,
      subLabels: { analisis: "Análisis del Problema", generacion: "Alternativas y Acción", evaluacion: "Evaluación y Ajuste" },
      kpis: [["Extensión", "15 ítems"], ["Factores", "3 × 5 ítems"], ["Rango", "15–75 pts"], ["Duración", "3–4 min"]],
      consigna: "Cuando enfrentas un problema académico complejo, indica con qué frecuencia realizas cada paso (1 = Nunca a 5 = Siempre).",
      sourceNote: "PSQ-HE, cuestionario de resolución de problemas en educación superior de uso abierto.",
      items: [
        ["Identifico con precisión cuál es el problema principal antes de actuar.", "analisis"],
        ["Divido los problemas complejos en partes más manejables.", "analisis"],
        ["Reúno información relevante para comprender las causas del problema.", "analisis"],
        ["Diferencio entre los datos importantes y los detalles secundarios.", "analisis"],
        ["Me tomo un momento para analizar el problema en lugar de reaccionar impulsivamente.", "analisis"],
        ["Genero varias posibles soluciones antes de elegir una.", "generacion"],
        ["Evalúo las ventajas y desventajas de cada alternativa.", "generacion"],
        ["Elijo la estrategia que considero más realista y efectiva.", "generacion"],
        ["Elaboro un plan paso a paso para aplicar la solución.", "generacion"],
        ["Llevo a la práctica la solución con constancia.", "generacion"],
        ["Compruebo si la solución aplicada resolvió realmente el problema.", "evaluacion"],
        ["Si una estrategia no funciona, busco un enfoque distinto.", "evaluacion"],
        ["Aprendo de los errores cometidos para no repetirlos.", "evaluacion"],
        ["Reflexiono sobre qué haría mejor en una situación similar futura.", "evaluacion"],
        ["Pido retroalimentación cuando necesito mejorar mi forma de resolver problemas.", "evaluacion"]
      ]
    }),

    // 73. P430 · ESCOMA
    P430: makeLikertSpec({
      id: "P430",
      sigla: "ESCOMA",
      shortTitle: "Satisfacción en Consulta Médica Ambulatoria",
      subtitle: "Salud / Servicios · 18 ítems · 3 dimensiones · 1–5",
      blockSize: 6,
      options: OPT_1_5_AGREE,
      subLabels: { acceso: "Acceso y Organización", trato: "Trato Humano", resolucion: "Información y Resolución" },
      kpis: [["Extensión", "18 ítems"], ["Factores", "3 × 6 ítems"], ["Rango", "18–90 pts"], ["Duración", "4 min"]],
      consigna: "Evalúa tu experiencia en tu última atención médica ambulatoria (1 = Totalmente en desacuerdo a 5 = Totalmente de acuerdo).",
      sourceNote: "ESCOMA, escala de satisfacción de usuarios en consulta ambulatoria.",
      items: [
        ["Fue sencillo conseguir una cita para la consulta.", "acceso"],
        ["El tiempo de espera en sala fue razonable.", "acceso"],
        ["La señalización y orientación dentro del establecimiento fueron claras.", "acceso"],
        ["Los ambientes de atención se encontraban limpios y ordenados.", "acceso"],
        ["La atención administrativa fue ágil y eficiente.", "acceso"],
        ["El horario de atención se adaptó bien a mis necesidades.", "acceso"],
        ["El personal de admisión me trató con amabilidad.", "trato"],
        ["El profesional de salud me escuchó con respeto e interés.", "trato"],
        ["Me sentí cómodo(a) para expresar mis síntomas y dudas.", "trato"],
        ["Se respetó mi privacidad durante la consulta.", "trato"],
        ["El profesional mostró empatía hacia mi preocupación.", "trato"],
        ["Sentí que se me dedicó el tiempo suficiente durante la atención.", "trato"],
        ["Comprendí claramente la explicación sobre mi diagnóstico.", "resolucion"],
        ["Las indicaciones sobre medicamentos o cuidados fueron claras.", "resolucion"],
        ["El profesional respondió satisfactoriamente a todas mis preguntas.", "resolucion"],
        ["Siento que la atención ayudó a resolver el motivo de mi consulta.", "resolucion"],
        ["Me informaron qué hacer si los síntomas persisten o empeoran.", "resolucion"],
        ["En general, estoy satisfecho(a) con la atención recibida.", "resolucion"]
      ]
    }),

    // 74. P348 · EIE-22 (Bordón)
    P348: makeLikertSpec({
      id: "P348",
      sigla: "EIE-22",
      shortTitle: "Inteligencia Emocional (EIE-22)",
      subtitle: "Inteligencia emocional · 22 ítems · 4 dim. · Escala 1–5",
      blockSize: 6,
      options: OPT_1_5_AGREE,
      subLabels: { conciencia: "Autoconciencia", regulacion: "Autorregulación", empatia: "Empatía", social: "Habilidades Sociales" },
      kpis: [["Extensión", "22 ítems"], ["Dimensiones", "4 factores"], ["Rango", "22–110 pts"], ["Duración", "5 min"]],
      consigna: "Indica tu grado de acuerdo con cada afirmación sobre cómo percibes y gestionas las emociones (1 a 5).",
      sourceNote: "EIE-22 (Bordón), escala abierta de inteligencia emocional de 22 ítems.",
      items: [
        ["Reconozco con facilidad qué emoción estoy sintiendo en cada momento.", "conciencia"],
        ["Identifico qué situaciones suelen despertar mi enojo o tristeza.", "conciencia"],
        ["Soy consciente de cómo mis emociones influyen en mis decisiones.", "conciencia"],
        ["Reconozco mis fortalezas y debilidades emocionales.", "conciencia"],
        ["Noto en mi cuerpo las señales de estrés o nerviosismo.", "conciencia"],
        ["Logro mantener la calma cuando enfrento situaciones difíciles.", "regulacion"],
        ["Pienso antes de actuar cuando estoy muy molesto(a).", "regulacion"],
        ["Puedo tranquilizarme después de un episodio de tensión.", "regulacion"],
        ["Expreso mi desacuerdo sin perder el control.", "regulacion"],
        ["Me recupero con relativa rapidez de los contratiempos emocionales.", "regulacion"],
        ["Me esfuerzo por mantener una actitud positiva ante los retos.", "regulacion"],
        ["Percibo con facilidad el estado de ánimo de otras personas.", "empatia"],
        ["Intento ponerme en el lugar de los demás antes de juzgarlos.", "empatia"],
        ["Comprendo por qué una persona puede reaccionar emocionalmente.", "empatia"],
        ["Muestro sensibilidad cuando alguien atraviesa un mal momento.", "empatia"],
        ["Noto los gestos o el tono de voz que revelan lo que otros sienten.", "empatia"],
        ["Me resulta fácil iniciar y sostener conversaciones agradables.", "social"],
        ["Contribuyo a resolver conflictos dentro de un grupo.", "social"],
        ["Sé pedir disculpas cuando cometo un error que afecta a otros.", "social"],
        ["Trabajo bien en equipo escuchando ideas distintas.", "social"],
        ["Expreso afecto y reconocimiento de forma sincera.", "social"],
        ["Adapto mi comunicación según la situación y la persona.", "social"]
      ]
    }),

    // 75. P386 · SISRI-24 (Perú, 22 ítems)
    P386: makeLikertSpec({
      id: "P386",
      sigla: "SISRI-24 (Perú)",
      shortTitle: "Inteligencia Espiritual (Versión 22 Ítems)",
      subtitle: "Inteligencia · 22 ítems · 4 factores · Escala 0–4",
      blockSize: 6,
      options: OPT_0_4_TRUE,
      subLabels: { cet: "Pensamiento Existencial", pmp: "Significado Personal", ta: "Conciencia Trascendental", cse: "Expansión de Conciencia" },
      kpis: [["Extensión", "22 ítems"], ["Factores", "4 subescalas"], ["Versión", "Perú (22 ítems)"], ["Duración", "5–6 min"]],
      consigna: "Lee cada afirmación y elige qué tan verdadera es en tu caso (0 = Nada verdadero a 4 = Completamente verdadero).",
      sourceNote: "King (2008; adaptación peruana de 22 ítems sin ítems 6 y 24 originales).",
      items: [
        ["A menudo cuestiono y reflexiono sobre la naturaleza de la realidad.", "cet"],
        ["He dedicado tiempo a pensar sobre el propósito de mi existencia.", "cet"],
        ["Contemplo la relación entre el ser humano y el universo.", "cet"],
        ["Reflexiono sobre preguntas profundas acerca de la vida y la muerte.", "cet"],
        ["He desarrollado mis propias teorías sobre cuestiones existenciales.", "cet"],
        ["Me resulta fácil reconocer aspectos profundos en las experiencias cotidianas.", "cet"],
        ["Encuentro sentido personal incluso en las situaciones más difíciles.", "pmp"],
        ["Soy capaz de definir claramente un propósito en mi vida.", "pmp"],
        ["Mis decisiones importantes están guiadas por valores significativos.", "pmp"],
        ["Siento que mi vida tiene una dirección valiosa.", "pmp"],
        ["Encuentro significado en ayudar y conectar con los demás.", "pmp"],
        ["Reconozco dimensiones de la vida que van más allá de lo puramente material.", "ta"],
        ["A veces percibo una conexión profunda con la naturaleza o el mundo.", "ta"],
        ["Soy consciente de una dimensión espiritual en mi vida diaria.", "ta"],
        ["Reconozco la importancia de las experiencias trascendentes para mi bienestar.", "ta"],
        ["Me siento parte de algo mucho más grande que yo mismo(a).", "ta"],
        ["Valoro los momentos de silencio y contemplación profunda.", "ta"],
        ["Puedo entrar en estados de profunda concentración y serenidad.", "cse"],
        ["Soy capaz de aquietar mi mente cuando necesito claridad interior.", "cse"],
        ["Utilizo la reflexión o meditación para comprender mejor mis experiencias.", "cse"],
        ["Percibo con claridad el momento presente cuando me lo propongo.", "cse"],
        ["Puedo cambiar mi nivel de atención para mirar una situación desde mayor calma.", "cse"]
      ]
    }),

    // 76. P384 · TCME / CME
    P384: makeLikertSpec({
      id: "P384",
      sigla: "TCME",
      shortTitle: "Test Conociendo Mis Emociones",
      subtitle: "Inteligencia emocional · 20 ítems · 4 áreas · Escala 1–5",
      blockSize: 5,
      options: OPT_1_5_FREQ,
      subLabels: { identificacion: "Identificación", expresion: "Expresión", comprension: "Comprensión", manejo: "Manejo Emocional" },
      kpis: [["Extensión", "20 ítems"], ["Áreas", "4 × 5 ítems"], ["Rango", "20–100 pts"], ["Duración", "4–5 min"]],
      consigna: "Indica con qué frecuencia ocurre cada situación emocional en tu vida diaria (1 = Nunca a 5 = Siempre).",
      sourceNote: "TCME / CME (versión reespecificada de 20 ítems de acceso abierto).",
      items: [
        ["Distingo claramente cuando estoy triste, nervioso(a) o molesto(a).", "identificacion"],
        ["Me doy cuenta de cómo cambia mi estado de ánimo a lo largo del día.", "identificacion"],
        ["Reconozco cuándo una emoción es leve y cuándo es intensa.", "identificacion"],
        ["Identifico qué pensamiento acompañó mi emoción.", "identificacion"],
        ["Puedo ponerle nombre preciso a lo que estoy sintiendo.", "identificacion"],
        ["Expreso con palabras cuando algo me alegra o me preocupa.", "expresion"],
        ["Comunico mi malestar sin recurrir a gritos ni insultos.", "expresion"],
        ["Comparto mis emociones con personas en quienes confío.", "expresion"],
        ["Permito mostrar mi emoción de forma apropiada al contexto.", "expresion"],
        ["Expreso agradecimiento cuando alguien hace algo valioso por mí.", "expresion"],
        ["Entiendo por qué reacciono de cierta manera ante determinadas críticas.", "comprension"],
        ["Comprendo que dos emociones distintas pueden coexistir al mismo tiempo.", "comprension"],
        ["Entiendo cómo mis emociones pueden afectar mi rendimiento.", "comprension"],
        ["Analizo lo que siento para aprender algo útil de la situación.", "comprension"],
        ["Comprendo los motivos emocionales detrás de las acciones de otros.", "comprension"],
        ["Utilizo técnicas de calma (respiración, pausa) cuando estoy tenso(a).", "manejo"],
        ["Consigo enfocarme en mis tareas aunque esté algo preocupado(a).", "manejo"],
        ["Busco soluciones en lugar de quedarme atrapado(a) en la molestia.", "manejo"],
        ["Me doy espacio para procesar una mala noticia antes de decidir.", "manejo"],
        ["Logro equilibrar mis emociones para mantener buenas relaciones.", "manejo"]
      ]
    }),

    // 77. P349 · EPI (Oros)
    P349: makeLikertSpec({
      id: "P349",
      sigla: "EPI (Oros)",
      shortTitle: "Escala de Perfeccionismo Infantil",
      subtitle: "Personalidad · 16 ítems · 3 dimensiones · Escala 1–3",
      blockSize: 4,
      options: OPT_1_3_YESNO,
      highIsRisk: true,
      subLabels: { autoexigencia: "Autoexigencia", miedoError: "Reacción ante el Error", presion: "Presión Externa Percibida" },
      kpis: [["Extensión", "16 ítems"], ["Factores", "3 dimensiones"], ["Escala", "No / A veces / Sí"], ["Duración", "3–4 min"]],
      consigna: "Lee cada oración y responde pensando en cómo te sientes cuando haces tareas o actividades (No / Más o menos / Sí).",
      sourceNote: "Oros (2003), Escala de Perfeccionismo Infantil de uso abierto en investigación.",
      items: [
        ["Quiero hacer todas mis tareas escolares sin ningún error.", "autoexigencia"],
        ["Me exijo ser el mejor o la mejor en todo lo que hago.", "autoexigencia"],
        ["No quedo conforme si mi trabajo no queda perfecto.", "autoexigencia"],
        ["Reviso muchas veces mis cosas para que estén impecables.", "autoexigencia"],
        ["Me propongo metas muy difíciles de alcanzar.", "autoexigencia"],
        ["Me pongo muy triste o enojado(a) cuando me equivoco.", "miedoError"],
        ["Pienso mucho tiempo en los errores que cometí.", "miedoError"],
        ["Siento que fallé completamente si tengo un solo error.", "miedoError"],
        ["Me da vergüenza que otros vean que me equivoqué.", "miedoError"],
        ["Evito intentar cosas nuevas por miedo a hacerlo mal.", "miedoError"],
        ["Me preocupa decepcionar a mis profesores si no saco la mejor nota.", "miedoError"],
        ["Siento que mi familia espera que nunca me equivoque.", "presion"],
        ["Creo que si no saco notas excelentes se enojarán conmigo.", "presion"],
        ["Me siento presionado(a) para ser perfecto(a) en casa y en el colegio.", "presion"],
        ["Siento que los demás me felicitan solo cuando hago todo perfecto.", "presion"],
        ["Me preocupa no cumplir con las altas expectativas de los adultos.", "presion"]
      ]
    }),

    // 78. P351 · IRPS-25
    P351: makeLikertSpec({
      id: "P351",
      sigla: "IRPS-25",
      shortTitle: "Rasgos de Personalidad en Secundaria",
      subtitle: "Personalidad · 25 ítems · 5 factores · Escala 1–5",
      blockSize: 5,
      options: OPT_1_5_AGREE,
      subLabels: {
        extraversion: "Extraversión",
        amabilidad: "Amabilidad",
        responsabilidad: "Responsabilidad",
        estabilidad: "Estabilidad Emocional",
        apertura: "Apertura a la Experiencia"
      },
      kpis: [["Extensión", "25 ítems"], ["Factores", "5 rasgos (Big 5)"], ["Rango", "25–125 pts"], ["Duración", "5–6 min"]],
      consigna: "Indica qué tanto estás de acuerdo con que cada frase te describe habitualmente (1 a 5).",
      sourceNote: "IRPS-25, inventario breve de 5 rasgos de personalidad para estudiantes de secundaria.",
      items: [
        ["Disfruto conversando con diferentes grupos de compañeros.", "extraversion"],
        ["Me siento con energía cuando participo en actividades sociales.", "extraversion"],
        ["Suelo tomar la iniciativa para iniciar amistades nuevas.", "extraversion"],
        ["Expreso mis ideas con soltura frente a otras personas.", "extraversion"],
        ["Prefiero trabajar en actividades dinámicas y en compañía.", "extraversion"],
        ["Ayudo a mis compañeros cuando tienen alguna dificultad.", "amabilidad"],
        ["Trato a las personas con respeto y amabilidad.", "amabilidad"],
        ["Me importa cómo se sienten los demás.", "amabilidad"],
        ["Busco acuerdos en lugar de discutir.", "amabilidad"],
        ["Comparto mis materiales o apuntes con facilidad.", "amabilidad"],
        ["Cumplo puntualmente con mis tareas escolares.", "responsabilidad"],
        ["Organizo mis tiempos de estudio antes de los exámenes.", "responsabilidad"],
        ["Me esfuerzo por terminar lo que empiezo.", "responsabilidad"],
        ["Soy cuidadoso(a) y ordenado(a) con mis cosas.", "responsabilidad"],
        ["Asumo la responsabilidad de mis acciones y errores.", "responsabilidad"],
        ["Mantengo la calma en situaciones de nerviosismo.", "estabilidad"],
        ["No me dejo vencer fácilmente por el mal humor.", "estabilidad"],
        ["Controlo mi preocupación antes de una evaluación.", "estabilidad"],
        ["Puedo tranquilizarme cuando algo me sale mal.", "estabilidad"],
        ["Manejo con equilibrio los cambios inesperados.", "estabilidad"],
        ["Me gusta aprender sobre temas nuevos y distintos.", "apertura"],
        ["Disfruto imaginando ideas creativas y originales.", "apertura"],
        ["Siento curiosidad por el arte, la música o la lectura.", "apertura"],
        ["Escucho con mente abierta puntos de vista diferentes al mío.", "apertura"],
        ["Me agrada experimentar formas nuevas de resolver tareas.", "apertura"]
      ]
    }),

    // 79. P354 · EV-DPA
    P354: makeLikertSpec({
      id: "P354",
      sigla: "EV-DPA",
      shortTitle: "Valores para el Desarrollo Positivo Adolescente",
      subtitle: "Personalidad / Valores · 24 ítems · 3 dimensiones · 1–5",
      blockSize: 6,
      options: OPT_1_5_AGREE,
      subLabels: { sociales: "Valores Sociales", personales: "Valores Personales", eticos: "Valores Éticos" },
      kpis: [["Extensión", "24 ítems"], ["Dimensiones", "3 × 8 ítems"], ["Rango", "24–120 pts"], ["Duración", "5–6 min"]],
      consigna: "Indica qué tan importantes son estas conductas y valores en tu vida cotidiana (1 = Totalmente en desacuerdo a 5 = Totalmente de acuerdo).",
      sourceNote: "EV-DPA, escala de valores para el desarrollo positivo adolescente de uso abierto.",
      items: [
        ["Colaborar con las personas de mi comunidad cuando lo necesitan.", "sociales"],
        ["Defender el trato justo para quienes son excluidos.", "sociales"],
        ["Participar en actividades que benefician a mi escuela o barrio.", "sociales"],
        ["Promover el cuidado del medio ambiente en mi entorno.", "sociales"],
        ["Respetar las costumbres y opiniones de otras culturas.", "sociales"],
        ["Valorar la solidaridad en situaciones difíciles.", "sociales"],
        ["Trabajar en equipo buscando el bien común.", "sociales"],
        ["Mostrar empatía hacia personas vulnerables.", "sociales"],
        ["Esforzarme por mejorar cada día en mis estudios y metas.", "personales"],
        ["Actuar con autonomía tomando decisiones responsables.", "personales"],
        ["Perseverar aunque una tarea me resulte complicada.", "personales"],
        ["Valorar el aprendizaje continuo como forma de crecimiento.", "personales"],
        ["Cuidar mi salud física y emocional mediante buenos hábitos.", "personales"],
        ["Mantener una actitud optimista frente a los desafíos.", "personales"],
        ["Organizar mi tiempo para cumplir mis objetivos.", "personales"],
        ["Sentirme orgulloso(a) de mis logros obtenidos con esfuerzo.", "personales"],
        ["Decir la verdad incluso cuando resulta difícil.", "eticos"],
        ["Cumplir las promesas que hago a otras personas.", "eticos"],
        ["Actuar con honestidad en las evaluaciones escolares.", "eticos"],
        ["Reconocer mis errores y tratar de repararlos.", "eticos"],
        ["Respetar las pertenencias y derechos de los demás.", "eticos"],
        ["Actuar de forma coherente entre lo que pienso y lo que hago.", "eticos"],
        ["Mantener la palabra empeñada en los compromisos grupales.", "eticos"],
        ["Rechazar conductas injustas o deshonestas aunque otros las hagan.", "eticos"]
      ]
    }),

    // 80. P358 · A-CEA
    P358: makeLikertSpec({
      id: "P358",
      sigla: "A-CEA",
      shortTitle: "Afrontamiento del Estrés Académico",
      subtitle: "Académico · 23 ítems · 3 estrategias · Escala 1–5",
      blockSize: 6,
      options: OPT_1_5_FREQ,
      subLabels: { reevaluacion: "Reevaluación Positiva", apoyo: "Búsqueda de Apoyo", planificacion: "Planificación" },
      kpis: [["Extensión", "23 ítems"], ["Factores", "3 estrategias"], ["Rango", "23–115 pts"], ["Duración", "5 min"]],
      consigna: "Cuando te sientes presionado(a) o estresado(a) por los estudios, ¿con qué frecuencia utilizas cada estrategia? (1 = Nunca a 5 = Siempre).",
      sourceNote: "Cabanach et al. (2010), Escala A-CEA de acceso libre en investigación universitaria.",
      items: [
        ["Pienso que las dificultades académicas son oportunidades para aprender.", "reevaluacion"],
        ["Trato de sacar el lado positivo de una mala experiencia de estudio.", "reevaluacion"],
        ["Confío en que podré superar los momentos difíciles del ciclo.", "reevaluacion"],
        ["Mantengo el buen humor para reducir la tensión académica.", "reevaluacion"],
        ["Me recuerdo a mí mismo(a) los logros que ya he alcanzado.", "reevaluacion"],
        ["Valoro el esfuerzo realizado independientemente del resultado.", "reevaluacion"],
        ["Pienso que la presión pasará y podré manejar la situación.", "reevaluacion"],
        ["Me animo con pensamientos constructivos antes de un examen.", "reevaluacion"],
        ["Pido orientación a docentes cuando no comprendo un tema.", "apoyo"],
        ["Comento mis preocupaciones de estudio con amigos o compañeros.", "apoyo"],
        ["Busco el apoyo emocional de mi familia en semanas de exámenes.", "apoyo"],
        ["Me reúno con compañeros para repasar y resolver dudas juntos.", "apoyo"],
        ["Escucho los consejos de personas con más experiencia académica.", "apoyo"],
        ["Expreso cómo me siento cuando la carga académica me sobrepasa.", "apoyo"],
        ["Solicito apoyo si siento que no logro organizarme solo(a).", "apoyo"],
        ["Elaboro un cronograma de estudio antes de las evaluaciones.", "planificacion"],
        ["Establezco prioridades según la urgencia e importancia de cada tarea.", "planificacion"],
        ["Divido los trabajos extensos en pasos diarios concretos.", "planificacion"],
        ["Preparo con anticipación los materiales que voy a necesitar.", "planificacion"],
        ["Distribuyo mi tiempo entre estudio, descanso y otras actividades.", "planificacion"],
        ["Evalúo mi avance y ajusto mi plan de estudio si hace falta.", "planificacion"],
        ["Me concentro en una tarea a la vez para no dispersarme.", "planificacion"],
        ["Busco un lugar tranquilo que favorezca mi concentración.", "planificacion"]
      ]
    }),

    // 81. P370 · PAQ (Perth Alexithymia Questionnaire)
    P370: makeLikertSpec({
      id: "P370",
      sigla: "PAQ (Perth)",
      shortTitle: "Cuestionario de Alexitimia de Perth",
      subtitle: "Emocional · 24 ítems · Escala 1–7 · 5 subescalas",
      blockSize: 6,
      options: OPT_1_7_AGREE,
      highIsRisk: true,
      subLabels: {
        ndif: "Dif. Identificar (Neg.)",
        pdif: "Dif. Identificar (Pos.)",
        nddf: "Dif. Describir (Neg.)",
        pddf: "Dif. Describir (Pos.)",
        eot: "Pensamiento Externo"
      },
      kpis: [["Extensión", "24 ítems"], ["Subescalas", "5 facetas"], ["Escala", "1 a 7"], ["Duración", "5–6 min"]],
      consigna: "Indica tu grado de acuerdo con cada afirmación sobre cómo percibes y describes tus emociones (1 a 7).",
      sourceNote: "Preece et al. (2018), Perth Alexithymia Questionnaire (uso abierto para investigación).",
      items: [
        ["Cuando me siento mal, me cuesta saber exactamente qué emoción estoy sintiendo.", "ndif"],
        ["Cuando me siento mal, a menudo me confundo sobre qué emoción es.", "ndif"],
        ["Cuando me siento mal, no logro distinguir si estoy triste, molesto o ansioso.", "ndif"],
        ["Cuando me siento mal, me cuesta entender mis propias reacciones emocionales.", "ndif"],
        ["Cuando me siento bien, me cuesta identificar exactamente qué emoción siento.", "pdif"],
        ["Cuando me siento bien, a menudo me confundo sobre qué emoción es.", "pdif"],
        ["Cuando me siento bien, no logro distinguir entre alegría, alivio o orgullo.", "pdif"],
        ["Cuando me siento bien, me cuesta entender mis propias sensaciones positivas.", "pdif"],
        ["Cuando me siento mal, me cuesta encontrar las palabras para describirlo.", "nddf"],
        ["Cuando me siento mal, no sé cómo explicarle a otros cómo me siento.", "nddf"],
        ["Cuando me siento mal, se me dificulta poner en palabras mis sentimientos.", "nddf"],
        ["Cuando me siento mal, me cuesta hablar sobre lo que siento por dentro.", "nddf"],
        ["Cuando me siento bien, me cuesta encontrar las palabras para describirlo.", "pddf"],
        ["Cuando me siento bien, no sé cómo explicarle a otros mi alegría.", "pddf"],
        ["Cuando me siento bien, se me dificulta poner en palabras mis sentimientos positivos.", "pddf"],
        ["Cuando me siento bien, me cuesta expresar con claridad cómo me siento.", "pddf"],
        ["Tiendo a ignorar cómo me siento.", "eot"],
        ["No creo que sea útil prestar atención a las emociones.", "eot"],
        ["Prefiero centrarme en hechos concretos antes que en sentimientos.", "eot"],
        ["No me gusta dedicar tiempo a analizar mis emociones.", "eot"],
        ["Por lo general no pienso mucho en lo que estoy sintiendo.", "eot"],
        ["Considero que enfocarse en las emociones es innecesario.", "eot"],
        ["Me cuesta ver el valor de comprender mis estados de ánimo.", "eot"],
        ["Prefiero resolver las cosas sin detenerme en cómo me siento.", "eot"]
      ]
    }),

    // 82. P417 · EIP
    P417: makeLikertSpec({
      id: "P417",
      sigla: "EIP",
      shortTitle: "Involucramiento Parental (Cuidado y Socialización)",
      subtitle: "Familia · 18 ítems · 2 dimensiones · Escala 1–5",
      blockSize: 6,
      options: OPT_1_5_FREQ,
      subLabels: { cuidado: "Actividades de Cuidado", socializacion: "Socialización y Acompañamiento" },
      kpis: [["Extensión", "18 ítems"], ["Factores", "2 × 9 ítems"], ["Rango", "18–90 pts"], ["Duración", "4 min"]],
      consigna: "Como madre, padre o cuidador(a), indica con qué frecuencia realizas cada actividad junto con tu hijo(a) (1 = Nunca a 5 = Siempre).",
      sourceNote: "EIP (versión retenida de 18 ítems), acceso abierto para investigación familiar.",
      items: [
        ["Preparo o superviso sus alimentos diarios.", "cuidado"],
        ["Cuido su higiene y arreglo personal.", "cuidado"],
        ["Estoy pendiente de su salud y citas médicas.", "cuidado"],
        ["Superviso que descanse y duerma las horas necesarias.", "cuidado"],
        ["Reviso que cuente con lo necesario para ir a estudiar.", "cuidado"],
        ["Aseguro que el entorno de casa sea seguro para él/ella.", "cuidado"],
        ["Establezco rutinas claras en la casa.", "cuidado"],
        ["Atiendo con prontitud cuando se siente enfermo(a) o incómodo(a).", "cuidado"],
        ["Organizo sus actividades cotidianas con anticipación.", "cuidado"],
        ["Converso con él/ella sobre cómo le fue en el día.", "socializacion"],
        ["Comparto momentos de juego, lectura o recreación.", "socializacion"],
        ["Le enseño normas de convivencia y respeto hacia otros.", "socializacion"],
        ["Lo/la escucho cuando quiere contar sus preocupaciones.", "socializacion"],
        ["Le ayudo a resolver conflictos con amigos o hermanos.", "socializacion"],
        ["Participo en reuniones o actividades escolares.", "socializacion"],
        ["Le animo a expresar sus opiniones e ideas con libertad.", "socializacion"],
        ["Reconozco y felicito sus esfuerzos y logros.", "socializacion"],
        ["Fomento su autonomía permitiéndole asumir pequeñas responsabilidades.", "socializacion"]
      ]
    }),

    // 83. P231 · ICES
    P231: makeLikertSpec({
      id: "P231",
      sigla: "ICES",
      shortTitle: "Escala de Ambiente Invalidante Infantil",
      subtitle: "Familia · 14 ítems · Validantes e Invalidantes · 1–5",
      blockSize: 7,
      options: OPT_1_5_FREQ,
      reverse: [1, 2, 3, 4],
      highIsRisk: true,
      subLabels: { validante: "Respuestas Validantes (recod.)", invalidante: "Respuestas Invalidantes" },
      kpis: [["Extensión", "14 ítems"], ["Factores", "4 Val. · 10 Inval."], ["Clave inversa", "Ítems 1–4 (6−r)"], ["Duración", "3–4 min"]],
      consigna: "Recuerda tu infancia y adolescencia: ¿con qué frecuencia tus cuidadores respondían así cuando expresabas emociones difíciles? (1 = Nunca a 5 = Siempre).",
      sourceNote: "Mountford et al. (2007), ICES (4 ítems validantes recodificados + 10 invalidantes).",
      items: [
        ["Me escuchaban con atención cuando estaba triste o preocupado(a).", "validante"],
        ["Me ayudaban a entender y calmar lo que estaba sintiendo.", "validante"],
        ["Aceptaban que era comprensible sentirme molesto(a) en ciertos momentos.", "validante"],
        ["Me hacían sentir apoyado(a) aunque no estuvieran de acuerdo conmigo.", "validante"],
        ["Me decían que estaba exagerando cuando lloraba o me enojaba.", "invalidante"],
        ["Se molestaban conmigo por expresar emociones negativas.", "invalidante"],
        ["Ignoraban mis sentimientos esperando que se me pasaran solos.", "invalidante"],
        ["Me decían que debía ser más fuerte en lugar de mostrar debilidad.", "invalidante"],
        ["Se burlaban o minimizaban lo que me preocupaba.", "invalidante"],
        ["Me hacían sentir culpable por estar triste o ansioso(a).", "invalidante"],
        ["Me decían que no tenía motivos reales para sentirme así.", "invalidante"],
        ["Me exigían controlar mis emociones sin enseñarme cómo.", "invalidante"],
        ["Cambiaban de tema rápidamente cuando yo expresaba malestar.", "invalidante"],
        ["Criticar mis emociones era algo frecuente en casa.", "invalidante"]
      ]
    }),

    // 84. P289 · ESM (Satisfacción Marital)
    P289: makeLikertSpec({
      id: "P289",
      sigla: "ESM",
      shortTitle: "Escala de Satisfacción Marital",
      subtitle: "Pareja · 24 ítems · 3 dimensiones · Escala 1–5",
      blockSize: 6,
      options: OPT_1_5_AGREE,
      subLabels: { afecto: "Afecto y Compañía", comunicacion: "Comunicación", organizacion: "Organización y Acuerdos" },
      kpis: [["Extensión", "24 ítems"], ["Factores", "3 × 8 ítems"], ["Rango", "24–120 pts"], ["Duración", "5–6 min"]],
      consigna: "Responde pensando en tu relación marital o de convivencia actual (1 = Totalmente en desacuerdo a 5 = Totalmente de acuerdo).",
      sourceNote: "ESM, escala de satisfacción marital de acceso libre para investigación.",
      items: [
        ["Disfruto el tiempo que comparto con mi pareja.", "afecto"],
        ["Me siento amado(a) y valorado(a) en mi relación.", "afecto"],
        ["Conservamos gestos de cariño en la rutina diaria.", "afecto"],
        ["Siento que mi pareja es un buen compañero(a) de vida.", "afecto"],
        ["Nos reímos y compartimos momentos agradables juntos.", "afecto"],
        ["Confío plenamente en la lealtad de mi pareja.", "afecto"],
        ["Admiro las cualidades personales de mi pareja.", "afecto"],
        ["Me siento satisfecho(a) con nuestra cercanía afectiva.", "afecto"],
        ["Podemos hablar abiertamente de nuestras preocupaciones.", "comunicacion"],
        ["Mi pareja me escucha con respeto cuando tengo un problema.", "comunicacion"],
        ["Logramos expresar desacuerdos sin humillarnos.", "comunicacion"],
        ["Conversamos con calma hasta encontrar soluciones mutuas.", "comunicacion"],
        ["Siento que mi pareja comprende mis puntos de vista.", "comunicacion"],
        ["Nos pedimos disculpas cuando cometemos un error.", "comunicacion"],
        ["Hablamos con sinceridad sobre nuestras necesidades emocionales.", "comunicacion"],
        ["Evitamos guardar rencores prolongados tras una discusión.", "comunicacion"],
        ["Nos distribuimos de manera justa las tareas del hogar.", "organizacion"],
        ["Estamos de acuerdo en cómo manejar las finanzas familiares.", "organizacion"],
        ["Compartimos metas y proyectos importantes a futuro.", "organizacion"],
        ["Tomamos decisiones relevantes consultándonos mutuamente.", "organizacion"],
        ["Respetamos los espacios personales y familiares de cada uno.", "organizacion"],
        ["Mantenemos acuerdos claros sobre la crianza o el cuidado del hogar.", "organizacion"],
        ["Nos apoyamos en nuestras responsabilidades laborales o de estudio.", "organizacion"],
        ["En general, estoy satisfecho(a) con nuestra vida en pareja.", "organizacion"]
      ]
    }),

    // 85. P165 · TAI-E / IDASE
    P165: makeLikertSpec({
      id: "P165",
      sigla: "TAI-E",
      shortTitle: "Inventario de Ansiedad ante Exámenes",
      subtitle: "Académico · 20 ítems · Preocupación y Emocionalidad · 1–4",
      blockSize: 5,
      options: OPT_1_4_FREQ,
      reverse: [1],
      highIsRisk: true,
      subLabels: { preocupacion: "Preocupación (Cognitiva)", emocionalidad: "Emocionalidad (Fisiológica)" },
      kpis: [["Extensión", "20 ítems"], ["Factores", "Preoc. · Emoc."], ["Rango", "20–80 pts"], ["Duración", "4–5 min"]],
      consigna: "Lee cada frase e indica cómo te sientes generalmente antes, durante o después de los exámenes (1 = Casi nunca a 4 = Casi siempre).",
      sourceNote: "Spielberger (1980; versión española TAI-E). Ítem 1 recodificado automáticamente (5 − r).",
      items: [
        ["Me siento seguro(a) y tranquilo(a) mientras realizo un examen.", "preocupacion"],
        ["Mientras hago una prueba siento nerviosismo.", "emocionalidad"],
        ["Pensar en la nota que obtendré interfiere con mi trabajo en el examen.", "preocupacion"],
        ["Me pongo muy nervioso(a) en los exámenes importantes.", "emocionalidad"],
        ["Durante los exámenes pienso si realmente podré terminar los estudios.", "preocupacion"],
        ["Cuanto más trabajo en un examen difícil, más confuso(a) me siento.", "preocupacion"],
        ["Los pensamientos de fracaso me distraen durante la evaluación.", "preocupacion"],
        ["Siento tensión muscular mientras hago una prueba.", "emocionalidad"],
        ["Incluso cuando estoy bien preparado(a) me siento ansioso(a) por el examen.", "emocionalidad"],
        ["Siento que el corazón me late más rápido durante un examen importante.", "emocionalidad"],
        ["Me preocupo demasiado por la posibilidad de equivocarme.", "preocupacion"],
        ["Me cuesta recordar lo que estudié cuando estoy nervioso(a).", "preocupacion"],
        ["Siento incomodidad en el estómago antes de empezar una evaluación.", "emocionalidad"],
        ["Parece que me esfuerzo por derrotarme a mí mismo(a) en los exámenes.", "preocupacion"],
        ["Me siento muy alterado(a) cuando se acerca el momento de la prueba.", "emocionalidad"],
        ["Me preocupo mucho antes de entregar un examen.", "preocupacion"],
        ["Durante las pruebas me encuentro pensando en consecuencias negativas.", "preocupacion"],
        ["Siento agitación física mientras espero que repartan el examen.", "emocionalidad"],
        ["Después de terminar un examen trato de dejar de preocuparme pero no puedo.", "preocupacion"],
        ["Durante los exámenes me pongo tan tenso(a) que olvido datos que sí sabía.", "emocionalidad"]
      ]
    }),

    // 86. P135 · WHODAS 2.0 (12 ítems)
    P135: makeLikertSpec({
      id: "P135",
      sigla: "WHODAS 2.0",
      shortTitle: "Evaluación de Funcionamiento OMS (12 ítems)",
      subtitle: "Salud y bienestar · 12 ítems · 6 dominios · Escala 1–5",
      blockSize: 6,
      options: OPT_1_5_DIFF,
      highIsRisk: true,
      subLabels: {
        cognicion: "Cognición",
        movilidad: "Movilidad",
        autocuidado: "Autocuidado",
        relaciones: "Relaciones",
        actividades: "Actividades Diarias",
        participacion: "Participación Social"
      },
      kpis: [["Extensión", "12 ítems"], ["Dominios", "6 × 2 ítems"], ["Rango", "12–60 pts"], ["Duración", "3–4 min"]],
      consigna: "En los últimos 30 días, ¿cuánta dificultad tuviste para realizar las siguientes actividades? (1 = Ninguna a 5 = Extrema / no puede).",
      sourceNote: "Organización Mundial de la Salud (OMS, 2010), WHODAS 2.0 versión breve de 12 ítems (uso público).",
      items: [
        ["Permanecer de pie durante largos periodos (ej. 30 minutos).", "movilidad"],
        ["Ocuparse de las responsabilidades domésticas.", "actividades"],
        ["Aprender una tarea nueva (ej. cómo llegar a un sitio nuevo).", "cognicion"],
        ["Participar en actividades comunitarias al igual que los demás.", "participacion"],
        ["Qué tanto te han afectado emocionalmente tus problemas de salud.", "participacion"],
        ["Concentrarse en hacer algo durante diez minutos.", "cognicion"],
        ["Caminar una distancia larga (ej. un kilómetro).", "movilidad"],
        ["Bañarse o asearse todo el cuerpo.", "autocuidado"],
        ["Vestirse.", "autocuidado"],
        ["Relacionarse con personas que no conoces.", "relaciones"],
        ["Mantener una amistad.", "relaciones"],
        ["Realizar tu trabajo diario o actividades escolares.", "actividades"]
      ]
    })
  };

  if (typeof window !== "undefined" && window.KHIPUPSI_PILOT_ENGINE) {
    window.KHIPUPSI_PILOT_ENGINE.registerTests(PACK6_TESTS);
  }
  if (typeof module !== "undefined" && module.exports) {
    module.exports = PACK6_TESTS;
  }
})();
