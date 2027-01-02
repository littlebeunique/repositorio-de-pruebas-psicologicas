(function () {
  "use strict";

  // =========================================================================
  // KhipuPsi — Pack 2 de Pruebas Interactivas Piloto (solo rama prueba-piloto)
  // 10 instrumentos reales de acceso libre (tipoPermiso === "libre_directo"),
  // multidimensionales y NO tamizajes (total acumulado: 16 pruebas piloto):
  //   7.  P047 · TMMS-24 (Inteligencia Emocional — 24 ítems, 3 subescalas)
  //   8.  P162 · AQ Buss-Perry (Agresión — 29 ítems, 4 subescalas, 2 inversos)
  //   9.  P080 · DERS-18 (Regulación Emocional — 18 ítems, 6 subescalas, 3 inversos)
  //   10. P188 · SCS-SF (Autocompasión Breve — 12 ítems, 6 facetas, 6 inversos)
  //   11. P050 · MHC-SF (Continuo Salud Mental Keyes — 14 ítems, 3 ejes + Florecimiento)
  //   12. P158 · MSPSS (Apoyo Social Percibido — 12 ítems, 1–7, 3 fuentes)
  //   13. P252 · ERQ (Autorregulación Emocional Gross & John — 10 ítems, 1–7, 2 ejes)
  //   14. P041 · EAR / RSES (Autoestima de Rosenberg — 10 ítems, 1–4, 5 inversos)
  //   15. P449 · CFI (Flexibilidad Cognitiva — 20 ítems, 1–7, 2 factores, 6 inversos)
  //   16. P117 · Grit-O (Escala Grit Duckworth — 12 ítems, 1–5, 2 subescalas, 6 inversos)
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
    { label: "Muy en desacuerdo", short: "2 · Muy desac.", value: 2 },
    { label: "Algo en desacuerdo", short: "3 · Algo desac.", value: 3 },
    { label: "Ni de acuerdo ni en desacuerdo", short: "4 · Neutral", value: 4 },
    { label: "Algo de acuerdo", short: "5 · Algo acuerd.", value: 5 },
    { label: "Muy de acuerdo", short: "6 · Muy acuerd.", value: 6 },
    { label: "Totalmente de acuerdo", short: "7 · Total acuerd.", value: 7 }
  ];

  // -------------------------------------------------------------------------
  // 7. P047 · TMMS-24 (Salovey et al., 1995; Fernández-Berrocal et al., 2004)
  // -------------------------------------------------------------------------
  const TMMS_OPTIONS = [
    { label: "Nada de acuerdo", short: "1 · Nada", value: 1 },
    { label: "Algo de acuerdo", short: "2 · Algo", value: 2 },
    { label: "Bastante de acuerdo", short: "3 · Bastante", value: 3 },
    { label: "Muy de acuerdo", short: "4 · Muy", value: 4 },
    { label: "Totalmente de acuerdo", short: "5 · Totalmente", value: 5 }
  ];

  const TMMS_ITEMS = [
    { num: 1, text: "Presto mucha atención a los sentimientos.", subscale: "atencion" },
    { num: 2, text: "Normalmente me preocupo mucho por lo que siento.", subscale: "atencion" },
    { num: 3, text: "Normalmente dedico tiempo a pensar en mis emociones.", subscale: "atencion" },
    { num: 4, text: "Pienso que merece la pena prestar atención a mis emociones y estado de ánimo.", subscale: "atencion" },
    { num: 5, text: "Dejo que mis sentimientos afecten a mis pensamientos.", subscale: "atencion" },
    { num: 6, text: "Pienso en mi estado de ánimo constantemente.", subscale: "atencion" },
    { num: 7, text: "A menudo pienso en mis sentimientos.", subscale: "atencion" },
    { num: 8, text: "Presto mucha atención a cómo me siento.", subscale: "atencion" },
    { num: 9, text: "Tengo claros mis sentimientos.", subscale: "claridad" },
    { num: 10, text: "Frecuentemente puedo definir mis sentimientos.", subscale: "claridad" },
    { num: 11, text: "Casi siempre sé cómo me siento.", subscale: "claridad" },
    { num: 12, text: "Normalmente conozco mis sentimientos sobre las personas.", subscale: "claridad" },
    { num: 13, text: "A menudo me doy cuenta de mis sentimientos en diferentes situaciones.", subscale: "claridad" },
    { num: 14, text: "Siempre puedo decir cómo me siento.", subscale: "claridad" },
    { num: 15, text: "A veces puedo decir cuáles son mis emociones.", subscale: "claridad" },
    { num: 16, text: "Puedo llegar a comprender mis sentimientos.", subscale: "claridad" },
    { num: 17, text: "Aunque a veces me siento triste, suelo tener una visión optimista.", subscale: "reparacion" },
    { num: 18, text: "Aunque me sienta mal, procuro pensar en cosas agradables.", subscale: "reparacion" },
    { num: 19, text: "Cuando estoy triste, pienso en todos los placeres de la vida.", subscale: "reparacion" },
    { num: 20, text: "Intento tener pensamientos positivos aunque me sienta mal.", subscale: "reparacion" },
    { num: 21, text: "Si doy demasiadas vueltas a las cosas, complicándolas, trato de calmarme.", subscale: "reparacion" },
    { num: 22, text: "Me preocupo por tener un buen estado de ánimo.", subscale: "reparacion" },
    { num: 23, text: "Tengo mucha energía cuando me siento feliz.", subscale: "reparacion" },
    { num: 24, text: "Cuando estoy enfadado(a) o molesto(a), intento cambiar mi estado de ánimo.", subscale: "reparacion" }
  ];

  function computeTmms24(spec, rawAnswers) {
    const subMap = { atencion: "Atención", claridad: "Claridad", reparacion: "Reparación" };
    const scoredItems = spec.items.map((item, idx) => {
      const raw = Number(rawAnswers[idx]) || 1;
      const opt = spec.options.find((o) => o.value === raw);
      return { ...item, raw, scored: raw, rawLabel: opt ? opt.label : String(raw) };
    });

    const att = scoredItems.filter((i) => i.subscale === "atencion").reduce((a, i) => a + i.scored, 0);
    const cla = scoredItems.filter((i) => i.subscale === "claridad").reduce((a, i) => a + i.scored, 0);
    const rep = scoredItems.filter((i) => i.subscale === "reparacion").reduce((a, i) => a + i.scored, 0);

    // Atención tiene curva en U invertida (Fernández-Berrocal: escasa <22, adecuada 22-33/25-35, excesiva >33/35)
    const attBand =
      att <= 21
        ? { level: "Escasa", tone: "is-warn" }
        : att >= 35
          ? { level: "Excesiva", tone: "is-danger" }
          : { level: "Adecuada", tone: "is-ok" };
    const claBand =
      cla <= 23
        ? { level: "Debe mejorar", tone: "is-warn" }
        : cla >= 35
          ? { level: "Excelente", tone: "is-ok" }
          : { level: "Adecuada", tone: "is-ok" };
    const repBand =
      rep <= 23
        ? { level: "Debe mejorar", tone: "is-warn" }
        : rep >= 35
          ? { level: "Excelente", tone: "is-ok" }
          : { level: "Adecuada", tone: "is-ok" };

    const subscales = [
      {
        key: "atencion",
        label: "Atención Emocional (ítems 1–8)",
        score: att,
        min: 8,
        max: 40,
        scoreText: `${att} / 40`,
        pct: Math.round(((att - 8) / 32) * 100),
        refPct: Math.round(((28 - 8) / 32) * 100),
        refTitle: "Zona óptima referencial (H: 22–32 · M: 25–35)",
        metaText:
          "Grado en que se presta atención a los sentimientos. Atención excesiva puede asociarse a rumiación (Baremos ref.: H 22–32 · M 25–35 adecuada).",
        level: attBand.level,
        tone: attBand.tone
      },
      {
        key: "claridad",
        label: "Claridad de Sentimientos (ítems 9–16)",
        score: cla,
        min: 8,
        max: 40,
        scoreText: `${cla} / 40`,
        pct: Math.round(((cla - 8) / 32) * 100),
        refPct: Math.round(((29 - 8) / 32) * 100),
        refTitle: "Zona adecuada (H: 26–35 · M: 24–34)",
        metaText:
          "Capacidad percibida para identificar, nombrar y comprender con nitidez los propios estados emocionales (Excelente ≥ 35–36).",
        level: claBand.level,
        tone: claBand.tone
      },
      {
        key: "reparacion",
        label: "Reparación Emocional (ítems 17–24)",
        score: rep,
        min: 8,
        max: 40,
        scoreText: `${rep} / 40`,
        pct: Math.round(((rep - 8) / 32) * 100),
        refPct: Math.round(((29 - 8) / 32) * 100),
        refTitle: "Zona adecuada (H/M: 24–35)",
        metaText:
          "Capacidad percibida para regular estados emocionales negativos y prolongar los positivos de forma adaptativa (Excelente ≥ 35–36).",
        level: repBand.level,
        tone: repBand.tone
      }
    ];

    const issues = subscales.filter((s) => s.tone !== "is-ok");
    const totalBand =
      issues.length === 0
        ? {
            label: "Perfil de Inteligencia Emocional equilibrado",
            tone: "is-ok",
            text: "Las 3 dimensiones (Atención, Claridad y Reparación) se sitúan en rango adecuado o excelente. Según Fernández-Berrocal et al. (2004), las 3 dimensiones no se suman en un puntaje único porque Atención funciona de manera curvilínea."
          }
        : {
            label: `Áreas de ajuste identificadas: ${issues.map((s) => subMap[s.key]).join(", ")}`,
            tone: issues.some((s) => s.tone === "is-danger") ? "is-danger" : "is-warn",
            text: "El TMMS-24 se interpreta por perfil de 3 ejes independientes (sin suma global). Revisa las dimensiones señaladas y contrasta con baremos diferenciados por sexo (Hombres/Mujeres)."
          };

    return {
      total: null,
      att,
      cla,
      rep,
      heroValue: `${att}·${cla}·${rep}`,
      heroSub: "At · Cl · Rep (8–40)",
      totalBand,
      normTrack: null,
      subscaleHeading: "Perfil de 3 dimensiones de Inteligencia Emocional Percibida (8–40 pts c/u)",
      subscales,
      secondaryHeading: "Baremos de referencia Fernández-Berrocal et al. (2004) por sexo",
      secondaryCards: [
        { title: "Atención adecuada", valueText: "H: 22–32 · M: 25–35" },
        { title: "Claridad adecuada / exc.", valueText: "H: ≥26 · M: ≥24" },
        { title: "Reparación adecuada / exc.", valueText: "H/M: ≥24 (Exc. ≥35)" }
      ],
      auditSummary: "Ver tabla de auditoría de corrección (24 ítems · puntuación directa 1–5)",
      auditColumns: ["#", "Ítem", "Dimensión", "Resp.", "Clave", "Pto."],
      auditRows: scoredItems.map((it) => ({
        num: it.num,
        text: it.text,
        group: subMap[it.subscale],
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
          `Perfil TMMS-24 (3 ejes independientes, 8–40 pts c/u):`,
          `- Atención Emocional: ${att} / 40 [${attBand.level}]`,
          `- Claridad de Sentimientos: ${cla} / 40 [${claBand.level}]`,
          `- Reparación Emocional: ${rep} / 40 [${repBand.level}]`,
          "",
          "Nota metodológica: Siguiendo a Fernández-Berrocal et al. (2004), no se calcula puntaje total único. Contrastar con baremos por sexo.",
          "Nota ética: Resultado orientativo calculado localmente sin persistencia de datos."
        ].join("\n");
      },
      buildCsv() {
        const header = "item,dimension,respuesta_1a5,etiqueta_respuesta,puntaje";
        const rows = scoredItems.map((it) => [it.num, it.subscale, it.raw, csvCell(it.rawLabel), it.scored].join(","));
        return [header, ...rows].join("\n");
      },
      csvFilename: "KhipuPsi_TMMS24_respuestas.csv",
      pdfFilename: "KhipuPsi_Informe_TMMS24_PDF.html"
    };
  }

  // -------------------------------------------------------------------------
  // 8. P162 · AQ (Buss & Perry, 1992; Andreu et al., 2002; Matalinares Perú)
  // 29 ítems, 1–5, 2 ítems inversos (9 y 16 -> 6 - r), 4 subescalas
  // -------------------------------------------------------------------------
  const AQ_OPTIONS = [
    { label: "Completamente falso para mí", short: "1 · Muy falso", value: 1 },
    { label: "Bastante falso para mí", short: "2 · Falso", value: 2 },
    { label: "Ni verdadero ni falso", short: "3 · Neutral", value: 3 },
    { label: "Bastante verdadero para mí", short: "4 · Verdadero", value: 4 },
    { label: "Completamente verdadero para mí", short: "5 · Muy verd.", value: 5 }
  ];

  const AQ_SUBSCALES = [
    {
      key: "pa",
      label: "Agresión Física (9 ítems)",
      min: 9,
      max: 45,
      refMean: 21.1,
      refSd: 7.4,
      highCut: 29,
      lowCut: 14,
      desc: "Disposición a responder mediante contacto físico o violencia ante provocación o defensa."
    },
    {
      key: "va",
      label: "Agresión Verbal (5 ítems)",
      min: 5,
      max: 25,
      refMean: 14.3,
      refSd: 3.9,
      highCut: 19,
      lowCut: 10,
      desc: "Tendencia a discutir abiertamente, confrontar verbalmente y expresar desacuerdo con intensidad."
    },
    {
      key: "a",
      label: "Ira (7 ítems)",
      min: 7,
      max: 35,
      refMean: 16.9,
      refSd: 5.7,
      highCut: 23,
      lowCut: 11,
      desc: "Componente afectivo y fisiológico de activación rápida, irritabilidad y baja tolerancia a la frustración."
    },
    {
      key: "h",
      label: "Hostilidad (8 ítems)",
      min: 8,
      max: 40,
      refMean: 20.8,
      refSd: 6.2,
      highCut: 27,
      lowCut: 14,
      desc: "Componente cognitivo caracterizado por desconfianza, resentimiento y percepción de injusticia."
    }
  ];

  const AQ_ITEMS = [
    { num: 1, text: "Algunos de mis amigos piensan que soy una persona impulsiva o de mecha corta.", reverse: false, subscale: "a" },
    { num: 2, text: "Si tengo que recurrir a la violencia para proteger mis derechos, lo haré.", reverse: false, subscale: "pa" },
    { num: 3, text: "Cuando la gente es especialmente amable conmigo, me pregunto qué querrán.", reverse: false, subscale: "h" },
    { num: 4, text: "Les digo abiertamente a mis amigos cuando no estoy de acuerdo con ellos.", reverse: false, subscale: "va" },
    { num: 5, text: "Me he llegado a enojar tanto que he roto cosas.", reverse: false, subscale: "pa" },
    { num: 6, text: "No puedo evitar meterme en discusiones cuando la gente no está de acuerdo conmigo.", reverse: false, subscale: "va" },
    { num: 7, text: "Me pregunto por qué a veces me siento tan amargado(a) por las cosas.", reverse: false, subscale: "h" },
    { num: 8, text: "De vez en cuando no puedo controlar el impulso de golpear a otra persona.", reverse: false, subscale: "pa" },
    { num: 9, text: "Soy una persona de carácter tranquilo y apacible.", reverse: true, subscale: "a" },
    { num: 10, text: "Desconfío de las personas desconocidas demasiado amigables.", reverse: false, subscale: "h" },
    { num: 11, text: "He amenazado a personas que conozco.", reverse: false, subscale: "pa" },
    { num: 12, text: "Me enfado rápidamente, pero también se me pasa pronto.", reverse: false, subscale: "a" },
    { num: 13, text: "Si me provocan lo suficiente, puedo llegar a golpear a otra persona.", reverse: false, subscale: "pa" },
    { num: 14, text: "Cuando la gente me molesta, suelo decirles lo que pienso de ellos.", reverse: false, subscale: "va" },
    { num: 15, text: "A veces siento mucha envidia o celos que me consumen.", reverse: false, subscale: "h" },
    { num: 16, text: "No se me ocurre ninguna buena razón para golpear alguna vez a una persona.", reverse: true, subscale: "pa" },
    { num: 17, text: "A veces siento que la vida me ha tratado de forma injusta.", reverse: false, subscale: "h" },
    { num: 18, text: "Tengo problemas para controlar mi mal genio.", reverse: false, subscale: "a" },
    { num: 19, text: "Cuando me frustro, dejo notar mi irritación.", reverse: false, subscale: "a" },
    { num: 20, text: "A veces siento que la gente se ríe de mí a mis espaldas.", reverse: false, subscale: "h" },
    { num: 21, text: "Con frecuencia me encuentro en desacuerdo con los demás.", reverse: false, subscale: "va" },
    { num: 22, text: "Si alguien me golpea, yo le devuelvo el golpe.", reverse: false, subscale: "pa" },
    { num: 23, text: "A veces me siento como un barril de pólvora a punto de explotar.", reverse: false, subscale: "a" },
    { num: 24, text: "Otras personas siempre parecen tener mejor suerte que yo.", reverse: false, subscale: "h" },
    { num: 25, text: "Hay personas que me han provocado tanto que llegamos a los golpes.", reverse: false, subscale: "pa" },
    { num: 26, text: "Sé que algunos supuestos «amigos» hablan mal de mí a mis espaldas.", reverse: false, subscale: "h" },
    { num: 27, text: "Mis amigos dicen que soy algo discutidor(a).", reverse: false, subscale: "va" },
    { num: 28, text: "A veces pierdo los estribos sin ninguna buena razón.", reverse: false, subscale: "a" },
    { num: 29, text: "Me meto en peleas un poco más a menudo que la persona promedio.", reverse: false, subscale: "pa" }
  ];

  function computeAq(spec, rawAnswers) {
    const subMap = { pa: "Agresión Física", va: "Agresión Verbal", a: "Ira", h: "Hostilidad" };
    const scoredItems = spec.items.map((item, idx) => {
      const raw = Number(rawAnswers[idx]) || 1;
      const scored = item.reverse ? 6 - raw : raw;
      const opt = spec.options.find((o) => o.value === raw);
      return { ...item, raw, scored, rawLabel: opt ? opt.label : String(raw) };
    });

    const total = scoredItems.reduce((acc, it) => acc + it.scored, 0);
    let totalBand = {
      label: "Nivel normativo de agresividad (59–88)",
      tone: "is-ok",
      text: "Puntaje global dentro del rango referencial habitual (Buss & Perry, 1992; media combinada ~73 ± 16)."
    };
    if (total >= 89) {
      totalBand = {
        label: "Agresividad elevada (≥ 89)",
        tone: "is-danger",
        text: "Puntaje por encima de +1 DE respecto a la referencia normativa. Conviene distinguir si predomina el componente conductual (físico/verbal), afectivo (ira) o cognitivo (hostilidad)."
      };
    } else if (total <= 58) {
      totalBand = {
        label: "Baja tendencia agresiva (29–58)",
        tone: "is-ok",
        text: "Baja expresión de impulsos agresivos, ira y hostilidad en comparación con promedios poblacionales."
      };
    }

    const subscales = spec.subscales.map((sub) => {
      const score = scoredItems.filter((it) => it.subscale === sub.key).reduce((a, it) => a + it.scored, 0);
      const pct = Math.round(((score - sub.min) / (sub.max - sub.min)) * 100);
      const refPct = Math.round(((sub.refMean - sub.min) / (sub.max - sub.min)) * 100);
      let level = "Normativo";
      let tone = "is-ok";
      if (score >= sub.highCut) {
        level = "Elevado";
        tone = "is-danger";
      } else if (score <= sub.lowCut) {
        level = "Bajo";
        tone = "is-ok";
      }
      return {
        ...sub,
        score,
        scoreText: `${score} / ${sub.max}`,
        pct,
        refPct,
        refTitle: `Media referencial Buss & Perry (1992): ${sub.refMean} ± ${sub.refSd}`,
        metaText: `${sub.desc} (Rango ${sub.min}–${sub.max} · Media ref. ${sub.refMean} ± ${sub.refSd}).`,
        level,
        tone
      };
    });

    const conductual = subscales[0].score + subscales[1].score;
    const secondaryCards = [
      { title: "Componente Conductual (PA+VA)", valueText: `${conductual} / 70` },
      { title: "Componente Afectivo (Ira)", valueText: `${subscales[2].score} / 35` },
      { title: "Componente Cognitivo (Hostilidad)", valueText: `${subscales[3].score} / 40` }
    ];

    return {
      total,
      heroValue: String(total),
      heroSub: "rango 29–145",
      totalBand,
      normTrack: {
        title: "Escala global de Agresividad AQ (Buss & Perry, 1992)",
        valueText: `Total: ${total} / 145`,
        posPct: clampPct(((total - 29) / 116) * 100),
        gradient: "linear-gradient(90deg, #d1fae5 0%, #d1fae5 25%, #e0e7ff 25%, #e0e7ff 52%, #fecaca 52%, #f87171 100%)",
        ticks: ["29–58 · Baja", "59–88 · Normativa", "89–145 · Elevada"]
      },
      subscaleHeading: "Perfil por 4 factores (línea vertical = media referencial Buss & Perry, 1992)",
      subscales,
      secondaryHeading: "Lectura tripartita (Conductual · Afectivo · Cognitivo)",
      secondaryCards,
      auditSummary: "Ver tabla de auditoría de corrección (29 ítems · 2 ítems inversos recodificados: #9 y #16)",
      auditColumns: ["#", "Ítem", "Factor", "Resp.", "Clave", "Pto."],
      auditRows: scoredItems.map((it) => ({
        num: it.num,
        text: it.text,
        group: subMap[it.subscale],
        raw: String(it.raw),
        keyTag: it.reverse ? "Inverso (6−r)" : "Directo",
        isReverse: it.reverse,
        scored: String(it.scored)
      })),
      scoredItems,
      buildReportText(inst) {
        const lines = [
          `KhipuPsi (Piloto) — Informe Psicométrico Orientativo: ${inst.sigla}`,
          `Instrumento: ${inst.nombre} (${inst.id})`,
          `Puntaje Global AQ: ${total} / 145 (rango 29–145)`,
          `Banda referencial: ${totalBand.label}`,
          "",
          "4 Subescalas (Buss & Perry, 1992):"
        ];
        subscales.forEach((s) => lines.push(`- ${s.label}: ${s.score} / ${s.max} [${s.level}] (ref. ${s.refMean} ± ${s.refSd})`));
        lines.push("", "Clave aplicada: ítems 9 y 16 recodificados automáticamente (6 − respuesta).", "Nota ética: Resultado orientativo local sin almacenamiento.");
        return lines.join("\n");
      },
      buildCsv() {
        const header = "item,factor,clave,respuesta_1a5,etiqueta_respuesta,puntaje_corregido";
        const rows = scoredItems.map((it) =>
          [it.num, it.subscale, it.reverse ? "inverso" : "directo", it.raw, csvCell(it.rawLabel), it.scored].join(",")
        );
        return [header, ...rows].join("\n");
      },
      csvFilename: "KhipuPsi_AQ_BussPerry_respuestas.csv",
      pdfFilename: "KhipuPsi_Informe_AQ_BussPerry_PDF.html"
    };
  }

  // -------------------------------------------------------------------------
  // 9. P080 · DERS-18 (Victor & Klonsky, 2016; Gratz & Roemer, 2004)
  // 18 ítems, 1–5, 3 inversos (1, 4, 6 -> 6 - r), 6 subescalas de 3 ítems
  // -------------------------------------------------------------------------
  const DERS_OPTIONS = [
    { label: "Casi nunca (0–10%)", short: "1 · Casi nunca", value: 1 },
    { label: "Algunas veces (11–35%)", short: "2 · A veces", value: 2 },
    { label: "La mitad de las veces (36–65%)", short: "3 · La mitad", value: 3 },
    { label: "La mayoría de las veces (66–90%)", short: "4 · Mayoría", value: 4 },
    { label: "Casi siempre (91–100%)", short: "5 · Casi siempre", value: 5 }
  ];

  const DERS_SUBSCALES = [
    { key: "awareness", label: "Falta de Conciencia Emocional", refMean: 7.4, desc: "Dificultad para notar y atender las propias respuestas emocionales (3 ítems inversos)." },
    { key: "clarity", label: "Falta de Claridad Emocional", refMean: 6.3, desc: "Confusión para identificar y dar sentido a lo que se está sintiendo." },
    { key: "goals", label: "Dificultad en Conductas Dirigidas a Metas", refMean: 8.6, desc: "Problemas para concentrarse o completar tareas cuando aparece malestar." },
    { key: "impulse", label: "Dificultad en Control de Impulsos", refMean: 5.7, desc: "Sensación de pérdida de control conductual durante emociones intensas." },
    { key: "nonacceptance", label: "No Aceptación de Respuestas Emocionales", refMean: 6.8, desc: "Reacciones secundarias de vergüenza o culpa por sentirse alterado(a)." },
    { key: "strategies", label: "Acceso Limitado a Estrategias", refMean: 6.5, desc: "Creencia de que poco o nada funcionará para regular el malestar." }
  ];

  const DERS_ITEMS = [
    { num: 1, text: "Presto atención a cómo me siento.", reverse: true, subscale: "awareness" },
    { num: 2, text: "No tengo idea de cómo me estoy sintiendo.", reverse: false, subscale: "clarity" },
    { num: 3, text: "Tengo dificultad para darle sentido a mis sentimientos.", reverse: false, subscale: "clarity" },
    { num: 4, text: "Estoy atento(a) a mis sentimientos.", reverse: true, subscale: "awareness" },
    { num: 5, text: "Estoy confundido(a) acerca de cómo me siento.", reverse: false, subscale: "clarity" },
    { num: 6, text: "Cuando estoy alterado(a) o molesto(a), reconozco mis emociones.", reverse: true, subscale: "awareness" },
    { num: 7, text: "Cuando estoy alterado(a), me da vergüenza sentirme de esa manera.", reverse: false, subscale: "nonacceptance" },
    { num: 8, text: "Cuando estoy alterado(a), tengo dificultad para hacer mi trabajo o mis tareas.", reverse: false, subscale: "goals" },
    { num: 9, text: "Cuando estoy alterado(a), pierdo el control.", reverse: false, subscale: "impulse" },
    { num: 10, text: "Cuando estoy alterado(a), creo que seguiré sintiéndome así durante mucho tiempo.", reverse: false, subscale: "strategies" },
    { num: 11, text: "Cuando estoy alterado(a), creo que terminaré sintiéndome muy deprimido(a).", reverse: false, subscale: "strategies" },
    { num: 12, text: "Cuando estoy alterado(a), tengo dificultad para concentrarme en otras cosas.", reverse: false, subscale: "goals" },
    { num: 13, text: "Cuando estoy alterado(a), me siento avergonzado(a) conmigo mismo(a) por sentirme así.", reverse: false, subscale: "nonacceptance" },
    { num: 14, text: "Cuando estoy alterado(a), me siento culpable por sentirme de esa manera.", reverse: false, subscale: "nonacceptance" },
    { num: 15, text: "Cuando estoy alterado(a), tengo dificultad para concentrarme.", reverse: false, subscale: "goals" },
    { num: 16, text: "Cuando estoy alterado(a), tengo dificultad para controlar mi conducta.", reverse: false, subscale: "impulse" },
    { num: 17, text: "Cuando estoy alterado(a), creo que quedarme atrapado(a) en ese malestar es todo lo que puedo hacer.", reverse: false, subscale: "strategies" },
    { num: 18, text: "Cuando estoy alterado(a), pierdo el control sobre mis comportamientos.", reverse: false, subscale: "impulse" }
  ];

  function computeDers18(spec, rawAnswers) {
    const subMap = {
      awareness: "Conciencia",
      clarity: "Claridad",
      goals: "Metas",
      impulse: "Impulsos",
      nonacceptance: "No Aceptación",
      strategies: "Estrategias"
    };
    const scoredItems = spec.items.map((item, idx) => {
      const raw = Number(rawAnswers[idx]) || 1;
      const scored = item.reverse ? 6 - raw : raw;
      const opt = spec.options.find((o) => o.value === raw);
      return { ...item, raw, scored, rawLabel: opt ? opt.label : String(raw) };
    });

    const total = scoredItems.reduce((a, it) => a + it.scored, 0);
    let totalBand = {
      label: "Dificultades moderadas en regulación (42–56)",
      tone: "is-warn",
      text: "Nivel intermedio de desregulación emocional percibida (Victor & Klonsky, 2016; media comunitaria ~41.3). Conviene revisar qué facetas específicas concentran mayor puntuación."
    };
    if (total >= 57) {
      totalBand = {
        label: "Desregulación emocional elevada (≥ 57)",
        tone: "is-danger",
        text: "Puntaje elevado en dificultades de regulación emocional. El perfil de las 6 subescalas permite focalizar la intervención (p. ej., aceptación, impulsividad o estrategias)."
      };
    } else if (total <= 41) {
      totalBand = {
        label: "Regulación emocional conservada (18–41)",
        tone: "is-ok",
        text: "Bajo nivel global de dificultades en regulación emocional dentro de lo esperado en población general."
      };
    }

    const subscales = spec.subscales.map((sub) => {
      const score = scoredItems.filter((it) => it.subscale === sub.key).reduce((a, it) => a + it.scored, 0);
      const pct = Math.round(((score - 3) / 12) * 100);
      const refPct = Math.round(((sub.refMean - 3) / 12) * 100);
      const level = score >= 11 ? "Elevada" : score >= 8 ? "Moderada" : "Baja";
      const tone = score >= 11 ? "is-danger" : score >= 8 ? "is-warn" : "is-ok";
      return {
        ...sub,
        score,
        min: 3,
        max: 15,
        scoreText: `${score} / 15`,
        pct,
        refPct,
        refTitle: `Media referencial Victor & Klonsky (2016): ~${sub.refMean}/15`,
        metaText: `${sub.desc} (Rango 3–15 · Ref. ~${sub.refMean}).`,
        level,
        tone
      };
    });

    const top2 = [...subscales].sort((a, b) => b.score - a.score).slice(0, 2);
    return {
      total,
      heroValue: String(total),
      heroSub: "rango 18–90",
      totalBand,
      normTrack: {
        title: "Índice global de dificultades de regulación emocional DERS-18",
        valueText: `Total: ${total} / 90`,
        posPct: clampPct(((total - 18) / 72) * 100),
        gradient: "linear-gradient(90deg, #d1fae5 0%, #d1fae5 32%, #fef3c7 32%, #fde68a 54%, #fecaca 54%, #f87171 100%)",
        ticks: ["18–41 · Conservada", "42–56 · Moderada", "57–90 · Elevada"]
      },
      subscaleHeading: "Perfil clínico en 6 facetas (3 ítems c/u · mayor puntaje = mayor dificultad)",
      subscales,
      secondaryHeading: "Focos prioritarios detectados en el perfil",
      secondaryGridCols: 2,
      secondaryCards: top2.map((s) => ({ title: s.label, valueText: `${s.score} / 15 (${s.level})` })),
      auditSummary: "Ver tabla de auditoría de corrección (18 ítems · 3 ítems inversos de Conciencia: #1, #4 y #6)",
      auditColumns: ["#", "Ítem", "Subescala", "Resp.", "Clave", "Pto."],
      auditRows: scoredItems.map((it) => ({
        num: it.num,
        text: it.text,
        group: subMap[it.subscale],
        raw: String(it.raw),
        keyTag: it.reverse ? "Inverso (6−r)" : "Directo",
        isReverse: it.reverse,
        scored: String(it.scored)
      })),
      scoredItems,
      buildReportText(inst) {
        const lines = [
          `KhipuPsi (Piloto) — Informe Psicométrico Orientativo: ${inst.sigla}`,
          `Instrumento: ${inst.nombre} (${inst.id})`,
          `Puntaje Global DERS-18: ${total} / 90 (${totalBand.label})`,
          "",
          "6 Subescalas (Victor & Klonsky, 2016; rango 3–15 c/u):"
        ];
        subscales.forEach((s) => lines.push(`- ${s.label}: ${s.score} / 15 [${s.level}]`));
        lines.push("", "Clave aplicada: ítems 1, 4 y 6 (Conciencia) recodificados (6 − respuesta).", "Nota ética: Resultado orientativo calculado localmente sin persistencia.");
        return lines.join("\n");
      },
      buildCsv() {
        const header = "item,subescala,clave,respuesta_1a5,etiqueta_respuesta,puntaje_corregido";
        const rows = scoredItems.map((it) =>
          [it.num, it.subscale, it.reverse ? "inverso" : "directo", it.raw, csvCell(it.rawLabel), it.scored].join(",")
        );
        return [header, ...rows].join("\n");
      },
      csvFilename: "KhipuPsi_DERS18_respuestas.csv",
      pdfFilename: "KhipuPsi_Informe_DERS18_PDF.html"
    };
  }

  // -------------------------------------------------------------------------
  // 10. P188 · SCS-SF (Raes, Pommier, Neff & Van Gucht, 2011; García-Campayo 2014)
  // 12 ítems, 1–5, 6 inversos (1, 4, 8, 9, 11, 12 -> 6 - r)
  // -------------------------------------------------------------------------
  const SCS_OPTIONS = [
    { label: "Casi nunca", short: "1 · Casi nunca", value: 1 },
    { label: "Rara vez", short: "2 · Rara vez", value: 2 },
    { label: "A veces", short: "3 · A veces", value: 3 },
    { label: "Frecuentemente", short: "4 · Frecuente", value: 4 },
    { label: "Casi siempre", short: "5 · Casi siempre", value: 5 }
  ];

  const SCS_ITEMS = [
    { num: 1, text: "Cuando fallo en algo importante para mí, me consumen los sentimientos de insuficiencia.", reverse: true, subscale: "overid", pole: "neg" },
    { num: 2, text: "Intento ser comprensivo(a) y paciente con los aspectos de mi personalidad que no me gustan.", reverse: false, subscale: "kindness", pole: "pos" },
    { num: 3, text: "Cuando ocurre algo doloroso, trato de mantener una visión equilibrada de la situación.", reverse: false, subscale: "mindfulness", pole: "pos" },
    { num: 4, text: "Cuando me siento decaído(a), tiendo a pensar que la mayoría de la gente probablemente es más feliz que yo.", reverse: true, subscale: "isolation", pole: "neg" },
    { num: 5, text: "Intento ver mis fallos como parte de la condición humana.", reverse: false, subscale: "humanity", pole: "pos" },
    { num: 6, text: "Cuando paso por un momento muy difícil, me brindo el cuidado y la ternura que necesito.", reverse: false, subscale: "kindness", pole: "pos" },
    { num: 7, text: "Cuando algo me molesta o altera, intento mantener mis emociones en equilibrio.", reverse: false, subscale: "mindfulness", pole: "pos" },
    { num: 8, text: "Cuando fallo en algo que es importante para mí, tiendo a sentirme solo(a) en mi fracaso.", reverse: true, subscale: "isolation", pole: "neg" },
    { num: 9, text: "Cuando me siento mal, tiendo a obsesionarme y fijarme en todo lo que está mal.", reverse: true, subscale: "overid", pole: "neg" },
    { num: 10, text: "Cuando me siento insuficiente de alguna manera, intento recordarme que esos sentimientos los comparte la mayoría de las personas.", reverse: false, subscale: "humanity", pole: "pos" },
    { num: 11, text: "Soy duro(a), crítico(a) e intolerante respecto a mis propios defectos e insuficiencias.", reverse: true, subscale: "judgment", pole: "neg" },
    { num: 12, text: "Soy intolerante e impaciente con aquellos aspectos de mi personalidad que no me gustan.", reverse: true, subscale: "judgment", pole: "neg" }
  ];

  function computeScsSf(spec, rawAnswers) {
    const subMap = {
      kindness: "Auto-amabilidad",
      judgment: "Auto-juicio (inv.)",
      humanity: "Humanidad común",
      isolation: "Aislamiento (inv.)",
      mindfulness: "Mindfulness",
      overid: "Sobre-identif. (inv.)"
    };
    const scoredItems = spec.items.map((item, idx) => {
      const raw = Number(rawAnswers[idx]) || 1;
      const scored = item.reverse ? 6 - raw : raw;
      const opt = spec.options.find((o) => o.value === raw);
      return { ...item, raw, scored, rawLabel: opt ? opt.label : String(raw) };
    });

    const sum = scoredItems.reduce((a, it) => a + it.scored, 0);
    const mean = sum / 12;
    const meanStr = mean.toFixed(2);

    const posMean = scoredItems.filter((i) => i.pole === "pos").reduce((a, i) => a + i.raw, 0) / 6;
    const negMeanRaw = scoredItems.filter((i) => i.pole === "neg").reduce((a, i) => a + i.raw, 0) / 6;

    let totalBand = {
      label: "Autocompasión moderada (2.50–3.50)",
      tone: "is-warn",
      text: "Nivel intermedio de autocompasión global (rúbrica de Neff; media referencial ~3.00). Conviene comparar tu polo de autocuidado frente al polo de autocrítica."
    };
    if (mean >= 3.51) {
      totalBand = {
        label: "Autocompasión alta (3.51–5.00)",
        tone: "is-ok",
        text: "Sólida capacidad para tratarte con amabilidad, perspectiva equilibrada y sentido de humanidad compartida frente a errores o sufrimiento."
      };
    } else if (mean < 2.5) {
      totalBand = {
        label: "Autocompasión baja (1.00–2.49)",
        tone: "is-danger",
        text: "Predominio de autocrítica severa, sensación de aislamiento o sobre-identificación con el malestar. Factor clínicamente relevante en ansiedad y depresión."
      };
    }

    const subscales = [
      {
        key: "pos_pole",
        label: "Polo Compasivo / Autocuidado (6 ítems positivos)",
        score: Number(posMean.toFixed(2)),
        min: 1,
        max: 5,
        scoreText: `${posMean.toFixed(2)} / 5.00`,
        pct: Math.round(((posMean - 1) / 4) * 100),
        refPct: Math.round(((3.06 - 1) / 4) * 100),
        refTitle: "Media referencial polo positivo (~3.06)",
        metaText: "Agrupa Auto-amabilidad, Humanidad común y Mindfulness (mayor puntaje = mayor respuesta compasiva).",
        level: posMean >= 3.5 ? "Alto" : posMean >= 2.5 ? "Moderado" : "Bajo",
        tone: posMean >= 3.5 ? "is-ok" : posMean >= 2.5 ? "is-warn" : "is-danger"
      },
      {
        key: "neg_pole",
        label: "Polo No Compasivo / Autocrítica (6 ítems negativos, bruto)",
        score: Number(negMeanRaw.toFixed(2)),
        min: 1,
        max: 5,
        scoreText: `${negMeanRaw.toFixed(2)} / 5.00`,
        pct: Math.round(((negMeanRaw - 1) / 4) * 100),
        refPct: Math.round(((3.08 - 1) / 4) * 100),
        refTitle: "Media referencial polo negativo (~3.08)",
        metaText: "Agrupa Auto-juicio, Aislamiento y Sobre-identificación en puntuación directa (mayor puntaje = mayor autocrítica; se invierte para el total).",
        level: negMeanRaw >= 3.5 ? "Elevada" : negMeanRaw >= 2.5 ? "Moderada" : "Baja",
        tone: negMeanRaw >= 3.5 ? "is-danger" : negMeanRaw >= 2.5 ? "is-warn" : "is-ok"
      }
    ];

    const facetKeys = [
      ["kindness", "Auto-amabilidad"],
      ["humanity", "Humanidad común"],
      ["mindfulness", "Mindfulness"],
      ["judgment", "Auto-juicio (bruto)"],
      ["isolation", "Aislamiento (bruto)"],
      ["overid", "Sobre-identif. (bruto)"]
    ];
    const secondaryCards = facetKeys.map(([k, lbl]) => {
      const fMean = scoredItems.filter((i) => i.subscale === k).reduce((a, i) => a + i.raw, 0) / 2;
      return { title: lbl, valueText: `${fMean.toFixed(2)} / 5.00` };
    });

    return {
      total: Number(meanStr),
      sum,
      heroValue: meanStr,
      heroSub: "media 1.0–5.0",
      totalBand,
      normTrack: {
        title: "Escala global de Autocompasión SCS-SF (Raes et al., 2011; Neff)",
        valueText: `Media: ${meanStr} / 5.00 (suma ${sum}/60)`,
        posPct: clampPct(((mean - 1) / 4) * 100),
        gradient: "linear-gradient(90deg, #fecaca 0%, #fee2e2 37.5%, #fef3c7 37.5%, #fde68a 62.5%, #d1fae5 62.5%, #a7f3d0 100%)",
        ticks: ["1.0–2.49 · Baja", "2.50–3.50 · Moderada", "3.51–5.00 · Alta"]
      },
      subscaleHeading: "Balance de los 2 polos de la autocompasión (recomendado en formato breve de 12 ítems)",
      subscales,
      secondaryHeading: "6 facetas descriptivas (2 ítems c/u — interpretar con cautela en versión breve)",
      secondaryCards,
      auditSummary: "Ver tabla de auditoría de corrección (12 ítems · 6 ítems inversos recodificados: 1, 4, 8, 9, 11, 12)",
      auditColumns: ["#", "Ítem", "Faceta", "Resp.", "Clave", "Pto."],
      auditRows: scoredItems.map((it) => ({
        num: it.num,
        text: it.text,
        group: subMap[it.subscale],
        raw: String(it.raw),
        keyTag: it.reverse ? "Inverso (6−r)" : "Directo",
        isReverse: it.reverse,
        scored: String(it.scored)
      })),
      scoredItems,
      buildReportText(inst) {
        return [
          `KhipuPsi (Piloto) — Informe Psicométrico Orientativo: ${inst.sigla}`,
          `Instrumento: ${inst.nombre} (${inst.id})`,
          `Autocompasión Global (Media): ${meanStr} / 5.00 (Suma: ${sum}/60)`,
          `Nivel orientativo (Neff): ${totalBand.label}`,
          `- Polo Compasivo / Autocuidado: ${posMean.toFixed(2)} / 5.00`,
          `- Polo No Compasivo / Autocrítica (bruto): ${negMeanRaw.toFixed(2)} / 5.00`,
          "",
          "Clave aplicada: 6 ítems inversos recodificados (6 − respuesta): 1, 4, 8, 9, 11, 12.",
          "Nota ética: Resultado orientativo local sin almacenamiento."
        ].join("\n");
      },
      buildCsv() {
        const header = "item,faceta,clave,respuesta_1a5,etiqueta_respuesta,puntaje_corregido";
        const rows = scoredItems.map((it) =>
          [it.num, it.subscale, it.reverse ? "inverso" : "directo", it.raw, csvCell(it.rawLabel), it.scored].join(",")
        );
        return [header, ...rows].join("\n");
      },
      csvFilename: "KhipuPsi_SCS_SF_respuestas.csv",
      pdfFilename: "KhipuPsi_Informe_SCS_SF_PDF.html"
    };
  }

  // -------------------------------------------------------------------------
  // 11. P050 · MHC-SF (Keyes, 2002, 2008, 2009)
  // 14 ítems, 0–5, 3 dimensiones + algoritmo categorial Florecimiento / Moderada / Languidecimiento
  // -------------------------------------------------------------------------
  const MHC_OPTIONS = [
    { label: "Nunca", short: "0 · Nunca", value: 0 },
    { label: "Una o dos veces", short: "1 · 1–2 veces", value: 1 },
    { label: "Aprox. una vez a la semana", short: "2 · 1 vez/sem", value: 2 },
    { label: "2 o 3 veces a la semana", short: "3 · 2–3/sem", value: 3 },
    { label: "Casi todos los días", short: "4 · Casi diario", value: 4 },
    { label: "Todos los días", short: "5 · Diario", value: 5 }
  ];

  const MHC_ITEMS = [
    { num: 1, text: "Feliz.", subscale: "emocional" },
    { num: 2, text: "Interesado(a) en la vida.", subscale: "emocional" },
    { num: 3, text: "Satisfecho(a) con la vida.", subscale: "emocional" },
    { num: 4, text: "Que tenías algo importante que aportar a la sociedad.", subscale: "social" },
    { num: 5, text: "Que pertenecías a una comunidad (como un grupo social, tu barrio o tu ciudad).", subscale: "social" },
    { num: 6, text: "Que nuestra sociedad es un buen lugar o se está convirtiendo en un mejor lugar para todas las personas.", subscale: "social" },
    { num: 7, text: "Que las personas son básicamente buenas.", subscale: "social" },
    { num: 8, text: "Que la manera en que funciona nuestra sociedad tiene sentido para ti.", subscale: "social" },
    { num: 9, text: "Que te gustaba la mayoría de los aspectos de tu personalidad.", subscale: "psicologico" },
    { num: 10, text: "Capaz de manejar bien las responsabilidades de tu vida diaria.", subscale: "psicologico" },
    { num: 11, text: "Que tenías relaciones cálidas y de confianza con otras personas.", subscale: "psicologico" },
    { num: 12, text: "Que tenías experiencias que te retaban a crecer y convertirte en una mejor persona.", subscale: "psicologico" },
    { num: 13, text: "Seguro(a) para pensar o expresar tus propias ideas y opiniones.", subscale: "psicologico" },
    { num: 14, text: "Que tu vida tiene un sentido de dirección o propósito.", subscale: "psicologico" }
  ];

  function computeMhcSf(spec, rawAnswers) {
    const subMap = { emocional: "Emocional", social: "Social", psicologico: "Psicológico" };
    const scoredItems = spec.items.map((item, idx) => {
      const raw = Number(rawAnswers[idx]) || 0;
      const opt = spec.options.find((o) => o.value === raw);
      return { ...item, raw, scored: raw, rawLabel: opt ? opt.label : String(raw) };
    });

    const emo = scoredItems.filter((i) => i.subscale === "emocional").reduce((a, i) => a + i.scored, 0);
    const soc = scoredItems.filter((i) => i.subscale === "social").reduce((a, i) => a + i.scored, 0);
    const psi = scoredItems.filter((i) => i.subscale === "psicologico").reduce((a, i) => a + i.scored, 0);
    const total = emo + soc + psi;

    // Algoritmo categorial oficial de Keyes (2008, 2009)
    const hedHigh = scoredItems.slice(0, 3).filter((i) => i.scored >= 4).length;
    const funcHigh = scoredItems.slice(3, 14).filter((i) => i.scored >= 4).length;
    const hedLow = scoredItems.slice(0, 3).filter((i) => i.scored <= 1).length;
    const funcLow = scoredItems.slice(3, 14).filter((i) => i.scored <= 1).length;

    let category = "Salud Mental Moderada";
    let totalBand = {
      label: "Salud Mental Moderada (Criterio Keyes)",
      tone: "is-warn",
      text: `No cumple criterios extremos de florecimiento ni de languidecimiento (Ítems altos ≥4: ${hedHigh}/3 hedónicos y ${funcHigh}/11 de funcionamiento). Presenta recursos positivos parciales con margen de fortalecimiento.`
    };
    if (hedHigh >= 1 && funcHigh >= 6) {
      category = "Florecimiento";
      totalBand = {
        label: "Florecimiento / Salud Mental Óptima (Criterio Keyes)",
        tone: "is-ok",
        text: `Cumple el criterio oficial de Florecimiento de Keyes: ≥1 indicador hedónico alto (${hedHigh}/3) y ≥6 indicadores altos de funcionamiento social/psicológico (${funcHigh}/11) casi todos los días o a diario.`
      };
    } else if (hedLow >= 1 && funcLow >= 6) {
      category = "Languidecimiento";
      totalBand = {
        label: "Languidecimiento / Bajo Bienestar (Criterio Keyes)",
        tone: "is-danger",
        text: `Cumple el criterio oficial de Languidecimiento de Keyes: ≥1 indicador hedónico bajo (${hedLow}/3) y ≥6 indicadores bajos de funcionamiento (${funcLow}/11) nunca o 1–2 veces al mes.`
      };
    }

    const levelPct = (pct) => (pct >= 70 ? { level: "Alto", tone: "is-ok" } : pct >= 40 ? { level: "Moderado", tone: "is-warn" } : { level: "Bajo", tone: "is-danger" });
    const ePct = Math.round((emo / 15) * 100);
    const sPct = Math.round((soc / 25) * 100);
    const pPct = Math.round((psi / 30) * 100);

    const subscales = [
      {
        key: "emocional",
        label: "Bienestar Emocional / Hedónico (3 ítems)",
        score: emo,
        min: 0,
        max: 15,
        scoreText: `${emo} / 15`,
        pct: ePct,
        refPct: 72,
        refTitle: "Referencia población adulta (~10.8/15)",
        metaText: "Frecuencia de felicidad, interés vital y satisfacción general durante el último mes.",
        ...levelPct(ePct)
      },
      {
        key: "social",
        label: "Bienestar Social (5 ítems)",
        score: soc,
        min: 0,
        max: 25,
        scoreText: `${soc} / 25`,
        pct: sPct,
        refPct: 58,
        refTitle: "Referencia población adulta (~14.5/25)",
        metaText: "Contribución social, pertenencia comunitaria, actualización, aceptación y coherencia social.",
        ...levelPct(sPct)
      },
      {
        key: "psicologico",
        label: "Bienestar Psicológico / Eudaimónico (6 ítems)",
        score: psi,
        min: 0,
        max: 30,
        scoreText: `${psi} / 30`,
        pct: pPct,
        refPct: 70,
        refTitle: "Referencia población adulta (~21.0/30)",
        metaText: "Autoaceptación, dominio del entorno, relaciones positivas, crecimiento personal, autonomía y propósito.",
        ...levelPct(pPct)
      }
    ];

    return {
      total,
      category,
      heroValue: String(total),
      heroSub: "rango 0–70",
      totalBand,
      normTrack: {
        title: "Continuo de Salud Mental Positiva MHC-SF (0–70 pts)",
        valueText: `Total: ${total} / 70 · ${category}`,
        posPct: clampPct((total / 70) * 100),
        gradient: "linear-gradient(90deg, #fecaca 0%, #fee2e2 30%, #fef3c7 30%, #fde68a 68%, #d1fae5 68%, #a7f3d0 100%)",
        ticks: ["0 · Languidecimiento", "Moderada", "70 · Florecimiento"]
      },
      subscaleHeading: "3 dimensiones del Continuo de Salud Mental (Keyes, 2009)",
      subscales,
      secondaryHeading: "Criterios categoriales de Keyes verificados",
      secondaryCards: [
        { title: "Hedónicos altos (≥4)", valueText: `${hedHigh} / 3` },
        { title: "Funcionamiento alto (≥4)", valueText: `${funcHigh} / 11` },
        { title: "Clasificación Keyes", valueText: category }
      ],
      auditSummary: "Ver tabla de auditoría de corrección (14 ítems · escala 0–5 · criterio categorial Keyes)",
      auditColumns: ["#", "Ítem", "Dimensión", "Resp.", "Criterio", "Pto."],
      auditRows: scoredItems.map((it) => ({
        num: it.num,
        text: it.text,
        group: subMap[it.subscale],
        raw: String(it.raw),
        keyTag: it.scored >= 4 ? "Alto (≥4)" : it.scored <= 1 ? "Bajo (≤1)" : "Medio",
        isReverse: false,
        scored: String(it.scored)
      })),
      scoredItems,
      buildReportText(inst) {
        return [
          `KhipuPsi (Piloto) — Informe Psicométrico Orientativo: ${inst.sigla}`,
          `Instrumento: ${inst.nombre} (${inst.id})`,
          `Puntaje Global MHC-SF: ${total} / 70`,
          `Clasificación Categorial (Keyes, 2009): ${category}`,
          `- Bienestar Emocional (Hedónico): ${emo} / 15`,
          `- Bienestar Social: ${soc} / 25`,
          `- Bienestar Psicológico (Eudaimónico): ${psi} / 30`,
          `Criterios: Hedónicos ≥4 (${hedHigh}/3), Funcionamiento ≥4 (${funcHigh}/11).`,
          "Nota ética: Resultado orientativo calculado localmente sin almacenamiento."
        ].join("\n");
      },
      buildCsv() {
        const header = "item,dimension,respuesta_0a5,etiqueta_respuesta,puntaje";
        const rows = scoredItems.map((it) => [it.num, it.subscale, it.raw, csvCell(it.rawLabel), it.scored].join(","));
        return [header, ...rows].join("\n");
      },
      csvFilename: "KhipuPsi_MHC_SF_respuestas.csv",
      pdfFilename: "KhipuPsi_Informe_MHC_SF_PDF.html"
    };
  }

  // -------------------------------------------------------------------------
  // 12. P158 · MSPSS (Zimet et al., 1988; valid. Perú)
  // 12 ítems, 1–7, 3 fuentes: Otros Significativos (1,2,5,10), Familia (3,4,8,11), Amigos (6,7,9,12)
  // -------------------------------------------------------------------------
  const MSPSS_ITEMS = [
    { num: 1, text: "Hay una persona especial que está cerca cuando la necesito.", subscale: "so" },
    { num: 2, text: "Hay una persona especial con la que puedo compartir mis alegrías y penas.", subscale: "so" },
    { num: 3, text: "Mi familia realmente intenta ayudarme.", subscale: "fam" },
    { num: 4, text: "Recibo de mi familia la ayuda y el apoyo emocional que necesito.", subscale: "fam" },
    { num: 5, text: "Tengo una persona especial que es una verdadera fuente de consuelo para mí.", subscale: "so" },
    { num: 6, text: "Mis amigos realmente intentan ayudarme.", subscale: "fri" },
    { num: 7, text: "Puedo contar con mis amigos cuando las cosas salen mal.", subscale: "fri" },
    { num: 8, text: "Puedo hablar sobre mis problemas con mi familia.", subscale: "fam" },
    { num: 9, text: "Tengo amigos con quienes puedo compartir mis alegrías y penas.", subscale: "fri" },
    { num: 10, text: "Hay una persona especial en mi vida que se preocupa por mis sentimientos.", subscale: "so" },
    { num: 11, text: "Mi familia está dispuesta a ayudarme a tomar decisiones.", subscale: "fam" },
    { num: 12, text: "Puedo hablar sobre mis problemas con mis amigos.", subscale: "fri" }
  ];

  function computeMspss(spec, rawAnswers) {
    const subMap = { so: "Persona especial", fam: "Familia", fri: "Amigos" };
    const scoredItems = spec.items.map((item, idx) => {
      const raw = Number(rawAnswers[idx]) || 1;
      const opt = spec.options.find((o) => o.value === raw);
      return { ...item, raw, scored: raw, rawLabel: opt ? opt.label : String(raw) };
    });

    const sum = scoredItems.reduce((a, i) => a + i.scored, 0);
    const mean = sum / 12;
    const meanStr = mean.toFixed(2);

    const bandFor = (m) =>
      m >= 5.1 ? { level: "Alto", tone: "is-ok" } : m >= 3.0 ? { level: "Moderado", tone: "is-warn" } : { level: "Bajo", tone: "is-danger" };

    const gBand = bandFor(mean);
    const totalBand = {
      label: `Apoyo social percibido ${gBand.level.toLowerCase()} (${meanStr} / 7.00)`,
      tone: gBand.tone,
      text:
        mean >= 5.1
          ? "Percepción sólida de respaldo interpersonal disponible (rúbrica Zimet: 5.1–7.0 alto). Revisa el equilibrio entre Familia, Amigos y Persona Especial."
          : mean >= 3.0
            ? "Percepción intermedia de apoyo social (rúbrica Zimet: 3.0–5.0 moderado). Conviene identificar qué fuente específica presenta mayor brecha."
            : "Baja percepción de apoyo disponible (rúbrica Zimet: 1.0–2.9 bajo). Factor relevante para explorar redes protectoras."
    };

    const defs = [
      { key: "so", label: "Otros Significativos / Persona Especial (ítems 1, 2, 5, 10)", ref: 5.74, desc: "Respaldo afectivo y consuelo de una pareja o persona significativa cercana." },
      { key: "fam", label: "Familia (ítems 3, 4, 8, 11)", ref: 5.80, desc: "Ayuda emocional, escucha y acompañamiento familiar en decisiones y problemas." },
      { key: "fri", label: "Amigos (ítems 6, 7, 9, 12)", ref: 5.85, desc: "Disponibilidad de amistades confiables para compartir alegrías y dificultades." }
    ];

    const subscales = defs.map((d) => {
      const sSum = scoredItems.filter((i) => i.subscale === d.key).reduce((a, i) => a + i.scored, 0);
      const sMean = sSum / 4;
      const b = bandFor(sMean);
      return {
        key: d.key,
        label: d.label,
        score: Number(sMean.toFixed(2)),
        min: 1,
        max: 7,
        scoreText: `${sMean.toFixed(2)} / 7.00 (${sSum}/28)`,
        pct: Math.round(((sMean - 1) / 6) * 100),
        refPct: Math.round(((d.ref - 1) / 6) * 100),
        refTitle: `Media referencial Zimet (1988): ~${d.ref}/7`,
        metaText: `${d.desc} (Promedio 1–7 · Media ref. ~${d.ref}).`,
        level: b.level,
        tone: b.tone
      };
    });

    return {
      total: Number(meanStr),
      sum,
      heroValue: meanStr,
      heroSub: "media 1.0–7.0",
      totalBand,
      normTrack: {
        title: "Escala de Apoyo Social Percibido MSPSS (Zimet et al., 1988)",
        valueText: `Media: ${meanStr} / 7.00 (suma ${sum}/84)`,
        posPct: clampPct(((mean - 1) / 6) * 100),
        gradient: "linear-gradient(90deg, #fecaca 0%, #fee2e2 31.7%, #fef3c7 31.7%, #fde68a 68.3%, #d1fae5 68.3%, #a7f3d0 100%)",
        ticks: ["1.0–2.9 · Bajo", "3.0–5.0 · Moderado", "5.1–7.0 · Alto"]
      },
      subscaleHeading: "Perfil por 3 fuentes de apoyo (promedio 1–7 · línea = referencia Zimet)",
      subscales,
      secondaryHeading: "Resumen cuantitativo",
      secondaryCards: [
        { title: "Puntaje sumado total", valueText: `${sum} / 84` },
        { title: "Fuente más fuerte", valueText: [...subscales].sort((a, b) => b.score - a.score)[0].label.split(" ")[0] },
        { title: "Fuente con menor puntaje", valueText: [...subscales].sort((a, b) => a.score - b.score)[0].label.split(" ")[0] }
      ],
      auditSummary: "Ver tabla de auditoría de corrección (12 ítems · escala 1–7 · puntuación directa)",
      auditColumns: ["#", "Ítem", "Fuente", "Resp.", "Clave", "Pto."],
      auditRows: scoredItems.map((it) => ({
        num: it.num,
        text: it.text,
        group: subMap[it.subscale],
        raw: String(it.raw),
        keyTag: "Directo (1–7)",
        isReverse: false,
        scored: String(it.scored)
      })),
      scoredItems,
      buildReportText(inst) {
        const lines = [
          `KhipuPsi (Piloto) — Informe Psicométrico Orientativo: ${inst.sigla}`,
          `Instrumento: ${inst.nombre} (${inst.id})`,
          `Promedio Global MSPSS: ${meanStr} / 7.00 (Suma: ${sum}/84 · ${gBand.level})`,
          ""
        ];
        subscales.forEach((s) => lines.push(`- ${s.label}: ${s.scoreText} [${s.level}]`));
        lines.push("", "Nota ética: Resultado orientativo calculado localmente sin almacenamiento.");
        return lines.join("\n");
      },
      buildCsv() {
        const header = "item,fuente,respuesta_1a7,etiqueta_respuesta,puntaje";
        const rows = scoredItems.map((it) => [it.num, it.subscale, it.raw, csvCell(it.rawLabel), it.scored].join(","));
        return [header, ...rows].join("\n");
      },
      csvFilename: "KhipuPsi_MSPSS_respuestas.csv",
      pdfFilename: "KhipuPsi_Informe_MSPSS_PDF.html"
    };
  }

  // -------------------------------------------------------------------------
  // 13. P252 · ERQ (Gross & John, 2003; Cabello et al., 2013; Gargurevich Perú)
  // 10 ítems, 1–7, 2 estrategias independientes: Reevaluación (1,3,5,7,8,10) y Supresión (2,4,6,9)
  // -------------------------------------------------------------------------
  const ERQ_ITEMS = [
    { num: 1, text: "Cuando quiero sentir más emociones positivas (como alegría o diversión), cambio lo que estoy pensando.", subscale: "reappraisal" },
    { num: 2, text: "Guardo mis emociones para mí mismo(a).", subscale: "suppression" },
    { num: 3, text: "Cuando quiero sentir menos emociones negativas (como tristeza o enojo), cambio lo que estoy pensando.", subscale: "reappraisal" },
    { num: 4, text: "Cuando siento emociones positivas, tengo cuidado de no expresarlas.", subscale: "suppression" },
    { num: 5, text: "Cuando me enfrento a una situación estresante, me esfuerzo por pensar en ella de una manera que me ayude a mantener la calma.", subscale: "reappraisal" },
    { num: 6, text: "Controlo mis emociones no expresándolas.", subscale: "suppression" },
    { num: 7, text: "Cuando quiero sentir más emociones positivas, cambio mi forma de pensar sobre la situación.", subscale: "reappraisal" },
    { num: 8, text: "Controlo mis emociones cambiando la forma de pensar sobre la situación en la que me encuentro.", subscale: "reappraisal" },
    { num: 9, text: "Cuando siento emociones negativas, me aseguro de no expresarlas.", subscale: "suppression" },
    { num: 10, text: "Cuando quiero sentir menos emociones negativas, cambio mi forma de pensar sobre la situación.", subscale: "reappraisal" }
  ];

  function computeErq(spec, rawAnswers) {
    const subMap = { reappraisal: "Reevaluación", suppression: "Supresión" };
    const scoredItems = spec.items.map((item, idx) => {
      const raw = Number(rawAnswers[idx]) || 1;
      const opt = spec.options.find((o) => o.value === raw);
      return { ...item, raw, scored: raw, rawLabel: opt ? opt.label : String(raw) };
    });

    const reapSum = scoredItems.filter((i) => i.subscale === "reappraisal").reduce((a, i) => a + i.scored, 0);
    const suppSum = scoredItems.filter((i) => i.subscale === "suppression").reduce((a, i) => a + i.scored, 0);
    const reapMean = reapSum / 6;
    const suppMean = suppSum / 4;

    const reapLevel = reapMean >= 5.0 ? { level: "Alta", tone: "is-ok" } : reapMean >= 3.6 ? { level: "Moderada", tone: "is-ok" } : { level: "Baja", tone: "is-warn" };
    const suppLevel = suppMean >= 4.5 ? { level: "Elevada", tone: "is-danger" } : suppMean >= 3.0 ? { level: "Moderada", tone: "is-warn" } : { level: "Baja", tone: "is-ok" };

    const totalBand =
      reapMean >= suppMean
        ? {
            label: "Predominio de Reevaluación Cognitiva (estrategia adaptativa)",
            tone: "is-ok",
            text: "Siguiendo a Gross & John (2003), el ERQ no suma ambas escalas porque miden procesos independientes. Predomina el reencuadre cognitivo sobre la inhibición expresiva."
          }
        : {
            label: "Predominio de Supresión Expresiva",
            tone: "is-warn",
            text: "Siguiendo a Gross & John (2003), ambas estrategias son independientes y no se suman. Un uso habitual alto de supresión puede incrementar el costo fisiológico y reducir la cercanía interpersonal."
          };

    const subscales = [
      {
        key: "reappraisal",
        label: "Reevaluación Cognitiva (6 ítems: 1, 3, 5, 7, 8, 10)",
        score: Number(reapMean.toFixed(2)),
        min: 1,
        max: 7,
        scoreText: `${reapMean.toFixed(2)} / 7.00 (${reapSum}/42)`,
        pct: Math.round(((reapMean - 1) / 6) * 100),
        refPct: Math.round(((4.60 - 1) / 6) * 100),
        refTitle: "Media referencial Gross & John (2003): 4.60 ± 1.00",
        metaText: "Modificación de la interpretación cognitiva de una situación para cambiar su impacto emocional (Media ref. 4.60 ± 1.00).",
        ...reapLevel
      },
      {
        key: "suppression",
        label: "Supresión Expresiva (4 ítems: 2, 4, 6, 9)",
        score: Number(suppMean.toFixed(2)),
        min: 1,
        max: 7,
        scoreText: `${suppMean.toFixed(2)} / 7.00 (${suppSum}/28)`,
        pct: Math.round(((suppMean - 1) / 6) * 100),
        refPct: Math.round(((3.39 - 1) / 6) * 100),
        refTitle: "Media referencial Gross & John (2003): 3.39 ± 1.15",
        metaText: "Inhibición conductual de la expresión externa de emociones ya activadas (Media ref. 3.39 ± 1.15).",
        ...suppLevel
      }
    ];

    return {
      total: null,
      reapMean: Number(reapMean.toFixed(2)),
      suppMean: Number(suppMean.toFixed(2)),
      heroValue: `${reapMean.toFixed(1)} / ${suppMean.toFixed(1)}`,
      heroSub: "Reev · Supr (1–7)",
      totalBand,
      normTrack: null,
      subscaleHeading: "2 estrategias independientes de regulación emocional (línea = media Gross & John, 2003)",
      subscales,
      secondaryHeading: "Puntajes sumados y promedios",
      secondaryGridCols: 2,
      secondaryCards: [
        { title: "Reevaluación Cognitiva (6–42)", valueText: `${reapSum} / 42 (media ${reapMean.toFixed(2)})` },
        { title: "Supresión Expresiva (4–28)", valueText: `${suppSum} / 28 (media ${suppMean.toFixed(2)})` }
      ],
      auditSummary: "Ver tabla de auditoría de corrección (10 ítems · escala 1–7 · sin ítems inversos)",
      auditColumns: ["#", "Ítem", "Estrategia", "Resp.", "Clave", "Pto."],
      auditRows: scoredItems.map((it) => ({
        num: it.num,
        text: it.text,
        group: subMap[it.subscale],
        raw: String(it.raw),
        keyTag: "Directo (1–7)",
        isReverse: false,
        scored: String(it.scored)
      })),
      scoredItems,
      buildReportText(inst) {
        return [
          `KhipuPsi (Piloto) — Informe Psicométrico Orientativo: ${inst.sigla}`,
          `Instrumento: ${inst.nombre} (${inst.id})`,
          `- Reevaluación Cognitiva: ${reapMean.toFixed(2)} / 7.00 (suma ${reapSum}/42) [${reapLevel.level}]`,
          `- Supresión Expresiva: ${suppMean.toFixed(2)} / 7.00 (suma ${suppSum}/28) [${suppLevel.level}]`,
          "",
          "Nota metodológica: Gross & John (2003) establecen que ambas estrategias se puntúan por separado sin suma global.",
          "Nota ética: Resultado orientativo calculado localmente sin almacenamiento."
        ].join("\n");
      },
      buildCsv() {
        const header = "item,estrategia,respuesta_1a7,etiqueta_respuesta,puntaje";
        const rows = scoredItems.map((it) => [it.num, it.subscale, it.raw, csvCell(it.rawLabel), it.scored].join(","));
        return [header, ...rows].join("\n");
      },
      csvFilename: "KhipuPsi_ERQ_respuestas.csv",
      pdfFilename: "KhipuPsi_Informe_ERQ_PDF.html"
    };
  }

  // -------------------------------------------------------------------------
  // 14. P041 · EAR / RSES (Rosenberg, 1965; Martín-Albo et al., 2007; Ventura-León Perú)
  // 10 ítems, 1–4, 5 inversos (2, 5, 6, 8, 9 -> 5 - r), rango 10–40
  // -------------------------------------------------------------------------
  const RSES_OPTIONS = [
    { label: "Muy en desacuerdo", short: "1 · Muy desac.", value: 1 },
    { label: "En desacuerdo", short: "2 · Desacuerdo", value: 2 },
    { label: "De acuerdo", short: "3 · De acuerdo", value: 3 },
    { label: "Muy de acuerdo", short: "4 · Muy acuerdo", value: 4 }
  ];

  const RSES_ITEMS = [
    { num: 1, text: "Siento que soy una persona digna de aprecio, al menos en igual medida que los demás.", reverse: false, subscale: "pos" },
    { num: 2, text: "A veces pienso que no sirvo absolutamente para nada.", reverse: true, subscale: "neg" },
    { num: 3, text: "Estoy convencido(a) de que tengo buenas cualidades.", reverse: false, subscale: "pos" },
    { num: 4, text: "Soy capaz de hacer las cosas tan bien como la mayoría de la gente.", reverse: false, subscale: "pos" },
    { num: 5, text: "Siento que no tengo mucho de lo cual sentirme orgulloso(a).", reverse: true, subscale: "neg" },
    { num: 6, text: "A veces me siento verdaderamente inútil.", reverse: true, subscale: "neg" },
    { num: 7, text: "En general, me siento satisfecho(a) conmigo mismo(a).", reverse: false, subscale: "pos" },
    { num: 8, text: "Ojalá pudiera tener más respeto por mí mismo(a).", reverse: true, subscale: "neg" },
    { num: 9, text: "En definitiva, tiendo a pensar que soy un fracaso.", reverse: true, subscale: "neg" },
    { num: 10, text: "Tengo una actitud positiva hacia mí mismo(a).", reverse: false, subscale: "pos" }
  ];

  function computeRses(spec, rawAnswers) {
    const subMap = { pos: "Autoestima Positiva", neg: "Autodesvalorización (inv.)" };
    const scoredItems = spec.items.map((item, idx) => {
      const raw = Number(rawAnswers[idx]) || 1;
      const scored = item.reverse ? 5 - raw : raw;
      const opt = spec.options.find((o) => o.value === raw);
      return { ...item, raw, scored, rawLabel: opt ? opt.label : String(raw) };
    });

    const total = scoredItems.reduce((a, i) => a + i.scored, 0);
    const posScore = scoredItems.filter((i) => i.subscale === "pos").reduce((a, i) => a + i.scored, 0);
    const negScore = scoredItems.filter((i) => i.subscale === "neg").reduce((a, i) => a + i.scored, 0);

    let totalBand = {
      label: "Autoestima media / adecuada (26–29)",
      tone: "is-warn",
      text: "Nivel intermedio de valoración personal (baremo clásico español/latinoamericano). No sugiere deterioro severo, pero muestra espacio para fortalecer la autoaceptación."
    };
    if (total >= 30) {
      totalBand = {
        label: "Autoestima elevada / saludable (30–40)",
        tone: "is-ok",
        text: "Valoración personal global favorable y consistente, considerada un factor protector para el bienestar psicológico."
      };
    } else if (total <= 25) {
      totalBand = {
        label: "Autoestima baja (10–25)",
        tone: "is-danger",
        text: "Indica dificultades significativas en la autovaloración global o presencia de autocrítica negativa. Conviene explorar en entrevista clínica."
      };
    }

    const subscales = [
      {
        key: "pos",
        label: "Valoración Positiva (5 ítems directos: 1, 3, 4, 7, 10)",
        score: posScore,
        min: 5,
        max: 20,
        scoreText: `${posScore} / 20`,
        pct: Math.round(((posScore - 5) / 15) * 100),
        refPct: Math.round(((16 - 5) / 15) * 100),
        refTitle: "Referencia población adulta (~16/20)",
        metaText: "Reconocimiento de cualidades propias, competencia personal y satisfacción consigo mismo(a).",
        level: posScore >= 15 ? "Alta" : posScore >= 12 ? "Media" : "Baja",
        tone: posScore >= 15 ? "is-ok" : posScore >= 12 ? "is-warn" : "is-danger"
      },
      {
        key: "neg",
        label: "Ausencia de Autodesvalorización (5 ítems inversos: 2, 5, 6, 8, 9)",
        score: negScore,
        min: 5,
        max: 20,
        scoreText: `${negScore} / 20`,
        pct: Math.round(((negScore - 5) / 15) * 100),
        refPct: Math.round(((15 - 5) / 15) * 100),
        refTitle: "Referencia población adulta (~15/20)",
        metaText: "Puntuación tras invertir los 5 ítems negativos (mayor puntaje = menor sentimiento de fracaso o inutilidad).",
        level: negScore >= 15 ? "Saludable" : negScore >= 12 ? "Moderada" : "Baja",
        tone: negScore >= 15 ? "is-ok" : negScore >= 12 ? "is-warn" : "is-danger"
      }
    ];

    const noItem8 = total - scoredItems[7].scored;
    return {
      total,
      heroValue: String(total),
      heroSub: "rango 10–40",
      totalBand,
      normTrack: {
        title: "Escala de Autoestima Global de Rosenberg (10–40 pts)",
        valueText: `Total: ${total} / 40`,
        posPct: clampPct(((total - 10) / 30) * 100),
        gradient: "linear-gradient(90deg, #fecaca 0%, #fee2e2 53.3%, #fef3c7 53.3%, #fde68a 66.7%, #d1fae5 66.7%, #a7f3d0 100%)",
        ticks: ["10–25 · Baja", "26–29 · Media", "30–40 · Elevada"]
      },
      subscaleHeading: "Desglose por valencia de ítems (positivos vs. negativos invertidos)",
      subscales,
      secondaryHeading: "Indicadores técnicos (incluye nota psicométrica Perú — ítem 8)",
      secondaryGridCols: 2,
      secondaryCards: [
        { title: "Puntaje estándar 10 ítems", valueText: `${total} / 40` },
        { title: "Puntaje 9 ítems (sin ítem 8 · Perú)", valueText: `${noItem8} / 36` }
      ],
      auditSummary: "Ver tabla de auditoría de corrección (10 ítems · 5 ítems inversos recodificados: 2, 5, 6, 8, 9)",
      auditColumns: ["#", "Ítem", "Valencia", "Resp.", "Clave", "Pto."],
      auditRows: scoredItems.map((it) => ({
        num: it.num,
        text: it.text,
        group: subMap[it.subscale],
        raw: String(it.raw),
        keyTag: it.reverse ? "Inverso (5−r)" : "Directo",
        isReverse: it.reverse,
        scored: String(it.scored)
      })),
      scoredItems,
      buildReportText(inst) {
        return [
          `KhipuPsi (Piloto) — Informe Psicométrico Orientativo: ${inst.sigla}`,
          `Instrumento: ${inst.nombre} (${inst.id})`,
          `Puntaje Global RSES (10 ítems): ${total} / 40 (${totalBand.label})`,
          `- Valoración Positiva: ${posScore} / 20`,
          `- Ausencia de Autodesvalorización (invertida): ${negScore} / 20`,
          `- Referencia 9 ítems sin ítem 8 (valid. Perú): ${noItem8} / 36`,
          "",
          "Clave aplicada: ítems 2, 5, 6, 8 y 9 recodificados (5 − respuesta).",
          "Nota ética: Resultado orientativo calculado localmente sin almacenamiento."
        ].join("\n");
      },
      buildCsv() {
        const header = "item,valencia,clave,respuesta_1a4,etiqueta_respuesta,puntaje_corregido";
        const rows = scoredItems.map((it) =>
          [it.num, it.subscale, it.reverse ? "inverso" : "directo", it.raw, csvCell(it.rawLabel), it.scored].join(",")
        );
        return [header, ...rows].join("\n");
      },
      csvFilename: "KhipuPsi_RSES_Rosenberg_respuestas.csv",
      pdfFilename: "KhipuPsi_Informe_RSES_PDF.html"
    };
  }

  // -------------------------------------------------------------------------
  // 15. P449 · CFI (Dennis & Vander Wal, 2010)
  // 20 ítems, 1–7, 6 inversos (2, 4, 7, 9, 11, 17 -> 8 - r), Alternativas (13) + Control (7)
  // -------------------------------------------------------------------------
  const CFI_ITEMS = [
    { num: 1, text: "Soy bueno(a) evaluando y dimensionando las situaciones.", reverse: false, subscale: "alt" },
    { num: 2, text: "Me cuesta mucho tomar decisiones cuando enfrento situaciones difíciles.", reverse: true, subscale: "ctrl" },
    { num: 3, text: "Considero múltiples opciones antes de tomar una decisión.", reverse: false, subscale: "alt" },
    { num: 4, text: "Cuando me enfrento a situaciones difíciles, siento que estoy perdiendo el control.", reverse: true, subscale: "ctrl" },
    { num: 5, text: "Me gusta analizar las situaciones difíciles desde muchos ángulos diferentes.", reverse: false, subscale: "alt" },
    { num: 6, text: "Busco información adicional que no es evidente de inmediato antes de atribuir causas a una conducta.", reverse: false, subscale: "alt" },
    { num: 7, text: "Ante situaciones difíciles me estreso tanto que no logro pensar en una forma de resolverlas.", reverse: true, subscale: "ctrl" },
    { num: 8, text: "Intento pensar en las cosas desde el punto de vista de otra persona.", reverse: false, subscale: "alt" },
    { num: 9, text: "Me resulta molesto o agobiante que haya tantas formas distintas de afrontar situaciones difíciles.", reverse: true, subscale: "ctrl" },
    { num: 10, text: "Se me da bien ponerme en el lugar de los demás.", reverse: false, subscale: "alt" },
    { num: 11, text: "Cuando me enfrento a situaciones difíciles, simplemente no sé qué hacer.", reverse: true, subscale: "ctrl" },
    { num: 12, text: "Es importante mirar las situaciones difíciles desde múltiples perspectivas.", reverse: false, subscale: "alt" },
    { num: 13, text: "En situaciones difíciles, considero varias opciones antes de decidir cómo actuar.", reverse: false, subscale: "alt" },
    { num: 14, text: "A menudo analizo una misma situación desde diferentes puntos de vista.", reverse: false, subscale: "alt" },
    { num: 15, text: "Soy capaz de superar las dificultades que enfrento en la vida.", reverse: false, subscale: "ctrl" },
    { num: 16, text: "Considero todos los hechos e información disponibles antes de explicar por qué alguien actuó de cierta manera.", reverse: false, subscale: "alt" },
    { num: 17, text: "Siento que no tengo ningún poder para cambiar las cosas en situaciones difíciles.", reverse: true, subscale: "ctrl" },
    { num: 18, text: "Cuando encuentro una situación difícil, me detengo e intento pensar en varias maneras de resolverla.", reverse: false, subscale: "alt" },
    { num: 19, text: "Puedo pensar en más de una forma de resolver un problema difícil al que me enfrento.", reverse: false, subscale: "alt" },
    { num: 20, text: "Considero múltiples alternativas antes de responder ante situaciones difíciles.", reverse: false, subscale: "alt" }
  ];

  function computeCfi(spec, rawAnswers) {
    const subMap = { alt: "Alternativas", ctrl: "Control" };
    const scoredItems = spec.items.map((item, idx) => {
      const raw = Number(rawAnswers[idx]) || 1;
      const scored = item.reverse ? 8 - raw : raw;
      const opt = spec.options.find((o) => o.value === raw);
      return { ...item, raw, scored, rawLabel: opt ? opt.label : String(raw) };
    });

    const alt = scoredItems.filter((i) => i.subscale === "alt").reduce((a, i) => a + i.scored, 0);
    const ctrl = scoredItems.filter((i) => i.subscale === "ctrl").reduce((a, i) => a + i.scored, 0);
    const total = alt + ctrl;

    let totalBand = {
      label: "Flexibilidad cognitiva promedio (89–116)",
      tone: "is-ok",
      text: "Puntaje dentro de ±1 DE de la referencia universitaria (Dennis & Vander Wal, 2010; media 103.0 ± 13.9)."
    };
    if (total >= 117) {
      totalBand = {
        label: "Alta flexibilidad cognitiva (≥ 117)",
        tone: "is-ok",
        text: "Destacada capacidad para generar explicaciones y soluciones alternativas y percibir control frente a estresores."
      };
    } else if (total <= 88) {
      totalBand = {
        label: "Rigidez / baja flexibilidad cognitiva (≤ 88)",
        tone: "is-danger",
        text: "Puntaje por debajo de −1 DE respecto a la media referencial. En terapia cognitivo-conductual señala un foco clave para flexibilizar evaluaciones rígidas."
      };
    }

    const subscales = [
      {
        key: "alt",
        label: "Alternativas (13 ítems · rango 13–91)",
        score: alt,
        min: 13,
        max: 91,
        scoreText: `${alt} / 91`,
        pct: Math.round(((alt - 13) / 78) * 100),
        refPct: Math.round(((67.6 - 13) / 78) * 100),
        refTitle: "Media referencial Dennis & Vander Wal (2010): 67.6 ± 9.4",
        metaText: "Capacidad para percibir múltiples explicaciones de la conducta humana y generar varias soluciones (Media ref. 67.6 ± 9.4).",
        level: alt >= 77 ? "Alta" : alt >= 58 ? "Normativa" : "Baja",
        tone: alt >= 58 ? "is-ok" : "is-warn"
      },
      {
        key: "ctrl",
        label: "Control Percibido (7 ítems · rango 7–49)",
        score: ctrl,
        min: 7,
        max: 49,
        scoreText: `${ctrl} / 49`,
        pct: Math.round(((ctrl - 7) / 42) * 100),
        refPct: Math.round(((35.4 - 7) / 42) * 100),
        refTitle: "Media referencial Dennis & Vander Wal (2010): 35.4 ± 7.0",
        metaText: "Tendencia a percibir las situaciones difíciles como manejables y confiar en la propia capacidad de afrontamiento (Media ref. 35.4 ± 7.0).",
        level: ctrl >= 42 ? "Alto" : ctrl >= 28 ? "Normativo" : "Bajo",
        tone: ctrl >= 28 ? "is-ok" : "is-danger"
      }
    ];

    return {
      total,
      alt,
      ctrl,
      heroValue: String(total),
      heroSub: "rango 20–140",
      totalBand,
      normTrack: {
        title: "Escala global de Flexibilidad Cognitiva CFI (Dennis & Vander Wal, 2010)",
        valueText: `Total: ${total} / 140`,
        posPct: clampPct(((total - 20) / 120) * 100),
        gradient: "linear-gradient(90deg, #fecaca 0%, #fee2e2 56.7%, #e0e7ff 56.7%, #c7d2fe 80.8%, #d1fae5 80.8%, #a7f3d0 100%)",
        ticks: ["20–88 · Rigidez", "89–116 · Promedio", "117–140 · Alta"]
      },
      subscaleHeading: "2 factores de flexibilidad cognitiva (línea = media Dennis & Vander Wal, 2010)",
      subscales,
      secondaryHeading: "Promedios normalizados (escala 1–7)",
      secondaryGridCols: 2,
      secondaryCards: [
        { title: "Media Alternativas (1–7)", valueText: `${(alt / 13).toFixed(2)} / 7.00` },
        { title: "Media Control (1–7)", valueText: `${(ctrl / 7).toFixed(2)} / 7.00` }
      ],
      auditSummary: "Ver tabla de auditoría de corrección (20 ítems · 6 ítems inversos recodificados: 2, 4, 7, 9, 11, 17)",
      auditColumns: ["#", "Ítem", "Factor", "Resp.", "Clave", "Pto."],
      auditRows: scoredItems.map((it) => ({
        num: it.num,
        text: it.text,
        group: subMap[it.subscale],
        raw: String(it.raw),
        keyTag: it.reverse ? "Inverso (8−r)" : "Directo",
        isReverse: it.reverse,
        scored: String(it.scored)
      })),
      scoredItems,
      buildReportText(inst) {
        return [
          `KhipuPsi (Piloto) — Informe Psicométrico Orientativo: ${inst.sigla}`,
          `Instrumento: ${inst.nombre} (${inst.id})`,
          `Puntaje Global CFI: ${total} / 140 (${totalBand.label})`,
          `- Alternativas (13 ítems): ${alt} / 91 (media ${(alt / 13).toFixed(2)}/7)`,
          `- Control (7 ítems): ${ctrl} / 49 (media ${(ctrl / 7).toFixed(2)}/7)`,
          "",
          "Clave aplicada: ítems 2, 4, 7, 9, 11 y 17 recodificados automáticamente (8 − respuesta).",
          "Nota ética: Resultado orientativo calculado localmente sin almacenamiento."
        ].join("\n");
      },
      buildCsv() {
        const header = "item,factor,clave,respuesta_1a7,etiqueta_respuesta,puntaje_corregido";
        const rows = scoredItems.map((it) =>
          [it.num, it.subscale, it.reverse ? "inverso" : "directo", it.raw, csvCell(it.rawLabel), it.scored].join(",")
        );
        return [header, ...rows].join("\n");
      },
      csvFilename: "KhipuPsi_CFI_respuestas.csv",
      pdfFilename: "KhipuPsi_Informe_CFI_PDF.html"
    };
  }

  // -------------------------------------------------------------------------
  // 16. P117 · Grit-O (Duckworth et al., 2007)
  // 12 ítems, 1–5, 6 inversos (Consistencia de Intereses: 2, 3, 5, 7, 8, 11 -> 6 - r)
  // -------------------------------------------------------------------------
  const GRIT_OPTIONS = [
    { label: "Nada parecido a mí", short: "1 · Nada", value: 1 },
    { label: "No muy parecido a mí", short: "2 · Poco", value: 2 },
    { label: "Algo parecido a mí", short: "3 · Algo", value: 3 },
    { label: "Bastante parecido a mí", short: "4 · Bastante", value: 4 },
    { label: "Muy parecido a mí", short: "5 · Mucho", value: 5 }
  ];

  const GRIT_ITEMS = [
    { num: 1, text: "He superado contratiempos para conquistar un desafío importante.", reverse: false, subscale: "pe" },
    { num: 2, text: "Las nuevas ideas y proyectos a veces me distraen de los anteriores.", reverse: true, subscale: "ci" },
    { num: 3, text: "Mis intereses cambian de un año a otro.", reverse: true, subscale: "ci" },
    { num: 4, text: "Los contratiempos o tropiezos no me desaniman.", reverse: false, subscale: "pe" },
    { num: 5, text: "Me he obsesionado con una idea o proyecto por un corto tiempo, pero luego perdí el interés.", reverse: true, subscale: "ci" },
    { num: 6, text: "Soy una persona muy trabajadora y esforzada.", reverse: false, subscale: "pe" },
    { num: 7, text: "A menudo me fijo una meta, pero luego decido perseguir otra distinta.", reverse: true, subscale: "ci" },
    { num: 8, text: "Me cuesta mantener la concentración en proyectos que toman más de unos meses completar.", reverse: true, subscale: "ci" },
    { num: 9, text: "Termino todo lo que empiezo.", reverse: false, subscale: "pe" },
    { num: 10, text: "He alcanzado una meta que requirió años de trabajo.", reverse: false, subscale: "pe" },
    { num: 11, text: "Cada pocos meses me intereso en nuevas actividades u objetivos.", reverse: true, subscale: "ci" },
    { num: 12, text: "Soy una persona diligente y dedicada.", reverse: false, subscale: "pe" }
  ];

  function computeGritO(spec, rawAnswers) {
    const subMap = { pe: "Perseverancia", ci: "Consistencia Intereses" };
    const scoredItems = spec.items.map((item, idx) => {
      const raw = Number(rawAnswers[idx]) || 1;
      const scored = item.reverse ? 6 - raw : raw;
      const opt = spec.options.find((o) => o.value === raw);
      return { ...item, raw, scored, rawLabel: opt ? opt.label : String(raw) };
    });

    const sum = scoredItems.reduce((a, i) => a + i.scored, 0);
    const mean = sum / 12;
    const meanStr = mean.toFixed(2);
    const peMean = scoredItems.filter((i) => i.subscale === "pe").reduce((a, i) => a + i.scored, 0) / 6;
    const ciMean = scoredItems.filter((i) => i.subscale === "ci").reduce((a, i) => a + i.scored, 0) / 6;

    let totalBand = {
      label: "Determinación (Grit) moderada (3.00–3.79)",
      tone: "is-ok",
      text: "Nivel intermedio de pasión y perseverancia para metas a largo plazo (Duckworth et al., 2007; media adultos ~3.40 ± 0.69)."
    };
    if (mean >= 3.8) {
      totalBand = {
        label: "Alta determinación y perseverancia (≥ 3.80)",
        tone: "is-ok",
        text: "Elevada estabilidad de intereses y constancia sostenida ante obstáculos para alcanzar metas de largo plazo."
      };
    } else if (mean < 3.0) {
      totalBand = {
        label: "Determinación en desarrollo (< 3.00)",
        tone: "is-warn",
        text: "Tendencia a cambiar de objetivos con frecuencia o desanimarse ante obstáculos prolongados. Útil para orientar metas académicas o laborales."
      };
    }

    const subscales = [
      {
        key: "pe",
        label: "Perseverancia del Esfuerzo (6 ítems directos)",
        score: Number(peMean.toFixed(2)),
        min: 1,
        max: 5,
        scoreText: `${peMean.toFixed(2)} / 5.00`,
        pct: Math.round(((peMean - 1) / 4) * 100),
        refPct: Math.round(((3.70 - 1) / 4) * 100),
        refTitle: "Media referencial adultos (~3.70/5)",
        metaText: "Constancia, esfuerzo sostenido y recuperación frente a tropiezos (ítems 1, 4, 6, 9, 10, 12).",
        level: peMean >= 3.8 ? "Alta" : peMean >= 3.0 ? "Moderada" : "Baja",
        tone: peMean >= 3.0 ? "is-ok" : "is-warn"
      },
      {
        key: "ci",
        label: "Consistencia de Intereses (6 ítems inversos)",
        score: Number(ciMean.toFixed(2)),
        min: 1,
        max: 5,
        scoreText: `${ciMean.toFixed(2)} / 5.00`,
        pct: Math.round(((ciMean - 1) / 4) * 100),
        refPct: Math.round(((3.10 - 1) / 4) * 100),
        refTitle: "Media referencial adultos (~3.10/5)",
        metaText: "Estabilidad de objetivos y foco en proyectos de varios meses/años tras recodificar ítems 2, 3, 5, 7, 8 y 11.",
        level: ciMean >= 3.8 ? "Alta" : ciMean >= 3.0 ? "Moderada" : "Baja",
        tone: ciMean >= 3.0 ? "is-ok" : "is-warn"
      }
    ];

    return {
      total: Number(meanStr),
      sum,
      heroValue: meanStr,
      heroSub: "media 1.0–5.0",
      totalBand,
      normTrack: {
        title: "Escala de Determinación Grit-O (Duckworth et al., 2007)",
        valueText: `Media: ${meanStr} / 5.00 (suma ${sum}/60)`,
        posPct: clampPct(((mean - 1) / 4) * 100),
        gradient: "linear-gradient(90deg, #fef3c7 0%, #fde68a 50%, #e0e7ff 50%, #c7d2fe 70%, #d1fae5 70%, #a7f3d0 100%)",
        ticks: ["1.0–2.99 · En desarrollo", "3.0–3.79 · Moderado", "3.8–5.0 · Alto"]
      },
      subscaleHeading: "2 dimensiones del Grit (media 1–5 · línea = referencia Duckworth)",
      subscales,
      secondaryHeading: "Resumen cuantitativo",
      secondaryGridCols: 2,
      secondaryCards: [
        { title: "Perseverancia (suma 6–30)", valueText: `${Math.round(peMean * 6)} / 30` },
        { title: "Consistencia (suma 6–30)", valueText: `${Math.round(ciMean * 6)} / 30` }
      ],
      auditSummary: "Ver tabla de auditoría de corrección (12 ítems · 6 ítems inversos de Consistencia: 2, 3, 5, 7, 8, 11)",
      auditColumns: ["#", "Ítem", "Subescala", "Resp.", "Clave", "Pto."],
      auditRows: scoredItems.map((it) => ({
        num: it.num,
        text: it.text,
        group: subMap[it.subscale],
        raw: String(it.raw),
        keyTag: it.reverse ? "Inverso (6−r)" : "Directo",
        isReverse: it.reverse,
        scored: String(it.scored)
      })),
      scoredItems,
      buildReportText(inst) {
        return [
          `KhipuPsi (Piloto) — Informe Psicométrico Orientativo: ${inst.sigla}`,
          `Instrumento: ${inst.nombre} (${inst.id})`,
          `Grit Global (Media): ${meanStr} / 5.00 (Suma: ${sum}/60 · ${totalBand.label})`,
          `- Perseverancia del Esfuerzo: ${peMean.toFixed(2)} / 5.00`,
          `- Consistencia de Intereses (invertida): ${ciMean.toFixed(2)} / 5.00`,
          "",
          "Clave aplicada: ítems 2, 3, 5, 7, 8 y 11 recodificados (6 − respuesta).",
          "Nota ética: Resultado orientativo calculado localmente sin almacenamiento."
        ].join("\n");
      },
      buildCsv() {
        const header = "item,subescala,clave,respuesta_1a5,etiqueta_respuesta,puntaje_corregido";
        const rows = scoredItems.map((it) =>
          [it.num, it.subscale, it.reverse ? "inverso" : "directo", it.raw, csvCell(it.rawLabel), it.scored].join(",")
        );
        return [header, ...rows].join("\n");
      },
      csvFilename: "KhipuPsi_GritO_respuestas.csv",
      pdfFilename: "KhipuPsi_Informe_GritO_PDF.html"
    };
  }

  // =========================================================================
  // REGISTRO DEL PACK 2 (10 PRUEBAS ADICIONALES) EN KHIPUPSI_PILOT_ENGINE
  // =========================================================================
  const PACK2_TESTS = {
    P047: {
      id: "P047",
      sigla: "TMMS-24",
      shortTitle: "Escala de Inteligencia Emocional TMMS-24",
      subtitle: "Inteligencia emocional percibida · 24 ítems · 3 ejes (Atención, Claridad, Reparación)",
      kind: "likert",
      blockSize: 6,
      kpis: [
        ["Extensión", "24 ítems"],
        ["Dimensiones", "3 ejes (8 c/u)"],
        ["Puntuación", "8–40 por eje"],
        ["Duración aprox.", "4–6 min"]
      ],
      singlePrompt: "Indica tu grado de acuerdo con cada afirmación sobre tus emociones y sentimientos:",
      consigna:
        "A continuación encontrarás 24 afirmaciones sobre tus emociones y sentimientos. Indica tu grado de acuerdo con cada una desde 1 (Nada de acuerdo) hasta 5 (Totalmente de acuerdo). No hay respuestas correctas o incorrectas.",
      sourceNote:
        "Adaptación española de Fernández-Berrocal et al. (2004) a partir de Salovey et al. (1995). Las 3 subescalas se interpretan de forma independiente con baremos diferenciados por sexo (Atención presenta curva óptima intermedia).",
      options: TMMS_OPTIONS,
      items: TMMS_ITEMS,
      compute: computeTmms24
    },

    P162: {
      id: "P162",
      sigla: "AQ (Buss-Perry)",
      shortTitle: "Cuestionario de Agresión de Buss y Perry",
      subtitle: "Evaluación multidimensional · 29 ítems · 4 factores · 2 ítems inversos",
      kind: "likert",
      blockSize: 6,
      kpis: [
        ["Extensión", "29 ítems"],
        ["Factores", "4 subescalas"],
        ["Clave inversa", "2 ítems (#9, #16)"],
        ["Duración aprox.", "6–8 min"]
      ],
      singlePrompt: "Indica en qué medida esta frase te describe o es característica de ti:",
      consigna:
        "Indica en qué medida cada afirmación es característica o verdadera respecto a ti, utilizando la escala de 1 (Completamente falso para mí) a 5 (Completamente verdadero para mí). Responde con espontaneidad.",
      sourceNote:
        "Clave oficial de Buss & Perry (1992), adaptación hispana de Andreu et al. (2002) y validación peruana (Matalinares et al.). Ítems 9 y 16 recodificados automáticamente (6 − respuesta).",
      options: AQ_OPTIONS,
      subscales: AQ_SUBSCALES,
      items: AQ_ITEMS,
      compute: computeAq
    },

    P080: {
      id: "P080",
      sigla: "DERS-18",
      shortTitle: "Escala de Dificultades en Regulación Emocional (Breve)",
      subtitle: "Regulación emocional · 18 ítems · 6 subescalas · 3 ítems inversos",
      kind: "likert",
      blockSize: 6,
      kpis: [
        ["Extensión", "18 ítems"],
        ["Dimensiones", "6 subescalas (3 c/u)"],
        ["Clave inversa", "3 ítems (#1, #4, #6)"],
        ["Duración aprox.", "4–6 min"]
      ],
      singlePrompt: "Indica con qué frecuencia se aplica esta afirmación en tu experiencia habitual:",
      consigna:
        "Indica con qué frecuencia se aplican a ti las siguientes afirmaciones, desde 1 (Casi nunca: 0–10%) hasta 5 (Casi siempre: 91–100%).",
      sourceNote:
        "Versión breve validada DERS-18 de Victor & Klonsky (2016) basada en Gratz & Roemer (2004). Los 3 ítems de Conciencia (#1, #4 y #6) se recodifican automáticamente (6 − respuesta).",
      options: DERS_OPTIONS,
      subscales: DERS_SUBSCALES,
      items: DERS_ITEMS,
      compute: computeDers18
    },

    P188: {
      id: "P188",
      sigla: "SCS-SF",
      shortTitle: "Escala de Autocompasión (Versión Breve)",
      subtitle: "Bienestar y autocuidado · 12 ítems · 2 polos y 6 facetas · 6 ítems inversos",
      kind: "likert",
      blockSize: 4,
      kpis: [
        ["Extensión", "12 ítems"],
        ["Estructura", "2 polos · 6 facetas"],
        ["Clave inversa", "6 ítems (6−r)"],
        ["Duración aprox.", "3–4 min"]
      ],
      singlePrompt: "¿Con qué frecuencia actúas contigo mismo(a) de esta manera en momentos difíciles?",
      consigna:
        "Lee cuidadosamente cada afirmación e indica con qué frecuencia te comportas de la manera descrita cuando atraviesas momentos difíciles o cometes errores, desde 1 (Casi nunca) hasta 5 (Casi siempre).",
      sourceNote:
        "Versión breve SCS-SF de Raes, Pommier, Neff & Van Gucht (2011; permiso abierto de K. Neff para uso académico/clínico) y adaptación española de García-Campayo et al. (2014). Ítems 1, 4, 8, 9, 11 y 12 recodificados (6 − respuesta).",
      options: SCS_OPTIONS,
      items: SCS_ITEMS,
      compute: computeScsSf
    },

    P050: {
      id: "P050",
      sigla: "MHC-SF",
      shortTitle: "Continuo de Salud Mental (Forma Breve)",
      subtitle: "Salud mental positiva · 14 ítems · 3 ejes + Algoritmo Florecimiento (Keyes)",
      kind: "likert",
      blockSize: 5,
      kpis: [
        ["Extensión", "14 ítems"],
        ["Escala", "0–5 (6 niveles)"],
        ["Algoritmo", "Keyes (3 categorías)"],
        ["Duración aprox.", "3–5 min"]
      ],
      singlePrompt: "Durante el ÚLTIMO MES, ¿con qué frecuencia te sentiste de esta manera?",
      consigna:
        "Las siguientes preguntas describen cómo te has sentido durante el último mes. Selecciona la opción que mejor indique con qué frecuencia experimentaste cada sensación, desde 0 (Nunca) hasta 5 (Todos los días).",
      sourceNote:
        "Clave oficial y algoritmo diagnóstico categorial de Corey L. M. Keyes (2002, 2008, 2009): Bienestar Emocional (1–3), Social (4–8) y Psicológico (9–14), con clasificación en Florecimiento, Salud Mental Moderada o Languidecimiento.",
      options: MHC_OPTIONS,
      items: MHC_ITEMS,
      compute: computeMhcSf
    },

    P158: {
      id: "P158",
      sigla: "MSPSS",
      shortTitle: "Escala Multidimensional de Apoyo Social Percibido",
      subtitle: "Red de soporte · 12 ítems · Escala 1–7 · 3 fuentes (Familia, Amigos, Persona Especial)",
      kind: "likert",
      blockSize: 4,
      kpis: [
        ["Extensión", "12 ítems"],
        ["Fuentes", "3 subescalas (4 c/u)"],
        ["Escala", "Likert 1–7"],
        ["Duración aprox.", "3–4 min"]
      ],
      singlePrompt: "Indica tu grado de acuerdo con esta afirmación sobre tu red de apoyo (1 a 7):",
      consigna:
        "Nos interesa conocer cómo te sientes respecto a las siguientes afirmaciones sobre tu red de apoyo. Lee cada frase y selecciona un número del 1 (Totalmente en desacuerdo) al 7 (Totalmente de acuerdo).",
      sourceNote:
        "Escala de acceso libre de Zimet et al. (1988) con evidencias psicométricas en población peruana. Puntuación promedio 1–7 por fuente (Otros Significativos, Familia y Amigos) y rúbrica oficial de Zimet.",
      options: LIKERT_1_7_AGREE,
      items: MSPSS_ITEMS,
      compute: computeMspss
    },

    P252: {
      id: "P252",
      sigla: "ERQ",
      shortTitle: "Cuestionario de Autorregulación Emocional",
      subtitle: "Estrategias emocionales · 10 ítems · Escala 1–7 · Reevaluación vs. Supresión",
      kind: "likert",
      blockSize: 5,
      kpis: [
        ["Extensión", "10 ítems"],
        ["Estrategias", "2 ejes independientes"],
        ["Escala", "Likert 1–7"],
        ["Duración aprox.", "2–4 min"]
      ],
      singlePrompt: "Indica cuánto estás de acuerdo con esta afirmación sobre cómo manejas tus emociones (1 a 7):",
      consigna:
        "Queremos hacerte algunas preguntas sobre tu vida emocional, especialmente cómo controlas y regulas tus emociones. Califica cada enunciado del 1 (Totalmente en desacuerdo) al 7 (Totalmente de acuerdo).",
      sourceNote:
        "Instrumento abierto de Gross & John (2003), adaptación española (Cabello et al., 2013) y validación peruana (Gargurevich & Matos, 2010). Puntuación independiente en Reevaluación Cognitiva (6 ítems) y Supresión Expresiva (4 ítems).",
      options: LIKERT_1_7_AGREE,
      items: ERQ_ITEMS,
      compute: computeErq
    },

    P041: {
      id: "P041",
      sigla: "EAR / RSES",
      shortTitle: "Escala de Autoestima de Rosenberg",
      subtitle: "Autovaloración global · 10 ítems · 5 ítems inversos · Rango 10–40",
      kind: "likert",
      blockSize: 5,
      kpis: [
        ["Extensión", "10 ítems"],
        ["Clave inversa", "5 ítems (#2,5,6,8,9)"],
        ["Rango total", "10–40 pts"],
        ["Duración aprox.", "2–3 min"]
      ],
      singlePrompt: "Indica tu grado de acuerdo con esta afirmación sobre cómo te percibes habitualmente:",
      consigna:
        "A continuación se presentan 10 frases relacionadas con sentimientos generales hacia ti mismo(a). Marca la alternativa que mejor represente tu grado de acuerdo con cada afirmación.",
      sourceNote:
        "Escala de dominio público de Morris Rosenberg (1965), adaptación española (Martín-Albo et al., 2007) y validación peruana (Ventura-León et al., 2018; incluye reporte complementario de 9 ítems sin el ítem 8). Ítems 2, 5, 6, 8 y 9 recodificados (5 − respuesta).",
      options: RSES_OPTIONS,
      items: RSES_ITEMS,
      compute: computeRses
    },

    P449: {
      id: "P449",
      sigla: "CFI",
      shortTitle: "Inventario de Flexibilidad Cognitiva",
      subtitle: "Evaluación cognitivo-conductual · 20 ítems · Escala 1–7 · Alternativas y Control",
      kind: "likert",
      blockSize: 5,
      kpis: [
        ["Extensión", "20 ítems"],
        ["Factores", "Alternativas · Control"],
        ["Clave inversa", "6 ítems (8−r)"],
        ["Duración aprox.", "5–7 min"]
      ],
      singlePrompt: "Indica tu grado de acuerdo con esta forma de pensar ante situaciones difíciles (1 a 7):",
      consigna:
        "Utiliza la escala del 1 (Totalmente en desacuerdo) al 7 (Totalmente de acuerdo) para indicar en qué medida estás de acuerdo con cada afirmación sobre cómo piensas y afrontas situaciones difíciles.",
      sourceNote:
        "Clave oficial de Dennis & Vander Wal (2010; apéndice publicado de uso abierto en investigación). Ítems 2, 4, 7, 9, 11 y 17 recodificados automáticamente (8 − respuesta); subescalas Alternativas (13 ítems) y Control (7 ítems).",
      options: LIKERT_1_7_AGREE,
      items: CFI_ITEMS,
      compute: computeCfi
    },

    P117: {
      id: "P117",
      sigla: "Grit-O",
      shortTitle: "Escala de Determinación y Perseverancia (Grit-O)",
      subtitle: "Organizacional / Académico · 12 ítems · 2 dimensiones · 6 ítems inversos",
      kind: "likert",
      blockSize: 6,
      kpis: [
        ["Extensión", "12 ítems"],
        ["Dimensiones", "Persev. · Consistencia"],
        ["Clave inversa", "6 ítems (6−r)"],
        ["Duración aprox.", "3–4 min"]
      ],
      singlePrompt: "¿Qué tanto se parece esta afirmación a ti en tus metas y proyectos a largo plazo?",
      consigna:
        "Responde con honestidad indicando cuánto se parece cada afirmación a tu forma habitual de trabajar hacia tus metas, desde 1 (Nada parecido a mí) hasta 5 (Muy parecido a mí).",
      sourceNote:
        "Escala original de uso libre educativo/investigativo de Duckworth, Peterson, Matthews & Kelly (2007). Los 6 ítems de Consistencia de Intereses (2, 3, 5, 7, 8 y 11) se recodifican automáticamente (6 − respuesta).",
      options: GRIT_OPTIONS,
      items: GRIT_ITEMS,
      compute: computeGritO
    }
  };

  if (typeof window !== "undefined" && window.KHIPUPSI_PILOT_ENGINE) {
    window.KHIPUPSI_PILOT_ENGINE.registerTests(PACK2_TESTS);
  }
  if (typeof module !== "undefined" && module.exports) {
    module.exports = PACK2_TESTS;
  }
})();
