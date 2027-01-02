(function () {
  "use strict";

  // =========================================================================
  // KhipuPsi — Pack 3 de Pruebas Interactivas Piloto (solo rama prueba-piloto)
  // 10 instrumentos reales de acceso libre (tipoPermiso === "libre_directo"),
  // NO tamizajes (total acumulado: 26 pruebas piloto):
  //   17. P072 · SWLS (Satisfacción con la Vida — 5 ítems, 1–7)
  //   18. P159 · EAG / GSE (Autoeficacia General — 10 ítems, 1–4)
  //   19. P140 · WLEIS (Inteligencia Emocional Wong-Law — 16 ítems, 1–7, 4 dim.)
  //   20. P077 · UWES-9 (Engagement en el Trabajo — 9 ítems, 0–6, 3 dim.)
  //   21. P106 · UWES-9S (Engagement Académico — 9 ítems, 0–6, 3 dim.)
  //   22. P211 · MAAS (Atención y Conciencia Plena — 15 ítems, 1–6)
  //   23. P291 · BSCS (Autocontrol Breve — 13 ítems, 1–5, 9 inversos)
  //   24. P160 · DJGLS (Soledad De Jong Gierveld — 11 ítems, 3 opc., 2 dim.)
  //   25. P107 · EAPESA (Autoeficacia Académica — 9 ítems, 1–4)
  //   26. P194 · RAS (Satisfacción con la Relación — 7 ítems, 1–5, 2 inversos)
  // =========================================================================

  function clampPct(val) {
    return Math.max(0, Math.min(100, val));
  }

  function csvCell(value) {
    const s = String(value === null || value === undefined ? "" : value);
    return `"${s.replace(/"/g, '""')}"`;
  }

  const LIKERT_1_7_AGREE = [
    { label: "Totalmente en desacuerdo", short: "1 · Total desac.", value: 1 },
    { label: "En desacuerdo", short: "2 · Desacuerdo", value: 2 },
    { label: "Ligeramente en desacuerdo", short: "3 · Algo desac.", value: 3 },
    { label: "Ni de acuerdo ni en desacuerdo", short: "4 · Neutral", value: 4 },
    { label: "Ligeramente de acuerdo", short: "5 · Algo acuerd.", value: 5 },
    { label: "De acuerdo", short: "6 · De acuerdo", value: 6 },
    { label: "Totalmente de acuerdo", short: "7 · Total acuerd.", value: 7 }
  ];

  const LIKERT_0_6_FREQ = [
    { label: "Nunca", short: "0 · Nunca", value: 0 },
    { label: "Casi nunca (pocas veces al año)", short: "1 · Casi nunca", value: 1 },
    { label: "Algunas veces (1 vez al mes)", short: "2 · Alg. veces", value: 2 },
    { label: "Regularmente (pocas veces al mes)", short: "3 · Regular", value: 3 },
    { label: "Bastantes veces (1 vez por semana)", short: "4 · Bastante", value: 4 },
    { label: "Casi siempre (pocas veces/semana)", short: "5 · Casi siemp.", value: 5 },
    { label: "Siempre (todos los días)", short: "6 · Siempre", value: 6 }
  ];

  function buildStandardReport(spec, inst, heroLine, band, subscales, scoredItems, extraNotes) {
    const lines = [
      `KhipuPsi (Piloto) — Informe Psicométrico Orientativo: ${inst ? inst.sigla : spec.sigla}`,
      `Instrumento: ${inst ? inst.nombre : spec.shortTitle}`,
      `Resultado principal: ${heroLine}`,
      `Interpretación orientativa: ${band.label}`,
      band.text,
      "",
      "Dimensiones / Subescalas:"
    ];
    (subscales || []).forEach((s) => {
      lines.push(`- ${s.label}: ${s.scoreText} (${s.metaText})`);
    });
    if (extraNotes && extraNotes.length) {
      lines.push("", ...extraNotes);
    }
    lines.push(
      "",
      `Ítems respondidos: ${scoredItems.length} / ${spec.items.length}`,
      "Nota ética: Corrección local y orientativa en el navegador. No almacena respuestas ni sustituye evaluación clínica profesional.",
      `Fuente: ${spec.sourceNote}`
    );
    return lines.join("\n");
  }

  function buildStandardCsv(scoredItems, headerExtra, rowFn) {
    const header = ["Item", "Dimension", "Texto", "Respuesta", "Puntaje", ...(headerExtra || [])]
      .map(csvCell)
      .join(",");
    const rows = scoredItems.map((it) => {
      const base = [it.num, it.subLabel || it.subscale || "General", it.text, it.rawLabel, it.scored];
      const extra = rowFn ? rowFn(it) : [];
      return [...base, ...extra].map(csvCell).join(",");
    });
    return [header, ...rows].join("\n");
  }

  // -------------------------------------------------------------------------
  // 17. P072 · SWLS (Diener et al., 1985)
  // -------------------------------------------------------------------------
  const SWLS_ITEMS = [
    { num: 1, text: "En la mayoría de los aspectos, mi vida es casi como yo quiero que sea.", subscale: "global" },
    { num: 2, text: "Las condiciones de mi vida son excelentes.", subscale: "global" },
    { num: 3, text: "Estoy satisfecho(a) con mi vida.", subscale: "global" },
    { num: 4, text: "Hasta ahora, he conseguido las cosas importantes que quiero en la vida.", subscale: "global" },
    { num: 5, text: "Si pudiera vivir mi vida de nuevo, no cambiaría casi nada.", subscale: "global" }
  ];

  function computeSwls(spec, rawAnswers) {
    const scoredItems = spec.items.map((item, idx) => {
      const raw = Number(rawAnswers[idx]) || 1;
      const opt = spec.options.find((o) => o.value === raw);
      return { ...item, subLabel: "Satisfacción vital", raw, scored: raw, rawLabel: opt ? opt.label : String(raw) };
    });
    const total = scoredItems.reduce((a, i) => a + i.scored, 0);
    const mean = total / 5;

    let totalBand;
    if (total >= 31) totalBand = { label: "Extremadamente satisfecho(a) (31–35)", tone: "is-ok", text: "Evaluación global muy favorable de la propia vida y las metas alcanzadas." };
    else if (total >= 26) totalBand = { label: "Satisfecho(a) (26–30)", tone: "is-ok", text: "Valoración positiva y equilibrada de las principales áreas vitales." };
    else if (total >= 21) totalBand = { label: "Ligeramente satisfecho(a) (21–25)", tone: "is-ok", text: "Bienestar cognitivo moderado con margen para fortalecer áreas clave." };
    else if (total === 20) totalBand = { label: "Punto neutral (20)", tone: "is-warn", text: "Percepción equilibrada entre aspectos satisfactorios e insatisfactorios." };
    else if (total >= 15) totalBand = { label: "Ligeramente insatisfecho(a) (15–19)", tone: "is-warn", text: "Cierta discrepancia entre la vida actual y las expectativas personales." };
    else if (total >= 10) totalBand = { label: "Insatisfecho(a) (10–14)", tone: "is-danger", text: "Insatisfacción notable que conviene explorar contextualmente." };
    else totalBand = { label: "Extremadamente insatisfecho(a) (5–9)", tone: "is-danger", text: "Valoración muy baja de satisfacción vital; interpretar junto con otras medidas de bienestar." };

    const subscales = [
      {
        key: "global",
        label: "Satisfacción Global con la Vida",
        score: total,
        min: 5,
        max: 35,
        scoreText: `${total} / 35`,
        pct: clampPct(Math.round(((total - 5) / 30) * 100)),
        refPct: clampPct(Math.round(((20 - 5) / 30) * 100)),
        refTitle: "Punto neutral de referencia (20)",
        metaText: `Media ${mean.toFixed(2)} / 7.00 · ${totalBand.label}`
      }
    ];

    return {
      total,
      mean,
      heroValue: `${total}`,
      heroSub: "Total SWLS (5–35)",
      totalBand,
      normTrack: {
        minLabel: "5 · Muy insatisfecho",
        midLabel: "20 · Neutral",
        maxLabel: "35 · Muy satisfecho",
        markerPct: clampPct(Math.round(((total - 5) / 30) * 100)),
        zoneLeftPct: 50,
        zoneWidthPct: 50,
        tone: totalBand.tone
      },
      subscaleHeading: "Índice global de satisfacción con la vida",
      subscales,
      secondaryHeading: "Lectura rápida",
      secondaryCards: [
        { title: "Puntaje total", value: `${total} / 35`, meta: "Suma directa de 5 ítems" },
        { title: "Promedio", value: `${mean.toFixed(2)} / 7.00`, meta: "Referencia neutral = 4.00" }
      ],
      auditSummary: `${scoredItems.length} ítems · Suma directa (1–7)`,
      auditColumns: ["Ítem", "Afirmación", "Respuesta", "Puntaje"],
      auditRows: scoredItems.map((it) => [it.num, it.text, it.rawLabel, String(it.scored)]),
      scoredItems,
      buildReportText: (inst) => buildStandardReport(spec, inst, `${total} / 35 (media ${mean.toFixed(2)})`, totalBand, subscales, scoredItems),
      buildCsv: () => buildStandardCsv(scoredItems),
      csvFilename: "khipupsi_swls_p072.csv",
      pdfFilename: "KhipuPsi_SWLS_P072"
    };
  }

  // -------------------------------------------------------------------------
  // 18. P159 · EAG / GSE (Schwarzer & Jerusalem; Baessler & Schwarzer, 1996)
  // -------------------------------------------------------------------------
  const GSE_OPTIONS = [
    { label: "Incorrecto", short: "1 · Incorrecto", value: 1 },
    { label: "Apenas cierto", short: "2 · Apenas cierto", value: 2 },
    { label: "Más bien cierto", short: "3 · Más bien cierto", value: 3 },
    { label: "Cierto", short: "4 · Cierto", value: 4 }
  ];

  const GSE_ITEMS = [
    { num: 1, text: "Puedo encontrar la manera de obtener lo que quiero aunque alguien se me oponga.", subscale: "autoeficacia" },
    { num: 2, text: "Puedo resolver problemas difíciles si me esfuerzo lo suficiente.", subscale: "autoeficacia" },
    { num: 3, text: "Me es fácil persistir en lo que me he propuesto hasta llegar a alcanzar mis metas.", subscale: "autoeficacia" },
    { num: 4, text: "Tengo confianza en que podría manejar eficazmente acontecimientos inesperados.", subscale: "autoeficacia" },
    { num: 5, text: "Gracias a mis cualidades y recursos puedo superar situaciones imprevistas.", subscale: "autoeficacia" },
    { num: 6, text: "Cuando me encuentro en dificultades puedo permanecer tranquilo(a) porque cuento con las habilidades necesarias para manejar situaciones difíciles.", subscale: "autoeficacia" },
    { num: 7, text: "Venga lo que venga, por lo general soy capaz de manejarlo.", subscale: "autoeficacia" },
    { num: 8, text: "Puedo resolver la mayoría de los problemas si me esfuerzo lo necesario.", subscale: "autoeficacia" },
    { num: 9, text: "Si me encuentro en una situación difícil, generalmente se me ocurre qué debo hacer.", subscale: "autoeficacia" },
    { num: 10, text: "Al tener que hacer frente a un problema, generalmente se me ocurren varias alternativas de cómo resolverlo.", subscale: "autoeficacia" }
  ];

  function computeGse(spec, rawAnswers) {
    const scoredItems = spec.items.map((item, idx) => {
      const raw = Number(rawAnswers[idx]) || 1;
      const opt = spec.options.find((o) => o.value === raw);
      return { ...item, subLabel: "Autoeficacia general", raw, scored: raw, rawLabel: opt ? opt.label : String(raw) };
    });
    const total = scoredItems.reduce((a, i) => a + i.scored, 0);
    const mean = total / 10;

    const totalBand =
      total >= 33
        ? { label: "Autoeficacia general alta (33–40)", tone: "is-ok", text: "Alta creencia en la propia capacidad para afrontar demandas nuevas y situaciones complejas." }
        : total >= 25
          ? { label: "Autoeficacia general moderada-alta (25–32)", tone: "is-ok", text: "Percepción adecuada de competencia y recursos personales para resolver problemas." }
          : total >= 18
            ? { label: "Autoeficacia general moderada-baja (18–24)", tone: "is-warn", text: "Confianza parcial ante imprevistos; puede fortalecerse mediante experiencias de dominio gradual." }
            : { label: "Autoeficacia general baja (10–17)", tone: "is-danger", text: "Baja percepción de control y capacidad de afrontamiento en demandas generales." };

    const subscales = [
      {
        key: "autoeficacia",
        label: "Autoeficacia General (10 ítems)",
        score: total,
        min: 10,
        max: 40,
        scoreText: `${total} / 40`,
        pct: clampPct(Math.round(((total - 10) / 30) * 100)),
        refPct: clampPct(Math.round(((29 - 10) / 30) * 100)),
        refTitle: "Media referencial internacional (~29)",
        metaText: `Media ${mean.toFixed(2)} / 4.00 · ${totalBand.label}`
      }
    ];

    return {
      total,
      mean,
      heroValue: `${total}`,
      heroSub: "Total EAG/GSE (10–40)",
      totalBand,
      normTrack: {
        minLabel: "10 · Baja",
        midLabel: "25 · Media",
        maxLabel: "40 · Alta",
        markerPct: clampPct(Math.round(((total - 10) / 30) * 100)),
        zoneLeftPct: 50,
        zoneWidthPct: 50,
        tone: totalBand.tone
      },
      subscaleHeading: "Resultado dimensional de autoeficacia general",
      subscales,
      secondaryHeading: "Resumen numérico",
      secondaryCards: [
        { title: "Puntaje total", value: `${total} / 40`, meta: "Suma directa de 10 ítems" },
        { title: "Promedio", value: `${mean.toFixed(2)} / 4.00`, meta: "Escala de 1 a 4" }
      ],
      auditSummary: `${scoredItems.length} ítems · Sin ítems invertidos`,
      auditColumns: ["Ítem", "Afirmación", "Respuesta", "Puntaje"],
      auditRows: scoredItems.map((it) => [it.num, it.text, it.rawLabel, String(it.scored)]),
      scoredItems,
      buildReportText: (inst) => buildStandardReport(spec, inst, `${total} / 40 (media ${mean.toFixed(2)})`, totalBand, subscales, scoredItems),
      buildCsv: () => buildStandardCsv(scoredItems),
      csvFilename: "khipupsi_eag_gse_p159.csv",
      pdfFilename: "KhipuPsi_EAG_GSE_P159"
    };
  }

  // -------------------------------------------------------------------------
  // 19. P140 · WLEIS (Wong & Law, 2002)
  // -------------------------------------------------------------------------
  const WLEIS_ITEMS = [
    { num: 1, text: "La mayoría de las veces tengo un buen sentido de por qué tengo ciertos sentimientos.", subscale: "sea" },
    { num: 2, text: "Comprendo bien mis propias emociones.", subscale: "sea" },
    { num: 3, text: "Realmente entiendo lo que siento.", subscale: "sea" },
    { num: 4, text: "Siempre sé si estoy feliz o no.", subscale: "sea" },
    { num: 5, text: "Siempre conozco las emociones de mis amigos(as) a través de su comportamiento.", subscale: "oea" },
    { num: 6, text: "Soy un(a) buen(a) observador(a) de las emociones de los demás.", subscale: "oea" },
    { num: 7, text: "Soy sensible a los sentimientos y emociones de otras personas.", subscale: "oea" },
    { num: 8, text: "Comprendo bien las emociones de las personas que me rodean.", subscale: "oea" },
    { num: 9, text: "Siempre me propongo metas y luego hago todo lo posible por alcanzarlas.", subscale: "uoe" },
    { num: 10, text: "Siempre me digo a mí mismo(a) que soy una persona competente.", subscale: "uoe" },
    { num: 11, text: "Soy una persona automotivada.", subscale: "uoe" },
    { num: 12, text: "Siempre me animo a mí mismo(a) para dar lo mejor.", subscale: "uoe" },
    { num: 13, text: "Soy capaz de controlar mi carácter y manejar las dificultades racionalmente.", subscale: "roe" },
    { num: 14, text: "Soy muy capaz de controlar mis propias emociones.", subscale: "roe" },
    { num: 15, text: "Siempre puedo calmarme rápidamente cuando estoy muy enfadado(a).", subscale: "roe" },
    { num: 16, text: "Tengo un buen control de mis propias emociones.", subscale: "roe" }
  ];

  function computeWleis(spec, rawAnswers) {
    const subNames = {
      sea: "Valoración emocional propia (SEA)",
      oea: "Valoración de emociones ajenas (OEA)",
      uoe: "Uso de las emociones (UOE)",
      roe: "Regulación emocional (ROE)"
    };
    const scoredItems = spec.items.map((item, idx) => {
      const raw = Number(rawAnswers[idx]) || 1;
      const opt = spec.options.find((o) => o.value === raw);
      return { ...item, subLabel: subNames[item.subscale], raw, scored: raw, rawLabel: opt ? opt.label : String(raw) };
    });

    const calcSub = (key) => {
      const arr = scoredItems.filter((i) => i.subscale === key);
      const sum = arr.reduce((a, i) => a + i.scored, 0);
      const mean = sum / arr.length;
      return { key, sum, mean };
    };
    const sea = calcSub("sea");
    const oea = calcSub("oea");
    const uoe = calcSub("uoe");
    const roe = calcSub("roe");
    const total = scoredItems.reduce((a, i) => a + i.scored, 0);
    const globalMean = total / 16;

    const totalBand =
      globalMean >= 5.5
        ? { label: "Inteligencia emocional percibida alta", tone: "is-ok", text: "Fortalezas consistentes en comprensión, uso motivacional y regulación emocional." }
        : globalMean >= 4.0
          ? { label: "Inteligencia emocional percibida moderada", tone: "is-ok", text: "Recursos emocionales funcionales con oportunidades puntuales de desarrollo según subescala." }
          : { label: "Inteligencia emocional percibida baja", tone: "is-warn", text: "Conviene trabajar conciencia emocional, empatía afectiva o autorregulación según el perfil." };

    const subscales = [sea, oea, uoe, roe].map((s) => ({
      key: s.key,
      label: subNames[s.key],
      score: Number(s.mean.toFixed(2)),
      min: 1,
      max: 7,
      scoreText: `${s.mean.toFixed(2)} / 7.00`,
      pct: clampPct(Math.round(((s.mean - 1) / 6) * 100)),
      refPct: 58,
      refTitle: "Referencia intermedia (4.5)",
      metaText: `Suma ${s.sum} / 28`
    }));

    return {
      total,
      mean: globalMean,
      heroValue: globalMean.toFixed(2),
      heroSub: "Media global WLEIS (1–7)",
      totalBand,
      normTrack: {
        minLabel: "1.0 · Baja",
        midLabel: "4.0 · Media",
        maxLabel: "7.0 · Alta",
        markerPct: clampPct(Math.round(((globalMean - 1) / 6) * 100)),
        zoneLeftPct: 50,
        zoneWidthPct: 50,
        tone: totalBand.tone
      },
      subscaleHeading: "Perfil de 4 dimensiones de Inteligencia Emocional (WLEIS)",
      subscales,
      secondaryHeading: "Resumen global",
      secondaryCards: [
        { title: "Suma total", value: `${total} / 112`, meta: "16 ítems en escala 1–7" },
        { title: "Mayor fortaleza", value: subscales.slice().sort((a, b) => b.score - a.score)[0].label.split(" (")[0], meta: "Dimensión más elevada" }
      ],
      auditSummary: `${scoredItems.length} ítems · 4 subescalas de 4 ítems`,
      auditColumns: ["Ítem", "Dimensión", "Afirmación", "Puntaje"],
      auditRows: scoredItems.map((it) => [it.num, it.subscale.toUpperCase(), it.text, String(it.scored)]),
      scoredItems,
      buildReportText: (inst) => buildStandardReport(spec, inst, `Media ${globalMean.toFixed(2)} / 7.00 (total ${total}/112)`, totalBand, subscales, scoredItems),
      buildCsv: () => buildStandardCsv(scoredItems),
      csvFilename: "khipupsi_wleis_p140.csv",
      pdfFilename: "KhipuPsi_WLEIS_P140"
    };
  }

  // -------------------------------------------------------------------------
  // 20. P077 · UWES-9 (Trabajo) & 21. P106 · UWES-9S (Estudiantes)
  // -------------------------------------------------------------------------
  const UWES_WORK_ITEMS = [
    { num: 1, text: "En mi trabajo me siento lleno(a) de energía.", subscale: "vigor" },
    { num: 2, text: "Soy fuerte y vigoroso(a) en mi trabajo.", subscale: "vigor" },
    { num: 3, text: "Estoy entusiasmado(a) con mi trabajo.", subscale: "dedicacion" },
    { num: 4, text: "Mi trabajo me inspira.", subscale: "dedicacion" },
    { num: 5, text: "Cuando me levanto por las mañanas tengo ganas de ir a trabajar.", subscale: "vigor" },
    { num: 6, text: "Soy feliz cuando estoy absorto(a) en mi trabajo.", subscale: "absorcion" },
    { num: 7, text: "Estoy orgulloso(a) del trabajo que hago.", subscale: "dedicacion" },
    { num: 8, text: "Estoy inmerso(a) en mi trabajo.", subscale: "absorcion" },
    { num: 9, text: "Me dejo llevar por mi trabajo.", subscale: "absorcion" }
  ];

  const UWES_STUDENT_ITEMS = [
    { num: 1, text: "Mis tareas como estudiante me hacen sentir lleno(a) de energía.", subscale: "vigor" },
    { num: 2, text: "Me siento fuerte y vigoroso(a) cuando estoy estudiando o voy a clases.", subscale: "vigor" },
    { num: 3, text: "Estoy entusiasmado(a) con mi carrera o estudios.", subscale: "dedicacion" },
    { num: 4, text: "Mis estudios me inspiran cosas nuevas.", subscale: "dedicacion" },
    { num: 5, text: "Cuando me levanto por las mañanas tengo ganas de ir a clase o estudiar.", subscale: "vigor" },
    { num: 6, text: "Soy feliz cuando estoy haciendo tareas relacionadas con mis estudios.", subscale: "absorcion" },
    { num: 7, text: "Estoy orgulloso(a) de la carrera o estudios que realizo.", subscale: "dedicacion" },
    { num: 8, text: "Estoy inmerso(a) en mis estudios.", subscale: "absorcion" },
    { num: 9, text: "Me dejo llevar cuando realizo mis tareas de estudio.", subscale: "absorcion" }
  ];

  function makeUwesCompute(contextLabel, csvName, pdfName) {
    return function computeUwes(spec, rawAnswers) {
      const subNames = { vigor: "Vigor", dedicacion: "Dedicación", absorcion: "Absorción" };
      const scoredItems = spec.items.map((item, idx) => {
        const raw = rawAnswers[idx] !== null && rawAnswers[idx] !== undefined ? Number(rawAnswers[idx]) : 0;
        const opt = spec.options.find((o) => o.value === raw);
        return { ...item, subLabel: subNames[item.subscale], raw, scored: raw, rawLabel: opt ? opt.label : String(raw) };
      });
      const calcSub = (key) => {
        const arr = scoredItems.filter((i) => i.subscale === key);
        const sum = arr.reduce((a, i) => a + i.scored, 0);
        return { key, sum, mean: sum / arr.length };
      };
      const vigor = calcSub("vigor");
      const ded = calcSub("dedicacion");
      const abs = calcSub("absorcion");
      const total = scoredItems.reduce((a, i) => a + i.scored, 0);
      const mean = total / 9;

      const totalBand =
        mean >= 4.67
          ? { label: "Engagement alto / muy alto (≥4.67)", tone: "is-ok", text: `Nivel destacado de energía, implicación y concentración en el contexto ${contextLabel}.` }
          : mean >= 2.89
            ? { label: "Engagement promedio (2.89–4.66)", tone: "is-ok", text: `Compromiso e implicación dentro del rango típico en población ${contextLabel}.` }
            : { label: "Engagement bajo (<2.89)", tone: "is-warn", text: `Baja activación o conexión motivacional con las actividades de ${contextLabel}; útil explorar demandas y recursos.` };

      const subscales = [vigor, ded, abs].map((s) => ({
        key: s.key,
        label: `${subNames[s.key]} (3 ítems)`,
        score: Number(s.mean.toFixed(2)),
        min: 0,
        max: 6,
        scoreText: `${s.mean.toFixed(2)} / 6.00`,
        pct: clampPct(Math.round((s.mean / 6) * 100)),
        refPct: clampPct(Math.round((3.7 / 6) * 100)),
        refTitle: "Referencia intermedia Schaufeli (≈3.7)",
        metaText: `Suma ${s.sum} / 18`
      }));

      return {
        total,
        mean,
        heroValue: mean.toFixed(2),
        heroSub: "Media UWES-9 (0–6)",
        totalBand,
        normTrack: {
          minLabel: "0.0 · Bajo",
          midLabel: "3.0 · Medio",
          maxLabel: "6.0 · Muy alto",
          markerPct: clampPct(Math.round((mean / 6) * 100)),
          zoneLeftPct: 48,
          zoneWidthPct: 52,
          tone: totalBand.tone
        },
        subscaleHeading: `Perfil de 3 dimensiones de engagement (${contextLabel})`,
        subscales,
        secondaryHeading: "Resumen de aplicación",
        secondaryCards: [
          { title: "Suma total", value: `${total} / 54`, meta: "9 ítems (escala 0–6)" },
          { title: "Media global", value: `${mean.toFixed(2)} / 6.00`, meta: totalBand.label.split(" (")[0] }
        ],
        auditSummary: `${scoredItems.length} ítems · 3 subescalas de 3 ítems`,
        auditColumns: ["Ítem", "Dimensión", "Afirmación", "Puntaje"],
        auditRows: scoredItems.map((it) => [it.num, it.subLabel, it.text, String(it.scored)]),
        scoredItems,
        buildReportText: (inst) => buildStandardReport(spec, inst, `Media ${mean.toFixed(2)} / 6.00 (suma ${total}/54)`, totalBand, subscales, scoredItems),
        buildCsv: () => buildStandardCsv(scoredItems),
        csvFilename: csvName,
        pdfFilename: pdfName
      };
    };
  }

  // -------------------------------------------------------------------------
  // 22. P211 · MAAS (Brown & Ryan, 2003)
  // -------------------------------------------------------------------------
  const MAAS_OPTIONS = [
    { label: "Casi siempre", short: "1 · Casi siemp.", value: 1 },
    { label: "Muy frecuentemente", short: "2 · Muy frec.", value: 2 },
    { label: "Bastante frecuentemente", short: "3 · Frecuente", value: 3 },
    { label: "Algo infrecuentemente", short: "4 · Poco frec.", value: 4 },
    { label: "Muy infrecuentemente", short: "5 · Muy poco", value: 5 },
    { label: "Casi nunca", short: "6 · Casi nunca", value: 6 }
  ];

  const MAAS_ITEMS = [
    { num: 1, text: "Podría experimentar alguna emoción y no ser consciente de ella hasta más tarde.", subscale: "mindfulness" },
    { num: 2, text: "Rompo o derramo cosas por descuido, por no prestar atención o por estar pensando en otra cosa.", subscale: "mindfulness" },
    { num: 3, text: "Me resulta difícil mantener la atención en lo que está ocurriendo en el presente.", subscale: "mindfulness" },
    { num: 4, text: "Tiendo a caminar rápidamente para llegar a donde voy sin prestar atención a lo que experimento en el camino.", subscale: "mindfulness" },
    { num: 5, text: "Tiendo a no notar sensaciones de tensión física o incomodidad hasta que realmente captan mi atención.", subscale: "mindfulness" },
    { num: 6, text: "Olvido el nombre de una persona casi tan pronto como me lo dicen por primera vez.", subscale: "mindfulness" },
    { num: 7, text: "Parece que funciono en «piloto automático» sin mucha conciencia de lo que estoy haciendo.", subscale: "mindfulness" },
    { num: 8, text: "Hago las actividades con prisa sin estar realmente atento(a) a ellas.", subscale: "mindfulness" },
    { num: 9, text: "Me concentro tanto en la meta que quiero alcanzar que pierdo el contacto con lo que estoy haciendo ahora para llegar allí.", subscale: "mindfulness" },
    { num: 10, text: "Realizo trabajos o tareas automáticamente sin ser consciente de lo que estoy haciendo.", subscale: "mindfulness" },
    { num: 11, text: "Me descubro escuchando a alguien con una oreja mientras hago otra cosa al mismo tiempo.", subscale: "mindfulness" },
    { num: 12, text: "Me desplazo a lugares en «piloto automático» y luego me pregunto por qué fui allí.", subscale: "mindfulness" },
    { num: 13, text: "Me descubro preocupado(a) por el futuro o pensando en el pasado.", subscale: "mindfulness" },
    { num: 14, text: "Me descubro haciendo cosas sin prestar atención.", subscale: "mindfulness" },
    { num: 15, text: "Como o picoteo sin ser consciente de estar comiendo.", subscale: "mindfulness" }
  ];

  function computeMaas(spec, rawAnswers) {
    const scoredItems = spec.items.map((item, idx) => {
      const raw = Number(rawAnswers[idx]) || 1;
      const opt = spec.options.find((o) => o.value === raw);
      return { ...item, subLabel: "Atención plena", raw, scored: raw, rawLabel: opt ? opt.label : String(raw) };
    });
    const total = scoredItems.reduce((a, i) => a + i.scored, 0);
    const mean = total / 15;

    const totalBand =
      mean >= 4.5
        ? { label: "Atención plena disposicional alta (≥4.50)", tone: "is-ok", text: "Tendencia consistente a permanecer consciente y presente en la experiencia cotidiana." }
        : mean >= 3.2
          ? { label: "Atención plena disposicional moderada (3.20–4.49)", tone: "is-ok", text: "Alternancia habitual entre atención consciente y episodios de funcionamiento automático." }
          : { label: "Atención plena disposicional baja (<3.20)", tone: "is-warn", text: "Mayor frecuencia reportada de distracción, prisa o piloto automático en el día a día." };

    const subscales = [
      {
        key: "mindfulness",
        label: "Atención y Conciencia Plena (15 ítems)",
        score: Number(mean.toFixed(2)),
        min: 1,
        max: 6,
        scoreText: `${mean.toFixed(2)} / 6.00`,
        pct: clampPct(Math.round(((mean - 1) / 5) * 100)),
        refPct: clampPct(Math.round(((3.9 - 1) / 5) * 100)),
        refTitle: "Media referencial adultos (~3.9)",
        metaText: `Suma ${total} / 90`
      }
    ];

    return {
      total,
      mean,
      heroValue: mean.toFixed(2),
      heroSub: "Media MAAS (1–6)",
      totalBand,
      normTrack: {
        minLabel: "1.0 · Piloto automático",
        midLabel: "3.5 · Moderada",
        maxLabel: "6.0 · Alta conciencia",
        markerPct: clampPct(Math.round(((mean - 1) / 5) * 100)),
        zoneLeftPct: 44,
        zoneWidthPct: 56,
        tone: totalBand.tone
      },
      subscaleHeading: "Índice unidimensional de conciencia plena",
      subscales,
      secondaryHeading: "Lectura psicométrica",
      secondaryCards: [
        { title: "Suma total", value: `${total} / 90`, meta: "15 ítems (6 = Casi nunca)" },
        { title: "Dirección", value: "Mayor = + atención", meta: "Sin recodificación adicional" }
      ],
      auditSummary: `${scoredItems.length} ítems · 1 (Casi siempre) a 6 (Casi nunca)`,
      auditColumns: ["Ítem", "Afirmación", "Respuesta", "Puntaje"],
      auditRows: scoredItems.map((it) => [it.num, it.text, it.rawLabel, String(it.scored)]),
      scoredItems,
      buildReportText: (inst) => buildStandardReport(spec, inst, `Media ${mean.toFixed(2)} / 6.00 (suma ${total}/90)`, totalBand, subscales, scoredItems),
      buildCsv: () => buildStandardCsv(scoredItems),
      csvFilename: "khipupsi_maas_p211.csv",
      pdfFilename: "KhipuPsi_MAAS_P211"
    };
  }

  // -------------------------------------------------------------------------
  // 23. P291 · BSCS (Tangney, Baumeister & Boone, 2004)
  // -------------------------------------------------------------------------
  const BSCS_OPTIONS = [
    { label: "Nada parecido a mí", short: "1 · Nada", value: 1 },
    { label: "Poco parecido a mí", short: "2 · Poco", value: 2 },
    { label: "Algo parecido a mí", short: "3 · Algo", value: 3 },
    { label: "Bastante parecido a mí", short: "4 · Bastante", value: 4 },
    { label: "Muy parecido a mí", short: "5 · Muy", value: 5 }
  ];

  const BSCS_ITEMS = [
    { num: 1, text: "Soy bueno(a) resistiendo las tentaciones.", subscale: "autocontrol", reverse: false },
    { num: 2, text: "Me cuesta trabajo romper los malos hábitos.", subscale: "autocontrol", reverse: true },
    { num: 3, text: "Soy perezoso(a).", subscale: "autocontrol", reverse: true },
    { num: 4, text: "Digo cosas inapropiadas.", subscale: "autocontrol", reverse: true },
    { num: 5, text: "Hago ciertas cosas que son malas para mí si son divertidas.", subscale: "autocontrol", reverse: true },
    { num: 6, text: "Rechazo cosas que son malas para mí.", subscale: "autocontrol", reverse: false },
    { num: 7, text: "Desearía tener más autodisciplina.", subscale: "autocontrol", reverse: true },
    { num: 8, text: "La gente diría que tengo una autodisciplina de hierro.", subscale: "autocontrol", reverse: false },
    { num: 9, text: "El placer y la diversión a veces me impiden terminar el trabajo.", subscale: "autocontrol", reverse: true },
    { num: 10, text: "Tengo problemas para concentrarme.", subscale: "autocontrol", reverse: true },
    { num: 11, text: "Soy capaz de trabajar eficazmente hacia metas a largo plazo.", subscale: "autocontrol", reverse: false },
    { num: 12, text: "A veces no puedo evitar hacer cosas, incluso si sé que están mal.", subscale: "autocontrol", reverse: true },
    { num: 13, text: "A menudo actúo sin pensar en todas las alternativas.", subscale: "autocontrol", reverse: true }
  ];

  function computeBscs(spec, rawAnswers) {
    const scoredItems = spec.items.map((item, idx) => {
      const raw = Number(rawAnswers[idx]) || 1;
      const scored = item.reverse ? 6 - raw : raw;
      const opt = spec.options.find((o) => o.value === raw);
      return { ...item, subLabel: "Autocontrol", raw, scored, rawLabel: opt ? opt.label : String(raw) };
    });
    const total = scoredItems.reduce((a, i) => a + i.scored, 0);
    const mean = total / 13;

    const totalBand =
      total >= 48
        ? { label: "Autocontrol alto (48–65)", tone: "is-ok", text: "Capacidad destacada de autodisciplina, regulación de impulsos y persistencia en metas." }
        : total >= 35
          ? { label: "Autocontrol moderado (35–47)", tone: "is-ok", text: "Nivel funcional de autorregulación conductual con margen de mejora en hábitos específicos." }
          : { label: "Autocontrol bajo (13–34)", tone: "is-warn", text: "Dificultades más frecuentes para inhibir impulsos inmediatos o sostener rutinas a largo plazo." };

    const subscales = [
      {
        key: "autocontrol",
        label: "Autocontrol Global (13 ítems)",
        score: total,
        min: 13,
        max: 65,
        scoreText: `${total} / 65`,
        pct: clampPct(Math.round(((total - 13) / 52) * 100)),
        refPct: clampPct(Math.round(((40 - 13) / 52) * 100)),
        refTitle: "Media referencial Tangney (~39–41)",
        metaText: `Media ${mean.toFixed(2)} / 5.00 · 9 ítems invertidos (6−r)`
      }
    ];

    return {
      total,
      mean,
      heroValue: `${total}`,
      heroSub: "Total BSCS (13–65)",
      totalBand,
      normTrack: {
        minLabel: "13 · Bajo",
        midLabel: "39 · Medio",
        maxLabel: "65 · Alto",
        markerPct: clampPct(Math.round(((total - 13) / 52) * 100)),
        zoneLeftPct: 42,
        zoneWidthPct: 58,
        tone: totalBand.tone
      },
      subscaleHeading: "Índice breve de autocontrol",
      subscales,
      secondaryHeading: "Control de clave inversa",
      secondaryCards: [
        { title: "Puntaje total", value: `${total} / 65`, meta: "Suma tras inversión" },
        { title: "Ítems invertidos", value: "9 ítems", meta: "2, 3, 4, 5, 7, 9, 10, 12, 13" }
      ],
      auditSummary: `${scoredItems.length} ítems · 9 invertidos (6 − respuesta)`,
      auditColumns: ["Ítem", "Afirmación", "Clave", "Puntaje"],
      auditRows: scoredItems.map((it) => [it.num, it.text, it.reverse ? "Inverso (6−r)" : "Directo", `${it.scored} (resp. ${it.raw})`]),
      scoredItems,
      buildReportText: (inst) => buildStandardReport(spec, inst, `${total} / 65 (media ${mean.toFixed(2)})`, totalBand, subscales, scoredItems),
      buildCsv: () => buildStandardCsv(scoredItems, ["Invertido"], (it) => [it.reverse ? "Sí" : "No"]),
      csvFilename: "khipupsi_bscs_p291.csv",
      pdfFilename: "KhipuPsi_BSCS_P291"
    };
  }

  // -------------------------------------------------------------------------
  // 24. P160 · DJGLS (De Jong Gierveld & Kamphuis, 1985)
  // -------------------------------------------------------------------------
  const DJGLS_OPTIONS = [
    { label: "Sí", short: "1 · Sí", value: 1 },
    { label: "Más o menos", short: "2 · Más o menos", value: 2 },
    { label: "No", short: "3 · No", value: 3 }
  ];

  // Ítems emocionales (negativos: 2,3,5,6,9,10) puntúan 1 con Sí/Más o menos.
  // Ítems sociales (positivos: 1,4,7,8,11) puntúan 1 con No/Más o menos.
  const DJGLS_ITEMS = [
    { num: 1, text: "Siempre hay alguien con quien puedo hablar de mis problemas cotidianos.", subscale: "social", positive: true },
    { num: 2, text: "Echo de menos tener un(a) amigo(a) realmente bueno(a).", subscale: "emocional", positive: false },
    { num: 3, text: "Experimento una sensación general de vacío.", subscale: "emocional", positive: false },
    { num: 4, text: "Hay suficientes personas a las que puedo acudir en caso de problemas.", subscale: "social", positive: true },
    { num: 5, text: "Echo de menos la compañía de otras personas.", subscale: "emocional", positive: false },
    { num: 6, text: "Creo que mi círculo de amigos(as) y conocidos(as) es demasiado limitado.", subscale: "emocional", positive: false },
    { num: 7, text: "Hay muchas personas en las que puedo confiar plenamente.", subscale: "social", positive: true },
    { num: 8, text: "Hay suficientes personas con las que me siento cercano(a).", subscale: "social", positive: true },
    { num: 9, text: "Echo de menos tener personas a mi alrededor.", subscale: "emocional", positive: false },
    { num: 10, text: "A menudo me siento rechazado(a).", subscale: "emocional", positive: false },
    { num: 11, text: "Puedo recurrir a mis amigos(as) siempre que los necesito.", subscale: "social", positive: true }
  ];

  function computeDjgls(spec, rawAnswers) {
    const scoredItems = spec.items.map((item, idx) => {
      const raw = Number(rawAnswers[idx]) || 2;
      const opt = spec.options.find((o) => o.value === raw);
      const rawLabel = opt ? opt.label : String(raw);
      // 1 = Sí, 2 = Más o menos, 3 = No
      const scored = item.positive ? (raw === 1 ? 0 : 1) : (raw === 3 ? 0 : 1);
      return {
        ...item,
        subLabel: item.subscale === "emocional" ? "Soledad emocional" : "Soledad social",
        raw,
        scored,
        rawLabel
      };
    });

    const emo = scoredItems.filter((i) => i.subscale === "emocional").reduce((a, i) => a + i.scored, 0);
    const soc = scoredItems.filter((i) => i.subscale === "social").reduce((a, i) => a + i.scored, 0);
    const total = emo + soc;

    let totalBand;
    if (total <= 2) totalBand = { label: "Sin soledad significativa (0–2)", tone: "is-ok", text: "Red de apoyo percibida satisfactoria y ausencia de carencia relacional marcada." };
    else if (total <= 8) totalBand = { label: "Soledad moderada (3–8)", tone: "is-warn", text: "Señales moderadas de distancia emocional o falta de red social disponible." };
    else if (total <= 10) totalBand = { label: "Soledad severa (9–10)", tone: "is-danger", text: "Percepción intensa de aislamiento emocional y/o social." };
    else totalBand = { label: "Soledad muy severa (11)", tone: "is-danger", text: "Puntuación máxima en los indicadores de soledad emocional y social." };

    const subscales = [
      {
        key: "emocional",
        label: "Soledad Emocional (6 ítems)",
        score: emo,
        min: 0,
        max: 6,
        scoreText: `${emo} / 6`,
        pct: clampPct(Math.round((emo / 6) * 100)),
        refPct: 33,
        refTitle: "Ausencia de apego cercano (≥2)",
        metaText: "Ítems 2, 3, 5, 6, 9, 10 (Sí / Más o menos = 1)"
      },
      {
        key: "social",
        label: "Soledad Social (5 ítems)",
        score: soc,
        min: 0,
        max: 5,
        scoreText: `${soc} / 5`,
        pct: clampPct(Math.round((soc / 5) * 100)),
        refPct: 40,
        refTitle: "Red social limitada (≥2)",
        metaText: "Ítems 1, 4, 7, 8, 11 (No / Más o menos = 1)"
      }
    ];

    return {
      total,
      emo,
      soc,
      heroValue: `${total}`,
      heroSub: "Total DJGLS (0–11)",
      totalBand,
      normTrack: {
        minLabel: "0 · Sin soledad",
        midLabel: "5 · Moderada",
        maxLabel: "11 · Muy severa",
        markerPct: clampPct(Math.round((total / 11) * 100)),
        zoneLeftPct: 0,
        zoneWidthPct: 27,
        tone: totalBand.tone
      },
      subscaleHeading: "Desglose de soledad emocional y social",
      subscales,
      secondaryHeading: "Regla dicotómica oficial",
      secondaryCards: [
        { title: "Soledad emocional", value: `${emo} / 6`, meta: "Sí o Más o menos = 1 pt" },
        { title: "Soledad social", value: `${soc} / 5`, meta: "No o Más o menos = 1 pt" }
      ],
      auditSummary: `${scoredItems.length} ítems · Corrección dicotómica 0/1`,
      auditColumns: ["Ítem", "Dimensión", "Respuesta", "Puntaje (0/1)"],
      auditRows: scoredItems.map((it) => [it.num, it.subLabel, it.rawLabel, String(it.scored)]),
      scoredItems,
      buildReportText: (inst) => buildStandardReport(spec, inst, `${total} / 11 (Emocional ${emo}/6 · Social ${soc}/5)`, totalBand, subscales, scoredItems),
      buildCsv: () => buildStandardCsv(scoredItems),
      csvFilename: "khipupsi_djgls_p160.csv",
      pdfFilename: "KhipuPsi_DJGLS_P160"
    };
  }

  // -------------------------------------------------------------------------
  // 25. P107 · EAPESA (Palenzuela, 1983; adaptación Domínguez-Lara, Perú)
  // -------------------------------------------------------------------------
  const EAPESA_OPTIONS = [
    { label: "Nunca", short: "1 · Nunca", value: 1 },
    { label: "Algunas veces", short: "2 · Alg. veces", value: 2 },
    { label: "Bastantes veces", short: "3 · Bastantes", value: 3 },
    { label: "Siempre", short: "4 · Siempre", value: 4 }
  ];

  const EAPESA_ITEMS = [
    { num: 1, text: "Me considero lo suficientemente capacitado(a) para enfrentarme con éxito a cualquier tarea académica.", subscale: "academica" },
    { num: 2, text: "Pienso que tengo bastante capacidad para comprender bien y con rapidez una materia.", subscale: "academica" },
    { num: 3, text: "Me siento con confianza para abordar situaciones que ponen a prueba mi capacidad académica.", subscale: "academica" },
    { num: 4, text: "Estoy convencido(a) de que puedo obtener excelentes calificaciones en las pruebas.", subscale: "academica" },
    { num: 5, text: "No me importa que los profesores sean exigentes y duros, pues confío en mi propia capacidad académica.", subscale: "academica" },
    { num: 6, text: "Creo que soy una persona bastante capacitada y competente en mi vida académica.", subscale: "academica" },
    { num: 7, text: "Si me lo propongo, creo que tengo la suficiente capacidad para obtener un buen expediente académico.", subscale: "academica" },
    { num: 8, text: "Pienso que puedo pasar los cursos con bastante facilidad e incluso sacar buenas notas.", subscale: "academica" },
    { num: 9, text: "Soy de esas personas que no necesitan estudiar mucho para aprobar una asignatura o salir bien en un examen.", subscale: "academica" }
  ];

  function computeEapesa(spec, rawAnswers) {
    const scoredItems = spec.items.map((item, idx) => {
      const raw = Number(rawAnswers[idx]) || 1;
      const opt = spec.options.find((o) => o.value === raw);
      return { ...item, subLabel: "Autoeficacia académica", raw, scored: raw, rawLabel: opt ? opt.label : String(raw) };
    });
    const total = scoredItems.reduce((a, i) => a + i.scored, 0);
    const mean = total / 9;

    const totalBand =
      total >= 29
        ? { label: "Autoeficacia académica alta (29–36)", tone: "is-ok", text: "Alta confianza en la capacidad personal para comprender materias y rendir bajo exigencia." }
        : total >= 21
          ? { label: "Autoeficacia académica moderada (21–28)", tone: "is-ok", text: "Creencia adecuada de competencia académica con oportunidades de fortalecimiento en áreas retadoras." }
          : { label: "Autoeficacia académica baja (9–20)", tone: "is-warn", text: "Menor confianza percibida ante evaluaciones y tareas exigentes; útil acompañar con estrategias de estudio." };

    const subscales = [
      {
        key: "academica",
        label: "Autoeficacia Percibida Académica (9 ítems)",
        score: total,
        min: 9,
        max: 36,
        scoreText: `${total} / 36`,
        pct: clampPct(Math.round(((total - 9) / 27) * 100)),
        refPct: clampPct(Math.round(((25 - 9) / 27) * 100)),
        refTitle: "Referencia intermedia (~25)",
        metaText: `Media ${mean.toFixed(2)} / 4.00 · Versión peruana de 9 ítems`
      }
    ];

    return {
      total,
      mean,
      heroValue: `${total}`,
      heroSub: "Total EAPESA (9–36)",
      totalBand,
      normTrack: {
        minLabel: "9 · Baja",
        midLabel: "22.5 · Media",
        maxLabel: "36 · Alta",
        markerPct: clampPct(Math.round(((total - 9) / 27) * 100)),
        zoneLeftPct: 44,
        zoneWidthPct: 56,
        tone: totalBand.tone
      },
      subscaleHeading: "Resultado global EAPESA (9 ítems)",
      subscales,
      secondaryHeading: "Resumen numérico",
      secondaryCards: [
        { title: "Puntaje total", value: `${total} / 36`, meta: "Suma directa de 9 ítems" },
        { title: "Media por ítem", value: `${mean.toFixed(2)} / 4.00`, meta: "Escala de frecuencia 1–4" }
      ],
      auditSummary: `${scoredItems.length} ítems · Sin ítems invertidos`,
      auditColumns: ["Ítem", "Afirmación", "Respuesta", "Puntaje"],
      auditRows: scoredItems.map((it) => [it.num, it.text, it.rawLabel, String(it.scored)]),
      scoredItems,
      buildReportText: (inst) => buildStandardReport(spec, inst, `${total} / 36 (media ${mean.toFixed(2)})`, totalBand, subscales, scoredItems),
      buildCsv: () => buildStandardCsv(scoredItems),
      csvFilename: "khipupsi_eapesa_p107.csv",
      pdfFilename: "KhipuPsi_EAPESA_P107"
    };
  }

  // -------------------------------------------------------------------------
  // 26. P194 · RAS (Relationship Assessment Scale, Hendrick, 1988)
  // -------------------------------------------------------------------------
  const RAS_OPTIONS = [
    { label: "Muy bajo / Nada", short: "1 · Muy bajo", value: 1 },
    { label: "Bajo / Poco", short: "2 · Bajo", value: 2 },
    { label: "Moderado / Regular", short: "3 · Medio", value: 3 },
    { label: "Alto / Bastante", short: "4 · Alto", value: 4 },
    { label: "Muy alto / Totalmente", short: "5 · Muy alto", value: 5 }
  ];

  const RAS_ITEMS = [
    { num: 1, text: "¿En qué medida tu pareja satisface tus necesidades?", subscale: "satisfaccion", reverse: false },
    { num: 2, text: "En general, ¿qué tan satisfecho(a) estás con tu relación?", subscale: "satisfaccion", reverse: false },
    { num: 3, text: "¿Qué tan buena es tu relación en comparación con la mayoría?", subscale: "satisfaccion", reverse: false },
    { num: 4, text: "¿Con qué frecuencia desearías no haber iniciado esta relación?", subscale: "satisfaccion", reverse: true },
    { num: 5, text: "¿En qué medida tu relación ha cumplido tus expectativas originales?", subscale: "satisfaccion", reverse: false },
    { num: 6, text: "¿Cuánto quieres o amas a tu pareja?", subscale: "satisfaccion", reverse: false },
    { num: 7, text: "¿Cuántos problemas hay en tu relación?", subscale: "satisfaccion", reverse: true }
  ];

  function computeRas(spec, rawAnswers) {
    const scoredItems = spec.items.map((item, idx) => {
      const raw = Number(rawAnswers[idx]) || 1;
      const scored = item.reverse ? 6 - raw : raw;
      const opt = spec.options.find((o) => o.value === raw);
      return { ...item, subLabel: "Satisfacción relacional", raw, scored, rawLabel: opt ? opt.label : String(raw) };
    });
    const total = scoredItems.reduce((a, i) => a + i.scored, 0);
    const mean = total / 7;

    const totalBand =
      mean >= 4.0
        ? { label: "Satisfacción de pareja alta (media ≥4.0)", tone: "is-ok", text: "Valoración muy favorable de la relación, el afecto y el cumplimiento de expectativas." }
        : mean >= 3.0
          ? { label: "Satisfacción de pareja moderada (3.0–3.99)", tone: "is-ok", text: "Percepción aceptable de la relación con aspectos susceptibles de diálogo o mejora." }
          : { label: "Satisfacción de pareja baja (<3.0)", tone: "is-warn", text: "Insatisfacción o percepción de fricción relevante; útil explorar comunicación y acuerdos." };

    const subscales = [
      {
        key: "satisfaccion",
        label: "Satisfacción Global con la Relación (7 ítems)",
        score: total,
        min: 7,
        max: 35,
        scoreText: `${total} / 35`,
        pct: clampPct(Math.round(((total - 7) / 28) * 100)),
        refPct: clampPct(Math.round(((28 - 7) / 28) * 100)),
        refTitle: "Media alta referencial (≥4.0 · 28 pts)",
        metaText: `Media ${mean.toFixed(2)} / 5.00 · Ítems 4 y 7 invertidos (6−r)`
      }
    ];

    return {
      total,
      mean,
      heroValue: mean.toFixed(2),
      heroSub: "Media RAS (1–5)",
      totalBand,
      normTrack: {
        minLabel: "1.0 · Baja",
        midLabel: "3.0 · Media",
        maxLabel: "5.0 · Muy alta",
        markerPct: clampPct(Math.round(((mean - 1) / 4) * 100)),
        zoneLeftPct: 50,
        zoneWidthPct: 50,
        tone: totalBand.tone
      },
      subscaleHeading: "Índice unidimensional de satisfacción de pareja",
      subscales,
      secondaryHeading: "Control de clave inversa",
      secondaryCards: [
        { title: "Puntaje total", value: `${total} / 35`, meta: "Suma tras inversión" },
        { title: "Ítems invertidos", value: "2 ítems", meta: "Ítems 4 y 7 (6 − respuesta)" }
      ],
      auditSummary: `${scoredItems.length} ítems · 2 invertidos (4 y 7)`,
      auditColumns: ["Ítem", "Pregunta", "Clave", "Puntaje"],
      auditRows: scoredItems.map((it) => [it.num, it.text, it.reverse ? "Inverso (6−r)" : "Directo", `${it.scored} (resp. ${it.raw})`]),
      scoredItems,
      buildReportText: (inst) => buildStandardReport(spec, inst, `Media ${mean.toFixed(2)} / 5.00 (total ${total}/35)`, totalBand, subscales, scoredItems),
      buildCsv: () => buildStandardCsv(scoredItems, ["Invertido"], (it) => [it.reverse ? "Sí" : "No"]),
      csvFilename: "khipupsi_ras_p194.csv",
      pdfFilename: "KhipuPsi_RAS_P194"
    };
  }

  // =========================================================================
  // REGISTRO DE LAS 10 ESPECIFICACIONES (PACK 3)
  // =========================================================================
  const PACK3_TESTS = {
    P072: {
      id: "P072",
      sigla: "SWLS",
      shortTitle: "Escala de Satisfacción con la Vida",
      subtitle: "Bienestar psicológico · 5 ítems · Escala 1–7 · Total 5–35",
      kind: "likert",
      blockSize: 5,
      kpis: [
        ["Extensión", "5 ítems"],
        ["Rango", "5–35 pts"],
        ["Clave inversa", "Ninguno"],
        ["Duración aprox.", "1–2 min"]
      ],
      singlePrompt: "Indica tu grado de acuerdo con esta afirmación sobre tu vida en general (1 a 7):",
      consigna: "A continuación verás 5 afirmaciones sobre la vida en general. Selecciona el grado de acuerdo con cada una desde 1 (Totalmente en desacuerdo) hasta 7 (Totalmente de acuerdo).",
      sourceNote: "Diener, Emmons, Larsen & Griffin (1985), dominio público para uso en investigación y educación.",
      options: LIKERT_1_7_AGREE,
      items: SWLS_ITEMS,
      compute: computeSwls
    },

    P159: {
      id: "P159",
      sigla: "EAG / GSE",
      shortTitle: "Escala de Autoeficacia General",
      subtitle: "Bienestar psicológico · 10 ítems · Escala 1–4 · Total 10–40",
      kind: "likert",
      blockSize: 5,
      kpis: [
        ["Extensión", "10 ítems"],
        ["Rango", "10–40 pts"],
        ["Clave inversa", "Ninguno"],
        ["Duración aprox.", "3–4 min"]
      ],
      singlePrompt: "¿Qué tan cierta es esta afirmación sobre tu capacidad para afrontar problemas?",
      consigna: "Lee cada frase y selecciona qué tan cierta es en tu caso habitual, desde 1 (Incorrecto) hasta 4 (Cierto).",
      sourceNote: "Schwarzer & Jerusalem (1995; adaptación española Baessler & Schwarzer, 1996), acceso libre para investigación.",
      options: GSE_OPTIONS,
      items: GSE_ITEMS,
      compute: computeGse
    },

    P140: {
      id: "P140",
      sigla: "WLEIS",
      shortTitle: "Inteligencia Emocional de Wong y Law",
      subtitle: "Emocional / Organizacional · 16 ítems · 4 dimensiones · Escala 1–7",
      kind: "likert",
      blockSize: 4,
      kpis: [
        ["Extensión", "16 ítems"],
        ["Dimensiones", "SEA · OEA · UOE · ROE"],
        ["Clave inversa", "Ninguno"],
        ["Duración aprox.", "4–6 min"]
      ],
      singlePrompt: "Indica tu grado de acuerdo con esta afirmación sobre tu manejo emocional (1 a 7):",
      consigna: "Evalúa en qué medida estás de acuerdo con cada una de las 16 afirmaciones sobre tu comprensión, uso y regulación de las emociones.",
      sourceNote: "Wong & Law (2002), escala pública ampliamente utilizada en estudios psicométricos en Perú (Merino-Soto et al.).",
      options: LIKERT_1_7_AGREE,
      items: WLEIS_ITEMS,
      compute: computeWleis
    },

    P077: {
      id: "P077",
      sigla: "UWES-9",
      shortTitle: "Engagement en el Trabajo (Utrecht)",
      subtitle: "Organizacional · 9 ítems · Vigor, Dedicación y Absorción · Escala 0–6",
      kind: "likert",
      blockSize: 5,
      kpis: [
        ["Extensión", "9 ítems"],
        ["Dimensiones", "Vigor · Dedic. · Absor."],
        ["Rango media", "0.00–6.00"],
        ["Duración aprox.", "2–4 min"]
      ],
      singlePrompt: "¿Con qué frecuencia experimentas esta sensación en tu trabajo (0 a 6)?",
      consigna: "Las siguientes afirmaciones describen sentimientos relacionados con tu trabajo. Indica con qué frecuencia te sientes así desde 0 (Nunca) hasta 6 (Siempre).",
      sourceNote: "Schaufeli, Bakker & Salanova (2006), uso libre para investigación no comercial.",
      options: LIKERT_0_6_FREQ,
      items: UWES_WORK_ITEMS,
      compute: makeUwesCompute("laboral", "khipupsi_uwes9_p077.csv", "KhipuPsi_UWES9_P077")
    },

    P106: {
      id: "P106",
      sigla: "UWES-9S",
      shortTitle: "Engagement Académico (Estudiantes)",
      subtitle: "Académico · 9 ítems · Vigor, Dedicación y Absorción · Escala 0–6",
      kind: "likert",
      blockSize: 5,
      kpis: [
        ["Extensión", "9 ítems"],
        ["Dimensiones", "Vigor · Dedic. · Absor."],
        ["Rango media", "0.00–6.00"],
        ["Duración aprox.", "2–4 min"]
      ],
      singlePrompt: "¿Con qué frecuencia experimentas esta sensación respecto a tus estudios (0 a 6)?",
      consigna: "Indica con qué frecuencia te sientes de esta manera al estudiar o asistir a clases, desde 0 (Nunca) hasta 6 (Siempre).",
      sourceNote: "Schaufeli et al. (2006), versión estudiante de uso libre en investigación académica.",
      options: LIKERT_0_6_FREQ,
      items: UWES_STUDENT_ITEMS,
      compute: makeUwesCompute("académico", "khipupsi_uwes9s_p106.csv", "KhipuPsi_UWES9S_P106")
    },

    P211: {
      id: "P211",
      sigla: "MAAS",
      shortTitle: "Escala de Atención y Conciencia Plena",
      subtitle: "Bienestar psicológico · 15 ítems · Escala 1–6 · Media 1–6",
      kind: "likert",
      blockSize: 5,
      kpis: [
        ["Extensión", "15 ítems"],
        ["Rango media", "1.00–6.00"],
        ["Clave inversa", "Ninguno"],
        ["Duración aprox.", "4–5 min"]
      ],
      singlePrompt: "¿Con qué frecuencia tienes actualmente esta experiencia en tu día a día?",
      consigna: "Usa la escala de 1 (Casi siempre) a 6 (Casi nunca) para indicar con qué frecuencia te ocurre cada experiencia. Mayor puntaje refleja mayor atención plena.",
      sourceNote: "Brown & Ryan (2003), instrumento de acceso libre para investigación.",
      options: MAAS_OPTIONS,
      items: MAAS_ITEMS,
      compute: computeMaas
    },

    P291: {
      id: "P291",
      sigla: "BSCS",
      shortTitle: "Escala Breve de Autocontrol",
      subtitle: "Personalidad · 13 ítems · Escala 1–5 · 9 ítems inversos",
      kind: "likert",
      blockSize: 5,
      kpis: [
        ["Extensión", "13 ítems"],
        ["Rango", "13–65 pts"],
        ["Clave inversa", "9 ítems (6−r)"],
        ["Duración aprox.", "3–4 min"]
      ],
      singlePrompt: "¿Qué tanto se parece esta afirmación a tu forma habitual de ser?",
      consigna: "Indica en qué medida cada afirmación refleja cómo eres normalmente, desde 1 (Nada parecido a mí) hasta 5 (Muy parecido a mí).",
      sourceNote: "Tangney, Baumeister & Boone (2004). Los ítems 2, 3, 4, 5, 7, 9, 10, 12 y 13 se recodifican automáticamente (6 − respuesta).",
      options: BSCS_OPTIONS,
      items: BSCS_ITEMS,
      compute: computeBscs
    },

    P160: {
      id: "P160",
      sigla: "DJGLS",
      shortTitle: "Escala de Soledad de De Jong Gierveld",
      subtitle: "Bienestar psicológico · 11 ítems · Soledad Emocional y Social",
      kind: "likert",
      blockSize: 6,
      kpis: [
        ["Extensión", "11 ítems"],
        ["Subescalas", "Emocional · Social"],
        ["Rango", "0–11 pts"],
        ["Duración aprox.", "3–4 min"]
      ],
      singlePrompt: "Indica si esta afirmación describe cómo te sientes actualmente:",
      consigna: "Responde cada afirmación con «Sí», «Más o menos» o «No» según tu experiencia actual en tus relaciones cotidianas.",
      sourceNote: "De Jong Gierveld & Kamphuis (1985; validación Perú: Ventura-León & Caycho-Rodríguez, 2017). Puntuación dicotómica 0/1 oficial.",
      options: DJGLS_OPTIONS,
      items: DJGLS_ITEMS,
      compute: computeDjgls
    },

    P107: {
      id: "P107",
      sigla: "EAPESA",
      shortTitle: "Autoeficacia Percibida Académica",
      subtitle: "Académico · 9 ítems · Escala 1–4 · Total 9–36",
      kind: "likert",
      blockSize: 5,
      kpis: [
        ["Extensión", "9 ítems"],
        ["Rango", "9–36 pts"],
        ["Clave inversa", "Ninguno"],
        ["Duración aprox.", "2–3 min"]
      ],
      singlePrompt: "¿Con qué frecuencia piensas o sientes esto sobre tu desempeño académico?",
      consigna: "Selecciona con qué frecuencia ocurre cada afirmación en tu vida de estudiante, desde 1 (Nunca) hasta 4 (Siempre).",
      sourceNote: "Palenzuela (1983); versión peruana breve de 9 ítems estudiada por Domínguez-Lara (2014).",
      options: EAPESA_OPTIONS,
      items: EAPESA_ITEMS,
      compute: computeEapesa
    },

    P194: {
      id: "P194",
      sigla: "RAS",
      shortTitle: "Escala de Evaluación de la Relación",
      subtitle: "Pareja · 7 ítems · Escala 1–5 · 2 ítems inversos",
      kind: "likert",
      blockSize: 7,
      kpis: [
        ["Extensión", "7 ítems"],
        ["Rango media", "1.00–5.00"],
        ["Clave inversa", "2 ítems (4 y 7)"],
        ["Duración aprox.", "2 min"]
      ],
      singlePrompt: "Responde pensando en tu relación de pareja actual (1 a 5):",
      consigna: "Selecciona la opción que mejor describa tu relación de pareja actual en cada una de las 7 preguntas.",
      sourceNote: "Hendrick (1988), escala de acceso libre para investigación. Los ítems 4 y 7 se invierten automáticamente (6 − respuesta).",
      options: RAS_OPTIONS,
      items: RAS_ITEMS,
      compute: computeRas
    }
  };

  // Adaptar salida de Pack 3 al contrato exacto de renderTestRunner en app.js
  function inferTone(pct, invert) {
    if (invert) {
      if (pct >= 65) return { level: "Alta", tone: "is-danger" };
      if (pct >= 35) return { level: "Moderada", tone: "is-warn" };
      return { level: "Baja", tone: "is-ok" };
    }
    if (pct >= 60) return { level: "Alto", tone: "is-ok" };
    if (pct >= 35) return { level: "Moderado", tone: "is-warn" };
    return { level: "Bajo", tone: "is-danger" };
  }

  function normalizePack3Profile(spec, profile) {
    const nt = profile.normTrack;
    const isDangerLow = spec.id === "P160";
    const gradient = isDangerLow
      ? "linear-gradient(90deg, #a7f3d0 0%, #d1fae5 27%, #fde68a 27%, #fef3c7 75%, #fecaca 75%, #fca5a5 100%)"
      : "linear-gradient(90deg, #fecaca 0%, #fee2e2 33%, #fef3c7 33%, #fde68a 66%, #d1fae5 66%, #a7f3d0 100%)";

    const normTrack = nt
      ? {
          title: nt.title || `${spec.sigla} · Posición en la escala`,
          valueText: nt.valueText || `${profile.heroValue} · ${profile.heroSub || ""}`.trim(),
          posPct: typeof nt.posPct === "number" ? nt.posPct : (typeof nt.markerPct === "number" ? nt.markerPct : 50),
          gradient: nt.gradient || gradient,
          ticks: Array.isArray(nt.ticks)
            ? nt.ticks
            : [nt.minLabel || "Mín.", nt.midLabel || "Medio", nt.maxLabel || "Máx."]
        }
      : null;

    const secondaryCards = Array.isArray(profile.secondaryCards)
      ? profile.secondaryCards.map((c) => ({
          title: c.title || "",
          valueText: c.valueText !== undefined ? String(c.valueText) : String(c.value !== undefined ? c.value : "")
        }))
      : [];

    const subscales = Array.isArray(profile.subscales)
      ? profile.subscales.map((s) => {
          const inferred = inferTone(Number(s.pct) || 0, isDangerLow);
          return {
            ...s,
            level: s.level || inferred.level,
            tone: s.tone || inferred.tone
          };
        })
      : [];

    const auditColumns = ["#", "Ítem", "Dimensión", "Resp.", "Clave", "Pto."];
    const auditRows = (profile.scoredItems || []).map((it) => {
      const isRev = Boolean(it.reverse);
      const maxVal = spec.options ? Math.max(...spec.options.map((o) => o.value)) + 1 : 6;
      return {
        num: it.num,
        text: it.text,
        group: it.subLabel || it.subscale || "General",
        raw: String(it.raw),
        keyTag: isRev ? `Inverso (${maxVal}−r)` : spec.id === "P160" ? (it.positive ? "Positivo" : "Negativo") : "Directo",
        isReverse: isRev,
        scored: String(it.scored)
      };
    });

    return {
      ...profile,
      normTrack,
      secondaryCards,
      subscales,
      auditColumns,
      auditRows
    };
  }

  Object.keys(PACK3_TESTS).forEach((id) => {
    const spec = PACK3_TESTS[id];
    const rawCompute = spec.compute;
    spec.compute = function (s, ans) {
      return normalizePack3Profile(s, rawCompute(s, ans));
    };
  });

  if (typeof window !== "undefined" && window.KHIPUPSI_PILOT_ENGINE) {
    window.KHIPUPSI_PILOT_ENGINE.registerTests(PACK3_TESTS);
  }
  if (typeof module !== "undefined" && module.exports) {
    module.exports = PACK3_TESTS;
  }
})();
