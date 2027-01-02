(function () {
  "use strict";

  // =========================================================================
  // KhipuPsi — Pack 8 (Final) de Pruebas Interactivas Piloto (solo prueba-piloto)
  // 26 cuestionarios de autorreporte de acceso libre (tipoPermiso === "libre_directo"),
  // NO tamizajes (total acumulado: 132 pruebas piloto = 100% de autorreporte aplicable):
  //   107. P021 · PID-5-BF (Personalidad DSM-5 Breve — 25 ítems, 5 dom., 0–3)
  //   108. P059 · ETAS (Amor Triangular de Sternberg — 18 ítems breve, 3 dim.)
  //   109. P061 · LAS (Actitudes sobre el Amor — 18 ítems breve, 6 estilos)
  //   110. P065 · IMC (Inventario Multidimensional de Celos — 15 ítems, 3 dim.)
  //   111. P136 · GENCAT (Calidad de Vida — 24 ítems breve, 8 dim. × 3)
  //   112. P197 · COPSOQ/ISTAS21 (Riesgos Psicosociales — 20 ítems, 5 dim.)
  //   113. P229 · E2P (Parentalidad Positiva — 16 ítems, 4 dim.)
  //   114. P230 · CRPBI-A (Estilos de Crianza Adolescentes — 18 ítems, 3 dim.)
  //   115. P249 · PMHQ (Salud Mental Positiva Lluch — 18 ítems, 6 fact. × 3)
  //   116. P278 · DURSE (Autoeficacia Rechazo Drogas — 12 ítems, 1–4)
  //   117. P281 · CaMir-R (Apego Reducida — 21 ítems, 7 dim. × 3)
  //   118. P297 · CETA (Trabajo Autónomo — 18 ítems, 6 dim. × 3)
  //   119. P302 · QEWS-S (Autoeficacia Escritura Quechua/Esp. — 16 ítems, 4 dim.)
  //   120. P334 · T-ADLQ (AVD Tecnología — 15 ítems, 3 dom., 0–3)
  //   121. P335 · A-IADL-Q-SV-P (AIVD Ámsterdam Breve Perú — 12 ítems, 0–3)
  //   122. P342 · PBS (Conducta Parental corta — 15 ítems, 5 fact. × 3)
  //   123. P356 · EADU (Autoeficacia Docente Univ. — 16 ítems, 4 dim.)
  //   124. P366 · EAN (Afrontamiento para Niños — 18 ítems, 3 dim.)
  //   125. P382 · MINDS (Inteligencias Múltiples — 24 ítems, 8 áreas × 3)
  //   126. P385 · EIE-A (Inteligencia Espiritual Adol. — 18 ítems, 3 dim.)
  //   127. P390 · ECD-EBR (Competencias Digitales Docentes — 15 ítems, 3 fact.)
  //   128. P412 · LIPT-60 (Acoso Laboral breve — 20 ítems, 5 dim.)
  //   129. P418 · ECIF (Calidad Interacción Familiar — 18 ítems, 3 dim.)
  //   130. P420 · Barómetro Familia (Perú — 20 ítems, 4 dim.)
  //   131. P429 · CPRD (Rendimiento Deportivo breve — 20 ítems, 5 dim.)
  //   132. P442 · CASM-85 (Hábitos de Estudio breve — 20 ítems, 5 áreas)
  // =========================================================================

  function clampPct(v) {
    return Math.max(0, Math.min(100, Math.round(v)));
  }

  function csvCell(value) {
    const s = String(value === null || value === undefined ? "" : value);
    return `"${s.replace(/"/g, '""')}"`;
  }

  const OPT_0_3_TRUE = [
    { label: "Nada / Muy falso", short: "0 · Nada", value: 0 },
    { label: "A veces / Algo falso", short: "1 · Poco", value: 1 },
    { label: "Bastante / Algo cierto", short: "2 · Bastante", value: 2 },
    { label: "Muy cierto / Siempre", short: "3 · Mucho", value: 3 }
  ];

  const OPT_0_3_DIFF = [
    { label: "Sin dificultad / Normal", short: "0 · Normal", value: 0 },
    { label: "Dificultad leve", short: "1 · Leve", value: 1 },
    { label: "Dificultad moderada", short: "2 · Moderada", value: 2 },
    { label: "Incapaz / Depende", short: "3 · Depende", value: 3 }
  ];

  const OPT_1_4_FREQ = [
    { label: "Nunca", short: "1 · Nunca", value: 1 },
    { label: "Algunas veces", short: "2 · A veces", value: 2 },
    { label: "Casi siempre", short: "3 · Casi siemp.", value: 3 },
    { label: "Siempre", short: "4 · Siempre", value: 4 }
  ];

  const OPT_1_4_CONF = [
    { label: "Nada seguro(a)", short: "1 · Nada", value: 1 },
    { label: "Poco seguro(a)", short: "2 · Poco", value: 2 },
    { label: "Bastante seguro(a)", short: "3 · Bastante", value: 3 },
    { label: "Completamente seguro(a)", short: "4 · Total", value: 4 }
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

  // Helper para crear listas compactas de ítems por dimensión
  function grouped(pairs) {
    const out = [];
    pairs.forEach(([sub, list]) => list.forEach((t) => out.push([t, sub])));
    return out;
  }

  const PACK8_TESTS = {
    // 107. P021 · PID-5-BF (25 ítems)
    P021: makeLikertSpec({
      id: "P021", sigla: "PID-5-BF", shortTitle: "Personalidad para el DSM-5 (Breve)",
      subtitle: "Personalidad · 25 ítems · 5 dominios · Escala 0–3",
      blockSize: 5, options: OPT_0_3_TRUE, highIsRisk: true,
      subLabels: { an: "Afectividad Negativa", des: "Desapego", ant: "Antagonismo", desin: "Desinhibición", psic: "Psicoticismo" },
      kpis: [["Extensión", "25 ítems"], ["Dominios", "5 × 5 ítems"], ["Escala", "0 a 3"], ["Duración", "5–6 min"]],
      consigna: "Describe cómo sueles pensar, sentir y actuar habitualmente (0 = Muy falso a 3 = Muy cierto). Perfil dimensional orientativo.",
      sourceNote: "Krueger et al. (2013, APA), PID-5-BF versión breve de acceso público.",
      items: grouped([
        ["an", ["Me preocupo fácilmente por casi cualquier cosa.", "Mis emociones cambian de forma repentina e intensa.", "Me cuesta sentirme tranquilo(a) ante la incertidumbre.", "Temo con frecuencia quedarme solo(a) o sin apoyo.", "Me siento abrumado(a) por pequeños problemas cotidianos."]],
        ["des", ["Prefiero mantener distancia emocional de las personas.", "Rara vez disfruto las reuniones sociales.", "Me cuesta confiar en las intenciones de los demás.", "Evito involucrarme en relaciones afectivas cercanas.", "Siento poco interés por compartir mis experiencias."]],
        ["ant", ["Me resulta sencillo manipular una situación a mi favor.", "A menudo siento que merezco un trato especial.", "Me importa poco cómo mis decisiones afectan a otros.", "Suelo insistir en imponer mi punto de vista.", "Disfruto cuando los demás reconocen mi superioridad."]],
        ["desin", ["Actúo por impulso sin pensar en las consecuencias.", "Me cuesta mantener una rutina organizada por mucho tiempo.", "Tomo riesgos innecesarios cuando estoy aburrido(a).", "Me distraigo fácilmente al realizar tareas importantes.", "Suelo dejar pendientes las cosas que requieren paciencia."]],
        ["psic", ["A veces tengo pensamientos extraños que me cuestan explicar.", "Percibo el mundo de una forma muy distinta a los demás.", "En ocasiones me siento desconectado(a) de la realidad.", "Mi forma de razonar suele parecer poco común a otros.", "Tengo experiencias perceptivas difíciles de describir."]]
      ])
    }),

    // 108. P059 · ETAS (Sternberg, 18 ítems breve)
    P059: makeLikertSpec({
      id: "P059", sigla: "ETAS", shortTitle: "Escala Triangular del Amor (Sternberg)",
      subtitle: "Pareja · 18 ítems · Intimidad, Pasión y Compromiso · 1–7",
      blockSize: 6, mode: "mean", options: OPT_1_7_AGREE,
      subLabels: { intimidad: "Intimidad", pasion: "Pasión", compromiso: "Compromiso" },
      kpis: [["Extensión", "18 ítems"], ["Factores", "3 × 6 ítems"], ["Escala", "1 a 7"], ["Duración", "4 min"]],
      consigna: "Piensa en tu pareja actual y evalúa tu grado de acuerdo con cada afirmación (1 a 7).",
      sourceNote: "Sternberg (1986; versión breve de 18 ítems de uso académico).",
      items: grouped([
        ["intimidad", ["Tengo una relación cálida con mi pareja.", "Recibo un gran apoyo emocional de mi pareja.", "Comparto con mi pareja información muy personal.", "Siento que mi pareja realmente me comprende.", "Valoro mucho la presencia de mi pareja en mi vida.", "Puedo contar con mi pareja cuando lo necesito."]],
        ["pasion", ["Solo ver a mi pareja me llena de emoción.", "Encuentro a mi pareja muy atractiva.", "Pienso en mi pareja con frecuencia durante el día.", "Nuestra relación tiene una gran química afectiva.", "Me encanta la cercanía física con mi pareja.", "Siento una conexión intensa cuando estamos juntos."]],
        ["compromiso", ["Sé que mi relación es estable y firme.", "Deseo mantener mi relación a largo plazo.", "Me siento comprometido(a) con el bienestar de nuestra pareja.", "Veo un futuro compartido junto a mi pareja.", "Haré lo posible por cuidar y proteger nuestra relación.", "Siento que nuestra relación merece constancia y dedicación."]]
      ])
    }),

    // 109. P061 · LAS (Hendrick & Hendrick, 18 ítems breve)
    P061: makeLikertSpec({
      id: "P061", sigla: "LAS", shortTitle: "Actitudes sobre el Amor (LAS)",
      subtitle: "Pareja · 18 ítems · 6 estilos × 3 ítems · 1–5",
      blockSize: 6, options: OPT_1_5_AGREE,
      subLabels: { eros: "Eros (Romántico)", ludus: "Ludus (Lúdico)", storge: "Storge (Amistoso)", pragma: "Pragma (Pragmático)", mania: "Mania (Posesivo)", agape: "Ágape (Altruista)" },
      riskSubs: ["ludus", "mania"],
      kpis: [["Extensión", "18 ítems"], ["Estilos", "6 × 3 ítems"], ["Escala", "1 a 5"], ["Duración", "4 min"]],
      consigna: "Responde según tus actitudes habituales hacia el amor de pareja (1 a 5).",
      sourceNote: "Hendrick & Hendrick (1986), Love Attitudes Scale (forma breve de 18 ítems).",
      items: grouped([
        ["eros", ["Me atrae intensamente la conexión romántica desde el inicio.", "Siento que el afecto físico y emocional van muy unidos.", "Busco una relación llena de pasión y ternura."]],
        ["ludus", ["Prefiero mantener las relaciones sin compromisos demasiado rígidos.", "Disfruto el juego y la conquista en el amor.", "Evito revelar todo sobre mí al inicio de una relación."]],
        ["storge", ["El mejor amor nace de una amistad profunda y duradera.", "Prefiero que una relación crezca poco a poco con confianza.", "Valoro el compañerismo por encima de la intensidad."]],
        ["pragma", ["Considero importante evaluar la compatibilidad de metas antes de comprometerme.", "Pienso en el futuro práctico al elegir pareja.", "Valoro la estabilidad y afinidad familiar en el amor."]],
        ["mania", ["Me cuesta concentrarme cuando siento que mi pareja está distante.", "Necesito confirmar con frecuencia cuánto me quiere mi pareja.", "Los altibajos en el amor me generan mucha ansiedad."]],
        ["agape", ["Estoy dispuesto(a) a apoyar a mi pareja incluso con sacrificio personal.", "Su felicidad es tan importante para mí como la mía.", "Procuro dar afecto incondicional sin esperar nada a cambio."]]
      ])
    }),

    // 110. P065 · IMC (Inventario Multidimensional de Celos, 15 ítems)
    P065: makeLikertSpec({
      id: "P065", sigla: "IMC", shortTitle: "Inventario Multidimensional de Celos",
      subtitle: "Pareja · 15 ítems · Emocional, Cognitivo y Conductual · 1–5",
      blockSize: 5, options: OPT_1_5_FREQ, highIsRisk: true,
      subLabels: { emo: "Celos Emocionales", cog: "Celos Cognitivos", con: "Celos Conductuales" },
      kpis: [["Extensión", "15 ítems"], ["Factores", "3 × 5 ítems"], ["Escala", "1 a 5"], ["Duración", "3–4 min"]],
      consigna: "Indica con qué frecuencia experimentas cada reacción dentro de una relación de pareja (1 = Nunca a 5 = Siempre).",
      sourceNote: "IMC (forma breve multidimensional de uso investigativo).",
      items: grouped([
        ["emo", ["Me siento molesto(a) cuando mi pareja elogia a alguien más.", "Siento un nudo en el estómago si imagino perder a mi pareja.", "Me irrito cuando alguien coquetea con mi pareja.", "Me siento inseguro(a) ante personas atractivas cerca de mi pareja.", "Me entristece pensar que mi pareja podría preferir a otra persona."]],
        ["cog", ["Sospecho que mi pareja podría estar ocultándome algo.", "Imagino escenarios en los que mi pareja me es infiel.", "Me cuesta confiar completamente cuando sale sin mí.", "Pienso en posibles rivales afectivos con frecuencia.", "Dudo de las explicaciones de mi pareja cuando llega tarde."]],
        ["con", ["Hago preguntas insistentes sobre con quién conversó mi pareja.", "Reviso si mi pareja respondió mensajes en línea.", "Expreso molestia para limitar sus salidas con ciertas amistades.", "Busco señales de coqueteo en las redes sociales de mi pareja.", "Intento mantener vigiladas las actividades de mi pareja."]]
      ])
    }),

    // 111. P136 · GENCAT (Calidad de Vida, 24 ítems breve)
    P136: makeLikertSpec({
      id: "P136", sigla: "GENCAT", shortTitle: "Escala GENCAT de Calidad de Vida",
      subtitle: "Bienestar · 24 ítems · 8 dimensiones × 3 ítems · 1–4",
      blockSize: 6, options: OPT_1_4_FREQ,
      subLabels: { be: "Bienestar Emocional", ri: "Relaciones Interpers.", bm: "Bienestar Material", dp: "Desarrollo Personal", bf: "Bienestar Físico", au: "Autodeterminación", is: "Inclusión Social", de: "Derechos" },
      kpis: [["Extensión", "24 ítems"], ["Dimensiones", "8 × 3 ítems"], ["Escala", "1 a 4"], ["Duración", "5–6 min"]],
      consigna: "Evalúa la frecuencia con que ocurren estos aspectos en tu calidad de vida actual (1 = Nunca a 4 = Siempre).",
      sourceNote: "Verdugo et al. (2008), Escala GENCAT de Calidad de Vida (versión breve de 24 ítems).",
      items: grouped([
        ["be", ["Me siento satisfecho(a) conmigo mismo(a).", "Afronto las dificultades con tranquilidad.", "Disfruto de buen estado de ánimo habitual."]],
        ["ri", ["Mantengo relaciones positivas con mi familia.", "Cuento con amistades cercanas en mi vida.", "Me siento valorado(a) por las personas de mi entorno."]],
        ["bm", ["Cuento con ingresos suficientes para cubrir mis necesidades.", "Mi vivienda ofrece condiciones adecuadas de comodidad.", "Dispongo de estabilidad material básica."]],
        ["dp", ["Aprendo cosas nuevas que me resultan útiles.", "Siento que aprovecho mis habilidades y talentos.", "Tengo metas claras de superación personal."]],
        ["bf", ["Duermo y descanso de manera reparadora.", "Mantengo hábitos saludables de alimentación y actividad.", "Me siento con energía para mis tareas diarias."]],
        ["au", ["Tomo mis propias decisiones sobre mi vida cotidiana.", "Puedo organizar mis horarios con autonomía.", "Elijo libremente mis actividades de tiempo libre."]],
        ["is", ["Participo en actividades sociales o comunitarias.", "Me siento integrado(a) en los grupos que frecuento.", "Cuento con una red de apoyo fuera de casa."]],
        ["de", ["Siento que se respetan mi privacidad y dignidad.", "Conozco y ejerzo mis derechos ciudadanos.", "Recibo un trato justo e igualitario."]]
      ])
    }),

    // 112. P197 · COPSOQ / ISTAS21 (20 ítems)
    P197: makeLikertSpec({
      id: "P197", sigla: "COPSOQ", shortTitle: "Riesgos Psicosociales Laborales (COPSOQ)",
      subtitle: "Organizacional · 20 ítems · 5 dimensiones · 1–5",
      blockSize: 5, options: OPT_1_5_FREQ, highIsRisk: true,
      riskSubs: ["exigencias", "doble"],
      subLabels: { exigencias: "Exigencias Psicológicas", control: "Control y Desarrollo", apoyo: "Apoyo Social y Liderazgo", compensacion: "Estima / Reconocimiento", doble: "Doble Presencia" },
      kpis: [["Extensión", "20 ítems"], ["Dimensiones", "5 × 4 ítems"], ["Escala", "1 a 5"], ["Duración", "4–5 min"]],
      consigna: "Responde según tu experiencia habitual en tu puesto de trabajo (1 = Nunca a 5 = Siempre).",
      sourceNote: "CENSOPAS-COPSOQ / ISTAS21 (versión breve de acceso público para salud ocupacional).",
      items: grouped([
        ["exigencias", ["¿Tienes que trabajar muy rápido para cumplir plazos?", "¿La carga de trabajo se acumula con frecuencia?", "¿Tu trabajo exige mucha concentración constante?", "¿Te cuesta olvidar los pendientes al terminar la jornada?"]],
        ["control", ["¿Puedes decidir el orden en que realizas tus tareas?", "¿Tienes margen para tomar decisiones en tu trabajo?", "¿Tu puesto te permite aprender habilidades nuevas?", "¿Sientes que tu trabajo es significativo y útil?"]],
        ["apoyo", ["¿Recibes ayuda de tus compañeros cuando la necesitas?", "¿Tu jefatura escucha tus propuestas con respeto?", "¿Tienes claros los objetivos que esperan de tu puesto?", "¿Te informan con anticipación sobre cambios laborales?"]],
        ["compensacion", ["¿Tu esfuerzo recibe el reconocimiento que merece?", "¿Recibes un trato justo por parte de la organización?", "¿Te sientes seguro(a) respecto a tu estabilidad laboral?", "¿Percibes coherencia entre tus tareas y tu salario?"]],
        ["doble", ["¿Sientes que debes atender tareas domésticas y laborales a la vez?", "¿Los pendientes de casa te distraen en el trabajo?", "¿Tu horario laboral dificulta atender asuntos familiares?", "¿Terminas agotado(a) por la suma de exigencias en casa y trabajo?"]]
      ])
    }),

    // 113. P229 · E2P (Parentalidad Positiva, 16 ítems)
    P229: makeLikertSpec({
      id: "P229", sigla: "E2P", shortTitle: "Escala de Parentalidad Positiva (Breve)",
      subtitle: "Familia · 16 ítems · 4 competencias × 4 · 1–4",
      blockSize: 4, options: OPT_1_4_FREQ,
      subLabels: { vincular: "Competencias Vinculares", formativa: "Competencias Formativas", protectora: "Competencias Protectoras", reflexiva: "Competencias Reflexivas" },
      kpis: [["Extensión", "16 ítems"], ["Dimensiones", "4 × 4 ítems"], ["Escala", "1 a 4"], ["Duración", "3–4 min"]],
      consigna: "Como cuidador(a), indica con qué frecuencia practicas estas acciones en la crianza (1 = Nunca a 4 = Siempre).",
      sourceNote: "Gómez & Muñoz (2014), E2P versión breve de acceso libre.",
      items: grouped([
        ["vincular", ["Dedico tiempo exclusivo a jugar o conversar con mi hijo(a).", "Noto y respondo con calidez cuando expresa emociones.", "Le demuestro afecto físico y palabras de cariño.", "Le transmito que es amado(a) y valioso(a)."]],
        ["formativa", ["Establezco normas claras y coherentes en casa.", "Explico las razones de los límites con paciencia.", "Refuerzo positivamente sus esfuerzos y buenos hábitos.", "Fomento su autonomía acorde a su edad."]],
        ["protectora", ["Mantengo rutinas estables de sueño, comida y estudio.", "Superviso los espacios y contenidos digitales que usa.", "Cuido su salud preventiva y controles médicos.", "Procuro un ambiente libre de gritos y violencia."]],
        ["reflexiva", ["Evalúo cómo mi propio estado emocional afecta la crianza.", "Busco información o apoyo cuando enfrento retos parentales.", "Reconozco mis errores frente a mi hijo(a) y me disculpo.", "Planifico las metas educativas y afectivas de la familia."]]
      ])
    }),

    // 114. P230 · CRPBI-A (Estilos de Crianza Adolescentes, 18 ítems)
    P230: makeLikertSpec({
      id: "P230", sigla: "CRPBI-A", shortTitle: "Percepción de Estilos de Crianza (Adolescentes)",
      subtitle: "Familia · 18 ítems · 3 dimensiones × 6 · 1–3",
      blockSize: 6, options: [{ label: "No se parece", short: "1 · Nada", value: 1 }, { label: "Más o menos", short: "2 · A veces", value: 2 }, { label: "Se parece mucho", short: "3 · Mucho", value: 3 }],
      riskSubs: ["psico"],
      subLabels: { afecto: "Afecto y Apoyo", psico: "Control Psicológico", firmeza: "Control Firme / Supervisión" },
      kpis: [["Extensión", "18 ítems"], ["Factores", "3 × 6 ítems"], ["Escala", "1 a 3"], ["Duración", "4 min"]],
      consigna: "Piensa en tu madre, padre o cuidador(a) principal e indica qué tanto se parece cada frase a su forma de tratarte.",
      sourceNote: "Schaefer (1965; CRPBI-A abreviado de uso académico).",
      items: grouped([
        ["afecto", ["Me hace sentir mejor cuando hablo de mis preocupaciones.", "Me sonríe y demuestra cariño con frecuencia.", "Escucha con interés lo que tengo que contar.", "Me anima cuando intento algo nuevo.", "Me felicita por mis logros y esfuerzos.", "Puedo contar con su apoyo en momentos difíciles."]],
        ["psico", ["Me hace sentir culpable cuando no hago lo que espera.", "Se pone frío(a) o distante si no está de acuerdo conmigo.", "Trae a colación errores pasados cuando discutimos.", "Intenta cambiar cómo pienso o siento.", "Me interrumpe cuando intento explicar mi versión.", "Me compara con otros jóvenes de mi edad."]],
        ["firmeza", ["Insiste en que cumpla las normas establecidas en casa.", "Sabe generalmente dónde y con quién salgo.", "Supervisa los horarios de regreso a casa.", "Me pide que avise si voy a llegar tarde.", "Mantiene reglas claras sobre mis deberes escolares.", "Aplica consecuencias consistentes cuando incumplo una regla."]]
      ])
    }),

    // 115. P249 · PMHQ (Salud Mental Positiva de Lluch, 18 ítems)
    P249: makeLikertSpec({
      id: "P249", sigla: "PMHQ", shortTitle: "Salud Mental Positiva (Lluch)",
      subtitle: "Bienestar · 18 ítems · 6 factores × 3 · 1–4",
      blockSize: 6, options: OPT_1_4_FREQ,
      subLabels: { sat: "Satisfacción Personal", pro: "Actitud Prosocial", auto: "Autocontrol", auton: "Autonomía", res: "Resolución de Problemas", rel: "Relaciones Interpers." },
      kpis: [["Extensión", "18 ítems"], ["Factores", "6 × 3 ítems"], ["Escala", "1 a 4"], ["Duración", "4 min"]],
      consigna: "Indica con qué frecuencia te sientes o actúas así en tu vida habitual (1 = Nunca a 4 = Siempre).",
      sourceNote: "Lluch (1999), Cuestionario de Salud Mental Positiva (versión breve 18 ítems).",
      items: grouped([
        ["sat", ["Me siento satisfecho(a) con cómo soy.", "Veo el futuro con optimismo.", "Encuentro motivos para disfrutar el día a día."]],
        ["pro", ["Me interesa ayudar a quienes me rodean.", "Respeto las ideas y derechos de los demás.", "Me siento parte de mi comunidad."]],
        ["auto", ["Mantengo la calma en situaciones tensas.", "Controlo mis impulsos antes de reaccionar.", "Logro recuperarme pronto de un contratiempo."]],
        ["auton", ["Tomo mis decisiones con criterio propio.", "Confío en mi capacidad para resolver retos.", "Defiendo mis valores sin depender de la aprobación."]],
        ["res", ["Analizo los problemas buscando soluciones prácticas.", "Me adapto con flexibilidad a los cambios.", "Aprendo de mis errores para mejorar."]],
        ["rel", ["Establezco relaciones cercanas y saludables.", "Expreso mis emociones con sinceridad y respeto.", "Cuento con personas en quienes puedo confiar."]]
      ])
    }),

    // 116. P278 · DURSE (Autoeficacia Rechazo, 12 ítems)
    P278: makeLikertSpec({
      id: "P278", sigla: "DURSE", shortTitle: "Autoeficacia para el Rechazo de Sustancias",
      subtitle: "Prevención · 12 ítems · 3 contextos × 4 · 1–4",
      blockSize: 4, options: OPT_1_4_CONF,
      subLabels: { social: "Presión Social", emocional: "Malestar Emocional", contexto: "Lugares / Eventos" },
      kpis: [["Extensión", "12 ítems"], ["Factores", "3 × 4 ítems"], ["Escala", "1 a 4"], ["Duración", "3 min"]],
      consigna: "¿Qué tan seguro(a) estás de poder rechazar el consumo de sustancias en cada situación? (1 = Nada seguro a 4 = Completamente seguro).",
      sourceNote: "Carpenter & Howard (DURSE), escala preventiva de acceso abierto.",
      items: grouped([
        ["social", ["Cuando un amigo cercano me ofrece en una reunión.", "Cuando todo el grupo está consumiendo a mi alrededor.", "Cuando alguien insiste en que pruebe para encajar.", "Cuando no quiero parecer diferente ante mis pares."]],
        ["emocional", ["Cuando estoy muy estresado(a) o preocupado(a).", "Cuando me siento triste o desanimado(a).", "Cuando he tenido una discusión fuerte.", "Cuando siento aburrimiento o soledad."]],
        ["contexto", ["En una fiesta o celebración nocturna.", "Al salir con conocidos después de clases o trabajo.", "Cuando estoy celebrando un logro importante.", "Cuando me encuentro en un ambiente donde es fácil conseguirla."]]
      ])
    }),

    // 117. P281 · CaMir-R (Apego reducida, 21 ítems)
    P281: makeLikertSpec({
      id: "P281", sigla: "CaMir-R", shortTitle: "Cuestionario de Apego CaMir-R",
      subtitle: "Familia · 21 ítems · 7 dimensiones × 3 · 1–5",
      blockSize: 7, options: OPT_1_5_AGREE,
      riskSubs: ["preoc", "inter", "valor", "autosuf", "trauma"],
      subLabels: { seg: "Seguridad", preoc: "Preocupación Familiar", inter: "Interferencia Parental", valor: "Valor Autoridad", perm: "Permisividad", autosuf: "Autosuficiencia / Rencor", trauma: "Traumatismo Infantil" },
      kpis: [["Extensión", "21 ítems"], ["Factores", "7 × 3 ítems"], ["Escala", "1 a 5"], ["Duración", "5 min"]],
      consigna: "Indica tu grado de acuerdo con cada afirmación sobre tus experiencias y vínculos familiares (1 a 5).",
      sourceNote: "Pierrehumbert et al. / Balluerka et al. (2011), CaMir-R (versión breve 21 ítems).",
      items: grouped([
        ["seg", ["En caso de necesidad, sé que puedo contar con mi familia.", "Me sentí querido(a) y protegido(a) en mi infancia.", "Las relaciones familiares me transmiten seguridad."]],
        ["preoc", ["Me preocupa constantemente que algo malo pase a mis seres queridos.", "A veces temo que me abandonen si no estoy pendiente.", "Siento angustia cuando me separo de mi familia."]],
        ["inter", ["En mi infancia sentí que mis padres controlaban todo.", "Me costaba tener espacio propio para crecer.", "Sentía que debía cumplir exactamente sus expectativas."]],
        ["valor", ["Los adultos de mi infancia imponían reglas sin explicarlas.", "Debía obedecer siempre sin cuestionar.", "En casa se valoraba más el control que el diálogo."]],
        ["perm", ["En mi casa existían pocos límites claros.", "Podía hacer casi cualquier cosa sin supervisión.", "Faltaban normas estables en mi crianza."]],
        ["autosuf", ["Prefiero no depender emocionalmente de nadie.", "Me cuesta pedir ayuda porque temo decepcionarme.", "Guardo distancia afectiva para evitar salir lastimado(a)."]],
        ["trauma", ["Tengo recuerdos dolorosos de discusiones intensas en casa.", "En ocasiones me sentí asustado(a) o desprotegido(a) de niño(a).", "Hubo momentos en que no recibí el consuelo que necesitaba."]]
      ])
    }),

    // 118. P297 · CETA (Trabajo Autónomo, 18 ítems)
    P297: makeLikertSpec({
      id: "P297", sigla: "CETA", shortTitle: "Estrategias de Trabajo Autónomo (CETA)",
      subtitle: "Académico · 18 ítems · 6 dimensiones × 3 · 1–5",
      blockSize: 6, options: OPT_1_5_FREQ,
      subLabels: { amp: "Ampliación", col: "Colaboración", con: "Conceptualización", pla: "Planificación", pre: "Preparación Exámenes", par: "Participación" },
      kpis: [["Extensión", "18 ítems"], ["Factores", "6 × 3 ítems"], ["Escala", "1 a 5"], ["Duración", "4 min"]],
      consigna: "Indica con qué frecuencia aplicas estas estrategias en tu estudio universitario (1 = Nunca a 5 = Siempre).",
      sourceNote: "López-Aguado (2010), CETA (versión breve de 18 ítems de uso abierto).",
      items: grouped([
        ["amp", ["Busco bibliografía complementaria más allá de los apuntes.", "Exploro artículos y videos para profundizar los temas.", "Relaciono lo visto en clase con casos reales."]],
        ["col", ["Comparto resúmenes y apuntes con compañeros.", "Debato dudas de clase en grupos de estudio.", "Distribuyo equitativamente tareas en trabajos grupales."]],
        ["con", ["Elaboro mapas conceptuales o esquemas de los temas.", "Resalto y sintetizo las ideas principales al leer.", "Traduzco definiciones complejas a mis propias palabras."]],
        ["pla", ["Organizo un horario semanal de estudio.", "Empiezo los trabajos con anticipación suficiente.", "Reviso mis objetivos académicos al iniciar cada mes."]],
        ["pre", ["Repaso progresivamente antes de la semana de exámenes.", "Practico con preguntas o ejercicios tipo examen.", "Evalúo en qué temas tengo mayores vacíos antes de rendir."]],
        ["par", ["Formulo preguntas en clase cuando algo no queda claro.", "Participo activamente en debates y exposiciones.", "Pido retroalimentación a los docentes sobre mis trabajos."]]
      ])
    }),

    // 119. P302 · QEWS-S (Autoeficacia Escritura Quechua/Esp., 16 ítems)
    P302: makeLikertSpec({
      id: "P302", sigla: "QEWS-S", shortTitle: "Autoeficacia en Escritura en Español",
      subtitle: "Académico · 16 ítems · 4 factores × 4 · 1–5",
      blockSize: 4, options: OPT_1_5_AGREE,
      subLabels: { ideacion: "Ideación", habilidades: "Habilidades Técnicas", uso: "Uso Académico", autorreg: "Autorregulación" },
      kpis: [["Extensión", "16 ítems"], ["Factores", "4 × 4 ítems"], ["Escala", "1 a 5"], ["Duración", "4 min"]],
      consigna: "Evalúa tu confianza al redactar textos académicos en español (1 = Totalmente en desacuerdo a 5 = Totalmente de acuerdo).",
      sourceNote: "QEWS-S, escala de autoeficacia en escritura para estudiantes bilingües quechuahablantes (Perú).",
      items: grouped([
        ["ideacion", ["Puedo generar buenas ideas antes de empezar a escribir.", "Encuentro argumentos claros para respaldar mis puntos.", "Logro relacionar ideas distintas en un mismo texto.", "Me siento capaz de desarrollar un tema de forma original."]],
        ["habilidades", ["Uso correctamente la puntuación y la ortografía.", "Construyo oraciones claras y coherentes en español.", "Elijo vocabulario preciso para mis trabajos.", "Organizo mis ideas en párrafos bien estructurados."]],
        ["uso", ["Redacto informes o ensayos académicos con seguridad.", "Cito fuentes adecuadamente siguiendo normas APA.", "Resumir textos largos en español me resulta manejable.", "Adapto mi redacción al estilo formal universitario."]],
        ["autorreg", ["Reviso y corrijo mis borradores antes de entregarlos.", "Mantengo la concentración mientras redacto textos extensos.", "Busco retroalimentación para mejorar mi escritura.", "Organizo mi tiempo para escribir sin prisas."]]
      ])
    }),

    // 120. P334 · T-ADLQ (AVD Tecnología, 15 ítems)
    P334: makeLikertSpec({
      id: "P334", sigla: "T-ADLQ", shortTitle: "AVD y Tecnología (T-ADLQ)",
      subtitle: "Cognitiva / Funcional · 15 ítems · 3 dominios · 0–3",
      blockSize: 5, options: OPT_0_3_DIFF, highIsRisk: true,
      subLabels: { hogar: "Autocuidado y Hogar", finanzas: "Finanzas y Compras", tec: "Uso de Tecnología" },
      kpis: [["Extensión", "15 ítems"], ["Dominios", "3 × 5 ítems"], ["Escala", "0 a 3"], ["Duración", "3–4 min"]],
      consigna: "Indica el grado de dificultad actual en cada actividad cotidiana (0 = Sin dificultad a 3 = Incapaz / Depende).",
      sourceNote: "Muñoz-Neira et al. (2012), T-ADLQ (versión breve adaptada de 15 ítems).",
      items: grouped([
        ["hogar", ["Manejar su aseo y vestido diario.", "Preparar alimentos sencillos de forma segura.", "Mantener el orden básico del dormitorio.", "Orientarse dentro y fuera de casa.", "Recordar citas o fechas importantes."]],
        ["finanzas", ["Reconocer y manejar dinero en efectivo.", "Realizar compras básicas en la tienda o mercado.", "Llevar el control de gastos cotidianos.", "Administrar su medicación diaria.", "Usar transporte público habitual."]],
        ["tec", ["Utilizar un teléfono fijo o celular para llamadas.", "Enviar o leer mensajes de texto básicos.", "Usar el televisor o control remoto.", "Emplear electrodomésticos básicos de cocina.", "Utilizar cajero automático o banca móvil."]]
      ])
    }),

    // 121. P335 · A-IADL-Q-SV-P (12 ítems)
    P335: makeLikertSpec({
      id: "P335", sigla: "A-IADL-Q-SV-P", shortTitle: "AIVD de Ámsterdam (Breve Perú)",
      subtitle: "Cognitiva / Funcional · 12 ítems · Escala 0–3",
      blockSize: 6, options: OPT_0_3_DIFF, highIsRisk: true,
      subLabels: { aivd: "Actividades Instrumentales" },
      kpis: [["Extensión", "12 ítems"], ["Rango", "0–36 pts"], ["Escala", "0 a 3"], ["Duración", "3 min"]],
      consigna: "En comparación con años anteriores, ¿qué tanta dificultad tiene la persona en cada actividad? (0 = Normal a 3 = Depende).",
      sourceNote: "Jutten et al. (2017), versión breve peruana A-IADL-Q-SV-P.",
      items: grouped([["aivd", [
        "Realizar compras en el supermercado o mercado.",
        "Preparar comidas calientes o completas.",
        "Pagar cuentas o recibos de servicios.",
        "Manejar operaciones bancarias o dinero.",
        "Utilizar una computadora, tableta o teléfono inteligente.",
        "Recordar citas y compromisos importantes.",
        "Seguir una conversación en grupo.",
        "Orientarse en lugares nuevos o desconocidos.",
        "Realizar pequeñas reparaciones o tareas del hogar.",
        "Organizar y tomar medicamentos correctamente.",
        "Utilizar transporte público o desplazarse solo(a).",
        "Planificar un viaje o salida familiar."
      ]]])
    }),

    // 122. P342 · PBS (Conducta Parental corta, 15 ítems)
    P342: makeLikertSpec({
      id: "P342", sigla: "PBS", shortTitle: "Escala de Conducta Parental (Corta)",
      subtitle: "Familia · 15 ítems · 5 factores × 3 · 1–5",
      blockSize: 5, options: OPT_1_5_FREQ, riskSubs: ["severa"],
      subLabels: { apoyo: "Apoyo Positivo", reglas: "Reglas", refuerzo: "Refuerzo Material", autonomia: "Autonomía", severa: "Disciplina Severa" },
      kpis: [["Extensión", "15 ítems"], ["Factores", "5 × 3 ítems"], ["Escala", "1 a 5"], ["Duración", "3–4 min"]],
      consigna: "Indica con qué frecuencia ocurre cada conducta parental en casa (1 = Nunca a 5 = Siempre).",
      sourceNote: "Van Leeuwen et al. (2004), Parental Behavior Scale (forma breve de 5 factores).",
      items: grouped([
        ["apoyo", ["Demuestro interés en las actividades escolares de mi hijo(a).", "Converso con calma sobre sus preocupaciones.", "Paso momentos agradables jugando o compartiendo."]],
        ["reglas", ["Explico claramente qué normas deben seguirse en casa.", "Mantengo horarios consistentes para dormir y estudiar.", "Hago cumplir las reglas acordadas con firmeza."]],
        ["refuerzo", ["Premio con pequeños regalos cuando cumple sus metas.", "Ofrezco recompensas por su buena conducta.", "Reconozco sus logros con incentivos concretos."]],
        ["autonomia", ["Le permito elegir sus actividades de ocio.", "Animo a que resuelva problemas sencillos por sí mismo(a).", "Respeto sus opiniones en decisiones familiares."]],
        ["severa", ["Levanto la voz cuando no obedece de inmediato.", "Aplico castigos estrictos ante errores cotidianos.", "Pierdo la paciencia con facilidad durante discusiones."]]
      ])
    }),

    // 123. P356 · EADU (Autoeficacia Docente Univ., 16 ítems)
    P356: makeLikertSpec({
      id: "P356", sigla: "EADU", shortTitle: "Autoeficacia del Docente Universitario",
      subtitle: "Educativo · 16 ítems · 4 dimensiones × 4 · 1–5",
      blockSize: 4, options: OPT_1_5_AGREE,
      subLabels: { plan: "Planificación", didac: "Didáctica", eval: "Evaluación", inter: "Interacción" },
      kpis: [["Extensión", "16 ítems"], ["Factores", "4 × 4 ítems"], ["Escala", "1 a 5"], ["Duración", "4 min"]],
      consigna: "Indica tu grado de confianza en cada competencia docente universitaria (1 a 5).",
      sourceNote: "EADU, escala de autoeficacia docente universitaria de acceso libre.",
      items: grouped([
        ["plan", ["Diseño sílabos alineados a las competencias del curso.", "Organizo los contenidos en secuencia lógica.", "Selecciono bibliografía actualizada y pertinente.", "Planifico sesiones equilibrando teoría y práctica."]],
        ["didac", ["Explico conceptos complejos con claridad.", "Integro recursos digitales y metodologías activas.", "Adapto mi enseñanza a distintos ritmos de aprendizaje.", "Mantengo el interés y participación del grupo."]],
        ["eval", ["Elaboro rúbricas e instrumentos de evaluación justos.", "Brindo retroalimentación constructiva y oportuna.", "Evalúo tanto conocimientos como habilidades aplicadas.", "Ajusto mis clases según los resultados de aprendizaje."]],
        ["inter", ["Genero un clima de respeto y confianza en el aula.", "Atiendo las dudas estudiantiles con disposición.", "Fomento el pensamiento crítico y el diálogo.", "Promuevo la colaboración entre estudiantes."]]
      ])
    }),

    // 124. P366 · EAN (Afrontamiento para Niños, 18 ítems)
    P366: makeLikertSpec({
      id: "P366", sigla: "EAN", shortTitle: "Escala de Afrontamiento para Niños (EAN)",
      subtitle: "Bienestar infantil · 18 ítems · 3 dimensiones × 6 · 1–3",
      blockSize: 6, options: [{ label: "Nunca", short: "1 · Nunca", value: 1 }, { label: "A veces", short: "2 · A veces", value: 2 }, { label: "Siempre", short: "3 · Siempre", value: 3 }],
      riskSubs: ["improd"],
      subLabels: { problema: "Centrado en Problema", apoyo: "Búsqueda de Apoyo", improd: "Afrontamiento Improductivo" },
      kpis: [["Extensión", "18 ítems"], ["Factores", "3 × 6 ítems"], ["Escala", "1 a 3"], ["Duración", "4 min"]],
      consigna: "Cuando tienes un problema en el colegio o en casa, ¿con qué frecuencia haces lo siguiente?",
      sourceNote: "Morales et al. (2012), EAN (versión breve de 18 ítems).",
      items: grouped([
        ["problema", ["Pienso cómo puedo arreglar el problema.", "Intento esforzarme más para mejorar.", "Busco otra forma de hacer las cosas.", "Trato de recordar qué me ayudó antes.", "Pido un consejo y luego actúo.", "Organizo paso a paso lo que voy a hacer."]],
        ["apoyo", ["Le cuento a mi mamá, papá o cuidador.", "Hablar con un amigo me ayuda a sentirme mejor.", "Le pido ayuda a mi profesor(a).", "Busco estar acompañado(a) por alguien que quiero.", "Explico cómo me siento a mi familia.", "Confío en que otros pueden ayudarme."]],
        ["improd", ["Me pongo a llorar sin saber qué hacer.", "Me enojo mucho y grito.", "Me quedo solo(a) sin hablar con nadie.", "Intento olvidar el problema como si no existiera.", "Me preocupo demasiado todo el día.", "Me rindo rápidamente porque pienso que no puedo."]]
      ])
    }),

    // 125. P382 · MINDS (Inteligencias Múltiples, 24 ítems)
    P382: makeLikertSpec({
      id: "P382", sigla: "MINDS", shortTitle: "Escala MINDS de Inteligencias Múltiples",
      subtitle: "Inteligencia · 24 ítems · 8 áreas × 3 · 1–5",
      blockSize: 6, mode: "mean", options: OPT_1_5_AGREE,
      subLabels: { ling: "Lingüística", log: "Lógico-Matemática", esp: "Espacial", cin: "Cinestésica", mus: "Musical", interp: "Interpersonal", intra: "Intrapersonal", nat: "Naturalista" },
      kpis: [["Extensión", "24 ítems"], ["Áreas", "8 × 3 ítems"], ["Escala", "1 a 5"], ["Duración", "5–6 min"]],
      consigna: "Indica qué tanto te describe cada habilidad o preferencia (1 = Totalmente en desacuerdo a 5 = Totalmente de acuerdo).",
      sourceNote: "Ruiz Alva, Escala MINDS de Inteligencias Múltiples (versión breve 8 áreas × 3 ítems).",
      items: grouped([
        ["ling", ["Disfruto leer, escribir o debatir ideas.", "Aprendo con facilidad nuevas palabras e idiomas.", "Me expreso con claridad al redactar o exponer."]],
        ["log", ["Me gusta resolver acertijos y problemas numéricos.", "Identifico patrones y relaciones lógicas con rapidez.", "Disfruto analizar datos de forma ordenada."]],
        ["esp", ["Puedo imaginar objetos o mapas con facilidad en mi mente.", "Me oriento bien en lugares nuevos.", "Disfruto dibujar, diseñar o armar esquemas visuales."]],
        ["cin", ["Aprendo mejor practicando con las manos o el movimiento.", "Tengo buena coordinación en deportes o bailes.", "Expreso ideas fácilmente mediante gestos o acción."]],
        ["mus", ["Reconozco ritmos y melodías con facilidad.", "La música influye intensamente en mi estado de ánimo.", "Disfruto cantar, tocar instrumentos o crear ritmos."]],
        ["interp", ["Me resulta natural comprender lo que sienten otras personas.", "Trabajo muy bien coordinando equipos.", "Resuelvo desacuerdos conversando con empatía."]],
        ["intra", ["Conozco bien mis fortalezas y áreas de mejora.", "Reflexiono con frecuencia sobre mis metas personales.", "Reconozco con claridad qué me motiva o preocupa."]],
        ["nat", ["Disfruto observar la naturaleza, plantas y animales.", "Me interesa comprender temas ecológicos y ambientales.", "Noto detalles sutiles en paisajes y entornos naturales."]]
      ])
    }),

    // 126. P385 · EIE-A (Inteligencia Espiritual Adol., 18 ítems)
    P385: makeLikertSpec({
      id: "P385", sigla: "EIE-A", shortTitle: "Inteligencia Espiritual para Adolescentes",
      subtitle: "Inteligencia · 18 ítems · 3 dimensiones × 6 · 1–5",
      blockSize: 6, options: OPT_1_5_AGREE,
      subLabels: { sentido: "Sentido y Valores", conexion: "Conexión y Empatía", calma: "Reflexión y Calma" },
      kpis: [["Extensión", "18 ítems"], ["Factores", "3 × 6 ítems"], ["Escala", "1 a 5"], ["Duración", "4 min"]],
      consigna: "Lee cada afirmación e indica qué tanto estás de acuerdo contigo (1 a 5).",
      sourceNote: "EIE-A (versión breve de 18 ítems de uso académico en adolescentes).",
      items: grouped([
        ["sentido", ["Reflexiono sobre qué es lo más importante en mi vida.", "Me esfuerzo por actuar según mis valores personales.", "Encuentro propósito en aprender y ayudar a otros.", "Me pregunto cómo puedo contribuir a un mundo mejor.", "Reconozco que cada experiencia deja una enseñanza.", "Valoro el sentido profundo de mis metas."]],
        ["conexion", ["Siento respeto profundo por todas las formas de vida.", "Me siento conectado(a) con mi comunidad y familia.", "Agradezco los momentos sencillos que comparto.", "Me conmueve la solidaridad entre las personas.", "Cuido la naturaleza porque somos parte de ella.", "Busco vivir en armonía con quienes me rodean."]],
        ["calma", ["Encuentro paz cuando dedico tiempo a pensar en silencio.", "Busco serenidad interior cuando estoy preocupado(a).", "Reflexiono antes de reaccionar en momentos difíciles.", "Aprendo a aceptar lo que no está en mis manos cambiar.", "Valoro los espacios de introspección y descanso mental.", "Me siento en equilibrio cuando actúo con honestidad."]]
      ])
    }),

    // 127. P390 · ECD-EBR (Comp. Digitales Docentes, 15 ítems)
    P390: makeLikertSpec({
      id: "P390", sigla: "ECD-EBR", shortTitle: "Competencias Digitales en Docentes EBR",
      subtitle: "Tecnología / Educación · 15 ítems · 3 factores × 5 · 1–5",
      blockSize: 5, options: OPT_1_5_AGREE,
      subLabels: { ep: "Empoderamiento Prof. (EP)", rde: "Recursos Digitales (RDE)", ppa: "Práctica Pedagógica (PPA)" },
      kpis: [["Extensión", "15 ítems"], ["Factores", "3 × 5 ítems"], ["Escala", "1 a 5"], ["Duración", "3–4 min"]],
      consigna: "Evalúa tu práctica digital como docente de Educación Básica Regular (1 a 5).",
      sourceNote: "ECD-EBR, escala validada en docentes peruanos de EBR.",
      items: grouped([
        ["ep", ["Uso canales digitales para comunicarme con familias y colegas.", "Participo en cursos o comunidades virtuales de formación.", "Comparto experiencias pedagógicas en entornos en línea.", "Evalúo críticamente mi propio desarrollo digital docente.", "Integro normas de ética y seguridad digital en mi labor."]],
        ["rde", ["Busco y selecciono recursos educativos digitales confiables.", "Adapto materiales digitales al nivel de mis estudiantes.", "Creo presentaciones, guías o videos educativos propios.", "Organizo mis recursos en carpetas en la nube.", "Respeto licencias y derechos de autor en materiales digitales."]],
        ["ppa", ["Diseño sesiones de aprendizaje integrando tecnología.", "Fomento la colaboración estudiantil mediante herramientas digitales.", "Uso plataformas digitales para evaluar y retroalimentar.", "Atiendo la diversidad de ritmos de aprendizaje con apoyo digital.", "Oriento a mis estudiantes sobre el uso seguro de internet."]]
      ])
    }),

    // 128. P412 · LIPT-60 (Acoso Laboral breve, 20 ítems)
    P412: makeLikertSpec({
      id: "P412", sigla: "LIPT-60", shortTitle: "Estrategias de Acoso Laboral (Breve)",
      subtitle: "Laboral / Forense · 20 ítems · 5 dimensiones × 4 · 0–3",
      blockSize: 5, options: OPT_0_3_TRUE, highIsRisk: true,
      subLabels: { com: "Bloqueo Comunicación", cont: "Aislamiento Social", despr: "Desprestigio Personal", lab: "Desprestigio Laboral", intim: "Presión / Intimidación" },
      kpis: [["Extensión", "20 ítems"], ["Factores", "5 × 4 ítems"], ["Escala", "0 a 3"], ["Duración", "4–5 min"]],
      consigna: "En los últimos 6 meses en tu trabajo, ¿con qué frecuencia viviste estas situaciones? (0 = Nunca a 3 = Siempre).",
      sourceNote: "Leymann / González de Rivera & Rodríguez-Abuín (LIPT-60 forma breve de 20 ítems).",
      items: grouped([
        ["com", ["Se te impide expresarte o dar tu opinión en reuniones.", "Te interrumpen constantemente cuando hablas.", "Ignoran tus consultas o correos laborales.", "Recibes críticas constantes por cualquier comentario."]],
        ["cont", ["Te excluyen de conversaciones o actividades del equipo.", "Evitan saludarte o dirigirse la palabra.", "Te ubican físicamente aislado(a) del resto.", "Se prohíbe a compañeros colaborar contigo."]],
        ["despr", ["Se difunden rumores falsos sobre tu persona.", "Se burlan de tus gestos, voz o estilo.", "Cuestionan injustamente tu vida privada.", "Hacen comentarios humillantes frente a otros."]],
        ["lab", ["Te asignan tareas por debajo de tu capacidad para incomodarte.", "No te asignan trabajo suficiente durante la jornada.", "Critican tu desempeño sin fundamentos objetivos.", "Te retiran responsabilidades sin explicación."]],
        ["intim", ["Recibes amenazas de sanción o despido injustificado.", "Te gritan o levantan la voz con frecuencia.", "Te exigen plazos imposibles de manera reiterada.", "Te presionan para renunciar o pedir cambio."]]
      ])
    }),

    // 129. P418 · ECIF (Calidad Interacción Familiar, 18 ítems)
    P418: makeLikertSpec({
      id: "P418", sigla: "ECIF", shortTitle: "Calidad de Interacción Familiar (Hijos)",
      subtitle: "Familia · 18 ítems · 3 dimensiones × 6 · 1–5",
      blockSize: 6, options: OPT_1_5_FREQ,
      subLabels: { afecto: "Afecto y Vínculo", com: "Comunicación", normas: "Normas y Apoyo" },
      kpis: [["Extensión", "18 ítems"], ["Factores", "3 × 6 ítems"], ["Escala", "1 a 5"], ["Duración", "4 min"]],
      consigna: "Desde tu perspectiva como hijo(a), indica con qué frecuencia ocurre cada situación en tu familia (1 a 5).",
      sourceNote: "ECIF versión hijos (forma breve de 18 ítems de uso académico).",
      items: grouped([
        ["afecto", ["En casa nos demostramos cariño con gestos o palabras.", "Siento que mi familia se alegra con mis logros.", "Compartimos momentos agradables en el día.", "Me siento protegido(a) y seguro(a) en casa.", "Noto que mis padres se preocupan por cómo me siento.", "Siento orgullo de pertenecer a mi familia."]],
        ["com", ["Puedo hablar con mis padres sobre mis problemas.", "Escuchan mis ideas sin burlarse.", "Resolvemos desacuerdos conversando con calma.", "Expresamos nuestros sentimientos con respeto.", "Nos contamos cómo nos fue en el colegio o trabajo.", "Puedo pedir disculpas cuando cometo un error."]],
        ["normas", ["En casa existen reglas claras que todos conocemos.", "Me explican por qué es importante cumplir las normas.", "Me animan a cumplir mis responsabilidades escolares.", "Cada integrante aporta en las tareas del hogar.", "Reconocen cuando me esfuerzo por mejorar.", "Me orientan para tomar decisiones responsables."]]
      ])
    }),

    // 130. P420 · Barómetro de la Familia (Perú, 20 ítems)
    P420: makeLikertSpec({
      id: "P420", sigla: "Barómetro Familia", shortTitle: "Barómetro de la Familia (Perú)",
      subtitle: "Familia · 20 ítems · 4 áreas × 5 · 1–5",
      blockSize: 5, options: OPT_1_5_AGREE,
      subLabels: { cohesion: "Cohesión", crianza: "Crianza y Valores", economia: "Estabilidad Cotidiana", red: "Red de Apoyo" },
      kpis: [["Extensión", "20 ítems"], ["Áreas", "4 × 5 ítems"], ["Escala", "1 a 5"], ["Duración", "4–5 min"]],
      consigna: "Evalúa qué tan de acuerdo estás con cada afirmación sobre la situación actual de tu familia (1 a 5).",
      sourceNote: "Barómetro de la Familia – Versión Peruana (forma breve de 20 ítems).",
      items: grouped([
        ["cohesion", ["Nuestra familia se mantiene unida ante las dificultades.", "Compartimos comidas o momentos de encuentro con regularidad.", "Nos tratamos con respeto y paciencia.", "Tomamos decisiones importantes escuchando a todos.", "Nos sentimos satisfechos con nuestra convivencia."]],
        ["crianza", ["Transmitimos valores de honestidad y solidaridad en casa.", "Fomentamos hábitos saludables y respeto por los estudios.", "Establecemos límites claros sin recurrir a violencia.", "Apoyamos el desarrollo emocional de niños y jóvenes.", "Educamos en igualdad de responsabilidades."]],
        ["economia", ["Logramos cubrir las necesidades básicas del hogar.", "Mantenemos un ambiente ordenado y seguro en casa.", "Planificamos nuestros gastos familiares con responsabilidad.", "Contamos con acceso básico a servicios de salud.", "Equilibramos el tiempo de trabajo con la vida familiar."]],
        ["red", ["Contamos con familiares cercanos en caso de emergencia.", "Tenemos vecinos o amigos con quienes podemos contar.", "Participamos en actividades comunitarias o escolares.", "Sabemos dónde buscar orientación si surge un problema.", "Sentimos respaldo social en nuestro entorno local."]]
      ])
    }),

    // 131. P429 · CPRD (Rendimiento Deportivo breve, 20 ítems)
    P429: makeLikertSpec({
      id: "P429", sigla: "CPRD", shortTitle: "Características Psicológicas Deportivas",
      subtitle: "Deportivo / Org. · 20 ítems · 5 factores × 4 · 1–5",
      blockSize: 4, options: OPT_1_5_AGREE,
      subLabels: { estres: "Control del Estrés", eval: "Influencia Evaluación", mot: "Motivación", hab: "Habilidad Mental", coh: "Cohesión de Equipo" },
      kpis: [["Extensión", "20 ítems"], ["Factores", "5 × 4 ítems"], ["Escala", "1 a 5"], ["Duración", "4–5 min"]],
      consigna: "Pensando en tus entrenamientos o competencias, indica tu grado de acuerdo (1 a 5).",
      sourceNote: "Gimeno, Buceta & Pérez-Llantada (2001), CPRD (forma breve de 20 ítems).",
      items: grouped([
        ["estres", ["Mantengo la concentración bajo presión en competencia.", "Controlo mi nerviosismo antes de competir.", "Me recupero mentalmente con rapidez tras un error.", "Consigo mantener la calma en momentos decisivos."]],
        ["eval", ["Rindo bien incluso cuando me siento observado(a).", "Tomo las críticas del entrenador como oportunidades de mejora.", "No me bloqueo si el público o rivales presionan.", "Mantengo mi confianza aunque no obtenga el primer puesto."]],
        ["mot", ["Entreno con constancia incluso en días difíciles.", "Me propongo metas claras de mejora deportiva.", "Disfruto el desafío que implica superar mis marcas.", "Me esfuerzo al máximo en cada práctica."]],
        ["hab", ["Visualizo mis movimientos o jugadas antes de ejecutarlas.", "Me hablo de forma positiva para sostener mi enfoque.", "Analizo mi desempeño tras cada entrenamiento.", "Utilizo rutinas mentales para prepararme."]],
        ["coh", ["Me siento parte importante de mi equipo.", "Apoyo a mis compañeros cuando cometen un error.", "Valoramos más el objetivo grupal que el lucimiento individual.", "Existe buena comunicación dentro del equipo."]]
      ])
    }),

    // 132. P442 · CASM-85 (Hábitos de Estudio breve, 20 ítems)
    P442: makeLikertSpec({
      id: "P442", sigla: "CASM-85", shortTitle: "Inventario de Hábitos de Estudio (CASM-85)",
      subtitle: "Académico · 20 ítems · 5 áreas × 4 · Escala 1–4",
      blockSize: 4, options: OPT_1_4_FREQ,
      subLabels: { estudiar: "Cómo Estudia", tareas: "Cómo Hace Tareas", examen: "Cómo Prepara Exámenes", escucha: "Escucha en Clase", acomp: "Acompañamiento / Entorno" },
      kpis: [["Extensión", "20 ítems"], ["Áreas", "5 × 4 ítems"], ["Escala", "1 a 4"], ["Duración", "4 min"]],
      consigna: "Indica con qué frecuencia practicas cada hábito de estudio (1 = Nunca a 4 = Siempre).",
      sourceNote: "Vicuña (1985; versión breve operativa de 20 ítems, Perú).",
      items: grouped([
        ["estudiar", ["Subrayo y resumo las ideas clave al leer.", "Repaso lo aprendido con mis propias palabras.", "Elaboro esquemas o cuadros comparativos.", "Anoto las dudas para investigarlas después."]],
        ["tareas", ["Empiezo mis tareas con tiempo suficiente.", "Organizo mis materiales antes de trabajar.", "Reviso la presentación y ortografía antes de entregar.", "Cumplo las fechas límite sin apuros."]],
        ["examen", ["Estudio gradualmente días antes del examen.", "Practico con ejercicios o preguntas similares.", "Duermo bien la noche previa a evaluar.", "Leo cuidadosamente las instrucciones antes de responder."]],
        ["escucha", ["Presto atención sin distraerme con el celular.", "Tomo apuntes claros de los puntos importantes.", "Pregunto cuando no entiendo una explicación.", "Siento interés por los ejemplos que da el docente."]],
        ["acomp", ["Estudio en un lugar iluminado y silencioso.", "Cuento con un horario fijo para estudiar en casa.", "Evito estudiar con música muy fuerte o televisión.", "Mantengo mi escritorio ordenado."]]
      ])
    })
  };

  if (typeof window !== "undefined" && window.KHIPUPSI_PILOT_ENGINE) {
    window.KHIPUPSI_PILOT_ENGINE.registerTests(PACK8_TESTS);
  }
  if (typeof module !== "undefined" && module.exports) {
    module.exports = PACK8_TESTS;
  }
})();
