(function () {
  "use strict";

  // =========================================================================
  // KhipuPsi — Motor de Pruebas Interactivas Piloto (solo rama prueba-piloto)
  // 6 instrumentos reales de acceso libre (tipoPermiso === "libre_directo"),
  // multidimensionales y NO tamizajes:
  //   1. P176 · BIS-11 (Impulsividad de Barratt)
  //   2. P245 · MOS-SSS (Apoyo Social de MOS — RAND, dominio público)
  //   3. P206 · LSAS-SR (Ansiedad Social de Liebowitz — formato dual Miedo/Evitación)
  //   4. P239 · IRI (Índice de Reactividad Interpersonal — Empatía, 9 ítems inversos)
  //   5. P081 · Brief COPE / COPE-28 (Afrontamiento al Estrés — 14 estrategias)
  //   6. P156 · PANAS (Afecto Positivo y Negativo — 2 dimensiones ortogonales)
  // =========================================================================

  function clampPct(val) {
    return Math.max(0, Math.min(100, val));
  }

  function csvCell(value) {
    const s = String(value === null || value === undefined ? "" : value);
    return `"${s.replace(/"/g, '""')}"`;
  }

  // -------------------------------------------------------------------------
  // 1. P176 · BIS-11 (Patton, Stanford & Barratt, 1995; Stanford et al., 2009)
  // -------------------------------------------------------------------------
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

  function computeBis11(spec, rawAnswers) {
    const subLabelMap = { atencional: "Atencional", motora: "Motora", no_planeada: "No Planeada" };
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
      const score = scoredItems.filter((it) => it.subscale === sub.key).reduce((acc, it) => acc + it.scored, 0);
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
      return {
        ...sub,
        score,
        scoreText: `${score} / ${sub.max}`,
        pct,
        refPct,
        refTitle: `Media referencial adultos: ${sub.refMean} ± ${sub.refSd}`,
        metaText: `${sub.desc} (Rango ${sub.min}–${sub.max} · Media ref. ${sub.refMean} ± ${sub.refSd}).`,
        level,
        tone
      };
    });

    const firstOrder = spec.firstOrder.map((fo) => {
      const score = scoredItems.filter((it) => it.firstOrder === fo.key).reduce((acc, it) => acc + it.scored, 0);
      return {
        ...fo,
        score,
        title: `${fo.label} · ${fo.parent}`,
        valueText: `${score} / ${fo.max}`
      };
    });

    const normPos = clampPct(((total - 30) / 90) * 100);

    return {
      total,
      heroValue: String(total),
      heroSub: "rango 30–120",
      totalBand,
      normTrack: {
        title: "Posición en escala continua BIS-11 (Stanford et al., 2009)",
        valueText: `Puntaje: ${total}`,
        posPct: normPos,
        gradient: "linear-gradient(90deg, #d1fae5 0%, #d1fae5 24.4%, #e0e7ff 24.4%, #e0e7ff 46.7%, #fee2e2 46.7%, #fecaca 100%)",
        ticks: ["30 · Control elevado", "52 – 71 · Rango normativo", "72 – 120 · Elevada"]
      },
      subscaleHeading: "Perfil por subescalas de 2.º orden (la línea vertical indica la media de referencia)",
      subscales,
      secondaryHeading: "Desglose en 6 factores de 1.º orden (Patton et al., 1995)",
      secondaryCards: firstOrder,
      auditSummary: "Ver tabla de auditoría de corrección (30 ítems · 11 ítems inversos recodificados)",
      auditColumns: ["#", "Ítem", "Subescala", "Resp.", "Clave", "Pto."],
      auditRows: scoredItems.map((it) => ({
        num: it.num,
        text: it.text,
        group: subLabelMap[it.subscale] || it.subscale,
        raw: String(it.raw),
        keyTag: it.reverse ? "Inverso (5−r)" : "Directo",
        isReverse: it.reverse,
        scored: String(it.scored)
      })),
      scoredItems,
      buildReportText(inst) {
        const lines = [
          `KhipuPsi (Piloto) — Informe Psicométrico Orientativo: ${inst.sigla}`,
          `Instrumento: ${inst.nombre} (${inst.id})`,
          `Puntaje Total BIS-11: ${total} / 120 (rango 30–120)`,
          `Banda referencial (Stanford et al., 2009): ${totalBand.label}`,
          "",
          "Subescalas de 2.º orden (Patton, Stanford & Barratt, 1995):"
        ];
        subscales.forEach((s) => {
          lines.push(`- ${s.label}: ${s.score} / ${s.max} [${s.level}] (ref. media ${s.refMean} ± ${s.refSd})`);
        });
        lines.push("", "Factores de 1.º orden:");
        firstOrder.forEach((f) => {
          lines.push(`- ${f.label} (${f.parent}): ${f.score} / ${f.max}`);
        });
        lines.push(
          "",
          "Clave aplicada: 11 ítems inversos recodificados automáticamente (5 − respuesta): 1, 7, 8, 9, 10, 12, 13, 15, 20, 29, 30.",
          "Nota ética: Resultado de apoyo orientativo calculado localmente sin persistencia de datos. No constituye diagnóstico clínico."
        );
        return lines.join("\n");
      },
      buildCsv() {
        const header = "item,subescala_2do_orden,factor_1er_orden,clave,respuesta_bruta_1a4,etiqueta_respuesta,puntaje_corregido";
        const rows = scoredItems.map((it) =>
          [it.num, it.subscale, it.firstOrder, it.reverse ? "inverso" : "directo", it.raw, csvCell(it.rawLabel), it.scored].join(",")
        );
        return [header, ...rows].join("\n");
      },
      csvFilename: "KhipuPsi_BIS11_respuestas.csv",
      pdfFilename: "KhipuPsi_Informe_BIS11_PDF.html"
    };
  }

  // -------------------------------------------------------------------------
  // 2. P245 · MOS-SSS (Sherbourne & Stewart, 1991 — RAND Public Domain)
  // -------------------------------------------------------------------------
  const MOS_OPTIONS = [
    { label: "Nunca", short: "Nunca", value: 1 },
    { label: "Pocas veces", short: "Pocas veces", value: 2 },
    { label: "Algunas veces", short: "Algunas veces", value: 3 },
    { label: "La mayoría de las veces", short: "Mayoría veces", value: 4 },
    { label: "Siempre", short: "Siempre", value: 5 }
  ];

  const MOS_SUBSCALES = [
    {
      key: "emocional",
      label: "Apoyo Emocional / Informacional",
      count: 8,
      refPct: 70,
      refMean100: 69.6,
      desc: "Disponibilidad de escucha, consejo, comprensión, información útil y espacio para expresar preocupaciones."
    },
    {
      key: "instrumental",
      label: "Apoyo Instrumental / Tangible",
      count: 4,
      refPct: 70,
      refMean100: 69.8,
      desc: "Ayuda práctica y material ante enfermedad, cuidados diarios, traslados médicos o tareas domésticas."
    },
    {
      key: "afectivo",
      label: "Apoyo Afectivo",
      count: 3,
      refPct: 74,
      refMean100: 73.7,
      desc: "Expresiones de amor, cariño, abrazos y cercanía que refuerzan el sentirse valorado(a) y querido(a)."
    },
    {
      key: "interaccion",
      label: "Interacción Social Positiva",
      count: 3,
      refPct: 70,
      refMean100: 69.8,
      desc: "Compañía disponible para relajarse, divertirse y compartir actividades placenteras en grupo o en pareja."
    }
  ];

  const MOS_ITEMS = [
    { num: 1, text: "Alguien con quien contar para que te escuche cuando necesitas hablar.", subscale: "emocional" },
    { num: 2, text: "Alguien que te brinde información para ayudarte a entender una situación.", subscale: "emocional" },
    { num: 3, text: "Alguien que te dé un buen consejo en caso de una crisis.", subscale: "emocional" },
    { num: 4, text: "Alguien en quien confiar o con quien hablar sobre ti o tus problemas.", subscale: "emocional" },
    { num: 5, text: "Alguien cuyo consejo realmente valoras y deseas recibir.", subscale: "emocional" },
    { num: 6, text: "Alguien con quien compartir tus temores y preocupaciones más íntimas.", subscale: "emocional" },
    { num: 7, text: "Alguien a quien acudir para recibir sugerencias sobre cómo resolver un problema personal.", subscale: "emocional" },
    { num: 8, text: "Alguien que comprende tus problemas.", subscale: "emocional" },
    { num: 9, text: "Alguien que te ayude si tuvieras que guardar reposo en cama.", subscale: "instrumental" },
    { num: 10, text: "Alguien que te lleve al médico si lo necesitaras.", subscale: "instrumental" },
    { num: 11, text: "Alguien que te prepare la comida si no pudieras hacerlo por tu cuenta.", subscale: "instrumental" },
    { num: 12, text: "Alguien que te ayude con las tareas diarias si estuvieras enfermo(a).", subscale: "instrumental" },
    { num: 13, text: "Alguien que te muestre amor y afecto.", subscale: "afectivo" },
    { num: 14, text: "Alguien que te quiera y te haga sentir deseado(a) y valorado(a).", subscale: "afectivo" },
    { num: 15, text: "Alguien que te abrace.", subscale: "afectivo" },
    { num: 16, text: "Alguien con quien pasar un buen rato.", subscale: "interaccion" },
    { num: 17, text: "Alguien con quien reunirte para relajarte.", subscale: "interaccion" },
    { num: 18, text: "Alguien con quien hacer algo agradable o divertido.", subscale: "interaccion" },
    { num: 19, text: "Alguien con quien hacer actividades que te ayuden a distraer la mente de los problemas.", subscale: "adicional" }
  ];

  function computeMos(spec, rawAnswers) {
    const subLabelMap = {
      emocional: "Emocional / Inf.",
      instrumental: "Instrumental",
      afectivo: "Afectivo",
      interaccion: "Interacción Positiva",
      adicional: "Ítem adicional global"
    };
    const scoredItems = spec.items.map((item, idx) => {
      const raw = Number(rawAnswers[idx]) || 1;
      const opt = spec.options.find((o) => o.value === raw);
      return { ...item, raw, scored: raw, rawLabel: opt ? opt.label : String(raw) };
    });

    const rawTotal = scoredItems.reduce((acc, it) => acc + it.scored, 0);
    const overallMean = rawTotal / scoredItems.length;
    const overall100 = Math.round(((overallMean - 1) / 4) * 100);

    let totalBand = {
      label: "Apoyo social moderado (50–74 / 100)",
      tone: "is-warn",
      text: "Disponibilidad intermedia de apoyo funcional percibido. Conviene identificar qué subdimensiones (emocional, práctica o afectiva) ofrecen menor respaldo ante eventos estresantes."
    };
    if (overall100 >= 75) {
      totalBand = {
        label: "Apoyo social funcional alto (≥ 75 / 100)",
        tone: "is-ok",
        text: "Red percibida sólida y disponible en la mayoría de áreas (por encima de la media referencial RAND de 70.1). Constituye un factor protector relevante para la salud mental."
      };
    } else if (overall100 < 50) {
      totalBand = {
        label: "Apoyo social escaso / vulnerable (< 50 / 100)",
        tone: "is-danger",
        text: "Disponibilidad percibida baja de soporte interpersonal y práctico. En contexto clínico sugiere explorar aislamiento percibido y fortalecer redes de apoyo comunitarias o familiares."
      };
    }

    const subscales = spec.subscales.map((sub) => {
      const items = scoredItems.filter((it) => it.subscale === sub.key);
      const sum = items.reduce((acc, it) => acc + it.scored, 0);
      const mean = sum / items.length;
      const score100 = Math.round(((mean - 1) / 4) * 100);
      let level = "Moderado";
      let tone = "is-warn";
      if (score100 >= 75) {
        level = "Alto";
        tone = "is-ok";
      } else if (score100 < 50) {
        level = "Bajo";
        tone = "is-danger";
      }
      return {
        ...sub,
        score: score100,
        rawSum: sum,
        rawMax: items.length * 5,
        scoreText: `${score100} / 100 (${sum}/${items.length * 5})`,
        pct: score100,
        refPct: sub.refPct,
        refTitle: `Media referencial RAND: ${sub.refMean100} / 100`,
        metaText: `${sub.desc} (Promedio ${mean.toFixed(2)}/5 · Media ref. RAND ${sub.refMean100}/100).`,
        level,
        tone
      };
    });

    const addItem = scoredItems.find((it) => it.num === 19);
    const secondaryCards = [
      { title: "Puntaje bruto global", valueText: `${rawTotal} / 95` },
      { title: "Promedio por ítem (1–5)", valueText: `${overallMean.toFixed(2)} / 5.00` },
      { title: "Ítem 19 · Distracción positiva", valueText: `${addItem ? addItem.scored : 1} / 5` }
    ];

    return {
      total: overall100,
      rawTotal,
      heroValue: `${overall100}`,
      heroSub: "índice RAND 0–100",
      totalBand,
      normTrack: {
        title: "Índice Global de Apoyo Social (Transformación lineal RAND 0–100)",
        valueText: `${overall100} / 100 (bruto ${rawTotal}/95)`,
        posPct: overall100,
        gradient: "linear-gradient(90deg, #fecaca 0%, #fee2e2 50%, #fef3c7 50%, #fde68a 75%, #d1fae5 75%, #a7f3d0 100%)",
        ticks: ["0 · Escaso (< 50)", "50 – 74 · Moderado", "75 – 100 · Alto / Protector"]
      },
      subscaleHeading: "Perfil por 4 dimensiones funcionales (escala transformada 0–100 · línea = media RAND)",
      subscales,
      secondaryHeading: "Indicadores complementarios del protocolo MOS-SSS",
      secondaryCards,
      auditSummary: "Ver tabla de auditoría de corrección (19 ítems · fórmula RAND 0–100)",
      auditColumns: ["#", "Ítem", "Subescala", "Resp.", "Clave", "Pto."],
      auditRows: scoredItems.map((it) => ({
        num: it.num,
        text: it.text,
        group: subLabelMap[it.subscale] || it.subscale,
        raw: String(it.raw),
        keyTag: "Directo (1–5)",
        isReverse: false,
        scored: String(it.scored)
      })),
      scoredItems,
      buildReportText(inst) {
        const lines = [
          `KhipuPsi (Piloto) — Informe Psicométrico Orientativo: ${inst.sigla}`,
          `Instrumento: ${inst.nombre} (${inst.id})`,
          `Índice Global de Apoyo Social (RAND 0–100): ${overall100} / 100 (Bruto: ${rawTotal}/95 · Promedio: ${overallMean.toFixed(2)}/5)`,
          `Nivel orientativo: ${totalBand.label}`,
          "",
          "Dimensiones funcionales (Sherbourne & Stewart, 1991):"
        ];
        subscales.forEach((s) => {
          lines.push(`- ${s.label}: ${s.score} / 100 [${s.level}] (bruto ${s.rawSum}/${s.rawMax} · ref. RAND ${s.refMean100})`);
        });
        lines.push(
          "",
          "Fórmula aplicada: Transformación lineal oficial RAND = 100 × (media − 1) / 4. Los 19 ítems son de puntuación directa.",
          "Nota ética: Resultado orientativo calculado localmente sin persistencia de datos."
        );
        return lines.join("\n");
      },
      buildCsv() {
        const header = "item,subescala,respuesta_1a5,etiqueta_respuesta,puntaje";
        const rows = scoredItems.map((it) => [it.num, it.subscale, it.raw, csvCell(it.rawLabel), it.scored].join(","));
        return [header, ...rows].join("\n");
      },
      csvFilename: "KhipuPsi_MOS_SSS_respuestas.csv",
      pdfFilename: "KhipuPsi_Informe_MOS_SSS_PDF.html"
    };
  }

  // -------------------------------------------------------------------------
  // 3. P206 · LSAS-SR (Liebowitz, 1987; Fresco et al., 2001; Bobes et al., 1999)
  // Formato dual: Miedo/Ansiedad (0–3) + Evitación (0–3) en 24 situaciones
  // -------------------------------------------------------------------------
  const LSAS_FEAR_OPTIONS = [
    { label: "Ninguno", short: "0 · Nada", value: 0 },
    { label: "Leve", short: "1 · Leve", value: 1 },
    { label: "Moderado", short: "2 · Moderado", value: 2 },
    { label: "Severo", short: "3 · Severo", value: 3 }
  ];

  const LSAS_AVOID_OPTIONS = [
    { label: "Nunca (0%)", short: "0 · Nunca", value: 0 },
    { label: "Ocasionalmente (1–33%)", short: "1 · Ocasional", value: 1 },
    { label: "Frecuentemente (33–67%)", short: "2 · Frecuente", value: 2 },
    { label: "Casi siempre (67–100%)", short: "3 · Casi siempre", value: 3 }
  ];

  // Exact 13 Performance (P) + 11 Social Interaction (S) = 24 situations
  const LSAS_ITEMS = [
    { num: 1, text: "Llamar por teléfono en público.", domain: "P" },
    { num: 2, text: "Participar en grupos pequeños.", domain: "P" },
    { num: 3, text: "Comer en lugares públicos.", domain: "P" },
    { num: 4, text: "Beber con otras personas en lugares públicos.", domain: "P" },
    { num: 5, text: "Hablar con personas que tienen autoridad.", domain: "S" },
    { num: 6, text: "Actuar, interpretar o hablar frente a una audiencia.", domain: "P" },
    { num: 7, text: "Ir a una fiesta.", domain: "S" },
    { num: 8, text: "Trabajar mientras alguien te observa.", domain: "P" },
    { num: 9, text: "Escribir mientras alguien te observa.", domain: "P" },
    { num: 10, text: "Llamar por teléfono a alguien que no conoces muy bien.", domain: "S" },
    { num: 11, text: "Hablar con personas que no conoces muy bien.", domain: "S" },
    { num: 12, text: "Conocer a personas desconocidas.", domain: "S" },
    { num: 13, text: "Orinar en un baño público.", domain: "P" },
    { num: 14, text: "Entrar a una habitación cuando los demás ya están sentados.", domain: "P" },
    { num: 15, text: "Ser el centro de atención.", domain: "S" },
    { num: 16, text: "Hablar o intervenir en una reunión.", domain: "P" },
    { num: 17, text: "Rendir un examen o prueba.", domain: "P" },
    { num: 18, text: "Expresar desacuerdo o desaprobación a personas que no conoces muy bien.", domain: "S" },
    { num: 19, text: "Mirar a los ojos a personas que no conoces muy bien.", domain: "S" },
    { num: 20, text: "Dar un informe o exposición ante un grupo.", domain: "P" },
    { num: 21, text: "Intentar conquistar o ligar con alguien.", domain: "P" },
    { num: 22, text: "Devolver un producto a una tienda.", domain: "S" },
    { num: 23, text: "Organizar o dar una fiesta.", domain: "S" },
    { num: 24, text: "Resistir la presión de un vendedor muy insistente.", domain: "S" }
  ];

  function computeLsas(spec, rawAnswers) {
    const scoredItems = spec.items.map((item, idx) => {
      const ans = rawAnswers[idx] || { fear: 0, avoid: 0 };
      const fear = Number(ans.fear) || 0;
      const avoid = Number(ans.avoid) || 0;
      const subtotal = fear + avoid;
      return { ...item, fear, avoid, subtotal };
    });

    const fearTotal = scoredItems.reduce((acc, it) => acc + it.fear, 0);
    const avoidTotal = scoredItems.reduce((acc, it) => acc + it.avoid, 0);
    const total = fearTotal + avoidTotal;

    const fearP = scoredItems.filter((it) => it.domain === "P").reduce((a, it) => a + it.fear, 0);
    const avoidP = scoredItems.filter((it) => it.domain === "P").reduce((a, it) => a + it.avoid, 0);
    const fearS = scoredItems.filter((it) => it.domain === "S").reduce((a, it) => a + it.fear, 0);
    const avoidS = scoredItems.filter((it) => it.domain === "S").reduce((a, it) => a + it.avoid, 0);

    let totalBand = {
      label: "Sin ansiedad social significativa (0–29)",
      tone: "is-ok",
      text: "Puntaje por debajo del punto de corte clínico habitual (< 30; Mennin et al., 2002 / Rytwinski et al., 2009). No sugiere sintomatología significativa de ansiedad social."
    };
    if (total >= 95) {
      totalBand = {
        label: "Ansiedad social muy severa (≥ 95)",
        tone: "is-danger",
        text: "Nivel muy elevado de miedo y evitación transversal en situaciones sociales y de desempeño. Requiere valoración clínica especializada."
      };
    } else if (total >= 80) {
      totalBand = {
        label: "Ansiedad social severa (80–94)",
        tone: "is-danger",
        text: "Elevada intensidad de ansiedad y evitación en múltiples contextos sociales y de actuación. Se recomienda exploración clínica estructurada."
      };
    } else if (total >= 60) {
      totalBand = {
        label: "Ansiedad social generalizada probable (60–79)",
        tone: "is-danger",
        text: "Supera el punto de corte clásico (≥ 60) asociado a ansiedad social de tipo generalizado. Conviene diferenciar peso de miedo vs. evitación en entrevista."
      };
    } else if (total >= 30) {
      totalBand = {
        label: "Ansiedad social probable / específica (30–59)",
        tone: "is-warn",
        text: "Supera el umbral de corte inicial (≥ 30), compatible con ansiedad social leve o circunscrita a situaciones específicas de actuación o interacción."
      };
    }

    const levelFor72 = (val) => (val >= 35 ? { level: "Elevado", tone: "is-danger" } : val >= 18 ? { level: "Moderado", tone: "is-warn" } : { level: "Bajo", tone: "is-ok" });
    const fMeta = levelFor72(fearTotal);
    const aMeta = levelFor72(avoidTotal);

    const subscales = [
      {
        key: "fear_total",
        label: "Miedo / Ansiedad Total (24 situaciones)",
        score: fearTotal,
        min: 0,
        max: 72,
        scoreText: `${fearTotal} / 72`,
        pct: Math.round((fearTotal / 72) * 100),
        refPct: Math.round((15 / 72) * 100),
        refTitle: "Referencia población no clínica (~15/72)",
        metaText: `Intensidad subjetiva de temor o malestar anticipatorio (Actuación: ${fearP}/39 · Interacción social: ${fearS}/33).`,
        level: fMeta.level,
        tone: fMeta.tone
      },
      {
        key: "avoid_total",
        label: "Evitación Conductual Total (24 situaciones)",
        score: avoidTotal,
        min: 0,
        max: 72,
        scoreText: `${avoidTotal} / 72`,
        pct: Math.round((avoidTotal / 72) * 100),
        refPct: Math.round((14 / 72) * 100),
        refTitle: "Referencia población no clínica (~14/72)",
        metaText: `Frecuencia con la que se eluden las situaciones temidas (Actuación: ${avoidP}/39 · Interacción social: ${avoidS}/33).`,
        level: aMeta.level,
        tone: aMeta.tone
      }
    ];

    const secondaryCards = [
      { title: "Miedo · Actuación (13 ítems P)", valueText: `${fearP} / 39` },
      { title: "Evitación · Actuación (13 ítems P)", valueText: `${avoidP} / 39` },
      { title: "Miedo · Interacción Social (11 ítems S)", valueText: `${fearS} / 33` },
      { title: "Evitación · Interacción Social (11 ítems S)", valueText: `${avoidS} / 33` }
    ];

    return {
      total,
      fearTotal,
      avoidTotal,
      fearP,
      avoidP,
      fearS,
      avoidS,
      heroValue: String(total),
      heroSub: "rango 0–144",
      totalBand,
      normTrack: {
        title: "Escala de gravedad clínica LSAS-SR (Mennin et al., 2002; Rytwinski et al., 2009)",
        valueText: `Total: ${total} (Miedo ${fearTotal} + Evitación ${avoidTotal})`,
        posPct: clampPct((total / 144) * 100),
        gradient: "linear-gradient(90deg, #d1fae5 0%, #d1fae5 20.8%, #fef3c7 20.8%, #fde68a 41.7%, #fed7aa 41.7%, #fca5a5 66%, #f87171 100%)",
        ticks: ["0–29 · Normal", "30–59 · Probable", "60–79 · Generalizada", "≥ 80 · Severa"]
      },
      subscaleHeading: "Desglose por componente principal (Miedo vs. Evitación)",
      subscales,
      secondaryHeading: "Subpuntuaciones clínicas de 4 ejes (Actuación vs. Interacción Social)",
      secondaryGridCols: 2,
      secondaryCards,
      auditSummary: "Ver tabla de auditoría dual (24 situaciones · Miedo 0–3 y Evitación 0–3)",
      auditColumns: ["#", "Situación", "Tipo", "Miedo", "Evitac.", "Subt."],
      auditRows: scoredItems.map((it) => ({
        num: it.num,
        text: it.text,
        group: it.domain === "P" ? "Actuación (P)" : "Interacción (S)",
        raw: String(it.fear),
        keyTag: String(it.avoid),
        isReverse: false,
        scored: String(it.subtotal)
      })),
      scoredItems,
      buildReportText(inst) {
        return [
          `KhipuPsi (Piloto) — Informe Psicométrico Orientativo: ${inst.sigla}`,
          `Instrumento: ${inst.nombre} (${inst.id})`,
          `Puntaje Global LSAS-SR: ${total} / 144`,
          `Interpretación orientativa: ${totalBand.label}`,
          "",
          "Componentes principales:",
          `- Miedo / Ansiedad Total: ${fearTotal} / 72 [${fMeta.level}]`,
          `- Evitación Total: ${avoidTotal} / 72 [${aMeta.level}]`,
          "",
          "Subescalas por tipo de situación:",
          `- Miedo en Actuación (13 ítems P): ${fearP} / 39`,
          `- Evitación en Actuación (13 ítems P): ${avoidP} / 39`,
          `- Miedo en Interacción Social (11 ítems S): ${fearS} / 33`,
          `- Evitación en Interacción Social (11 ítems S): ${avoidS} / 33`,
          "",
          "Nota ética: Resultado de apoyo orientativo calculado localmente sin persistencia de datos. No constituye diagnóstico clínico."
        ].join("\n");
      },
      buildCsv() {
        const header = "item,situacion,tipo,miedo_0a3,evitacion_0a3,subtotal_0a6";
        const rows = scoredItems.map((it) =>
          [it.num, csvCell(it.text), it.domain === "P" ? "Actuacion" : "Interaccion_Social", it.fear, it.avoid, it.subtotal].join(",")
        );
        return [header, ...rows].join("\n");
      },
      csvFilename: "KhipuPsi_LSAS_SR_respuestas.csv",
      pdfFilename: "KhipuPsi_Informe_LSAS_SR_PDF.html"
    };
  }

  // -------------------------------------------------------------------------
  // 4. P239 · IRI (Davis, 1980, 1983; Pérez-Albéniz et al., 2003; Grimaldo et al., 2022)
  // 28 ítems, 0–4, 9 ítems inversos (3, 4, 7, 12, 13, 14, 15, 18, 19), 4 subescalas independientes
  // -------------------------------------------------------------------------
  const IRI_OPTIONS = [
    { label: "No me describe bien", short: "0 · Nada", value: 0 },
    { label: "Me describe poco", short: "1 · Poco", value: 1 },
    { label: "Me describe algo", short: "2 · Algo", value: 2 },
    { label: "Me describe bastante bien", short: "3 · Bastante", value: 3 },
    { label: "Me describe muy bien", short: "4 · Muy bien", value: 4 }
  ];

  const IRI_SUBSCALES = [
    {
      key: "pt",
      short: "PT",
      label: "Toma de Perspectiva (Cognitiva)",
      min: 0,
      max: 28,
      refMean: 17.4,
      refSd: 4.8,
      highCut: 22,
      lowCut: 13,
      desc: "Tendencia espontánea a adoptar el punto de vista psicológico de otras personas en la vida cotidiana."
    },
    {
      key: "fs",
      short: "FS",
      label: "Fantasía (Imaginación Empática)",
      min: 0,
      max: 28,
      refMean: 17.2,
      refSd: 5.4,
      highCut: 22,
      lowCut: 12,
      desc: "Facilidad para proyectarse imaginativamente en los sentimientos y acciones de personajes de ficción."
    },
    {
      key: "ec",
      short: "EC",
      label: "Preocupación Empática (Afectiva)",
      min: 0,
      max: 28,
      refMean: 20.4,
      refSd: 4.0,
      highCut: 24,
      lowCut: 16,
      desc: "Sentimientos de compasión, calidez e interés orientados hacia el bienestar de personas en dificultad."
    },
    {
      key: "pd",
      short: "PD",
      label: "Malestar Personal (Auto-orientado)",
      min: 0,
      max: 28,
      refMean: 10.9,
      refSd: 4.8,
      highCut: 16,
      lowCut: 6,
      invertTone: true,
      desc: "Ansiedad, incomodidad o desbordamiento propio al presenciar situaciones tensas o de emergencia ajena."
    }
  ];

  const IRI_ITEMS = [
    { num: 1, text: "Sueño despierto(a) y fantaseo con cierta regularidad sobre cosas que podrían ocurrirme.", reverse: false, subscale: "fs" },
    { num: 2, text: "A menudo tengo sentimientos tiernos y de preocupación por personas menos afortunadas que yo.", reverse: false, subscale: "ec" },
    { num: 3, text: "A veces me resulta difícil ver las cosas desde el punto de vista de otra persona.", reverse: true, subscale: "pt" },
    { num: 4, text: "A veces no siento mucha pena por otras personas cuando tienen problemas.", reverse: true, subscale: "ec" },
    { num: 5, text: "Realmente me involucro con los sentimientos de los personajes de una novela.", reverse: false, subscale: "fs" },
    { num: 6, text: "En situaciones de emergencia me siento aprehensivo(a) e incómodo(a).", reverse: false, subscale: "pd" },
    { num: 7, text: "Suelo ser objetivo(a) cuando veo una película u obra de teatro y no suelo quedar completamente atrapado(a) en ella.", reverse: true, subscale: "fs" },
    { num: 8, text: "Intento considerar el punto de vista de todos en un desacuerdo antes de tomar una decisión.", reverse: false, subscale: "pt" },
    { num: 9, text: "Cuando veo que se aprovechan de alguien, siento una especie de deseo de protegerlo(a).", reverse: false, subscale: "ec" },
    { num: 10, text: "A veces me siento indefenso(a) cuando estoy en medio de una situación muy emocional.", reverse: false, subscale: "pd" },
    { num: 11, text: "A veces trato de entender mejor a mis amigos imaginando cómo se ven las cosas desde su perspectiva.", reverse: false, subscale: "pt" },
    { num: 12, text: "Es algo raro en mí quedar extremadamente absorto(a) en un buen libro o película.", reverse: true, subscale: "fs" },
    { num: 13, text: "Cuando veo que alguien se lastima, tiendo a mantener la calma.", reverse: true, subscale: "pd" },
    { num: 14, text: "Las desgracias de otras personas normalmente no me perturban demasiado.", reverse: true, subscale: "ec" },
    { num: 15, text: "Si estoy seguro(a) de tener razón en algo, no pierdo mucho tiempo escuchando los argumentos de los demás.", reverse: true, subscale: "pt" },
    { num: 16, text: "Después de ver una obra de teatro o una película, me he sentido como si fuera uno de los personajes.", reverse: false, subscale: "fs" },
    { num: 17, text: "Estar en una situación emocional tensa me asusta.", reverse: false, subscale: "pd" },
    { num: 18, text: "Cuando veo que tratan injustamente a alguien, a veces no siento mucha compasión por esa persona.", reverse: true, subscale: "ec" },
    { num: 19, text: "Por lo general soy bastante eficaz para manejar situaciones de emergencia.", reverse: true, subscale: "pd" },
    { num: 20, text: "A menudo me conmueven bastante las cosas que veo suceder.", reverse: false, subscale: "ec" },
    { num: 21, text: "Creo que todo asunto tiene dos caras e intento ver ambas.", reverse: false, subscale: "pt" },
    { num: 22, text: "Me describiría como una persona bastante sensible y de buen corazón.", reverse: false, subscale: "ec" },
    { num: 23, text: "Cuando veo una buena película, puedo ponerme con mucha facilidad en el lugar del personaje principal.", reverse: false, subscale: "fs" },
    { num: 24, text: "Tiendo a perder el control durante las emergencias.", reverse: false, subscale: "pd" },
    { num: 25, text: "Cuando estoy molesto(a) con alguien, normalmente intento ponerme en su lugar por un momento.", reverse: false, subscale: "pt" },
    { num: 26, text: "Cuando leo una historia o novela interesante, imagino cómo me sentiría si los hechos de la historia me estuvieran pasando a mí.", reverse: false, subscale: "fs" },
    { num: 27, text: "Cuando veo a alguien que necesita urgentemente ayuda en una emergencia, me bloqueo o me vengo abajo.", reverse: false, subscale: "pd" },
    { num: 28, text: "Antes de criticar a alguien, trato de imaginar cómo me sentiría yo si estuviera en su lugar.", reverse: false, subscale: "pt" }
  ];

  function computeIri(spec, rawAnswers) {
    const subLabelMap = {
      pt: "Toma Perspectiva",
      fs: "Fantasía",
      ec: "Preoc. Empática",
      pd: "Malestar Personal"
    };
    const scoredItems = spec.items.map((item, idx) => {
      const raw = Number(rawAnswers[idx]) || 0;
      const scored = item.reverse ? 4 - raw : raw;
      const opt = spec.options.find((o) => o.value === raw);
      return { ...item, raw, scored, rawLabel: opt ? opt.label : String(raw) };
    });

    const subscales = spec.subscales.map((sub) => {
      const score = scoredItems.filter((it) => it.subscale === sub.key).reduce((acc, it) => acc + it.scored, 0);
      const pct = Math.round((score / sub.max) * 100);
      const refPct = Math.round((sub.refMean / sub.max) * 100);
      let level = "Medio";
      let tone = "is-ok";
      if (sub.invertTone) {
        if (score >= sub.highCut) {
          level = "Elevado";
          tone = "is-danger";
        } else if (score <= sub.lowCut) {
          level = "Bajo";
          tone = "is-ok";
        } else {
          level = "Moderado";
          tone = "is-warn";
        }
      } else {
        if (score >= sub.highCut) {
          level = "Alto";
          tone = "is-ok";
        } else if (score <= sub.lowCut) {
          level = "Bajo";
          tone = "is-warn";
        } else {
          level = "Esperado";
          tone = "is-ok";
        }
      }
      return {
        ...sub,
        score,
        scoreText: `${score} / ${sub.max}`,
        pct,
        refPct,
        refTitle: `Media referencial Davis (1980): ${sub.refMean} ± ${sub.refSd}`,
        metaText: `${sub.desc} (Rango 0–28 · Media ref. ${sub.refMean} ± ${sub.refSd}).`,
        level,
        tone
      };
    });

    const dominant = [...subscales].sort((a, b) => b.score - a.score)[0];
    const pd = subscales.find((s) => s.key === "pd");
    const pt = subscales.find((s) => s.key === "pt");
    const ec = subscales.find((s) => s.key === "ec");

    let bandTone = "is-ok";
    let bandLabel = `Perfil multidimensional · Predomina ${dominant.short} (${dominant.score}/28)`;
    let bandText =
      "Por recomendación explícita de Davis (1983), el IRI no genera un puntaje total único: cada una de sus 4 facetas se interpreta por separado (Malestar Personal correlaciona inversamente con la regulación empática).";
    if (pd && pd.score >= pd.highCut) {
      bandTone = "is-warn";
      bandText += " Se observa un Malestar Personal elevado ante el sufrimiento ajeno, aspecto relevante a explorar en regulación emocional.";
    }

    const secondaryCards = [
      { title: "Toma de Perspectiva (PT)", valueText: `${pt.score} / 28` },
      { title: "Preocupación Empática (EC)", valueText: `${ec.score} / 28` },
      { title: "Malestar Personal (PD)", valueText: `${pd.score} / 28` }
    ];

    return {
      total: null,
      heroValue: `${dominant.short} ${dominant.score}`,
      heroSub: "4 facetas · 0–28",
      totalBand: { label: bandLabel, tone: bandTone, text: bandText },
      normTrack: null,
      subscaleHeading: "Perfil independiente de 4 subescalas (7 ítems c/u · línea = media Davis, 1980)",
      subscales,
      secondaryHeading: "Lectura rápida del perfil empático (sin suma global artificial)",
      secondaryCards,
      auditSummary: "Ver tabla de auditoría de corrección (28 ítems · 9 ítems inversos recodificados)",
      auditColumns: ["#", "Ítem", "Subescala", "Resp.", "Clave", "Pto."],
      auditRows: scoredItems.map((it) => ({
        num: it.num,
        text: it.text,
        group: subLabelMap[it.subscale] || it.subscale,
        raw: String(it.raw),
        keyTag: it.reverse ? "Inverso (4−r)" : "Directo",
        isReverse: it.reverse,
        scored: String(it.scored)
      })),
      scoredItems,
      buildReportText(inst) {
        const lines = [
          `KhipuPsi (Piloto) — Informe Psicométrico Orientativo: ${inst.sigla}`,
          `Instrumento: ${inst.nombre} (${inst.id})`,
          `Perfil: 4 subescalas independientes (Davis, 1980, 1983 — sin puntaje total único)`,
          ""
        ];
        subscales.forEach((s) => {
          lines.push(`- ${s.label}: ${s.score} / 28 [${s.level}] (ref. media ${s.refMean} ± ${s.refSd})`);
        });
        lines.push(
          "",
          "Clave aplicada: 9 ítems inversos recodificados automáticamente (4 − respuesta): 3, 4, 7, 12, 13, 14, 15, 18, 19.",
          "Nota ética: Medida disposicional continua sin puntos de corte diagnósticos; calculada localmente sin persistencia."
        );
        return lines.join("\n");
      },
      buildCsv() {
        const header = "item,subescala,clave,respuesta_0a4,etiqueta_respuesta,puntaje_corregido";
        const rows = scoredItems.map((it) =>
          [it.num, it.subscale, it.reverse ? "inverso" : "directo", it.raw, csvCell(it.rawLabel), it.scored].join(",")
        );
        return [header, ...rows].join("\n");
      },
      csvFilename: "KhipuPsi_IRI_respuestas.csv",
      pdfFilename: "KhipuPsi_Informe_IRI_PDF.html"
    };
  }

  // -------------------------------------------------------------------------
  // 5. P081 · Brief COPE / COPE-28 (Carver, 1997; Morán, Landero & González, 2010)
  // 28 ítems, 0–3, 14 estrategias de 2 ítems (0–6 c/u), 3 macroperfiles (Poulus et al., 2020)
  // -------------------------------------------------------------------------
  const COPE_OPTIONS = [
    { label: "Nunca hago esto", short: "0 · Nunca", value: 0 },
    { label: "Hago esto un poco", short: "1 · Un poco", value: 1 },
    { label: "Hago esto bastante", short: "2 · Bastante", value: 2 },
    { label: "Siempre hago esto", short: "3 · Siempre", value: 3 }
  ];

  const COPE_STRATEGIES = [
    { key: "active", label: "Afrontamiento activo", profile: "problem", items: [2, 7] },
    { key: "planning", label: "Planificación", profile: "problem", items: [14, 25] },
    { key: "instrumental", label: "Apoyo instrumental", profile: "problem", items: [10, 23] },
    { key: "reframing", label: "Reencuadre positivo", profile: "problem", items: [12, 17] },
    { key: "emotional", label: "Apoyo emocional", profile: "emotion", items: [5, 15] },
    { key: "venting", label: "Desahogo emocional", profile: "emotion", items: [9, 21] },
    { key: "acceptance", label: "Aceptación", profile: "emotion", items: [20, 24] },
    { key: "humor", label: "Humor", profile: "emotion", items: [18, 28] },
    { key: "religion", label: "Religión / Espiritualidad", profile: "emotion", items: [22, 27] },
    { key: "self_blame", label: "Autoinculpación", profile: "emotion", items: [13, 26] },
    { key: "distraction", label: "Autodistracción", profile: "avoidant", items: [1, 19] },
    { key: "denial", label: "Negación", profile: "avoidant", items: [3, 8] },
    { key: "substance", label: "Uso de sustancias", profile: "avoidant", items: [4, 11] },
    { key: "disengagement", label: "Desconexión conductual", profile: "avoidant", items: [6, 16] }
  ];

  const COPE_PROFILES = [
    {
      key: "problem",
      short: "Problema",
      label: "Afrontamiento Centrado en el Problema",
      max: 24,
      desc: "Acciones directas para modificar la situación estresante (afrontamiento activo, planificación, apoyo instrumental y reencuadre positivo)."
    },
    {
      key: "emotion",
      short: "Emoción",
      label: "Afrontamiento Centrado en la Emoción",
      max: 36,
      desc: "Regulación de la respuesta emocional ante el estrés (apoyo emocional, desahogo, aceptación, humor, religión y autoinculpación)."
    },
    {
      key: "avoidant",
      short: "Evitativo",
      label: "Afrontamiento Evitativo",
      max: 24,
      invertTone: true,
      desc: "Distanciamiento cognitivo o conductual frente al estresor (autodistracción, negación, uso de sustancias y desconexión conductual)."
    }
  ];

  const COPE_ITEMS = [
    { num: 1, text: "Me dedico al trabajo u otras actividades para apartar los problemas de mi mente.", strategy: "distraction" },
    { num: 2, text: "Concentro mis esfuerzos en hacer algo acerca de la situación en la que estoy.", strategy: "active" },
    { num: 3, text: "Me digo a mí mismo(a): «esto no es real».", strategy: "denial" },
    { num: 4, text: "Consumo alcohol u otras sustancias para sentirme mejor.", strategy: "substance" },
    { num: 5, text: "Busco apoyo emocional de otras personas.", strategy: "emotional" },
    { num: 6, text: "Renuncio a intentar ocuparme del problema.", strategy: "disengagement" },
    { num: 7, text: "Tomo medidas para intentar que la situación mejore.", strategy: "active" },
    { num: 8, text: "Me niego a creer que esto haya sucedido.", strategy: "denial" },
    { num: 9, text: "Digo cosas para dejar escapar mis sentimientos desagradables.", strategy: "venting" },
    { num: 10, text: "Busco ayuda y consejos de otras personas.", strategy: "instrumental" },
    { num: 11, text: "Consumo alcohol u otras sustancias para ayudarme a sobrellevar la situación.", strategy: "substance" },
    { num: 12, text: "Intento ver la situación desde otra perspectiva para que parezca más positiva.", strategy: "reframing" },
    { num: 13, text: "Me critico a mí mismo(a).", strategy: "self_blame" },
    { num: 14, text: "Intento elaborar una estrategia sobre qué hacer.", strategy: "planning" },
    { num: 15, text: "Busco consuelo y comprensión en alguien.", strategy: "emotional" },
    { num: 16, text: "Abandono el intento de afrontar el problema.", strategy: "disengagement" },
    { num: 17, text: "Busco algo bueno en lo que está ocurriendo.", strategy: "reframing" },
    { num: 18, text: "Hago bromas acerca de la situación.", strategy: "humor" },
    { num: 19, text: "Hago algo para pensar menos en ello, como ver películas, leer, dormir o salir.", strategy: "distraction" },
    { num: 20, text: "Acepto la realidad del hecho de que ha sucedido.", strategy: "acceptance" },
    { num: 21, text: "Expreso mis sentimientos negativos.", strategy: "venting" },
    { num: 22, text: "Intento encontrar consuelo en mi religión o creencias espirituales.", strategy: "religion" },
    { num: 23, text: "Intento obtener consejos o ayuda de otras personas sobre qué hacer.", strategy: "instrumental" },
    { num: 24, text: "Aprendo a vivir con la situación.", strategy: "acceptance" },
    { num: 25, text: "Pienso detenidamente qué pasos debo seguir.", strategy: "planning" },
    { num: 26, text: "Me culpo a mí mismo(a) por las cosas que han pasado.", strategy: "self_blame" },
    { num: 27, text: "Rezo o medito.", strategy: "religion" },
    { num: 28, text: "Me tomo la situación con humor o me río de ella.", strategy: "humor" }
  ];

  function computeBriefCope(spec, rawAnswers) {
    const stratMap = Object.fromEntries(COPE_STRATEGIES.map((s) => [s.key, s]));
    const scoredItems = spec.items.map((item, idx) => {
      const raw = Number(rawAnswers[idx]) || 0;
      const opt = spec.options.find((o) => o.value === raw);
      const st = stratMap[item.strategy];
      return {
        ...item,
        raw,
        scored: raw,
        rawLabel: opt ? opt.label : String(raw),
        strategyLabel: st ? st.label : item.strategy,
        profileKey: st ? st.profile : "problem"
      };
    });

    const stratScores = COPE_STRATEGIES.map((st) => {
      const score = scoredItems.filter((it) => it.strategy === st.key).reduce((a, it) => a + it.scored, 0);
      return { ...st, score };
    });

    const subscales = COPE_PROFILES.map((prof) => {
      const items = scoredItems.filter((it) => it.profileKey === prof.key);
      const score = items.reduce((a, it) => a + it.scored, 0);
      const pct = Math.round((score / prof.max) * 100);
      const avg = (score / items.length).toFixed(2);
      let level = "Moderado";
      let tone = "is-warn";
      if (prof.invertTone) {
        if (pct >= 60) {
          level = "Alto";
          tone = "is-danger";
        } else if (pct <= 33) {
          level = "Bajo";
          tone = "is-ok";
        }
      } else {
        if (pct >= 65) {
          level = "Frecuente";
          tone = "is-ok";
        } else if (pct <= 33) {
          level = "Bajo";
          tone = "is-warn";
        } else {
          level = "Moderado";
          tone = "is-ok";
        }
      }
      return {
        ...prof,
        score,
        min: 0,
        scoreText: `${score} / ${prof.max} (${pct}%)`,
        pct,
        refPct: 50,
        refTitle: "Punto medio de la escala (50%)",
        metaText: `${prof.desc} (Promedio por ítem: ${avg}/3.00).`,
        level,
        tone
      };
    });

    const dominant = [...subscales].sort((a, b) => b.pct - a.pct)[0];
    const topStrats = [...stratScores].sort((a, b) => b.score - a.score).slice(0, 3);
    const profLabelMap = { problem: "Problema", emotion: "Emoción", avoidant: "Evitativo" };

    const secondaryCards = [...stratScores]
      .sort((a, b) => b.score - a.score)
      .map((s) => ({
        title: `${s.label} · ${profLabelMap[s.profile]}`,
        valueText: `${s.score} / 6`
      }));

    return {
      total: null,
      heroValue: `${dominant.pct}%`,
      heroSub: dominant.short,
      totalBand: {
        label: `Perfil predominante: ${dominant.label}`,
        tone: dominant.key === "avoidant" && dominant.pct >= 60 ? "is-danger" : dominant.key === "problem" ? "is-ok" : "is-warn",
        text: `Según Carver (1997), el Brief COPE no produce una puntuación global única sino un perfil de estrategias. Tus 3 estrategias más utilizadas son: ${topStrats
          .map((s) => `${s.label} (${s.score}/6)`)
          .join(", ")}.`
      },
      normTrack: null,
      subscaleHeading: "3 grandes perfiles de afrontamiento (agrupación clínica de las 14 estrategias)",
      subscales,
      secondaryHeading: "Desglose completo de las 14 estrategias (2 ítems c/u · rango 0–6, ordenadas de mayor a menor uso)",
      secondaryCards,
      auditSummary: "Ver tabla de auditoría de corrección (28 ítems · 14 estrategias · sin ítems inversos)",
      auditColumns: ["#", "Ítem", "Estrategia", "Resp.", "Perfil", "Pto."],
      auditRows: scoredItems.map((it) => ({
        num: it.num,
        text: it.text,
        group: it.strategyLabel,
        raw: String(it.raw),
        keyTag: profLabelMap[it.profileKey] || it.profileKey,
        isReverse: false,
        scored: String(it.scored)
      })),
      scoredItems,
      buildReportText(inst) {
        const lines = [
          `KhipuPsi (Piloto) — Informe Psicométrico Orientativo: ${inst.sigla}`,
          `Instrumento: ${inst.nombre} (${inst.id})`,
          `Perfil predominante: ${dominant.label} (${dominant.pct}%)`,
          "",
          "Macroperfiles de afrontamiento:"
        ];
        subscales.forEach((s) => {
          lines.push(`- ${s.label}: ${s.score} / ${s.max} (${s.pct}%) [${s.level}]`);
        });
        lines.push("", "14 estrategias específicas (Carver, 1997; rango 0–6):");
        stratScores.forEach((s) => {
          lines.push(`- ${s.label} (${profLabelMap[s.profile]}): ${s.score} / 6`);
        });
        lines.push(
          "",
          "Nota metodológica: Siguiendo a Carver (1997), no se calcula puntaje total único. Todos los ítems son de puntuación directa (0–3).",
          "Nota ética: Resultado orientativo calculado localmente sin persistencia de datos."
        );
        return lines.join("\n");
      },
      buildCsv() {
        const header = "item,estrategia,perfil,respuesta_0a3,etiqueta_respuesta,puntaje";
        const rows = scoredItems.map((it) =>
          [it.num, csvCell(it.strategyLabel), it.profileKey, it.raw, csvCell(it.rawLabel), it.scored].join(",")
        );
        return [header, ...rows].join("\n");
      },
      csvFilename: "KhipuPsi_Brief_COPE_respuestas.csv",
      pdfFilename: "KhipuPsi_Informe_Brief_COPE_PDF.html"
    };
  }

  // -------------------------------------------------------------------------
  // 6. P156 · PANAS (Watson, Clark & Tellegen, 1988; Sandín et al., 1999; Gargurevich Perú)
  // 20 ítems, 1–5, 2 dimensiones ortogonales: Afecto Positivo (10–50) + Afecto Negativo (10–50)
  // -------------------------------------------------------------------------
  const PANAS_OPTIONS = [
    { label: "Muy ligeramente o nada", short: "1 · Nada", value: 1 },
    { label: "Un poco", short: "2 · Un poco", value: 2 },
    { label: "Moderadamente", short: "3 · Moderado", value: 3 },
    { label: "Bastante", short: "4 · Bastante", value: 4 },
    { label: "Muchísimo", short: "5 · Muchísimo", value: 5 }
  ];

  const PANAS_ITEMS = [
    { num: 1, text: "Interesado(a)", subscale: "pa" },
    { num: 2, text: "Afligido(a) / Angustiado(a)", subscale: "na" },
    { num: 3, text: "Animado(a) / Emocionado(a)", subscale: "pa" },
    { num: 4, text: "Disgustado(a) / Molesto(a)", subscale: "na" },
    { num: 5, text: "Fuerte", subscale: "pa" },
    { num: 6, text: "Culpable", subscale: "na" },
    { num: 7, text: "Asustado(a)", subscale: "na" },
    { num: 8, text: "Hostil", subscale: "na" },
    { num: 9, text: "Entusiasta", subscale: "pa" },
    { num: 10, text: "Orgulloso(a)", subscale: "pa" },
    { num: 11, text: "Irritable", subscale: "na" },
    { num: 12, text: "Alerta", subscale: "pa" },
    { num: 13, text: "Avergonzado(a)", subscale: "na" },
    { num: 14, text: "Inspirado(a)", subscale: "pa" },
    { num: 15, text: "Nervioso(a)", subscale: "na" },
    { num: 16, text: "Decidido(a)", subscale: "pa" },
    { num: 17, text: "Atento(a)", subscale: "pa" },
    { num: 18, text: "Inquieto(a) / Intranquilo(a)", subscale: "na" },
    { num: 19, text: "Activo(a)", subscale: "pa" },
    { num: 20, text: "Temeroso(a) / Con miedo", subscale: "na" }
  ];

  function computePanas(spec, rawAnswers) {
    const scoredItems = spec.items.map((item, idx) => {
      const raw = Number(rawAnswers[idx]) || 1;
      const opt = spec.options.find((o) => o.value === raw);
      return { ...item, raw, scored: raw, rawLabel: opt ? opt.label : String(raw) };
    });

    const pa = scoredItems.filter((it) => it.subscale === "pa").reduce((a, it) => a + it.scored, 0);
    const na = scoredItems.filter((it) => it.subscale === "na").reduce((a, it) => a + it.scored, 0);
    const balance = pa - na;
    const balanceStr = balance > 0 ? `+${balance}` : String(balance);

    // Cuadrante afectivo según medias referenciales Watson et al. (1988): AP ~35.0, AN ~18.1
    const highPa = pa >= 32;
    const highNa = na >= 24;
    let totalBand;
    if (highPa && !highNa) {
      totalBand = {
        label: "Perfil afectivo positivo / equilibrado",
        tone: "is-ok",
        text: "Predominio claro de activación positiva (energía, entusiasmo e interés) con baja reactividad emocional negativa. Balance afectivo favorable."
      };
    } else if (highPa && highNa) {
      totalBand = {
        label: "Activación emocional ambivalente (AP alto y AN alto)",
        tone: "is-warn",
        text: "Coexisten niveles altos de energía e implicación positiva con tensión o malestar emocional elevado. Perfil frecuente en períodos de alta demanda o estrés laboral/académico."
      };
    } else if (!highPa && !highNa) {
      totalBand = {
        label: "Baja activación emocional (AP bajo y AN bajo)",
        tone: "is-warn",
        text: "Bajo malestar negativo pero también reducida energía, entusiasmo o motivación positiva. Conviene explorar fatiga, aburrimiento o anhedonia."
      };
    } else {
      totalBand = {
        label: "Predominio de malestar afectivo (AP bajo y AN alto)",
        tone: "is-danger",
        text: "Combinación de elevada afectividad negativa (tensión, aflicción o irritabilidad) junto con baja activación positiva. En ámbito clínico orienta a explorar sintomatología ansioso-depresiva."
      };
    }

    const paLevel = pa >= 38 ? { level: "Alto", tone: "is-ok" } : pa >= 28 ? { level: "Normativo", tone: "is-ok" } : { level: "Bajo", tone: "is-warn" };
    const naLevel = na >= 26 ? { level: "Elevado", tone: "is-danger" } : na >= 18 ? { level: "Moderado", tone: "is-warn" } : { level: "Bajo", tone: "is-ok" };

    const subscales = [
      {
        key: "pa",
        label: "Afecto Positivo (AP · 10 ítems)",
        score: pa,
        min: 10,
        max: 50,
        scoreText: `${pa} / 50`,
        pct: Math.round(((pa - 10) / 40) * 100),
        refPct: Math.round(((35.0 - 10) / 40) * 100),
        refTitle: "Media referencial Watson et al. (1988): 35.0 ± 6.4",
        metaText: "Grado de entusiasmo, energía, atención plena y disposición activa hacia el entorno (Rango 10–50 · Media ref. 35.0 ± 6.4).",
        level: paLevel.level,
        tone: paLevel.tone
      },
      {
        key: "na",
        label: "Afecto Negativo (AN · 10 ítems)",
        score: na,
        min: 10,
        max: 50,
        scoreText: `${na} / 50`,
        pct: Math.round(((na - 10) / 40) * 100),
        refPct: Math.round(((18.1 - 10) / 40) * 100),
        refTitle: "Media referencial Watson et al. (1988): 18.1 ± 5.9",
        metaText: "Grado de malestar subjetivo, aflicción, irritabilidad, culpa o nerviosismo (Rango 10–50 · Media ref. 18.1 ± 5.9).",
        level: naLevel.level,
        tone: naLevel.tone
      }
    ];

    const ratio = (pa / Math.max(1, na)).toFixed(2);
    const secondaryCards = [
      { title: "Afecto Positivo (AP)", valueText: `${pa} / 50` },
      { title: "Afecto Negativo (AN)", valueText: `${na} / 50` },
      { title: "Razón AP / AN", valueText: `${ratio}×` }
    ];

    return {
      total: balance,
      pa,
      na,
      balance,
      heroValue: balanceStr,
      heroSub: "balance AP − AN",
      totalBand,
      normTrack: {
        title: "Eje de Balance Afectivo (AP − AN, rango −40 a +40)",
        valueText: `Balance: ${balanceStr} (AP ${pa} · AN ${na})`,
        posPct: clampPct(((balance + 40) / 80) * 100),
        gradient: "linear-gradient(90deg, #fecaca 0%, #fee2e2 40%, #fef3c7 50%, #d1fae5 62%, #a7f3d0 100%)",
        ticks: ["−40 · Predominio AN", "0 · Equilibrio", "+40 · Predominio AP"]
      },
      subscaleHeading: "2 dimensiones afectivas independientes (línea vertical = media Watson et al., 1988)",
      subscales,
      secondaryHeading: "Resumen cuantitativo del perfil afectivo",
      secondaryCards,
      auditSummary: "Ver tabla de auditoría de corrección (20 adjetivos · 10 AP y 10 AN)",
      auditColumns: ["#", "Descriptor afectivo", "Dimensión", "Resp.", "Clave", "Pto."],
      auditRows: scoredItems.map((it) => ({
        num: it.num,
        text: it.text,
        group: it.subscale === "pa" ? "Afecto Positivo" : "Afecto Negativo",
        raw: String(it.raw),
        keyTag: "Directo (1–5)",
        isReverse: false,
        scored: String(it.scored)
      })),
      scoredItems,
      buildReportText(inst) {
        return [
          `KhipuPsi (Piloto) — Informe Psicométrico Orientativo: ${inst.sigla}`,
          `Instrumento: ${inst.nombre} (${inst.id})`,
          `Afecto Positivo (AP): ${pa} / 50 [${paLevel.level}] (ref. media 35.0 ± 6.4)`,
          `Afecto Negativo (AN): ${na} / 50 [${naLevel.level}] (ref. media 18.1 ± 5.9)`,
          `Balance Afectivo (AP − AN): ${balanceStr} · Razón AP/AN: ${ratio}×`,
          `Perfil orientativo: ${totalBand.label}`,
          "",
          "Clave aplicada: Ítems AP (1, 3, 5, 9, 10, 12, 14, 16, 17, 19) e ítems AN (2, 4, 6, 7, 8, 11, 13, 15, 18, 20), puntuación directa 1–5.",
          "Nota ética: Resultado orientativo calculado localmente sin persistencia de datos."
        ].join("\n");
      },
      buildCsv() {
        const header = "item,descriptor,dimension,respuesta_1a5,etiqueta_respuesta,puntaje";
        const rows = scoredItems.map((it) =>
          [it.num, csvCell(it.text), it.subscale === "pa" ? "Afecto_Positivo" : "Afecto_Negativo", it.raw, csvCell(it.rawLabel), it.scored].join(",")
        );
        return [header, ...rows].join("\n");
      },
      csvFilename: "KhipuPsi_PANAS_respuestas.csv",
      pdfFilename: "KhipuPsi_Informe_PANAS_PDF.html"
    };
  }

  // =========================================================================
  // REGISTRO DE LAS 6 PRUEBAS PILOTO INTERACTIVAS
  // =========================================================================
  const PILOT_TESTS = {
    P176: {
      id: "P176",
      sigla: "BIS-11",
      shortTitle: "Escala de Impulsividad de Barratt",
      subtitle: "Evaluación multidimensional de apoyo clínico · 30 ítems · 3 subescalas",
      kind: "likert",
      blockSize: 5,
      kpis: [
        ["Extensión", "30 ítems"],
        ["Dimensiones", "3 subescalas"],
        ["Clave inversa", "11 ítems (R)"],
        ["Duración aprox.", "5–8 min"]
      ],
      singlePrompt: "Marca la frecuencia con la que actúas o piensas de esta manera habitualmente:",
      consigna:
        "Las personas son diferentes en cuanto a la forma en que se comportan y piensan en distintas situaciones. Esta escala evalúa algunas de las formas en que usted actúa y piensa habitualmente. No se detenga demasiado tiempo en ninguna afirmación: responda de manera rápida y honesta.",
      sourceNote:
        "Clave psicométrica oficial de Patton, Stanford & Barratt (1995) y bandas referenciales internacionales de Stanford et al. (2009; n = 1,577). Los 11 ítems inversos (1, 7, 8, 9, 10, 12, 13, 15, 20, 29 y 30) se recodifican automáticamente (5 − respuesta).",
      options: BIS11_OPTIONS,
      subscales: BIS11_SUBSCALES,
      firstOrder: BIS11_FIRST_ORDER,
      items: BIS11_ITEMS,
      compute: computeBis11
    },

    P245: {
      id: "P245",
      sigla: "MOS-SSS",
      shortTitle: "Escala de Apoyo Social de MOS",
      subtitle: "Evaluación multidimensional de apoyo social · 19 ítems · 4 subescalas (RAND)",
      kind: "likert",
      blockSize: 5,
      kpis: [
        ["Extensión", "19 ítems"],
        ["Dimensiones", "4 subescalas"],
        ["Transformación", "Índice RAND 0–100"],
        ["Duración aprox.", "4–6 min"]
      ],
      singlePrompt: "¿Con qué frecuencia cuentas con este tipo de apoyo si lo necesitas?",
      consigna:
        "Las personas a veces buscan en otras compañía, asistencia u otros tipos de apoyo. Indica con qué frecuencia está disponible para ti cada uno de los siguientes tipos de apoyo en caso de que lo necesites.",
      sourceNote:
        "Instrumento de dominio público de RAND Corporation (Sherbourne & Stewart, 1991). Puntuación con transformación lineal oficial RAND a escala 0–100 por subescala e índice global de 19 ítems.",
      options: MOS_OPTIONS,
      subscales: MOS_SUBSCALES,
      items: MOS_ITEMS,
      compute: computeMos
    },

    P206: {
      id: "P206",
      sigla: "LSAS-SR",
      shortTitle: "Escala de Ansiedad Social de Liebowitz",
      subtitle: "Evaluación clínica dual (Miedo + Evitación) · 24 situaciones · 4 ejes",
      kind: "dual",
      blockSize: 4,
      kpis: [
        ["Situaciones", "24 ítems (13 P · 11 S)"],
        ["Formato", "Dual: Miedo + Evitación"],
        ["Rango total", "0–144 pts"],
        ["Duración aprox.", "8–12 min"]
      ],
      singlePrompt: "Califica el nivel de Miedo/Ansiedad y la frecuencia de Evitación que te genera esta situación (última semana):",
      consigna:
        "Lee cuidadosamente cada situación y responde pensando en cómo te has sentido durante la última semana. Para cada situación debes marcar DOS respuestas: primero cuánto miedo o ansiedad te genera (0–3) y luego con qué frecuencia la evitas (0–3). Si una situación no ocurrió recientemente, imagina cómo reaccionarías.",
      sourceNote:
        "Versión de autoinforme de Liebowitz (1987), Fresco et al. (2001) y adaptación española de Bobes et al. (1999). Puntuación dual de 24 situaciones (13 Actuación [P] + 11 Interacción Social [S]) y puntos de corte clínicos de Mennin et al. (2002) y Rytwinski et al. (2009).",
      dualAxes: [
        { key: "fear", label: "Miedo / Ansiedad", options: LSAS_FEAR_OPTIONS },
        { key: "avoid", label: "Evitación", options: LSAS_AVOID_OPTIONS }
      ],
      items: LSAS_ITEMS,
      compute: computeLsas
    },

    P239: {
      id: "P239",
      sigla: "IRI",
      shortTitle: "Índice de Reactividad Interpersonal",
      subtitle: "Evaluación multidimensional de la empatía · 28 ítems · 4 facetas independientes",
      kind: "likert",
      blockSize: 7,
      kpis: [
        ["Extensión", "28 ítems"],
        ["Dimensiones", "4 facetas (7 c/u)"],
        ["Clave inversa", "9 ítems (R)"],
        ["Duración aprox.", "6–10 min"]
      ],
      singlePrompt: "Indica en qué medida esta afirmación te describe habitualmente:",
      consigna:
        "Las siguientes afirmaciones se refieren a tus pensamientos y sentimientos en distintas situaciones interpersonales. Para cada enunciado, selecciona la alternativa que mejor indique cuánto te describe habitualmente, desde 0 (No me describe bien) hasta 4 (Me describe muy bien).",
      sourceNote:
        "Clave psicométrica oficial de Davis (1980, 1983), adaptaciones hispanas (Pérez-Albéniz et al., 2003; Mestre et al., 2004) y evidencia peruana (Grimaldo et al., 2022). Los 9 ítems inversos (3, 4, 7, 12, 13, 14, 15, 18 y 19) se recodifican automáticamente (4 − respuesta) y las 4 facetas se interpretan por separado.",
      options: IRI_OPTIONS,
      subscales: IRI_SUBSCALES,
      items: IRI_ITEMS,
      compute: computeIri
    },

    P081: {
      id: "P081",
      sigla: "Brief COPE",
      shortTitle: "Cuestionario de Afrontamiento al Estrés (COPE-28)",
      subtitle: "Perfil de afrontamiento · 28 ítems · 14 estrategias y 3 macroperfiles",
      kind: "likert",
      blockSize: 7,
      kpis: [
        ["Extensión", "28 ítems"],
        ["Estrategias", "14 subescalas (2 c/u)"],
        ["Agrupación", "3 macroperfiles"],
        ["Duración aprox.", "6–8 min"]
      ],
      singlePrompt: "¿Con qué frecuencia utilizas esta forma de afrontar situaciones difíciles o estresantes?",
      consigna:
        "Estas frases describen distintas maneras en que las personas intentan afrontar situaciones difíciles o estresantes. Indica con qué frecuencia sueles hacer lo que describe cada frase. No respondas pensando si te parece bueno o malo, sino únicamente cuánto lo haces realmente.",
      sourceNote:
        "Clave oficial de Carver (1997) y adaptación española COPE-28 de Morán, Landero & González (2010). Puntuación en 14 estrategias de 2 ítems (0–6) agrupadas en 3 perfiles funcionales sin puntaje global único.",
      options: COPE_OPTIONS,
      items: COPE_ITEMS,
      compute: computeBriefCope
    },

    P156: {
      id: "P156",
      sigla: "PANAS",
      shortTitle: "Escala de Afecto Positivo y Negativo",
      subtitle: "Evaluación emocional bifactorial · 20 descriptores · AP, AN y Balance",
      kind: "likert",
      blockSize: 5,
      kpis: [
        ["Extensión", "20 descriptores"],
        ["Dimensiones", "2 ejes ortogonales"],
        ["Rango por eje", "10–50 pts c/u"],
        ["Duración aprox.", "3–5 min"]
      ],
      singlePrompt: "¿En qué medida te has sentido así durante la última semana (o habitualmente)?",
      consigna:
        "Esta escala consta de palabras que describen diferentes sentimientos y emociones. Lee cada palabra y marca en qué medida te has sentido así durante la última semana, usando la escala de 1 (Muy ligeramente o nada) a 5 (Muchísimo).",
      sourceNote:
        "Clave oficial de Watson, Clark & Tellegen (1988), adaptación española (Sandín et al., 1999) y validación peruana (Gargurevich & Matos, 2012). Puntuación independiente en Afecto Positivo (10–50) y Afecto Negativo (10–50), más Balance Afectivo (AP − AN).",
      options: PANAS_OPTIONS,
      items: PANAS_ITEMS,
      compute: computePanas
    }
  };

  function isItemAnswered(spec, answer) {
    if (!spec) return false;
    if (spec.kind === "dual") {
      return Boolean(
        answer &&
          typeof answer === "object" &&
          answer.fear !== null &&
          answer.fear !== undefined &&
          answer.avoid !== null &&
          answer.avoid !== undefined
      );
    }
    return answer !== null && answer !== undefined;
  }

  function countAnswered(spec, answers) {
    if (!spec || !Array.isArray(answers)) return 0;
    let count = 0;
    for (let i = 0; i < spec.items.length; i += 1) {
      if (isItemAnswered(spec, answers[i])) count += 1;
    }
    return count;
  }

  function findFirstUnansweredIndex(spec, answers) {
    if (!spec || !Array.isArray(answers)) return 0;
    for (let i = 0; i < spec.items.length; i += 1) {
      if (!isItemAnswered(spec, answers[i])) return i;
    }
    return -1;
  }

  function createEmptyAnswers(spec) {
    if (!spec) return [];
    if (spec.kind === "dual") {
      return spec.items.map(() => ({ fear: null, avoid: null }));
    }
    return new Array(spec.items.length).fill(null);
  }

  const engine = {
    tests: PILOT_TESTS,
    registerTests(extraMap) {
      if (!extraMap || typeof extraMap !== "object") return;
      Object.keys(extraMap).forEach((id) => {
        PILOT_TESTS[id] = extraMap[id];
      });
    },
    getSpec(instId) {
      return (instId && PILOT_TESTS[instId]) || null;
    },
    listIds() {
      return Object.keys(PILOT_TESTS);
    },
    isItemAnswered,
    countAnswered,
    findFirstUnansweredIndex,
    createEmptyAnswers,
    computeProfile(spec, answers) {
      if (!spec || typeof spec.compute !== "function") return null;
      return spec.compute(spec, answers);
    }
  };

  if (typeof window !== "undefined") {
    window.KHIPUPSI_PILOT_TESTS = PILOT_TESTS;
    window.KHIPUPSI_PILOT_ENGINE = engine;
  }
  if (typeof module !== "undefined" && module.exports) {
    module.exports = engine;
  }
})();
