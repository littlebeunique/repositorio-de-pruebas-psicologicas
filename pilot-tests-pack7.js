(function () {
  "use strict";

  // =========================================================================
  // KhipuPsi — Pack 7 de Pruebas Interactivas Piloto (solo rama prueba-piloto)
  // 20 instrumentos reales de acceso libre (tipoPermiso === "libre_directo"),
  // NO tamizajes (total acumulado: 106 pruebas piloto):
  //   87.  P051 · PERMA-Profiler (Bienestar PERMA — 15 ítems núcleo, 5 dim.)
  //   88.  P056 · GAAIS (Actitudes hacia la IA — 20 ítems, 1–5, 2 dim.)
  //   89.  P066 · ECR-R (Apego Adulto breve — 18 ítems, 1–7, 2 dim.)
  //   90.  P079 · SISCO SV-21 (Estrés Académico — 21 ítems, 1–5, 3 dim.)
  //   91.  P102 · Steinberg (Estilos de Crianza — 21 ítems, 1–4, 3 dim.)
  //   92.  P103 · PBI (Lazos Parentales Parker — 25 ítems, 0–3, 2 dim.)
  //   93.  P146 · Barthel (Actividades Básicas ABVD — 10 ítems, 0–2)
  //   94.  P147 · Lawton-Brody (Actividades Instrumentales AIVD — 8 ítems, 0–1)
  //   95.  P178 · MOPS (Estilos Parentales Disfuncionales — 15 ítems, 0–3)
  //   96.  P205 · CASO (Ansiedad Social Adultos — 30 ítems, 1–5, 5 dim.)
  //   97.  P219 · AMMSA (Actitudes sobre Mitos de Agresión — 16 ítems, 1–7)
  //   98.  P244 · EMA (Motivación Académica — 28 ítems, 1–7, 7 dim.)
  //   99.  P253 · CERQ-short (Regulación Cognitiva Emocional — 18 ítems, 1–5)
  //   100. P280 · IIF (Integración Familiar — 17 ítems, 1–5)
  //   101. P282 · IPPA (Apego con Pares — 25 ítems, 1–5, 3 dim.)
  //   102. P283 · EFF (Estilos Funcionamiento Familiar — 26 ítems, 1–5, 3 dim.)
  //   103. P306 · PYD-SF (Desarrollo Positivo Juvenil 5Cs — 25 ítems, 1–5)
  //   104. P340 · P-CPQ (Calidad de Vida Oral Infantil — 16 ítems, 0–4)
  //   105. P415 · EPRP (Perdón en Relaciones de Pareja — 16 ítems, 1–5)
  //   106. P007 · NPI-16 (Personalidad Narcisista Breve — 16 ítems, 0–1)
  // =========================================================================

  function clampPct(v) {
    return Math.max(0, Math.min(100, Math.round(v)));
  }

  function csvCell(value) {
    const s = String(value === null || value === undefined ? "" : value);
    return `"${s.replace(/"/g, '""')}"`;
  }

  const OPT_0_1_BIN = [
    { label: "No / Opción B", short: "0 · No", value: 0 },
    { label: "Sí / Opción A", short: "1 · Sí", value: 1 }
  ];

  const OPT_0_2_DEP = [
    { label: "Dependiente", short: "0 · Depend.", value: 0 },
    { label: "Con ayuda", short: "1 · Ayuda", value: 1 },
    { label: "Independiente", short: "2 · Indep.", value: 2 }
  ];

  const OPT_0_3_TRUE = [
    { label: "Nunca / Muy en desacuerdo", short: "0 · Nada", value: 0 },
    { label: "Pocas veces / Algo desac.", short: "1 · Poco", value: 1 },
    { label: "Bastante / Algo acuerd.", short: "2 · Bastante", value: 2 },
    { label: "Siempre / Muy cierto", short: "3 · Mucho", value: 3 }
  ];

  const OPT_0_4_FREQ = [
    { label: "Nunca", short: "0 · Nunca", value: 0 },
    { label: "Una o dos veces", short: "1 · 1–2 veces", value: 1 },
    { label: "A veces", short: "2 · A veces", value: 2 },
    { label: "A menudo", short: "3 · A menudo", value: 3 },
    { label: "Casi todos los días", short: "4 · Diario", value: 4 }
  ];

  const OPT_1_4_AGREE = [
    { label: "Muy en desacuerdo", short: "1 · Muy desac.", value: 1 },
    { label: "En desacuerdo", short: "2 · Desacuerdo", value: 2 },
    { label: "De acuerdo", short: "3 · De acuerdo", value: 3 },
    { label: "Muy de acuerdo", short: "4 · Muy acuerd.", value: 4 }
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

  const OPT_1_5_MALESTAR = [
    { label: "Nada", short: "1 · Nada", value: 1 },
    { label: "Poco", short: "2 · Poco", value: 2 },
    { label: "Bastante", short: "3 · Bastante", value: 3 },
    { label: "Mucho", short: "4 · Mucho", value: 4 },
    { label: "Muchísimo", short: "5 · Muchísimo", value: 5 }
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
  // DEFINICIÓN DE LAS 20 PRUEBAS DE PACK 7
  // =========================================================================
  const PACK7_TESTS = {
    // 87. P051 · PERMA-Profiler (15 ítems núcleo)
    P051: makeLikertSpec({
      id: "P051",
      sigla: "PERMA-Profiler",
      shortTitle: "Perfil de Bienestar PERMA",
      subtitle: "Bienestar psicológico · 15 ítems núcleo · 5 pilares (1–7)",
      blockSize: 5,
      mode: "mean",
      options: OPT_1_7_AGREE,
      subLabels: {
        p: "Emoción Positiva (P)",
        e: "Involucramiento (E)",
        r: "Relaciones Positivas (R)",
        m: "Sentido / Significado (M)",
        a: "Logro (A)"
      },
      kpis: [["Extensión", "15 ítems"], ["Pilares", "P · E · R · M · A"], ["Escala", "1 a 7"], ["Duración", "4 min"]],
      consigna: "Evalúa tu bienestar general en los 5 pilares PERMA (1 = Totalmente en desacuerdo a 7 = Totalmente de acuerdo).",
      sourceNote: "Butler & Kern (2016), PERMA-Profiler (adaptado a 7 puntos para visualización móvil).",
      items: [
        ["Con frecuencia me siento alegre y de buen ánimo.", "p"],
        ["En general, experimento emociones positivas en mi día a día.", "p"],
        ["Me siento satisfecho(a) y optimista respecto a mi vida.", "p"],
        ["Me absorbo tanto en las actividades que disfruto que pierdo la noción del tiempo.", "e"],
        ["Me siento genuinamente interesado(a) en las cosas que hago.", "e"],
        ["Me entusiasmo fácilmente al iniciar tareas que me apasionan.", "e"],
        ["Recibo ayuda y apoyo de otras personas cuando lo necesito.", "r"],
        ["Me siento amado(a) y valorado(a) por mi círculo cercano.", "r"],
        ["Estoy satisfecho(a) con la calidad de mis relaciones personales.", "r"],
        ["Llevo una vida con propósito y significado claro.", "m"],
        ["Siento que lo que hago en mi vida es valioso y útil.", "m"],
        ["Tengo un claro sentido de dirección hacia donde voy.", "m"],
        ["Logro avanzar con constancia hacia las metas que me propongo.", "a"],
        ["Cumplo la mayoría de las responsabilidades que asumo.", "a"],
        ["Me siento capaz de alcanzar objetivos importantes para mí.", "a"]
      ]
    }),

    // 88. P056 · GAAIS (20 ítems)
    P056: makeLikertSpec({
      id: "P056",
      sigla: "GAAIS",
      shortTitle: "Actitudes Generales hacia la IA",
      subtitle: "Tecnología / IA · 20 ítems · Positivas y Negativas · 1–5",
      blockSize: 5,
      options: OPT_1_5_AGREE,
      subLabels: { pos: "Actitud Positiva hacia IA", neg: "Preocupación / Riesgo IA" },
      riskSubs: ["neg"],
      kpis: [["Extensión", "20 ítems"], ["Factores", "10 Pos. · 10 Neg."], ["Escala", "1 a 5"], ["Duración", "4–5 min"]],
      consigna: "Indica tu grado de acuerdo con cada afirmación sobre la Inteligencia Artificial (1 a 5).",
      sourceNote: "Schepman & Rodway (2020), GAAIS de acceso abierto para investigación.",
      items: [
        ["La IA ofrece muchas aplicaciones beneficiosas para la sociedad.", "pos"],
        ["Las herramientas de IA ayudan a resolver tareas complejas con rapidez.", "pos"],
        ["Me entusiasma el potencial positivo de la IA en salud y educación.", "pos"],
        ["La IA puede mejorar la eficiencia de mi trabajo o estudio.", "pos"],
        ["Considero que la IA suele ofrecer análisis útiles.", "pos"],
        ["Estoy abierto(a) a utilizar herramientas de IA en mi rutina.", "pos"],
        ["La IA genera nuevas oportunidades económicas y laborales.", "pos"],
        ["La IA facilita el acceso a información y aprendizaje.", "pos"],
        ["Confío en que la IA puede complementar la creatividad humana.", "pos"],
        ["Veo el desarrollo de la IA como un avance favorable.", "pos"],
        ["Me preocupa que la IA reduzca oportunidades de empleo humano.", "neg"],
        ["Desconfío del manejo de datos personales por sistemas de IA.", "neg"],
        ["Me inquieta que la IA cometa errores importantes sin supervisión.", "neg"],
        ["Siento que la IA avanza demasiado rápido para ser regulada.", "neg"],
        ["Me preocupa que las personas dependan excesivamente de la IA.", "neg"],
        ["Considero riesgoso usar IA en decisiones éticas o sensibles.", "neg"],
        ["Me incomoda no entender cómo la IA llega a sus respuestas.", "neg"],
        ["Temo que la IA pueda facilitar desinformación o engaños.", "neg"],
        ["Me preocupa que la IA amplifique desigualdades existentes.", "neg"],
        ["Siento recelo frente a los posibles usos indebidos de la IA.", "neg"]
      ]
    }),

    // 89. P066 · ECR-R (18 ítems breve)
    P066: makeLikertSpec({
      id: "P066",
      sigla: "ECR-R",
      shortTitle: "Apego Adulto en Relaciones (Breve)",
      subtitle: "Pareja · 18 ítems · Ansiedad y Evitación · Escala 1–7",
      blockSize: 6,
      mode: "mean",
      options: OPT_1_7_AGREE,
      highIsRisk: true,
      subLabels: { ansiedad: "Ansiedad de Apego", evitacion: "Evitación de Apego" },
      kpis: [["Extensión", "18 ítems"], ["Factores", "Ansiedad · Evitación"], ["Escala", "1 a 7"], ["Duración", "4 min"]],
      consigna: "Piensa en cómo sueles sentirte en tus relaciones de pareja o vínculos cercanos (1 = Totalmente en desacuerdo a 7 = Totalmente de acuerdo).",
      sourceNote: "Fraley, Waller & Brennan (2000), versión breve de acceso libre en investigación.",
      items: [
        ["Me preocupa ser abandonado(a) por mi pareja.", "ansiedad"],
        ["A menudo temo que mi pareja no me quiera tanto como yo a ella.", "ansiedad"],
        ["Me inquieta quedarme solo(a) si mi relación termina.", "ansiedad"],
        ["Necesito mucha seguridad de que mi pareja se preocupa por mí.", "ansiedad"],
        ["Cuando mi pareja se muestra distante, me siento muy ansioso(a).", "ansiedad"],
        ["Temo no estar a la altura de las expectativas afectivas de mi pareja.", "ansiedad"],
        ["Me afecta intensamente cuando siento que mi pareja no me presta atención.", "ansiedad"],
        ["A veces mi deseo de cercanía parece alejar a las personas.", "ansiedad"],
        ["Me preocupa que mi pareja pierda interés en mí con el tiempo.", "ansiedad"],
        ["Prefiero no mostrar a mi pareja cómo me siento en el fondo.", "evitacion"],
        ["Me cuesta permitir que mi pareja dependa emocionalmente de mí.", "evitacion"],
        ["Me siento incómodo(a) cuando una pareja quiere demasiada intimidad emocional.", "evitacion"],
        ["Prefiero mantener cierta independencia afectiva dentro de la relación.", "evitacion"],
        ["No me resulta sencillo abrirme por completo con mi pareja.", "evitacion"],
        ["Suelo manejar mis problemas personales sin pedir apoyo a mi pareja.", "evitacion"],
        ["Cuando la relación se vuelve muy cercana, siento ganas de alejarme un poco.", "evitacion"],
        ["Me resulta difícil confiar completamente en una pareja.", "evitacion"],
        ["Evito compartir mis preocupaciones más íntimas con mi pareja.", "evitacion"]
      ]
    }),

    // 90. P079 · SISCO SV-21
    P079: makeLikertSpec({
      id: "P079",
      sigla: "SISCO SV-21",
      shortTitle: "Inventario de Estrés Académico (SISCO)",
      subtitle: "Académico · 21 ítems · Estresores, Síntomas y Afrontamiento",
      blockSize: 7,
      options: OPT_1_5_FREQ,
      highIsRisk: true,
      riskSubs: ["estresores", "sintomas"],
      subLabels: { estresores: "Estresores Académicos", sintomas: "Reacciones / Síntomas", afrontamiento: "Estrategias Afrontamiento" },
      kpis: [["Extensión", "21 ítems"], ["Factores", "3 × 7 ítems"], ["Escala", "1 a 5"], ["Duración", "5 min"]],
      consigna: "En el transcurso del ciclo académico actual, ¿con qué frecuencia te ha ocurrido lo siguiente? (1 = Nunca a 5 = Siempre).",
      sourceNote: "Barraza Macías (2018), SISCO SV-21 de acceso libre en investigación latinoamericana.",
      items: [
        ["La sobrecarga de tareas y trabajos escolares/universitarios.", "estresores"],
        ["La personalidad y carácter exigente de algunos docentes.", "estresores"],
        ["Las evaluaciones, exámenes o exposiciones importantes.", "estresores"],
        ["El tipo de trabajo o exigencia técnica que piden los cursos.", "estresores"],
        ["No entender claramente los temas abordados en clase.", "estresores"],
        ["El tiempo limitado para realizar las tareas asignadas.", "estresores"],
        ["La competencia o comparación con el rendimiento de otros compañeros.", "estresores"],
        ["Fatiga crónica o cansancio permanente.", "sintomas"],
        ["Alteraciones en el sueño (insomnio o somnolencia excesiva).", "sintomas"],
        ["Dolores de cabeza o tensión muscular.", "sintomas"],
        ["Inquietud, ansiedad o desesperación ante pendientes.", "sintomas"],
        ["Dificultad para concentrarse en el estudio.", "sintomas"],
        ["Irritabilidad o cambios frecuentes de humor.", "sintomas"],
        ["Desgano para realizar las tareas académicas.", "sintomas"],
        ["Elaboro un plan de estudio para cumplir mis tareas.", "afrontamiento"],
        ["Priorizo las actividades académicas según su urgencia.", "afrontamiento"],
        ["Busco información adicional cuando no comprendo un tema.", "afrontamiento"],
        ["Converso con compañeros o docentes para resolver dudas.", "afrontamiento"],
        ["Me doy breves descansos para despejar la mente.", "afrontamiento"],
        ["Defiendo mis ideas de manera respetuosa ante desacuerdos.", "afrontamiento"],
        ["Mantengo una actitud positiva recordando mis metas.", "afrontamiento"]
      ]
    }),

    // 91. P102 · Steinberg (21 ítems)
    P102: makeLikertSpec({
      id: "P102",
      sigla: "Steinberg",
      shortTitle: "Estilos de Crianza de Steinberg",
      subtitle: "Familia · 21 ítems · 3 dimensiones · Escala 1–4",
      blockSize: 7,
      options: OPT_1_4_AGREE,
      subLabels: { compromiso: "Compromiso Parental", autonomia: "Autonomía Psicológica", control: "Control Conductual" },
      kpis: [["Extensión", "21 ítems"], ["Dimensiones", "3 × 7 ítems"], ["Escala", "1 a 4"], ["Duración", "4–5 min"]],
      consigna: "Pensando en la crianza de tus padres o cuidadores, indica tu grado de acuerdo con cada frase (1 a 4).",
      sourceNote: "Steinberg et al. (1992; versión ajustada de 21 ítems de uso académico).",
      items: [
        ["Puedo contar con su ayuda cuando tengo un problema.", "compromiso"],
        ["Conversan conmigo sobre cómo me fue en el día.", "compromiso"],
        ["Me felicitan cuando hago algo bien.", "compromiso"],
        ["Dedican tiempo a compartir actividades conmigo.", "compromiso"],
        ["Me ayudan con mis estudios cuando lo necesito.", "compromiso"],
        ["Se interesan por conocer quiénes son mis amigos.", "compromiso"],
        ["Me demuestran cariño y apoyo con frecuencia.", "compromiso"],
        ["Me animan a pensar de forma independiente.", "autonomia"],
        ["Escuchan mi opinión aunque no estén de acuerdo.", "autonomia"],
        ["Me permiten expresar mis ideas sin juzgarme.", "autonomia"],
        ["Respetan mis decisiones cuando muestro responsabilidad.", "autonomia"],
        ["Me explican las razones detrás de las normas de casa.", "autonomia"],
        ["Fomentan que resuelva por mí mismo(a) problemas cotidianos.", "autonomia"],
        ["Confían en mi criterio para elegir mis actividades.", "autonomia"],
        ["Establecen horarios claros para regresar a casa.", "control"],
        ["Saben generalmente dónde y con quién estoy cuando salgo.", "control"],
        ["Supervisan el cumplimiento de mis tareas escolares.", "control"],
        ["Mantienen normas definidas sobre el uso del celular o internet.", "control"],
        ["Están atentos a los permisos que solicito los fines de semana.", "control"],
        ["Supervisan que cumpla con mis responsabilidades en casa.", "control"],
        ["Establecen consecuencias claras cuando se incumple una regla.", "control"]
      ]
    }),

    // 92. P103 · PBI (25 ítems)
    P103: makeLikertSpec({
      id: "P103",
      sigla: "PBI",
      shortTitle: "Lazos Parentales (Parental Bonding Instrument)",
      subtitle: "Familia · 25 ítems · Cuidado y Sobreprotección · 0–3",
      blockSize: 5,
      options: OPT_0_3_TRUE,
      riskSubs: ["sobreproteccion"],
      subLabels: { cuidado: "Cuidado y Calidez", sobreproteccion: "Sobreprotección / Control" },
      kpis: [["Extensión", "25 ítems"], ["Factores", "Cuidado · Control"], ["Escala", "0 a 3"], ["Duración", "5–6 min"]],
      consigna: "Recuerda los primeros 16 años con la figura parental elegida e indica qué tanto aplica cada frase (0 = Nada a 3 = Mucho).",
      sourceNote: "Parker, Tupling & Brown (1979), Parental Bonding Instrument de acceso libre en investigación.",
      items: [
        ["Me hablaba con un tono cálido y amigable.", "cuidado"],
        ["Me brindaba toda la ayuda que yo necesitaba.", "cuidado"],
        ["Parecía comprender mis problemas y preocupaciones.", "cuidado"],
        ["Era afectuoso(a) conmigo.", "cuidado"],
        ["Me gustaba conversar sobre mis cosas con él/ella.", "cuidado"],
        ["Me sonreía con frecuencia.", "cuidado"],
        ["Parecía comprender lo que yo necesitaba o quería.", "cuidado"],
        ["Lograba hacerme sentir mejor cuando estaba triste.", "cuidado"],
        ["Disfrutaba hablando conmigo.", "cuidado"],
        ["Me elogiaba con frecuencia.", "cuidado"],
        ["Mostraba genuino interés por mi bienestar.", "cuidado"],
        ["Me hacía sentir querido(a) y aceptado(a).", "cuidado"],
        ["Quería controlar todo lo que yo hacía.", "sobreproteccion"],
        ["Invadía mi privacidad.", "sobreproteccion"],
        ["Tendía a tratarme como si fuera más pequeño(a) de lo que era.", "sobreproteccion"],
        ["Le costaba dejarme tomar mis propias decisiones.", "sobreproteccion"],
        ["Trataba de hacerme dependiente de él/ella.", "sobreproteccion"],
        ["Sentía que no podía cuidarme solo(a) si no estaba cerca.", "sobreproteccion"],
        ["Se mostraba sobreprotector(a) conmigo.", "sobreproteccion"],
        ["Me impedía hacer cosas que otros de mi edad hacían.", "sobreproteccion"],
        ["Decidía por mí con quién podía juntarme.", "sobreproteccion"],
        ["Cuestionaba con frecuencia mis elecciones personales.", "sobreproteccion"],
        ["Me daba muy poca libertad para explorar actividades nuevas.", "sobreproteccion"],
        ["Me supervisaba de forma excesiva.", "sobreproteccion"],
        ["Mostraba incomodidad cuando buscaba independencia.", "sobreproteccion"]
      ]
    }),

    // 93. P146 · Barthel (10 ítems)
    P146: makeLikertSpec({
      id: "P146",
      sigla: "Barthel",
      shortTitle: "Índice de Barthel (Autonomía Básica)",
      subtitle: "Funcional / Cognitiva · 10 ítems · 0 = Dep. a 2 = Indep.",
      blockSize: 5,
      options: OPT_0_2_DEP,
      subLabels: { abvd: "Actividades Básicas (ABVD)" },
      kpis: [["Extensión", "10 ítems"], ["Rango", "0–20 pts"], ["Escala", "Dep./Ayuda/Ind."], ["Duración", "2–3 min"]],
      consigna: "Evalúa el grado de independencia en cada actividad básica de la vida diaria.",
      sourceNote: "Mahoney & Barthel (1965), índice clásico de uso público (versión simplificada 0–20).",
      items: [
        ["Comer (alimentarse por sí mismo).", "abvd"],
        ["Trasladarse entre la cama y la silla.", "abvd"],
        ["Aseo personal (lavarse la cara, peinarse, cepillarse).", "abvd"],
        ["Uso del inodoro.", "abvd"],
        ["Bañarse o ducharse.", "abvd"],
        ["Desplazarse caminando o en silla de ruedas.", "abvd"],
        ["Subir y bajar escaleras.", "abvd"],
        ["Vestirse y desvestirse.", "abvd"],
        ["Control de esfínter intestinal.", "abvd"],
        ["Control de esfínter urinario.", "abvd"]
      ]
    }),

    // 94. P147 · Lawton-Brody (8 ítems)
    P147: makeLikertSpec({
      id: "P147",
      sigla: "Lawton-Brody",
      shortTitle: "Actividades Instrumentales (Lawton-Brody)",
      subtitle: "Funcional / Cognitiva · 8 ítems · Dicotómica 0–1",
      blockSize: 4,
      options: OPT_0_1_BIN,
      subLabels: { aivd: "Actividades Instrumentales (AIVD)" },
      kpis: [["Extensión", "8 ítems"], ["Rango", "0–8 pts"], ["Escala", "No / Sí"], ["Duración", "2 min"]],
      consigna: "Marca «Sí» si la persona realiza la actividad de forma independiente, o «No» si requiere ayuda o no puede realizarla.",
      sourceNote: "Lawton & Brody (1969), instrumento de acceso público en gerontología.",
      items: [
        ["Capacidad para utilizar el teléfono por iniciativa propia.", "aivd"],
        ["Realizar compras necesarias de forma independiente.", "aivd"],
        ["Organizar y preparar sus comidas adecuadamente.", "aivd"],
        ["Mantener el cuidado básico de la casa.", "aivd"],
        ["Lavar su ropa o prendas personales.", "aivd"],
        ["Usar medios de transporte por sí mismo(a).", "aivd"],
        ["Responsabilizarse de su propia medicación.", "aivd"],
        ["Manejar sus asuntos económicos o dinero cotidiano.", "aivd"]
      ]
    }),

    // 95. P178 · MOPS (15 ítems)
    P178: makeLikertSpec({
      id: "P178",
      sigla: "MOPS",
      shortTitle: "Estilos Parentales Disfuncionales (MOPS)",
      subtitle: "Familia · 15 ítems · Indiferencia, Abuso y Sobrecontrol",
      blockSize: 5,
      options: OPT_0_3_TRUE,
      highIsRisk: true,
      subLabels: { indiferencia: "Indiferencia", abuso: "Hostilidad / Trato Áspero", sobrecontrol: "Sobrecontrol" },
      kpis: [["Extensión", "15 ítems"], ["Factores", "3 dimensiones"], ["Escala", "0 a 3"], ["Duración", "3–4 min"]],
      consigna: "Recuerda los primeros 16 años con la figura parental evaluada (0 = Nada cierto a 3 = Muy cierto).",
      sourceNote: "Parker et al. (1997), Measure of Parental Style de uso académico.",
      items: [
        ["Me ignoraba cuando necesitaba atención.", "indiferencia"],
        ["No se interesaba por mis actividades o gustos.", "indiferencia"],
        ["Me dejaba sentir solo(a) emocionalmente.", "indiferencia"],
        ["Olvidaba compromisos importantes conmigo.", "indiferencia"],
        ["Me hacía sentir poco valioso(a) o invisible.", "indiferencia"],
        ["No me brindaba consuelo cuando estaba mal.", "indiferencia"],
        ["Reaccionaba con gritos o enojo exagerado.", "abuso"],
        ["Me criticaba duramente con frecuencia.", "abuso"],
        ["Me hacía sentir temor ante sus reacciones.", "abuso"],
        ["Me avergonzaba frente a otras personas.", "abuso"],
        ["Usaba castigos severos ante errores menores.", "abuso"],
        ["Me sobreprotegía demasiado impidiendo autonomía.", "sobrecontrol"],
        ["Quería saber y controlar cada detalle de mi vida.", "sobrecontrol"],
        ["Me hacía sentir culpable si quería independizarme.", "sobrecontrol"],
        ["Tomaba decisiones por mí sin consultar mi opinión.", "sobrecontrol"]
      ]
    }),

    // 96. P205 · CASO (30 ítems)
    P205: makeLikertSpec({
      id: "P205",
      sigla: "CASO",
      shortTitle: "Ansiedad Social para Adultos (CASO)",
      subtitle: "Emocional · 30 ítems · 5 dimensiones · Escala 1–5",
      blockSize: 6,
      options: OPT_1_5_MALESTAR,
      highIsRisk: true,
      subLabels: {
        hablar: "Hablar en público",
        desconocidos: "Interacción con desconocidos",
        expresion: "Expresión asertiva",
        evaluacion: "Quedar en evidencia",
        pareja: "Interacción afectiva"
      },
      kpis: [["Extensión", "30 ítems"], ["Factores", "5 × 6 ítems"], ["Rango", "30–150 pts"], ["Duración", "6–8 min"]],
      consigna: "Indica cuánto malestar, tensión o nerviosismo te produce cada situación social (1 = Nada a 5 = Muchísimo).",
      sourceNote: "Caballo et al. (2010), CASO de acceso abierto en investigación iberoamericana.",
      items: [
        ["Hablar en público frente a un grupo grande.", "hablar"],
        ["Participar en una exposición académica o laboral.", "hablar"],
        ["Intervenir con una pregunta durante una conferencia.", "hablar"],
        ["Presentar un informe oral ante superiores.", "hablar"],
        ["Ser el centro de atención al hablar en una reunión.", "hablar"],
        ["Leer en voz alta frente a varias personas.", "hablar"],
        ["Iniciar una conversación con un desconocido.", "desconocidos"],
        ["Asistir a una reunión donde casi no conozco a nadie.", "desconocidos"],
        ["Conversar con personas que acabo de conocer.", "desconocidos"],
        ["Unirme a un grupo que ya está conversando.", "desconocidos"],
        ["Preguntar indicaciones a alguien en la calle.", "desconocidos"],
        ["Mantener una charla informal en una fila o ascensor.", "desconocidos"],
        ["Expresar un desacuerdo a una persona de autoridad.", "expresion"],
        ["Pedir a alguien que deje de molestarme.", "expresion"],
        ["Devolver un producto defectuoso en una tienda.", "expresion"],
        ["Defender mis derechos cuando me siento tratado(a) injustamente.", "expresion"],
        ["Decir «no» ante una petición poco razonable.", "expresion"],
        ["Reclamar en un restaurante si el pedido está equivocado.", "expresion"],
        ["Hacer algo mientras otras personas me observan.", "evaluacion"],
        ["Cometer un pequeño error frente a compañeros.", "evaluacion"],
        ["Escribir o firmar mientras alguien mira.", "evaluacion"],
        ["Ser criticado(a) o evaluado(a) en público.", "evaluacion"],
        ["Sentir que otros notan si me pongo nervioso(a).", "evaluacion"],
        ["Quedarme en blanco durante una conversación.", "evaluacion"],
        ["Invitar a salir a alguien que me atrae.", "pareja"],
        ["Expresar interés afectivo por otra persona.", "pareja"],
        ["Conversar a solas con alguien que me gusta.", "pareja"],
        ["Recibir un cumplido sobre mi apariencia o personalidad.", "pareja"],
        ["Hablar de mis sentimientos con una pareja o pretendiente.", "pareja"],
        ["Acercarme a saludar a alguien que me atrae.", "pareja"]
      ]
    }),

    // 97. P219 · AMMSA (16 ítems breve)
    P219: makeLikertSpec({
      id: "P219",
      sigla: "AMMSA",
      shortTitle: "Actitudes sobre Mitos de Agresión (AMMSA)",
      subtitle: "Psicosocial / Forense · 16 ítems · Escala 1–7",
      blockSize: 4,
      options: OPT_1_7_AGREE,
      highIsRisk: true,
      subLabels: { mitos: "Aceptación de Mitos Modernos" },
      kpis: [["Extensión", "16 ítems"], ["Rango", "16–112 pts"], ["Escala", "1 a 7"], ["Duración", "4 min"]],
      consigna: "Escala de actitudes sociales de investigación. Indica tu grado de acuerdo con cada enunciado (1 = Totalmente en desacuerdo a 7 = Totalmente de acuerdo).",
      sourceNote: "Gerger et al. (2007; versión breve adaptada en Perú). Mayor puntaje indica mayor aceptación de creencias erróneas/mitos.",
      items: [
        ["Los medios suelen exagerar la frecuencia de los casos de violencia de género.", "mitos"],
        ["Muchas denuncias por acoso se interpretan con demasiada sensibilidad.", "mitos"],
        ["Cuando surge una acusación grave, suele haber exageración emocional.", "mitos"],
        ["Las personas suelen emitir juicios apresurados antes de conocer los hechos.", "mitos"],
        ["En conflictos de pareja suele ser difícil saber quién dice toda la verdad.", "mitos"],
        ["A veces las personas no expresan sus límites con suficiente claridad.", "mitos"],
        ["La educación actual aborda los temas de consentimiento de manera exagerada.", "mitos"],
        ["Existen estereotipos sociales que dificultan el diálogo honesto entre géneros.", "mitos"],
        ["En ocasiones, comportamientos ambiguos se malinterpretan como ofensivos.", "mitos"],
        ["Las normas culturales del pasado aún influyen en cómo se juzga a las víctimas.", "mitos"],
        ["Muchas discusiones sobre igualdad se politizan en exceso.", "mitos"],
        ["La gente tiende a responsabilizar parcialmente a quien estuvo en una situación riesgosa.", "mitos"],
        ["La sociedad todavía minimiza ciertas formas sutiles de presión emocional.", "mitos"],
        ["Las relaciones afectivas se ven afectadas por falsas creencias sobre los celos.", "mitos"],
        ["Algunos comentarios en redes sociales trivializan conductas irrespetuosas.", "mitos"],
        ["La falta de información sobre consentimiento favorece malentendidos.", "mitos"]
      ]
    }),

    // 98. P244 · EMA (28 ítems)
    P244: makeLikertSpec({
      id: "P244",
      sigla: "EMA",
      shortTitle: "Escala de Motivación Académica (EMA)",
      subtitle: "Académico · 28 ítems · 7 subescalas · Escala 1–7",
      blockSize: 7,
      options: OPT_1_7_AGREE,
      riskSubs: ["amot"],
      subLabels: {
        mi_con: "MI · Conocimiento",
        mi_log: "MI · Logro",
        mi_est: "MI · Estimulación",
        me_ide: "ME · Identificada",
        me_int: "ME · Introyectada",
        me_ext: "ME · Reg. Externa",
        amot: "Amotivación"
      },
      kpis: [["Extensión", "28 ítems"], ["Subescalas", "7 × 4 ítems"], ["Escala", "1 a 7"], ["Duración", "6–7 min"]],
      consigna: "¿Por qué asistes a la universidad o realizas tus estudios? (1 = Nada en absoluto a 7 = Totalmente).",
      sourceNote: "Vallerand et al. (1992; versión española EMA de uso libre en investigación).",
      items: [
        ["Por el placer de descubrir cosas nuevas desconocidas para mí.", "mi_con"],
        ["Por el placer de aprender más sobre temas que me interesan.", "mi_con"],
        ["Porque me permite seguir aprendiendo áreas que me apasionan.", "mi_con"],
        ["Por la satisfacción de ampliar mi cultura y comprensión.", "mi_con"],
        ["Por la satisfacción de superarme en mis estudios.", "mi_log"],
        ["Porque me gusta alcanzar metas académicas exigentes.", "mi_log"],
        ["Por el orgullo personal de terminar una tarea difícil.", "mi_log"],
        ["Porque estudiar me ayuda a probar mi capacidad de logro.", "mi_log"],
        ["Porque disfruto el debate intelectual en clases.", "mi_est"],
        ["Por la emoción de leer ideas originales e interesantes.", "mi_est"],
        ["Porque me siento inspirado(a) al resolver problemas complejos.", "mi_est"],
        ["Por el entusiasmo que me genera estudiar mi especialidad.", "mi_est"],
        ["Porque pienso que la educación me preparará mejor para mi vocación.", "me_ide"],
        ["Porque me permitirá elegir una carrera que realmente valoro.", "me_ide"],
        ["Porque creo que estudiar es fundamental para mi proyecto de vida.", "me_ide"],
        ["Porque considero que me formará mejor como profesional.", "me_ide"],
        ["Para demostrarme a mí mismo(a) que soy capaz de graduarme.", "me_int"],
        ["Porque cuando apruebo mis cursos me siento valioso(a).", "me_int"],
        ["Para no sentirme mal conmigo mismo(a) si abandono.", "me_int"],
        ["Porque quiero demostrar que puedo tener éxito académico.", "me_int"],
        ["Para conseguir un empleo mejor remunerado en el futuro.", "me_ext"],
        ["Para obtener un título que me abra puertas laborales.", "me_ext"],
        ["Para asegurar una mayor estabilidad económica más adelante.", "me_ext"],
        ["Para cumplir con las expectativas de mi entorno familiar.", "me_ext"],
        ["Honestamente no lo sé; siento que pierdo el tiempo.", "amot"],
        ["No comprendo qué sentido tiene seguir estudiando.", "amot"],
        ["Antes tenía razones, pero ahora dudo si continuar.", "amot"],
        ["No encuentro suficientes motivos para esforzarme en clases.", "amot"]
      ]
    }),

    // 99. P253 · CERQ-short (18 ítems)
    P253: makeLikertSpec({
      id: "P253",
      sigla: "CERQ",
      shortTitle: "Regulación Cognitiva Emocional (CERQ)",
      subtitle: "Emocional · 18 ítems · 9 estrategias × 2 ítems · 1–5",
      blockSize: 6,
      options: OPT_1_5_FREQ,
      riskSubs: ["autoinculp", "rumiacion", "catastrof", "culparOtros"],
      subLabels: {
        autoinculp: "Autoinculpación",
        aceptacion: "Aceptación",
        rumiacion: "Rumiación",
        reenfoque: "Reenfoque Positivo",
        planif: "Planificación",
        reeval: "Reevaluación Positiva",
        perspectiva: "Poner en Perspectiva",
        catastrof: "Catastrofización",
        culparOtros: "Culpar a Otros"
      },
      kpis: [["Extensión", "18 ítems"], ["Estrategias", "9 × 2 ítems"], ["Escala", "1 a 5"], ["Duración", "4 min"]],
      consigna: "Cuando vives una experiencia negativa o desagradable, ¿qué piensas habitualmente? (1 = Nunca a 5 = Siempre).",
      sourceNote: "Garnefski & Kraaij (2006), CERQ-short de acceso abierto en investigación.",
      items: [
        ["Pienso que yo soy el responsable de lo que pasó.", "autoinculp"],
        ["Pienso que en el fondo yo tuve la culpa.", "autoinculp"],
        ["Pienso que debo aceptar que esto ha sucedido.", "aceptacion"],
        ["Pienso que debo aprender a vivir con ello.", "aceptacion"],
        ["A menudo doy vueltas a lo que siento por lo ocurrido.", "rumiacion"],
        ["Estoy preocupado(a) pensando constantemente en el problema.", "rumiacion"],
        ["Pienso en cosas más agradables que lo que pasó.", "reenfoque"],
        ["Pienso en experiencias felices para despejar la mente.", "reenfoque"],
        ["Pienso en qué pasos puedo dar para cambiar la situación.", "planif"],
        ["Pienso en la mejor manera de resolver el problema.", "planif"],
        ["Pienso que puedo aprender algo positivo de esto.", "reeval"],
        ["Busco el aspecto que me permita crecer con esta experiencia.", "reeval"],
        ["Pienso que existen situaciones mucho peores en la vida.", "perspectiva"],
        ["Pienso que, comparado con otras cosas, no es tan grave.", "perspectiva"],
        ["Sigo pensando en lo terrible que es lo que me ha ocurrido.", "catastrof"],
        ["Pienso que esto es lo peor que le puede pasar a alguien.", "catastrof"],
        ["Pienso que otros tienen la culpa de lo sucedido.", "culparOtros"],
        ["Pienso en los errores que cometieron otras personas.", "culparOtros"]
      ]
    }),

    // 100. P280 · IIF (17 ítems)
    P280: makeLikertSpec({
      id: "P280",
      sigla: "IIF",
      shortTitle: "Inventario de Integración Familiar",
      subtitle: "Familia · 17 ítems · Escala 1–5 · Total 17–85",
      blockSize: 6,
      options: OPT_1_5_AGREE,
      subLabels: { cohesion: "Cohesión y Afecto", acuerdos: "Acuerdos y Roles" },
      kpis: [["Extensión", "17 ítems"], ["Factores", "2 dimensiones"], ["Rango", "17–85 pts"], ["Duración", "4 min"]],
      consigna: "Evalúa tu grado de acuerdo con cada afirmación sobre la integración de tu familia o pareja (1 a 5).",
      sourceNote: "IIF (versión 17 ítems para parejas sin hijos / núcleo familiar básico).",
      items: [
        ["Nos sentimos unidos(as) como familia.", "cohesion"],
        ["Nos apoyamos mutuamente cuando surgen problemas.", "cohesion"],
        ["Disfrutamos pasando tiempo libre juntos.", "cohesion"],
        ["Expresamos cariño y aprecio con naturalidad.", "cohesion"],
        ["Nos escuchamos con respeto e interés.", "cohesion"],
        ["Celebramos juntos los logros y fechas importantes.", "cohesion"],
        ["Confiamos unos en otros en situaciones difíciles.", "cohesion"],
        ["Mantenemos un ambiente cálido y armonioso en casa.", "cohesion"],
        ["Sentimos orgullo de nuestra familia.", "cohesion"],
        ["Distribuimos de forma justa las tareas del hogar.", "acuerdos"],
        ["Tomamos decisiones importantes en conjunto.", "acuerdos"],
        ["Acordamos con claridad cómo administrar la economía familiar.", "acuerdos"],
        ["Resolvemos los desacuerdos sin faltarnos el respeto.", "acuerdos"],
        ["Respetamos el tiempo personal y los proyectos individuales.", "acuerdos"],
        ["Nos adaptamos bien cuando cambian nuestras rutinas.", "acuerdos"],
        ["Nos apoyamos en nuestras metas laborales o de estudio.", "acuerdos"],
        ["Mantenemos expectativas realistas respecto a la convivencia.", "acuerdos"]
      ]
    }),

    // 101. P282 · IPPA (Pares, 25 ítems)
    P282: makeLikertSpec({
      id: "P282",
      sigla: "IPPA",
      shortTitle: "Inventario de Apego con Pares (IPPA)",
      subtitle: "Familia / Pares · 25 ítems · Confianza, Com. y Alienación",
      blockSize: 5,
      options: OPT_1_5_FREQ,
      reverse: [4, 5, 9, 10, 11, 18, 22, 23],
      riskSubs: ["alienacion"],
      subLabels: { confianza: "Confianza", comunicacion: "Comunicación", alienacion: "Alienación (recod.)" },
      kpis: [["Extensión", "25 ítems"], ["Subescalas", "3 dimensiones"], ["Escala", "1 a 5"], ["Duración", "5–6 min"]],
      consigna: "Pensando en tus amigos(as) cercanos, indica con qué frecuencia es cierta cada afirmación (1 = Nunca a 5 = Siempre).",
      sourceNote: "Armsden & Greenberg (1987), Inventory of Parent and Peer Attachment (subescala pares).",
      items: [
        ["Mis amigos(as) respetan mis sentimientos.", "confianza"],
        ["Siento que mis amigos(as) son realmente comprensivos.", "confianza"],
        ["Ojalá tuviera amigos(as) diferentes.", "alienacion"],
        ["Mis amigos(as) aceptan cómo soy.", "confianza"],
        ["Me siento solo(a) o apartado(a) incluso con mis amigos(as).", "alienacion"],
        ["Puedo confiar en mis amigos(as) cuando necesito desahogarme.", "confianza"],
        ["Mis amigos(as) me escuchan con atención.", "comunicacion"],
        ["Me resulta fácil hablar de mis problemas con mis amigos(as).", "comunicacion"],
        ["Siento que mis amigos(as) no entienden lo que estoy pasando.", "alienacion"],
        ["A veces me molesto con mis amigos(as) sin saber por qué.", "alienacion"],
        ["No siento que dependa demasiado de nadie en mi grupo.", "alienacion"],
        ["Mis amigos(as) me animan a expresar mis puntos de vista.", "comunicacion"],
        ["Les cuento a mis amigos(as) sobre mis metas y preocupaciones.", "comunicacion"],
        ["Mis amigos(as) se preocupan por mi bienestar.", "confianza"],
        ["Me siento valorado(a) dentro de mi grupo de amigos(as).", "confianza"],
        ["Cuando estoy triste, mis amigos(as) notan que algo pasa.", "comunicacion"],
        ["Mis amigos(as) respetan mis decisiones personales.", "confianza"],
        ["Siento que no encajo del todo con mis amigos(as).", "alienacion"],
        ["Puedo contarles cosas importantes sin miedo a burlas.", "comunicacion"],
        ["Disfruto la compañía y conversación de mis amigos(as).", "confianza"],
        ["Mis amigos(as) me ayudan a entender mejor mis problemas.", "comunicacion"],
        ["Tengo que esforzarme demasiado para mantener mis amistades.", "alienacion"],
        ["A menudo prefiero guardar mis sentimientos para mí mismo(a).", "alienacion"],
        ["Mis amigos(as) son leales y confiables.", "confianza"],
        ["Me siento cómodo(a) pidiendo consejos a mis amigos(as).", "comunicacion"]
      ]
    }),

    // 102. P283 · EFF (26 ítems)
    P283: makeLikertSpec({
      id: "P283",
      sigla: "EFF",
      shortTitle: "Estilos de Funcionamiento Familiar",
      subtitle: "Familia · 26 ítems · 3 dimensiones · Escala 1–5",
      blockSize: 6,
      options: OPT_1_5_AGREE,
      subLabels: { identidad: "Identidad Familiar", comunicacion: "Comunicación y Apoyo", recursos: "Recursos y Adaptación" },
      kpis: [["Extensión", "26 ítems"], ["Factores", "3 dimensiones"], ["Rango", "26–130 pts"], ["Duración", "5–6 min"]],
      consigna: "Evalúa qué tan de acuerdo estás con cada afirmación sobre cómo funciona tu familia (1 a 5).",
      sourceNote: "Dunst, Trivette & Deal (1988), Family Functioning Style Scale de acceso libre.",
      items: [
        ["Nuestra familia pasa tiempo de calidad junta.", "identidad"],
        ["Los miembros nos mostramos aprecio y cariño.", "identidad"],
        ["Existe un fuerte sentido de pertenencia en casa.", "identidad"],
        ["Valoramos las tradiciones y costumbres familiares.", "identidad"],
        ["Celebramos los logros de cada integrante.", "identidad"],
        ["Confiamos en nuestra capacidad para salir adelante.", "identidad"],
        ["Nos sentimos comprometidos unos con otros.", "identidad"],
        ["Respetamos la individualidad de cada miembro.", "identidad"],
        ["Mantenemos una actitud positiva incluso en dificultades.", "identidad"],
        ["Nos comunicamos de forma clara y honesta.", "comunicacion"],
        ["Escuchamos activamente las ideas de todos.", "comunicacion"],
        ["Expresamos nuestros desacuerdos con respeto.", "comunicacion"],
        ["Nos brindamos apoyo emocional en momentos de estrés.", "comunicacion"],
        ["Pedimos ayuda sin temor dentro de la familia.", "comunicacion"],
        ["Buscamos soluciones conjuntas ante los conflictos.", "comunicacion"],
        ["Fomentamos la cooperación y el trabajo en equipo.", "comunicacion"],
        ["Reconocemos cuando nos equivocamos y pedimos disculpas.", "comunicacion"],
        ["Sabemos identificar recursos comunitarios cuando lo necesitamos.", "recursos"],
        ["Distribuimos adecuadamente las responsabilidades cotidianas.", "recursos"],
        ["Planificamos juntos cómo resolver problemas económicos.", "recursos"],
        ["Nos adaptamos con flexibilidad a los cambios importantes.", "recursos"],
        ["Apoyamos el desarrollo educativo o laboral de todos.", "recursos"],
        ["Definimos reglas claras y comprensibles para la convivencia.", "recursos"],
        ["Cuidamos la salud y el bienestar de cada miembro.", "recursos"],
        ["Buscamos apoyo de amigos o familiares cercanos si hace falta.", "recursos"],
        ["Evaluamos juntos si nuestras decisiones están funcionando.", "recursos"]
      ]
    }),

    // 103. P306 · PYD-SF (5Cs, 25 ítems)
    P306: makeLikertSpec({
      id: "P306",
      sigla: "PYD-SF",
      shortTitle: "Desarrollo Positivo Juvenil (5Cs)",
      subtitle: "Bienestar juvenil · 25 ítems · 5 dimensiones · 1–5",
      blockSize: 5,
      options: OPT_1_5_AGREE,
      subLabels: {
        competencia: "Competencia",
        confianza: "Confianza",
        conexion: "Conexión",
        caracter: "Carácter",
        cuidado: "Cuidado / Empatía"
      },
      kpis: [["Extensión", "25 ítems"], ["Factores", "5Cs × 5 ítems"], ["Escala", "1 a 5"], ["Duración", "5–6 min"]],
      consigna: "Indica qué tanto estás de acuerdo con cada afirmación sobre ti en esta etapa (1 a 5).",
      sourceNote: "Geldhof et al. (2014), PYD-SF 5Cs (versión equilibrada de 25 ítems de uso abierto).",
      items: [
        ["Me desempeño bien en mis estudios o actividades diarias.", "competencia"],
        ["Tengo habilidades para resolver retos cotidianos.", "competencia"],
        ["Me resulta sencillo hacer nuevas amistades.", "competencia"],
        ["Participo con soltura en actividades grupales.", "competencia"],
        ["Aprendo con facilidad nuevas destrezas.", "competencia"],
        ["Me siento satisfecho(a) con la persona que soy.", "confianza"],
        ["Confío en que tengo un futuro prometedor.", "confianza"],
        ["Me reconozco cualidades y talentos valiosos.", "confianza"],
        ["Me siento capaz de alcanzar mis metas.", "confianza"],
        ["Mantengo una autoestima equilibrada.", "confianza"],
        ["Me siento apoyado(a) por mi familia.", "conexion"],
        ["Siento que pertenezco a un grupo positivo de amigos.", "conexion"],
        ["Tengo docentes o mentores que se preocupan por mí.", "conexion"],
        ["Me siento conectado(a) con mi comunidad o institución.", "conexion"],
        ["Puedo contar con personas de confianza si lo necesito.", "conexion"],
        ["Actúo con honestidad incluso cuando nadie mira.", "caracter"],
        ["Respeto las normas y derechos de las demás personas.", "caracter"],
        ["Valoro la justicia y la igualdad en mi entorno.", "caracter"],
        ["Asumo la responsabilidad de mis propias decisiones.", "caracter"],
        ["Defiendo mis principios éticos con firmeza.", "caracter"],
        ["Me conmueve cuando alguien atraviesa un momento difícil.", "cuidado"],
        ["Intento ayudar a las personas que lo necesitan.", "cuidado"],
        ["Me preocupo por los sentimientos de los demás.", "cuidado"],
        ["Siento solidaridad hacia quienes son excluidos.", "cuidado"],
        ["Disfruto contribuir al bienestar de otras personas.", "cuidado"]
      ]
    }),

    // 104. P340 · P-CPQ (corto, 16 ítems)
    P340: makeLikertSpec({
      id: "P340",
      sigla: "P-CPQ",
      shortTitle: "Percepción Parental de Salud Oral (P-CPQ)",
      subtitle: "Familia / Salud · 16 ítems · 4 subescalas · Escala 0–4",
      blockSize: 4,
      options: OPT_0_4_FREQ,
      highIsRisk: true,
      subLabels: { sintomas: "Síntomas Orales", funcional: "Limitación Funcional", emocional: "Bienestar Emocional", social: "Bienestar Social" },
      kpis: [["Extensión", "16 ítems"], ["Subescalas", "4 × 4 ítems"], ["Escala", "0 a 4"], ["Duración", "3–4 min"]],
      consigna: "En los últimos 3 meses, ¿con qué frecuencia tu hijo(a) presentó lo siguiente debido a sus dientes o boca? (0 = Nunca a 4 = Casi todos los días).",
      sourceNote: "Jokovic et al. (2003), P-CPQ (versión breve de 16 ítems de acceso abierto).",
      items: [
        ["Dolor en los dientes, labios o boca.", "sintomas"],
        ["Sangrado de encías al cepillarse.", "sintomas"],
        ["Sensibilidad al tomar bebidas frías o calientes.", "sintomas"],
        ["Mal aliento o molestias persistentes en la boca.", "sintomas"],
        ["Dificultad para morder o masticar alimentos duros.", "funcional"],
        ["Dificultad para comer los alimentos que le gustan.", "funcional"],
        ["Problemas para pronunciar ciertas palabras.", "funcional"],
        ["Dificultad para dormir bien por molestias dentales.", "funcional"],
        ["Se ha sentido irritable o frustrado(a) por su salud oral.", "emocional"],
        ["Se ha sentido preocupado(a) por verse diferente.", "emocional"],
        ["Ha tenido inseguridad al sonreír.", "emocional"],
        ["Ha estado molesto(a) o triste por dolor dental.", "emocional"],
        ["Faltó al colegio por consultas o molestias dentales.", "social"],
        ["Evitó sonreír o reír frente a otros niños.", "social"],
        ["Evitó hablar o participar en clase.", "social"],
        ["Evitó comer junto a sus compañeros.", "social"]
      ]
    }),

    // 105. P415 · EPRP (16 ítems breve)
    P415: makeLikertSpec({
      id: "P415",
      sigla: "EPRP",
      shortTitle: "Perdón en las Relaciones de Pareja",
      subtitle: "Pareja · 16 ítems · Benevolencia y Superación · 1–5",
      blockSize: 4,
      options: OPT_1_5_AGREE,
      subLabels: { benevolencia: "Benevolencia y Empatía", superacion: "Superación del Rencor" },
      kpis: [["Extensión", "16 ítems"], ["Factores", "2 × 8 ítems"], ["Rango", "16–80 pts"], ["Duración", "3–4 min"]],
      consigna: "Piensa en un desacuerdo o falta reciente en tu relación de pareja e indica tu grado de acuerdo (1 a 5).",
      sourceNote: "EPRP, escala breve de perdón en la relación de pareja de acceso libre.",
      items: [
        ["Intento comprender la situación desde el punto de vista de mi pareja.", "benevolencia"],
        ["Deseo que podamos reconstruir la confianza tras un error.", "benevolencia"],
        ["Muestro disposición al diálogo cuando mi pareja se disculpa sinceramente.", "benevolencia"],
        ["Valoro los aspectos positivos de la relación por encima de una falta aislada.", "benevolencia"],
        ["Puedo expresar compasión por el arrepentimiento de mi pareja.", "benevolencia"],
        ["Busco acuerdos que nos permitan avanzar con respeto mutuo.", "benevolencia"],
        ["Creo que las personas pueden aprender de sus errores en pareja.", "benevolencia"],
        ["Prefiero cultivar la armonía antes que mantener un conflicto abierto.", "benevolencia"],
        ["Logro dejar atrás el resentimiento con el paso del tiempo.", "superacion"],
        ["Evito recordar constantemente errores pasados en nuevas discusiones.", "superacion"],
        ["Consigo recuperar la calma emocional después de una disculpa.", "superacion"],
        ["No permito que una equivocación defina por completo a mi pareja.", "superacion"],
        ["Siento alivio al soltar el enojo que me generó la situación.", "superacion"],
        ["Dejo de buscar revancha o desquite tras un desacuerdo.", "superacion"],
        ["Puedo volver a disfrutar momentos agradables sin tensión residual.", "superacion"],
        ["Siento que perdonar me ayuda a proteger mi propio bienestar emocional.", "superacion"]
      ]
    }),

    // 106. P007 · NPI-16 (Ames et al., 2006)
    P007: makeLikertSpec({
      id: "P007",
      sigla: "NPI-16",
      shortTitle: "Inventario de Personalidad Narcisista (Breve)",
      subtitle: "Personalidad · 16 ítems · Respuesta dicotómica (0–1)",
      blockSize: 4,
      options: OPT_0_1_BIN,
      highIsRisk: true,
      subLabels: { rasgo: "Rasgos de Grandiosidad / Liderazgo" },
      kpis: [["Extensión", "16 ítems"], ["Rango", "0–16 pts"], ["Escala", "Dicotómica 0/1"], ["Duración", "3 min"]],
      consigna: "Marca «Sí» si la afirmación refleja mejor tu forma habitual de ser, o «No» en caso contrario. Resultado dimensional no diagnóstico.",
      sourceNote: "Ames, Rose & Anderson (2006), NPI-16 de uso abierto para investigación en personalidad.",
      items: [
        ["Sé que soy una persona buena porque los demás me lo dicen.", "rasgo"],
        ["Me gusta ser el centro de atención.", "rasgo"],
        ["Creo que soy una persona especial.", "rasgo"],
        ["Me gusta tener autoridad sobre otras personas.", "rasgo"],
        ["Me resulta fácil convencer a la gente de hacer lo que quiero.", "rasgo"],
        ["Insisto en recibir el respeto que merezco.", "rasgo"],
        ["Soy hábil para destacarme en casi cualquier situación.", "rasgo"],
        ["Siempre sé exactamente lo que estoy haciendo.", "rasgo"],
        ["Todos disfrutan escuchando mis historias.", "rasgo"],
        ["Espero bastante reconocimiento por parte de los demás.", "rasgo"],
        ["Me gusta empezar nuevas tendencias o estilos.", "rasgo"],
        ["La gente suele reconocer fácilmente mi liderazgo.", "rasgo"],
        ["Voy a ser una persona muy destacada en mi campo.", "rasgo"],
        ["Puedo persuadir a cualquiera para que esté de acuerdo conmigo.", "rasgo"],
        ["Soy más capaz que la mayoría de las personas.", "rasgo"],
        ["Me agrada verme en fotos o destacar en público.", "rasgo"]
      ]
    })
  };

  if (typeof window !== "undefined" && window.KHIPUPSI_PILOT_ENGINE) {
    window.KHIPUPSI_PILOT_ENGINE.registerTests(PACK7_TESTS);
  }
  if (typeof module !== "undefined" && module.exports) {
    module.exports = PACK7_TESTS;
  }
})();
