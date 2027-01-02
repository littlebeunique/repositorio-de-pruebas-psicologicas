(function () {
  "use strict";

  // =========================================================================
  // KhipuPsi — Pack 4 de Pruebas Interactivas Piloto (solo rama prueba-piloto)
  // 20 instrumentos reales de acceso libre (tipoPermiso === "libre_directo"),
  // NO tamizajes (total acumulado: 46 pruebas piloto):
  //   27. P362 · SHS (Felicidad Subjetiva — 4 ítems, 1–7, 1 inv.)
  //   28. P432 · SPANE (Experiencias Positivas y Negativas — 12 ítems, 1–5)
  //   29. P360 · MLQ (Sentido de Vida Steger — 10 ítems, 1–7, 1 inv.)
  //   30. P074 · ER (Resiliencia Wagnild & Young — 25 ítems, 1–7, 2 fact.)
  //   31. P134 · WHOQOL-BREF (Calidad de Vida OMS — 26 ítems, 1–5, 4 dom., 3 inv.)
  //   32. P100 · FCS (Comunicación Familiar — 10 ítems, 1–5)
  //   33. P101 · FSS (Satisfacción Familiar — 10 ítems, 1–5)
  //   34. P185 · TCM (Compromiso Organizacional Meyer & Allen — 18 ítems, 1–7, 3 dim., 4 inv.)
  //   35. P198 · SLG (Satisfacción Laboral Genérica — 10 ítems, 1–5)
  //   36. P104 · EPA (Procrastinación Académica — 12 ítems, 1–5, 2 dim.)
  //   37. P057 · AIAS-4 (Actitudes hacia la IA — 4 ítems, 1–7)
  //   38. P064 · BJS (Escala Breve de Celos — 9 ítems, 1–5, 3 dim.)
  //   39. P264 · ITIS (Teorías Implícitas de la Inteligencia — 8 ítems, 1–6)
  //   40. P290 · ATQ (Temperamento Aproximación–Evitación — 12 ítems, 1–7)
  //   41. P421 · BES-9 (Empatía Básica Breve — 9 ítems, 1–5, 2 dim.)
  //   42. P423 · SCBCS (Compasión de Santa Clara Breve — 5 ítems, 1–7)
  //   43. P242 · ECT (Carga de Trabajo — 6 ítems, 1–5)
  //   44. P296 · AGPS (Metas de Progreso Académico — 5 ítems, 1–5)
  //   45. P300 · TVS (Viabilidad de Equipos de Trabajo — 4 ítems, 1–7)
  //   46. P299 · AGS (Determinación Académica / Academic Grit — 9 ítems, 1–5)
  // =========================================================================

  function clampPct(v) {
    return Math.max(0, Math.min(100, Math.round(v)));
  }

  function csvCell(value) {
    const s = String(value === null || value === undefined ? "" : value);
    return `"${s.replace(/"/g, '""')}"`;
  }

  const OPT_1_5_AGREE = [
    { label: "Totalmente en desacuerdo", short: "1 · Muy desac.", value: 1 },
    { label: "En desacuerdo", short: "2 · Desacuerdo", value: 2 },
    { label: "Ni de acuerdo ni en desacuerdo", short: "3 · Neutral", value: 3 },
    { label: "De acuerdo", short: "4 · De acuerdo", value: 4 },
    { label: "Totalmente de acuerdo", short: "5 · Muy acuerd.", value: 5 }
  ];

  const OPT_1_5_FREQ = [
    { label: "Nunca", short: "1 · Nunca", value: 1 },
    { label: "Rara vez / Pocas veces", short: "2 · Rara vez", value: 2 },
    { label: "A veces", short: "3 · A veces", value: 3 },
    { label: "Frecuentemente", short: "4 · Frecuente", value: 4 },
    { label: "Siempre / Muy frecuentemente", short: "5 · Siempre", value: 5 }
  ];

  const OPT_1_5_SAT = [
    { label: "Muy insatisfecho(a)", short: "1 · Muy insat.", value: 1 },
    { label: "Insatisfecho(a)", short: "2 · Insatisf.", value: 2 },
    { label: "Ni satisfecho(a) ni insatisfecho(a)", short: "3 · Neutral", value: 3 },
    { label: "Satisfecho(a)", short: "4 · Satisf.", value: 4 },
    { label: "Muy satisfecho(a)", short: "5 · Muy satisf.", value: 5 }
  ];

  const OPT_1_5_LIKE = [
    { label: "Nada parecido a mí", short: "1 · Nada", value: 1 },
    { label: "Poco parecido a mí", short: "2 · Poco", value: 2 },
    { label: "Algo parecido a mí", short: "3 · Algo", value: 3 },
    { label: "Bastante parecido a mí", short: "4 · Bastante", value: 4 },
    { label: "Muy parecido a mí", short: "5 · Muy", value: 5 }
  ];

  const OPT_1_6_AGREE = [
    { label: "Totalmente en desacuerdo", short: "1 · Total desac.", value: 1 },
    { label: "En desacuerdo", short: "2 · Desacuerdo", value: 2 },
    { label: "Algo en desacuerdo", short: "3 · Algo desac.", value: 3 },
    { label: "Algo de acuerdo", short: "4 · Algo acuerd.", value: 4 },
    { label: "De acuerdo", short: "5 · De acuerdo", value: 5 },
    { label: "Totalmente de acuerdo", short: "6 · Total acuerd.", value: 6 }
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

  const OPT_1_7_HAPPY = [
    { label: "1 · Nada / Muy infeliz", short: "1 · Nada", value: 1 },
    { label: "2 · Muy poco", short: "2 · Muy poco", value: 2 },
    { label: "3 · Poco", short: "3 · Poco", value: 3 },
    { label: "4 · Intermedio", short: "4 · Medio", value: 4 },
    { label: "5 · Bastante", short: "5 · Bastante", value: 5 },
    { label: "6 · Muy", short: "6 · Muy", value: 6 },
    { label: "7 · Completamente / Muy feliz", short: "7 · Máximo", value: 7 }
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

  /**
   * Factory compacto y estricto para pruebas Likert con 100% de compatibilidad
   * con renderTestRunner en app.js.
   */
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
            text: cfg.bandNote || `Puntaje obtenido en ${spec.shortTitle} (${useMean ? `media ${globalMean.toFixed(2)} / ${maxVal}.00` : `${total} / ${maxTotal}`}). Interpretar de forma dimensional y contextual.`
          };

      const subKeys = Object.keys(subLabels);
      const subscales = subKeys.map((key) => {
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
          refTitle: `Punto medio de la escala (${useMean ? ((minVal + maxVal) / 2).toFixed(1) : Math.round((sMin + sMax) / 2)})`,
          metaText: useMean ? `Suma ${sSum} / ${sMax}` : `Media ${sMean.toFixed(2)} / ${maxVal}.00`,
          level: lv.level,
          tone: lv.tone
        };
      });

      const heroValue = cfg.customHero
        ? cfg.customHero({ total, mean: globalMean, scoredItems })
        : useMean
          ? globalMean.toFixed(2)
          : String(total);
      const heroSub = cfg.heroSub || (useMean ? `Media ${cfg.sigla} (${minVal}–${maxVal})` : `Total ${cfg.sigla} (${minTotal}–${maxTotal})`);

      const secondaryCards = cfg.secondaryCards
        ? cfg.secondaryCards({ total, mean: globalMean, scoredItems, subscales })
        : [
            { title: "Puntaje total", valueText: `${total} / ${maxTotal}` },
            { title: "Media global", valueText: `${globalMean.toFixed(2)} / ${maxVal}.00` }
          ];

      const normTrack = cfg.noNormTrack
        ? null
        : {
            title: `${cfg.sigla} · Posición en la escala`,
            valueText: useMean ? `Media ${globalMean.toFixed(2)} / ${maxVal}.00` : `Total ${total} / ${maxTotal}`,
            posPct: totalPct,
            gradient: highIsRisk ? GRAD_HIGH_BAD : GRAD_LOW_HIGH,
            ticks: cfg.ticks || [
              `${useMean ? minVal : minTotal} · Bajo`,
              `${useMean ? ((minVal + maxVal) / 2).toFixed(1) : Math.round((minTotal + maxTotal) / 2)} · Medio`,
              `${useMean ? maxVal : maxTotal} · Alto`
            ]
          };

      const auditColumns = ["#", "Ítem", "Dimensión", "Resp.", "Clave", "Pto."];
      const auditRows = scoredItems.map((it) => ({
        num: it.num,
        text: it.text,
        group: it.subLabel,
        raw: String(it.raw),
        keyTag: it.reverse ? `Inverso (${revSum}−r)` : "Directo",
        isReverse: it.reverse,
        scored: String(it.scored)
      }));

      const slug = cfg.id.toLowerCase();
      return {
        total: useMean ? Number(globalMean.toFixed(2)) : total,
        heroValue,
        heroSub,
        totalBand,
        normTrack,
        subscaleHeading: cfg.subscaleHeading || `Perfil dimensional ${cfg.sigla}`,
        subscales,
        secondaryHeading: cfg.secondaryHeading || "Resumen psicométrico",
        secondaryCards,
        auditSummary: `${scoredItems.length} ítems · ${revSet.size ? `${revSet.size} invertidos (${revSum}−r)` : "Suma directa"}`,
        auditColumns,
        auditRows,
        scoredItems,
        buildReportText: (inst) => {
          const lines = [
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
          ];
          return lines.join("\n");
        },
        buildCsv: () => {
          const header = ["Item", "Dimension", "Texto", "Respuesta", "Invertido", "Puntaje"].map(csvCell).join(",");
          const rows = scoredItems.map((it) =>
            [it.num, it.subLabel, it.text, it.rawLabel, it.reverse ? "Sí" : "No", it.scored].map(csvCell).join(",")
          );
          return [header, ...rows].join("\n");
        },
        csvFilename: `khipupsi_${slug}.csv`,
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
  // DEFINICIÓN DE LAS 20 PRUEBAS DE PACK 4
  // =========================================================================
  const PACK4_TESTS = {
    // 27. P362 · SHS (Lyubomirsky & Lepper, 1999)
    P362: makeLikertSpec({
      id: "P362",
      sigla: "SHS",
      shortTitle: "Escala de Felicidad Subjetiva",
      subtitle: "Bienestar psicológico · 4 ítems · Escala 1–7 · 1 ítem inverso",
      mode: "mean",
      options: OPT_1_7_HAPPY,
      reverse: [4],
      subLabels: { felicidad: "Felicidad Subjetiva" },
      kpis: [["Extensión", "4 ítems"], ["Rango media", "1.00–7.00"], ["Clave inversa", "Ítem 4 (8−r)"], ["Duración", "1 min"]],
      consigna: "Para cada afirmación o pregunta, elige el punto de la escala de 1 a 7 que consideres más apropiado para describirte.",
      sourceNote: "Lyubomirsky & Lepper (1999). Uso libre para investigación; ítem 4 recodificado automáticamente (8 − r).",
      items: [
        ["En general, me considero una persona feliz.", "felicidad"],
        ["En comparación con la mayoría de mis pares, me considero más feliz.", "felicidad"],
        ["Algunas personas son generalmente muy felices. Disfrutan de la vida independientemente de lo que suceda. ¿En qué medida te describe esto?", "felicidad"],
        ["Algunas personas generalmente no son muy felices. Aunque no estén deprimidas, nunca parecen tan felices como podrían. ¿En qué medida te describe esto?", "felicidad"]
      ]
    }),

    // 28. P432 · SPANE (Diener et al., 2009)
    P432: (() => {
      const spec = makeLikertSpec({
        id: "P432",
        sigla: "SPANE",
        shortTitle: "Escala de Experiencias Positivas y Negativas",
        subtitle: "Bienestar afectivo · 12 ítems · Balance afectivo (−24 a +24)",
        options: OPT_1_5_FREQ,
        subLabels: { pos: "Afecto Positivo (SPANE-P)", neg: "Afecto Negativo (SPANE-N)" },
        riskSubs: ["neg"],
        kpis: [["Extensión", "12 ítems"], ["Subescalas", "6 Pos. · 6 Neg."], ["Balance", "−24 a +24"], ["Duración", "2–3 min"]],
        consigna: "Piensa en lo que has experimentado durante las últimas 4 semanas e indica con qué frecuencia sentiste cada emoción (1 = Nunca a 5 = Siempre).",
        sourceNote: "Diener et al. (2009). Escala de dominio público para investigación. Balance = SPANE-P − SPANE-N.",
        items: [
          ["Positivo(a)", "pos"], ["Negativo(a)", "neg"], ["Bien / Bueno(a)", "pos"], ["Mal / Malo(a)", "neg"],
          ["Agradable", "pos"], ["Desagradable", "neg"], ["Feliz", "pos"], ["Triste", "neg"],
          ["Asustado(a)", "neg"], ["Alegre", "pos"], ["Enojado(a)", "neg"], ["Contento(a)", "pos"]
        ]
      });
      const baseCompute = spec.compute;
      spec.compute = function (s, ans) {
        const p = baseCompute(s, ans);
        const spaneP = p.scoredItems.filter((i) => i.subscale === "pos").reduce((a, i) => a + i.scored, 0);
        const spaneN = p.scoredItems.filter((i) => i.subscale === "neg").reduce((a, i) => a + i.scored, 0);
        const balance = spaneP - spaneN;
        const pct = clampPct(((balance + 24) / 48) * 100);
        const tone = balance >= 6 ? "is-ok" : balance >= -5 ? "is-warn" : "is-danger";
        const label = balance >= 6 ? `Balance afectivo positivo (${balance >= 0 ? "+" : ""}${balance})` : balance >= -5 ? `Balance afectivo equilibrado (${balance >= 0 ? "+" : ""}${balance})` : `Predominio de afecto negativo (${balance})`;
        return {
          ...p,
          total: balance,
          heroValue: `${balance > 0 ? "+" : ""}${balance}`,
          heroSub: "Balance SPANE (−24 a +24)",
          totalBand: {
            label,
            tone,
            text: `Afecto positivo SPANE-P = ${spaneP}/30 y afecto negativo SPANE-N = ${spaneN}/30. El balance se obtiene restando SPANE-P − SPANE-N.`
          },
          normTrack: {
            title: "Balance afectivo SPANE (P − N)",
            valueText: `${balance > 0 ? "+" : ""}${balance} (P: ${spaneP} · N: ${spaneN})`,
            posPct: pct,
            gradient: GRAD_LOW_HIGH,
            ticks: ["−24 · Negativo", "0 · Equilibrio", "+24 · Positivo"]
          },
          secondaryCards: [
            { title: "SPANE-P (Positivo)", valueText: `${spaneP} / 30` },
            { title: "SPANE-N (Negativo)", valueText: `${spaneN} / 30` },
            { title: "Balance afectivo", valueText: `${balance > 0 ? "+" : ""}${balance}` }
          ]
        };
      };
      return spec;
    })(),

    // 29. P360 · MLQ (Steger et al., 2006)
    P360: makeLikertSpec({
      id: "P360",
      sigla: "MLQ",
      shortTitle: "Cuestionario de Sentido de Vida",
      subtitle: "Bienestar psicológico · 10 ítems · Presencia y Búsqueda · 1 inv.",
      options: OPT_1_7_AGREE,
      reverse: [9],
      noNormTrack: true,
      subLabels: { presencia: "Presencia de Sentido", busqueda: "Búsqueda de Sentido" },
      kpis: [["Extensión", "10 ítems"], ["Factores", "Presencia · Búsqueda"], ["Clave inversa", "Ítem 9 (8−r)"], ["Duración", "3 min"]],
      consigna: "Tómate un momento para pensar en qué hace que tu vida se sienta importante y responde de 1 (Totalmente en desacuerdo) a 7 (Totalmente de acuerdo).",
      sourceNote: "Steger, Frazier, Oishi & Kaler (2006). Uso libre para investigación; ítem 9 invertido automáticamente (8 − r).",
      bandNote: "Presencia y Búsqueda se interpretan como dos dimensiones independientes del sentido vital (no se recomienda sumarlas como índice único).",
      customHero: ({ scoredItems }) => {
        const pre = scoredItems.filter((i) => i.subscale === "presencia").reduce((a, i) => a + i.scored, 0);
        const bus = scoredItems.filter((i) => i.subscale === "busqueda").reduce((a, i) => a + i.scored, 0);
        return `${pre} · ${bus}`;
      },
      heroSub: "Presencia · Búsqueda (5–35)",
      items: [
        ["Comprendo el sentido de mi vida.", "presencia"],
        ["Busco algo que haga que mi vida se sienta significativa.", "busqueda"],
        ["Siempre estoy buscando el propósito de mi vida.", "busqueda"],
        ["Mi vida tiene un claro sentido de propósito.", "presencia"],
        ["Tengo una buena idea de lo que hace significativa a mi vida.", "presencia"],
        ["He descubierto un propósito de vida satisfactorio.", "presencia"],
        ["Siempre estoy buscando algo que haga mi vida significativa.", "busqueda"],
        ["Estoy buscando un propósito o misión para mi vida.", "busqueda"],
        ["Mi vida no tiene un propósito claro.", "presencia"],
        ["Estoy en la búsqueda del sentido de mi vida.", "busqueda"]
      ]
    }),

    // 30. P074 · ER (Wagnild & Young, 1993)
    P074: makeLikertSpec({
      id: "P074",
      sigla: "ER (W&Y)",
      shortTitle: "Escala de Resiliencia de Wagnild y Young",
      subtitle: "Bienestar psicológico · 25 ítems · Escala 1–7 · 2 factores",
      blockSize: 5,
      options: OPT_1_7_AGREE,
      subLabels: { competencia: "Competencia Personal", aceptacion: "Aceptación de Sí Mismo y la Vida" },
      kpis: [["Extensión", "25 ítems"], ["Rango", "25–175 pts"], ["Factores", "2 dimensiones"], ["Duración", "6–8 min"]],
      consigna: "Indica el grado de acuerdo con cada afirmación sobre cómo afrontas las dificultades, desde 1 (Totalmente en desacuerdo) hasta 7 (Totalmente de acuerdo).",
      sourceNote: "Wagnild & Young (1993). Uso académico/investigativo de acceso abierto; cortes clásicos: ≤120 baja, 121–145 moderada, ≥146 alta.",
      classify: ({ total }) =>
        total >= 146
          ? { label: "Resiliencia alta (146–175)", tone: "is-ok", text: "Recursos sólidos de competencia personal, perseverancia y aceptación ante la adversidad." }
          : total >= 121
            ? { label: "Resiliencia moderada (121–145)", tone: "is-ok", text: "Capacidad adaptativa funcional con áreas susceptibles de fortalecimiento." }
            : { label: "Resiliencia baja (25–120)", tone: "is-warn", text: "Menor percepción de recursos resilientes frente a eventos estresantes." },
      items: [
        ["Cuando planeo algo, lo realizo.", "competencia"],
        ["Generalmente me las arreglo de una manera u otra.", "competencia"],
        ["Dependo más de mí mismo(a) que de otras personas.", "competencia"],
        ["Es importante para mí mantenerme interesado(a) en las cosas.", "competencia"],
        ["Puedo estar solo(a) si tengo que hacerlo.", "competencia"],
        ["Me siento orgulloso(a) de haber logrado cosas en mi vida.", "competencia"],
        ["Usualmente veo las cosas a largo plazo.", "aceptacion"],
        ["Soy amigo(a) de mí mismo(a).", "aceptacion"],
        ["Siento que puedo manejar varias cosas al mismo tiempo.", "competencia"],
        ["Soy decidido(a).", "competencia"],
        ["Rara vez me pregunto cuál es la finalidad de todo.", "aceptacion"],
        ["Tomo las cosas una por una.", "aceptacion"],
        ["Puedo enfrentar las dificultades porque las he experimentado anteriormente.", "competencia"],
        ["Tengo autodisciplina.", "competencia"],
        ["Me mantengo interesado(a) en las cosas.", "competencia"],
        ["Por lo general encuentro algo de qué reírme.", "aceptacion"],
        ["El creer en mí mismo(a) me permite atravesar tiempos difíciles.", "competencia"],
        ["En una emergencia, soy una persona en quien se puede confiar.", "competencia"],
        ["Generalmente puedo ver una situación de varias maneras.", "competencia"],
        ["Algunas veces me obligo a hacer cosas aunque no quiera.", "competencia"],
        ["Mi vida tiene significado.", "aceptacion"],
        ["No me lamento por cosas que no puedo cambiar.", "aceptacion"],
        ["Cuando estoy en una situación difícil, generalmente encuentro una salida.", "competencia"],
        ["Tengo la energía suficiente para hacer lo que debo hacer.", "competencia"],
        ["Acepto que hay personas a las que yo no les agrado.", "aceptacion"]
      ]
    }),

    // 31. P134 · WHOQOL-BREF (OMS, 1996)
    P134: makeLikertSpec({
      id: "P134",
      sigla: "WHOQOL-BREF",
      shortTitle: "Calidad de Vida de la OMS (Breve)",
      subtitle: "Bienestar y salud · 26 ítems · 4 dominios · 3 inversos",
      blockSize: 5,
      options: [
        { label: "Muy mal / Nada / Muy insatisfecho(a)", short: "1 · Muy bajo", value: 1 },
        { label: "Un poco / Insatisfecho(a)", short: "2 · Bajo", value: 2 },
        { label: "Moderado / Normal", short: "3 · Medio", value: 3 },
        { label: "Bastante / Satisfecho(a)", short: "4 · Alto", value: 4 },
        { label: "Totalmente / Muy satisfecho(a)", short: "5 · Muy alto", value: 5 }
      ],
      reverse: [3, 4, 26],
      subLabels: {
        global: "Calidad de vida global",
        fisico: "Salud Física",
        psico: "Salud Psicológica",
        social: "Relaciones Sociales",
        entorno: "Entorno / Ambiente"
      },
      kpis: [["Extensión", "26 ítems"], ["Dominios", "4 + 2 globales"], ["Clave inversa", "Ítems 3, 4 y 26"], ["Duración", "7–10 min"]],
      consigna: "Piensa en tu vida durante las últimas dos semanas y selecciona la opción de 1 a 5 que mejor refleje tu experiencia.",
      sourceNote: "Organización Mundial de la Salud (OMS, 1996), instrumento público. Ítems 3, 4 y 26 recodificados automáticamente (6 − r).",
      items: [
        ["¿Cómo calificarías tu calidad de vida?", "global"],
        ["¿Qué tan satisfecho(a) estás con tu salud?", "global"],
        ["¿Hasta qué punto el dolor físico te impide hacer lo que necesitas?", "fisico"],
        ["¿Cuánto necesitas de tratamiento médico para funcionar en tu vida diaria?", "fisico"],
        ["¿Cuánto disfrutas de la vida?", "psico"],
        ["¿Hasta qué punto sientes que tu vida tiene sentido?", "psico"],
        ["¿Cuál es tu capacidad de concentración?", "psico"],
        ["¿Cuánta seguridad sientes en tu vida diaria?", "entorno"],
        ["¿Qué tan saludable es el ambiente físico a tu alrededor?", "entorno"],
        ["¿Tienes suficiente energía para tu vida diaria?", "fisico"],
        ["¿Eres capaz de aceptar tu apariencia física?", "psico"],
        ["¿Tienes suficiente dinero para cubrir tus necesidades?", "entorno"],
        ["¿Qué tan disponible tienes la información que necesitas en tu vida diaria?", "entorno"],
        ["¿Hasta qué punto tienes oportunidades de actividades de ocio?", "entorno"],
        ["¿Qué tan capaz eres de desplazarte de un lugar a otro?", "fisico"],
        ["¿Qué tan satisfecho(a) estás con tu sueño?", "fisico"],
        ["¿Qué tan satisfecho(a) estás con tu habilidad para realizar actividades diarias?", "fisico"],
        ["¿Qué tan satisfecho(a) estás con tu capacidad de trabajo?", "fisico"],
        ["¿Qué tan satisfecho(a) estás contigo mismo(a)?", "psico"],
        ["¿Qué tan satisfecho(a) estás con tus relaciones personales?", "social"],
        ["¿Qué tan satisfecho(a) estás con tu vida sexual?", "social"],
        ["¿Qué tan satisfecho(a) estás con el apoyo de tus amigos(as)?", "social"],
        ["¿Qué tan satisfecho(a) estás con las condiciones del lugar donde vives?", "entorno"],
        ["¿Qué tan satisfecho(a) estás con el acceso a servicios de salud?", "entorno"],
        ["¿Qué tan satisfecho(a) estás con tu transporte?", "entorno"],
        ["¿Con qué frecuencia tienes sentimientos negativos (tristeza, desesperanza, ansiedad)?", "psico"]
      ]
    }),

    // 32. P100 · FCS (Olson & Barnes, 2004)
    P100: makeLikertSpec({
      id: "P100",
      sigla: "FCS",
      shortTitle: "Escala de Comunicación Familiar",
      subtitle: "Familia · 10 ítems · Escala 1–5 · Total 10–50",
      options: OPT_1_5_AGREE,
      subLabels: { comunicacion: "Comunicación Familiar" },
      kpis: [["Extensión", "10 ítems"], ["Rango", "10–50 pts"], ["Clave inversa", "Ninguno"], ["Duración", "3 min"]],
      consigna: "Responde pensando en la comunicación habitual dentro de tu familia (1 = Totalmente en desacuerdo a 5 = Totalmente de acuerdo).",
      sourceNote: "Olson & Barnes (2004), escala de investigación sobre comunicación en el sistema familiar.",
      items: [
        ["Los miembros de mi familia están satisfechos con la forma en que nos comunicamos.", "comunicacion"],
        ["Los miembros de mi familia son muy buenos oyentes.", "comunicacion"],
        ["Los miembros de mi familia nos expresamos afecto entre nosotros.", "comunicacion"],
        ["Los miembros de mi familia somos capaces de pedirnos lo que queremos.", "comunicacion"],
        ["Los miembros de mi familia podemos discutir con calma nuestros problemas.", "comunicacion"],
        ["Los miembros de mi familia discutimos nuestras ideas y creencias con libertad.", "comunicacion"],
        ["Cuando preguntamos algo en casa, nos respondemos con honestidad.", "comunicacion"],
        ["Los miembros de mi familia tratamos de entender los sentimientos de los demás.", "comunicacion"],
        ["Cuando estamos molestos, raramente nos decimos cosas hirientes.", "comunicacion"],
        ["Los miembros de mi familia expresamos con claridad nuestros verdaderos sentimientos.", "comunicacion"]
      ]
    }),

    // 33. P101 · FSS (Olson, 2004)
    P101: makeLikertSpec({
      id: "P101",
      sigla: "FSS",
      shortTitle: "Escala de Satisfacción Familiar",
      subtitle: "Familia · 10 ítems · Escala 1–5 · Total 10–50",
      options: OPT_1_5_SAT,
      subLabels: { satisfaccion: "Satisfacción Familiar" },
      kpis: [["Extensión", "10 ítems"], ["Rango", "10–50 pts"], ["Clave inversa", "Ninguno"], ["Duración", "3 min"]],
      consigna: "Indica qué tan satisfecho(a) te sientes con cada aspecto de tu vida familiar actual (1 = Muy insatisfecho a 5 = Muy satisfecho).",
      sourceNote: "Olson (2004), módulo FACES-IV de uso investigativo.",
      items: [
        ["El grado de cercanía entre los miembros de tu familia.", "satisfaccion"],
        ["La capacidad de tu familia para afrontar el estrés.", "satisfaccion"],
        ["La capacidad de tu familia para ser flexible.", "satisfaccion"],
        ["La capacidad de tu familia para compartir experiencias positivas.", "satisfaccion"],
        ["La calidad de la comunicación entre los miembros de tu familia.", "satisfaccion"],
        ["La capacidad de tu familia para resolver conflictos.", "satisfaccion"],
        ["La cantidad de tiempo que pasan juntos como familia.", "satisfaccion"],
        ["La forma en que se discuten los problemas en tu familia.", "satisfaccion"],
        ["La equidad en la crítica o el reconocimiento en tu familia.", "satisfaccion"],
        ["La preocupación de unos por otros dentro de tu familia.", "satisfaccion"]
      ]
    }),

    // 34. P185 · TCM (Meyer & Allen, 1991/1993)
    P185: makeLikertSpec({
      id: "P185",
      sigla: "TCM",
      shortTitle: "Compromiso Organizacional (Meyer y Allen)",
      subtitle: "Organizacional · 18 ítems · 3 dimensiones · 4 ítems inversos",
      blockSize: 6,
      options: OPT_1_7_AGREE,
      reverse: [3, 4, 5, 13],
      mode: "mean",
      subLabels: { afectivo: "Compromiso Afectivo", continuidad: "Compromiso de Continuidad", normativo: "Compromiso Normativo" },
      kpis: [["Extensión", "18 ítems"], ["Dimensiones", "Afect. · Cont. · Norm."], ["Clave inversa", "4 ítems (3,4,5,13)"], ["Duración", "5–6 min"]],
      consigna: "Indica tu grado de acuerdo con cada afirmación sobre tu relación con la organización donde trabajas (1 a 7).",
      sourceNote: "Meyer, Allen & Smith (1993). Modelo tridimensional de uso académico; ítems 3, 4, 5 y 13 invertidos (8 − r).",
      items: [
        ["Sería muy feliz pasando el resto de mi carrera en esta organización.", "afectivo"],
        ["Realmente siento como si los problemas de esta organización fueran los míos.", "afectivo"],
        ["No siento un fuerte sentido de pertenencia hacia mi organización.", "afectivo"],
        ["No me siento emocionalmente vinculado(a) con esta organización.", "afectivo"],
        ["No me siento como «parte de la familia» en mi organización.", "afectivo"],
        ["Esta organización tiene un gran significado personal para mí.", "afectivo"],
        ["En este momento, permanecer en mi organización es tanto una necesidad como un deseo.", "continuidad"],
        ["Me resultaría muy difícil dejar mi organización ahora, incluso si quisiera.", "continuidad"],
        ["Gran parte de mi vida se vería afectada si decidiera dejar mi organización ahora.", "continuidad"],
        ["Siento que tengo muy pocas opciones para considerar dejar esta organización.", "continuidad"],
        ["Si no hubiera puesto tanto de mí en esta organización, consideraría trabajar en otro lugar.", "continuidad"],
        ["Una de las pocas consecuencias graves de dejar esta organización sería la escasez de alternativas.", "continuidad"],
        ["No siento ninguna obligación de permanecer con mi empleador actual.", "normativo"],
        ["Aunque fuera en mi beneficio, no siento que sería correcto dejar mi organización ahora.", "normativo"],
        ["Me sentiría culpable si dejara mi organización ahora.", "normativo"],
        ["Esta organización merece mi lealtad.", "normativo"],
        ["No dejaría mi organización ahora porque tengo un sentido de obligación con las personas de aquí.", "normativo"],
        ["Le debo mucho a mi organización.", "normativo"]
      ]
    }),

    // 35. P198 · SLG (MacDonald & MacIntyre, 1997)
    P198: makeLikertSpec({
      id: "P198",
      sigla: "SLG",
      shortTitle: "Escala de Satisfacción Laboral Genérica",
      subtitle: "Organizacional · 10 ítems · Escala 1–5 · Total 10–50",
      options: OPT_1_5_AGREE,
      subLabels: { satisfaccion: "Satisfacción Laboral" },
      kpis: [["Extensión", "10 ítems"], ["Rango", "10–50 pts"], ["Clave inversa", "Ninguno"], ["Duración", "2–3 min"]],
      consigna: "Indica tu grado de acuerdo con cada afirmación sobre tu trabajo actual (1 = Totalmente en desacuerdo a 5 = Totalmente de acuerdo).",
      sourceNote: "MacDonald & MacIntyre (1997). Escala pública para investigación laboral y organizacional.",
      items: [
        ["Recibo reconocimiento por un trabajo bien hecho.", "satisfaccion"],
        ["Me siento cerca de las personas en mi trabajo.", "satisfaccion"],
        ["Me siento bien trabajando para esta empresa/institución.", "satisfaccion"],
        ["Me siento seguro(a) en mi trabajo.", "satisfaccion"],
        ["Creo que la dirección se preocupa por mí.", "satisfaccion"],
        ["En general, creo que el trabajo es bueno para mi salud física.", "satisfaccion"],
        ["Mi salario es bueno.", "satisfaccion"],
        ["Todas mis habilidades y talentos se utilizan en el trabajo.", "satisfaccion"],
        ["Me llevo bien con mis supervisores.", "satisfaccion"],
        ["Me siento bien respecto a mi trabajo.", "satisfaccion"]
      ]
    }),

    // 36. P104 · EPA (Busko / Álvarez, Perú)
    P104: makeLikertSpec({
      id: "P104",
      sigla: "EPA",
      shortTitle: "Escala de Procrastinación Académica",
      subtitle: "Académico · 12 ítems · Autorregulación y Postergación",
      blockSize: 6,
      options: OPT_1_5_FREQ,
      reverse: [2, 3, 4, 5, 8, 9, 10, 11, 12],
      subLabels: { postergacion: "Postergación de Actividades", autorreg: "Déficit de Autorregulación" },
      highIsRisk: true,
      riskSubs: ["postergacion", "autorreg"],
      kpis: [["Extensión", "12 ítems"], ["Factores", "Posterg. · Autorreg."], ["Rango", "12–60 pts"], ["Duración", "3 min"]],
      consigna: "Indica con qué frecuencia ocurren estas conductas en tus estudios (1 = Nunca a 5 = Siempre). Mayor puntaje indica mayor tendencia a procrastinar.",
      sourceNote: "Busko (1998; adaptación peruana Álvarez, 2010 / Domínguez-Lara, 2016). Ítems de autorregulación recodificados para reflejar procrastinación total.",
      items: [
        ["Cuando tengo que hacer una tarea, normalmente la dejo para el último minuto.", "postergacion"],
        ["Generalmente me preparo por adelantado para los exámenes.", "autorreg"],
        ["Cuando tengo problemas para entender algo, inmediatamente trato de buscar ayuda.", "autorreg"],
        ["Asisto regularmente a clase.", "autorreg"],
        ["Trato de completar el trabajo asignado lo más pronto posible.", "autorreg"],
        ["Postergo los trabajos de los cursos que no me gustan.", "postergacion"],
        ["Postergo las lecturas de los cursos que no me gustan.", "postergacion"],
        ["Constantemente intento mejorar mis hábitos de estudio.", "autorreg"],
        ["Invierto el tiempo necesario en estudiar aun cuando el tema sea aburrido.", "autorreg"],
        ["Trato de motivarme para mantener mi ritmo de estudio.", "autorreg"],
        ["Trato de terminar mis trabajos importantes con tiempo de sobra.", "autorreg"],
        ["Me tomo el tiempo de revisar mis tareas antes de entregarlas.", "autorreg"]
      ]
    }),

    // 37. P057 · AIAS-4 (Grassini, 2023)
    P057: makeLikertSpec({
      id: "P057",
      sigla: "AIAS-4",
      shortTitle: "Actitudes hacia la Inteligencia Artificial",
      subtitle: "Tecnología / IA · 4 ítems · Escala 1–7 · Acceso libre",
      mode: "mean",
      options: OPT_1_7_AGREE,
      subLabels: { ia: "Actitud positiva hacia la IA" },
      kpis: [["Extensión", "4 ítems"], ["Rango media", "1.00–7.00"], ["Clave inversa", "Ninguno"], ["Duración", "1 min"]],
      consigna: "Indica tu grado de acuerdo con cada afirmación sobre la tecnología de inteligencia artificial (IA) desde 1 (Totalmente en desacuerdo) hasta 7 (Totalmente de acuerdo).",
      sourceNote: "Grassini (2023, AI Attitude Scale-4), escala abierta (CC-BY) adaptada en estudios de Perú.",
      items: [
        ["Creo que la IA mejorará mi vida.", "ia"],
        ["Creo que la IA mejorará mi trabajo o estudio.", "ia"],
        ["Creo que usaré la tecnología de IA en el futuro.", "ia"],
        ["Creo que la tecnología de IA es positiva para la humanidad.", "ia"]
      ]
    }),

    // 38. P064 · BJS (Buunk, 1997)
    P064: makeLikertSpec({
      id: "P064",
      sigla: "BJS",
      shortTitle: "Escala Breve de Celos",
      subtitle: "Pareja · 9 ítems · Reactivos, Preventivos y Ansiosos",
      blockSize: 3,
      options: OPT_1_5_FREQ,
      highIsRisk: true,
      subLabels: { reactivos: "Celos Reactivos", preventivos: "Celos Preventivos", ansiosos: "Celos Ansiosos" },
      kpis: [["Extensión", "9 ítems"], ["Subescalas", "3 × 3 ítems"], ["Rango", "9–45 pts"], ["Duración", "2–3 min"]],
      consigna: "Indica con qué frecuencia sentirías o harías cada situación dentro de una relación de pareja (1 = Nunca a 5 = Siempre).",
      sourceNote: "Buunk (1997; versión breve validada de acceso libre). 3 subescalas de 3 ítems cada una.",
      items: [
        ["¿Qué tan molesto(a) te sentirías si tu pareja coqueteara con otra persona?", "reactivos"],
        ["¿Qué tan molesto(a) te sentirías si tu pareja mostrara interés emocional por otra persona?", "reactivos"],
        ["¿Qué tan molesto(a) te sentirías si tu pareja saliera a solas con alguien del sexo opuesto/atractivo?", "reactivos"],
        ["Intento evitar que mi pareja pase demasiado tiempo con personas atractivas.", "preventivos"],
        ["Me molesta que mi pareja hable demasiado de otras personas.", "preventivos"],
        ["Pido explicaciones cuando mi pareja conversa mucho con alguien nuevo.", "preventivos"],
        ["Me preocupa que mi pareja se sienta atraída por alguien más.", "ansiosos"],
        ["Temo que otra persona pueda quitarme a mi pareja.", "ansiosos"],
        ["Me siento inseguro(a) pensando que mi pareja podría abandonarme por alguien más.", "ansiosos"]
      ]
    }),

    // 39. P264 · ITIS (Dweck, 1999)
    P264: makeLikertSpec({
      id: "P264",
      sigla: "ITIS",
      shortTitle: "Teorías Implícitas de la Inteligencia",
      subtitle: "Inteligencia · 8 ítems · Mentalidad fija vs de crecimiento",
      blockSize: 4,
      options: OPT_1_6_AGREE,
      reverse: [1, 2, 4, 6],
      mode: "mean",
      subLabels: { entidad: "Teoría de Entidad (fija, recod.)", incremental: "Teoría Incremental (crecimiento)" },
      kpis: [["Extensión", "8 ítems"], ["Factores", "Entidad · Incremental"], ["Clave inversa", "4 ítems (7−r)"], ["Duración", "2–3 min"]],
      consigna: "Indica tu grado de acuerdo con cada idea sobre la naturaleza de la inteligencia (1 = Totalmente en desacuerdo a 6 = Totalmente de acuerdo). Mayor media indica mentalidad más incremental.",
      sourceNote: "Dweck (1999). Ítems de entidad (1, 2, 4 y 6) recodificados (7 − r) para obtener el índice continuo hacia mentalidad de crecimiento.",
      items: [
        ["Tienes una cierta cantidad de inteligencia y no puedes hacer mucho para cambiarla.", "entidad"],
        ["Tu inteligencia es algo tuyo que no puedes cambiar demasiado.", "entidad"],
        ["No importa quién seas, puedes cambiar significativamente tu nivel de inteligencia.", "incremental"],
        ["Sinceramente, no puedes cambiar qué tan inteligente eres.", "entidad"],
        ["Siempre puedes cambiar sustancialmente qué tan inteligente eres.", "incremental"],
        ["Puedes aprender cosas nuevas, pero no puedes cambiar realmente tu inteligencia básica.", "entidad"],
        ["Sin importar cuánta inteligencia tengas, siempre puedes cambiarla bastante.", "incremental"],
        ["Puedes cambiar incluso tu nivel básico de inteligencia considerablemente.", "incremental"]
      ]
    }),

    // 40. P290 · ATQ (Elliot & Thrash, 2010)
    P290: makeLikertSpec({
      id: "P290",
      sigla: "ATQ",
      shortTitle: "Temperamento de Aproximación–Evitación",
      subtitle: "Personalidad · 12 ítems · 2 dimensiones · Escala 1–7",
      blockSize: 6,
      options: OPT_1_7_AGREE,
      noNormTrack: true,
      mode: "mean",
      subLabels: { aprox: "Aproximación", evit: "Evitación" },
      riskSubs: ["evit"],
      kpis: [["Extensión", "12 ítems"], ["Factores", "Aprox. (6) · Evit. (6)"], ["Escala", "1 a 7"], ["Duración", "3 min"]],
      consigna: "Indica tu grado de acuerdo con cada afirmación sobre tu estilo temperamental general (1 = Totalmente en desacuerdo a 7 = Totalmente de acuerdo).",
      sourceNote: "Elliot & Thrash (2010). Aproximación y Evitación se interpretan como dos ejes independientes (sin puntaje total único).",
      customHero: ({ scoredItems }) => {
        const a = scoredItems.filter((i) => i.subscale === "aprox").reduce((x, i) => x + i.scored, 0) / 6;
        const e = scoredItems.filter((i) => i.subscale === "evit").reduce((x, i) => x + i.scored, 0) / 6;
        return `${a.toFixed(1)} · ${e.toFixed(1)}`;
      },
      heroSub: "Aprox. · Evit. (1–7)",
      items: [
        ["Cuando veo una oportunidad de algo que me gusta, me emociono enseguida.", "aprox"],
        ["Me siento fácilmente activado(a) o entusiasmado(a) ante cosas buenas.", "aprox"],
        ["Me describo como una persona enérgica y entusiasta.", "aprox"],
        ["Pensar en las cosas que realmente quiero me llena de energía.", "aprox"],
        ["Cuando quiero algo, pongo todo mi esfuerzo en conseguirlo.", "aprox"],
        ["Si pienso que algo bueno está por ocurrir, me siento muy motivado(a).", "aprox"],
        ["A menudo me siento ansioso(a) o nervioso(a) ante posibles errores.", "evit"],
        ["Me cuesta dejar de preocuparme cuando algo puede salir mal.", "evit"],
        ["Me afecto con facilidad cuando recibo críticas o desaprobación.", "evit"],
        ["Suelo estar alerta ante amenazas o consecuencias negativas.", "evit"],
        ["Los eventos negativos tienden a desanimarme por bastante tiempo.", "evit"],
        ["Me inquieta mucho la posibilidad de fracasar en algo importante.", "evit"]
      ]
    }),

    // 41. P421 · BES-9 (Jolliffe & Farrington / Merino-Soto, Perú)
    P421: makeLikertSpec({
      id: "P421",
      sigla: "BES-9",
      shortTitle: "Escala Básica de Empatía (Breve)",
      subtitle: "Personalidad · 9 ítems · Empatía Cognitiva y Afectiva",
      blockSize: 5,
      options: OPT_1_5_AGREE,
      subLabels: { cognitiva: "Empatía Cognitiva", afectiva: "Empatía Afectiva" },
      kpis: [["Extensión", "9 ítems"], ["Dimensiones", "Cognitiva · Afectiva"], ["Rango", "9–45 pts"], ["Duración", "2–3 min"]],
      consigna: "Indica tu grado de acuerdo con cada afirmación sobre cómo comprendes y sientes las emociones de otras personas (1 a 5).",
      sourceNote: "Jolliffe & Farrington (2006; versión breve BES-9 de 9 ítems en Perú). Uso libre para investigación.",
      items: [
        ["Puedo darme cuenta de cuándo mis amigos(as) están asustados(as).", "cognitiva"],
        ["Suelo comprender los sentimientos de las demás personas con facilidad.", "cognitiva"],
        ["Cuando alguien está triste, habitualmente entiendo por qué se siente así.", "cognitiva"],
        ["Puedo notar cuándo alguien intenta ocultar sus verdaderos sentimientos.", "cognitiva"],
        ["Puedo ponerme fácilmente en el lugar de otra persona.", "cognitiva"],
        ["Después de estar con un(a) amigo(a) triste, yo también me siento triste.", "afectiva"],
        ["Los sentimientos de los demás me afectan con facilidad.", "afectiva"],
        ["Me pongo nervioso(a) cuando las personas a mi alrededor se ponen nerviosas.", "afectiva"],
        ["Suelo sentirme alegre cuando comparto tiempo con personas felices.", "afectiva"]
      ]
    }),

    // 42. P423 · SCBCS (Hwang et al., 2008)
    P423: makeLikertSpec({
      id: "P423",
      sigla: "SCBCS",
      shortTitle: "Escala Breve de Compasión de Santa Clara",
      subtitle: "Personalidad · 5 ítems · Escala 1–7 · Total 5–35",
      options: OPT_1_7_AGREE,
      subLabels: { compasion: "Compasión hacia los demás" },
      kpis: [["Extensión", "5 ítems"], ["Rango", "5–35 pts"], ["Clave inversa", "Ninguno"], ["Duración", "1–2 min"]],
      consigna: "Indica en qué medida cada afirmación describe tu disposición habitual hacia el sufrimiento de otras personas (1 a 7).",
      sourceNote: "Hwang, Plante & Lackey (2008), escala pública para investigación.",
      items: [
        ["Cuando escucho acerca de personas que pasan por momentos difíciles, siento una gran compasión por ellas.", "compasion"],
        ["Siento un fuerte deseo de ayudar a las personas desconocidas cuando veo que sufren.", "compasion"],
        ["Me conmueve profundamente ver a alguien en una situación de necesidad.", "compasion"],
        ["Prefiero ayudar a los demás en lugar de pensar únicamente en mí mismo(a).", "compasion"],
        ["Me siento tierno(a) y solidario(a) hacia quienes enfrentan dificultades en su vida.", "compasion"]
      ]
    }),

    // 43. P242 · ECT (Carga de Trabajo)
    P242: makeLikertSpec({
      id: "P242",
      sigla: "ECT",
      shortTitle: "Escala de Carga de Trabajo",
      subtitle: "Organizacional · 6 ítems · Escala 1–5 · Total 6–30",
      options: OPT_1_5_FREQ,
      highIsRisk: true,
      subLabels: { carga: "Carga de Trabajo Percibida" },
      kpis: [["Extensión", "6 ítems"], ["Rango", "6–30 pts"], ["Clave inversa", "Ninguno"], ["Duración", "2 min"]],
      consigna: "Indica con qué frecuencia ocurren las siguientes demandas en tu trabajo actual (1 = Nunca a 5 = Siempre).",
      sourceNote: "Versión breve de Carga de Trabajo (adaptación organizacional Perú).",
      items: [
        ["¿Con qué frecuencia tienes que trabajar muy rápido?", "carga"],
        ["¿Con qué frecuencia tienes que trabajar muy duro?", "carga"],
        ["¿Con qué frecuencia te dejan poco tiempo para hacer tus tareas?", "carga"],
        ["¿Con qué frecuencia tienes más trabajo del que puedes hacer bien?", "carga"],
        ["¿Con qué frecuencia hay una gran cantidad de trabajo pendiente?", "carga"],
        ["¿Con qué frecuencia sientes que las exigencias superan tu jornada habitual?", "carga"]
      ]
    }),

    // 44. P296 · AGPS (Metas de Progreso Académico)
    P296: makeLikertSpec({
      id: "P296",
      sigla: "AGPS",
      shortTitle: "Escala de Metas de Progreso Académico",
      subtitle: "Académico · 5 ítems · Escala 1–5 · Total 5–25",
      options: OPT_1_5_AGREE,
      subLabels: { metas: "Progreso Académico" },
      kpis: [["Extensión", "5 ítems"], ["Rango", "5–25 pts"], ["Clave inversa", "Ninguno"], ["Duración", "1–2 min"]],
      consigna: "Indica tu grado de acuerdo con cada afirmación respecto al avance hacia tus metas académicas (1 a 5).",
      sourceNote: "Escala abierta de evaluación de metas y progreso académico en universitarios.",
      items: [
        ["Siento que estoy avanzando de manera constante hacia mis metas académicas.", "metas"],
        ["Estoy satisfecho(a) con el progreso que he logrado en mis cursos este ciclo.", "metas"],
        ["Tengo claro qué pasos concretos debo dar para cumplir mis objetivos de estudio.", "metas"],
        ["Considero que mis esfuerzos académicos están dando los resultados esperados.", "metas"],
        ["Me mantengo enfocado(a) en superar mis propios resultados académicos anteriores.", "metas"]
      ]
    }),

    // 45. P300 · TVS (Viabilidad de Equipos de Trabajo)
    P300: makeLikertSpec({
      id: "P300",
      sigla: "TVS",
      shortTitle: "Escala de Viabilidad de Equipos de Trabajo",
      subtitle: "Organizacional · 4 ítems · Escala 1–7 · Media 1–7",
      mode: "mean",
      options: OPT_1_7_AGREE,
      subLabels: { viabilidad: "Viabilidad del Equipo" },
      kpis: [["Extensión", "4 ítems"], ["Rango media", "1.00–7.00"], ["Clave inversa", "Ninguno"], ["Duración", "1 min"]],
      consigna: "Responde pensando en tu equipo de trabajo actual (1 = Totalmente en desacuerdo a 7 = Totalmente de acuerdo).",
      sourceNote: "Escala breve de viabilidad de equipos (uso libre en investigación organizacional).",
      items: [
        ["Como equipo, deberíamos seguir trabajando juntos en futuros proyectos.", "viabilidad"],
        ["Las personas de este equipo trabajan bien unas con otras.", "viabilidad"],
        ["Me gustaría volver a formar parte de este equipo en el futuro.", "viabilidad"],
        ["Este equipo tiene la capacidad de adaptarse y seguir funcionando con éxito.", "viabilidad"]
      ]
    }),

    // 46. P299 · AGS (Academic Grit Scale, Perú)
    P299: makeLikertSpec({
      id: "P299",
      sigla: "AGS",
      shortTitle: "Escala de Determinación Académica (AGS)",
      subtitle: "Académico · 9 ítems · Escala 1–5 · Media 1–5",
      mode: "mean",
      options: OPT_1_5_LIKE,
      subLabels: { grit: "Determinación Académica" },
      kpis: [["Extensión", "9 ítems"], ["Rango media", "1.00–5.00"], ["Versión", "9 ítems (Perú)"], ["Duración", "2–3 min"]],
      consigna: "Indica qué tanto se parece cada afirmación a tu forma de estudiar y persistir ante retos académicos (1 = Nada parecido a mí a 5 = Muy parecido a mí).",
      sourceNote: "Clark & Malecki (2019; versión peruana de 9 ítems validada en universitarios).",
      items: [
        ["Me esfuerzo al máximo en mis estudios incluso cuando las tareas son difíciles.", "grit"],
        ["Termino lo que empiezo en mis cursos aunque tome mucho tiempo.", "grit"],
        ["No me rindo fácilmente cuando obtengo una mala calificación.", "grit"],
        ["Mantengo mi interés por mis metas académicas durante todo el ciclo.", "grit"],
        ["Soy constante estudiando, incluso cuando tengo otras distracciones.", "grit"],
        ["Los obstáculos en mis estudios me motivan a intentarlo con más esfuerzo.", "grit"],
        ["Me considero una persona dedicada y trabajadora en el ámbito académico.", "grit"],
        ["Sigo adelante con mis proyectos de estudio a pesar de los contratiempos.", "grit"],
        ["Estoy comprometido(a) con alcanzar mis objetivos académicos a largo plazo.", "grit"]
      ]
    })
  };

  if (typeof window !== "undefined" && window.KHIPUPSI_PILOT_ENGINE) {
    window.KHIPUPSI_PILOT_ENGINE.registerTests(PACK4_TESTS);
  }
  if (typeof module !== "undefined" && module.exports) {
    module.exports = PACK4_TESTS;
  }
})();
