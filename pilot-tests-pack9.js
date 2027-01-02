(function () {
  "use strict";

  // =========================================================================
  // KhipuPsi — Pack 9 (Cierre 144/144) de Pruebas Interactivas Piloto
  // Incluye las últimas 12 pruebas libre_directo no tamizaje (total: 144).
  // Las 10 neuropsicológicas se implementan explícitamente como hojas de
  // registro y corrección clínica estructurada para el evaluador.
  //   133. P042 · PSS-10 (Estrés Percibido — 10 ítems, 0–4, 4 inv.)
  //   134. P443 · Y-BOCS (Obsesiones y Compulsiones — 10 ítems clínicos, 0–4)
  //   135. P132 · TMT-A/B (Hoja de registro Trail Making — 6 ítems, 0–3)
  //   136. P173 · ACE-III / ACE-Pe (Hoja de corrección 5 dominios — 15 ítems)
  //   137. P223 · UDS3-NB (Hoja de registro 5 dominios — 15 ítems, 0–4)
  //   138. P224 · RAVLT (Hoja de registro por ensayos — 10 ítems, 0–3)
  //   139. P226 · SRT (Buschke — Hoja de registro 6 ensayos, 0–3)
  //   140. P268 · WAT / TAP (Corrección dicotómica 30 palabras, 0–1)
  //   141. P270 · VFT (Fluidez Verbal — registro fonológico/semántico, 0–4)
  //   142. P337 · FAB (Batería Evaluación Frontal — 6 subpruebas, 0–3, máx 18)
  //   143. P402 · Token Test (Breve — 6 partes estructuradas, 0–3)
  //   144. P408 · RMET (Hoja de registro 36 láminas en 6 bloques, 0–1)
  // =========================================================================

  function clampPct(v) {
    return Math.max(0, Math.min(100, Math.round(v)));
  }

  function csvCell(value) {
    const s = String(value === null || value === undefined ? "" : value);
    return `"${s.replace(/"/g, '""')}"`;
  }

  const OPT_0_1_OK = [
    { label: "Error / Incorrecto (0)", short: "0 · Error", value: 0 },
    { label: "Acierto / Correcto (1)", short: "1 · Acierto", value: 1 }
  ];

  const OPT_0_3_PERF = [
    { label: "Alteración severa / No logra (0)", short: "0 · Severo", value: 0 },
    { label: "Rendimiento bajo / Con errores (1)", short: "1 · Bajo", value: 1 },
    { label: "Rendimiento adecuado / Leve (2)", short: "2 · Adecuado", value: 2 },
    { label: "Rendimiento óptimo / Sin errores (3)", short: "3 · Óptimo", value: 3 }
  ];

  const OPT_0_4_FREQ = [
    { label: "Nunca", short: "0 · Nunca", value: 0 },
    { label: "Casi nunca", short: "1 · Casi nunca", value: 1 },
    { label: "De vez en cuando", short: "2 · A veces", value: 2 },
    { label: "A menudo", short: "3 · A menudo", value: 3 },
    { label: "Muy a menudo", short: "4 · Muy frec.", value: 4 }
  ];

  const OPT_0_4_CLIN = [
    { label: "Ninguno / Ausente (0)", short: "0 · Ninguno", value: 0 },
    { label: "Leve (1)", short: "1 · Leve", value: 1 },
    { label: "Moderado (2)", short: "2 · Moderado", value: 2 },
    { label: "Severo (3)", short: "3 · Severo", value: 3 },
    { label: "Extremo (4)", short: "4 · Extremo", value: 4 }
  ];

  const OPT_0_4_PERF = [
    { label: "Déficit marcado (0)", short: "0 · Déficit", value: 0 },
    { label: "Bajo lo esperado (1)", short: "1 · Bajo", value: 1 },
    { label: "Promedio bajo (2)", short: "2 · Med. bajo", value: 2 },
    { label: "Promedio esperado (3)", short: "3 · Esperado", value: 3 },
    { label: "Sobresaliente / Óptimo (4)", short: "4 · Óptimo", value: 4 }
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

  function makeSpec(cfg) {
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
      const totalPct = clampPct(((total - minTotal) / Math.max(1, maxTotal - minTotal)) * 100);
      const highIsRisk = Boolean(cfg.highIsRisk);
      const bandInfo = levelFromPct(totalPct, highIsRisk);

      const totalBand = cfg.classify
        ? cfg.classify({ total, mean: globalMean, pct: totalPct })
        : {
            label: `${cfg.sigla} · Nivel ${bandInfo.level.toLowerCase()}`,
            tone: bandInfo.tone,
            text: cfg.bandNote || `Resultado en ${spec.shortTitle} (${total} / ${maxTotal}). Uso orientativo y contextual.`
          };

      const subscales = Object.keys(subLabels).map((key) => {
        const arr = scoredItems.filter((i) => i.subscale === key);
        const sMin = arr.length * minVal;
        const sMax = arr.length * maxVal;
        const sSum = arr.reduce((a, i) => a + i.scored, 0);
        const sMean = sSum / Math.max(1, arr.length);
        const pct = clampPct(((sSum - sMin) / Math.max(1, sMax - sMin)) * 100);
        const lv = levelFromPct(pct, highIsRisk);
        return {
          key,
          label: `${subLabels[key]} (${arr.length} ítems)`,
          score: sSum,
          min: sMin,
          max: sMax,
          scoreText: `${sSum} / ${sMax}`,
          pct,
          refPct: 50,
          refTitle: `Punto medio (${Math.round((sMin + sMax) / 2)})`,
          metaText: `Media ${sMean.toFixed(2)} / ${maxVal}.00`,
          level: lv.level,
          tone: lv.tone
        };
      });

      return {
        total,
        heroValue: String(total),
        heroSub: `Total (${minTotal}–${maxTotal})`,
        totalBand,
        normTrack: {
          title: `${cfg.sigla} · Posición en la escala`,
          valueText: `Total ${total} / ${maxTotal}`,
          posPct: totalPct,
          gradient: highIsRisk ? GRAD_HIGH_BAD : GRAD_LOW_HIGH,
          ticks: [`${minTotal} · Bajo`, `${Math.round((minTotal + maxTotal) / 2)} · Medio`, `${maxTotal} · Alto`]
        },
        subscaleHeading: `Perfil dimensional ${cfg.sigla}`,
        subscales,
        secondaryHeading: "Resumen psicométrico",
        secondaryCards: [
          { title: "Puntaje total", valueText: `${total} / ${maxTotal}` },
          { title: "Media por ítem", valueText: `${globalMean.toFixed(2)} / ${maxVal}.00` }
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
            `KhipuPsi (Piloto) — Informe Orientativo: ${inst ? inst.sigla : cfg.sigla}`,
            `Instrumento: ${inst ? inst.nombre : cfg.shortTitle}`,
            `Resultado: ${total} / ${maxTotal} (media ${globalMean.toFixed(2)})`,
            `Interpretación orientativa: ${totalBand.label}`,
            totalBand.text,
            "",
            "Dimensiones:",
            ...subscales.map((s) => `- ${s.label}: ${s.scoreText} (${s.level})`),
            "",
            "Nota ética: Registro y corrección local en el navegador. No almacena datos ni sustituye juicio clínico ni aplicación estandarizada con láminas/cronómetro.",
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
      singlePrompt: cfg.singlePrompt || "Selecciona la opción correspondiente:",
      consigna: cfg.consigna,
      sourceNote: cfg.sourceNote,
      options: cfg.options,
      items,
      compute
    };
  }

  function grouped(pairs) {
    const out = [];
    pairs.forEach(([sub, list]) => list.forEach((t) => out.push([t, sub])));
    return out;
  }

  const PACK9_TESTS = {
    // 133. P042 · PSS-10 (Cohen et al., 1983)
    P042: makeSpec({
      id: "P042", sigla: "PSS-10", shortTitle: "Escala de Estrés Percibido (PSS-10)",
      subtitle: "Emocional · 10 ítems · 4 inversos (4, 5, 7, 8) · 0–4",
      blockSize: 5, options: OPT_0_4_FREQ, reverse: [4, 5, 7, 8], highIsRisk: true,
      subLabels: { estres: "Estrés Percibido (Distress)", control: "Afrontamiento / Control (recod.)" },
      kpis: [["Extensión", "10 ítems"], ["Rango", "0–40 pts"], ["Clave inversa", "4, 5, 7, 8"], ["Duración", "2–3 min"]],
      consigna: "Durante el último mes, ¿con qué frecuencia has sentido o pensado lo siguiente? (0 = Nunca a 4 = Muy a menudo).",
      sourceNote: "Cohen, Kamarck & Mermelstein (1983). Ítems 4, 5, 7 y 8 recodificados automáticamente (4 − r).",
      classify: ({ total }) =>
        total >= 27
          ? { label: `Estrés percibido alto (${total}/40)`, tone: "is-danger", text: "Percepción elevada de sobrecarga y baja predictibilidad en el último mes." }
          : total >= 14
            ? { label: `Estrés percibido moderado (${total}/40)`, tone: "is-warn", text: "Nivel moderado de demandas percibidas; conviene monitorear estrategias de regulación." }
            : { label: `Estrés percibido bajo (${total}/40)`, tone: "is-ok", text: "Adecuada sensación de manejo frente a las demandas cotidianas." },
      items: [
        ["¿Con qué frecuencia te has sentido afectado(a) por algo que ocurrió inesperadamente?", "estres"],
        ["¿Con qué frecuencia has sentido que no podías controlar las cosas importantes de tu vida?", "estres"],
        ["¿Con qué frecuencia te has sentido nervioso(a) o estresado(a)?", "estres"],
        ["¿Con qué frecuencia has estado seguro(a) sobre tu capacidad para manejar tus problemas personales?", "control"],
        ["¿Con qué frecuencia has sentido que las cosas te van bien?", "control"],
        ["¿Con qué frecuencia has sentido que no podías afrontar todas las cosas que tenías que hacer?", "estres"],
        ["¿Con qué frecuencia has podido controlar las dificultades de tu vida?", "control"],
        ["¿Con qué frecuencia has sentido que tenías todo bajo control?", "control"],
        ["¿Con qué frecuencia has estado enfadado(a) porque las cosas estaban fuera de tu control?", "estres"],
        ["¿Con qué frecuencia has sentido que las dificultades se acumulaban tanto que no podías superarlas?", "estres"]
      ]
    }),

    // 134. P443 · Y-BOCS (Goodman et al., 1989 — hoja de puntuación clínica)
    P443: makeSpec({
      id: "P443", sigla: "Y-BOCS", shortTitle: "Escala de Obsesiones y Compulsiones (Y-BOCS)",
      subtitle: "Clínica · Hoja de puntuación · 10 ítems (0–4) · Máx. 40",
      blockSize: 5, options: OPT_0_4_CLIN, highIsRisk: true,
      subLabels: { obsesiones: "Obsesiones (1–5)", compulsiones: "Compulsiones (6–10)" },
      kpis: [["Extensión", "10 ítems"], ["Rango", "0–40 pts"], ["Subescalas", "Obs. + Comp."], ["Uso", "Entrevista clínica"]],
      consigna: "Hoja de calificación clínica (para ser completada por profesional tras entrevista). Califica cada criterio de 0 (Ausente) a 4 (Extremo).",
      sourceNote: "Goodman et al. (1989), Yale-Brown Obsessive Compulsive Scale (uso clínico/investigativo).",
      classify: ({ total }) =>
        total >= 32
          ? { label: `Severidad extrema (${total}/40)`, tone: "is-danger", text: "Rango extremo de severidad (32–40). Requiere evaluación clínica especializada." }
          : total >= 24
            ? { label: `Severidad grave (${total}/40)`, tone: "is-danger", text: "Rango grave (24–31). Confirmar impacto funcional mediante entrevista." }
            : total >= 16
              ? { label: `Severidad moderada (${total}/40)`, tone: "is-warn", text: "Rango moderado (16–23)." }
              : total >= 8
                ? { label: `Severidad leve (${total}/40)`, tone: "is-warn", text: "Rango leve (8–15)." }
                : { label: `Subclínico (${total}/40)`, tone: "is-ok", text: "Rango subclínico (0–7)." },
      items: grouped([
        ["obsesiones", [
          "Tiempo ocupado por pensamientos obsesivos.",
          "Interferencia de las obsesiones en la vida diaria.",
          "Malestar subjetivo asociado a las obsesiones.",
          "Resistencia frente a las obsesiones.",
          "Grado de control sobre los pensamientos obsesivos."
        ]],
        ["compulsiones", [
          "Tiempo dedicado a conductas compulsivas.",
          "Interferencia de las compulsiones en la vida diaria.",
          "Malestar si se impide realizar la compulsión.",
          "Resistencia frente a las compulsiones.",
          "Grado de control sobre las conductas compulsivas."
        ]]
      ])
    }),

    // 135. P132 · TMT-A/B (Hoja de registro neuropsicológico)
    P132: makeSpec({
      id: "P132", sigla: "TMT-A/B", shortTitle: "Trail Making Test (Hoja de Registro A y B)",
      subtitle: "Neuropsicológica · Hoja de registro del evaluador · 0–3",
      blockSize: 6, options: OPT_0_3_PERF,
      subLabels: { tmta: "Parte A (Velocidad/Atención)", tmtb: "Parte B (Flexibilidad)" },
      kpis: [["Formato", "Registro clínico"], ["Partes", "TMT-A · TMT-B"], ["Indicadores", "6 criterios"], ["Nota", "Requiere lámina"]],
      consigna: "Registra el desempeño observado tras aplicar físicamente las láminas TMT-A y TMT-B cronometradas.",
      sourceNote: "Reitan (1958), Trail Making Test — hoja digital de registro estructurado.",
      items: grouped([
        ["tmta", [
          "Tiempo de ejecución en Parte A (ajustado por edad/escolaridad).",
          "Precisión en la secuencia numérica (ausencia de errores).",
          "Mantenimiento de atención sostenida durante la Parte A."
        ]],
        ["tmtb", [
          "Tiempo de ejecución en Parte B (alternancia número–letra).",
          "Precisión en la alternancia cognitiva (ausencia de errores).",
          "Razón B/A y flexibilidad ejecutiva global."
        ]]
      ])
    }),

    // 136. P173 · ACE-III / ACE-Pe (Hoja de registro por 5 dominios)
    P173: makeSpec({
      id: "P173", sigla: "ACE-III / ACE-Pe", shortTitle: "Examen Cognitivo de Addenbrooke (Registro)",
      subtitle: "Neuropsicológica · Hoja de registro · 5 dominios · 0–4",
      blockSize: 5, options: OPT_0_4_PERF,
      subLabels: { atencion: "Atención", memoria: "Memoria", fluidez: "Fluidez", lenguaje: "Lenguaje", visoesp: "Visoespacial" },
      kpis: [["Formato", "Registro clínico"], ["Dominios", "5 × 3 criterios"], ["Versión", "Perú (ACE-Pe)"], ["Nota", "Requiere protocolo"]],
      consigna: "Tras aplicar el protocolo ACE-III / ACE-Pe completo, registra el nivel de desempeño obtenido en cada dominio cognitivo.",
      sourceNote: "Hsieh et al. (2013; adaptación peruana ACE-Pe) — hoja digital de registro.",
      items: grouped([
        ["atencion", ["Orientación temporal y espacial.", "Registro inmediato de palabras.", "Atención y cálculo seriado."]],
        ["memoria", ["Recuerdo diferido de nombre y dirección.", "Memoria semántica general.", "Reconocimiento verbal."]],
        ["fluidez", ["Fluidez verbal fonológica (letra).", "Fluidez verbal semántica (animales).", "Estrategia de búsqueda ejecutiva."]],
        ["lenguaje", ["Comprensión y seguimiento de órdenes.", "Denominación de objetos y lectura.", "Repetición y escritura de oraciones."]],
        ["visoesp", ["Copia de figuras geométricas.", "Dibujo del reloj (planificación espacial).", "Percepción visual (letras/puntos)."]]
      ])
    }),

    // 137. P223 · UDS3-NB (Hoja de registro multicomponente)
    P223: makeSpec({
      id: "P223", sigla: "UDS3-NB", shortTitle: "Batería Neuropsicológica UDS3-NB (Registro)",
      subtitle: "Neuropsicológica · Hoja de registro · 5 dominios · 0–4",
      blockSize: 5, options: OPT_0_4_PERF,
      subLabels: { mem: "Memoria Episódica", aten: "Atención y Velocidad", ejec: "Funciones Ejecutivas", leng: "Lenguaje", viso: "Visoconstrucción" },
      kpis: [["Formato", "Registro clínico"], ["Dominios", "5 × 3 criterios"], ["Referencia", "Normas Perú"], ["Nota", "Requiere batería"]],
      consigna: "Registra el perfil de desempeño por dominio cognitivo tras la aplicación estandarizada de la batería UDS3-NB.",
      sourceNote: "Weintraub et al. (2018), Uniform Data Set v3 — hoja de síntesis clínica.",
      items: grouped([
        ["mem", ["Recuerdo inmediato de historia (Craft Story).", "Recuerdo diferido de historia.", "Recuerdo diferido de figura compleja (Benson)."]],
        ["aten", ["Repetición de dígitos en orden directo.", "Repetición de dígitos en orden inverso.", "Velocidad psicomotora (TMT-A)."]],
        ["ejec", ["Flexibilidad cognitiva (TMT-B).", "Fluidez verbal fonológica.", "Organización y monitorización de tareas."]],
        ["leng", ["Denominación por confrontación (MINT).", "Fluidez semántica (animales/vegetales).", "Comprensión de consignas complejas."]],
        ["viso", ["Copia de figura compleja (Benson).", "Integración espacial de elementos.", "Precisión grafomotora."]]
      ])
    }),

    // 138. P224 · RAVLT (Hoja de registro por ensayos)
    P224: makeSpec({
      id: "P224", sigla: "RAVLT", shortTitle: "Aprendizaje Auditivo-Verbal de Rey (Registro)",
      subtitle: "Neuropsicológica · Hoja de registro · 10 indicadores · 0–3",
      blockSize: 5, options: OPT_0_3_PERF,
      subLabels: { aprend: "Curva Aprendizaje (A1–A5)", interf: "Interferencia (B y A6)", diferido: "Diferido y Reconoc." },
      kpis: [["Formato", "Registro clínico"], ["Ensayos", "A1–A5, B, A6, A7"], ["Indicadores", "10 criterios"], ["Nota", "15 palabras"]],
      consigna: "Registra el nivel normativo obtenido por el evaluado tras aplicar la lista de 15 palabras del RAVLT.",
      sourceNote: "Rey (1964) / Schmidt (1996), RAVLT — hoja de registro estructurada.",
      items: grouped([
        ["aprend", ["Ensayo 1 (A1 — span inmediato).", "Ensayo 2 (A2).", "Ensayo 3 (A3).", "Ensayo 4 (A4).", "Ensayo 5 (A5 — aprendizaje acumulado)."]],
        ["interf", ["Lista de interferencia (Lista B).", "Recuerdo post-interferencia (A6).", "Resistencia a la interferencia."]],
        ["diferido", ["Recuerdo diferido a los 20–30 min (A7).", "Reconocimiento auditivo-verbal."]]
      ])
    }),

    // 139. P226 · SRT (Buschke — hoja de registro)
    P226: makeSpec({
      id: "P226", sigla: "SRT (Buschke)", shortTitle: "Recuerdo Selectivo de Buschke (Registro)",
      subtitle: "Neuropsicológica · Hoja de registro · 6 indicadores · 0–3",
      blockSize: 6, options: OPT_0_3_PERF,
      subLabels: { almac: "Almacenamiento (LTS)", recup: "Recuperación (CLTR)" },
      kpis: [["Formato", "Registro clínico"], ["Métricas", "LTS · LTR · CLTR"], ["Indicadores", "6 criterios"], ["Nota", "Aplicación verbal"]],
      consigna: "Registra los índices de almacenamiento y recuperación obtenidos tras administrar el paradigma SRT de Buschke.",
      sourceNote: "Buschke (1973), Selective Reminding Test — hoja de registro clínico.",
      items: grouped([
        ["almac", ["Almacenamiento a largo plazo (LTS).", "Aprendizaje total a lo largo de ensayos.", "Consolidación frente a intrusiones."]],
        ["recup", ["Recuperación a largo plazo (LTR).", "Recuperación consistente a largo plazo (CLTR).", "Recuerdo diferido final."]]
      ])
    }),

    // 140. P268 · WAT / TAP (Corrección dicotómica 30 palabras)
    P268: makeSpec({
      id: "P268", sigla: "WAT / TAP", shortTitle: "Test de Acentuación de Palabras (Registro)",
      subtitle: "Cognitiva · Hoja de corrección · 30 palabras · 0/1",
      blockSize: 6, options: OPT_0_1_OK,
      subLabels: { lect: "Acentuación correcta (0/1)" },
      kpis: [["Formato", "Corrección evaluador"], ["Extensión", "30 ítems"], ["Rango", "0–30 pts"], ["Uso", "Reserva cognitiva"]],
      consigna: "Marca «Acierto (1)» si la persona pronuncia con el acento correcto cada palabra presentada en la lámina oficial WAT/TAP, o «Error (0)».",
      sourceNote: "Del Ser et al. (1997), Test de Acentuación de Palabras — plantilla de corrección 0–30.",
      items: Array.from({ length: 30 }, (_, i) => [`Palabra N.º ${i + 1} de la lámina oficial WAT/TAP.`, "lect"])
    }),

    // 141. P270 · VFT (Fluidez Verbal Fonológica y Semántica)
    P270: makeSpec({
      id: "P270", sigla: "VFT", shortTitle: "Fluidez Verbal (Hoja de Registro)",
      subtitle: "Neuropsicológica · Hoja de registro · 6 tareas · 0–4",
      blockSize: 6, options: OPT_0_4_PERF,
      subLabels: { fonologica: "Fluidez Fonológica (60s)", semantica: "Fluidez Semántica (60s)" },
      kpis: [["Formato", "Registro clínico"], ["Tareas", "3 Fon. · 3 Sem."], ["Duración", "60s c/u"], ["Normas", "Perú"]],
      consigna: "Tras cronometrar 60 segundos por consigna, califica el rendimiento normativo ajustado por edad y escolaridad.",
      sourceNote: "Prueba de Fluidez Verbal Fonológica y Semántica (normas Perú) — hoja de registro.",
      items: grouped([
        ["fonologica", ["Consigna fonológica 1 (ej. letra P o F).", "Consigna fonológica 2 (ej. letra M o A).", "Consigna fonológica 3 (ej. letra R o S)."]],
        ["semantica", ["Categoría semántica 1 (animales).", "Categoría semántica 2 (frutas).", "Control de intrusiones y perseveraciones."]]
      ])
    }),

    // 142. P337 · FAB (Frontal Assessment Battery — 6 subpruebas oficiales, 0–18)
    P337: makeSpec({
      id: "P337", sigla: "FAB", shortTitle: "Batería de Evaluación Frontal (FAB)",
      subtitle: "Neuropsicológica · 6 subpruebas oficiales · Total 0–18",
      blockSize: 6, options: OPT_0_3_PERF,
      subLabels: { ejec: "Funciones Ejecutivas Frontales" },
      kpis: [["Formato", "Registro clínico"], ["Subpruebas", "6 × (0–3 pts)"], ["Rango", "0–18 pts"], ["Autor", "Dubois (2000)"]],
      consigna: "Califica cada una de las 6 subpruebas oficiales de la FAB de 0 a 3 puntos (máximo 18).",
      sourceNote: "Dubois et al. (2000), Frontal Assessment Battery — plantilla oficial 0–18.",
      classify: ({ total }) =>
        total >= 15
          ? { label: `Desempeño frontal conservado (${total}/18)`, tone: "is-ok", text: "Rendimiento ejecutivo dentro del rango esperado (15–18)." }
          : total >= 12
            ? { label: `Desempeño limítrofe / leve (${total}/18)`, tone: "is-warn", text: "Rango intermedio (12–14); interpretar según edad y escolaridad." }
            : { label: `Posible disfunción ejecutiva (${total}/18)`, tone: "is-danger", text: "Puntaje bajo (<12); requiere evaluación neuropsicológica completa." },
      items: grouped([["ejec", [
        "1. Semejanzas (conceptualización abstracta).",
        "2. Fluidez léxica (flexibilidad mental — palabras en 60s).",
        "3. Series motoras de Luria (programación motora).",
        "4. Instrucciones en conflicto (sensibilidad a la interferencia).",
        "5. Go / No-Go (control inhibitorio).",
        "6. Conducta de prensión (autonomía ambiental)."
      ]]])
    }),

    // 143. P402 · Token Test (Breve — 6 partes)
    P402: makeSpec({
      id: "P402", sigla: "Token Test", shortTitle: "Token Test Abreviado (Hoja de Registro)",
      subtitle: "Neuropsicológica · 6 partes · Comprensión verbal · 0–3",
      blockSize: 6, options: OPT_0_3_PERF,
      subLabels: { comp: "Comprensión Verbal (Partes 1–6)" },
      kpis: [["Formato", "Registro clínico"], ["Partes", "6 niveles"], ["Rango", "0–18 pts"], ["Uso", "Pediátrico/Lenguaje"]],
      consigna: "Registra el desempeño en cada una de las 6 partes del Token Test tras aplicar los comandos con fichas.",
      sourceNote: "De Renzi & Faglioni (1978), Token Test abreviado — hoja de registro por partes.",
      items: grouped([["comp", [
        "Parte 1 — Órdenes simples de 1 elemento (color/forma).",
        "Parte 2 — Órdenes con tamaño, color y forma.",
        "Parte 3 — Dos elementos simples sin tamaño.",
        "Parte 4 — Dos elementos con atributo de tamaño.",
        "Parte 5 — Relaciones espaciales y preposiciones.",
        "Parte 6 — Órdenes sintácticas complejas."
      ]]])
    }),

    // 144. P408 · RMET (Hoja de registro de 36 láminas, 0/1)
    P408: makeSpec({
      id: "P408", sigla: "RMET", shortTitle: "Lectura de la Mente en la Mirada (Registro)",
      subtitle: "Cognitiva / Social · Hoja de corrección · 36 láminas · 0/1",
      blockSize: 6, options: OPT_0_1_OK,
      subLabels: { tom: "Teoría de la Mente (Aciertos 0/1)" },
      kpis: [["Formato", "Corrección evaluador"], ["Extensión", "36 ítems"], ["Rango", "0–36 pts"], ["Autor", "Baron-Cohen"]],
      consigna: "Marca «Acierto (1)» o «Error (0)» según la clave oficial mientras el evaluado observa las 36 fotografías de miradas.",
      sourceNote: "Baron-Cohen et al. (2001), Reading the Mind in the Eyes Test — hoja de corrección 0–36.",
      items: Array.from({ length: 36 }, (_, i) => [`Lámina N.º ${i + 1} del set oficial RMET.`, "tom"])
    })
  };

  if (typeof window !== "undefined" && window.KHIPUPSI_PILOT_ENGINE) {
    window.KHIPUPSI_PILOT_ENGINE.registerTests(PACK9_TESTS);
  }
  if (typeof module !== "undefined" && module.exports) {
    module.exports = PACK9_TESTS;
  }
})();
