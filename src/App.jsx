import { useState, useRef } from "react";
import * as React from "react";

/*
  HOSHIN KANRI — Complete Tree Model
  ────────────────────────────────────
  tree[]
    └── breakthrough (3-5yr objective)
          └── annuals[]
                └── annual priority (this year)
                      └── initiatives[]
                            └── improvement project (4-6 months)
                                  └── kpis[]
                                        └── SMART KPI (measures initiative success)
*/

const C = {
  navy:"#0B1520", blue:"#3B7DD8", blueDark:"#2A5FAA",
  amber:"#E8A838", amberLight:"#F5C46A",
  ice:"#DDE5F5", slate:"#6B7F96",
  green:"#2ECC71", red:"#E74C3C", yellow:"#F39C12", white:"#F0F5FF",
};
const F = { d:"'Georgia',serif", b:"'Calibri','Segoe UI',sans-serif" };
const SC = { green:C.green, yellow:C.yellow, red:C.red };
const TAB_IDS   = ["setup","strategy","xmatrix","catchball","kpis","review","steering"];
const TAB_ICONS = ["🏢","🧠","🎯","🔄","📊","✅","🏛️"];
const LV_COLORS = [C.blue, C.amber, C.green, C.slate];
const LV_ICONS  = ["🏛️","🏢","👥","⚙️"];

// ── Tooltip component ─────────────────────────────────────────────────────────
function Tooltip({ text }) {
  const [visible, setVisible] = useState(false);
  return (
    <span style={{ position: "relative", display: "inline-flex", alignItems: "center" }}>
      <button
        onMouseEnter={() => setVisible(true)}
        onMouseLeave={() => setVisible(false)}
        onClick={() => setVisible(v => !v)}
        style={{ background: "rgba(59,125,216,0.15)", border: "1px solid rgba(59,125,216,0.3)", borderRadius: "50%", width: 16, height: 16, color: C.blue, fontFamily: F.b, fontSize: 10, fontWeight: 700, cursor: "pointer", display: "inline-flex", alignItems: "center", justifyContent: "center", lineHeight: 1, flexShrink: 0 }}>
        ?
      </button>
      {visible && (
        <span style={{ position: "absolute", left: "calc(100% + 8px)", top: "50%", transform: "translateY(-50%)", background: "#0B1520", border: "1px solid rgba(59,125,216,0.35)", borderRadius: 8, padding: "10px 14px", fontFamily: F.b, fontSize: 12, color: C.ice, lineHeight: 1.6, whiteSpace: "pre-wrap", maxWidth: 280, zIndex: 999, boxShadow: "0 8px 24px rgba(0,0,0,0.5)", pointerEvents: "none" }}>
          {text}
        </span>
      )}
    </span>
  );
}

// ── Help texts (bilingual) ────────────────────────────────────────────────────
const HELP = {
  en: {
    breakthrough: "A Breakthrough Objective is a 3–5 year strategic ambition that transforms the organization.\n\nEx: 'Become the #1 logistics provider in LATAM by 2028'\n\nKeep it ambitious but achievable. Aim for 1–4 objectives.",
    annual: "An Annual Priority breaks down a Breakthrough Objective into what you will focus on THIS YEAR.\n\nEx: 'Reduce cost per shipment from $22 to $18 by December'\n\nEach Breakthrough should have 1–3 Annual Priorities.",
    initiative: "An Improvement Initiative is a short project (4–6 months) that delivers an Annual Priority.\n\nEx: 'AI route optimization rollout — Q1–Q2'\n\nEach Annual Priority should have 1–3 initiatives.",
    kpiName: "The KPI name should describe what you are measuring, not the goal.\n\nGood: 'On-Time Delivery Rate'\nAvoid: 'Improve deliveries'\n\nKeep it short and specific.",
    baseline: "The Baseline is your starting point — the current value of this KPI BEFORE the initiative begins.\n\nEx: If your on-time rate is currently 82%, your baseline is 82%.\n\nIf you don't have exact data, use your best estimate from the last 3 months.",
    target: "The Target is the specific value you want to reach by the end of the initiative.\n\nEx: 95% on-time delivery rate by end of Q2\n\nMake it SMART: Specific, Measurable, Achievable, Relevant, Time-bound.",
    current: "Enter the most recent measured value of this KPI.\n\nUpdate this regularly (weekly or monthly depending on frequency) to track progress toward the target.",
    vision: "Your True North is your 3–5 year vision — the direction everything else aligns to.\n\nEx: 'To become the most trusted logistics partner in Latin America by 2028, delivering zero-delay supply chain solutions.'\n\nBe ambitious. This is your compass.",
    owner: "The person or team responsible for delivering this initiative.\n\nEx: 'Operations', 'Commercial Team', 'María González'\n\nAssign one clear owner per initiative.",
    quarter: "The quarter when this initiative starts or is most active.\n\nQ1 = Jan–Mar, Q2 = Apr–Jun, Q3 = Jul–Sep, Q4 = Oct–Dec",
    duration: "How long this initiative will run. Hoshin Kanri recommends 4–6 month cycles.\n\nEx: '4 months', '6 months'\n\nLonger than 6 months? Consider splitting into two initiatives.",
  },
  es: {
    breakthrough: "Un Objetivo de Ruptura es una ambición estratégica a 3–5 años que transforma la organización.\n\nEj: 'Ser el proveedor logístico #1 en LATAM para 2028'\n\nSé ambicioso pero alcanzable. Apunta a 1–4 objetivos.",
    annual: "Una Prioridad Anual desglosa un Objetivo de Ruptura en lo que harás ESTE AÑO.\n\nEj: 'Reducir costo por envío de $22 a $18 para diciembre'\n\nCada Breakthrough debe tener 1–3 Prioridades Anuales.",
    initiative: "Una Iniciativa de Mejora es un proyecto corto (4–6 meses) que entrega una Prioridad Anual.\n\nEj: 'Implementación de rutas optimizadas con IA — Q1–Q2'\n\nCada Prioridad Anual debe tener 1–3 iniciativas.",
    kpiName: "El nombre del KPI debe describir qué mides, no el objetivo.\n\nBien: 'Tasa de entregas a tiempo'\nEvita: 'Mejorar entregas'\n\nMantenlo corto y específico.",
    baseline: "El Baseline es tu punto de partida — el valor actual de este KPI ANTES de que inicie la iniciativa.\n\nEj: Si tu tasa actual de entregas a tiempo es 82%, tu baseline es 82%.\n\nSi no tienes el dato exacto, usa el promedio de los últimos 3 meses.",
    target: "La Meta es el valor específico que quieres alcanzar al terminar la iniciativa.\n\nEj: 95% de entregas a tiempo para finales del Q2\n\nHazla SMART: Específica, Medible, Alcanzable, Relevante y con Tiempo definido.",
    current: "Ingresa el valor más reciente medido de este KPI.\n\nActualízalo regularmente (semanal o mensual según la frecuencia) para rastrear el avance hacia la meta.",
    vision: "Tu True North es tu visión a 3–5 años — la dirección a la que todo lo demás se alinea.\n\nEj: 'Ser el socio logístico más confiable de América Latina para 2028, con soluciones de cadena de suministro sin demoras.'\n\nSé ambicioso. Este es tu norte.",
    owner: "La persona o equipo responsable de entregar esta iniciativa.\n\nEj: 'Operaciones', 'Equipo Comercial', 'María González'\n\nAsigna un responsable claro por iniciativa.",
    quarter: "El trimestre en que esta iniciativa inicia o es más activa.\n\nQ1 = Ene–Mar, Q2 = Abr–Jun, Q3 = Jul–Sep, Q4 = Oct–Dic",
    duration: "Cuánto tiempo durará esta iniciativa. Hoshin Kanri recomienda ciclos de 4–6 meses.\n\nEj: '4 meses', '6 meses'\n\n¿Más de 6 meses? Considera dividirla en dos iniciativas.",
  },
};

// ── ID generator ──────────────────────────────────────────────────────────────
let _uid = 1;
const uid = () => `u${_uid++}`;

// ── Tree helpers ──────────────────────────────────────────────────────────────
function flatAnnuals(tree=[]) {
  return tree.flatMap(b=>(b.annuals||[]).map(a=>({...a,breakthroughId:b.id,breakthroughText:b.text})));
}
function flatInitiatives(tree=[]) {
  return tree.flatMap(b=>(b.annuals||[]).flatMap(a=>
    (a.initiatives||[]).map(ini=>({...ini,annualId:a.id,annualText:a.text,breakthroughId:b.id,breakthroughText:b.text}))
  ));
}
function flatKpis(tree=[]) {
  return flatInitiatives(tree).flatMap(ini=>
    (ini.kpis||[]).map(k=>({...k,initiativeId:ini.id,initiativeTitle:ini.title,annualText:ini.annualText,breakthroughText:ini.breakthroughText}))
  );
}

// ── Unlock logic ──────────────────────────────────────────────────────────────
function getUnlocked(data) {
  const tree=data.tree||[];
  const annuals=flatAnnuals(tree).length;
  const initiatives=flatInitiatives(tree).length;
  const kpis=flatKpis(tree).length;
  const hasCompany  = !!(data.company?.trim()&&data.vision?.trim()&&data.industry?.trim());
  const hasStrategy = tree.length>=1 && annuals>=3 && initiatives>=3;
  return {
    setup:    true,
    strategy: hasCompany,
    xmatrix:  hasStrategy,
    catchball: hasStrategy,
    kpis:     hasStrategy,
    review:   hasStrategy && kpis>=1,
    steering: hasStrategy,
  };
}

// ── i18n ──────────────────────────────────────────────────────────────────────
const LANG = {
  en:{
    appSub:"Strategy Automation Platform", active:"● Active",
    tabs:["Company","AI Strategy","X-Matrix","Catchball","KPIs","Review","Steering"],
    progress:"Your Progress", complete:"Complete", locked:"Locked",
    lockedMsg:{
      strategy: "Complete Company Setup first — name, industry and vision required.",
      xmatrix:  "Complete AI Strategy first. You need 1+ Breakthrough, 3+ Annuals and 3+ Initiatives.",
      catchball:"Complete AI Strategy first to enable the Catchball cascade.",
      kpis:     "Complete AI Strategy first, then add KPIs inside each initiative.",
      review:   "Add at least 1 KPI to an initiative to unlock Strategic Review.",
    },
    setup:{
      title:"Company Setup", sub:"Define your organization's strategic identity and context",
      lblCompany:"Company Name", phCompany:"e.g. Acme Corp",
      lblIndustry:"Industry", phIndustry:"e.g. Manufacturing, Services, Technology",
      lblVision:"True North — 3–5 Year Vision", phVision:"Where do you want to be in 3 to 5 years?",
      lblMission:"Mission", phMission:"Why does your company exist? Who do you serve?",
      lblContext:"Challenges / Current Context", phContext:"Key challenges, opportunities or market shifts...",
      saveBtn:"Save & Continue →", savedMsg:"✓ Saved",
      reqNote:"* Company name, industry and vision are required to proceed.",
    },
    strategy:{
      title:"AI Strategy Generation",
      sub:"Claude builds your Hoshin Kanri tree: Breakthrough → Annual Priorities → Initiatives → KPIs",
      btnGenerate:"Generate with AI", applying:"Building strategy...",
      generating:"Building your complete Hoshin Kanri hierarchy with SMART KPIs...",
      errMsg:"Error generating strategy. Please verify company data.", continueBtn:"Continue to X-Matrix →",
      importBtn:"Import from Excel", importing:"Importing...",
      lblBreakthrough:"Breakthrough Objective", lblAnnual:"Annual Priority", lblInitiative:"Initiative",
      addBreakthrough:"+ Add Breakthrough", addAnnual:"+ Add Annual", addInitiative:"+ Add Initiative", addKpi:"+ KPI",
      phBreakthrough:"e.g. Become #1 provider in LATAM by 2028",
      phAnnual:"e.g. Reduce operational costs 18% this year",
      phInitiative:"e.g. AI route optimization rollout",
      phOwner:"Owner", phDuration:"4 months",
      phKpiName:"KPI name", phTarget:"Target", phUnit:"Unit", phBaseline:"Baseline",
      btnRemove:"×", breakthroughCount:"Breakthrough", annualCount:"Annuals", initiativeCount:"Initiatives", kpiCount:"KPIs",
    },
    xmatrix:{
      title:"X-Matrix — Hoshin Kanri",
      sub:"Hierarchy-derived correlation map — all links come from your strategy tree",
      layerA:"Layer A — Breakthrough Objectives × Annual Priorities",
      layerB:"Layer B — Annual Priorities × Improvement Initiatives",
      colBreakthrough:"Breakthrough Objective", colAnnual:"Annual Priority",
      score:"Score", continueBtn:"Continue to Catchball →",
      autoNote:"Correlations are automatically derived from your strategy hierarchy",
      exportBtn:"Export to CSV / Excel", exporting:"Exporting...",
    },
    catchball:{
      title:"Catchball — Objective Cascade", sub:"Top-down deployment + bottom-up structured feedback per organizational level",
      levels:["Executive","Management","Supervisors","Operations"],
      btnGen:"Generate with AI", lblObj:"Deployed Objectives", lblAct:"Committed Actions",
      lblTopDown:"Top-down — Objectives deployed to this level",
      empty:"No data for this level. Generate with AI or add manually.",
      noTree:"No objectives found. Complete AI Strategy first.",
      phAdd:"Add objective for", phAction:"Enter a committed action for this level...",
      continueBtn:"Continue to KPIs →",
      fbTitle:"Feedback Log", fbSub:"Bottom-up — structured feedback from this level to leadership",
      fbEmpty:"No feedback registered for this level yet.",
      fbAdd:"Register Feedback Point",
      fbDescPh:"Describe the impediment, proposal or resource request...",
      fbOwnerPh:"Responsible for follow-up",
      fbOwner:"Owner", fbDate:"Due Date", fbAddBtn:"Add", fbOverdue:"Overdue",
    },
    kpis:{
      title:"KPIs & Control Dashboard",
      sub:"SMART KPIs derived from each Improvement Initiative — with monthly reading history",
      onTarget:"On Target", atRisk:"At Risk", critical:"Critical",
      lblCurrent:"Current", lblTarget:"Target", lblBaseline:"Baseline",
      lblFreq:"Frequency", lblUnit:"Unit",
      noKpis:"No KPIs configured", noKpisSub:"Go to AI Strategy and add KPIs inside each initiative",
      continueBtn:"Continue to Review →",
      smartNote:"Each KPI is linked to its Improvement Initiative — track monthly to see the trend over the 4–6 month project lifecycle",
      historyTitle:"Monthly Reading History",
      baseline:"Baseline", target:"Target", latest:"Latest",
      addReading:"Register Monthly Reading",
      readingPeriod:"Period (Month)", readingValue:"Value", readingNote:"Note (optional)",
      readingNotePh:"e.g. New routing software deployed",
      addReadingBtn:"Save Reading",
    },
    review:{
      title:"Strategic Review", sub:"Executive metrics + Kanban board + AI analysis",
      health:"Plan Health", breakStat:"Breakthrough", kpiStat:"KPIs On Target", iniStat:"Initiatives",
      execTitle:"Executive Metrics", execSub:"YTD / QTD / MTD — updated from initiative KPI progress",
      suggestBtn:"Suggest Metrics with AI", suggesting:"Suggesting...",
      execEmpty:"Click 'Suggest Metrics with AI' to get industry-specific executive metrics",
      derivedTitle:"Derived from Initiative KPIs",
      kanbanTitle:"Initiative Kanban Board",
      aiTitle:"AI Executive Analysis", btnAnalysis:"Generate analysis",
      analyzing:"Analyzing plan status...", hint:"Click \"Generate analysis\" for an AI executive diagnosis",
    },
    steering:{
      title:"Steering Committee", sub:"Session management — agreements, next steps, open items and risk register",
      sessionTitle:"Session", newSession:"+ New Session", sessionDate:"Session Date", sessionNum:"Session #",
      agreements:"Agreements", agreementsSub:"Decisions made in this session",
      phAgreement:"Describe the agreement or decision reached...",
      addAgreement:"+ Add Agreement", phDecider:"Decision maker",
      nextSteps:"Next Steps / Action Items", nextStepsSub:"Concrete tasks arising from this session",
      phNextStep:"Describe the action item...", phOwner:"Owner", phDueDate:"Due date",
      addNextStep:"+ Add Action Item",
      openItems:"Open Items", openItemsSub:"Pending topics from previous sessions",
      phOpenItem:"Describe the open item...", phSource:"Source session",
      addOpenItem:"+ Add Open Item", daysOpen:"days open",
      risks:"Risk Register", risksSub:"Strategic risks identified to the plan",
      phRisk:"Describe the risk...", phMitigation:"Mitigation action",
      prob:"Probability", impact:"Impact", riskOwner:"Owner",
      addRisk:"+ Add Risk",
      high:"High", medium:"Medium", low:"Low",
      statusOpen:"Open", statusProgress:"In Progress", statusResolved:"Resolved", statusMitigated:"Mitigated",
      overdue:"Overdue", noSessions:"No sessions recorded yet. Start your first Steering Committee session.",
      exportSession:"Export Session", aiSummary:"Generate AI Summary", generating:"Generating...",
      summaryTitle:"AI Session Summary",
    },
    p:{
      strSys:`You are a Hoshin Kanri expert. Generate a complete methodologically correct plan as a strict JSON tree. ONLY valid JSON, no markdown.

Structure is a TREE. Each initiative MUST have SMART kpis array.
Rules:
- 1-4 breakthrough objectives (3-5 year horizon)
- Each breakthrough: 1-3 annual priorities
- Each annual: 1-3 improvement initiatives (4-6 month projects)
- Each initiative: 1-2 SMART kpis that measure its success

JSON:
{
  "tree": [
    {
      "id": "b1", "text": "Breakthrough objective",
      "annuals": [
        {
          "id": "b1-a1", "text": "Annual priority",
          "initiatives": [
            {
              "id": "b1-a1-i1", "title": "Initiative title",
              "owner": "Area", "quarter": "Q1", "duration": "4 months",
              "kpis": [
                { "id": "b1-a1-i1-k1", "name": "KPI name", "target": "95", "unit": "%", "baseline": "82", "frequency": "Monthly", "status": "yellow", "current": "" }
              ]
            }
          ]
        }
      ]
    }
  ]
}`,
      strPrompt:(d)=>`Company: ${d.company}\nIndustry: ${d.industry||"N/A"}\nVision: ${d.vision||"N/A"}\nMission: ${d.mission||"N/A"}\nContext: ${d.context||"N/A"}\n\nGenerate a complete Hoshin Kanri tree with SMART KPIs for each initiative. Make it specific to this industry.`,
      cbSys:`You are a Hoshin Kanri expert. Respond ONLY valid JSON no markdown. Structure: {"objectives":["o1","o2","o3"],"actions":["a1","a2","a3"]}`,
      cbPrompt:(lv,obj,d)=>`Level: ${lv}\nTop breakthrough: ${obj}\nCompany: ${d.company} Industry: ${d.industry||"General"}\nGenerate 3 level-specific objectives and 3 concrete actions.`,
      revSys:`You are a senior strategy consultant. Respond in English, executive tone, direct and professional.`,
      revPrompt:(d,ks)=>`Company: ${d.company}. KPIs: ${ks}. Breakthroughs: ${(d.tree||[]).map(b=>b.text).join("; ")}. Annuals: ${flatAnnuals(d.tree||[]).map(a=>a.text).join("; ")}.\nConcise executive analysis (max 3 paragraphs): current status, main risks, 2-3 actionable recommendations.`,
    },
  },
  es:{
    appSub:"Plataforma de Automatización Estratégica", active:"● Activo",
    tabs:["Empresa","Estrategia IA","X-Matrix","Catchball","KPIs","Revisión","Steering"],
    progress:"Tu Progreso", complete:"Completo", locked:"Bloqueado",
    lockedMsg:{
      strategy: "Completa la Configuración de Empresa — nombre, industria y visión requeridos.",
      xmatrix:  "Completa la Estrategia IA. Necesitas 1+ Breakthrough, 3+ Anuales y 3+ Iniciativas.",
      catchball:"Completa la Estrategia IA para activar la cascada Catchball.",
      kpis:     "Completa la Estrategia IA, luego agrega KPIs dentro de cada iniciativa.",
      review:   "Agrega al menos 1 KPI a una iniciativa para desbloquear la Revisión Estratégica.",
    },
    setup:{
      title:"Configuración de la Empresa", sub:"Define la identidad y contexto estratégico de tu organización",
      lblCompany:"Nombre de la Empresa", phCompany:"Ej. Acme Corp",
      lblIndustry:"Industria", phIndustry:"Ej. Manufactura, Servicios, Tecnología",
      lblVision:"True North — Visión a 3–5 años", phVision:"¿Dónde quieres estar en 3 a 5 años?",
      lblMission:"Misión", phMission:"¿Por qué existe tu empresa? ¿A quién sirve?",
      lblContext:"Desafíos / Contexto actual", phContext:"Principales retos, oportunidades o cambios del mercado...",
      saveBtn:"Guardar y Continuar →", savedMsg:"✓ Guardado",
      reqNote:"* Nombre de empresa, industria y visión son requeridos para continuar.",
    },
    strategy:{
      title:"Generación de Estrategia con IA",
      sub:"Claude construye tu árbol Hoshin Kanri: Ruptura → Prioridades Anuales → Iniciativas → KPIs",
      btnGenerate:"Generar con IA", applying:"Construyendo estrategia...",
      generating:"Construyendo tu jerarquía Hoshin Kanri completa con KPIs SMART...",
      errMsg:"Error al generar la estrategia. Verifica que los datos estén completos.", continueBtn:"Continuar a X-Matrix →",
      importBtn:"Importar desde Excel", importing:"Importando...",
      lblBreakthrough:"Objetivo de Ruptura", lblAnnual:"Prioridad Anual", lblInitiative:"Iniciativa",
      addBreakthrough:"+ Agregar Objetivo de Ruptura", addAnnual:"+ Agregar Prioridad Anual", addInitiative:"+ Agregar Iniciativa", addKpi:"+ KPI",
      phBreakthrough:"Ej. Ser el proveedor #1 en LATAM para 2028",
      phAnnual:"Ej. Reducir costos operativos 18% este año",
      phInitiative:"Ej. Implementación de rutas optimizadas con IA",
      phOwner:"Responsable", phDuration:"4 meses",
      phKpiName:"Nombre del KPI", phTarget:"Meta", phUnit:"Unidad", phBaseline:"Baseline",
      btnRemove:"×", breakthroughCount:"Breakthrough", annualCount:"Anuales", initiativeCount:"Iniciativas", kpiCount:"KPIs",
    },
    xmatrix:{
      title:"X-Matrix — Hoshin Kanri",
      sub:"Mapa de correlaciones derivado de la jerarquía — los vínculos provienen del árbol estratégico",
      layerA:"Capa A — Objetivos de Ruptura × Prioridades Anuales",
      layerB:"Capa B — Prioridades Anuales × Iniciativas de Mejora",
      colBreakthrough:"Objetivo de Ruptura", colAnnual:"Prioridad Anual",
      score:"Score", continueBtn:"Continuar a Catchball →",
      autoNote:"Las correlaciones se derivan automáticamente de tu jerarquía estratégica",
      exportBtn:"Exportar a CSV / Excel", exporting:"Exportando...",
    },
    catchball:{
      title:"Catchball — Cascada de Objetivos", sub:"Despliegue top-down + feedback estructurado bottom-up por nivel organizacional",
      levels:["Dirección General","Gerencia","Jefatura / Supervisores","Operativo"],
      btnGen:"Generar con IA", lblObj:"Objetivos Desplegados", lblAct:"Acciones Comprometidas",
      lblTopDown:"Top-down — Objetivos desplegados a este nivel",
      empty:"Sin datos para este nivel. Genera con IA o agrega manualmente.",
      noTree:"Sin objetivos encontrados. Completa la Estrategia IA primero.",
      phAdd:"Agregar objetivo para", phAction:"Escribe una acción comprometida para este nivel...",
      continueBtn:"Continuar a KPIs →",
      fbTitle:"Registro de Feedback", fbSub:"Bottom-up — feedback estructurado de este nivel hacia la dirección",
      fbEmpty:"Sin puntos de feedback registrados para este nivel aún.",
      fbAdd:"Registrar Punto de Feedback",
      fbDescPh:"Describe el impedimento, propuesta o solicitud de recurso...",
      fbOwnerPh:"Responsable del seguimiento",
      fbOwner:"Responsable", fbDate:"Fecha compromiso", fbAddBtn:"Agregar", fbOverdue:"Vencido",
    },
    kpis:{
      title:"KPIs y Tablero de Control",
      sub:"KPIs SMART derivados de cada Iniciativa de Mejora — con historial mensual de lecturas",
      onTarget:"En meta", atRisk:"En riesgo", critical:"Crítico",
      lblCurrent:"Actual", lblTarget:"Meta", lblBaseline:"Baseline",
      lblFreq:"Frecuencia", lblUnit:"Unidad",
      noKpis:"Sin KPIs configurados", noKpisSub:"Ve a Estrategia IA y agrega KPIs dentro de cada iniciativa",
      continueBtn:"Continuar a Revisión →",
      smartNote:"Cada KPI está vinculado a su Iniciativa de Mejora — registra lecturas mensuales para ver la tendencia durante el ciclo de 4–6 meses",
      historyTitle:"Historial Mensual de Lecturas",
      baseline:"Baseline", target:"Meta", latest:"Más reciente",
      addReading:"Registrar Lectura Mensual",
      readingPeriod:"Período (Mes)", readingValue:"Valor", readingNote:"Nota (opcional)",
      readingNotePh:"Ej. Se implementó nuevo software de rutas",
      addReadingBtn:"Guardar Lectura",
    },
    review:{
      title:"Revisión Estratégica", sub:"Métricas ejecutivas + Tablero Kanban + Análisis con IA",
      health:"Salud del Plan", breakStat:"Obj. Ruptura", kpiStat:"KPIs en meta", iniStat:"Iniciativas",
      execTitle:"Métricas Ejecutivas", execSub:"YTD / QTD / MTD — actualizadas desde el progreso de KPIs de iniciativas",
      suggestBtn:"Sugerir Métricas con IA", suggesting:"Sugiriendo...",
      execEmpty:"Haz clic en 'Sugerir Métricas con IA' para obtener métricas ejecutivas específicas de tu industria",
      derivedTitle:"Derivadas de KPIs de Iniciativas",
      kanbanTitle:"Tablero Kanban de Iniciativas",
      aiTitle:"Análisis Ejecutivo IA", btnAnalysis:"Generar análisis",
      analyzing:"Analizando el estado del plan...", hint:"Haz clic en \"Generar análisis\" para un diagnóstico ejecutivo con IA",
    },
    steering:{
      title:"Steering Committee", sub:"Gestión de sesión — acuerdos, próximos pasos, puntos abiertos y riesgos",
      sessionTitle:"Sesión", newSession:"+ Nueva Sesión", sessionDate:"Fecha de Sesión", sessionNum:"Sesión #",
      agreements:"Acuerdos", agreementsSub:"Decisiones tomadas en esta sesión",
      phAgreement:"Describe el acuerdo o decisión alcanzada...",
      addAgreement:"+ Agregar Acuerdo", phDecider:"Tomador de decisión",
      nextSteps:"Próximos Pasos / Action Items", nextStepsSub:"Tareas concretas que surgen de esta sesión",
      phNextStep:"Describe el action item...", phOwner:"Responsable", phDueDate:"Fecha compromiso",
      addNextStep:"+ Agregar Action Item",
      openItems:"Open Items", openItemsSub:"Temas pendientes de sesiones anteriores",
      phOpenItem:"Describe el punto pendiente...", phSource:"Sesión de origen",
      addOpenItem:"+ Agregar Open Item", daysOpen:"días abierto",
      risks:"Registro de Riesgos", risksSub:"Riesgos estratégicos identificados al plan",
      phRisk:"Describe el riesgo...", phMitigation:"Acción de mitigación",
      prob:"Probabilidad", impact:"Impacto", riskOwner:"Responsable",
      addRisk:"+ Agregar Riesgo",
      high:"Alta", medium:"Media", low:"Baja",
      statusOpen:"Abierto", statusProgress:"En proceso", statusResolved:"Resuelto", statusMitigated:"Mitigado",
      overdue:"Vencido", noSessions:"Sin sesiones registradas. Inicia tu primera sesión de Steering Committee.",
      exportSession:"Exportar Sesión", aiSummary:"Generar Resumen con IA", generating:"Generando...",
      summaryTitle:"Resumen Ejecutivo de Sesión",
    },
    p:{
      strSys:`Eres un experto en Hoshin Kanri. Genera un plan completo metodológicamente correcto como árbol JSON estricto. SOLO JSON válido, sin markdown.

La estructura es un ÁRBOL. Cada iniciativa DEBE tener un array kpis con KPIs SMART.
Reglas:
- 1-4 objetivos de ruptura (horizonte 3-5 años)
- Cada breakthrough: 1-3 prioridades anuales
- Cada prioridad anual: 1-3 iniciativas de mejora (proyectos 4-6 meses)
- Cada iniciativa: 1-2 KPIs SMART que midan su éxito

JSON:
{
  "tree": [
    {
      "id": "b1", "text": "Objetivo de ruptura",
      "annuals": [
        {
          "id": "b1-a1", "text": "Prioridad anual",
          "initiatives": [
            {
              "id": "b1-a1-i1", "title": "Título de iniciativa",
              "owner": "Área", "quarter": "Q1", "duration": "4 meses",
              "kpis": [
                { "id": "b1-a1-i1-k1", "name": "Nombre KPI", "target": "95", "unit": "%", "baseline": "82", "frequency": "Mensual", "status": "yellow", "current": "" }
              ]
            }
          ]
        }
      ]
    }
  ]
}`,
      strPrompt:(d)=>`Empresa: ${d.company}\nIndustria: ${d.industry||"N/A"}\nVisión: ${d.vision||"N/A"}\nMisión: ${d.mission||"N/A"}\nContexto: ${d.context||"N/A"}\n\nGenera el árbol Hoshin Kanri completo con KPIs SMART para cada iniciativa. Hazlo específico para esta industria.`,
      cbSys:`Eres experto en despliegue Hoshin Kanri. Responde SOLO JSON válido sin markdown. Estructura: {"objectives":["o1","o2","o3"],"actions":["a1","a2","a3"]}`,
      cbPrompt:(lv,obj,d)=>`Nivel: ${lv}\nObjetivo de ruptura principal: ${obj}\nEmpresa: ${d.company} Industria: ${d.industry||"General"}\nGenera 3 objetivos específicos y 3 acciones concretas para este nivel.`,
      revSys:`Eres un consultor estratégico senior. Responde en español con tono ejecutivo, directo y profesional.`,
      revPrompt:(d,ks)=>`Empresa: ${d.company}. KPIs: ${ks}. Objetivos de Ruptura: ${(d.tree||[]).map(b=>b.text).join("; ")}. Prioridades Anuales: ${flatAnnuals(d.tree||[]).map(a=>a.text).join("; ")}.\nAnálisis ejecutivo conciso (máx 3 párrafos): estado actual, riesgos principales, 2-3 recomendaciones accionables.`,
    },
  },
};

// ── API ───────────────────────────────────────────────────────────────────────
async function callClaude(prompt,system){
  const r=await fetch("https://api.anthropic.com/v1/messages",{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify({model:"claude-sonnet-4-20250514",max_tokens:2500,system,messages:[{role:"user",content:prompt}]})});
  const d=await r.json(); return d.content?.[0]?.text||"";
}

// ── UI Primitives ─────────────────────────────────────────────────────────────
function Badge({color,label}){return <span style={{background:color+"22",color,border:`1px solid ${color}44`,borderRadius:4,padding:"2px 10px",fontSize:11,fontFamily:F.b,fontWeight:600,letterSpacing:.5}}>{label}</span>;}
function Card({children,style={}}){return <div style={{background:"rgba(24,40,64,0.7)",border:"1px solid rgba(221,229,245,0.1)",borderRadius:12,backdropFilter:"blur(12px)",boxShadow:"0 8px 32px rgba(0,0,0,0.25)",padding:20,...style}}>{children}</div>;}
function Btn({label,onClick,variant="primary",icon,loading,small,disabled}){
  const vs={primary:{background:`linear-gradient(135deg,${C.blue},${C.blueDark})`,color:"#fff",border:"none"},amber:{background:`linear-gradient(135deg,${C.amber},${C.amberLight})`,color:C.navy,border:"none"},ghost:{background:"transparent",color:C.ice,border:"1px solid rgba(221,229,245,0.15)"},danger:{background:"transparent",color:C.red,border:`1px solid ${C.red}33`},green:{background:`linear-gradient(135deg,${C.green},#27ae60)`,color:"#fff",border:"none"}};
  return <button onClick={onClick} disabled={disabled||loading} style={{...vs[variant],borderRadius:8,padding:small?"5px 11px":"10px 22px",fontSize:small?11:14,fontFamily:F.b,fontWeight:600,cursor:disabled||loading?"not-allowed":"pointer",display:"inline-flex",alignItems:"center",gap:5,opacity:disabled?0.4:1,whiteSpace:"nowrap"}}
    onMouseDown={e=>{if(!disabled&&!loading)e.currentTarget.style.transform="scale(0.97)";}} onMouseUp={e=>{e.currentTarget.style.transform="scale(1)";}}>{loading?"⏳":icon} {label}</button>;
}
function Inp({value,onChange,placeholder,multiline,rows=2,style={}}){
  const s={background:"rgba(11,21,32,0.6)",border:"1px solid rgba(221,229,245,0.12)",borderRadius:7,color:C.ice,fontFamily:F.b,fontSize:13,padding:"7px 11px",outline:"none",resize:"vertical",boxSizing:"border-box",...style};
  if(multiline) return <textarea value={value} onChange={e=>onChange(e.target.value)} placeholder={placeholder} rows={rows} style={{...s,width:"100%"}} onFocus={e=>e.target.style.borderColor=C.blue} onBlur={e=>e.target.style.borderColor="rgba(221,229,245,0.12)"}/>;
  return <input value={value} onChange={e=>onChange(e.target.value)} placeholder={placeholder} style={{...s,width:"100%"}} onFocus={e=>e.target.style.borderColor=C.blue} onBlur={e=>e.target.style.borderColor="rgba(221,229,245,0.12)"}/>;
}
function SecH({icon,title,sub}){return <div style={{marginBottom:18}}><div style={{display:"flex",alignItems:"center",gap:10,marginBottom:4}}><span style={{fontSize:22}}>{icon}</span><h2 style={{margin:0,fontFamily:F.d,color:C.white,fontSize:22,fontWeight:400}}>{title}</h2></div>{sub&&<p style={{margin:0,fontFamily:F.b,color:C.slate,fontSize:13,paddingLeft:32}}>{sub}</p>}</div>;}
function LangToggle({lang,setLang}){return <div style={{display:"flex",background:"rgba(11,21,32,0.6)",border:"1px solid rgba(221,229,245,0.1)",borderRadius:8,overflow:"hidden"}}>{["en","es"].map(l=><button key={l} onClick={()=>setLang(l)} style={{padding:"6px 16px",border:"none",fontFamily:F.b,fontSize:12,fontWeight:700,cursor:"pointer",background:lang===l?C.blue:"transparent",color:lang===l?"#fff":C.slate,transition:"all .2s"}}>{l.toUpperCase()}</button>)}</div>;}

// ── Tree mutation helpers (pure functions) ────────────────────────────────────
function updateInTree(tree,bid,aid,iid,fn){
  return tree.map(b=>b.id!==bid?b:{...b,annuals:(b.annuals||[]).map(a=>a.id!==aid?a:{...a,initiatives:(a.initiatives||[]).map(ini=>ini.id!==iid?ini:fn(ini))})});
}

// ── Progress Bar ──────────────────────────────────────────────────────────────
function ProgressBar({unlocked,tab,setTab,t}){
  const steps=TAB_IDS.map((id,i)=>({id,icon:TAB_ICONS[i],label:t.tabs[i]}));
  const done=Object.values(unlocked).filter(Boolean).length;
  return <div style={{marginBottom:22}}>
    <div style={{display:"flex",justifyContent:"space-between",marginBottom:8}}><span style={{fontFamily:F.b,fontSize:11,color:C.slate,letterSpacing:.5,textTransform:"uppercase"}}>{t.progress}</span><span style={{fontFamily:F.b,fontSize:11,color:C.amber}}>{done}/{TAB_IDS.length} {t.complete}</span></div>
    <div style={{position:"relative",display:"flex",alignItems:"flex-start"}}>
      <div style={{position:"absolute",top:20,left:"5%",right:"5%",height:2,background:"rgba(221,229,245,0.06)",zIndex:0}}/>
      <div style={{position:"absolute",top:20,left:"5%",height:2,background:`linear-gradient(90deg,${C.blue},${C.amber})`,zIndex:1,transition:"width .4s",width:`${Math.max(0,(done-1)/(TAB_IDS.length-1)*90)}%`}}/>
      {steps.map((step,i)=>{const isU=unlocked[step.id];const isCur=tab===step.id;const isDone=TAB_IDS.indexOf(step.id)<TAB_IDS.indexOf(tab)&&isU;
        return <div key={step.id} style={{flex:1,display:"flex",flexDirection:"column",alignItems:"center",position:"relative",zIndex:2}}>
          <button onClick={()=>{if(isU)setTab(step.id);}} title={!isU?t.lockedMsg[step.id]:step.label} style={{width:40,height:40,borderRadius:"50%",border:"none",background:isDone?C.green:isCur?`linear-gradient(135deg,${C.blue},${C.blueDark})`:isU?"rgba(59,125,216,0.2)":"rgba(255,255,255,0.04)",color:isDone||isCur?"#fff":isU?C.ice:C.slate,fontSize:isDone?15:17,cursor:isU?"pointer":"not-allowed",display:"flex",alignItems:"center",justifyContent:"center",boxShadow:isCur?`0 0 0 3px ${C.blue}44`:isDone?`0 0 0 3px ${C.green}33`:"none",transition:"all .3s"}}>{isDone?"✓":isU?step.icon:"🔒"}</button>
          <div style={{marginTop:5,fontFamily:F.b,fontSize:10,color:isCur?C.white:isU?C.slate:"rgba(255,255,255,0.18)",fontWeight:isCur?700:400,textAlign:"center",whiteSpace:"nowrap"}}>{step.label}</div>
        </div>;
      })}
    </div>
  </div>;
}
function LockedScreen({tabId,t,setTab}){
  const prev=TAB_IDS.indexOf(tabId)-1;
  return <div style={{display:"flex",flexDirection:"column",alignItems:"center",justifyContent:"center",padding:"60px 20px",textAlign:"center"}}>
    <div style={{fontSize:52,marginBottom:14}}>🔒</div>
    <div style={{fontFamily:F.d,fontSize:20,color:C.white,marginBottom:10}}>{t.locked}</div>
    <div style={{fontFamily:F.b,fontSize:14,color:C.slate,maxWidth:440,lineHeight:1.7,marginBottom:24}}>{t.lockedMsg[tabId]}</div>
    {prev>=0&&<Btn label={`← ${t.tabs[prev]}`} onClick={()=>setTab(TAB_IDS[prev])} variant="ghost"/>}
  </div>;
}

// ── SETUP ─────────────────────────────────────────────────────────────────────
function SetupTab({data,setData,t,setTab,lang}){
  const s=t.setup;const [saved,setSaved]=useState(false);
  const ok=!!(data.company?.trim()&&data.vision?.trim()&&data.industry?.trim());
  function save(){if(!ok)return;setSaved(true);setTimeout(()=>setSaved(false),2000);setTab("strategy");}
  return <div style={{display:"flex",flexDirection:"column",gap:14}}>
    <SecH icon="🏢" title={s.title} sub={s.sub}/>
    <div style={{display:"grid",gridTemplateColumns:"1fr 1fr",gap:14}}>
      <Card><div style={{color:C.amber,fontFamily:F.b,fontSize:11,fontWeight:700,letterSpacing:1,textTransform:"uppercase",marginBottom:8}}>{s.lblCompany}</div><Inp value={data.company} onChange={v=>setData(d=>({...d,company:v}))} placeholder={s.phCompany}/></Card>
      <Card><div style={{color:C.amber,fontFamily:F.b,fontSize:11,fontWeight:700,letterSpacing:1,textTransform:"uppercase",marginBottom:8}}>{s.lblIndustry}</div><Inp value={data.industry||""} onChange={v=>setData(d=>({...d,industry:v}))} placeholder={s.phIndustry}/></Card>
    </div>
    <Card style={{borderLeft:`4px solid ${C.amber}`}}>
      <div style={{display:"flex",alignItems:"center",gap:8,marginBottom:8}}>
        <div style={{color:C.amber,fontFamily:F.b,fontSize:11,fontWeight:700,letterSpacing:1,textTransform:"uppercase"}}>{s.lblVision}</div>
        <Tooltip text={HELP[lang].vision}/>
      </div>
      <Inp value={data.vision} onChange={v=>setData(d=>({...d,vision:v}))} placeholder={s.phVision} multiline rows={3}/>
    </Card>
    <Card><div style={{color:C.amber,fontFamily:F.b,fontSize:11,fontWeight:700,letterSpacing:1,textTransform:"uppercase",marginBottom:8}}>{s.lblMission}</div><Inp value={data.mission||""} onChange={v=>setData(d=>({...d,mission:v}))} placeholder={s.phMission} multiline rows={2}/></Card>
    <Card><div style={{color:C.amber,fontFamily:F.b,fontSize:11,fontWeight:700,letterSpacing:1,textTransform:"uppercase",marginBottom:8}}>{s.lblContext}</div><Inp value={data.context||""} onChange={v=>setData(d=>({...d,context:v}))} placeholder={s.phContext} multiline rows={3}/></Card>
    <div style={{display:"flex",alignItems:"center",justifyContent:"space-between",flexWrap:"wrap",gap:10}}>
      <span style={{fontFamily:F.b,fontSize:12,color:C.slate}}>{s.reqNote}</span>
      <Btn label={saved?s.savedMsg:s.saveBtn} onClick={save} disabled={!ok} variant={saved?"ghost":"green"}/>
    </div>
  </div>;
}

// ── STRATEGY ──────────────────────────────────────────────────────────────────
function StrategyTab({data,setData,t,setTab,lang}){
  const s=t.strategy;const p=t.p;
  const [loading,setLoading]=useState(false);
  const tree=data.tree||[];
  const totalA=flatAnnuals(tree).length;
  const totalI=flatInitiatives(tree).length;
  const totalK=flatKpis(tree).length;
  const allOk=tree.length>=1&&totalA>=3&&totalI>=3;

  async function generate(){
    setLoading(true);
    try{
      const r=await callClaude(p.strPrompt(data),p.strSys);
      const parsed=JSON.parse(r.replace(/```json|```/g,"").trim());
      if(parsed.tree) setData(d=>({...d,tree:parsed.tree}));
    }catch(e){console.error(e);}
    setLoading(false);
  }

  // Tree mutations
  const setTree=fn=>setData(d=>({...d,tree:fn(d.tree||[])}));
  const addB=()=>setTree(t=>[...t,{id:uid(),text:"",annuals:[]}]);
  const updB=(bid,text)=>setTree(t=>t.map(b=>b.id===bid?{...b,text}:b));
  const delB=(bid)=>setTree(t=>t.filter(b=>b.id!==bid));
  const addA=(bid)=>setTree(t=>t.map(b=>b.id===bid?{...b,annuals:[...(b.annuals||[]),{id:uid(),text:"",initiatives:[]}]}:b));
  const updA=(bid,aid,text)=>setTree(t=>t.map(b=>b.id===bid?{...b,annuals:b.annuals.map(a=>a.id===aid?{...a,text}:a)}:b));
  const delA=(bid,aid)=>setTree(t=>t.map(b=>b.id===bid?{...b,annuals:b.annuals.filter(a=>a.id!==aid)}:b));
  const addI=(bid,aid)=>setTree(t=>t.map(b=>b.id===bid?{...b,annuals:b.annuals.map(a=>a.id===aid?{...a,initiatives:[...(a.initiatives||[]),{id:uid(),title:"",owner:"",quarter:"Q1",duration:"",kpis:[]}]}:a)}:b));
  const updI=(bid,aid,iid,field,val)=>setTree(t=>updateInTree(t,bid,aid,iid,ini=>({...ini,[field]:val})));
  const delI=(bid,aid,iid)=>setTree(t=>t.map(b=>b.id===bid?{...b,annuals:b.annuals.map(a=>a.id===aid?{...a,initiatives:a.initiatives.filter(i=>i.id!==iid)}:a)}:b));
  const addK=(bid,aid,iid)=>setTree(t=>updateInTree(t,bid,aid,iid,ini=>({...ini,kpis:[...(ini.kpis||[]),{id:uid(),name:"",target:"",unit:"",baseline:"",frequency:"Monthly",status:"yellow",current:""}]})));
  const updK=(bid,aid,iid,kid,field,val)=>setTree(t=>updateInTree(t,bid,aid,iid,ini=>({...ini,kpis:(ini.kpis||[]).map(k=>k.id===kid?{...k,[field]:val}:k)})));
  const delK=(bid,aid,iid,kid)=>setTree(t=>updateInTree(t,bid,aid,iid,ini=>({...ini,kpis:(ini.kpis||[]).filter(k=>k.id!==kid)})));

  // ── Excel Import ──────────────────────────────────────────────────────────
  const [importing, setImporting] = useState(false);
  const [importMsg, setImportMsg] = useState("");
  const fileRef = React.useRef();

  function handleImport(e) {
    const file = e.target.files?.[0];
    if (!file) return;
    setImporting(true);
    setImportMsg("");
    const reader = new FileReader();
    reader.onload = async (ev) => {
      try {
        const { read, utils } = await import("https://cdn.sheetjs.com/xlsx-0.20.2/package/xlsx.mjs");
        const wb = read(ev.target.result, { type: "array" });
        const inputSheet = wb.Sheets["📝 INPUT — Fill Here"];
        if (!inputSheet) throw new Error("Sheet '📝 INPUT — Fill Here' not found");
        const rows = utils.sheet_to_json(inputSheet, { header: 1, defval: "" });

        // Parse Breakthrough Objectives (rows 4–8, cols 1=index, 2=text, 3=year, 4=priority)
        const breakthroughs = [];
        for (let r = 4; r <= 8; r++) {
          const text = (rows[r]?.[2] || "").toString().trim();
          if (text) breakthroughs.push({ idx: parseInt(rows[r]?.[1]) || breakthroughs.length + 1, text, year: rows[r]?.[3] || "", priority: rows[r]?.[4] || "" });
        }

        // Parse Annual Objectives (rows 11–15, cols 1=index, 2=text, 3=owner, 4=linkedLTG)
        const annuals = [];
        for (let r = 11; r <= 15; r++) {
          const text = (rows[r]?.[2] || "").toString().trim();
          if (text) annuals.push({ idx: parseInt(rows[r]?.[1]) || annuals.length + 1, text, owner: rows[r]?.[3] || "", linkedLTG: parseInt(rows[r]?.[4]) || 1 });
        }

        // Parse Improvement Initiatives (rows 18–25, cols 1=index, 2=text, 3=owner, 4=linkedAnnual, 5=leader)
        const initiatives = [];
        for (let r = 18; r <= 25; r++) {
          const text = (rows[r]?.[2] || "").toString().trim();
          if (text) initiatives.push({ idx: parseInt(rows[r]?.[1]) || initiatives.length + 1, text, owner: rows[r]?.[3] || "", linkedAnnual: parseInt(rows[r]?.[4]) || 1, leader: rows[r]?.[5] || "" });
        }

        // Parse KPIs (rows 27–29, cols 1=index, 2=text, 3=target, 4=linkedIni, 5=freq)
        const kpis = [];
        for (let r = 27; r <= 35; r++) {
          const text = (rows[r]?.[2] || "").toString().trim();
          if (text) kpis.push({ idx: parseInt(rows[r]?.[1]) || kpis.length + 1, name: text, target: (rows[r]?.[3] || "").toString().trim(), linkedIni: parseInt(rows[r]?.[4]) || 1, frequency: rows[r]?.[5] || "Monthly" });
        }

        // Build tree: group annuals under their breakthrough, initiatives under their annual
        const tree = breakthroughs.map(b => {
          const myAnnuals = annuals.filter(a => a.linkedLTG === b.idx).map(a => {
            const myInis = initiatives.filter(i => i.linkedAnnual === a.idx).map(ini => {
              const myKpis = kpis.filter(k => k.linkedIni === ini.idx).map(k => ({
                id: uid(), name: k.name, target: k.target, unit: "", baseline: "", frequency: k.frequency, status: "yellow", current: ""
              }));
              return { id: uid(), title: ini.text, owner: ini.owner || ini.leader, quarter: "Q1", duration: "", kpis: myKpis };
            });
            return { id: uid(), text: a.text, initiatives: myInis };
          });
          return { id: uid(), text: b.text, annuals: myAnnuals };
        });

        setData(d => ({ ...d, tree }));
        setImportMsg(lang === "es"
          ? `✅ Importado: ${breakthroughs.length} Breakthrough, ${annuals.length} Anuales, ${initiatives.length} Iniciativas, ${kpis.length} KPIs`
          : `✅ Imported: ${breakthroughs.length} Breakthrough, ${annuals.length} Annuals, ${initiatives.length} Initiatives, ${kpis.length} KPIs`);
      } catch (err) {
        setImportMsg(`❌ ${err.message}`);
      }
      setImporting(false);
      e.target.value = "";
    };
    reader.readAsArrayBuffer(file);
  }

  return <div style={{display:"flex",flexDirection:"column",gap:14}}>
    <SecH icon="🧠" title={s.title} sub={s.sub}/>

    {/* Counters */}
    <div style={{display:"grid",gridTemplateColumns:"repeat(4,1fr)",gap:10}}>
      {[[s.breakthroughCount,tree.length,C.blue,"🎯"],[s.annualCount,totalA,C.amber,"📅"],[s.initiativeCount,totalI,C.green,"⚡"],[s.kpiCount,totalK,C.slate,"📊"]].map(([lbl,cnt,col,ico],i)=>(
        <Card key={i} style={{textAlign:"center",borderTop:`3px solid ${col}`,padding:"12px 8px"}}>
          <div style={{fontSize:18,marginBottom:2}}>{ico}</div>
          <div style={{color:cnt>0?col:C.slate,fontFamily:F.d,fontSize:24,fontWeight:600}}>{cnt}</div>
          <div style={{color:C.slate,fontFamily:F.b,fontSize:10,marginTop:2}}>{lbl}</div>
        </Card>
      ))}
    </div>

    {/* Generate + Import */}
    <Card style={{borderTop:`3px solid ${C.amber}`}}>
      <div style={{display:"flex",justifyContent:"space-between",alignItems:"center",gap:16,flexWrap:"wrap"}}>
        <div style={{flex:1,minWidth:180}}>
          <div style={{color:C.white,fontFamily:F.d,fontSize:15,marginBottom:4}}>{s.title}</div>
          <div style={{color:C.slate,fontFamily:F.b,fontSize:12,fontStyle:"italic"}}>"{data.vision?.slice(0,60)}{data.vision?.length>60?"...":""}"</div>
        </div>
        <div style={{display:"flex",gap:8,flexWrap:"wrap"}}>
          {/* Excel Import */}
          <input ref={fileRef} type="file" accept=".xlsx" onChange={handleImport} style={{display:"none"}}/>
          <Btn label={importing ? s.importing : s.importBtn} icon="📥" onClick={()=>fileRef.current?.click()} loading={importing} variant="ghost"/>
          <Btn label={s.btnGenerate} icon="✨" onClick={generate} loading={loading} variant="amber"/>
        </div>
      </div>
      {loading&&<div style={{textAlign:"center",padding:24,color:C.slate,fontFamily:F.b,fontSize:13}}><div style={{fontSize:28,marginBottom:8}}>🤖</div>{s.generating}</div>}
      {importMsg&&<div style={{marginTop:12,padding:"10px 14px",background:importMsg.startsWith("✅")?"rgba(46,204,113,0.08)":"rgba(231,76,60,0.08)",border:`1px solid ${importMsg.startsWith("✅")?"rgba(46,204,113,0.2)":"rgba(231,76,60,0.2)"}`,borderRadius:8,fontFamily:F.b,fontSize:13,color:importMsg.startsWith("✅")?C.green:C.red}}>{importMsg}</div>}
    </Card>

    {/* The Tree */}
    {tree.map((b,bi)=>(
      <Card key={b.id} style={{padding:0,overflow:"hidden",borderLeft:`4px solid ${C.blue}`}}>
        {/* Breakthrough */}
        <div style={{background:"rgba(59,125,216,0.08)",padding:"10px 14px",display:"flex",alignItems:"center",gap:8}}>
          <span style={{color:C.blue,fontFamily:F.b,fontSize:12,fontWeight:700,whiteSpace:"nowrap"}}>🎯 {bi+1}.</span>
          <Tooltip text={HELP[lang].breakthrough}/>
          <Inp value={b.text} onChange={v=>updB(b.id,v)} placeholder={s.phBreakthrough} style={{flex:1,background:"transparent",border:"1px solid rgba(59,125,216,0.2)",fontWeight:600}}/>
          <Btn label={s.btnRemove} variant="danger" small onClick={()=>delB(b.id)}/>
        </div>

        <div style={{padding:"8px 14px 14px 28px"}}>
          {(b.annuals||[]).map((a,ai)=>(
            <div key={a.id} style={{marginTop:10,borderLeft:`3px solid ${C.amber}`,paddingLeft:10}}>
              {/* Annual */}
              <div style={{display:"flex",alignItems:"center",gap:8,marginBottom:8}}>
                <span style={{color:C.amber,fontFamily:F.b,fontSize:11,fontWeight:700,whiteSpace:"nowrap"}}>📅 {bi+1}.{ai+1}</span>
                <Tooltip text={HELP[lang].annual}/>
                <Inp value={a.text} onChange={v=>updA(b.id,a.id,v)} placeholder={s.phAnnual} style={{flex:1}}/>
                <Btn label={s.btnRemove} variant="danger" small onClick={()=>delA(b.id,a.id)}/>
              </div>

              <div style={{paddingLeft:14}}>
                {(a.initiatives||[]).map((ini,ii)=>(
                  <div key={ini.id} style={{marginBottom:10,background:"rgba(46,204,113,0.04)",border:"1px solid rgba(46,204,113,0.1)",borderRadius:8,padding:"10px 12px"}}>
                    {/* Line 1: number + title */}
                    <div style={{display:"flex",alignItems:"center",gap:8,marginBottom:8}}>
                      <span style={{color:C.green,fontFamily:F.b,fontSize:10,fontWeight:700,whiteSpace:"nowrap",flexShrink:0}}>⚡{bi+1}.{ai+1}.{ii+1}</span>
                      <Tooltip text={HELP[lang].initiative}/>
                      <Inp value={ini.title} onChange={v=>updI(b.id,a.id,ini.id,"title",v)} placeholder={s.phInitiative} style={{flex:1,minWidth:0,fontSize:13,fontWeight:600}}/>
                      <Btn label={s.btnRemove} variant="danger" small onClick={()=>delI(b.id,a.id,ini.id)}/>
                    </div>
                    {/* Line 2: owner + quarter + duration */}
                    <div style={{display:"flex",alignItems:"center",gap:8,paddingLeft:22}}>
                      <div style={{display:"flex",alignItems:"center",gap:4,flex:2,minWidth:0}}>
                        <span style={{color:C.slate,fontFamily:F.b,fontSize:10,whiteSpace:"nowrap",flexShrink:0}}>👤</span>
                        <Tooltip text={HELP[lang].owner}/>
                        <Inp value={ini.owner} onChange={v=>updI(b.id,a.id,ini.id,"owner",v)} placeholder={s.phOwner} style={{flex:1,minWidth:0,fontSize:12}}/>
                      </div>
                      <div style={{display:"flex",alignItems:"center",gap:4,flexShrink:0}}>
                        <span style={{color:C.slate,fontFamily:F.b,fontSize:10,whiteSpace:"nowrap"}}>📅</span>
                        <Tooltip text={HELP[lang].quarter}/>
                        <Inp value={ini.quarter} onChange={v=>updI(b.id,a.id,ini.id,"quarter",v)} placeholder="Q1" style={{width:52,fontSize:12}}/>
                      </div>
                      <div style={{display:"flex",alignItems:"center",gap:4,flexShrink:0}}>
                        <span style={{color:C.slate,fontFamily:F.b,fontSize:10,whiteSpace:"nowrap"}}>⏱</span>
                        <Tooltip text={HELP[lang].duration}/>
                        <Inp value={ini.duration} onChange={v=>updI(b.id,a.id,ini.id,"duration",v)} placeholder={s.phDuration} style={{width:90,fontSize:12}}/>
                      </div>
                    </div>

                    {/* KPIs under initiative */}
                    {(ini.kpis||[]).map((k,ki)=>(
                      <div key={k.id} style={{marginTop:8,background:"rgba(107,127,150,0.08)",border:"1px solid rgba(107,127,150,0.15)",borderRadius:7,padding:"8px 10px"}}>
                        {/* KPI Line 1: label + name */}
                        <div style={{display:"flex",alignItems:"center",gap:8,marginBottom:6}}>
                          <span style={{color:C.slate,fontFamily:F.b,fontSize:10,fontWeight:700,whiteSpace:"nowrap",flexShrink:0}}>📊 KPI {ki+1}</span>
                          <Tooltip text={HELP[lang].kpiName}/>
                          <Inp value={k.name} onChange={v=>updK(b.id,a.id,ini.id,k.id,"name",v)} placeholder={s.phKpiName} style={{flex:1,minWidth:0,fontSize:12,fontWeight:600}}/>
                          <Btn label={s.btnRemove} variant="danger" small onClick={()=>delK(b.id,a.id,ini.id,k.id)}/>
                        </div>
                        {/* KPI Line 2: baseline → target + unit + frequency */}
                        <div style={{display:"flex",alignItems:"center",gap:8,paddingLeft:22,flexWrap:"wrap"}}>
                          <div style={{display:"flex",alignItems:"center",gap:4}}>
                            <Tooltip text={HELP[lang].baseline}/>
                            <Inp value={k.baseline} onChange={v=>updK(b.id,a.id,ini.id,k.id,"baseline",v)} placeholder={s.phBaseline} style={{width:90,fontSize:11}}/>
                          </div>
                          <span style={{color:C.slate,fontSize:12,flexShrink:0}}>→</span>
                          <div style={{display:"flex",alignItems:"center",gap:4}}>
                            <Tooltip text={HELP[lang].target}/>
                            <Inp value={k.target} onChange={v=>updK(b.id,a.id,ini.id,k.id,"target",v)} placeholder={s.phTarget} style={{width:90,fontSize:11}}/>
                          </div>
                          <Inp value={k.unit} onChange={v=>updK(b.id,a.id,ini.id,k.id,"unit",v)} placeholder={s.phUnit} style={{width:60,fontSize:11}}/>
                          <Inp value={k.frequency} onChange={v=>updK(b.id,a.id,ini.id,k.id,"frequency",v)} placeholder="Monthly" style={{width:90,fontSize:11}}/>
                        </div>
                      </div>
                    ))}
                    <div style={{paddingLeft:8,marginTop:4}}>
                      <Btn label={s.addKpi} variant="ghost" small onClick={()=>addK(b.id,a.id,ini.id)}/>
                    </div>
                  </div>
                ))}
                <Btn label={s.addInitiative} variant="ghost" small onClick={()=>addI(b.id,a.id)}/>
              </div>
            </div>
          ))}
          <div style={{marginTop:10}}><Btn label={s.addAnnual} variant="ghost" small onClick={()=>addA(b.id)}/></div>
        </div>
      </Card>
    ))}

    <Btn label={s.addBreakthrough} variant="ghost" onClick={addB}/>

    {allOk&&<div style={{display:"flex",justifyContent:"flex-end",marginTop:4}}>
      <Btn label={s.continueBtn} onClick={()=>setTab("xmatrix")} variant="green"/>
    </div>}
  </div>;
}

// ── X-MATRIX ──────────────────────────────────────────────────────────────────
function XMatrixTab({data,t,setTab,lang}){
  const s=t.xmatrix;
  const tree=data.tree||[];
  const allA=flatAnnuals(tree);
  const allI=flatInitiatives(tree);
  const [exporting,setExporting]=useState(false);

  async function exportToExcel(){
    setExporting(true);
    try{
      const tree = data.tree||[];

      // Flatten tree
      const breakthroughs=[];
      const annuals=[];
      const initiatives=[];
      const kpiRows=[];

      tree.forEach((b,bi)=>{
        breakthroughs.push({idx:bi+1, text:b.text});
        (b.annuals||[]).forEach(a=>{
          const annIdx=annuals.length+1;
          annuals.push({idx:annIdx, text:a.text, owner:"", linkedLTG:bi+1});
          (a.initiatives||[]).forEach(ini=>{
            const iniIdx=initiatives.length+1;
            initiatives.push({idx:iniIdx, title:ini.title, owner:ini.owner||"", linkedAnnual:annIdx, quarter:ini.quarter, duration:ini.duration});
            (ini.kpis||[]).forEach(k=>{
              kpiRows.push({idx:kpiRows.length+1, name:k.name, target:k.target+(k.unit||""), baseline:k.baseline||"", freq:k.frequency||"Monthly", linkedIni:iniIdx});
            });
          });
        });
      });

      // Build CSV with sections matching the INPUT sheet structure
      const rows=[];
      rows.push([`HOSHIN PLANNING MATRIX — ${data.company||""} — ${new Date().toLocaleDateString()}`]);
      rows.push([]);

      rows.push(["SOUTH · 3–5 Year Breakthrough Objectives"]);
      rows.push(["#","Breakthrough Objective","Target Year","Priority"]);
      breakthroughs.forEach(b=>rows.push([b.idx,b.text,"","H"]));
      rows.push([]);

      rows.push(["WEST · Annual Objectives"]);
      rows.push(["#","Annual Objective","Owner","Linked LTG #"]);
      annuals.forEach(a=>rows.push([a.idx,a.text,a.owner,a.linkedLTG]));
      rows.push([]);

      rows.push(["NORTH · Improvement Initiatives"]);
      rows.push(["#","Initiative","Owner","Linked Annual #","Quarter","Duration"]);
      initiatives.forEach(i=>rows.push([i.idx,i.title,i.owner,i.linkedAnnual,i.quarter,i.duration]));
      rows.push([]);

      rows.push(["KPIs"]);
      rows.push(["#","KPI Description","Target","Baseline","Frequency","Linked Initiative #"]);
      kpiRows.forEach(k=>rows.push([k.idx,k.name,k.target,k.baseline,k.freq,k.linkedIni]));
      rows.push([]);

      rows.push(["X-MATRIX CORRELATIONS — Layer A: Breakthrough × Annuals"]);
      const annHeaders=["Breakthrough Objective",...annuals.map(a=>`A${a.idx}: ${a.text.slice(0,30)}`),"Score"];
      rows.push(annHeaders);
      breakthroughs.forEach(b=>{
        const myAnnuals=annuals.filter(a=>a.linkedLTG===b.idx);
        const row=[b.text,...annuals.map(a=>a.linkedLTG===b.idx?"●":""),myAnnuals.length*3];
        rows.push(row);
      });
      rows.push([]);

      rows.push(["X-MATRIX CORRELATIONS — Layer B: Annuals × Initiatives"]);
      const iniHeaders=["Annual Priority",...initiatives.map(i=>`I${i.idx}: ${i.title.slice(0,25)}`),"Score"];
      rows.push(iniHeaders);
      annuals.forEach(a=>{
        const myInis=initiatives.filter(i=>i.linkedAnnual===a.idx);
        const row=[a.text,...initiatives.map(i=>i.linkedAnnual===a.idx?"●":""),myInis.length*3];
        rows.push(row);
      });

      // Convert to CSV
      const csv=rows.map(r=>r.map(cell=>{
        const s=String(cell||"");
        return s.includes(",")||s.includes('"')||s.includes("\n") ? `"${s.replace(/"/g,'""')}"` : s;
      }).join(",")).join("\n");

      // Download
      const blob=new Blob(["\uFEFF"+csv],{type:"text/csv;charset=utf-8"});
      const url=URL.createObjectURL(blob);
      const a=document.createElement("a");
      a.href=url;
      a.download=`HoshinOS_XMatrix_${(data.company||"Export").replace(/\s+/g,"_")}.csv`;
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      URL.revokeObjectURL(url);
    }catch(e){ console.error(e); }
    setExporting(false);
  }

  return <div style={{display:"flex",flexDirection:"column",gap:16}}>
    <SecH icon="🎯" title={s.title} sub={s.sub}/>

    {/* Info bar */}
    <div style={{background:"rgba(46,204,113,0.06)",border:"1px solid rgba(46,204,113,0.15)",borderRadius:8,padding:"9px 14px",fontFamily:F.b,fontSize:12,color:C.green,flex:1}}>
      ✓ {s.autoNote}
    </div>

    {/* Layer A */}
    <Card>
      <div style={{color:C.blue,fontFamily:F.b,fontSize:11,fontWeight:700,letterSpacing:.5,textTransform:"uppercase",marginBottom:12}}>🔵 {s.layerA}</div>
      <div style={{overflowX:"auto"}}>
        <table style={{borderCollapse:"collapse",width:"100%",minWidth:400}}>
          <thead><tr>
            <th style={{width:180,padding:"7px 12px",textAlign:"left",color:C.blue,fontFamily:F.b,fontSize:10,fontWeight:700,letterSpacing:1,textTransform:"uppercase",borderBottom:"1px solid rgba(221,229,245,0.08)"}}>{s.colBreakthrough}</th>
            {allA.map((a,i)=><th key={i} style={{padding:"5px 5px",textAlign:"center",color:C.amber,fontFamily:F.b,fontSize:10,borderBottom:"1px solid rgba(221,229,245,0.08)",minWidth:55}}><div style={{writingMode:"vertical-rl",transform:"rotate(180deg)",maxHeight:75,overflow:"hidden",lineHeight:1.3}}>{a.text}</div></th>)}
            <th style={{padding:"5px 8px",textAlign:"center",color:C.green,fontFamily:F.b,fontSize:10,borderBottom:"1px solid rgba(221,229,245,0.08)"}}>{s.score}</th>
          </tr></thead>
          <tbody>{tree.map((b,bi)=>{
            const sc=(b.annuals||[]).length*3;
            return <tr key={b.id} style={{background:bi%2===0?"rgba(59,125,216,0.04)":"transparent"}}>
              <td style={{padding:"9px 12px",borderBottom:"1px solid rgba(221,229,245,0.05)"}}><span style={{color:C.blue,fontFamily:F.b,fontSize:11,fontWeight:700}}>{bi+1}. </span><span style={{color:C.ice,fontFamily:F.b,fontSize:11,lineHeight:1.4}}>{b.text}</span></td>
              {allA.map((a,ai)=>{const linked=a.breakthroughId===b.id;return <td key={ai} style={{textAlign:"center",padding:"9px 5px",borderBottom:"1px solid rgba(221,229,245,0.05)"}}><span style={{fontSize:17,color:linked?C.blue:"rgba(255,255,255,0.06)"}}>{linked?"●":"·"}</span></td>;})}
              <td style={{textAlign:"center",borderBottom:"1px solid rgba(221,229,245,0.05)"}}><span style={{color:sc>0?C.green:C.slate,fontFamily:F.b,fontSize:13,fontWeight:700}}>{sc}</span></td>
            </tr>;
          })}</tbody>
        </table>
      </div>
    </Card>

    {/* Layer B */}
    <Card>
      <div style={{color:C.amber,fontFamily:F.b,fontSize:11,fontWeight:700,letterSpacing:.5,textTransform:"uppercase",marginBottom:12}}>🟡 {s.layerB}</div>
      <div style={{overflowX:"auto"}}>
        <table style={{borderCollapse:"collapse",width:"100%",minWidth:400}}>
          <thead><tr>
            <th style={{width:180,padding:"7px 12px",textAlign:"left",color:C.amber,fontFamily:F.b,fontSize:10,fontWeight:700,letterSpacing:1,textTransform:"uppercase",borderBottom:"1px solid rgba(221,229,245,0.08)"}}>{s.colAnnual}</th>
            {allI.map((ini,i)=><th key={i} style={{padding:"5px 5px",textAlign:"center",color:C.green,fontFamily:F.b,fontSize:10,borderBottom:"1px solid rgba(221,229,245,0.08)",minWidth:55}}><div style={{writingMode:"vertical-rl",transform:"rotate(180deg)",maxHeight:75,overflow:"hidden",lineHeight:1.3}}>{ini.title}</div></th>)}
            <th style={{padding:"5px 8px",textAlign:"center",color:C.green,fontFamily:F.b,fontSize:10,borderBottom:"1px solid rgba(221,229,245,0.08)"}}>{s.score}</th>
          </tr></thead>
          <tbody>{allA.map((a,ai)=>{
            const myInis=allI.filter(ini=>ini.annualId===a.id);
            const sc=myInis.length*3;
            return <tr key={a.id} style={{background:ai%2===0?"rgba(232,168,56,0.04)":"transparent"}}>
              <td style={{padding:"9px 12px",borderBottom:"1px solid rgba(221,229,245,0.05)"}}>
                <div style={{color:C.slate,fontFamily:F.b,fontSize:9,marginBottom:2}}>↳ {a.breakthroughText?.slice(0,28)}...</div>
                <span style={{color:C.amber,fontFamily:F.b,fontSize:11,fontWeight:600,lineHeight:1.4}}>{a.text}</span>
              </td>
              {allI.map((ini,ii)=>{const linked=ini.annualId===a.id;return <td key={ii} style={{textAlign:"center",padding:"9px 5px",borderBottom:"1px solid rgba(221,229,245,0.05)"}}><span style={{fontSize:17,color:linked?C.green:"rgba(255,255,255,0.06)"}}>{linked?"●":"·"}</span></td>;})}
              <td style={{textAlign:"center",borderBottom:"1px solid rgba(221,229,245,0.05)"}}><span style={{color:sc>0?C.green:C.red,fontFamily:F.b,fontSize:13,fontWeight:700}}>{sc}</span></td>
            </tr>;
          })}</tbody>
        </table>
      </div>
    </Card>
    <div style={{display:"flex",justifyContent:"flex-end",gap:10}}>
      <Btn label={exporting?s.exporting:s.exportBtn} icon="📥" onClick={exportToExcel} loading={exporting} variant="ghost"/>
      <Btn label={s.continueBtn} onClick={()=>setTab("catchball")} variant="green"/>
    </div>
  </div>;
}

// ── CATCHBALL ─────────────────────────────────────────────────────────────────
const FB_TYPES = {
  en: ["Impediment","Proposal","Resource Request","Agreement"],
  es: ["Impedimento","Propuesta de ajuste","Solicitud de recurso","Acuerdo"],
};
const FB_STATUS = {
  open:    { en:"Open",       es:"Abierto",     color:C.red },
  process: { en:"In Progress",es:"En proceso",  color:C.yellow },
  resolved:{ en:"Resolved",   es:"Resuelto",    color:C.green },
};
const FB_TYPE_COLORS = [C.red, C.amber, C.blue, C.green];

function CatchballTab({data,setData,t,setTab,lang}){
  const s=t.catchball; const p=t.p;
  const levels=s.levels;
  const [sel,setSel]=useState(0);
  const [inp,setInp]=useState("");
  const [aiLoad,setAiLoad]=useState(false);
  const cb=data.catchball||{};
  const feedback=data.feedback||{}; // { "Executive": [{id,type,desc,owner,date,status}] }
  const topB=(data.tree||[])[0]?.text||"Strategic growth";

  // New feedback form state
  const [fbType,setFbType]=useState(0);
  const [fbDesc,setFbDesc]=useState("");
  const [fbOwner,setFbOwner]=useState("");
  const [fbDate,setFbDate]=useState("");

  const fbTypes = FB_TYPES[lang];

  async function gen(){
    setAiLoad(true);
    try{
      const r=await callClaude(p.cbPrompt(levels[sel],topB,data),p.cbSys);
      setData(d=>({...d,catchball:{...d.catchball,[levels[sel]]:JSON.parse(r.replace(/```json|```/g,"").trim())}}));
    }catch{}
    setAiLoad(false);
  }

  function addObj(){
    if(!inp.trim()) return;
    const lv=levels[sel]; const ex=cb[lv]||{objectives:[],actions:[]};
    setData(d=>({...d,catchball:{...d.catchball,[lv]:{...ex,actions:[...ex.actions,inp]}}}));
    setInp("");
  }

  function addFeedback(){
    if(!fbDesc.trim()) return;
    const lv=levels[sel];
    const existing=feedback[lv]||[];
    const item={
      id:uid(), type:fbType, desc:fbDesc, owner:fbOwner, date:fbDate, status:"open",
      level:lv, sessionDate:new Date().toISOString().slice(0,10)
    };
    setData(d=>({...d,feedback:{...(d.feedback||{}),[lv]:[...existing,item]}}));
    setFbDesc(""); setFbOwner(""); setFbDate("");
  }

  function updateFb(lv,id,field,val){
    setData(d=>({...d,feedback:{...(d.feedback||{}),[lv]:(d.feedback?.[lv]||[]).map(f=>f.id===id?{...f,[field]:val}:f)}}));
  }

  function deleteFb(lv,id){
    setData(d=>({...d,feedback:{...(d.feedback||{}),[lv]:(d.feedback?.[lv]||[]).filter(f=>f.id!==id)}}));
  }

  // Summary counts per level
  function fbSummary(lv){
    const items=feedback[lv]||[];
    return { total:items.length, open:items.filter(f=>f.status==="open").length, resolved:items.filter(f=>f.status==="resolved").length };
  }

  const curFeedback = feedback[levels[sel]]||[];

  return <div style={{display:"flex",flexDirection:"column",gap:14}}>
    <SecH icon="🔄" title={s.title} sub={s.sub}/>

    {/* Level selector */}
    <div style={{display:"flex",gap:8,flexWrap:"wrap"}}>
      {levels.map((lv,i)=>{
        const sum=fbSummary(lv);
        return <button key={i} onClick={()=>setSel(i)} style={{flex:1,minWidth:80,padding:"10px 8px",borderRadius:8,border:`2px solid ${sel===i?LV_COLORS[i]:"rgba(221,229,245,0.08)"}`,background:sel===i?LV_COLORS[i]+"22":"transparent",color:sel===i?LV_COLORS[i]:C.slate,fontFamily:F.b,fontSize:12,fontWeight:700,cursor:"pointer",transition:"all .2s",position:"relative"}}>
          {LV_ICONS[i]} {lv}
          {sum.open>0&&<span style={{position:"absolute",top:-6,right:-6,background:C.red,color:"#fff",borderRadius:"50%",width:16,height:16,fontSize:9,fontWeight:700,display:"flex",alignItems:"center",justifyContent:"center"}}>{sum.open}</span>}
        </button>;
      })}
    </div>

    {/* Flow indicator with feedback counts */}
    <div style={{display:"flex",alignItems:"center",gap:3}}>
      {levels.map((lv,i)=>{
        const ld=cb[lv]; const sum=fbSummary(lv);
        return <div key={i} style={{display:"flex",alignItems:"center",flex:1}}>
          <div style={{flex:1,background:ld?LV_COLORS[i]+"11":"rgba(255,255,255,0.02)",border:`1px solid ${ld?LV_COLORS[i]+"33":"rgba(255,255,255,0.04)"}`,borderRadius:7,padding:"7px 8px",textAlign:"center"}}>
            <div style={{color:LV_COLORS[i],fontFamily:F.b,fontSize:10,fontWeight:700}}>{lv}</div>
            <div style={{color:ld?C.green:C.slate,fontFamily:F.b,fontSize:10,marginTop:1}}>{ld?`${ld.objectives?.length||0} obj.`:"—"}</div>
            {sum.total>0&&<div style={{color:sum.open>0?C.red:C.green,fontFamily:F.b,fontSize:9,marginTop:2}}>💬 {sum.total} {sum.open>0?`(${sum.open} ${lang==="es"?"abierto":"open"})`:lang==="es"?"✓":"✓"}</div>}
          </div>
          {i<levels.length-1&&<div style={{color:C.slate,fontSize:15,margin:"0 2px"}}>→</div>}
        </div>;
      })}
    </div>

    {/* ── TOP-DOWN: Objectives deployed ── */}
    <Card style={{borderLeft:`3px solid ${LV_COLORS[sel]}`}}>
      <div style={{display:"flex",justifyContent:"space-between",alignItems:"center",marginBottom:14}}>
        <div>
          <div style={{color:LV_COLORS[sel],fontFamily:F.d,fontSize:15,fontWeight:600}}>{levels[sel]}</div>
          <div style={{color:C.slate,fontFamily:F.b,fontSize:11,marginTop:2}}>{s.lblTopDown}</div>
        </div>
        <Btn label={s.btnGen} icon="✨" onClick={gen} loading={aiLoad} small variant="ghost"/>
      </div>

      {/* Objectives from the tree — read only, shown as pills */}
      <div style={{marginBottom:16}}>
        <div style={{color:C.amber,fontSize:10,fontFamily:F.b,fontWeight:700,letterSpacing:1,textTransform:"uppercase",marginBottom:8}}>{s.lblObj}</div>
        {sel===0
          /* Executive sees Breakthrough Objectives */
          ? (data.tree||[]).length===0
            ? <div style={{color:C.slate,fontFamily:F.b,fontSize:12,padding:"8px 0"}}>{s.noTree}</div>
            : (data.tree||[]).map((b,i)=>(
              <div key={b.id} style={{display:"flex",alignItems:"flex-start",gap:8,padding:"8px 12px",background:"rgba(59,125,216,0.08)",borderRadius:7,marginBottom:5,borderLeft:`3px solid ${C.blue}`}}>
                <span style={{color:C.blue,fontFamily:F.b,fontSize:10,fontWeight:700,whiteSpace:"nowrap",marginTop:1}}>🎯 {i+1}.</span>
                <span style={{color:C.ice,fontFamily:F.b,fontSize:13,lineHeight:1.4}}>{b.text}</span>
              </div>
            ))
          /* Other levels see Annual Priorities cascaded */
          : flatAnnuals(data.tree||[]).length===0
            ? <div style={{color:C.slate,fontFamily:F.b,fontSize:12,padding:"8px 0"}}>{s.noTree}</div>
            : flatAnnuals(data.tree||[]).map((a,i)=>(
              <div key={a.id} style={{marginBottom:6}}>
                <div style={{color:C.slate,fontFamily:F.b,fontSize:9,marginBottom:2}}>↳ {a.breakthroughText?.slice(0,45)}...</div>
                <div style={{display:"flex",alignItems:"flex-start",gap:8,padding:"7px 12px",background:"rgba(232,168,56,0.07)",borderRadius:7,borderLeft:`3px solid ${C.amber}`}}>
                  <span style={{color:C.amber,fontFamily:F.b,fontSize:10,fontWeight:700,whiteSpace:"nowrap",marginTop:1}}>📅 {i+1}.</span>
                  <span style={{color:C.ice,fontFamily:F.b,fontSize:13,lineHeight:1.4}}>{a.text}</span>
                </div>
              </div>
            ))
        }
      </div>

      {/* Committed Actions — editable per level */}
      <div>
        <div style={{color:C.amber,fontSize:10,fontFamily:F.b,fontWeight:700,letterSpacing:1,textTransform:"uppercase",marginBottom:8}}>{s.lblAct}</div>
        {(cb[levels[sel]]?.actions||[]).map((a,i)=>(
          <div key={i} style={{display:"flex",alignItems:"flex-start",gap:8,padding:"7px 10px",background:"rgba(46,204,113,0.06)",borderRadius:6,marginBottom:5,border:"1px solid rgba(46,204,113,0.12)"}}>
            <span style={{color:C.green,fontSize:14,flexShrink:0}}>⚡</span>
            <span style={{color:C.ice,fontFamily:F.b,fontSize:12,flex:1,lineHeight:1.4}}>{a}</span>
            <button onClick={()=>{
              const lv=levels[sel]; const ex=cb[lv]||{objectives:[],actions:[]};
              setData(d=>({...d,catchball:{...d.catchball,[lv]:{...ex,actions:ex.actions.filter((_,j)=>j!==i)}}}));
            }} style={{background:"transparent",border:"none",color:C.slate,cursor:"pointer",fontSize:13,flexShrink:0}}>×</button>
          </div>
        ))}
        <div style={{display:"flex",gap:8,marginTop:8}}>
          <Inp value={inp} onChange={setInp} placeholder={s.phAction}/>
          <Btn label="+" onClick={addObj} small/>
        </div>
      </div>
    </Card>

    {/* ── BOTTOM-UP: Feedback Log ── */}
    <Card style={{borderTop:`3px solid ${C.amber}`}}>
      <div style={{display:"flex",alignItems:"center",justifyContent:"space-between",marginBottom:16,flexWrap:"wrap",gap:8}}>
        <div>
          <div style={{color:C.amber,fontFamily:F.b,fontSize:12,fontWeight:700,letterSpacing:1,textTransform:"uppercase"}}>{s.fbTitle}</div>
          <div style={{color:C.slate,fontFamily:F.b,fontSize:11,marginTop:2}}>{s.fbSub}</div>
        </div>
        <div style={{display:"flex",gap:8}}>
          {Object.entries(FB_STATUS).map(([key,st])=>{
            const count=curFeedback.filter(f=>f.status===key).length;
            return count>0?<Badge key={key} color={st.color} label={`${lang==="es"?st.es:st.en}: ${count}`}/>:null;
          })}
        </div>
      </div>

      {/* Feedback items */}
      {curFeedback.length===0
        ?<div style={{color:C.slate,fontFamily:F.b,fontSize:13,textAlign:"center",padding:"16px 0"}}>{s.fbEmpty}</div>
        :<div style={{display:"flex",flexDirection:"column",gap:8,marginBottom:16}}>
          {curFeedback.map((fb,fi)=>{
            const stColor=FB_STATUS[fb.status]?.color||C.slate;
            const stLabel=lang==="es"?FB_STATUS[fb.status]?.es:FB_STATUS[fb.status]?.en;
            const typeColor=FB_TYPE_COLORS[fb.type]||C.slate;
            const typeLabel=fbTypes[fb.type]||"";
            return <div key={fb.id} style={{background:"rgba(11,21,32,0.5)",border:`1px solid ${stColor}33`,borderRadius:10,padding:"12px 14px"}}>
              {/* Header row */}
              <div style={{display:"flex",alignItems:"center",gap:8,marginBottom:8,flexWrap:"wrap"}}>
                <span style={{background:typeColor+"22",color:typeColor,border:`1px solid ${typeColor}44`,borderRadius:4,padding:"2px 8px",fontFamily:F.b,fontSize:10,fontWeight:700,whiteSpace:"nowrap"}}>{typeLabel}</span>
                {/* Level + session badge */}
                <span style={{background:"rgba(107,127,150,0.15)",color:C.slate,borderRadius:4,padding:"2px 8px",fontFamily:F.b,fontSize:10,whiteSpace:"nowrap"}}>
                  🏢 {fb.level||levels[sel]}
                </span>
                {fb.sessionDate&&<span style={{color:C.slate,fontFamily:F.b,fontSize:10,whiteSpace:"nowrap"}}>
                  📅 {lang==="es"?"Sesión:":"Session:"} {fb.sessionDate}
                </span>}
                {/* Status selector */}
                <div style={{display:"flex",gap:4,marginLeft:"auto"}}>
                  {Object.entries(FB_STATUS).map(([key,st])=>(
                    <button key={key} onClick={()=>updateFb(levels[sel],fb.id,"status",key)}
                      style={{padding:"2px 8px",borderRadius:4,border:`1px solid ${st.color}44`,background:fb.status===key?st.color+"22":"transparent",color:fb.status===key?st.color:C.slate,fontFamily:F.b,fontSize:10,fontWeight:700,cursor:"pointer"}}>
                      {lang==="es"?st.es:st.en}
                    </button>
                  ))}
                  <button onClick={()=>deleteFb(levels[sel],fb.id)} style={{padding:"2px 8px",borderRadius:4,border:`1px solid ${C.red}33`,background:"transparent",color:C.red,fontFamily:F.b,fontSize:10,cursor:"pointer"}}>×</button>
                </div>
              </div>
              {/* Description */}
              <div style={{color:C.white,fontFamily:F.b,fontSize:13,lineHeight:1.5,marginBottom:8}}>💬 {fb.desc}</div>
              {/* Owner + Date */}
              <div style={{display:"flex",gap:16,flexWrap:"wrap"}}>
                <div style={{display:"flex",gap:6,alignItems:"center"}}>
                  <span style={{color:C.slate,fontFamily:F.b,fontSize:10,textTransform:"uppercase"}}>{s.fbOwner}:</span>
                  <input value={fb.owner} onChange={e=>updateFb(levels[sel],fb.id,"owner",e.target.value)} placeholder={s.phOwner}
                    style={{background:"rgba(255,255,255,0.04)",border:"1px solid rgba(221,229,245,0.1)",borderRadius:5,color:fb.owner?C.ice:C.slate,fontFamily:F.b,fontSize:12,padding:"3px 8px",outline:"none",width:140}}/>
                </div>
                <div style={{display:"flex",gap:6,alignItems:"center"}}>
                  <span style={{color:C.slate,fontFamily:F.b,fontSize:10,textTransform:"uppercase"}}>{s.fbDate}:</span>
                  <input type="date" value={fb.date} onChange={e=>updateFb(levels[sel],fb.id,"date",e.target.value)}
                    style={{background:"rgba(255,255,255,0.04)",border:"1px solid rgba(221,229,245,0.1)",borderRadius:5,color:fb.date?C.ice:C.slate,fontFamily:F.b,fontSize:12,padding:"3px 8px",outline:"none",colorScheme:"dark"}}/>
                </div>
                {fb.date&&<div style={{color:C.slate,fontFamily:F.b,fontSize:10,display:"flex",alignItems:"center"}}>
                  {new Date(fb.date)<new Date()&&fb.status!=="resolved"?<span style={{color:C.red}}>⚠️ {s.fbOverdue}</span>:<span>📅 {fb.date}</span>}
                </div>}
              </div>
            </div>;
          })}
        </div>
      }

      {/* Add feedback form */}
      <div style={{background:"rgba(232,168,56,0.04)",border:"1px solid rgba(232,168,56,0.15)",borderRadius:10,padding:"14px"}}>
        <div style={{color:C.amber,fontFamily:F.b,fontSize:11,fontWeight:700,letterSpacing:1,textTransform:"uppercase",marginBottom:10}}>{s.fbAdd}</div>
        {/* Type selector */}
        <div style={{display:"flex",gap:6,marginBottom:10,flexWrap:"wrap"}}>
          {fbTypes.map((tp,i)=>(
            <button key={i} onClick={()=>setFbType(i)} style={{padding:"5px 12px",borderRadius:6,border:`1px solid ${FB_TYPE_COLORS[i]}${fbType===i?"":"33"}`,background:fbType===i?FB_TYPE_COLORS[i]+"22":"transparent",color:fbType===i?FB_TYPE_COLORS[i]:C.slate,fontFamily:F.b,fontSize:11,fontWeight:700,cursor:"pointer",transition:"all .2s"}}>
              {tp}
            </button>
          ))}
        </div>
        {/* Description */}
        <Inp value={fbDesc} onChange={setFbDesc} placeholder={s.fbDescPh} multiline rows={2}/>
        {/* Owner + Date + Submit */}
        <div style={{display:"flex",gap:8,marginTop:8,flexWrap:"wrap"}}>
          <Inp value={fbOwner} onChange={setFbOwner} placeholder={s.fbOwnerPh} style={{flex:1,minWidth:140}}/>
          <input type="date" value={fbDate} onChange={e=>setFbDate(e.target.value)}
            style={{background:"rgba(11,21,32,0.6)",border:"1px solid rgba(221,229,245,0.12)",borderRadius:7,color:C.ice,fontFamily:F.b,fontSize:13,padding:"7px 11px",outline:"none",colorScheme:"dark",flexShrink:0}}/>
          <Btn label={s.fbAddBtn} onClick={addFeedback} disabled={!fbDesc.trim()} variant="amber" small/>
        </div>
      </div>
    </Card>

    <div style={{display:"flex",justifyContent:"flex-end"}}>
      <Btn label={s.continueBtn} onClick={()=>setTab("kpis")} variant="green"/>
    </div>
  </div>;
}

// ── KPIs TAB ──────────────────────────────────────────────────────────────────
function KPIsTab({data,setData,t,setTab,lang}){
  const s=t.kpis;
  const tree=data.tree||[];
  const allKpis=flatKpis(tree);
  const counts={green:0,yellow:0,red:0};
  allKpis.forEach(k=>counts[k.status]=(counts[k.status]||0)+1);

  // New reading form state per KPI — {[kid]: {value, note, date}}
  const [newReading,setNewReading]=useState({});
  function setNR(kid,field,val){ setNewReading(r=>({...r,[kid]:{...(r[kid]||{}), [field]:val}})); }

  function updateKpi(bid,aid,iid,kid,field,val){
    setData(d=>({...d,tree:updateInTree(d.tree||[],bid,aid,iid,ini=>({...ini,kpis:(ini.kpis||[]).map(k=>k.id===kid?{...k,[field]:val}:k)}))}));
  }

  function addReading(bid,aid,iid,kid){
    const nr=newReading[kid]||{};
    if(!nr.value?.trim()) return;
    const reading={ id:uid(), date:nr.date||new Date().toISOString().slice(0,7), value:nr.value, note:nr.note||"" };
    setData(d=>({...d,tree:updateInTree(d.tree||[],bid,aid,iid,ini=>({
      ...ini,
      kpis:(ini.kpis||[]).map(k=>{
        if(k.id!==kid) return k;
        const sorted=[...(k.readings||[]),reading].sort((a,b)=>a.date.localeCompare(b.date));
        const latest=sorted[sorted.length-1];
        return {
          ...k,
          readings: sorted,
          current: latest.value,
          status: !k.target||isNaN(+latest.value)||isNaN(+k.target)?"yellow"
            : (+latest.value/+k.target)>=1?"green"
            : (+latest.value/+k.target)>=0.7?"yellow":"red"
        };
      })
    }))}));
    setNewReading(r=>({...r,[kid]:{value:"",note:"",date:""}}));
  }

  function removeReading(bid,aid,iid,kid,rid){
    setData(d=>({...d,tree:updateInTree(d.tree||[],bid,aid,iid,ini=>({
      ...ini,
      kpis:(ini.kpis||[]).map(k=>k.id===kid?{
        ...k,
        readings:(k.readings||[]).filter(r=>r.id!==rid),
        current:(k.readings||[]).filter(r=>r.id!==rid).slice(-1)[0]?.value||k.baseline||""
      }:k)
    }))}));
  }

  const grouped=flatInitiatives(tree).filter(ini=>(ini.kpis||[]).length>0);

  return <div style={{display:"flex",flexDirection:"column",gap:14}}>
    <SecH icon="📊" title={s.title} sub={s.sub}/>

    <div style={{background:"rgba(59,125,216,0.06)",border:"1px solid rgba(59,125,216,0.15)",borderRadius:8,padding:"9px 14px",fontFamily:F.b,fontSize:12,color:C.slate}}>
      💡 {s.smartNote}
    </div>

    {/* Traffic light summary */}
    <div style={{display:"grid",gridTemplateColumns:"1fr 1fr 1fr",gap:12}}>
      {[["green",s.onTarget,"✅"],["yellow",s.atRisk,"⚠️"],["red",s.critical,"🚨"]].map(([st,lbl,ico])=>(
        <Card key={st} style={{textAlign:"center",borderTop:`3px solid ${SC[st]}`,padding:"12px 10px"}}>
          <div style={{fontSize:22}}>{ico}</div>
          <div style={{color:SC[st],fontFamily:F.d,fontSize:28,fontWeight:600,margin:"4px 0"}}>{counts[st]}</div>
          <div style={{color:C.slate,fontFamily:F.b,fontSize:12}}>{lbl}</div>
        </Card>
      ))}
    </div>

    {/* KPIs grouped by initiative */}
    {grouped.length===0
      ?<Card style={{textAlign:"center",padding:40}}>
        <div style={{fontSize:36,marginBottom:10}}>📊</div>
        <div style={{color:C.white,fontFamily:F.d,fontSize:18,marginBottom:6}}>{s.noKpis}</div>
        <div style={{color:C.slate,fontFamily:F.b,fontSize:13}}>{s.noKpisSub}</div>
      </Card>
      :grouped.map(ini=>(
        <Card key={ini.id} style={{padding:0,overflow:"hidden"}}>
          {/* Initiative header */}
          <div style={{background:"rgba(46,204,113,0.07)",padding:"10px 16px",borderBottom:"1px solid rgba(46,204,113,0.1)"}}>
            <div style={{color:C.slate,fontFamily:F.b,fontSize:10,marginBottom:2}}>
              ↳ {ini.breakthroughText?.slice(0,40)}... → {ini.annualText?.slice(0,40)}...
            </div>
            <div style={{color:C.green,fontFamily:F.b,fontSize:13,fontWeight:700}}>⚡ {ini.title}</div>
            <div style={{color:C.slate,fontFamily:F.b,fontSize:11,marginTop:2}}>{ini.owner} · {ini.quarter} · {ini.duration}</div>
          </div>

          {/* KPIs */}
          <div style={{padding:"12px 16px",display:"flex",flexDirection:"column",gap:16}}>
            {(ini.kpis||[]).map(k=>{
              const readings=[...(k.readings||[])].sort((a,b)=>a.date.localeCompare(b.date));
              const current=readings.length>0?readings[readings.length-1].value:k.current||"";
              const prev=readings.length>1?readings[readings.length-2].value:k.baseline||"";
              const pct=current&&k.target&&!isNaN(+current)&&!isNaN(+k.target)?Math.round((+current/+k.target)*100):null;
              const delta=current&&prev&&!isNaN(+current)&&!isNaN(+prev)?(+current-+prev):null;
              const nr=newReading[k.id]||{};

              return <div key={k.id} style={{background:"rgba(11,21,32,0.5)",borderRadius:10,border:`1px solid ${SC[k.status]}22`,overflow:"hidden"}}>

                {/* KPI header row */}
                <div style={{display:"flex",alignItems:"center",gap:10,padding:"12px 16px",flexWrap:"wrap"}}>
                  {/* Status dots */}
                  <div style={{display:"flex",gap:4,flexShrink:0}}>
                    {["green","yellow","red"].map(st=><button key={st} onClick={()=>updateKpi(ini.breakthroughId,ini.annualId,ini.id,k.id,"status",st)} style={{width:13,height:13,borderRadius:"50%",background:SC[st],border:`2px solid ${k.status===st?"#fff":"transparent"}`,cursor:"pointer",opacity:k.status===st?1:0.3,transition:"all .2s"}}/>)}
                  </div>
                  <div style={{flex:1,minWidth:140}}>
                    <div style={{color:C.white,fontFamily:F.b,fontSize:13,fontWeight:600}}>{k.name}</div>
                    <div style={{color:C.slate,fontFamily:F.b,fontSize:10,marginTop:1}}>{k.frequency} · {k.unit}</div>
                  </div>

                  {/* Baseline → Current → Target with delta */}
                  <div style={{display:"flex",alignItems:"center",gap:10,flexWrap:"wrap"}}>
                    <div style={{textAlign:"center"}}>
                      <div style={{color:C.slate,fontFamily:F.b,fontSize:9,textTransform:"uppercase",marginBottom:2}}>{s.lblBaseline}</div>
                      <div style={{color:C.slate,fontFamily:F.b,fontSize:13,fontWeight:600}}>{k.baseline||"—"} {k.unit}</div>
                    </div>
                    <span style={{color:C.slate}}>→</span>
                    <div style={{textAlign:"center"}}>
                      <div style={{color:C.slate,fontFamily:F.b,fontSize:9,textTransform:"uppercase",marginBottom:2}}>{s.lblCurrent}</div>
                      <div style={{display:"flex",alignItems:"center",gap:4}}>
                        <div style={{color:current?SC[k.status]:C.slate,fontFamily:F.d,fontSize:18,fontWeight:700}}>{current||"—"} {current?k.unit:""}</div>
                        {delta!==null&&<span style={{color:delta>0?C.green:delta<0?C.red:C.slate,fontFamily:F.b,fontSize:11,fontWeight:700}}>{delta>0?`▲+${delta}`:delta<0?`▼${delta}`:"="}</span>}
                      </div>
                    </div>
                    <span style={{color:C.slate}}>→</span>
                    <div style={{textAlign:"center"}}>
                      <div style={{color:C.slate,fontFamily:F.b,fontSize:9,textTransform:"uppercase",marginBottom:2}}>{s.lblTarget}</div>
                      <div style={{color:SC[k.status],fontFamily:F.b,fontSize:13,fontWeight:700}}>{k.target||"—"} {k.unit}</div>
                    </div>
                    {pct!==null&&<div style={{width:56}}>
                      <div style={{background:"rgba(255,255,255,0.05)",borderRadius:4,height:5,overflow:"hidden"}}>
                        <div style={{height:"100%",width:`${Math.min(100,pct)}%`,background:SC[k.status],borderRadius:4,transition:"width .5s"}}/>
                      </div>
                      <div style={{color:SC[k.status],fontFamily:F.b,fontSize:10,textAlign:"center",marginTop:2,fontWeight:700}}>{pct}%</div>
                    </div>}
                  </div>
                </div>

                {/* Reading history timeline */}
                {readings.length>0&&<div style={{padding:"0 16px 12px 16px"}}>
                  <div style={{color:C.amber,fontFamily:F.b,fontSize:10,fontWeight:700,letterSpacing:1,textTransform:"uppercase",marginBottom:8}}>{s.historyTitle}</div>

                  {/* Mini sparkline */}
                  <div style={{display:"flex",alignItems:"flex-end",gap:4,height:40,marginBottom:10}}>
                    {/* Baseline bar */}
                    <div style={{display:"flex",flexDirection:"column",alignItems:"center",gap:3}}>
                      <div style={{width:28,background:C.slate+"44",borderRadius:"3px 3px 0 0",height:k.baseline&&k.target?`${Math.min(100,(+k.baseline/+k.target)*100)*0.36}px`:"4px",minHeight:4}}/>
                      <div style={{color:C.slate,fontFamily:F.b,fontSize:8,textAlign:"center",whiteSpace:"nowrap"}}>{s.baseline}</div>
                    </div>
                    {readings.map((r,ri)=>{
                      const h=k.target&&!isNaN(+r.value)&&!isNaN(+k.target)?Math.max(4,Math.min(36,(+r.value/+k.target)*36)):4;
                      const isLast=ri===readings.length-1;
                      const rDelta=ri>0&&!isNaN(+r.value)&&!isNaN(+readings[ri-1].value)?(+r.value-+readings[ri-1].value):null;
                      const barColor=isLast?SC[k.status]:+r.value>=(+k.target||Infinity)?C.green:+r.value>=+k.target*0.7?C.amber:C.red;
                      return <div key={r.id} style={{display:"flex",flexDirection:"column",alignItems:"center",gap:3,flex:1,minWidth:32}}>
                        {rDelta!==null&&<div style={{color:rDelta>0?C.green:rDelta<0?C.red:C.slate,fontFamily:F.b,fontSize:8,fontWeight:700}}>{rDelta>0?`+${rDelta}`:rDelta}</div>}
                        <div style={{width:"100%",background:barColor+(isLast?"":"88"),borderRadius:"3px 3px 0 0",height:`${h}px`,minHeight:4,boxShadow:isLast?`0 0 6px ${barColor}66`:"none",transition:"height .5s"}}/>
                        <div style={{color:isLast?SC[k.status]:C.slate,fontFamily:F.b,fontSize:8,textAlign:"center",whiteSpace:"nowrap",fontWeight:isLast?700:400}}>{r.value}{k.unit}</div>
                        <div style={{color:C.slate,fontFamily:F.b,fontSize:7,textAlign:"center"}}>{r.date}</div>
                      </div>;
                    })}
                    {/* Target line indicator */}
                    <div style={{display:"flex",flexDirection:"column",alignItems:"center",gap:3}}>
                      <div style={{width:28,background:C.green+"44",borderRadius:"3px 3px 0 0",height:"36px",border:`1px dashed ${C.green}66`}}/>
                      <div style={{color:C.green,fontFamily:F.b,fontSize:8,textAlign:"center",whiteSpace:"nowrap"}}>{s.target}</div>
                    </div>
                  </div>

                  {/* Reading list */}
                  <div style={{display:"flex",flexDirection:"column",gap:4}}>
                    {readings.map((r,ri)=>{
                      const rDelta=ri>0&&!isNaN(+r.value)&&!isNaN(+readings[ri-1].value)?(+r.value-+readings[ri-1].value):null;
                      const isLast=ri===readings.length-1;
                      return <div key={r.id} style={{display:"flex",alignItems:"center",gap:8,padding:"5px 10px",background:isLast?"rgba(59,125,216,0.08)":"rgba(255,255,255,0.02)",borderRadius:6,border:isLast?`1px solid rgba(59,125,216,0.2)`:"1px solid transparent"}}>
                        <span style={{color:C.slate,fontFamily:F.b,fontSize:10,whiteSpace:"nowrap",minWidth:50}}>{r.date}</span>
                        <span style={{color:isLast?SC[k.status]:C.ice,fontFamily:F.b,fontSize:13,fontWeight:isLast?700:400,minWidth:40}}>{r.value} {k.unit}</span>
                        {rDelta!==null&&<span style={{color:rDelta>0?C.green:rDelta<0?C.red:C.slate,fontFamily:F.b,fontSize:11,fontWeight:700,minWidth:36}}>{rDelta>0?`▲+${rDelta}`:rDelta<0?`▼${rDelta}`:"═"}</span>}
                        {r.note&&<span style={{color:C.slate,fontFamily:F.b,fontSize:11,flex:1,fontStyle:"italic"}}>— {r.note}</span>}
                        {isLast&&<span style={{background:C.blue+"22",color:C.blue,fontFamily:F.b,fontSize:9,fontWeight:700,padding:"1px 6px",borderRadius:4,whiteSpace:"nowrap"}}>{s.latest}</span>}
                        <button onClick={()=>removeReading(ini.breakthroughId,ini.annualId,ini.id,k.id,r.id)} style={{background:"transparent",border:"none",color:C.slate,cursor:"pointer",fontSize:12,marginLeft:"auto",opacity:.5}}>&times;</button>
                      </div>;
                    })}
                  </div>
                </div>}

                {/* Add new reading */}
                <div style={{padding:"10px 16px",background:"rgba(232,168,56,0.04)",borderTop:"1px solid rgba(232,168,56,0.1)"}}>
                  <div style={{color:C.amber,fontFamily:F.b,fontSize:10,fontWeight:700,letterSpacing:1,textTransform:"uppercase",marginBottom:8}}>{s.addReading}</div>
                  <div style={{display:"flex",gap:8,flexWrap:"wrap",alignItems:"center"}}>
                    <div style={{display:"flex",flexDirection:"column",gap:3}}>
                      <div style={{color:C.slate,fontFamily:F.b,fontSize:9,textTransform:"uppercase"}}>{s.readingPeriod}</div>
                      <input type="month" value={nr.date||""} onChange={e=>setNR(k.id,"date",e.target.value)}
                        style={{background:"rgba(11,21,32,0.6)",border:"1px solid rgba(221,229,245,0.12)",borderRadius:7,color:C.ice,fontFamily:F.b,fontSize:12,padding:"6px 10px",outline:"none",colorScheme:"dark",flexShrink:0}}/>
                    </div>
                    <div style={{display:"flex",flexDirection:"column",gap:3}}>
                      <div style={{color:C.slate,fontFamily:F.b,fontSize:9,textTransform:"uppercase"}}>{s.readingValue} ({k.unit||"—"})</div>
                      <input value={nr.value||""} onChange={e=>setNR(k.id,"value",e.target.value)} placeholder={`Ej. 91`}
                        style={{background:"rgba(11,21,32,0.6)",border:`1px solid ${SC[k.status]}44`,borderRadius:7,color:SC[k.status],fontFamily:F.b,fontSize:16,fontWeight:700,padding:"6px 10px",outline:"none",width:80,textAlign:"center"}}/>
                    </div>
                    <div style={{display:"flex",flexDirection:"column",gap:3,flex:1,minWidth:120}}>
                      <div style={{color:C.slate,fontFamily:F.b,fontSize:9,textTransform:"uppercase"}}>{s.readingNote}</div>
                      <input value={nr.note||""} onChange={e=>setNR(k.id,"note",e.target.value)} placeholder={s.readingNotePh}
                        style={{background:"rgba(11,21,32,0.6)",border:"1px solid rgba(221,229,245,0.12)",borderRadius:7,color:C.ice,fontFamily:F.b,fontSize:12,padding:"6px 10px",outline:"none",width:"100%",boxSizing:"border-box"}}/>
                    </div>
                    <div style={{display:"flex",flexDirection:"column",gap:3}}>
                      <div style={{color:"transparent",fontFamily:F.b,fontSize:9}}>.</div>
                      <Btn label={s.addReadingBtn} onClick={()=>addReading(ini.breakthroughId,ini.annualId,ini.id,k.id)} disabled={!nr.value?.trim()} variant="primary" small/>
                    </div>
                  </div>
                </div>
              </div>;
            })}
          </div>
        </Card>
      ))
    }

    {allKpis.length>0&&<div style={{display:"flex",justifyContent:"flex-end"}}>
      <Btn label={s.continueBtn} onClick={()=>setTab("review")} variant="green"/>
    </div>}
  </div>;
}

// ── REVIEW — Kanban + Executive Metrics ──────────────────────────────────────
const KANBAN_COLS = [
  { id:"backlog",     en:"Backlog",     es:"Por Iniciar",  color:"#4A5F74" },
  { id:"inprogress",  en:"In Progress", es:"En Progreso",  color:"#3B7DD8" },
  { id:"blocked",     en:"Blocked",     es:"Bloqueado",    color:"#E74C3C" },
  { id:"done",        en:"Done",        es:"Completado",   color:"#2ECC71" },
];

function execMetricValue(kpis, period) {
  // Aggregate current values from KPIs — in a real app this would use date-tagged history
  // Here we use current as MTD, and compute QTD/YTD as current with context labels
  const nums = kpis.filter(k=>k.current&&!isNaN(+k.current)).map(k=>+k.current);
  if (!nums.length) return null;
  return nums.reduce((a,b)=>a+b,0);
}

function ReviewTab({data,setData,t,lang}){
  const s=t.review; const p=t.p;
  const [insight,setInsight]=useState("");
  const [loading,setLoading]=useState(false);
  const [aiMetrics,setAiMetrics]=useState([]);
  const [metricsLoading,setMetricsLoading]=useState(false);
  const [execMetrics,setExecMetrics]=useState([]);
  const [period,setPeriod]=useState("MTD");
  const tree=data.tree||[];
  const allKpis=flatKpis(tree);
  const allIni=flatInitiatives(tree);
  const green=allKpis.filter(k=>k.status==="green").length;
  const total=allKpis.length;
  const health=total?Math.round((green/total)*100):0;

  // Kanban state — stored in data.kanban
  const kanban = data.kanban || {};
  function getStatus(iniId){ return kanban[iniId] || "backlog"; }
  function setStatus(iniId, status){
    setData(d=>({...d, kanban:{...(d.kanban||{}), [iniId]:status}}));
  }

  // Derive exec metrics from KPI currents
  const kpisByName = {};
  allKpis.forEach(k=>{ if(!kpisByName[k.name]) kpisByName[k.name]=[]; kpisByName[k.name].push(k); });

  async function analyze(){
    setLoading(true); setInsight("");
    const ks=allKpis.map(k=>`${k.name}: ${k.current||"?"}/${k.target}${k.unit} (${k.status})`).join(", ");
    setInsight(await callClaude(p.revPrompt(data,ks),p.revSys));
    setLoading(false);
  }

  async function suggestMetrics(){
    setMetricsLoading(true);
    const sys = lang==="es"
      ? `Eres experto en métricas ejecutivas. Responde SOLO JSON válido sin markdown. Estructura: [{"name":"nombre","unit":"unidad","icon":"emoji","description":"descripción corta"}]`
      : `You are an executive metrics expert. Respond ONLY valid JSON no markdown. Structure: [{"name":"name","unit":"unit","icon":"emoji","description":"short description"}]`;
    const prompt = lang==="es"
      ? `Empresa: ${data.company}. Industria: ${data.industry||"General"}. Visión: ${data.vision||"N/A"}.\nSugiere 6 métricas ejecutivas clave que el management debe monitorear YTD/QTD/MTD para esta industria. Hazlas específicas y relevantes.`
      : `Company: ${data.company}. Industry: ${data.industry||"General"}. Vision: ${data.vision||"N/A"}.\nSuggest 6 key executive metrics that management should monitor YTD/QTD/MTD for this industry. Make them specific and relevant.`;
    try{
      const r=await callClaude(prompt,sys);
      const parsed=JSON.parse(r.replace(/```json|```/g,"").trim());
      setExecMetrics(parsed.map((m,i)=>({...m,id:i,mtd:"",qtd:"",ytd:""})));
    }catch(e){}
    setMetricsLoading(false);
  }

  function updateExecMetric(id,field,val){
    setExecMetrics(ms=>ms.map(m=>m.id===id?{...m,[field]:val}:m));
  }

  const periodLabel = { MTD: lang==="es"?"Mes":"Month", QTD: lang==="es"?"Trimestre":"Quarter", YTD: lang==="es"?"Año":"Year" };

  return <div style={{display:"flex",flexDirection:"column",gap:14}}>
    <SecH icon="✅" title={s.title} sub={s.sub}/>

    {/* ── Top KPI summary ── */}
    <div style={{display:"grid",gridTemplateColumns:"repeat(4,1fr)",gap:12}}>
      {[[s.health,`${health}%`,health>66?C.green:health>33?C.amber:C.red,"💚"],
        [s.breakStat,tree.length,C.blue,"🎯"],
        [s.kpiStat,`${green}/${total}`,C.green,"📊"],
        [s.iniStat,allIni.length,C.amber,"⚡"]
      ].map(([lbl,val,col,ico],i)=>(
        <Card key={i} style={{textAlign:"center",padding:"12px 10px"}}>
          <div style={{fontSize:20}}>{ico}</div>
          <div style={{color:col,fontFamily:F.d,fontSize:24,fontWeight:600,margin:"4px 0"}}>{val}</div>
          <div style={{color:C.slate,fontFamily:F.b,fontSize:11}}>{lbl}</div>
        </Card>
      ))}
    </div>

    {/* ── Executive Metrics YTD/QTD/MTD ── */}
    <Card style={{borderTop:`3px solid ${C.amber}`}}>
      <div style={{display:"flex",alignItems:"center",justifyContent:"space-between",marginBottom:14,flexWrap:"wrap",gap:10}}>
        <div>
          <div style={{color:C.amber,fontFamily:F.b,fontSize:11,fontWeight:700,letterSpacing:1,textTransform:"uppercase",marginBottom:2}}>{s.execTitle}</div>
          <div style={{color:C.slate,fontFamily:F.b,fontSize:12}}>{s.execSub}</div>
        </div>
        <div style={{display:"flex",gap:8,alignItems:"center"}}>
          {/* Period toggle */}
          <div style={{display:"flex",background:"rgba(11,21,32,0.6)",border:"1px solid rgba(221,229,245,0.1)",borderRadius:8,overflow:"hidden"}}>
            {["MTD","QTD","YTD"].map(p=><button key={p} onClick={()=>setPeriod(p)} style={{padding:"5px 14px",border:"none",fontFamily:F.b,fontSize:11,fontWeight:700,cursor:"pointer",background:period===p?C.blue:"transparent",color:period===p?"#fff":C.slate,transition:"all .2s"}}>{p}</button>)}
          </div>
          <Btn label={metricsLoading?s.suggesting:s.suggestBtn} icon="✨" onClick={suggestMetrics} loading={metricsLoading} variant="amber" small/>
        </div>
      </div>

      {execMetrics.length===0 && !metricsLoading && (
        <div style={{textAlign:"center",padding:"20px 0",color:C.slate,fontFamily:F.b,fontSize:13}}>
          {s.execEmpty}
        </div>
      )}

      {execMetrics.length>0&&(
        <div style={{display:"grid",gridTemplateColumns:"repeat(auto-fill,minmax(200px,1fr))",gap:10}}>
          {execMetrics.map(m=>{
            const val = m[period.toLowerCase()]||"";
            const hasVal = val!=="";
            return <div key={m.id} style={{background:"rgba(11,21,32,0.5)",border:"1px solid rgba(221,229,245,0.08)",borderRadius:10,padding:"14px 16px"}}>
              <div style={{display:"flex",alignItems:"center",gap:6,marginBottom:6}}>
                <span style={{fontSize:18}}>{m.icon}</span>
                <div style={{color:C.slate,fontFamily:F.b,fontSize:10,fontWeight:700,letterSpacing:.5,textTransform:"uppercase",flex:1}}>{m.name}</div>
                <span style={{background:"rgba(59,125,216,0.15)",color:C.blue,fontFamily:F.b,fontSize:9,fontWeight:700,padding:"2px 6px",borderRadius:4}}>{period}</span>
              </div>
              <div style={{color:C.slate,fontFamily:F.b,fontSize:10,marginBottom:8,lineHeight:1.4}}>{m.description}</div>
              <input
                value={val}
                onChange={e=>updateExecMetric(m.id,period.toLowerCase(),e.target.value)}
                placeholder={`${periodLabel[period]} value`}
                style={{background:"rgba(255,255,255,0.05)",border:`1px solid ${hasVal?C.amber+"44":"rgba(221,229,245,0.1)"}`,borderRadius:6,color:hasVal?C.amber:C.slate,fontFamily:F.d,fontSize:20,fontWeight:600,width:"100%",textAlign:"center",padding:"8px",outline:"none",boxSizing:"border-box"}}
              />
              <div style={{color:C.slate,fontFamily:F.b,fontSize:10,textAlign:"center",marginTop:4}}>{m.unit}</div>
              {/* Mini period comparison */}
              <div style={{display:"flex",justifyContent:"space-between",marginTop:8}}>
                {["mtd","qtd","ytd"].map(per=>(
                  <div key={per} style={{textAlign:"center",flex:1}}>
                    <div style={{color:C.slate,fontFamily:F.b,fontSize:9,textTransform:"uppercase"}}>{per.toUpperCase()}</div>
                    <div style={{color:m[per]?C.ice:C.slate,fontFamily:F.b,fontSize:11,fontWeight:600}}>{m[per]||"—"}</div>
                  </div>
                ))}
              </div>
            </div>;
          })}
        </div>
      )}

      {/* KPI-derived metrics from tree */}
      {Object.keys(kpisByName).length>0&&(
        <div style={{marginTop:14}}>
          <div style={{color:C.slate,fontFamily:F.b,fontSize:11,letterSpacing:.5,textTransform:"uppercase",marginBottom:10}}>{s.derivedTitle}</div>
          <div style={{display:"grid",gridTemplateColumns:"repeat(auto-fill,minmax(180px,1fr))",gap:8}}>
            {Object.entries(kpisByName).map(([name,kpis])=>{
              const withCurrent=kpis.filter(k=>k.current&&!isNaN(+k.current));
              const avg=withCurrent.length?Math.round(withCurrent.reduce((a,k)=>a+(+k.current),0)/withCurrent.length):null;
              const target=kpis[0]?.target;
              const unit=kpis[0]?.unit||"";
              const pct=avg&&target&&!isNaN(+target)?Math.round((avg/+target)*100):null;
              const status=pct===null?"yellow":pct>=100?"green":pct>=70?"yellow":"red";
              return <div key={name} style={{background:"rgba(11,21,32,0.4)",border:`1px solid ${SC[status]}33`,borderRadius:8,padding:"10px 12px"}}>
                <div style={{display:"flex",alignItems:"center",gap:5,marginBottom:6}}>
                  <span style={{width:7,height:7,borderRadius:"50%",background:SC[status],display:"inline-block",boxShadow:`0 0 5px ${SC[status]}88`,flexShrink:0}}/>
                  <div style={{color:C.ice,fontFamily:F.b,fontSize:11,fontWeight:600,lineHeight:1.3}}>{name}</div>
                </div>
                <div style={{color:SC[status],fontFamily:F.d,fontSize:20,fontWeight:700,textAlign:"center"}}>{avg!==null?`${avg}${unit}`:"—"}</div>
                <div style={{color:C.slate,fontFamily:F.b,fontSize:10,textAlign:"center",marginTop:2}}>→ {target||"?"}{unit} {pct!==null?`(${pct}%)`:""}</div>
                <div style={{background:"rgba(255,255,255,0.05)",borderRadius:3,height:3,overflow:"hidden",marginTop:6}}>
                  {pct!==null&&<div style={{height:"100%",width:`${Math.min(100,pct)}%`,background:SC[status],borderRadius:3}}/>}
                </div>
              </div>;
            })}
          </div>
        </div>
      )}
    </Card>

    {/* ── Kanban Board ── */}
    <Card style={{borderTop:`3px solid ${C.blue}`}}>
      <div style={{color:C.blue,fontFamily:F.b,fontSize:11,fontWeight:700,letterSpacing:1,textTransform:"uppercase",marginBottom:14}}>{s.kanbanTitle}</div>
      <div style={{display:"grid",gridTemplateColumns:"repeat(4,1fr)",gap:10}}>
        {KANBAN_COLS.map(col=>{
          const colLabel = lang==="es"?col.es:col.en;
          const items=allIni.filter(ini=>getStatus(ini.id)===col.id);
          return <div key={col.id} style={{background:"rgba(11,21,32,0.4)",borderRadius:10,padding:"10px 8px",minHeight:200}}>
            {/* Column header */}
            <div style={{display:"flex",alignItems:"center",gap:6,marginBottom:10,paddingBottom:8,borderBottom:`2px solid ${col.color}33`}}>
              <span style={{width:8,height:8,borderRadius:"50%",background:col.color,display:"inline-block"}}/>
              <span style={{color:col.color,fontFamily:F.b,fontSize:11,fontWeight:700,flex:1}}>{colLabel}</span>
              <span style={{background:col.color+"22",color:col.color,fontFamily:F.b,fontSize:10,fontWeight:700,padding:"2px 7px",borderRadius:10}}>{items.length}</span>
            </div>

            {/* Cards */}
            {items.map(ini=>{
              const iniKpis=ini.kpis||[];
              const kpiWithCurrent=iniKpis.filter(k=>k.current&&k.target&&!isNaN(+k.current)&&!isNaN(+k.target));
              const avgPct=kpiWithCurrent.length?Math.round(kpiWithCurrent.reduce((a,k)=>a+(+k.current/+k.target)*100,0)/kpiWithCurrent.length):null;
              const cardStatus=iniKpis.length===0?"yellow":iniKpis.some(k=>k.status==="red")?"red":iniKpis.some(k=>k.status==="yellow")?"yellow":"green";
              return <div key={ini.id} style={{background:"rgba(24,40,64,0.8)",border:`1px solid ${SC[cardStatus]}33`,borderRadius:8,padding:"10px 12px",marginBottom:8,cursor:"pointer"}}>
                {/* Initiative name */}
                <div style={{color:C.white,fontFamily:F.b,fontSize:12,fontWeight:600,marginBottom:4,lineHeight:1.3}}>⚡ {ini.title}</div>
                {/* Breadcrumb */}
                <div style={{color:C.slate,fontFamily:F.b,fontSize:9,marginBottom:6,lineHeight:1.3}}>
                  {ini.breakthroughText?.slice(0,25)}... → {ini.annualText?.slice(0,20)}...
                </div>
                {/* Owner & Quarter */}
                <div style={{display:"flex",gap:4,marginBottom:8,flexWrap:"wrap"}}>
                  {ini.owner&&<span style={{background:"rgba(59,125,216,0.12)",color:C.blue,fontFamily:F.b,fontSize:9,padding:"2px 6px",borderRadius:4}}>👤 {ini.owner}</span>}
                  {ini.quarter&&<span style={{background:"rgba(232,168,56,0.12)",color:C.amber,fontFamily:F.b,fontSize:9,padding:"2px 6px",borderRadius:4}}>{ini.quarter}</span>}
                </div>
                {/* KPI mini progress */}
                {avgPct!==null&&(
                  <div style={{marginBottom:8}}>
                    <div style={{display:"flex",justifyContent:"space-between",marginBottom:3}}>
                      <span style={{color:C.slate,fontFamily:F.b,fontSize:9}}>KPI avg</span>
                      <span style={{color:SC[cardStatus],fontFamily:F.b,fontSize:9,fontWeight:700}}>{avgPct}%</span>
                    </div>
                    <div style={{background:"rgba(255,255,255,0.05)",borderRadius:3,height:4,overflow:"hidden"}}>
                      <div style={{height:"100%",width:`${Math.min(100,avgPct)}%`,background:SC[cardStatus],borderRadius:3,transition:"width .5s"}}/>
                    </div>
                  </div>
                )}
                {/* Status selector */}
                <div style={{display:"flex",gap:4}}>
                  {KANBAN_COLS.map(c=>(
                    <button key={c.id} onClick={()=>setStatus(ini.id,c.id)} title={lang==="es"?c.es:c.en}
                      style={{flex:1,height:5,borderRadius:3,border:"none",cursor:"pointer",background:getStatus(ini.id)===c.id?c.color:"rgba(255,255,255,0.06)",transition:"all .2s"}}/>
                  ))}
                </div>
              </div>;
            })}

            {items.length===0&&<div style={{color:C.slate,fontFamily:F.b,fontSize:11,textAlign:"center",padding:"20px 0",opacity:.5}}>—</div>}
          </div>;
        })}
      </div>
    </Card>

    {/* ── AI Executive Analysis ── */}
    <Card style={{borderTop:`3px solid ${C.amber}`}}>
      <div style={{display:"flex",justifyContent:"space-between",alignItems:"center",marginBottom:14}}>
        <div style={{color:C.white,fontFamily:F.d,fontSize:16}}>{s.aiTitle}</div>
        <Btn label={s.btnAnalysis} icon="🤖" onClick={analyze} loading={loading} variant="amber"/>
      </div>
      {loading&&<div style={{color:C.slate,fontFamily:F.b,textAlign:"center",padding:20}}>{s.analyzing}</div>}
      {insight&&<div style={{color:C.ice,fontFamily:F.b,fontSize:14,lineHeight:1.8,whiteSpace:"pre-wrap"}}>{insight}</div>}
      {!insight&&!loading&&<div style={{color:C.slate,fontFamily:F.b,fontSize:13,textAlign:"center",padding:16}}>{s.hint}</div>}
    </Card>
  </div>;
}

// ── STEERING COMMITTEE TAB ────────────────────────────────────────────────────
const RISK_LEVELS = { high:{en:"High",es:"Alta",color:"#E74C3C"}, medium:{en:"Medium",es:"Media",color:"#F39C12"}, low:{en:"Low",es:"Baja",color:"#2ECC71"} };
const ITEM_STATUS = { open:{en:"Open",es:"Abierto",color:"#6B7F96"}, inprogress:{en:"In Progress",es:"En proceso",color:"#3B7DD8"}, resolved:{en:"Resolved",es:"Resuelto",color:"#2ECC71"}, mitigated:{en:"Mitigated",es:"Mitigado",color:"#8B5CF6"} };

function SteeringTab({data,setData,t,lang}){
  const s=t.steering; const p=t.p;
  const sessions=data.sessions||[];
  const [selSession,setSelSession]=useState(0);
  const [aiSummary,setAiSummary]=useState("");
  const [genLoading,setGenLoading]=useState(false);

  // Current session
  const session=sessions[selSession]||null;
  const sd=v=>setData(d=>{
    const ss=[...(d.sessions||[])];
    ss[selSession]={...ss[selSession],...v};
    return{...d,sessions:ss};
  });

  function newSession(){
    const num=(sessions.length+1);
    setData(d=>({...d,sessions:[...(d.sessions||[]),{
      id:uid(), num, date:new Date().toISOString().slice(0,10),
      agreements:[], nextSteps:[], openItems:[], risks:[]
    }]}));
    setSelSession(sessions.length);
    setAiSummary("");
  }

  function addItem(field,item){ sd({[field]:[...(session[field]||[]),{id:uid(),...item,status:"open"}]}); }
  function updItem(field,id,key,val){ sd({[field]:(session[field]||[]).map(x=>x.id===id?{...x,[key]:val}:x)}); }
  function delItem(field,id){ sd({[field]:(session[field]||[]).filter(x=>x.id!==id)}); }

  // Form states
  const [ag,setAg]=useState({desc:"",decider:""});
  const [ns,setNs]=useState({desc:"",owner:"",dueDate:""});
  const [oi,setOi]=useState({desc:"",source:""});
  const [rk,setRk]=useState({desc:"",mitigation:"",prob:"medium",impact:"medium",owner:""});

  async function generateSummary(){
    if(!session) return;
    setGenLoading(true); setAiSummary("");
    const sys = lang==="es"
      ? "Eres un consultor estratégico senior. Genera un resumen ejecutivo conciso de esta sesión de Steering Committee en español."
      : "You are a senior strategy consultant. Generate a concise executive summary of this Steering Committee session in English.";
    const prompt = `Company: ${data.company}. Session #${session.num} on ${session.date}.
Agreements: ${(session.agreements||[]).map(a=>a.desc).join("; ")||"None"}.
Next Steps: ${(session.nextSteps||[]).map(n=>`${n.desc} (${n.owner}, due ${n.dueDate})`).join("; ")||"None"}.
Open Items: ${(session.openItems||[]).map(o=>o.desc).join("; ")||"None"}.
Risks: ${(session.risks||[]).map(r=>`${r.desc} [${r.prob} prob, ${r.impact} impact]`).join("; ")||"None"}.
Generate a concise executive session summary (3-4 paragraphs): key decisions, accountability, risks and recommended focus for next session.`;
    setAiSummary(await callClaude(prompt,sys));
    setGenLoading(false);
  }

  const today=new Date().toISOString().slice(0,10);

  function StatusPill({field,item}){
    return <div style={{display:"flex",gap:3}}>
      {Object.entries(ITEM_STATUS).slice(0,field==="risks"?4:3).map(([key,st])=>(
        <button key={key} onClick={()=>updItem(field,item.id,"status",key)}
          style={{padding:"2px 7px",borderRadius:4,border:`1px solid ${st.color}44`,background:item.status===key?st.color+"22":"transparent",color:item.status===key?st.color:C.slate,fontFamily:F.b,fontSize:9,fontWeight:700,cursor:"pointer",whiteSpace:"nowrap"}}>
          {lang==="es"?st.es:st.en}
        </button>
      ))}
    </div>;
  }

  return <div style={{display:"flex",flexDirection:"column",gap:14}}>
    <SecH icon="🏛️" title={s.title} sub={s.sub}/>

    {/* Session selector + new session */}
    <div style={{display:"flex",gap:8,alignItems:"center",flexWrap:"wrap"}}>
      <div style={{display:"flex",gap:6,flex:1,flexWrap:"wrap"}}>
        {sessions.map((ss,i)=>(
          <button key={ss.id} onClick={()=>{setSelSession(i);setAiSummary("");}}
            style={{padding:"7px 14px",borderRadius:8,border:`2px solid ${selSession===i?C.blue:"rgba(221,229,245,0.1)"}`,background:selSession===i?C.blue+"22":"transparent",color:selSession===i?C.blue:C.slate,fontFamily:F.b,fontSize:12,fontWeight:700,cursor:"pointer",transition:"all .2s"}}>
            {s.sessionTitle} #{ss.num} — {ss.date}
          </button>
        ))}
      </div>
      <Btn label={s.newSession} onClick={newSession} variant="primary" small/>
    </div>

    {!session
      ?<Card style={{textAlign:"center",padding:40}}>
        <div style={{fontSize:40,marginBottom:12}}>🏛️</div>
        <div style={{color:C.white,fontFamily:F.d,fontSize:18,marginBottom:8}}>{s.noSessions}</div>
        <Btn label={s.newSession} onClick={newSession} variant="primary"/>
      </Card>
      :<>
        {/* Session date */}
        <Card style={{display:"flex",alignItems:"center",gap:16,padding:"12px 20px"}}>
          <div style={{color:C.amber,fontFamily:F.b,fontSize:11,fontWeight:700,letterSpacing:1,textTransform:"uppercase"}}>{s.sessionTitle} #{session.num}</div>
          <input type="date" value={session.date||""} onChange={e=>sd({date:e.target.value})}
            style={{background:"rgba(11,21,32,0.6)",border:"1px solid rgba(221,229,245,0.12)",borderRadius:7,color:C.ice,fontFamily:F.b,fontSize:13,padding:"6px 10px",outline:"none",colorScheme:"dark"}}/>
        </Card>

        {/* ── AGREEMENTS ── */}
        <Card style={{borderLeft:`4px solid ${C.blue}`}}>
          <div style={{color:C.blue,fontFamily:F.b,fontSize:11,fontWeight:700,letterSpacing:1,textTransform:"uppercase",marginBottom:4}}>{s.agreements}</div>
          <div style={{color:C.slate,fontFamily:F.b,fontSize:11,marginBottom:12}}>{s.agreementsSub}</div>
          {(session.agreements||[]).map((item,i)=>(
            <div key={item.id} style={{background:"rgba(59,125,216,0.06)",border:"1px solid rgba(59,125,216,0.15)",borderRadius:8,padding:"10px 14px",marginBottom:8}}>
              <div style={{display:"flex",alignItems:"flex-start",gap:8,marginBottom:6}}>
                <span style={{color:C.blue,fontFamily:F.b,fontSize:11,fontWeight:700,whiteSpace:"nowrap",marginTop:1}}>🤝 {i+1}.</span>
                <div style={{color:C.white,fontFamily:F.b,fontSize:13,flex:1,lineHeight:1.4}}>{item.desc}</div>
                <button onClick={()=>delItem("agreements",item.id)} style={{background:"transparent",border:"none",color:C.slate,cursor:"pointer",fontSize:13}}>×</button>
              </div>
              <div style={{display:"flex",alignItems:"center",gap:10,flexWrap:"wrap"}}>
                {item.decider&&<span style={{color:C.slate,fontFamily:F.b,fontSize:11}}>👤 {item.decider}</span>}
                <StatusPill field="agreements" item={item}/>
              </div>
            </div>
          ))}
          <div style={{display:"flex",gap:8,marginTop:8,flexWrap:"wrap"}}>
            <Inp value={ag.desc} onChange={v=>setAg(a=>({...a,desc:v}))} placeholder={s.phAgreement} style={{flex:2,minWidth:200}}/>
            <Inp value={ag.decider} onChange={v=>setAg(a=>({...a,decider:v}))} placeholder={s.phDecider} style={{flex:1,minWidth:120}}/>
            <Btn label={s.addAgreement} small onClick={()=>{ if(!ag.desc.trim())return; addItem("agreements",{desc:ag.desc,decider:ag.decider}); setAg({desc:"",decider:""}); }}/>
          </div>
        </Card>

        {/* ── NEXT STEPS ── */}
        <Card style={{borderLeft:`4px solid ${C.amber}`}}>
          <div style={{color:C.amber,fontFamily:F.b,fontSize:11,fontWeight:700,letterSpacing:1,textTransform:"uppercase",marginBottom:4}}>{s.nextSteps}</div>
          <div style={{color:C.slate,fontFamily:F.b,fontSize:11,marginBottom:12}}>{s.nextStepsSub}</div>
          {(session.nextSteps||[]).map((item,i)=>(
            <div key={item.id} style={{background:"rgba(232,168,56,0.06)",border:`1px solid ${item.dueDate&&item.dueDate<today&&item.status!=="resolved"?"rgba(231,76,60,0.4)":"rgba(232,168,56,0.15)"}`,borderRadius:8,padding:"10px 14px",marginBottom:8}}>
              <div style={{display:"flex",alignItems:"flex-start",gap:8,marginBottom:6}}>
                <span style={{color:C.amber,fontFamily:F.b,fontSize:11,fontWeight:700,whiteSpace:"nowrap",marginTop:1}}>⚡ {i+1}.</span>
                <div style={{color:C.white,fontFamily:F.b,fontSize:13,flex:1,lineHeight:1.4}}>{item.desc}</div>
                <button onClick={()=>delItem("nextSteps",item.id)} style={{background:"transparent",border:"none",color:C.slate,cursor:"pointer",fontSize:13}}>×</button>
              </div>
              <div style={{display:"flex",alignItems:"center",gap:10,flexWrap:"wrap"}}>
                {item.owner&&<span style={{color:C.slate,fontFamily:F.b,fontSize:11}}>👤 {item.owner}</span>}
                {item.dueDate&&<span style={{color:item.dueDate<today&&item.status!=="resolved"?C.red:C.slate,fontFamily:F.b,fontSize:11,fontWeight:item.dueDate<today&&item.status!=="resolved"?700:400}}>
                  {item.dueDate<today&&item.status!=="resolved"?`⚠️ ${lang==="es"?s.overdue:"Overdue"} — `:""}{item.dueDate}
                </span>}
                <StatusPill field="nextSteps" item={item}/>
              </div>
            </div>
          ))}
          <div style={{display:"flex",gap:8,marginTop:8,flexWrap:"wrap"}}>
            <Inp value={ns.desc} onChange={v=>setNs(n=>({...n,desc:v}))} placeholder={s.phNextStep} style={{flex:2,minWidth:200}}/>
            <Inp value={ns.owner} onChange={v=>setNs(n=>({...n,owner:v}))} placeholder={s.phOwner} style={{flex:1,minWidth:100}}/>
            <input type="date" value={ns.dueDate} onChange={e=>setNs(n=>({...n,dueDate:e.target.value}))}
              style={{background:"rgba(11,21,32,0.6)",border:"1px solid rgba(221,229,245,0.12)",borderRadius:7,color:C.ice,fontFamily:F.b,fontSize:12,padding:"6px 10px",outline:"none",colorScheme:"dark",flexShrink:0}}/>
            <Btn label={s.addNextStep} small onClick={()=>{ if(!ns.desc.trim())return; addItem("nextSteps",{desc:ns.desc,owner:ns.owner,dueDate:ns.dueDate}); setNs({desc:"",owner:"",dueDate:""}); }}/>
          </div>
        </Card>

        {/* ── OPEN ITEMS ── */}
        <Card style={{borderLeft:`4px solid ${C.slate}`}}>
          <div style={{color:C.slate,fontFamily:F.b,fontSize:11,fontWeight:700,letterSpacing:1,textTransform:"uppercase",marginBottom:4}}>{s.openItems}</div>
          <div style={{color:C.slate,fontFamily:F.b,fontSize:11,marginBottom:12}}>{s.openItemsSub}</div>
          {(session.openItems||[]).map((item,i)=>{
            const created=item.createdDate||session.date||today;
            const days=Math.floor((new Date(today)-new Date(created))/(1000*60*60*24));
            return <div key={item.id} style={{background:"rgba(107,127,150,0.08)",border:"1px solid rgba(107,127,150,0.2)",borderRadius:8,padding:"10px 14px",marginBottom:8}}>
              <div style={{display:"flex",alignItems:"flex-start",gap:8,marginBottom:6}}>
                <span style={{color:C.slate,fontFamily:F.b,fontSize:11,fontWeight:700,whiteSpace:"nowrap",marginTop:1}}>📋 {i+1}.</span>
                <div style={{color:C.white,fontFamily:F.b,fontSize:13,flex:1,lineHeight:1.4}}>{item.desc}</div>
                <button onClick={()=>delItem("openItems",item.id)} style={{background:"transparent",border:"none",color:C.slate,cursor:"pointer",fontSize:13}}>×</button>
              </div>
              <div style={{display:"flex",alignItems:"center",gap:10,flexWrap:"wrap"}}>
                {item.source&&<span style={{color:C.slate,fontFamily:F.b,fontSize:11}}>📅 {item.source}</span>}
                <span style={{color:days>30?C.red:days>14?C.amber:C.slate,fontFamily:F.b,fontSize:11,fontWeight:days>14?700:400}}>{days} {s.daysOpen}</span>
                <StatusPill field="openItems" item={item}/>
              </div>
            </div>;
          })}
          <div style={{display:"flex",gap:8,marginTop:8,flexWrap:"wrap"}}>
            <Inp value={oi.desc} onChange={v=>setOi(o=>({...o,desc:v}))} placeholder={s.phOpenItem} style={{flex:2,minWidth:200}}/>
            <Inp value={oi.source} onChange={v=>setOi(o=>({...o,source:v}))} placeholder={s.phSource} style={{flex:1,minWidth:100}}/>
            <Btn label={s.addOpenItem} small onClick={()=>{ if(!oi.desc.trim())return; addItem("openItems",{desc:oi.desc,source:oi.source,createdDate:today}); setOi({desc:"",source:""}); }}/>
          </div>
        </Card>

        {/* ── RISK REGISTER ── */}
        <Card style={{borderLeft:`4px solid ${C.red}`}}>
          <div style={{color:C.red,fontFamily:F.b,fontSize:11,fontWeight:700,letterSpacing:1,textTransform:"uppercase",marginBottom:4}}>{s.risks}</div>
          <div style={{color:C.slate,fontFamily:F.b,fontSize:11,marginBottom:12}}>{s.risksSub}</div>
          {(session.risks||[]).map((item,i)=>{
            const prob=RISK_LEVELS[item.prob]||RISK_LEVELS.medium;
            const imp=RISK_LEVELS[item.impact]||RISK_LEVELS.medium;
            return <div key={item.id} style={{background:"rgba(231,76,60,0.05)",border:`1px solid rgba(231,76,60,0.15)`,borderRadius:8,padding:"10px 14px",marginBottom:8}}>
              <div style={{display:"flex",alignItems:"flex-start",gap:8,marginBottom:8}}>
                <span style={{color:C.red,fontFamily:F.b,fontSize:11,fontWeight:700,whiteSpace:"nowrap",marginTop:1}}>⚠️ {i+1}.</span>
                <div style={{flex:1}}>
                  <div style={{color:C.white,fontFamily:F.b,fontSize:13,lineHeight:1.4,marginBottom:4}}>{item.desc}</div>
                  {item.mitigation&&<div style={{color:C.slate,fontFamily:F.b,fontSize:12,fontStyle:"italic"}}>🛡️ {item.mitigation}</div>}
                </div>
                <button onClick={()=>delItem("risks",item.id)} style={{background:"transparent",border:"none",color:C.slate,cursor:"pointer",fontSize:13}}>×</button>
              </div>
              <div style={{display:"flex",alignItems:"center",gap:8,flexWrap:"wrap"}}>
                <span style={{background:prob.color+"22",color:prob.color,border:`1px solid ${prob.color}44`,borderRadius:4,padding:"2px 8px",fontFamily:F.b,fontSize:10,fontWeight:700}}>
                  {s.prob}: {lang==="es"?prob.es:prob.en}
                </span>
                <span style={{background:imp.color+"22",color:imp.color,border:`1px solid ${imp.color}44`,borderRadius:4,padding:"2px 8px",fontFamily:F.b,fontSize:10,fontWeight:700}}>
                  {s.impact}: {lang==="es"?imp.es:imp.en}
                </span>
                {item.owner&&<span style={{color:C.slate,fontFamily:F.b,fontSize:11}}>👤 {item.owner}</span>}
                <StatusPill field="risks" item={item}/>
              </div>
            </div>;
          })}
          <div style={{display:"flex",flexDirection:"column",gap:8,marginTop:8}}>
            <Inp value={rk.desc} onChange={v=>setRk(r=>({...r,desc:v}))} placeholder={s.phRisk}/>
            <Inp value={rk.mitigation} onChange={v=>setRk(r=>({...r,mitigation:v}))} placeholder={s.phMitigation}/>
            <div style={{display:"flex",gap:8,flexWrap:"wrap"}}>
              <select value={rk.prob} onChange={e=>setRk(r=>({...r,prob:e.target.value}))}
                style={{background:"rgba(11,21,32,0.6)",border:"1px solid rgba(221,229,245,0.12)",borderRadius:7,color:C.ice,fontFamily:F.b,fontSize:12,padding:"7px 10px",outline:"none",flex:1}}>
                {Object.entries(RISK_LEVELS).map(([k,v])=><option key={k} value={k}>{s.prob}: {lang==="es"?v.es:v.en}</option>)}
              </select>
              <select value={rk.impact} onChange={e=>setRk(r=>({...r,impact:e.target.value}))}
                style={{background:"rgba(11,21,32,0.6)",border:"1px solid rgba(221,229,245,0.12)",borderRadius:7,color:C.ice,fontFamily:F.b,fontSize:12,padding:"7px 10px",outline:"none",flex:1}}>
                {Object.entries(RISK_LEVELS).map(([k,v])=><option key={k} value={k}>{s.impact}: {lang==="es"?v.es:v.en}</option>)}
              </select>
              <Inp value={rk.owner} onChange={v=>setRk(r=>({...r,owner:v}))} placeholder={s.riskOwner} style={{flex:1,minWidth:100}}/>
              <Btn label={s.addRisk} small onClick={()=>{ if(!rk.desc.trim())return; addItem("risks",{desc:rk.desc,mitigation:rk.mitigation,prob:rk.prob,impact:rk.impact,owner:rk.owner}); setRk({desc:"",mitigation:"",prob:"medium",impact:"medium",owner:""}); }}/>
            </div>
          </div>
        </Card>

        {/* ── AI SESSION SUMMARY ── */}
        <Card style={{borderTop:`3px solid ${C.amber}`}}>
          <div style={{display:"flex",justifyContent:"space-between",alignItems:"center",marginBottom:14}}>
            <div style={{color:C.white,fontFamily:F.d,fontSize:16}}>{s.summaryTitle}</div>
            <Btn label={genLoading?s.generating:s.aiSummary} icon="🤖" onClick={generateSummary} loading={genLoading} variant="amber"/>
          </div>
          {genLoading&&<div style={{color:C.slate,fontFamily:F.b,textAlign:"center",padding:20}}>{s.generating}</div>}
          {aiSummary&&<div style={{color:C.ice,fontFamily:F.b,fontSize:14,lineHeight:1.8,whiteSpace:"pre-wrap"}}>{aiSummary}</div>}
          {!aiSummary&&!genLoading&&<div style={{color:C.slate,fontFamily:F.b,fontSize:13,textAlign:"center",padding:16}}>
            {lang==="es"?"Genera un resumen ejecutivo de esta sesión con IA":"Generate an AI executive summary of this session"}
          </div>}
        </Card>
      </>
    }
  </div>;
}

// ── TRUE NORTH WIZARD ─────────────────────────────────────────────────────────
const WZ_STEPS=[
  {key:"purpose", labelEs:"Propósito",    labelEn:"Purpose"},
  {key:"vision",  labelEs:"Visión",       labelEn:"Vision"},
  {key:"swot",    labelEs:"SWOT",         labelEn:"SWOT"},
  {key:"values",  labelEs:"Valores",      labelEn:"Values"},
  {key:"bto",     labelEs:"BTO",          labelEn:"BTO"},
  {key:"inits",   labelEs:"Iniciativas",  labelEn:"Initiatives"},
];

function TrueNorthWizard({lang, onComplete}){
  const isEs=lang==="es";
  const[cur,setCur]=useState(0);
  const[wz,setWz]=useState({
    purpose:"", vision:"",
    swot:{s:"",w:"",o:"",t:""},
    values:["","","","","",""],
    bto:"", bto_horizon:"3", bto_metric:"",
    years:[{obj:"",metric:"",target:""},{obj:"",metric:"",target:""},{obj:"",metric:"",target:""}],
    inits:[[{s:"",m:"",a:"",r:"",t:""}],[{s:"",m:"",a:"",r:"",t:""}],[{s:"",m:"",a:"",r:"",t:""}]],
  });

  // collect current step fields before navigation
  function collect(){
    const k=WZ_STEPS[cur].key;
    const g=id=>{const el=document.getElementById("wz_"+id);return el?el.value:"";};
    if(k==="purpose") return setWz(w=>({...w,purpose:g("purpose")}));
    if(k==="vision")  return setWz(w=>({...w,vision:g("vision")}));
    if(k==="swot")    return setWz(w=>({...w,swot:{s:g("sw_s"),w:g("sw_w"),o:g("sw_o"),t:g("sw_t")}}));
    if(k==="values")  return setWz(w=>({...w,values:[0,1,2,3,4,5].map(i=>g("val"+i))}));
    if(k==="bto"){
      const yrs=[0,1,2].map(i=>({obj:g("yobj"+i),metric:g("ymet"+i),target:g("ytar"+i)}));
      return setWz(w=>({...w,bto:g("bto"),bto_horizon:g("bto_h")||"3",bto_metric:g("bto_m"),years:yrs}));
    }
    if(k==="inits"){
      const newInits=[0,1,2].map(yi=>{
        const blocks=document.querySelectorAll(".wz_iblock_"+yi);
        return Array.from(blocks).map(b=>({
          s:b.querySelector(".wz_fs")?.value||"",
          m:b.querySelector(".wz_fm")?.value||"",
          a:b.querySelector(".wz_fa")?.value||"",
          r:b.querySelector(".wz_fr")?.value||"",
          t:b.querySelector(".wz_ft")?.value||"",
        }));
      });
      return setWz(w=>({...w,inits:newInits}));
    }
  }

  function go(dir){
    collect();
    if(dir===1&&cur===WZ_STEPS.length-1){
      // map wizard data → app data and complete
      collect();
      setTimeout(()=>{
        const snap={...wz};
        // rebuild from DOM one last time
        const g=id=>{const el=document.getElementById("wz_"+id);return el?el.value:snap[id]||"";};
        onComplete({
          company: "",
          vision:  snap.vision,
          mission: snap.purpose,
          industry:"",
          context: [snap.swot.s&&`Fortalezas: ${snap.swot.s}`,snap.swot.w&&`Debilidades: ${snap.swot.w}`,snap.swot.o&&`Oportunidades: ${snap.swot.o}`,snap.swot.t&&`Amenazas: ${snap.swot.t}`].filter(Boolean).join("\n"),
          trueNorth:{
            purpose:snap.purpose,
            vision: snap.vision,
            swot:   snap.swot,
            values: snap.values.filter(v=>v.trim()),
            bto:    snap.bto,
            bto_horizon: snap.bto_horizon,
            bto_metric:  snap.bto_metric,
            years:  snap.years,
            inits:  snap.inits,
          },
          tree:[], catchball:{}, kanban:{}, feedback:{}, sessions:[],
        });
      },50);
      return;
    }
    setCur(c=>Math.max(0,Math.min(WZ_STEPS.length-1,c+dir)));
  }

  // ── Styles (scoped inside wizard) ──
  const inp={background:"rgba(11,21,32,0.6)",border:"1px solid rgba(221,229,245,0.15)",borderRadius:8,color:C.ice,fontFamily:F.b,fontSize:13,padding:"8px 12px",outline:"none",width:"100%",boxSizing:"border-box"};
  const ta={...inp,resize:"vertical"};
  const lbl={color:C.amber,fontFamily:F.b,fontSize:10,fontWeight:700,letterSpacing:1,textTransform:"uppercase",marginBottom:6,display:"block"};
  const smTag={color:C.amber,fontFamily:F.b,fontSize:9,fontWeight:700,letterSpacing:.8,textTransform:"uppercase",marginBottom:4};
  const yColors=[C.blue,C.amber,C.green];
  const yLabels=isEs?["Año 1","Año 2","Año 3"]:["Year 1","Year 2","Year 3"];
  const swotColors={s:C.green,w:C.red,o:C.blue,t:"#D4537E"};
  const swotLabels=isEs?{s:"Fortalezas",w:"Debilidades",o:"Oportunidades",t:"Amenazas"}:{s:"Strengths",w:"Weaknesses",o:"Opportunities",t:"Threats"};

  const[,rerender]=useState(0);
  function addInit(yi){collect();setWz(w=>{const ni=[...w.inits];ni[yi]=[...ni[yi],{s:"",m:"",a:"",r:"",t:""}];return {...w,inits:ni};});}
  function delInit(yi,idx){collect();setWz(w=>{const ni=[...w.inits];ni[yi]=ni[yi].filter((_,i)=>i!==idx);return {...w,inits:ni};});}

  const k=WZ_STEPS[cur].key;
  const stepLabel=isEs?WZ_STEPS[cur].labelEs:WZ_STEPS[cur].labelEn;

  return <div style={{minHeight:"100vh",background:C.navy,backgroundImage:`radial-gradient(ellipse at 30% 20%,rgba(59,125,216,0.12) 0%,transparent 55%),radial-gradient(ellipse at 75% 80%,rgba(232,168,56,0.08) 0%,transparent 50%)`,display:"flex",flexDirection:"column"}}>
    {/* Header */}
    <div style={{background:"rgba(11,21,32,0.92)",backdropFilter:"blur(20px)",borderBottom:"1px solid rgba(221,229,245,0.07)",padding:"0 28px"}}>
      <div style={{maxWidth:720,margin:"0 auto",display:"flex",alignItems:"center",justifyContent:"space-between",height:60}}>
        <div style={{display:"flex",alignItems:"center",gap:12}}>
          <div style={{width:32,height:32,borderRadius:8,background:`linear-gradient(135deg,${C.blue},${C.amber})`,display:"flex",alignItems:"center",justifyContent:"center",fontSize:16}}>🧭</div>
          <div>
            <div style={{fontFamily:F.d,fontSize:16,color:C.white,letterSpacing:.5}}>HoshinOS</div>
            <div style={{fontFamily:F.b,fontSize:10,color:C.slate,letterSpacing:1,textTransform:"uppercase"}}>True North Wizard</div>
          </div>
        </div>
        <LangToggle lang={lang} setLang={()=>{}}/>
      </div>
    </div>

    {/* Step bar */}
    <div style={{maxWidth:720,margin:"0 auto",width:"100%",padding:"24px 28px 0"}}>
      <div style={{display:"flex",alignItems:"flex-start",gap:0,marginBottom:28}}>
        {WZ_STEPS.map((s,i)=>{
          const done=i<cur; const active=i===cur;
          const lbl2=isEs?s.labelEs:s.labelEn;
          return <React.Fragment key={s.key}>
            <div style={{display:"flex",flexDirection:"column",alignItems:"center",gap:4,minWidth:56,cursor:i<=cur?"pointer":"default"}} onClick={()=>{if(i<=cur){collect();setCur(i);}}}>
              <div style={{width:28,height:28,borderRadius:"50%",border:`1.5px solid ${done?C.blue:active?C.amber:"rgba(221,229,245,0.2)"}`,background:done?C.blue:active?C.amber:"transparent",color:done||active?C.navy:C.slate,fontSize:10,fontWeight:700,display:"flex",alignItems:"center",justifyContent:"center",transition:"all .2s"}}>
                {done?"✓":i+1}
              </div>
              <div style={{fontFamily:F.b,fontSize:9,color:active?C.amber:done?C.ice:C.slate,textAlign:"center",maxWidth:52,lineHeight:1.3}}>{lbl2}</div>
            </div>
            {i<WZ_STEPS.length-1&&<div style={{height:1.5,flex:1,background:done?C.blue:"rgba(221,229,245,0.1)",marginTop:13,minWidth:8}}/>}
          </React.Fragment>;
        })}
      </div>

      {/* Card */}
      <div style={{background:"rgba(24,40,64,0.75)",border:"1px solid rgba(221,229,245,0.1)",borderRadius:14,backdropFilter:"blur(12px)",boxShadow:"0 8px 32px rgba(0,0,0,0.3)",padding:"24px 28px"}}>

        {/* Step badge */}
        <div style={{display:"inline-flex",alignItems:"center",gap:6,background:"rgba(232,168,56,0.12)",border:"1px solid rgba(232,168,56,0.25)",borderRadius:20,padding:"3px 12px",marginBottom:14}}>
          <span style={{fontFamily:F.b,fontSize:10,fontWeight:700,color:C.amber,letterSpacing:.8,textTransform:"uppercase"}}>{isEs?"Paso":"Step"} {cur+1} · {stepLabel}</span>
        </div>

        {/* ── STEP: PURPOSE ── */}
        {k==="purpose"&&<>
          <div style={{fontFamily:F.d,fontSize:22,color:C.white,marginBottom:6}}>{isEs?"¿Para qué existe tu organización?":"Why does your organization exist?"}</div>
          <div style={{fontFamily:F.b,fontSize:13,color:C.slate,marginBottom:18,lineHeight:1.6}}>{isEs?"Más allá de generar dinero — el impacto que justifica la existencia de tu empresa en el mundo.":"Beyond making money — the impact that justifies your company's existence."}</div>
          <div style={{marginBottom:4}}><span style={lbl}>{isEs?"Misión / Propósito":"Mission / Purpose"}</span></div>
          <textarea id="wz_purpose" defaultValue={wz.purpose} rows={4} placeholder={isEs?"Ej: Ayudamos a fundadores de LATAM a convertir ideas en negocios que escalan con claridad estratégica.":"e.g. We help LATAM founders turn ideas into scalable businesses through strategic clarity."} style={ta}/>
        </>}

        {/* ── STEP: VISION ── */}
        {k==="vision"&&<>
          <div style={{display:"inline-flex",alignItems:"center",gap:6,background:"rgba(46,204,113,0.1)",border:"1px solid rgba(46,204,113,0.2)",borderRadius:20,padding:"3px 12px",marginBottom:14}}>
            <span style={{fontFamily:F.b,fontSize:10,fontWeight:700,color:C.green,letterSpacing:.8,textTransform:"uppercase"}}>Future State</span>
          </div>
          <div style={{fontFamily:F.d,fontSize:22,color:C.white,marginBottom:6}}>{isEs?"¿A dónde quieres llegar en 3–5 años?":"Where do you want to be in 3–5 years?"}</div>
          <div style={{fontFamily:F.b,fontSize:13,color:C.slate,marginBottom:18,lineHeight:1.6}}>{isEs?"Define tu future state — descríbelo como si ya lo hubieras logrado.":"Define your future state — describe it as if you've already achieved it."}</div>
          <div style={{marginBottom:4}}><span style={lbl}>{isEs?"Visión a 3–5 años":"3–5 Year Vision"}</span></div>
          <textarea id="wz_vision" defaultValue={wz.vision} rows={4} placeholder={isEs?"Ej: Para 2028 somos la plataforma de ejecución estratégica preferida por 500 startups en LATAM.":"e.g. By 2028 we are the preferred strategy execution platform for 500 startups in LATAM."} style={ta}/>
        </>}

        {/* ── STEP: SWOT ── */}
        {k==="swot"&&<>
          <div style={{display:"inline-flex",alignItems:"center",gap:6,background:"rgba(232,168,56,0.1)",border:"1px solid rgba(232,168,56,0.2)",borderRadius:20,padding:"3px 12px",marginBottom:14}}>
            <span style={{fontFamily:F.b,fontSize:10,fontWeight:700,color:C.amber,letterSpacing:.8,textTransform:"uppercase"}}>Current State</span>
          </div>
          <div style={{fontFamily:F.d,fontSize:22,color:C.white,marginBottom:6}}>{isEs?"¿Dónde estás hoy?":"Where are you today?"}</div>
          <div style={{fontFamily:F.b,fontSize:13,color:C.slate,marginBottom:18,lineHeight:1.6}}>{isEs?"La brecha entre tu current state y tu future state es lo que tu estrategia tiene que cerrar.":"The gap between your current and future state is what your strategy must close."}</div>
          <div style={{display:"grid",gridTemplateColumns:"1fr 1fr",gap:10}}>
            {["s","w","o","t"].map(q=><div key={q} style={{borderLeft:`3px solid ${swotColors[q]}`,borderRadius:8,border:`1px solid rgba(221,229,245,0.08)`,borderLeftWidth:3,borderLeftColor:swotColors[q],padding:"10px 12px"}}>
              <span style={{...lbl,color:swotColors[q]}}>{swotLabels[q]}</span>
              <textarea id={"wz_sw_"+q} defaultValue={wz.swot[q]} rows={3} placeholder={isEs?q==="s"?"¿En qué son mejores que nadie?":q==="w"?"¿Qué los frena internamente?":q==="o"?"¿Qué tendencias pueden aprovechar?":"¿Qué fuerzas externas los complican?":q==="s"?"What are you best at?":q==="w"?"What holds you back?":q==="o"?"What trends can you leverage?":"What external forces threaten you?"} style={{...ta,fontSize:12}}/>
            </div>)}
          </div>
        </>}

        {/* ── STEP: VALUES ── */}
        {k==="values"&&<>
          <div style={{fontFamily:F.d,fontSize:22,color:C.white,marginBottom:6}}>{isEs?"¿Qué principios guían cada decisión?":"What principles guide every decision?"}</div>
          <div style={{fontFamily:F.b,fontSize:13,color:C.slate,marginBottom:18,lineHeight:1.6}}>{isEs?"Entre 3 y 6 valores fundamentales. Específicos — no clichés corporativos.":"Between 3 and 6 core values. Specific — not corporate clichés."}</div>
          <div style={{display:"grid",gridTemplateColumns:"1fr 1fr",gap:8}}>
            {[0,1,2,3,4,5].map(i=><div key={i} style={{display:"flex",gap:8,alignItems:"center"}}>
              <span style={{color:C.slate,fontFamily:F.b,fontSize:11,minWidth:16,textAlign:"right"}}>{i+1}</span>
              <input id={"wz_val"+i} type="text" defaultValue={wz.values[i]||""} placeholder={isEs?`Valor ${i+1}`:`Value ${i+1}`} style={inp}/>
            </div>)}
          </div>
        </>}

        {/* ── STEP: BTO ── */}
        {k==="bto"&&<>
          <div style={{display:"inline-flex",alignItems:"center",gap:6,background:"rgba(59,125,216,0.1)",border:"1px solid rgba(59,125,216,0.2)",borderRadius:20,padding:"3px 12px",marginBottom:14}}>
            <span style={{fontFamily:F.b,fontSize:10,fontWeight:700,color:C.blue,letterSpacing:.8,textTransform:"uppercase"}}>{isEs?"Estrategia — cierra la brecha":"Strategy — closes the gap"}</span>
          </div>
          <div style={{fontFamily:F.d,fontSize:22,color:C.white,marginBottom:6}}>{isEs?"Breakthrough Objective + Desglose anual":"Breakthrough Objective + Annual Breakdown"}</div>
          <div style={{fontFamily:F.b,fontSize:13,color:C.slate,marginBottom:18,lineHeight:1.6}}>{isEs?"Define el BTO y desglósalo en un objetivo por año. Los 3 años en secuencia deben sumar al BTO.":"Define the BTO and break it into one objective per year. The 3 years in sequence must add up to the BTO."}</div>
          {/* BTO block */}
          <div style={{background:"rgba(11,21,32,0.7)",border:`1px solid ${C.blue}33`,borderRadius:10,padding:"14px 16px",marginBottom:12}}>
            <span style={{...lbl,color:C.blue}}>{isEs?"Breakthrough Objective":"Breakthrough Objective"}</span>
            <textarea id="wz_bto" defaultValue={wz.bto} rows={2} placeholder={isEs?"Ej: Triplicar ARR de $500K a $1.5M en 3 años.":"e.g. Triple ARR from $500K to $1.5M in 3 years."} style={{...ta,marginBottom:8}}/>
            <div style={{display:"grid",gridTemplateColumns:"130px 1fr",gap:8}}>
              <div>
                <span style={lbl}>{isEs?"Horizonte":"Horizon"}</span>
                <select id="wz_bto_h" defaultValue={wz.bto_horizon} style={{...inp,cursor:"pointer"}}>
                  <option value="1">{isEs?"1 año":"1 year"}</option>
                  <option value="3">{isEs?"3 años":"3 years"}</option>
                  <option value="5">{isEs?"5 años":"5 years"}</option>
                </select>
              </div>
              <div>
                <span style={lbl}>{isEs?"Métrica principal":"Main metric"}</span>
                <input id="wz_bto_m" type="text" defaultValue={wz.bto_metric} placeholder={isEs?"Ej: ARR, NPS, usuarios activos":"e.g. ARR, NPS, active users"} style={inp}/>
              </div>
            </div>
          </div>
          {/* Year blocks */}
          {[0,1,2].map(i=><React.Fragment key={i}>
            <div style={{borderLeft:`3px solid ${yColors[i]}`,borderRadius:8,border:"1px solid rgba(221,229,245,0.08)",borderLeftWidth:3,borderLeftColor:yColors[i],padding:"10px 12px",marginBottom:6}}>
              <span style={{...lbl,color:yColors[i]}}>{yLabels[i]}</span>
              <textarea id={"wz_yobj"+i} defaultValue={wz.years[i].obj} rows={2} placeholder={isEs?"¿Qué lograrás este año para avanzar al BTO?":"What will you achieve this year toward the BTO?"} style={{...ta,marginBottom:6}}/>
              <div style={{display:"grid",gridTemplateColumns:"1fr 1fr",gap:8}}>
                <input id={"wz_ymet"+i} type="text" defaultValue={wz.years[i].metric} placeholder={isEs?"Métrica":"Metric"} style={inp}/>
                <input id={"wz_ytar"+i} type="text" defaultValue={wz.years[i].target} placeholder={isEs?"Meta (ej: $800K)":"Target (e.g. $800K)"} style={inp}/>
              </div>
            </div>
            {i<2&&<div style={{textAlign:"center",color:C.slate,fontSize:14,margin:"2px 0"}}>↓</div>}
          </React.Fragment>)}
        </>}

        {/* ── STEP: INITIATIVES ── */}
        {k==="inits"&&<>
          <div style={{fontFamily:F.d,fontSize:22,color:C.white,marginBottom:6}}>{isEs?"Iniciativas SMART por año":"SMART Initiatives per year"}</div>
          <div style={{fontFamily:F.b,fontSize:13,color:C.slate,marginBottom:18,lineHeight:1.6}}>{isEs?"Proyectos de 4–6 meses que ejecutan cada objetivo anual. Deben ser SMART.":"4–6 month projects that deliver each annual objective. Must be SMART."}</div>
          {[0,1,2].map(yi=><div key={yi} style={{marginBottom:16}}>
            <div style={{display:"flex",alignItems:"center",gap:8,marginBottom:8}}>
              <span style={{background:`${yColors[yi]}22`,color:yColors[yi],border:`1px solid ${yColors[yi]}44`,borderRadius:20,padding:"2px 10px",fontFamily:F.b,fontSize:10,fontWeight:700}}>{yLabels[yi]}</span>
              {wz.years[yi].obj&&<span style={{fontFamily:F.b,fontSize:11,color:C.slate,fontStyle:"italic",overflow:"hidden",whiteSpace:"nowrap",textOverflow:"ellipsis",maxWidth:260}}>{wz.years[yi].obj}</span>}
            </div>
            {wz.inits[yi].map((init,idx)=><div key={idx} className={"wz_iblock_"+yi} style={{background:"rgba(11,21,32,0.5)",border:"1px solid rgba(221,229,245,0.08)",borderRadius:10,padding:"12px 14px",marginBottom:8}}>
              <div style={{display:"flex",justifyContent:"space-between",alignItems:"center",marginBottom:10}}>
                <span style={{fontFamily:F.b,fontSize:11,fontWeight:700,color:C.ice}}>{isEs?"Iniciativa":"Initiative"} {idx+1}</span>
                {idx>0&&<button onClick={()=>delInit(yi,idx)} style={{background:"transparent",border:`1px solid ${C.red}44`,color:C.red,borderRadius:6,padding:"2px 8px",cursor:"pointer",fontSize:11,fontFamily:F.b}}>×</button>}
              </div>
              <div style={{display:"grid",gridTemplateColumns:"1fr 1fr",gap:8}}>
                <div style={{gridColumn:"1/-1"}}><span style={smTag}>S — {isEs?"Específico":"Specific"}</span><textarea className="wz_fs" defaultValue={init.s} rows={2} placeholder={isEs?"¿Qué se va a lograr exactamente?":"What exactly will be achieved?"} style={{...ta,fontSize:12}}/></div>
                <div><span style={smTag}>M — {isEs?"Medible":"Measurable"}</span><input className="wz_fm" type="text" defaultValue={init.m} placeholder={isEs?"Métrica / indicador":"Metric / indicator"} style={{...inp,fontSize:12}}/></div>
                <div><span style={smTag}>A — {isEs?"Alcanzable":"Achievable"}</span><input className="wz_fa" type="text" defaultValue={init.a} placeholder={isEs?"¿Por qué es realista?":"Why is it realistic?"} style={{...inp,fontSize:12}}/></div>
                <div style={{gridColumn:"1/-1"}}><span style={smTag}>R — {isEs?"Relevante":"Relevant"}</span><input className="wz_fr" type="text" defaultValue={init.r} placeholder={isEs?"¿Cómo contribuye al objetivo anual?":"How does it contribute to the annual objective?"} style={{...inp,fontSize:12}}/></div>
                <div style={{gridColumn:"1/-1"}}><span style={smTag}>T — {isEs?"Temporal":"Time-bound"}</span><input className="wz_ft" type="text" defaultValue={init.t} placeholder={isEs?"Fecha límite (ej: Q2 2026)":"Deadline (e.g. Q2 2026)"} style={{...inp,fontSize:12}}/></div>
              </div>
            </div>)}
            <button onClick={()=>addInit(yi)} style={{width:"100%",background:"transparent",border:"1px dashed rgba(221,229,245,0.2)",borderRadius:8,color:C.slate,fontFamily:F.b,fontSize:12,padding:"8px",cursor:"pointer",display:"flex",alignItems:"center",justifyContent:"center",gap:6,marginBottom:4}}>+ {isEs?"Agregar iniciativa":"Add initiative"} — {yLabels[yi]}</button>
          </div>)}
        </>}

        {/* Nav */}
        <div style={{display:"flex",justifyContent:"space-between",alignItems:"center",marginTop:24,paddingTop:18,borderTop:"1px solid rgba(221,229,245,0.08)"}}>
          <span style={{fontFamily:F.b,fontSize:11,color:C.slate}}>{cur+1} {isEs?"de":"of"} {WZ_STEPS.length}</span>
          <div style={{display:"flex",gap:8}}>
            {cur>0&&<Btn label={isEs?"← Anterior":"← Back"} variant="ghost" onClick={()=>go(-1)}/>}
            <Btn
              label={cur===WZ_STEPS.length-1?(isEs?"Ver mi True North ↗":"See my True North ↗"):(isEs?"Siguiente →":"Next →")}
              variant={cur===WZ_STEPS.length-1?"amber":"primary"}
              onClick={()=>go(1)}
            />
          </div>
        </div>
      </div>
    </div>
  </div>;
}

// ── STARTUP MODE ──────────────────────────────────────────────────────────────
const ST_TABS=[
  {id:"setup",      icon:"⚙️",  labelEs:"Setup",          labelEn:"Setup"},
  {id:"problem",    icon:"🔍",  labelEs:"Problema",       labelEn:"Problem"},
  {id:"solution",   icon:"💡",  labelEs:"Solución",       labelEn:"Solution"},
  {id:"northstar",  icon:"⭐",  labelEs:"North Star",     labelEn:"North Star"},
  {id:"hypotheses", icon:"🧪",  labelEs:"Hipótesis",      labelEn:"Hypotheses"},
  {id:"sprints",    icon:"🏃",  labelEs:"Sprints",        labelEn:"Sprints"},
  {id:"pivotlog",   icon:"🔄",  labelEs:"Pivot Log",      labelEn:"Pivot Log"},
  {id:"graduation", icon:"🎓",  labelEs:"Graduación",     labelEn:"Graduation"},
];

const ST_INDUSTRIES_ES=["eCommerce","Servicios Financieros","Logística","Retail","Salud","Educación","SaaS / Software","Marketplace","Manufactura","Medios / Entretenimiento","Proptech","Foodtech","Legaltech","Otro"];
const ST_INDUSTRIES_EN=["eCommerce","Financial Services","Logistics","Retail","Healthcare","Education","SaaS / Software","Marketplace","Manufacturing","Media / Entertainment","Proptech","Foodtech","Legaltech","Other"];

const ST_FRAMEWORKS={
  lean:{
    labelEs:"Lean Startup", labelEn:"Lean Startup",
    descEs:"Construir → Medir → Aprender",
    descEn:"Build → Measure → Learn",
    phasesEs:["Ideación","Construcción","Medición","Aprendizaje","Pivote / Escala"],
    phasesEn:["Ideation","Build","Measure","Learn","Pivot / Scale"],
  },
  design:{
    labelEs:"Design Sprint", labelEn:"Design Sprint",
    descEs:"Entender → Idear → Decidir → Prototipar → Testear",
    descEn:"Understand → Ideate → Decide → Prototype → Test",
    phasesEs:["Entender","Idear","Decidir","Prototipar","Testear"],
    phasesEn:["Understand","Ideate","Decide","Prototype","Test"],
  },
  custdev:{
    labelEs:"Customer Development", labelEn:"Customer Development",
    descEs:"Discovery → Validation → Creation → Building",
    descEn:"Discovery → Validation → Creation → Building",
    phasesEs:["Customer Discovery","Customer Validation","Customer Creation","Company Building"],
    phasesEn:["Customer Discovery","Customer Validation","Customer Creation","Company Building"],
  },
  shapeup:{
    labelEs:"Shape Up", labelEn:"Shape Up",
    descEs:"Appetite → Pitch → Bet → Build",
    descEn:"Appetite → Pitch → Bet → Build",
    phasesEs:["Appetite","Pitch","Bet","Build","Cool-down"],
    phasesEn:["Appetite","Pitch","Bet","Build","Cool-down"],
  },
  jtbd:{
    labelEs:"Jobs to Be Done", labelEn:"Jobs to Be Done",
    descEs:"Descubrir Jobs → Priorizar → Diseñar → Validar",
    descEn:"Discover Jobs → Prioritize → Design → Validate",
    phasesEs:["Descubrir Jobs","Priorizar","Diseñar Solución","Validar","Escalar"],
    phasesEn:["Discover Jobs","Prioritize","Design Solution","Validate","Scale"],
  },
  custom:{
    labelEs:"Personalizado", labelEn:"Custom",
    descEs:"Define tu propio ciclo de trabajo",
    descEn:"Define your own working cycle",
    phasesEs:[], phasesEn:[],
  },
};

const ST_ESTIMATION=[
  {id:"tshirt", labelEs:"T-shirt (XS/S/M/L/XL)", labelEn:"T-shirt (XS/S/M/L/XL)"},
  {id:"points", labelEs:"Story Points (1/2/3/5/8)", labelEn:"Story Points (1/2/3/5/8)"},
];

function StartupMode({lang, onExit}){
  const isEs=lang==="es";
  const[tab,setTab]=useState("setup");
  const[saved,setSaved]=useState(false);
  const[customPhases,setCustomPhases]=useState([""]);
  const[st,setSt]=useState({
    name:"", industry:"", framework:"lean", currentPhase:"",
    estimation:"tshirt",
  });
  const[problem,setProblem]=useState({
    segment:"", problem:"", alternatives:"", whyInsufficient:"", status:"hypothesis",
  });
  const[solution,setSolution]=useState({
    description:"", artifactType:"", link:"", validationMethod:"", result:"", status:"hypothesis",
  });
  const[probSaved,setProbSaved]=useState(false);
  const[solSaved,setSolSaved]=useState(false);
  const[sharedHyps,setSharedHyps]=useState([]);
  const[sharedSprints,setSharedSprints]=useState([]);
  const[sharedPivots,setSharedPivots]=useState([]);

  const fw=ST_FRAMEWORKS[st.framework];
  const phases=st.framework==="custom"
    ? customPhases.filter(p=>p.trim())
    : (isEs?fw.phasesEs:fw.phasesEn);

  function getUnlockedST(){
    const hasSetup=!!(st.name.trim()&&st.industry&&st.framework&&st.currentPhase);
    return {
      setup:true, problem:hasSetup, solution:hasSetup,
      northstar:hasSetup, hypotheses:hasSetup,
      sprints:hasSetup, pivotlog:hasSetup, graduation:hasSetup,
    };
  }
  const unlocked=getUnlockedST();

  function saveSetup(){
    if(!st.name.trim()||!st.industry||!st.currentPhase) return;
    setSaved(true);
    setTimeout(()=>setSaved(false),2000);
    setTab("problem");
  }

  const inp={background:"rgba(11,21,32,0.6)",border:"1px solid rgba(221,229,245,0.15)",borderRadius:8,color:C.ice,fontFamily:F.b,fontSize:13,padding:"9px 12px",outline:"none",width:"100%",boxSizing:"border-box"};
  const sel={...inp,cursor:"pointer"};
  const lbl={color:C.amber,fontFamily:F.b,fontSize:10,fontWeight:700,letterSpacing:1,textTransform:"uppercase",marginBottom:6,display:"block"};
  const card={background:"rgba(11,21,32,0.5)",border:"1px solid rgba(221,229,245,0.08)",borderRadius:12,padding:"20px 22px",marginBottom:14};


  // ── Problem Frame Tab ──
  function ProblemFrameTab(){
    const statusOpts=isEs
      ?[{v:"hypothesis",l:"Hipótesis"},{v:"validating",l:"En validación"},{v:"validated",l:"Validado"}]
      :[{v:"hypothesis",l:"Hypothesis"},{v:"validating",l:"Validating"},{v:"validated",l:"Validated"}];
    const statusColor={hypothesis:C.slate,validating:C.amber,validated:C.green};
    const canSave=problem.segment.trim()&&problem.problem.trim();
    function save(){
      if(!canSave)return;
      setProbSaved(true);
      setTimeout(()=>setProbSaved(false),2000);
    }
    return <div>
      <div style={{display:"flex",alignItems:"flex-start",justifyContent:"space-between",marginBottom:4}}>
        <div>
          <div style={{fontFamily:F.d,fontSize:22,color:C.white,marginBottom:4}}>{isEs?"Problem Frame":"Problem Frame"}</div>
          <div style={{fontFamily:F.b,fontSize:13,color:C.slate,marginBottom:24,lineHeight:1.6}}>{isEs?"Documenta y valida el problema que tu startup resuelve.":"Document and validate the problem your startup solves."}</div>
        </div>
        <span style={{background:`${statusColor[problem.status]}22`,color:statusColor[problem.status],border:`1px solid ${statusColor[problem.status]}44`,borderRadius:20,padding:"4px 12px",fontFamily:F.b,fontSize:11,fontWeight:700,whiteSpace:"nowrap",marginLeft:12,marginTop:4}}>
          {statusOpts.find(o=>o.v===problem.status)?.l}
        </span>
      </div>

      <div style={card}>
        <span style={lbl}>{isEs?"Segmento objetivo":"Target segment"} *</span>
        <input style={inp} value={problem.segment}
          onChange={e=>setProblem(p=>({...p,segment:e.target.value}))}
          placeholder={isEs?"¿Quién tiene este problema? ej. CFOs de PYMEs en México":"Who has this problem? e.g. CFOs of SMBs in Mexico"}/>
      </div>

      <div style={card}>
        <span style={lbl}>{isEs?"Problema específico":"Specific problem"} *</span>
        <textarea style={{...inp,resize:"vertical",minHeight:90}} value={problem.problem}
          onChange={e=>setProblem(p=>({...p,problem:e.target.value}))}
          placeholder={isEs?"¿Cuál es exactamente el problema? Sé concreto.":"What is the problem exactly? Be specific."}/>
      </div>

      <div style={card}>
        <span style={lbl}>{isEs?"¿Cómo lo resuelven hoy?":"How do they solve it today?"}</span>
        <textarea style={{...inp,resize:"vertical",minHeight:80}} value={problem.alternatives}
          onChange={e=>setProblem(p=>({...p,alternatives:e.target.value}))}
          placeholder={isEs?"Alternativas o soluciones actuales que usa el segmento...":"Current alternatives or workarounds the segment uses..."}/>
      </div>

      <div style={card}>
        <span style={lbl}>{isEs?"¿Por qué son insuficientes?":"Why are they insufficient?"}</span>
        <textarea style={{...inp,resize:"vertical",minHeight:80}} value={problem.whyInsufficient}
          onChange={e=>setProblem(p=>({...p,whyInsufficient:e.target.value}))}
          placeholder={isEs?"¿Qué gap dejan las soluciones actuales sin resolver?":"What gap do current solutions leave unresolved?"}/>
      </div>

      <div style={card}>
        <span style={lbl}>{isEs?"Estado de validación":"Validation status"}</span>
        <div style={{display:"flex",gap:8}}>
          {statusOpts.map(o=>{
            const sel=problem.status===o.v;
            return <button key={o.v} onClick={()=>setProblem(p=>({...p,status:o.v}))}
              style={{flex:1,padding:"9px",borderRadius:8,border:`1px solid ${sel?statusColor[o.v]:C.slate+"44"}`,background:sel?`${statusColor[o.v]}22`:"transparent",color:sel?statusColor[o.v]:C.slate,fontFamily:F.b,fontSize:12,fontWeight:sel?700:400,cursor:"pointer",transition:"all .15s"}}>
              {o.l}
            </button>;
          })}
        </div>
      </div>

      <button onClick={save} disabled={!canSave}
        style={{width:"100%",padding:"12px",borderRadius:8,border:"none",background:canSave?C.blue:"rgba(59,125,216,0.25)",color:canSave?C.white:"rgba(255,255,255,0.3)",fontFamily:F.b,fontSize:14,fontWeight:600,cursor:canSave?"pointer":"not-allowed",transition:"all .2s"}}>
        {probSaved?(isEs?"✓ Guardado":"✓ Saved"):(isEs?"Guardar Problem Frame":"Save Problem Frame")}
      </button>
    </div>;
  }

  // ── Solution Frame Tab ──
  function SolutionFrameTab(){
    const artifactOpts=isEs
      ?["Wireframe","Diagrama","Prototipo","MVP","Código","Otro"]
      :["Wireframe","Diagram","Prototype","MVP","Code","Other"];
    const methodOpts=isEs
      ?["Entrevistas","Demo","Prueba técnica","Piloto","Encuesta","Otro"]
      :["Interviews","Demo","Technical test","Pilot","Survey","Other"];
    const statusOpts=isEs
      ?[{v:"hypothesis",l:"Hipótesis"},{v:"validating",l:"En validación"},{v:"validated",l:"Validado"},{v:"discarded",l:"Descartado"}]
      :[{v:"hypothesis",l:"Hypothesis"},{v:"validating",l:"Validating"},{v:"validated",l:"Validated"},{v:"discarded",l:"Discarded"}];
    const statusColor={hypothesis:C.slate,validating:C.amber,validated:C.green,discarded:C.red};
    const canSave=solution.description.trim();
    function save(){
      if(!canSave)return;
      setSolSaved(true);
      setTimeout(()=>setSolSaved(false),2000);
    }
    function openLink(){
      if(solution.link.trim()) window.open(solution.link.trim(),"_blank");
    }
    return <div>
      <div style={{display:"flex",alignItems:"flex-start",justifyContent:"space-between",marginBottom:4}}>
        <div>
          <div style={{fontFamily:F.d,fontSize:22,color:C.white,marginBottom:4}}>{isEs?"Solution Frame":"Solution Frame"}</div>
          <div style={{fontFamily:F.b,fontSize:13,color:C.slate,marginBottom:24,lineHeight:1.6}}>{isEs?"Documenta cómo resuelves el problema y vincula tu artefacto de diseño.":"Document how you solve the problem and link your design artifact."}</div>
        </div>
        <span style={{background:`${statusColor[solution.status]}22`,color:statusColor[solution.status],border:`1px solid ${statusColor[solution.status]}44`,borderRadius:20,padding:"4px 12px",fontFamily:F.b,fontSize:11,fontWeight:700,whiteSpace:"nowrap",marginLeft:12,marginTop:4}}>
          {statusOpts.find(o=>o.v===solution.status)?.l}
        </span>
      </div>

      <div style={card}>
        <span style={lbl}>{isEs?"Descripción de la solución":"Solution description"} *</span>
        <textarea style={{...inp,resize:"vertical",minHeight:90}} value={solution.description}
          onChange={e=>setSolution(s=>({...s,description:e.target.value}))}
          placeholder={isEs?"¿Cómo resuelves exactamente el problema del segmento?":"How exactly do you solve the segment's problem?"}/>
      </div>

      <div style={card}>
        <span style={lbl}>{isEs?"Artefacto de diseño":"Design artifact"}</span>
        <div style={{display:"flex",flexWrap:"wrap",gap:8,marginBottom:14}}>
          {artifactOpts.map(a=>{
            const sel=solution.artifactType===a;
            return <button key={a} onClick={()=>setSolution(s=>({...s,artifactType:a}))}
              style={{background:sel?`${C.blue}22`:"transparent",border:`1px solid ${sel?C.blue:"rgba(221,229,245,0.15)"}`,borderRadius:20,padding:"5px 14px",fontFamily:F.b,fontSize:12,color:sel?C.blue:C.slate,cursor:"pointer",transition:"all .15s"}}>
              {a}
            </button>;
          })}
        </div>
        <span style={lbl}>{isEs?"Link al artefacto":"Artifact link"}</span>
        <div style={{display:"flex",gap:8}}>
          <input style={{...inp,flex:1}} value={solution.link}
            onChange={e=>setSolution(s=>({...s,link:e.target.value}))}
            placeholder="https://figma.com/... / github.com/... / miro.com/..."/>
          <button onClick={openLink} disabled={!solution.link.trim()}
            style={{background:solution.link.trim()?`${C.blue}22`:"transparent",border:`1px solid ${solution.link.trim()?C.blue:"rgba(221,229,245,0.1)"}`,borderRadius:8,color:solution.link.trim()?C.blue:C.slate,fontFamily:F.b,fontSize:12,padding:"0 14px",cursor:solution.link.trim()?"pointer":"not-allowed",whiteSpace:"nowrap"}}>
            {isEs?"Abrir ↗":"Open ↗"}
          </button>
        </div>
      </div>

      <div style={card}>
        <span style={lbl}>{isEs?"Método de validación":"Validation method"}</span>
        <div style={{display:"flex",flexWrap:"wrap",gap:8,marginBottom:14}}>
          {methodOpts.map(m=>{
            const sel=solution.validationMethod===m;
            return <button key={m} onClick={()=>setSolution(s=>({...s,validationMethod:m}))}
              style={{background:sel?`${C.amber}22`:"transparent",border:`1px solid ${sel?C.amber:"rgba(221,229,245,0.15)"}`,borderRadius:20,padding:"5px 14px",fontFamily:F.b,fontSize:12,color:sel?C.amber:C.slate,cursor:"pointer",transition:"all .15s"}}>
              {m}
            </button>;
          })}
        </div>
        <span style={lbl}>{isEs?"Resultado de la validación":"Validation result"}</span>
        <textarea style={{...inp,resize:"vertical",minHeight:80}} value={solution.result}
          onChange={e=>setSolution(s=>({...s,result:e.target.value}))}
          placeholder={isEs?"¿Qué aprendiste al validar tu solución?":"What did you learn when validating your solution?"}/>
      </div>

      <div style={card}>
        <span style={lbl}>{isEs?"Estado de validación":"Validation status"}</span>
        <div style={{display:"flex",gap:8}}>
          {statusOpts.map(o=>{
            const sel=solution.status===o.v;
            return <button key={o.v} onClick={()=>setSolution(s=>({...s,status:o.v}))}
              style={{flex:1,padding:"9px",borderRadius:8,border:`1px solid ${sel?statusColor[o.v]:C.slate+"44"}`,background:sel?`${statusColor[o.v]}22`:"transparent",color:sel?statusColor[o.v]:C.slate,fontFamily:F.b,fontSize:12,fontWeight:sel?700:400,cursor:"pointer",transition:"all .15s"}}>
              {o.l}
            </button>;
          })}
        </div>
      </div>

      <button onClick={save} disabled={!canSave}
        style={{width:"100%",padding:"12px",borderRadius:8,border:"none",background:canSave?C.blue:"rgba(59,125,216,0.25)",color:canSave?C.white:"rgba(255,255,255,0.3)",fontFamily:F.b,fontSize:14,fontWeight:600,cursor:canSave?"pointer":"not-allowed",transition:"all .2s"}}>
        {solSaved?(isEs?"✓ Guardado":"✓ Saved"):(isEs?"Guardar Solution Frame":"Save Solution Frame")}
      </button>
    </div>;
  }


  // ── North Star Tab ──
  function NorthStarTab(){
    const[ns,setNs]=useState({
      vision:"", metric:"", range:"", useCustom:false, customMetric:"", customRange:"",
    });
    const[loading,setLoading]=useState(false);
    const[aiDone,setAiDone]=useState(false);

    const horizonMap={
      lean:{
        es:{Ideación:"4–6 semanas",Construcción:"6–8 semanas",Medición:"4–6 semanas",Aprendizaje:"2–4 semanas","Pivote / Escala":"8–12 semanas"},
        en:{Ideation:"4–6 weeks",Build:"6–8 weeks",Measure:"4–6 weeks",Learn:"2–4 weeks","Pivot / Scale":"8–12 weeks"},
      },
      design:{
        es:{Entender:"1–2 semanas",Idear:"1–2 semanas",Decidir:"3–5 días",Prototipar:"1 semana",Testear:"1–2 semanas"},
        en:{Understand:"1–2 weeks",Ideate:"1–2 weeks",Decide:"3–5 days",Prototype:"1 week",Test:"1–2 weeks"},
      },
      custdev:{
        es:{"Customer Discovery":"6–8 semanas","Customer Validation":"8–12 semanas","Customer Creation":"3–6 meses","Company Building":"6–12 meses"},
        en:{"Customer Discovery":"6–8 weeks","Customer Validation":"8–12 weeks","Customer Creation":"3–6 months","Company Building":"6–12 months"},
      },
      shapeup:{
        es:{Appetite:"1–2 semanas",Pitch:"1 semana",Bet:"1–2 días",Build:"6 semanas","Cool-down":"2 semanas"},
        en:{Appetite:"1–2 weeks",Pitch:"1 week",Bet:"1–2 days",Build:"6 weeks","Cool-down":"2 weeks"},
      },
      jtbd:{
        es:{"Descubrir Jobs":"4–6 semanas",Priorizar:"2–3 semanas","Diseñar Solución":"4–8 semanas",Validar:"4–6 semanas",Escalar:"3–6 meses"},
        en:{"Discover Jobs":"4–6 weeks",Prioritize:"2–3 weeks","Design Solution":"4–8 weeks",Validate:"4–6 weeks",Scale:"3–6 months"},
      },
      custom:{es:{},en:{}},
    };

    const horizon=horizonMap[st.framework]?.[isEs?"es":"en"]?.[st.currentPhase]||(isEs?"3 meses":"3 months");

    async function suggestWithAI(){
      if(!ns.vision.trim())return;
      setLoading(true);
      setAiDone(false);
      try{
        const prompt=`You are a startup strategy expert. Based on the following context, suggest ONE North Star Metric and a realistic reference range for the next ${horizon}.

Startup context:
- Industry: ${st.industry}
- Framework: ${isEs?ST_FRAMEWORKS[st.framework].labelEs:ST_FRAMEWORKS[st.framework].labelEn}
- Current phase: ${st.currentPhase}
- Vision: ${ns.vision}

Respond ONLY with a JSON object, no markdown, no explanation:
{
  "metric": "metric name (e.g. MRR, DAU, GMV, NPS)",
  "metricDesc": "one sentence explaining why this metric fits",
  "range": "realistic range for this phase (e.g. $2K–$8K MRR in 8 weeks)",
  "rangeRationale": "one sentence explaining the range"
}`;
        const res=await fetch("https://api.anthropic.com/v1/messages",{
          method:"POST",
          headers:{"Content-Type":"application/json"},
          body:JSON.stringify({
            model:"claude-sonnet-4-20250514",
            max_tokens:1000,
            messages:[{role:"user",content:prompt}],
          }),
        });
        const data=await res.json();
        const text=data.content?.find(b=>b.type==="text")?.text||"{}";
        const clean=text.replace(/```json|```/g,"").trim();
        const parsed=JSON.parse(clean);
        setNs(n=>({...n,metric:parsed.metric||"",range:parsed.range||"",_metricDesc:parsed.metricDesc||"",_rangeRationale:parsed.rangeRationale||""}));
        setAiDone(true);
      }catch(e){
        console.error(e);
      }finally{
        setLoading(false);
      }
    }

    const[nsSaved,setNsSaved]=useState(false);
    function save(){
      setNsSaved(true);
      setTimeout(()=>setNsSaved(false),2000);
    }
    const finalMetric=ns.useCustom?ns.customMetric:ns.metric;
    const finalRange=ns.useCustom?ns.customRange:ns.range;
    const canSave=ns.vision.trim()&&finalMetric.trim();

    return <div>
      <div style={{fontFamily:F.d,fontSize:22,color:C.white,marginBottom:4}}>North Star</div>
      <div style={{fontFamily:F.b,fontSize:13,color:C.slate,marginBottom:24,lineHeight:1.6}}>
        {isEs?"Define hacia dónde va tu startup y la única métrica que indica que estás llegando.":"Define where your startup is headed and the one metric that shows you're getting there."}
      </div>

      {/* Horizonte */}
      <div style={{background:`${C.blue}11`,border:`1px solid ${C.blue}22`,borderRadius:10,padding:"10px 16px",marginBottom:16,display:"flex",alignItems:"center",gap:10}}>
        <span style={{fontSize:14}}>🕐</span>
        <div style={{fontFamily:F.b,fontSize:13,color:C.ice}}>
          {isEs?"Horizonte sugerido para tu fase actual":"Suggested horizon for your current phase"}
          <span style={{color:C.amber,fontWeight:700,marginLeft:6}}>{horizon}</span>
          <span style={{color:C.slate,fontSize:11,marginLeft:6}}>· {st.currentPhase} — {isEs?ST_FRAMEWORKS[st.framework].labelEs:ST_FRAMEWORKS[st.framework].labelEn}</span>
        </div>
      </div>

      {/* Visión */}
      <div style={card}>
        <span style={lbl}>{isEs?"¿Dónde quieres estar al final de este ciclo?":"Where do you want to be at the end of this cycle?"} *</span>
        <textarea style={{...inp,resize:"vertical",minHeight:90}} value={ns.vision}
          onChange={e=>setNs(n=>({...n,vision:e.target.value}))}
          placeholder={isEs?`En ${horizon} queremos... (ej. tener 50 clientes pagando en el segmento X)`:`In ${horizon} we want to... (e.g. have 50 paying customers in segment X)`}/>
        <button onClick={suggestWithAI} disabled={!ns.vision.trim()||loading}
          style={{marginTop:12,width:"100%",padding:"10px",borderRadius:8,border:`1px solid ${C.blue}44`,background:ns.vision.trim()&&!loading?`${C.blue}22`:"transparent",color:ns.vision.trim()&&!loading?C.blue:C.slate,fontFamily:F.b,fontSize:13,cursor:ns.vision.trim()&&!loading?"pointer":"not-allowed",transition:"all .2s",display:"flex",alignItems:"center",justifyContent:"center",gap:8}}>
          {loading
            ?<><span style={{display:"inline-block",animation:"spin 1s linear infinite"}}>⟳</span>{isEs?" Analizando con IA...":" Analyzing with AI..."}</>
            :<>🤖 {isEs?"Sugerir North Star Metric con IA":"Suggest North Star Metric with AI"}</>
          }
        </button>
      </div>

      {/* Sugerencia IA */}
      {aiDone&&ns.metric&&<div style={{...card,border:`1px solid ${C.blue}44`,background:`${C.blue}0D`}}>
        <div style={{display:"flex",alignItems:"center",gap:8,marginBottom:12}}>
          <span style={{fontSize:14}}>🤖</span>
          <span style={{fontFamily:F.b,fontSize:11,fontWeight:700,color:C.blue,letterSpacing:1,textTransform:"uppercase"}}>{isEs?"Sugerencia de IA":"AI Suggestion"}</span>
        </div>
        <div style={{marginBottom:12}}>
          <div style={{fontFamily:F.b,fontSize:11,color:C.slate,marginBottom:4}}>{isEs?"North Star Metric":"North Star Metric"}</div>
          <div style={{fontFamily:F.d,fontSize:20,color:C.white,marginBottom:4}}>{ns.metric}</div>
          {ns._metricDesc&&<div style={{fontFamily:F.b,fontSize:12,color:C.slate,lineHeight:1.5,fontStyle:"italic"}}>{ns._metricDesc}</div>}
        </div>
        <div style={{borderTop:"1px solid rgba(221,229,245,0.08)",paddingTop:12}}>
          <div style={{fontFamily:F.b,fontSize:11,color:C.slate,marginBottom:4}}>{isEs?"Rango de referencia":"Reference range"}</div>
          <div style={{fontFamily:F.b,fontSize:15,color:C.amber,fontWeight:700,marginBottom:4}}>{ns.range}</div>
          {ns._rangeRationale&&<div style={{fontFamily:F.b,fontSize:12,color:C.slate,lineHeight:1.5,fontStyle:"italic"}}>{ns._rangeRationale}</div>}
        </div>
        <button onClick={()=>setNs(n=>({...n,useCustom:!n.useCustom}))}
          style={{marginTop:14,width:"100%",padding:"8px",borderRadius:8,border:"1px dashed rgba(221,229,245,0.2)",background:"transparent",color:C.slate,fontFamily:F.b,fontSize:12,cursor:"pointer"}}>
          {ns.useCustom
            ?(isEs?"← Usar sugerencia de IA":"← Use AI suggestion")
            :(isEs?"Prefiero usar mi propia métrica":"I prefer to use my own metric")
          }
        </button>
      </div>}

      {/* Métrica personalizada */}
      {ns.useCustom&&<div style={card}>
        <span style={lbl}>{isEs?"Mi North Star Metric":"My North Star Metric"} *</span>
        <input style={inp} value={ns.customMetric}
          onChange={e=>setNs(n=>({...n,customMetric:e.target.value}))}
          placeholder={isEs?"ej. Número de transacciones semanales":"e.g. Number of weekly transactions"}/>
        <span style={{...lbl,marginTop:12}}>{isEs?"Mi rango de referencia":"My reference range"}</span>
        <input style={inp} value={ns.customRange}
          onChange={e=>setNs(n=>({...n,customRange:e.target.value}))}
          placeholder={isEs?`ej. 100–200 transacciones en ${horizon}`:`e.g. 100–200 transactions in ${horizon}`}/>
      </div>}

      {/* Summary */}
      {canSave&&<div style={{background:`${C.green}11`,border:`1px solid ${C.green}33`,borderRadius:10,padding:"12px 16px",marginBottom:16}}>
        <div style={{fontFamily:F.b,fontSize:11,color:C.green,fontWeight:700,marginBottom:6}}>⭐ North Star</div>
        <div style={{fontFamily:F.b,fontSize:13,color:C.ice,lineHeight:1.6}}>
          <span style={{color:C.slate}}>{isEs?"Métrica:":"Metric:"} </span><strong>{finalMetric}</strong>
          {finalRange&&<><br/><span style={{color:C.slate}}>{isEs?"Rango:":"Range:"} </span><span style={{color:C.amber}}>{finalRange}</span></>}
          <br/><span style={{color:C.slate}}>{isEs?"Horizonte:":"Horizon:"} </span>{horizon}
        </div>
      </div>}

      <button onClick={save} disabled={!canSave}
        style={{width:"100%",padding:"12px",borderRadius:8,border:"none",background:canSave?C.blue:"rgba(59,125,216,0.25)",color:canSave?C.white:"rgba(255,255,255,0.3)",fontFamily:F.b,fontSize:14,fontWeight:600,cursor:canSave?"pointer":"not-allowed",transition:"all .2s"}}>
        {nsSaved?(isEs?"✓ Guardado":"✓ Saved"):(isEs?"Guardar North Star":"Save North Star")}
      </button>
    </div>;
  }


  // ── Hypothesis Board Tab ──
  function HypothesesTab({sharedHyps, setSharedHyps}){
    const hyps=sharedHyps;
    const setHyps=setSharedHyps;
    const[view,setView]=useState("table"); // "table" | "kanban"
    const[loading,setLoading]=useState(false);
    const[showForm,setShowForm]=useState(false);
    const[editId,setEditId]=useState(null);
    const blank={id:null,segment:"",problem:"",willPay:"",solution:"",type:"desirable",risk:"high",method:"interviews",successCriteria:"",result:"",status:"pending"};
    const[form,setForm]=useState(blank);

    const typeOpts=isEs
      ?[{v:"desirable",l:"Deseable"},{v:"viable",l:"Viable"},{v:"feasible",l:"Factible"}]
      :[{v:"desirable",l:"Desirable"},{v:"viable",l:"Viable"},{v:"feasible",l:"Feasible"}];
    const riskOpts=isEs
      ?[{v:"high",l:"Alto"},{v:"medium",l:"Medio"},{v:"low",l:"Bajo"}]
      :[{v:"high",l:"High"},{v:"medium",l:"Medium"},{v:"low",l:"Low"}];
    const methodOpts=isEs
      ?[{v:"interviews",l:"Entrevistas"},{v:"experiment",l:"Experimento"},{v:"prototype",l:"Prototipo"},{v:"data",l:"Datos"},{v:"other",l:"Otro"}]
      :[{v:"interviews",l:"Interviews"},{v:"experiment",l:"Experiment"},{v:"prototype",l:"Prototype"},{v:"data",l:"Data"},{v:"other",l:"Other"}];
    const statusOpts=isEs
      ?[{v:"pending",l:"Pendiente"},{v:"inprogress",l:"En progreso"},{v:"confirmed",l:"Confirmada"},{v:"refuted",l:"Refutada"}]
      :[{v:"pending",l:"Pending"},{v:"inprogress",l:"In progress"},{v:"confirmed",l:"Confirmed"},{v:"refuted",l:"Refuted"}];

    const riskColor={high:C.red,medium:C.amber,low:C.green};
    const statusColor={pending:C.slate,inprogress:C.amber,confirmed:C.green,refuted:C.red};

    function getLabel(opts,v){return opts.find(o=>o.v===v)?.l||v;}

    function declaration(h){
      if(!h.segment&&!h.problem) return isEs?"(sin declaración)":"(no declaration)";
      const parts=[];
      if(h.segment) parts.push(isEs?`el segmento "${h.segment}"`:`the segment "${h.segment}"`);
      if(h.problem) parts.push(isEs?`tiene el problema "${h.problem}"`:`has the problem "${h.problem}"`);
      if(h.willPay) parts.push(isEs?`y pagará ${h.willPay}`:`and will pay ${h.willPay}`);
      if(h.solution) parts.push(isEs?`por "${h.solution}"`:`for "${h.solution}"`);
      return (isEs?"Creemos que ":"We believe that ")+parts.join(" ");
    }

    function openNew(){setForm({...blank,id:Date.now()});setEditId(null);setShowForm(true);}
    function openEdit(h){setForm({...h});setEditId(h.id);setShowForm(true);}
    function saveHyp(){
      if(!form.segment.trim()&&!form.problem.trim()) return;
      if(editId){setHyps(hs=>hs.map(h=>h.id===editId?{...form}:h));}
      else{setHyps(hs=>[...hs,{...form,id:Date.now()}]);}
      setShowForm(false);setEditId(null);setForm(blank);
    }
    function deleteHyp(id){setHyps(hs=>hs.filter(h=>h.id!==id));}
    function updateStatus(id,status){setHyps(hs=>hs.map(h=>h.id===id?{...h,status}:h));}

    async function suggestWithAI(){
      setLoading(true);
      try{
        const prompt=`You are a startup strategy expert. Based on the following startup context, suggest 3 critical hypotheses that MUST be validated for this startup to succeed.

Context:
- Industry: ${st.industry}
- Framework: ${isEs?ST_FRAMEWORKS[st.framework].labelEs:ST_FRAMEWORKS[st.framework].labelEn}
- Phase: ${st.currentPhase}

For each hypothesis, respond ONLY with a JSON array, no markdown:
[
  {
    "segment": "specific target segment",
    "problem": "specific problem they have",
    "willPay": "price or value e.g. $50/month",
    "solution": "brief solution description",
    "type": "desirable|viable|feasible",
    "risk": "high|medium|low",
    "method": "interviews|experiment|prototype|data|other",
    "successCriteria": "confirmed if..."
  }
]`;
        const res=await fetch("https://api.anthropic.com/v1/messages",{
          method:"POST",
          headers:{"Content-Type":"application/json"},
          body:JSON.stringify({model:"claude-sonnet-4-20250514",max_tokens:1000,messages:[{role:"user",content:prompt}]}),
        });
        const data=await res.json();
        const text=data.content?.find(b=>b.type==="text")?.text||"[]";
        const clean=text.replace(/```json|```/g,"").trim();
        const parsed=JSON.parse(clean);
        const newHyps=parsed.map(h=>({...blank,...h,id:Date.now()+Math.random(),status:"pending",result:""}));
        setHyps(hs=>[...hs,...newHyps]);
      }catch(e){console.error(e);}
      finally{setLoading(false);}
    }

    const kanbanCols=statusOpts.map(s=>({...s,items:hyps.filter(h=>h.status===s.v)}));

    return <div>
      {/* Header */}
      <div style={{display:"flex",alignItems:"flex-start",justifyContent:"space-between",marginBottom:20,flexWrap:"wrap",gap:12}}>
        <div>
          <div style={{fontFamily:F.d,fontSize:22,color:C.white,marginBottom:4}}>{isEs?"Hypothesis Board":"Hypothesis Board"}</div>
          <div style={{fontFamily:F.b,fontSize:13,color:C.slate,lineHeight:1.6}}>{isEs?"Las apuestas críticas que deben ser verdad para que tu modelo funcione.":"The critical bets that must be true for your model to work."}</div>
        </div>
        <div style={{display:"flex",gap:8,alignItems:"center",flexWrap:"wrap"}}>
          {/* View toggle */}
          <div style={{display:"flex",background:"rgba(11,21,32,0.5)",border:"1px solid rgba(221,229,245,0.1)",borderRadius:8,padding:3,gap:3}}>
            {[{id:"table",icon:"📋",l:isEs?"Tabla":"Table"},{id:"kanban",icon:"🗂",l:"Kanban"}].map(v=>(
              <button key={v.id} onClick={()=>setView(v.id)}
                style={{padding:"5px 12px",borderRadius:6,border:"none",background:view===v.id?C.blue:"transparent",color:view===v.id?C.white:C.slate,fontFamily:F.b,fontSize:11,cursor:"pointer",display:"flex",alignItems:"center",gap:4}}>
                {v.icon} {v.l}
              </button>
            ))}
          </div>
          <button onClick={suggestWithAI} disabled={loading}
            style={{padding:"7px 14px",borderRadius:8,border:`1px solid ${C.blue}44`,background:`${C.blue}22`,color:C.blue,fontFamily:F.b,fontSize:12,cursor:loading?"not-allowed":"pointer",display:"flex",alignItems:"center",gap:6}}>
            {loading?"⟳ ...":"🤖 "}{isEs?"Sugerir con IA":"Suggest with AI"}
          </button>
          <button onClick={openNew}
            style={{padding:"7px 14px",borderRadius:8,border:"none",background:C.blue,color:C.white,fontFamily:F.b,fontSize:12,cursor:"pointer",fontWeight:600}}>
            + {isEs?"Nueva hipótesis":"New hypothesis"}
          </button>
        </div>
      </div>

      {/* Stats row */}
      {hyps.length>0&&<div style={{display:"flex",gap:10,marginBottom:18,flexWrap:"wrap"}}>
        {[
          {l:isEs?"Total":"Total",v:hyps.length,c:C.slate},
          {l:isEs?"Alto riesgo":"High risk",v:hyps.filter(h=>h.risk==="high").length,c:C.red},
          {l:isEs?"Confirmadas":"Confirmed",v:hyps.filter(h=>h.status==="confirmed").length,c:C.green},
          {l:isEs?"Refutadas":"Refuted",v:hyps.filter(h=>h.status==="refuted").length,c:C.red},
        ].map(s=>(
          <div key={s.l} style={{background:"rgba(11,21,32,0.5)",border:"1px solid rgba(221,229,245,0.08)",borderRadius:8,padding:"8px 14px",display:"flex",gap:8,alignItems:"center"}}>
            <span style={{fontFamily:F.b,fontSize:18,fontWeight:700,color:s.c}}>{s.v}</span>
            <span style={{fontFamily:F.b,fontSize:11,color:C.slate}}>{s.l}</span>
          </div>
        ))}
      </div>}

      {/* Empty state */}
      {hyps.length===0&&!showForm&&<div style={{textAlign:"center",padding:"48px 0",color:C.slate}}>
        <div style={{fontSize:32,marginBottom:12}}>🧪</div>
        <div style={{fontFamily:F.b,fontSize:14,marginBottom:8}}>{isEs?"Sin hipótesis todavía":"No hypotheses yet"}</div>
        <div style={{fontFamily:F.b,fontSize:12,lineHeight:1.6,maxWidth:360,margin:"0 auto"}}>{isEs?"Crea una hipótesis manualmente o deja que la IA sugiera las más críticas para tu industria y fase.":"Create a hypothesis manually or let AI suggest the most critical ones for your industry and phase."}</div>
      </div>}

      {/* ── TABLE VIEW ── */}
      {view==="table"&&hyps.length>0&&<div style={{overflowX:"auto",marginBottom:16}}>
        <table style={{width:"100%",borderCollapse:"collapse",fontFamily:F.b,fontSize:12}}>
          <thead>
            <tr style={{borderBottom:"1px solid rgba(221,229,245,0.1)"}}>
              {[isEs?"#":"#",isEs?"Declaración":"Declaration",isEs?"Tipo":"Type",isEs?"Riesgo":"Risk",isEs?"Método":"Method",isEs?"Estado":"Status",""].map((h,i)=>(
                <th key={i} style={{padding:"8px 10px",textAlign:"left",color:C.slate,fontWeight:700,fontSize:10,letterSpacing:1,textTransform:"uppercase",whiteSpace:"nowrap"}}>{h}</th>
              ))}
            </tr>
          </thead>
          <tbody>
            {hyps.map((h,i)=>(
              <tr key={h.id} style={{borderBottom:"1px solid rgba(221,229,245,0.06)",transition:"background .15s"}}
                onMouseEnter={e=>e.currentTarget.style.background="rgba(221,229,245,0.03)"}
                onMouseLeave={e=>e.currentTarget.style.background="transparent"}>
                <td style={{padding:"10px 10px",color:C.slate,fontWeight:700}}>{i+1}</td>
                <td style={{padding:"10px 10px",color:C.ice,maxWidth:280,lineHeight:1.5}}>{declaration(h)}</td>
                <td style={{padding:"10px 10px",whiteSpace:"nowrap"}}>
                  <span style={{background:`${C.blue}22`,color:C.blue,borderRadius:4,padding:"2px 8px",fontSize:10,fontWeight:700}}>{getLabel(typeOpts,h.type)}</span>
                </td>
                <td style={{padding:"10px 10px",whiteSpace:"nowrap"}}>
                  <span style={{background:`${riskColor[h.risk]}22`,color:riskColor[h.risk],borderRadius:4,padding:"2px 8px",fontSize:10,fontWeight:700}}>{getLabel(riskOpts,h.risk)}</span>
                </td>
                <td style={{padding:"10px 10px",color:C.slate,whiteSpace:"nowrap"}}>{getLabel(methodOpts,h.method)}</td>
                <td style={{padding:"10px 10px",whiteSpace:"nowrap"}}>
                  <select value={h.status} onChange={e=>updateStatus(h.id,e.target.value)}
                    style={{background:`${statusColor[h.status]}22`,border:`1px solid ${statusColor[h.status]}44`,borderRadius:6,color:statusColor[h.status],fontFamily:F.b,fontSize:11,fontWeight:700,padding:"3px 8px",cursor:"pointer",outline:"none"}}>
                    {statusOpts.map(o=><option key={o.v} value={o.v}>{o.l}</option>)}
                  </select>
                </td>
                <td style={{padding:"10px 6px",whiteSpace:"nowrap"}}>
                  <button onClick={()=>openEdit(h)} style={{background:"transparent",border:"none",color:C.slate,cursor:"pointer",fontSize:13,padding:"2px 6px"}}>✏️</button>
                  <button onClick={()=>deleteHyp(h.id)} style={{background:"transparent",border:"none",color:C.red,cursor:"pointer",fontSize:13,padding:"2px 6px"}}>×</button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>}

      {/* ── KANBAN VIEW ── */}
      {view==="kanban"&&hyps.length>0&&<div style={{display:"grid",gridTemplateColumns:"repeat(4,1fr)",gap:10,marginBottom:16}}>
        {kanbanCols.map(col=>(
          <div key={col.v}>
            <div style={{fontFamily:F.b,fontSize:10,fontWeight:700,letterSpacing:1,textTransform:"uppercase",color:statusColor[col.v],marginBottom:8,display:"flex",alignItems:"center",gap:6}}>
              {col.l} <span style={{background:`${statusColor[col.v]}22`,borderRadius:10,padding:"1px 7px",fontSize:10}}>{col.items.length}</span>
            </div>
            {col.items.map(h=>(
              <div key={h.id} style={{background:"rgba(11,21,32,0.6)",border:`1px solid ${statusColor[col.v]}33`,borderRadius:10,padding:"12px",marginBottom:8}}>
                <div style={{display:"flex",justifyContent:"space-between",alignItems:"flex-start",marginBottom:8}}>
                  <span style={{background:`${riskColor[h.risk]}22`,color:riskColor[h.risk],borderRadius:4,padding:"2px 7px",fontFamily:F.b,fontSize:9,fontWeight:700}}>{getLabel(riskOpts,h.risk)}</span>
                  <button onClick={()=>openEdit(h)} style={{background:"transparent",border:"none",color:C.slate,cursor:"pointer",fontSize:11,padding:0}}>✏️</button>
                </div>
                <div style={{fontFamily:F.b,fontSize:11,color:C.ice,lineHeight:1.5,marginBottom:8}}>{declaration(h)}</div>
                <div style={{display:"flex",justifyContent:"space-between",alignItems:"center"}}>
                  <span style={{background:`${C.blue}22`,color:C.blue,borderRadius:4,padding:"2px 7px",fontFamily:F.b,fontSize:9,fontWeight:700}}>{getLabel(typeOpts,h.type)}</span>
                  <span style={{color:C.slate,fontSize:10}}>{getLabel(methodOpts,h.method)}</span>
                </div>
              </div>
            ))}
            {col.items.length===0&&<div style={{border:"1px dashed rgba(221,229,245,0.08)",borderRadius:10,padding:"16px",textAlign:"center",color:"rgba(221,229,245,0.2)",fontFamily:F.b,fontSize:11}}>{isEs?"Vacío":"Empty"}</div>}
          </div>
        ))}
      </div>}

      {/* ── FORM ── */}
      {showForm&&<div style={{...card,border:`1px solid ${C.blue}44`,marginTop:8}}>
        <div style={{display:"flex",justifyContent:"space-between",alignItems:"center",marginBottom:16}}>
          <div style={{fontFamily:F.d,fontSize:16,color:C.white}}>{editId?(isEs?"Editar hipótesis":"Edit hypothesis"):(isEs?"Nueva hipótesis":"New hypothesis")}</div>
          <button onClick={()=>{setShowForm(false);setForm(blank);}} style={{background:"transparent",border:"none",color:C.slate,cursor:"pointer",fontSize:18}}>×</button>
        </div>

        {/* Template declaración */}
        <div style={{background:"rgba(11,21,32,0.4)",border:"1px solid rgba(221,229,245,0.08)",borderRadius:8,padding:"12px 14px",marginBottom:14,fontFamily:F.b,fontSize:13,color:C.ice,lineHeight:2}}>
          <span style={{color:C.slate}}>{isEs?"Creemos que ":"We believe that "}</span>
          <input value={form.segment} onChange={e=>setForm(f=>({...f,segment:e.target.value}))}
            placeholder={isEs?"[segmento]":"[segment]"}
            style={{...inp,display:"inline",width:"auto",minWidth:120,padding:"2px 8px",fontSize:13}}/>
          <span style={{color:C.slate}}>{isEs?" tiene el problema ":"  has the problem "}</span>
          <input value={form.problem} onChange={e=>setForm(f=>({...f,problem:e.target.value}))}
            placeholder={isEs?"[problema]":"[problem]"}
            style={{...inp,display:"inline",width:"auto",minWidth:160,padding:"2px 8px",fontSize:13}}/>
          <span style={{color:C.slate}}>{isEs?" y pagará ":" and will pay "}</span>
          <input value={form.willPay} onChange={e=>setForm(f=>({...f,willPay:e.target.value}))}
            placeholder={isEs?"[precio]":"[price]"}
            style={{...inp,display:"inline",width:"auto",minWidth:80,padding:"2px 8px",fontSize:13}}/>
          <span style={{color:C.slate}}>{isEs?" por ":" for "}</span>
          <input value={form.solution} onChange={e=>setForm(f=>({...f,solution:e.target.value}))}
            placeholder={isEs?"[solución]":"[solution]"}
            style={{...inp,display:"inline",width:"auto",minWidth:140,padding:"2px 8px",fontSize:13}}/>
        </div>

        <div style={{display:"grid",gridTemplateColumns:"1fr 1fr 1fr",gap:10,marginBottom:12}}>
          <div>
            <span style={lbl}>{isEs?"Tipo":"Type"}</span>
            <select style={sel} value={form.type} onChange={e=>setForm(f=>({...f,type:e.target.value}))}>
              {typeOpts.map(o=><option key={o.v} value={o.v}>{o.l}</option>)}
            </select>
          </div>
          <div>
            <span style={lbl}>{isEs?"Riesgo":"Risk"}</span>
            <select style={sel} value={form.risk} onChange={e=>setForm(f=>({...f,risk:e.target.value}))}>
              {riskOpts.map(o=><option key={o.v} value={o.v}>{o.l}</option>)}
            </select>
          </div>
          <div>
            <span style={lbl}>{isEs?"Método":"Method"}</span>
            <select style={sel} value={form.method} onChange={e=>setForm(f=>({...f,method:e.target.value}))}>
              {methodOpts.map(o=><option key={o.v} value={o.v}>{o.l}</option>)}
            </select>
          </div>
        </div>

        <div style={{marginBottom:12}}>
          <span style={lbl}>{isEs?"Criterio de éxito":"Success criteria"}</span>
          <input style={inp} value={form.successCriteria}
            onChange={e=>setForm(f=>({...f,successCriteria:e.target.value}))}
            placeholder={isEs?"Confirmada si... (ej. el 60% de entrevistados lo mencionan como dolor #1)":"Confirmed if... (e.g. 60% of interviewees mention it as pain #1)"}/>
        </div>

        <div style={{marginBottom:16}}>
          <span style={lbl}>{isEs?"Resultado (después de validar)":"Result (after validating)"}</span>
          <textarea style={{...inp,resize:"vertical",minHeight:64}} value={form.result}
            onChange={e=>setForm(f=>({...f,result:e.target.value}))}
            placeholder={isEs?"¿Qué pasó cuando la probaste?":"What happened when you tested it?"}/>
        </div>

        <div style={{marginBottom:16}}>
          <span style={lbl}>{isEs?"Estado":"Status"}</span>
          <div style={{display:"flex",gap:8}}>
            {statusOpts.map(o=>{
              const sel=form.status===o.v;
              return <button key={o.v} onClick={()=>setForm(f=>({...f,status:o.v}))}
                style={{flex:1,padding:"8px",borderRadius:8,border:`1px solid ${sel?statusColor[o.v]:C.slate+"44"}`,background:sel?`${statusColor[o.v]}22`:"transparent",color:sel?statusColor[o.v]:C.slate,fontFamily:F.b,fontSize:11,fontWeight:sel?700:400,cursor:"pointer"}}>
                {o.l}
              </button>;
            })}
          </div>
        </div>

        <div style={{display:"flex",gap:8}}>
          <button onClick={()=>{setShowForm(false);setForm(blank);}}
            style={{padding:"10px 18px",borderRadius:8,border:"1px solid rgba(221,229,245,0.15)",background:"transparent",color:C.slate,fontFamily:F.b,fontSize:13,cursor:"pointer"}}>
            {isEs?"Cancelar":"Cancel"}
          </button>
          <button onClick={saveHyp} disabled={!form.segment.trim()&&!form.problem.trim()}
            style={{flex:1,padding:"10px",borderRadius:8,border:"none",background:C.blue,color:C.white,fontFamily:F.b,fontSize:13,fontWeight:600,cursor:"pointer"}}>
            {isEs?"Guardar hipótesis":"Save hypothesis"}
          </button>
        </div>
      </div>}
    </div>;
  }


  // ── Sprint Cycle Tab ──
  function SprintsTab({sharedSprints, setSharedSprints}){
    const sprints=sharedSprints;
    const setSprints=setSharedSprints;
    const[activeSprint,setActiveSprint]=useState(null); // id of active sprint
    const[view,setView]=useState("active"); // "active" | "history"
    const[showNewSprint,setShowNewSprint]=useState(false);
    const[showCloseModal,setShowCloseModal]=useState(false);
    const[closeData,setCloseData]=useState({result:"",learning:"",decision:"persevere",approverName:"",approverEmail:"",approved:null,approvalDate:"",approverComments:""});
    const[generatedEmail,setGeneratedEmail]=useState("");
    const[showEmailPreview,setShowEmailPreview]=useState(false);

    const blankSprint={id:null,number:0,name:"",duration:1,startDate:"",endDate:"",productOwner:"",scrumMaster:"",hypothesisId:"",epics:[],result:"",learning:"",decision:"",approverName:"",approverEmail:"",approved:null,approvalDate:"",approverComments:"",closed:false};
    const[sprintForm,setSprintForm]=useState({...blankSprint});

    const durationOpts=isEs
      ?[{v:1,l:"1 semana"},{v:2,l:"2 semanas"},{v:4,l:"4 semanas"}]
      :[{v:1,l:"1 week"},{v:2,l:"2 weeks"},{v:4,l:"4 weeks"}];
    const decisionOpts=isEs
      ?[{v:"persevere",l:"Perseverar"},{v:"pivot",l:"Pivotar"},{v:"pause",l:"Pausar"}]
      :[{v:"persevere",l:"Persevere"},{v:"pivot",l:"Pivot"},{v:"pause",l:"Pause"}];
    const decisionColor={persevere:C.green,pivot:C.amber,pause:C.red};
    const storyStatusOpts=isEs
      ?[{v:"todo",l:"Por hacer"},{v:"inprogress",l:"En progreso"},{v:"blocked",l:"Bloqueado"},{v:"done",l:"Listo"}]
      :[{v:"todo",l:"To do"},{v:"inprogress",l:"In progress"},{v:"blocked",l:"Blocked"},{v:"done",l:"Done"}];
    const storyStatusColor={todo:C.slate,inprogress:C.blue,blocked:C.red,done:C.green};
    const tshirtOpts=["XS","S","M","L","XL"];
    const pointsOpts=["1","2","3","5","8"];
    const estimationOpts=st.estimation==="tshirt"?tshirtOpts:pointsOpts;

    const currentSprint=sprints.find(s=>s.id===activeSprint)||null;
    const closedSprints=sprints.filter(s=>s.closed).sort((a,b)=>b.number-a.number);

    function calcEndDate(start,weeks){
      if(!start)return "";
      const d=new Date(start);
      d.setDate(d.getDate()+weeks*7);
      return d.toISOString().split("T")[0];
    }

    function startNewSprint(){
      const num=sprints.length+1;
      setSprintForm({...blankSprint,id:Date.now(),number:num,startDate:new Date().toISOString().split("T")[0],epics:[]});
      setShowNewSprint(true);
    }

    function addEpic(){
      setSprintForm(f=>({...f,epics:[...f.epics,{id:Date.now(),title:"",stories:[]}]}));
    }
    function updateEpic(eid,title){
      setSprintForm(f=>({...f,epics:f.epics.map(e=>e.id===eid?{...e,title}:e)}));
    }
    function deleteEpic(eid){
      setSprintForm(f=>({...f,epics:f.epics.filter(e=>e.id!==eid)}));
    }
    function addStory(eid){
      setSprintForm(f=>({...f,epics:f.epics.map(e=>e.id===eid?{...e,stories:[...e.stories,{id:Date.now(),text:"",assignee:"",estimation:"",status:"todo"}]}:e)}));
    }
    function updateStory(eid,sid,field,val){
      setSprintForm(f=>({...f,epics:f.epics.map(e=>e.id===eid?{...e,stories:e.stories.map(s=>s.id===sid?{...s,[field]:val}:s)}:e)}));
    }
    function deleteStory(eid,sid){
      setSprintForm(f=>({...f,epics:f.epics.map(e=>e.id===eid?{...e,stories:e.stories.filter(s=>s.id!==sid)}:e)}));
    }
    function updateStoryInActive(eid,sid,field,val){
      setSprints(ss=>ss.map(s=>s.id===activeSprint?{...s,epics:s.epics.map(e=>e.id===eid?{...e,stories:e.stories.map(st=>st.id===sid?{...st,[field]:val}:st)}:e)}:s));
    }

    function saveSprint(){
      if(!sprintForm.name.trim())return;
      const end=calcEndDate(sprintForm.startDate,sprintForm.duration);
      const saved={...sprintForm,endDate:end};
      setSprints(ss=>[...ss,saved]);
      setActiveSprint(saved.id);
      setShowNewSprint(false);
    }

    function openClose(){
      setCloseData({result:"",learning:"",decision:"persevere",approverName:"",approverEmail:"",approved:null,approvalDate:"",approverComments:""});
      setGeneratedEmail("");
      setShowEmailPreview(false);
      setShowCloseModal(true);
    }

    function generateEmail(){
      if(!currentSprint)return;
      const totalStories=currentSprint.epics.reduce((a,e)=>a+e.stories.length,0);
      const doneStories=currentSprint.epics.reduce((a,e)=>a+e.stories.filter(s=>s.status==="done").length,0);
      const dec=decisionOpts.find(d=>d.v===closeData.decision);
      const emailText=isEs
        ?`Estimado/a ${closeData.approverName||"[Aprobador]"},\n\nSolicito tu aprobación para cerrar el Sprint ${currentSprint.number} — "${currentSprint.name}".\n\n--- RESUMEN DEL SPRINT ---\nFechas: ${currentSprint.startDate} → ${currentSprint.endDate}\nHistorias completadas: ${doneStories}/${totalStories}\nResultado: ${closeData.result||"(pendiente)"}\nAprendizaje clave: ${closeData.learning||"(pendiente)"}\nDecisión propuesta: ${dec?.l||""}\n\n¿Apruebas el cierre de este sprint y la decisión de ${dec?.l}?\n\nQuedo en espera de tu confirmación.\n\nSaludos`
        :`Dear ${closeData.approverName||"[Approver]"},\n\nI am requesting your approval to close Sprint ${currentSprint.number} — "${currentSprint.name}".\n\n--- SPRINT SUMMARY ---\nDates: ${currentSprint.startDate} → ${currentSprint.endDate}\nStories completed: ${doneStories}/${totalStories}\nResult: ${closeData.result||"(pending)"}\nKey learning: ${closeData.learning||"(pending)"}\nProposed decision: ${dec?.l||""}\n\nDo you approve closing this sprint and the ${dec?.l} decision?\n\nAwaiting your confirmation.\n\nBest regards`;
      setGeneratedEmail(emailText);
      setShowEmailPreview(true);
    }

    function closeSprint(){
      if(!closeData.approverName.trim()||!closeData.approverEmail.trim()||closeData.approved===null)return;
      setSprints(ss=>ss.map(s=>s.id===activeSprint?{...s,...closeData,closed:true}:s));
      setActiveSprint(null);
      setShowCloseModal(false);
    }

    const canClose=closeData.approverName.trim()&&closeData.approverEmail.trim()&&closeData.result.trim()&&closeData.learning.trim()&&closeData.approved!==null&&closeData.approvalDate;

    // ── Story kanban for active sprint ──
    function StoryKanban({epics}){
      const cols=storyStatusOpts;
      return <div style={{display:"grid",gridTemplateColumns:"repeat(4,1fr)",gap:8,marginTop:8}}>
        {cols.map(col=>(
          <div key={col.v}>
            <div style={{fontFamily:F.b,fontSize:10,fontWeight:700,letterSpacing:1,textTransform:"uppercase",color:storyStatusColor[col.v],marginBottom:6}}>
              {col.l}
            </div>
            {epics.flatMap(e=>e.stories.filter(s=>s.status===col.v).map(s=>({...s,epicTitle:e.title,eid:e.id}))).map(s=>(
              <div key={s.id} style={{background:"rgba(11,21,32,0.6)",border:`1px solid ${storyStatusColor[col.v]}33`,borderRadius:8,padding:"10px",marginBottom:6}}>
                <div style={{fontFamily:F.b,fontSize:11,color:C.ice,lineHeight:1.4,marginBottom:6}}>{s.text||isEs?"(sin título)":"(no title)"}</div>
                <div style={{display:"flex",justifyContent:"space-between",alignItems:"center",gap:4,flexWrap:"wrap"}}>
                  {s.estimation&&<span style={{background:`${C.blue}22`,color:C.blue,borderRadius:4,padding:"1px 6px",fontSize:9,fontWeight:700}}>{s.estimation}</span>}
                  {s.assignee&&<span style={{color:C.slate,fontSize:10}}>👤 {s.assignee}</span>}
                </div>
                <div style={{display:"flex",gap:4,marginTop:6,flexWrap:"wrap"}}>
                  {storyStatusOpts.filter(o=>o.v!==col.v).map(o=>(
                    <button key={o.v} onClick={()=>updateStoryInActive(s.eid,s.id,"status",o.v)}
                      style={{background:"transparent",border:`1px solid ${storyStatusColor[o.v]}44`,borderRadius:4,color:storyStatusColor[o.v],fontFamily:F.b,fontSize:9,padding:"2px 5px",cursor:"pointer"}}>
                      →{o.l}
                    </button>
                  ))}
                </div>
              </div>
            ))}
            {epics.flatMap(e=>e.stories.filter(s=>s.status===col.v)).length===0&&
              <div style={{border:"1px dashed rgba(221,229,245,0.08)",borderRadius:8,padding:"12px",textAlign:"center",color:"rgba(221,229,245,0.2)",fontFamily:F.b,fontSize:10}}>{isEs?"Vacío":"Empty"}</div>}
          </div>
        ))}
      </div>;
    }

    return <div>
      <div style={{display:"flex",alignItems:"flex-start",justifyContent:"space-between",marginBottom:20,flexWrap:"wrap",gap:12}}>
        <div>
          <div style={{fontFamily:F.d,fontSize:22,color:C.white,marginBottom:4}}>Sprint Cycle</div>
          <div style={{fontFamily:F.b,fontSize:13,color:C.slate,lineHeight:1.6}}>{isEs?"Ciclos de trabajo con backlog, épicas e historias. Cierre con aprobador obligatorio.":"Work cycles with backlog, epics and stories. Closure requires an approver."}</div>
        </div>
        <div style={{display:"flex",gap:8}}>
          {[{id:"active",l:isEs?"Activo":"Active"},{id:"history",l:isEs?"Historial":"History"}].map(v=>(
            <button key={v.id} onClick={()=>setView(v.id)}
              style={{padding:"7px 14px",borderRadius:8,border:`1px solid ${view===v.id?C.amber:"rgba(221,229,245,0.15)"}`,background:view===v.id?`${C.amber}22`:"transparent",color:view===v.id?C.amber:C.slate,fontFamily:F.b,fontSize:12,cursor:"pointer"}}>
              {v.l} {v.id==="history"&&closedSprints.length>0&&`(${closedSprints.length})`}
            </button>
          ))}
        </div>
      </div>

      {/* ── ACTIVE SPRINT ── */}
      {view==="active"&&<>
        {!currentSprint&&!showNewSprint&&<div style={{textAlign:"center",padding:"48px 0"}}>
          <div style={{fontSize:32,marginBottom:12}}>🏃</div>
          <div style={{fontFamily:F.b,fontSize:14,color:C.slate,marginBottom:20}}>{isEs?"No hay sprint activo":"No active sprint"}</div>
          <button onClick={startNewSprint}
            style={{padding:"10px 24px",borderRadius:8,border:"none",background:C.amber,color:C.navy,fontFamily:F.b,fontSize:13,fontWeight:700,cursor:"pointer"}}>
            + {isEs?"Iniciar Sprint":"Start Sprint"}
          </button>
        </div>}

        {/* New sprint form */}
        {showNewSprint&&<div style={card}>
          <div style={{fontFamily:F.d,fontSize:18,color:C.white,marginBottom:16}}>{isEs?"Nuevo Sprint #":"New Sprint #"}{sprintForm.number}</div>

          <div style={{display:"grid",gridTemplateColumns:"1fr 1fr",gap:12,marginBottom:12}}>
            <div style={{gridColumn:"1/-1"}}>
              <span style={lbl}>{isEs?"Nombre del sprint":"Sprint name"} *</span>
              <input style={inp} value={sprintForm.name} onChange={e=>setSprintForm(f=>({...f,name:e.target.value}))}
                placeholder={isEs?"ej. Validación de precio":"e.g. Price validation"}/>
            </div>
            <div>
              <span style={lbl}>{isEs?"Duración":"Duration"}</span>
              <select style={sel} value={sprintForm.duration} onChange={e=>setSprintForm(f=>({...f,duration:Number(e.target.value)}))}>
                {durationOpts.map(o=><option key={o.v} value={o.v}>{o.l}</option>)}
              </select>
            </div>
            <div>
              <span style={lbl}>{isEs?"Fecha de inicio":"Start date"}</span>
              <input type="date" style={inp} value={sprintForm.startDate} onChange={e=>setSprintForm(f=>({...f,startDate:e.target.value}))}/>
            </div>
            <div>
              <span style={lbl}>{isEs?"Product Owner (opcional)":"Product Owner (optional)"}</span>
              <input style={inp} value={sprintForm.productOwner} onChange={e=>setSprintForm(f=>({...f,productOwner:e.target.value}))} placeholder={isEs?"Nombre":"Name"}/>
            </div>
            <div>
              <span style={lbl}>{isEs?"Scrum Master (opcional)":"Scrum Master (optional)"}</span>
              <input style={inp} value={sprintForm.scrumMaster} onChange={e=>setSprintForm(f=>({...f,scrumMaster:e.target.value}))} placeholder={isEs?"Nombre":"Name"}/>
            </div>
          </div>

          {/* Objetivo */}
          <div style={{marginBottom:12}}>
            <span style={lbl}>{isEs?"Objetivo del sprint":"Sprint goal"} *</span>
            <textarea style={{...inp,resize:"vertical",minHeight:64}} value={sprintForm.goal} onChange={e=>setSprintForm(f=>({...f,goal:e.target.value}))}
              placeholder={isEs?"UNA cosa que quieres aprender o entregar en este sprint...":"ONE thing you want to learn or deliver in this sprint..."}/>
          </div>

          {/* Épicas e historias */}
          <div style={{marginBottom:12}}>
            <div style={{display:"flex",justifyContent:"space-between",alignItems:"center",marginBottom:8}}>
              <span style={lbl}>Backlog</span>
              <button onClick={addEpic} style={{background:`${C.blue}22`,border:`1px solid ${C.blue}44`,borderRadius:6,color:C.blue,fontFamily:F.b,fontSize:11,padding:"4px 10px",cursor:"pointer"}}>
                + {isEs?"Épica":"Epic"}
              </button>
            </div>
            {sprintForm.epics.map(epic=>(
              <div key={epic.id} style={{background:"rgba(11,21,32,0.4)",border:"1px solid rgba(221,229,245,0.08)",borderRadius:8,padding:"12px",marginBottom:8}}>
                <div style={{display:"flex",gap:8,marginBottom:8,alignItems:"center"}}>
                  <span style={{color:C.amber,fontFamily:F.b,fontSize:10,fontWeight:700,whiteSpace:"nowrap"}}>ÉPICA</span>
                  <input style={{...inp,flex:1}} value={epic.title} onChange={e=>updateEpic(epic.id,e.target.value)} placeholder={isEs?"Nombre de la épica":"Epic name"}/>
                  <button onClick={()=>deleteEpic(epic.id)} style={{background:"transparent",border:"none",color:C.red,cursor:"pointer",fontSize:14,flexShrink:0}}>×</button>
                </div>
                {epic.stories.map(story=>(
                  <div key={story.id} style={{display:"grid",gridTemplateColumns:"1fr auto auto auto",gap:6,marginBottom:6,alignItems:"center",paddingLeft:12}}>
                    <input style={{...inp,fontSize:12}} value={story.text} onChange={e=>updateStory(epic.id,story.id,"text",e.target.value)}
                      placeholder={isEs?"Como [rol] quiero [acción] para [beneficio]":"As [role] I want [action] so that [benefit]"}/>
                    <input style={{...inp,width:80,fontSize:12}} value={story.assignee} onChange={e=>updateStory(epic.id,story.id,"assignee",e.target.value)} placeholder={isEs?"Asignado":"Assignee"}/>
                    <select style={{...sel,width:70,fontSize:12}} value={story.estimation} onChange={e=>updateStory(epic.id,story.id,"estimation",e.target.value)}>
                      <option value="">{st.estimation==="tshirt"?"T":"Pts"}</option>
                      {estimationOpts.map(o=><option key={o} value={o}>{o}</option>)}
                    </select>
                    <button onClick={()=>deleteStory(epic.id,story.id)} style={{background:"transparent",border:"none",color:C.red,cursor:"pointer",fontSize:13}}>×</button>
                  </div>
                ))}
                <button onClick={()=>addStory(epic.id)} style={{background:"transparent",border:"1px dashed rgba(221,229,245,0.15)",borderRadius:6,color:C.slate,fontFamily:F.b,fontSize:11,padding:"4px 10px",cursor:"pointer",marginLeft:12,marginTop:4}}>
                  + {isEs?"Historia":"Story"}
                </button>
              </div>
            ))}
          </div>

          <div style={{display:"flex",gap:8}}>
            <button onClick={()=>setShowNewSprint(false)} style={{padding:"10px 18px",borderRadius:8,border:"1px solid rgba(221,229,245,0.15)",background:"transparent",color:C.slate,fontFamily:F.b,fontSize:13,cursor:"pointer"}}>
              {isEs?"Cancelar":"Cancel"}
            </button>
            <button onClick={saveSprint} disabled={!sprintForm.name.trim()}
              style={{flex:1,padding:"10px",borderRadius:8,border:"none",background:sprintForm.name.trim()?C.amber:"rgba(232,168,56,0.25)",color:sprintForm.name.trim()?C.navy:"rgba(255,255,255,0.3)",fontFamily:F.b,fontSize:13,fontWeight:700,cursor:sprintForm.name.trim()?"pointer":"not-allowed"}}>
              🚀 {isEs?"Iniciar sprint":"Start sprint"}
            </button>
          </div>
        </div>}

        {/* Active sprint view */}
        {currentSprint&&!showNewSprint&&<>
          <div style={{...card,border:`1px solid ${C.amber}44`}}>
            <div style={{display:"flex",justifyContent:"space-between",alignItems:"flex-start",marginBottom:16,flexWrap:"wrap",gap:8}}>
              <div>
                <div style={{display:"flex",alignItems:"center",gap:10,marginBottom:4}}>
                  <span style={{background:`${C.amber}22`,color:C.amber,border:`1px solid ${C.amber}44`,borderRadius:4,padding:"2px 8px",fontFamily:F.b,fontSize:10,fontWeight:700}}>
                    SPRINT {currentSprint.number}
                  </span>
                  <span style={{color:C.white,fontFamily:F.d,fontSize:18}}>{currentSprint.name}</span>
                </div>
                <div style={{fontFamily:F.b,fontSize:12,color:C.slate}}>
                  {currentSprint.startDate} → {currentSprint.endDate}
                  {currentSprint.scrumMaster&&<span style={{marginLeft:12}}>👤 {currentSprint.scrumMaster}</span>}
                </div>
              </div>
              <button onClick={openClose}
                style={{padding:"8px 16px",borderRadius:8,border:"none",background:C.red,color:C.white,fontFamily:F.b,fontSize:12,fontWeight:700,cursor:"pointer"}}>
                🔒 {isEs?"Cerrar sprint":"Close sprint"}
              </button>
            </div>
            {currentSprint.goal&&<div style={{background:"rgba(232,168,56,0.08)",border:"1px solid rgba(232,168,56,0.2)",borderRadius:8,padding:"10px 14px",marginBottom:14,fontFamily:F.b,fontSize:13,color:C.ice}}>
              🎯 {currentSprint.goal}
            </div>}
            {currentSprint.epics.length>0&&<StoryKanban epics={currentSprint.epics}/>}
            {currentSprint.epics.length===0&&<div style={{textAlign:"center",padding:"24px",color:C.slate,fontFamily:F.b,fontSize:13}}>{isEs?"Sin épicas en el backlog":"No epics in backlog"}</div>}
          </div>
        </>}
      </>}

      {/* ── HISTORY ── */}
      {view==="history"&&<>
        {closedSprints.length===0&&<div style={{textAlign:"center",padding:"48px 0",color:C.slate,fontFamily:F.b,fontSize:13}}>{isEs?"Sin sprints cerrados todavía":"No closed sprints yet"}</div>}
        {closedSprints.length>0&&<div style={{overflowX:"auto"}}>
          <table style={{width:"100%",borderCollapse:"collapse",fontFamily:F.b,fontSize:12}}>
            <thead>
              <tr style={{borderBottom:"1px solid rgba(221,229,245,0.1)"}}>
                {["#",isEs?"Nombre":"Name",isEs?"Inicio":"Start",isEs?"Fin":"End",isEs?"Líder":"Leader",isEs?"Decisión":"Decision"].map((h,i)=>(
                  <th key={i} style={{padding:"8px 10px",textAlign:"left",color:C.slate,fontWeight:700,fontSize:10,letterSpacing:1,textTransform:"uppercase",whiteSpace:"nowrap"}}>{h}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {closedSprints.map(s=>(
                <tr key={s.id} style={{borderBottom:"1px solid rgba(221,229,245,0.06)"}}>
                  <td style={{padding:"10px",color:C.slate,fontWeight:700}}>{s.number}</td>
                  <td style={{padding:"10px",color:C.ice}}>{s.name}</td>
                  <td style={{padding:"10px",color:C.slate,whiteSpace:"nowrap"}}>{s.startDate}</td>
                  <td style={{padding:"10px",color:C.slate,whiteSpace:"nowrap"}}>{s.endDate}</td>
                  <td style={{padding:"10px",color:C.slate,whiteSpace:"nowrap"}}>{s.scrumMaster||"—"}</td>
                  <td style={{padding:"10px",whiteSpace:"nowrap"}}>
                    {s.decision&&<span style={{background:`${decisionColor[s.decision]}22`,color:decisionColor[s.decision],border:`1px solid ${decisionColor[s.decision]}44`,borderRadius:4,padding:"2px 8px",fontSize:10,fontWeight:700}}>
                      {decisionOpts.find(d=>d.v===s.decision)?.l}
                    </span>}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>}
      </>}

      {/* ── CLOSE MODAL ── */}
      {showCloseModal&&<div style={{position:"fixed",inset:0,background:"rgba(0,0,0,0.7)",display:"flex",alignItems:"center",justifyContent:"center",zIndex:200,padding:16}}>
        <div style={{background:"#0F1C2E",border:"1px solid rgba(221,229,245,0.12)",borderRadius:16,padding:"28px",width:"100%",maxWidth:560,maxHeight:"90vh",overflowY:"auto"}}>
          <div style={{display:"flex",justifyContent:"space-between",alignItems:"center",marginBottom:20}}>
            <div style={{fontFamily:F.d,fontSize:20,color:C.white}}>🔒 {isEs?"Cerrar Sprint":"Close Sprint"} #{currentSprint?.number}</div>
            <button onClick={()=>setShowCloseModal(false)} style={{background:"transparent",border:"none",color:C.slate,fontSize:20,cursor:"pointer"}}>×</button>
          </div>

          <div style={{marginBottom:12}}>
            <span style={lbl}>{isEs?"Resultado del sprint":"Sprint result"} *</span>
            <textarea style={{...inp,resize:"vertical",minHeight:72}} value={closeData.result} onChange={e=>setCloseData(d=>({...d,result:e.target.value}))}
              placeholder={isEs?"¿Qué se entregó o logró en este sprint?":"What was delivered or achieved in this sprint?"}/>
          </div>
          <div style={{marginBottom:12}}>
            <span style={lbl}>{isEs?"Aprendizaje clave":"Key learning"} *</span>
            <input style={inp} value={closeData.learning} onChange={e=>setCloseData(d=>({...d,learning:e.target.value}))}
              placeholder={isEs?"¿Qué aprendiste en una línea?":"What did you learn in one line?"}/>
          </div>
          <div style={{marginBottom:16}}>
            <span style={lbl}>{isEs?"Decisión":"Decision"} *</span>
            <div style={{display:"flex",gap:8}}>
              {decisionOpts.map(o=>{
                const sel=closeData.decision===o.v;
                return <button key={o.v} onClick={()=>setCloseData(d=>({...d,decision:o.v}))}
                  style={{flex:1,padding:"9px",borderRadius:8,border:`1px solid ${sel?decisionColor[o.v]:C.slate+"44"}`,background:sel?`${decisionColor[o.v]}22`:"transparent",color:sel?decisionColor[o.v]:C.slate,fontFamily:F.b,fontSize:12,fontWeight:sel?700:400,cursor:"pointer"}}>
                  {o.l}
                </button>;
              })}
            </div>
          </div>

          <div style={{borderTop:"1px solid rgba(221,229,245,0.08)",paddingTop:16,marginBottom:12}}>
            <div style={{fontFamily:F.b,fontSize:11,color:C.amber,fontWeight:700,letterSpacing:1,textTransform:"uppercase",marginBottom:12}}>
              {isEs?"Aprobación obligatoria":"Mandatory approval"}
            </div>
            <div style={{display:"grid",gridTemplateColumns:"1fr 1fr",gap:10,marginBottom:10}}>
              <div>
                <span style={lbl}>{isEs?"Nombre del aprobador":"Approver name"} *</span>
                <input style={inp} value={closeData.approverName} onChange={e=>setCloseData(d=>({...d,approverName:e.target.value}))} placeholder={isEs?"ej. Inversionista / Advisor":"e.g. Investor / Advisor"}/>
              </div>
              <div>
                <span style={lbl}>{isEs?"Email del aprobador":"Approver email"} *</span>
                <input type="email" style={inp} value={closeData.approverEmail} onChange={e=>setCloseData(d=>({...d,approverEmail:e.target.value}))} placeholder="email@ejemplo.com"/>
              </div>
            </div>

            <button onClick={generateEmail} disabled={!closeData.approverName.trim()||!closeData.result.trim()||!closeData.learning.trim()}
              style={{width:"100%",padding:"9px",borderRadius:8,border:`1px solid ${C.blue}44`,background:`${C.blue}22`,color:C.blue,fontFamily:F.b,fontSize:12,cursor:"pointer",marginBottom:10}}>
              📧 {isEs?"Generar email de aprobación":"Generate approval email"}
            </button>

            {showEmailPreview&&generatedEmail&&<div style={{background:"rgba(11,21,32,0.6)",border:"1px solid rgba(221,229,245,0.1)",borderRadius:8,padding:"12px",marginBottom:12}}>
              <div style={{display:"flex",justifyContent:"space-between",alignItems:"center",marginBottom:8}}>
                <span style={{fontFamily:F.b,fontSize:10,color:C.slate,fontWeight:700,textTransform:"uppercase",letterSpacing:1}}>{isEs?"Vista previa del email":"Email preview"}</span>
                <button onClick={()=>navigator.clipboard?.writeText(generatedEmail)}
                  style={{background:`${C.blue}22`,border:`1px solid ${C.blue}44`,borderRadius:6,color:C.blue,fontFamily:F.b,fontSize:10,padding:"3px 8px",cursor:"pointer"}}>
                  {isEs?"Copiar":"Copy"}
                </button>
              </div>
              <pre style={{fontFamily:F.b,fontSize:11,color:C.ice,lineHeight:1.7,whiteSpace:"pre-wrap",margin:0}}>{generatedEmail}</pre>
            </div>}

            <div style={{display:"grid",gridTemplateColumns:"1fr 1fr",gap:10,marginBottom:10}}>
              <div>
                <span style={lbl}>{isEs?"¿Fue aprobado?":"Was it approved?"} *</span>
                <div style={{display:"flex",gap:8}}>
                  {[{v:true,l:isEs?"Sí":"Yes",c:C.green},{v:false,l:"No",c:C.red}].map(o=>(
                    <button key={String(o.v)} onClick={()=>setCloseData(d=>({...d,approved:o.v}))}
                      style={{flex:1,padding:"8px",borderRadius:8,border:`1px solid ${closeData.approved===o.v?o.c:C.slate+"44"}`,background:closeData.approved===o.v?`${o.c}22`:"transparent",color:closeData.approved===o.v?o.c:C.slate,fontFamily:F.b,fontSize:12,fontWeight:closeData.approved===o.v?700:400,cursor:"pointer"}}>
                      {o.l}
                    </button>
                  ))}
                </div>
              </div>
              <div>
                <span style={lbl}>{isEs?"Fecha de aprobación":"Approval date"} *</span>
                <input type="date" style={inp} value={closeData.approvalDate} onChange={e=>setCloseData(d=>({...d,approvalDate:e.target.value}))}/>
              </div>
            </div>
            <div>
              <span style={lbl}>{isEs?"Comentarios del aprobador":"Approver comments"}</span>
              <textarea style={{...inp,resize:"vertical",minHeight:56}} value={closeData.approverComments} onChange={e=>setCloseData(d=>({...d,approverComments:e.target.value}))}
                placeholder={isEs?"Feedback del aprobador (opcional)":"Approver feedback (optional)"}/>
            </div>
          </div>

          {!canClose&&<div style={{background:`${C.red}11`,border:`1px solid ${C.red}22`,borderRadius:8,padding:"10px 14px",marginBottom:12,fontFamily:F.b,fontSize:12,color:C.red}}>
            ⚠ {isEs?"Completa todos los campos obligatorios para cerrar el sprint":"Complete all required fields to close the sprint"}
          </div>}

          <div style={{display:"flex",gap:8}}>
            <button onClick={()=>setShowCloseModal(false)} style={{padding:"10px 18px",borderRadius:8,border:"1px solid rgba(221,229,245,0.15)",background:"transparent",color:C.slate,fontFamily:F.b,fontSize:13,cursor:"pointer"}}>
              {isEs?"Cancelar":"Cancel"}
            </button>
            <button onClick={closeSprint} disabled={!canClose}
              style={{flex:1,padding:"10px",borderRadius:8,border:"none",background:canClose?C.red:"rgba(231,76,60,0.25)",color:canClose?C.white:"rgba(255,255,255,0.3)",fontFamily:F.b,fontSize:13,fontWeight:700,cursor:canClose?"pointer":"not-allowed"}}>
              🔒 {isEs?"Cerrar sprint definitivamente":"Close sprint permanently"}
            </button>
          </div>
        </div>
      </div>}
    </div>;
  }


  // ── Pivot Log Tab ──
  function PivotLogTab({sharedPivots, setSharedPivots}){
    const pivots=sharedPivots;
    const setPivots=setSharedPivots;
    const[showForm,setShowForm]=useState(false);
    const[editId,setEditId]=useState(null);
    const blank={id:null,date:"",type:"",before:"",change:"",evidence:"",hypothesisInvalidated:"",approverName:"",approverEmail:"",approved:null,approvalDate:"",approverComments:"",sprintRef:""};
    const[form,setForm]=useState({...blank});
    const[generatedEmail,setGeneratedEmail]=useState("");
    const[showEmailPreview,setShowEmailPreview]=useState(false);
    const[pivotSaved,setPivotSaved]=useState(false);

    const pivotTypes=isEs
      ?[
        {v:"zoom-in",    l:"Zoom-in",    d:"Una feature se convierte en el producto completo"},
        {v:"zoom-out",   l:"Zoom-out",   d:"El producto se convierte en una feature de algo mayor"},
        {v:"segment",    l:"Segmento",   d:"Mismo problema, diferente cliente"},
        {v:"problem",    l:"Problema",   d:"Mismo segmento, diferente problema"},
        {v:"channel",    l:"Canal",      d:"Mismo producto, diferente canal de venta"},
        {v:"model",      l:"Modelo",     d:"Cambio en cómo monetizas"},
        {v:"technology", l:"Tecnología", d:"Misma solución, diferente stack"},
        {v:"other",      l:"Otro",       d:"Otro tipo de pivote"},
      ]
      :[
        {v:"zoom-in",    l:"Zoom-in",    d:"A feature becomes the whole product"},
        {v:"zoom-out",   l:"Zoom-out",   d:"The product becomes a feature of something larger"},
        {v:"segment",    l:"Segment",    d:"Same problem, different customer"},
        {v:"problem",    l:"Problem",    d:"Same segment, different problem"},
        {v:"channel",    l:"Channel",    d:"Same product, different sales channel"},
        {v:"model",      l:"Model",      d:"Change in how you monetize"},
        {v:"technology", l:"Technology", d:"Same solution, different stack"},
        {v:"other",      l:"Other",      d:"Other type of pivot"},
      ];

    const typeColor={
      "zoom-in":C.blue,"zoom-out":C.blue,"segment":C.amber,"problem":C.amber,
      "channel":C.green,"model":C.green,"technology":C.slate,"other":C.slate,
    };

    function getTypeLabel(v){return pivotTypes.find(t=>t.v===v)?.l||v;}
    function getTypeColor(v){return typeColor[v]||C.slate;}

    function openNew(){
      setForm({...blank,id:Date.now(),date:new Date().toISOString().split("T")[0]});
      setEditId(null);setGeneratedEmail("");setShowEmailPreview(false);setShowForm(true);
    }
    function openEdit(p){
      setForm({...p});setEditId(p.id);setGeneratedEmail("");setShowEmailPreview(false);setShowForm(true);
    }
    function deletePivot(id){setPivots(ps=>ps.filter(p=>p.id!==id));}

    function generateEmail(){
      if(!form.approverName.trim())return;
      const typeLabel=getTypeLabel(form.type);
      const email=isEs
        ?`Estimado/a ${form.approverName},\n\nSolicito tu aprobación para registrar el siguiente pivote estratégico.\n\n--- DETALLE DEL PIVOTE ---\nFecha: ${form.date}\nTipo: ${typeLabel}\nSprint de origen: ${form.sprintRef||"N/A"}\n\n¿Qué teníamos antes?\n${form.before||"(no especificado)"}\n\n¿Qué cambia?\n${form.change||"(no especificado)"}\n\nEvidencia que lo justifica:\n${form.evidence||"(no especificado)"}\n\n¿Apruebas este pivote?\n\nQuedo en espera de tu confirmación.\n\nSaludos`
        :`Dear ${form.approverName},\n\nI am requesting your approval to register the following strategic pivot.\n\n--- PIVOT DETAILS ---\nDate: ${form.date}\nType: ${typeLabel}\nOrigin sprint: ${form.sprintRef||"N/A"}\n\nWhat did we have before?\n${form.before||"(not specified)"}\n\nWhat changes?\n${form.change||"(not specified)"}\n\nEvidence justifying this:\n${form.evidence||"(not specified)"}\n\nDo you approve this pivot?\n\nAwaiting your confirmation.\n\nBest regards`;
      setGeneratedEmail(email);
      setShowEmailPreview(true);
    }

    function savePivot(){
      const required=form.type&&form.before.trim()&&form.change.trim()&&form.approverName.trim()&&form.approverEmail.trim()&&form.approved!==null&&form.approvalDate;
      if(!required)return;
      if(editId){setPivots(ps=>ps.map(p=>p.id===editId?{...form}:p));}
      else{setPivots(ps=>[...ps,{...form}]);}
      setShowForm(false);setEditId(null);setForm({...blank});
      setPivotSaved(true);setTimeout(()=>setPivotSaved(false),2000);
    }

    const canSave=form.type&&form.before.trim()&&form.change.trim()&&form.approverName.trim()&&form.approverEmail.trim()&&form.approved!==null&&form.approvalDate;

    return <div>
      <div style={{display:"flex",alignItems:"flex-start",justifyContent:"space-between",marginBottom:20,flexWrap:"wrap",gap:12}}>
        <div>
          <div style={{fontFamily:F.d,fontSize:22,color:C.white,marginBottom:4}}>Pivot Log</div>
          <div style={{fontFamily:F.b,fontSize:13,color:C.slate,lineHeight:1.6}}>{isEs?"Registro histórico de decisiones estratégicas. Cada pivote requiere aprobación externa.":"Historical record of strategic decisions. Every pivot requires external approval."}</div>
        </div>
        <button onClick={openNew}
          style={{padding:"8px 16px",borderRadius:8,border:"none",background:C.amber,color:C.navy,fontFamily:F.b,fontSize:12,fontWeight:700,cursor:"pointer"}}>
          + {isEs?"Registrar pivote":"Register pivot"}
        </button>
      </div>

      {/* Stats */}
      {pivots.length>0&&<div style={{display:"flex",gap:10,marginBottom:18,flexWrap:"wrap"}}>
        {[
          {l:isEs?"Total":"Total",v:pivots.length,c:C.slate},
          {l:isEs?"Aprobados":"Approved",v:pivots.filter(p=>p.approved===true).length,c:C.green},
          {l:isEs?"Rechazados":"Rejected",v:pivots.filter(p=>p.approved===false).length,c:C.red},
        ].map(s=>(
          <div key={s.l} style={{background:"rgba(11,21,32,0.5)",border:"1px solid rgba(221,229,245,0.08)",borderRadius:8,padding:"8px 14px",display:"flex",gap:8,alignItems:"center"}}>
            <span style={{fontFamily:F.b,fontSize:18,fontWeight:700,color:s.c}}>{s.v}</span>
            <span style={{fontFamily:F.b,fontSize:11,color:C.slate}}>{s.l}</span>
          </div>
        ))}
      </div>}

      {/* Empty state */}
      {pivots.length===0&&!showForm&&<div style={{textAlign:"center",padding:"48px 0"}}>
        <div style={{fontSize:32,marginBottom:12}}>🔄</div>
        <div style={{fontFamily:F.b,fontSize:14,color:C.slate,marginBottom:8}}>{isEs?"Sin pivotes registrados":"No pivots registered"}</div>
        <div style={{fontFamily:F.b,fontSize:12,color:C.slate,lineHeight:1.6,maxWidth:360,margin:"0 auto"}}>{isEs?"Cuando un sprint cierre con decisión 'Pivotar', registra aquí el detalle del cambio estratégico.":"When a sprint closes with a 'Pivot' decision, register the strategic change details here."}</div>
      </div>}

      {/* Pivot list */}
      {pivots.length>0&&!showForm&&<div>
        {pivots.map((p,i)=>(
          <div key={p.id} style={{...card,borderLeft:`3px solid ${getTypeColor(p.type)}`}}>
            <div style={{display:"flex",justifyContent:"space-between",alignItems:"flex-start",marginBottom:12,flexWrap:"wrap",gap:8}}>
              <div style={{display:"flex",alignItems:"center",gap:10,flexWrap:"wrap"}}>
                <span style={{fontFamily:F.b,fontSize:11,color:C.slate,fontWeight:700}}>#{pivots.length-i}</span>
                <span style={{background:`${getTypeColor(p.type)}22`,color:getTypeColor(p.type),border:`1px solid ${getTypeColor(p.type)}44`,borderRadius:4,padding:"2px 10px",fontFamily:F.b,fontSize:11,fontWeight:700}}>
                  {getTypeLabel(p.type)}
                </span>
                <span style={{fontFamily:F.b,fontSize:11,color:C.slate}}>{p.date}</span>
                {p.sprintRef&&<span style={{fontFamily:F.b,fontSize:11,color:C.slate}}>· Sprint: {p.sprintRef}</span>}
                <span style={{background:p.approved?`${C.green}22`:`${C.red}22`,color:p.approved?C.green:C.red,border:`1px solid ${p.approved?C.green:C.red}44`,borderRadius:4,padding:"2px 8px",fontFamily:F.b,fontSize:10,fontWeight:700}}>
                  {p.approved?(isEs?"Aprobado":"Approved"):(isEs?"Rechazado":"Rejected")}
                </span>
              </div>
              <div style={{display:"flex",gap:6}}>
                <button onClick={()=>openEdit(p)} style={{background:"transparent",border:"none",color:C.slate,cursor:"pointer",fontSize:13}}>✏️</button>
                <button onClick={()=>deletePivot(p.id)} style={{background:"transparent",border:"none",color:C.red,cursor:"pointer",fontSize:13}}>×</button>
              </div>
            </div>

            <div style={{display:"grid",gridTemplateColumns:"1fr 1fr",gap:12,marginBottom:p.evidence?12:0}}>
              <div>
                <div style={{fontFamily:F.b,fontSize:10,color:C.slate,fontWeight:700,textTransform:"uppercase",letterSpacing:1,marginBottom:4}}>{isEs?"¿Qué teníamos antes?":"What we had before"}</div>
                <div style={{fontFamily:F.b,fontSize:12,color:C.ice,lineHeight:1.5}}>{p.before}</div>
              </div>
              <div>
                <div style={{fontFamily:F.b,fontSize:10,color:C.slate,fontWeight:700,textTransform:"uppercase",letterSpacing:1,marginBottom:4}}>{isEs?"¿Qué cambia?":"What changes"}</div>
                <div style={{fontFamily:F.b,fontSize:12,color:C.ice,lineHeight:1.5}}>{p.change}</div>
              </div>
            </div>

            {p.evidence&&<div style={{borderTop:"1px solid rgba(221,229,245,0.06)",paddingTop:10,marginTop:4}}>
              <div style={{fontFamily:F.b,fontSize:10,color:C.slate,fontWeight:700,textTransform:"uppercase",letterSpacing:1,marginBottom:4}}>{isEs?"Evidencia":"Evidence"}</div>
              <div style={{fontFamily:F.b,fontSize:12,color:C.slate,lineHeight:1.5}}>{p.evidence}</div>
            </div>}

            <div style={{borderTop:"1px solid rgba(221,229,245,0.06)",paddingTop:10,marginTop:10,display:"flex",gap:16,flexWrap:"wrap"}}>
              <span style={{fontFamily:F.b,fontSize:11,color:C.slate}}>👤 {isEs?"Aprobado por:":"Approved by:"} <span style={{color:C.ice}}>{p.approverName}</span></span>
              <span style={{fontFamily:F.b,fontSize:11,color:C.slate}}>{isEs?"Fecha aprobación:":"Approval date:"} <span style={{color:C.ice}}>{p.approvalDate}</span></span>
              {p.approverComments&&<span style={{fontFamily:F.b,fontSize:11,color:C.slate,fontStyle:"italic"}}>"{p.approverComments}"</span>}
            </div>
          </div>
        ))}
      </div>}

      {/* ── FORM ── */}
      {showForm&&<div style={{...card,border:`1px solid ${C.amber}44`}}>
        <div style={{display:"flex",justifyContent:"space-between",alignItems:"center",marginBottom:20}}>
          <div style={{fontFamily:F.d,fontSize:18,color:C.white}}>{editId?(isEs?"Editar pivote":"Edit pivot"):(isEs?"Registrar pivote":"Register pivot")}</div>
          <button onClick={()=>{setShowForm(false);setForm({...blank});}} style={{background:"transparent",border:"none",color:C.slate,fontSize:20,cursor:"pointer"}}>×</button>
        </div>

        {/* Tipo de pivote */}
        <div style={{marginBottom:14}}>
          <span style={lbl}>{isEs?"Tipo de pivote":"Pivot type"} *</span>
          <div style={{display:"grid",gridTemplateColumns:"1fr 1fr",gap:8}}>
            {pivotTypes.map(t=>{
              const sel=form.type===t.v;
              return <div key={t.v} onClick={()=>setForm(f=>({...f,type:t.v}))}
                style={{background:sel?`${getTypeColor(t.v)}22`:"rgba(11,21,32,0.4)",border:`1px solid ${sel?getTypeColor(t.v):"rgba(221,229,245,0.08)"}`,borderRadius:8,padding:"10px 12px",cursor:"pointer",transition:"all .15s"}}>
                <div style={{fontFamily:F.b,fontSize:13,fontWeight:700,color:sel?getTypeColor(t.v):C.white,marginBottom:2}}>{t.l}</div>
                <div style={{fontFamily:F.b,fontSize:11,color:C.slate,lineHeight:1.4}}>{t.d}</div>
              </div>;
            })}
          </div>
        </div>

        <div style={{display:"grid",gridTemplateColumns:"1fr 1fr",gap:10,marginBottom:12}}>
          <div>
            <span style={lbl}>{isEs?"Fecha":"Date"} *</span>
            <input type="date" style={inp} value={form.date} onChange={e=>setForm(f=>({...f,date:e.target.value}))}/>
          </div>
          <div>
            <span style={lbl}>{isEs?"Sprint de origen (opcional)":"Origin sprint (optional)"}</span>
            <input style={inp} value={form.sprintRef} onChange={e=>setForm(f=>({...f,sprintRef:e.target.value}))} placeholder={isEs?"ej. Sprint 3":"e.g. Sprint 3"}/>
          </div>
        </div>

        <div style={{marginBottom:12}}>
          <span style={lbl}>{isEs?"¿Qué teníamos antes?":"What did we have before?"} *</span>
          <textarea style={{...inp,resize:"vertical",minHeight:72}} value={form.before} onChange={e=>setForm(f=>({...f,before:e.target.value}))}
            placeholder={isEs?"Descripción del estado anterior al pivote...":"Description of the state before the pivot..."}/>
        </div>

        <div style={{marginBottom:12}}>
          <span style={lbl}>{isEs?"¿Qué cambia?":"What changes?"} *</span>
          <textarea style={{...inp,resize:"vertical",minHeight:72}} value={form.change} onChange={e=>setForm(f=>({...f,change:e.target.value}))}
            placeholder={isEs?"¿Hacia dónde va la nueva dirección?":"Where is the new direction heading?"}/>
        </div>

        <div style={{marginBottom:12}}>
          <span style={lbl}>{isEs?"Evidencia que lo justifica":"Evidence justifying this"}</span>
          <textarea style={{...inp,resize:"vertical",minHeight:64}} value={form.evidence} onChange={e=>setForm(f=>({...f,evidence:e.target.value}))}
            placeholder={isEs?"Datos, aprendizajes o señales que llevan a este cambio...":"Data, learnings or signals leading to this change..."}/>
        </div>

        <div style={{marginBottom:14}}>
          <span style={lbl}>{isEs?"Hipótesis que invalida (opcional)":"Hypothesis invalidated (optional)"}</span>
          <input style={inp} value={form.hypothesisInvalidated} onChange={e=>setForm(f=>({...f,hypothesisInvalidated:e.target.value}))}
            placeholder={isEs?"¿Cuál hipótesis quedó refutada con este pivote?":"Which hypothesis was refuted by this pivot?"}/>
        </div>

        {/* Aprobación obligatoria */}
        <div style={{borderTop:"1px solid rgba(221,229,245,0.08)",paddingTop:16,marginBottom:14}}>
          <div style={{fontFamily:F.b,fontSize:11,color:C.amber,fontWeight:700,letterSpacing:1,textTransform:"uppercase",marginBottom:12}}>
            {isEs?"Aprobación obligatoria":"Mandatory approval"}
          </div>

          <div style={{display:"grid",gridTemplateColumns:"1fr 1fr",gap:10,marginBottom:10}}>
            <div>
              <span style={lbl}>{isEs?"Nombre del aprobador":"Approver name"} *</span>
              <input style={inp} value={form.approverName} onChange={e=>setForm(f=>({...f,approverName:e.target.value}))}
                placeholder={isEs?"ej. Inversionista / Board Member":"e.g. Investor / Board Member"}/>
            </div>
            <div>
              <span style={lbl}>{isEs?"Email del aprobador":"Approver email"} *</span>
              <input type="email" style={inp} value={form.approverEmail} onChange={e=>setForm(f=>({...f,approverEmail:e.target.value}))} placeholder="email@ejemplo.com"/>
            </div>
          </div>

          <button onClick={generateEmail} disabled={!form.approverName.trim()||!form.before.trim()||!form.change.trim()}
            style={{width:"100%",padding:"9px",borderRadius:8,border:`1px solid ${C.blue}44`,background:`${C.blue}22`,color:C.blue,fontFamily:F.b,fontSize:12,cursor:"pointer",marginBottom:10}}>
            📧 {isEs?"Generar email de aprobación":"Generate approval email"}
          </button>

          {showEmailPreview&&generatedEmail&&<div style={{background:"rgba(11,21,32,0.6)",border:"1px solid rgba(221,229,245,0.1)",borderRadius:8,padding:"12px",marginBottom:12}}>
            <div style={{display:"flex",justifyContent:"space-between",alignItems:"center",marginBottom:8}}>
              <span style={{fontFamily:F.b,fontSize:10,color:C.slate,fontWeight:700,textTransform:"uppercase",letterSpacing:1}}>{isEs?"Vista previa":"Preview"}</span>
              <button onClick={()=>navigator.clipboard?.writeText(generatedEmail)}
                style={{background:`${C.blue}22`,border:`1px solid ${C.blue}44`,borderRadius:6,color:C.blue,fontFamily:F.b,fontSize:10,padding:"3px 8px",cursor:"pointer"}}>
                {isEs?"Copiar":"Copy"}
              </button>
            </div>
            <pre style={{fontFamily:F.b,fontSize:11,color:C.ice,lineHeight:1.7,whiteSpace:"pre-wrap",margin:0}}>{generatedEmail}</pre>
          </div>}

          <div style={{display:"grid",gridTemplateColumns:"1fr 1fr",gap:10,marginBottom:10}}>
            <div>
              <span style={lbl}>{isEs?"¿Fue aprobado?":"Was it approved?"} *</span>
              <div style={{display:"flex",gap:8}}>
                {[{v:true,l:isEs?"Sí":"Yes",c:C.green},{v:false,l:"No",c:C.red}].map(o=>(
                  <button key={String(o.v)} onClick={()=>setForm(f=>({...f,approved:o.v}))}
                    style={{flex:1,padding:"8px",borderRadius:8,border:`1px solid ${form.approved===o.v?o.c:C.slate+"44"}`,background:form.approved===o.v?`${o.c}22`:"transparent",color:form.approved===o.v?o.c:C.slate,fontFamily:F.b,fontSize:12,fontWeight:form.approved===o.v?700:400,cursor:"pointer"}}>
                    {o.l}
                  </button>
                ))}
              </div>
            </div>
            <div>
              <span style={lbl}>{isEs?"Fecha de aprobación":"Approval date"} *</span>
              <input type="date" style={inp} value={form.approvalDate} onChange={e=>setForm(f=>({...f,approvalDate:e.target.value}))}/>
            </div>
          </div>

          <div>
            <span style={lbl}>{isEs?"Comentarios del aprobador":"Approver comments"}</span>
            <textarea style={{...inp,resize:"vertical",minHeight:56}} value={form.approverComments} onChange={e=>setForm(f=>({...f,approverComments:e.target.value}))}
              placeholder={isEs?"Feedback o condiciones del aprobador (opcional)":"Approver feedback or conditions (optional)"}/>
          </div>
        </div>

        {!canSave&&<div style={{background:`${C.red}11`,border:`1px solid ${C.red}22`,borderRadius:8,padding:"10px 14px",marginBottom:12,fontFamily:F.b,fontSize:12,color:C.red}}>
          ⚠ {isEs?"Completa todos los campos obligatorios incluyendo aprobación":"Complete all required fields including approval"}
        </div>}

        <div style={{display:"flex",gap:8}}>
          <button onClick={()=>{setShowForm(false);setForm({...blank});}}
            style={{padding:"10px 18px",borderRadius:8,border:"1px solid rgba(221,229,245,0.15)",background:"transparent",color:C.slate,fontFamily:F.b,fontSize:13,cursor:"pointer"}}>
            {isEs?"Cancelar":"Cancel"}
          </button>
          <button onClick={savePivot} disabled={!canSave}
            style={{flex:1,padding:"10px",borderRadius:8,border:"none",background:canSave?C.amber:"rgba(232,168,56,0.25)",color:canSave?C.navy:"rgba(255,255,255,0.3)",fontFamily:F.b,fontSize:13,fontWeight:700,cursor:canSave?"pointer":"not-allowed"}}>
            {pivotSaved?(isEs?"✓ Guardado":"✓ Saved"):(isEs?"Guardar pivote":"Save pivot")}
          </button>
        </div>
      </div>}
    </div>;
  }


  // ── Graduation Check Tab ──
  function GraduationTab({problem, solution, sprints, pivots, hyps}){
    const[aiDiag,setAiDiag]=useState("");
    const[diagLoading,setDiagLoading]=useState(false);
    const[approverName,setApproverName]=useState("");
    const[approverRole,setApproverRole]=useState("");
    const[approverEmail,setApproverEmail]=useState("");
    const[approved,setApproved]=useState(null);
    const[approvalDate,setApprovalDate]=useState("");
    const[approverComments,setApproverComments]=useState("");
    const[showEmail,setShowEmail]=useState(false);
    const[generatedEmail,setGeneratedEmail]=useState("");
    const[graduated,setGraduated]=useState(false);

    const closedSprints=sprints.filter(s=>s.closed);
    const highRiskHyps=hyps.filter(h=>h.risk==="high");
    const confirmedHighRisk=highRiskHyps.filter(h=>h.status==="confirmed");
    const lastThreeSprints=closedSprints.slice(-3);
    const persevereStreak=lastThreeSprints.length>=3&&lastThreeSprints.every(s=>s.decision==="persevere");

    // ── Auto-assessment dimensions ──
    const dims=[
      {
        id:"prob_sol",
        icon:"🔍",
        labelEs:"Problema / Solución validados",
        labelEn:"Problem / Solution validated",
        calc:()=>{
          const p=problem.status==="validated";
          const s=solution.status==="validated";
          if(p&&s) return {status:"green",detailEs:"Problema y solución marcados como Validados",detailEn:"Problem and solution marked as Validated"};
          if(p||s) return {status:"yellow",detailEs:`${p?"Problema":"Solución"} validado/a — falta validar ${p?"la solución":"el problema"}`,detailEn:`${p?"Problem":"Solution"} validated — still need to validate ${p?"the solution":"the problem"}`};
          return {status:"red",detailEs:"Ninguno validado aún","detailEn":"Neither validated yet"};
        },
      },
      {
        id:"northstar",
        icon:"⭐",
        labelEs:"North Star en rango",
        labelEn:"North Star on track",
        calc:()=>{
          const hasNS=!!(st.name);
          if(!hasNS) return {status:"red",detailEs:"North Star no definida aún",detailEn:"North Star not defined yet"};
          return {status:"yellow",detailEs:"North Star definida — actualiza tu métrica actual para verificar el rango",detailEn:"North Star defined — update your current metric to verify the range"};
        },
      },
      {
        id:"hyps",
        icon:"🧪",
        labelEs:"Hipótesis críticas confirmadas",
        labelEn:"Critical hypotheses confirmed",
        calc:()=>{
          if(highRiskHyps.length===0) return {status:"yellow",detailEs:"Sin hipótesis de alto riesgo registradas",detailEn:"No high-risk hypotheses registered"};
          const pct=highRiskHyps.length>0?Math.round(confirmedHighRisk.length/highRiskHyps.length*100):0;
          if(pct>=70) return {status:"green",detailEs:`${pct}% de hipótesis críticas confirmadas (umbral: 70%)`,detailEn:`${pct}% of critical hypotheses confirmed (threshold: 70%)`};
          if(pct>=40) return {status:"yellow",detailEs:`${pct}% de hipótesis críticas confirmadas — necesitas 70%`,detailEn:`${pct}% of critical hypotheses confirmed — need 70%`};
          return {status:"red",detailEs:`${pct}% de hipótesis críticas confirmadas — necesitas 70%`,detailEn:`${pct}% of critical hypotheses confirmed — need 70%`};
        },
      },
      {
        id:"stability",
        icon:"🏃",
        labelEs:"Estabilidad de sprints",
        labelEn:"Sprint stability",
        calc:()=>{
          if(closedSprints.length===0) return {status:"red",detailEs:"Sin sprints cerrados todavía",detailEn:"No closed sprints yet"};
          if(closedSprints.length<3) return {status:"yellow",detailEs:`${closedSprints.length} sprint(s) cerrado(s) — necesitas al menos 3`,detailEn:`${closedSprints.length} sprint(s) closed — need at least 3`};
          if(persevereStreak) return {status:"green",detailEs:"Últimos 3 sprints cerraron con 'Perseverar'",detailEn:"Last 3 sprints closed with 'Persevere'"};
          return {status:"yellow",detailEs:"Tienes 3+ sprints pero no todos cerraron con 'Perseverar'",detailEn:"You have 3+ sprints but not all closed with 'Persevere'"};
        },
      },
      {
        id:"bizmodel",
        icon:"💼",
        labelEs:"Modelo de negocio",
        labelEn:"Business model",
        calc:()=>{
          const hasSol=solution.description?.trim();
          const hasLink=solution.link?.trim();
          const isValidated=solution.status==="validated";
          if(isValidated&&hasSol&&hasLink) return {status:"green",detailEs:"Solución validada con artefacto y método documentados",detailEn:"Validated solution with artifact and method documented"};
          if(hasSol) return {status:"yellow",detailEs:"Solución documentada pero aún no validada completamente",detailEn:"Solution documented but not fully validated yet"};
          return {status:"red",detailEs:"Solution Frame sin completar",detailEn:"Solution Frame not completed"};
        },
      },
      {
        id:"finance",
        icon:"💰",
        labelEs:"Salud financiera básica",
        labelEn:"Basic financial health",
        calc:()=>{
          const hasPivots=pivots.length>0;
          const approvedPivots=pivots.filter(p=>p.approved===true).length;
          if(closedSprints.length>=3&&hasPivots&&approvedPivots>0)
            return {status:"green",detailEs:`${closedSprints.length} sprints ejecutados, ${approvedPivots} pivote(s) aprobado(s)`,detailEn:`${closedSprints.length} sprints executed, ${approvedPivots} approved pivot(s)`};
          if(closedSprints.length>0)
            return {status:"yellow",detailEs:"Actividad registrada — agrega más datos financieros en Solution Frame",detailEn:"Activity registered — add more financial data in Solution Frame"};
          return {status:"red",detailEs:"Sin actividad operativa registrada aún",detailEn:"No operational activity registered yet"};
        },
      },
    ];

    const results=dims.map(d=>({...d,...d.calc()}));
    const greenCount=results.filter(r=>r.status==="green").length;
    const score=greenCount;
    const total=dims.length;
    const ready=score===total;

    const statusColor={green:C.green,yellow:C.amber,red:C.red};
    const statusIcon={green:"🟢",yellow:"🟡",red:"🔴"};
    const statusLabelEs={green:"Listo",yellow:"En progreso",red:"Pendiente"};
    const statusLabelEn={green:"Ready",yellow:"In progress",red:"Pending"};

    const roleOpts=isEs
      ?["Inversionista","Board Member","Advisor","Business Owner","Mentor","Otro"]
      :["Investor","Board Member","Advisor","Business Owner","Mentor","Other"];

    async function generateDiagnosis(){
      setDiagLoading(true);
      try{
        const summary=results.map(r=>`${isEs?r.labelEs:r.labelEn}: ${r.status} — ${isEs?r.detailEs:r.detailEn}`).join("\n");
        const prompt=`You are a startup strategy expert. Based on this graduation check assessment, provide a concise executive diagnosis in ${isEs?"Spanish":"English"}.

Startup: ${st.name} | Industry: ${st.industry} | Framework: ${isEs?ST_FRAMEWORKS[st.framework].labelEs:ST_FRAMEWORKS[st.framework].labelEn} | Phase: ${st.currentPhase}
Score: ${score}/${total} dimensions green

Assessment:
${summary}

Provide:
1. A 2-sentence overall diagnosis
2. The TOP 2 things to fix before graduating (if score < ${total})
3. One specific recommendation for the next sprint

Keep it direct and actionable. Max 120 words.`;

        const res=await fetch("https://api.anthropic.com/v1/messages",{
          method:"POST",
          headers:{"Content-Type":"application/json"},
          body:JSON.stringify({model:"claude-sonnet-4-20250514",max_tokens:1000,messages:[{role:"user",content:prompt}]}),
        });
        const data=await res.json();
        const text=data.content?.find(b=>b.type==="text")?.text||"";
        setAiDiag(text);
      }catch(e){console.error(e);}
      finally{setDiagLoading(false);}
    }

    function generateEmail(){
      const email=isEs
        ?`Estimado/a ${approverName},\n\nMi nombre es ${st.name||"[Startup]"} y me dirijo a ti en tu rol de ${approverRole} para solicitar tu aprobación formal para migrar de Startup Mode al ciclo de gestión estratégica completo (Hoshin Kanri).\n\n--- GRADUATION CHECK REPORT ---\nStartup: ${st.name}\nIndustria: ${st.industry}\nFramework: ${ST_FRAMEWORKS[st.framework].labelEs} — Fase: ${st.currentPhase}\nScore: ${score}/${total} dimensiones en verde\n\n${results.map(r=>`${statusIcon[r.status]} ${r.labelEs}: ${r.detailEs}`).join("\n")}\n\n¿Apruebas nuestra graduación al siguiente nivel de madurez operativa?\n\nQuedo en espera de tu respuesta.\n\nSaludos`
        :`Dear ${approverName},\n\nI am reaching out in your capacity as ${approverRole} to request your formal approval to graduate from Startup Mode to the full strategic management cycle (Hoshin Kanri).\n\n--- GRADUATION CHECK REPORT ---\nStartup: ${st.name}\nIndustry: ${st.industry}\nFramework: ${ST_FRAMEWORKS[st.framework].labelEn} — Phase: ${st.currentPhase}\nScore: ${score}/${total} dimensions green\n\n${results.map(r=>`${statusIcon[r.status]} ${r.labelEn}: ${r.detailEn}`).join("\n")}\n\nDo you approve our graduation to the next level of operational maturity?\n\nAwaiting your response.\n\nBest regards`;
      setGeneratedEmail(email);
      setShowEmail(true);
    }

    function graduate(){
      if(!approverName.trim()||!approverEmail.trim()||approved===null||!approvalDate)return;
      setGraduated(true);
    }

    const canApprove=approverName.trim()&&approverRole&&approverEmail.trim()&&approved!==null&&approvalDate;

    if(graduated) return <div style={{textAlign:"center",padding:"60px 20px"}}>
      <div style={{fontSize:48,marginBottom:16}}>🎓</div>
      <div style={{fontFamily:F.d,fontSize:28,color:C.white,marginBottom:8}}>{isEs?"¡Felicidades!":"Congratulations!"}</div>
      <div style={{fontFamily:F.b,fontSize:15,color:C.slate,lineHeight:1.7,maxWidth:440,margin:"0 auto 32px"}}>
        {isEs?`${st.name} ha completado el Startup Mode. Tu historial de sprints, pivotes e hipótesis queda guardado como referencia.`:`${st.name} has completed Startup Mode. Your sprint history, pivots and hypotheses are saved as reference.`}
      </div>
      <div style={{background:`${C.green}11`,border:`1px solid ${C.green}33`,borderRadius:12,padding:"16px 24px",display:"inline-block",marginBottom:32,fontFamily:F.b,fontSize:13,color:C.green}}>
        {isEs?"Aprobado por:":"Approved by:"} <strong>{approverName}</strong> ({approverRole}) · {approvalDate}
      </div>
      <div>
        <button onClick={()=>setGraduated(false)}
          style={{padding:"10px 20px",borderRadius:8,border:"1px solid rgba(221,229,245,0.2)",background:"transparent",color:C.slate,fontFamily:F.b,fontSize:12,cursor:"pointer",marginRight:10}}>
          {isEs?"← Volver al check":"← Back to check"}
        </button>
      </div>
    </div>;

    return <div>
      <div style={{fontFamily:F.d,fontSize:22,color:C.white,marginBottom:4}}>Graduation Check</div>
      <div style={{fontFamily:F.b,fontSize:13,color:C.slate,marginBottom:24,lineHeight:1.6}}>
        {isEs?"Auto-evaluación del sistema. Cuando estés listo, solicita aprobación de un evaluador externo.":"System auto-assessment. When ready, request approval from an external evaluator."}
      </div>

      {/* Score banner */}
      <div style={{background:ready?`${C.green}11`:`${C.blue}11`,border:`1px solid ${ready?C.green:C.blue}33`,borderRadius:12,padding:"16px 20px",marginBottom:20,display:"flex",alignItems:"center",justifyContent:"space-between",flexWrap:"wrap",gap:12}}>
        <div>
          <div style={{fontFamily:F.d,fontSize:28,color:ready?C.green:C.white,marginBottom:2}}>{score}<span style={{fontSize:16,color:C.slate}}>/{total}</span></div>
          <div style={{fontFamily:F.b,fontSize:12,color:C.slate}}>{isEs?"dimensiones en verde":"dimensions green"}</div>
        </div>
        <div style={{textAlign:"right"}}>
          <div style={{fontFamily:F.b,fontSize:13,color:ready?C.green:C.slate,fontWeight:700,marginBottom:4}}>
            {ready?(isEs?"¡Listo para graduar!":"Ready to graduate!"):(isEs?`Faltan ${total-score} dimensión(es)`:`${total-score} dimension(s) remaining`)}
          </div>
          <div style={{display:"flex",gap:4}}>
            {results.map(r=><span key={r.id} style={{fontSize:14}}>{statusIcon[r.status]}</span>)}
          </div>
        </div>
      </div>

      {/* Dimensions */}
      <div style={{marginBottom:20}}>
        {results.map(r=>(
          <div key={r.id} style={{...card,borderLeft:`3px solid ${statusColor[r.status]}`,marginBottom:8,padding:"14px 18px"}}>
            <div style={{display:"flex",alignItems:"center",gap:10,flexWrap:"wrap"}}>
              <span style={{fontSize:16}}>{r.icon}</span>
              <span style={{fontFamily:F.b,fontSize:13,fontWeight:700,color:C.white,flex:1}}>{isEs?r.labelEs:r.labelEn}</span>
              <span style={{background:`${statusColor[r.status]}22`,color:statusColor[r.status],border:`1px solid ${statusColor[r.status]}44`,borderRadius:20,padding:"2px 10px",fontFamily:F.b,fontSize:10,fontWeight:700,whiteSpace:"nowrap"}}>
                {r.status==="green"?(isEs?statusLabelEs.green:statusLabelEn.green):r.status==="yellow"?(isEs?statusLabelEs.yellow:statusLabelEn.yellow):(isEs?statusLabelEs.red:statusLabelEn.red)}
              </span>
            </div>
            <div style={{fontFamily:F.b,fontSize:12,color:C.slate,marginTop:6,paddingLeft:26,lineHeight:1.5}}>
              {isEs?r.detailEs:r.detailEn}
            </div>
          </div>
        ))}
      </div>

      {/* AI Diagnosis */}
      <div style={{...card,border:`1px solid ${C.blue}33`,marginBottom:20}}>
        <div style={{display:"flex",justifyContent:"space-between",alignItems:"center",marginBottom:12}}>
          <div style={{fontFamily:F.b,fontSize:13,fontWeight:700,color:C.white}}>🤖 {isEs?"Diagnóstico IA":"AI Diagnosis"}</div>
          <button onClick={generateDiagnosis} disabled={diagLoading}
            style={{padding:"6px 14px",borderRadius:8,border:`1px solid ${C.blue}44`,background:`${C.blue}22`,color:C.blue,fontFamily:F.b,fontSize:11,cursor:diagLoading?"not-allowed":"pointer"}}>
            {diagLoading?"⟳ ...":(isEs?"Analizar":"Analyze")}
          </button>
        </div>
        {aiDiag
          ?<div style={{fontFamily:F.b,fontSize:13,color:C.ice,lineHeight:1.8,whiteSpace:"pre-wrap"}}>{aiDiag}</div>
          :<div style={{fontFamily:F.b,fontSize:12,color:C.slate,textAlign:"center",padding:"16px 0"}}>{isEs?"Genera un diagnóstico ejecutivo con IA para saber qué priorizar.":"Generate an AI executive diagnosis to know what to prioritize."}</div>
        }
      </div>

      {/* Approval section — only if score === total */}
      {ready&&<div style={{...card,border:`1px solid ${C.green}44`}}>
        <div style={{fontFamily:F.b,fontSize:11,color:C.green,fontWeight:700,letterSpacing:1,textTransform:"uppercase",marginBottom:16}}>
          🎓 {isEs?"Solicitar aprobación de graduación":"Request graduation approval"}
        </div>

        <div style={{display:"grid",gridTemplateColumns:"1fr 1fr",gap:10,marginBottom:10}}>
          <div>
            <span style={lbl}>{isEs?"Nombre del aprobador":"Approver name"} *</span>
            <input style={inp} value={approverName} onChange={e=>setApproverName(e.target.value)} placeholder={isEs?"ej. Juan Pérez":"e.g. John Smith"}/>
          </div>
          <div>
            <span style={lbl}>{isEs?"Rol del aprobador":"Approver role"} *</span>
            <select style={sel} value={approverRole} onChange={e=>setApproverRole(e.target.value)}>
              <option value="">{isEs?"Selecciona rol":"Select role"}</option>
              {roleOpts.map(r=><option key={r} value={r}>{r}</option>)}
            </select>
          </div>
          <div style={{gridColumn:"1/-1"}}>
            <span style={lbl}>{isEs?"Email del aprobador":"Approver email"} *</span>
            <input type="email" style={inp} value={approverEmail} onChange={e=>setApproverEmail(e.target.value)} placeholder="email@ejemplo.com"/>
          </div>
        </div>

        <button onClick={generateEmail} disabled={!approverName.trim()||!approverRole||!approverEmail.trim()}
          style={{width:"100%",padding:"9px",borderRadius:8,border:`1px solid ${C.blue}44`,background:`${C.blue}22`,color:C.blue,fontFamily:F.b,fontSize:12,cursor:"pointer",marginBottom:12}}>
          📧 {isEs?"Generar email ejecutivo de graduación":"Generate executive graduation email"}
        </button>

        {showEmail&&generatedEmail&&<div style={{background:"rgba(11,21,32,0.6)",border:"1px solid rgba(221,229,245,0.1)",borderRadius:8,padding:"12px",marginBottom:12}}>
          <div style={{display:"flex",justifyContent:"space-between",alignItems:"center",marginBottom:8}}>
            <span style={{fontFamily:F.b,fontSize:10,color:C.slate,fontWeight:700,textTransform:"uppercase",letterSpacing:1}}>{isEs?"Vista previa":"Preview"}</span>
            <button onClick={()=>navigator.clipboard?.writeText(generatedEmail)}
              style={{background:`${C.blue}22`,border:`1px solid ${C.blue}44`,borderRadius:6,color:C.blue,fontFamily:F.b,fontSize:10,padding:"3px 8px",cursor:"pointer"}}>
              {isEs?"Copiar":"Copy"}
            </button>
          </div>
          <pre style={{fontFamily:F.b,fontSize:11,color:C.ice,lineHeight:1.7,whiteSpace:"pre-wrap",margin:0}}>{generatedEmail}</pre>
        </div>}

        <div style={{display:"grid",gridTemplateColumns:"1fr 1fr",gap:10,marginBottom:10}}>
          <div>
            <span style={lbl}>{isEs?"¿Fue aprobado?":"Was it approved?"} *</span>
            <div style={{display:"flex",gap:8}}>
              {[{v:true,l:isEs?"Sí":"Yes",c:C.green},{v:false,l:"No",c:C.red}].map(o=>(
                <button key={String(o.v)} onClick={()=>setApproved(o.v)}
                  style={{flex:1,padding:"8px",borderRadius:8,border:`1px solid ${approved===o.v?o.c:C.slate+"44"}`,background:approved===o.v?`${o.c}22`:"transparent",color:approved===o.v?o.c:C.slate,fontFamily:F.b,fontSize:12,fontWeight:approved===o.v?700:400,cursor:"pointer"}}>
                  {o.l}
                </button>
              ))}
            </div>
          </div>
          <div>
            <span style={lbl}>{isEs?"Fecha de aprobación":"Approval date"} *</span>
            <input type="date" style={inp} value={approvalDate} onChange={e=>setApprovalDate(e.target.value)}/>
          </div>
        </div>

        <div style={{marginBottom:14}}>
          <span style={lbl}>{isEs?"Comentarios del aprobador":"Approver comments"}</span>
          <textarea style={{...inp,resize:"vertical",minHeight:56}} value={approverComments} onChange={e=>setApproverComments(e.target.value)}
            placeholder={isEs?"Observaciones o condiciones del aprobador (opcional)":"Approver observations or conditions (optional)"}/>
        </div>

        {approved===false&&<div style={{background:`${C.amber}11`,border:`1px solid ${C.amber}33`,borderRadius:8,padding:"12px 14px",marginBottom:12,fontFamily:F.b,fontSize:12,color:C.amber,lineHeight:1.6}}>
          ⚠ {isEs?"El aprobador rechazó la graduación. Revisa sus comentarios y ajusta lo necesario antes de volver a intentarlo.":"The approver rejected the graduation. Review their comments and adjust before trying again."}
        </div>}

        <button onClick={graduate} disabled={!canApprove||approved===false}
          style={{width:"100%",padding:"13px",borderRadius:8,border:"none",background:canApprove&&approved===true?C.green:"rgba(46,204,113,0.25)",color:canApprove&&approved===true?C.white:"rgba(255,255,255,0.3)",fontFamily:F.b,fontSize:14,fontWeight:700,cursor:canApprove&&approved===true?"pointer":"not-allowed",transition:"all .2s"}}>
          🎓 {isEs?"Confirmar graduación → Modo Hoshin":"Confirm graduation → Hoshin Mode"}
        </button>
      </div>}

      {/* Not ready message */}
      {!ready&&<div style={{background:`${C.slate}11`,border:"1px solid rgba(221,229,245,0.08)",borderRadius:12,padding:"16px 20px",textAlign:"center"}}>
        <div style={{fontFamily:F.b,fontSize:13,color:C.slate,lineHeight:1.7}}>
          {isEs?`Completa las ${total-score} dimensión(es) pendiente(s) para habilitar la solicitud de graduación.`:`Complete the ${total-score} pending dimension(s) to enable the graduation request.`}
        </div>
      </div>}
    </div>;
  }

  // ── Setup Tab ──
  function SetupST(){
    const industries=isEs?ST_INDUSTRIES_ES:ST_INDUSTRIES_EN;
    const canSave=st.name.trim()&&st.industry&&st.currentPhase;

    return <div>
      <div style={{fontFamily:F.d,fontSize:22,color:C.white,marginBottom:4}}>{isEs?"Configuración inicial":"Initial Setup"}</div>
      <div style={{fontFamily:F.b,fontSize:13,color:C.slate,marginBottom:24,lineHeight:1.6}}>{isEs?"Define el contexto de tu startup para personalizar la experiencia.":"Define your startup context to personalize the experience."}</div>

      {/* Nombre */}
      <div style={card}>
        <div style={{display:"grid",gridTemplateColumns:"1fr 1fr",gap:16}}>
          <div style={{gridColumn:"1/-1"}}>
            <span style={lbl}>{isEs?"Nombre de la startup":"Startup name"} *</span>
            <input style={inp} value={st.name} onChange={e=>setSt(s=>({...s,name:e.target.value}))} placeholder={isEs?"ej. Acme Inc.":"e.g. Acme Inc."}/>
          </div>
          <div style={{gridColumn:"1/-1"}}>
            <span style={lbl}>{isEs?"Industria":"Industry"} *</span>
            <select style={sel} value={st.industry} onChange={e=>setSt(s=>({...s,industry:e.target.value,currentPhase:""}))}>
              <option value="">{isEs?"Selecciona una industria":"Select an industry"}</option>
              {industries.map(i=><option key={i} value={i}>{i}</option>)}
            </select>
          </div>
        </div>
      </div>

      {/* Framework */}
      <div style={card}>
        <span style={lbl}>{isEs?"Framework de trabajo":"Working framework"} *</span>
        <div style={{display:"grid",gridTemplateColumns:"1fr 1fr",gap:8,marginBottom:16}}>
          {Object.entries(ST_FRAMEWORKS).map(([key,fw])=>{
            const selected=st.framework===key;
            return <div key={key}
              onClick={()=>setSt(s=>({...s,framework:key,currentPhase:""}))}
              style={{background:selected?`${C.blue}22`:"rgba(11,21,32,0.4)",border:`1px solid ${selected?C.blue:"rgba(221,229,245,0.1)"}`,borderRadius:8,padding:"10px 12px",cursor:"pointer",transition:"all .15s"}}>
              <div style={{fontFamily:F.b,fontSize:13,fontWeight:700,color:selected?C.blue:C.white,marginBottom:2}}>{isEs?fw.labelEs:fw.labelEn}</div>
              <div style={{fontFamily:F.b,fontSize:11,color:C.slate,lineHeight:1.4}}>{isEs?fw.descEs:fw.descEn}</div>
            </div>;
          })}
        </div>

        {/* Fases del framework */}
        {st.framework!=="custom"&&<>
          <span style={lbl}>{isEs?"Fase actual":"Current phase"} *</span>
          <div style={{display:"flex",flexWrap:"wrap",gap:8}}>
            {(isEs?fw.phasesEs:fw.phasesEn).map(p=>{
              const selected=st.currentPhase===p;
              return <button key={p} onClick={()=>setSt(s=>({...s,currentPhase:p}))}
                style={{background:selected?C.amber:"transparent",border:`1px solid ${selected?C.amber:"rgba(221,229,245,0.2)"}`,borderRadius:20,padding:"5px 14px",fontFamily:F.b,fontSize:12,color:selected?C.navy:C.slate,cursor:"pointer",transition:"all .15s"}}>
                {p}
              </button>;
            })}
          </div>
        </>}

        {/* Framework personalizado */}
        {st.framework==="custom"&&<>
          <span style={lbl}>{isEs?"Define tus fases":"Define your phases"}</span>
          {customPhases.map((p,i)=><div key={i} style={{display:"flex",gap:8,marginBottom:8}}>
            <input style={{...inp,flex:1}} value={p}
              onChange={e=>{const n=[...customPhases];n[i]=e.target.value;setCustomPhases(n);}}
              placeholder={isEs?`Fase ${i+1}`:`Phase ${i+1}`}/>
            {customPhases.length>1&&<button onClick={()=>setCustomPhases(customPhases.filter((_,j)=>j!==i))}
              style={{background:"transparent",border:"1px solid rgba(231,76,60,0.3)",borderRadius:6,color:C.red,padding:"0 10px",cursor:"pointer",fontFamily:F.b,fontSize:13}}>×</button>}
          </div>)}
          <button onClick={()=>setCustomPhases([...customPhases,""])}
            style={{background:"transparent",border:"1px dashed rgba(221,229,245,0.2)",borderRadius:8,color:C.slate,fontFamily:F.b,fontSize:12,padding:"7px 14px",cursor:"pointer",width:"100%",marginBottom:16}}>
            + {isEs?"Agregar fase":"Add phase"}
          </button>
          {customPhases.filter(p=>p.trim()).length>0&&<>
            <span style={lbl}>{isEs?"Fase actual":"Current phase"} *</span>
            <div style={{display:"flex",flexWrap:"wrap",gap:8}}>
              {customPhases.filter(p=>p.trim()).map(p=>{
                const selected=st.currentPhase===p;
                return <button key={p} onClick={()=>setSt(s=>({...s,currentPhase:p}))}
                  style={{background:selected?C.amber:"transparent",border:`1px solid ${selected?C.amber:"rgba(221,229,245,0.2)"}`,borderRadius:20,padding:"5px 14px",fontFamily:F.b,fontSize:12,color:selected?C.navy:C.slate,cursor:"pointer",transition:"all .15s"}}>
                  {p}
                </button>;
              })}
            </div>
          </>}
        </>}
      </div>

      {/* Estimación */}
      <div style={card}>
        <span style={lbl}>{isEs?"Tipo de estimación para sprints":"Sprint estimation type"}</span>
        <div style={{display:"flex",gap:8}}>
          {ST_ESTIMATION.map(e=>{
            const selected=st.estimation===e.id;
            return <button key={e.id} onClick={()=>setSt(s=>({...s,estimation:e.id}))}
              style={{flex:1,background:selected?`${C.blue}22`:"transparent",border:`1px solid ${selected?C.blue:"rgba(221,229,245,0.15)"}`,borderRadius:8,padding:"10px",fontFamily:F.b,fontSize:12,color:selected?C.blue:C.slate,cursor:"pointer",transition:"all .15s"}}>
              {isEs?e.labelEs:e.labelEn}
            </button>;
          })}
        </div>
      </div>

      {/* Summary badge si hay fase seleccionada */}
      {st.name&&st.industry&&st.currentPhase&&<div style={{background:`${C.green}11`,border:`1px solid ${C.green}33`,borderRadius:10,padding:"12px 16px",marginBottom:16,display:"flex",alignItems:"center",gap:10}}>
        <span style={{fontSize:16}}>✓</span>
        <div style={{fontFamily:F.b,fontSize:13,color:C.green,lineHeight:1.5}}>
          <strong>{st.name}</strong> · {st.industry} · {isEs?ST_FRAMEWORKS[st.framework].labelEs:ST_FRAMEWORKS[st.framework].labelEn} → {st.currentPhase}
        </div>
      </div>}

      <button onClick={saveSetup} disabled={!canSave}
        style={{width:"100%",padding:"12px",borderRadius:8,border:"none",background:canSave?C.blue:"rgba(59,125,216,0.25)",color:canSave?C.white:"rgba(255,255,255,0.3)",fontFamily:F.b,fontSize:14,fontWeight:600,cursor:canSave?"pointer":"not-allowed",transition:"all .2s"}}>
        {saved?(isEs?"✓ Guardado":"✓ Saved"):(isEs?"Guardar y continuar →":"Save and continue →")}
      </button>
    </div>;
  }

  return <div style={{minHeight:"100vh",background:C.navy,backgroundImage:`radial-gradient(ellipse at 20% 20%,rgba(59,125,216,0.1) 0%,transparent 50%),radial-gradient(ellipse at 80% 80%,rgba(232,168,56,0.07) 0%,transparent 50%)`,fontFamily:F.b,color:C.white}}>

    {/* Header */}
    <div style={{background:"rgba(11,21,32,0.92)",backdropFilter:"blur(20px)",borderBottom:"1px solid rgba(221,229,245,0.07)",padding:"0 28px",position:"sticky",top:0,zIndex:100}}>
      <div style={{maxWidth:1100,margin:"0 auto",display:"flex",alignItems:"center",justifyContent:"space-between",height:60}}>
        <div style={{display:"flex",alignItems:"center",gap:12}}>
          <div style={{width:32,height:32,borderRadius:8,background:`linear-gradient(135deg,${C.amber},${C.blue})`,display:"flex",alignItems:"center",justifyContent:"center",fontSize:16}}>🚀</div>
          <div>
            <div style={{fontFamily:F.d,fontSize:16,color:C.white,letterSpacing:.5}}>HoshinOS <span style={{color:C.amber,fontSize:12}}>/ Startup Mode</span></div>
            <div style={{fontFamily:F.b,fontSize:10,color:C.slate,letterSpacing:1,textTransform:"uppercase"}}>{st.name||"Nueva startup"}</div>
          </div>
        </div>
        <div style={{display:"flex",alignItems:"center",gap:10}}>
          {st.currentPhase&&<span style={{background:`${C.amber}22`,color:C.amber,border:`1px solid ${C.amber}44`,borderRadius:20,padding:"3px 10px",fontFamily:F.b,fontSize:11,fontWeight:700}}>{st.currentPhase}</span>}
          <button onClick={onExit} style={{background:"transparent",border:"1px solid rgba(221,229,245,0.15)",borderRadius:8,color:C.slate,fontFamily:F.b,fontSize:11,padding:"5px 12px",cursor:"pointer"}}>
            ← {isEs?"Inicio":"Home"}
          </button>
        </div>
      </div>
    </div>

    {/* Tabs */}
    <div style={{maxWidth:1100,margin:"0 auto",padding:"24px 28px"}}>
      <div style={{display:"flex",gap:3,marginBottom:24,background:"rgba(11,21,32,0.5)",borderRadius:12,padding:5,border:"1px solid rgba(221,229,245,0.07)",overflowX:"auto"}}>
        {ST_TABS.map(t=>{
          const isU=unlocked[t.id];
          const isCur=tab===t.id;
          return <button key={t.id} onClick={()=>isU&&setTab(t.id)}
            style={{flex:1,minWidth:80,padding:"7px 6px",borderRadius:8,border:"none",
              background:isCur?`linear-gradient(135deg,${C.amber}33,${C.amber}11)`:"transparent",
              borderBottom:isCur?`2px solid ${C.amber}`:"2px solid transparent",
              color:isCur?C.white:isU?C.slate:"rgba(255,255,255,0.18)",
              fontFamily:F.b,fontSize:11,fontWeight:isCur?700:400,
              cursor:isU?"pointer":"not-allowed",transition:"all .2s",
              display:"flex",alignItems:"center",justifyContent:"center",gap:4,whiteSpace:"nowrap"}}>
            <span style={{fontSize:13}}>{isU?t.icon:"🔒"}</span>
            <span>{isEs?t.labelEs:t.labelEn}</span>
          </button>;
        })}
      </div>

      {/* Tab content */}
      {tab==="setup"      && <SetupST/>}
      {tab==="problem"    && <ProblemFrameTab/>}
      {tab==="solution"   && <SolutionFrameTab/>}
      {tab==="northstar"  && <NorthStarTab/>}
      {tab==="hypotheses" && <HypothesesTab sharedHyps={sharedHyps} setSharedHyps={setSharedHyps}/>}
      {tab==="sprints"    && <SprintsTab sharedSprints={sharedSprints} setSharedSprints={setSharedSprints}/>}
      {tab==="pivotlog"   && <PivotLogTab sharedPivots={sharedPivots} setSharedPivots={setSharedPivots}/>}
      {tab==="graduation" && <GraduationTab problem={problem} solution={solution} sprints={sharedSprints} pivots={sharedPivots} hyps={sharedHyps}/>}
    </div>
  </div>;
}

// ── WELCOME SCREEN ────────────────────────────────────────────────────────────
const WL = {
  es:{
    sub:"Plataforma de Automatización Estratégica",
    step0lbl:"Paso 1 de 2", step0ttl:"¿Qué tipo de organización eres?",
    step0sub:"Esto nos ayuda a mostrarte el flujo correcto desde el inicio.",
    estab:"Empresa establecida", estabDesc:"Tenemos operación activa, procesos definidos y queremos alinear estrategia con ejecución.",
    startup:"Startup", startupDesc:"Estamos en etapa de validación o crecimiento temprano. Nuestras prioridades cambian rápido.",
    step1lbl:"Paso 2 de 2", step1ttl:"¿Cómo quieres comenzar?",
    step1sub:"Puedes cambiar de modo en cualquier momento desde la app.",
    wizard:"Modo asistido", wizardDesc:"Un wizard paso a paso te guía desde el True North hasta tus iniciativas. Ideal si es tu primer ciclo Hoshin.",
    expert:"Modo experto", expertDesc:"Acceso directo a todos los módulos. Para quienes ya conocen Hoshin Kanri y quieren ir al grano.",
    startupMode:"Modo startup", startupModeDesc:"North Star, hipótesis, sprints y pivot log. Cuando tu empresa madure, migras al ciclo Hoshin completo.",
    rec:"Recomendado", launch:"Comenzar →", back:"← Atrás",
  },
  en:{
    sub:"Strategy Automation Platform",
    step0lbl:"Step 1 of 2", step0ttl:"What type of organization are you?",
    step0sub:"This helps us show you the right flow from the start.",
    estab:"Established company", estabDesc:"We have active operations, defined processes, and want to align strategy with execution.",
    startup:"Startup", startupDesc:"We're in validation or early growth stage. Our priorities shift fast.",
    step1lbl:"Step 2 of 2", step1ttl:"How do you want to start?",
    step1sub:"You can switch modes at any time from inside the app.",
    wizard:"Guided mode", wizardDesc:"A step-by-step wizard guides you from True North to your initiatives. Best for first-time Hoshin cycles.",
    expert:"Expert mode", expertDesc:"Direct access to all modules. For those who already know Hoshin Kanri and want to dive straight in.",
    startupMode:"Startup mode", startupModeDesc:"North Star, hypotheses, sprints and pivot log. When your company matures, migrate to the full Hoshin cycle.",
    rec:"Recommended", launch:"Get started →", back:"← Back",
  },
};

function WelcomeScreen({lang, setLang, onSelect}){
  const[step,setStep]=useState(0);
  const[org,setOrg]=useState(null);   // "established" | "startup"
  const[mode,setMode]=useState(null); // "wizard" | "expert" | "startup"
  const w=WL[lang];

  const cardStyle=(selected)=>({
    background:"rgba(11,21,32,0.6)",
    border:`1px solid ${selected?C.blue:"rgba(221,229,245,0.12)"}`,
    borderRadius:12, padding:"16px 18px", cursor:"pointer",
    marginBottom:10, display:"flex", alignItems:"flex-start", gap:14,
    transition:"border-color .15s",
  });
  const iconBox=(bg)=>({
    width:38,height:38,borderRadius:8,background:bg,
    display:"flex",alignItems:"center",justifyContent:"center",
    fontSize:18,flexShrink:0,marginTop:1,
  });
  const btnPrimary=(enabled)=>({
    width:"100%",padding:"11px",borderRadius:8,border:"none",
    background:enabled?C.blue:"rgba(59,125,216,0.25)",
    color:enabled?C.white:"rgba(255,255,255,0.3)",
    fontFamily:F.b,fontSize:14,fontWeight:600,
    cursor:enabled?"pointer":"not-allowed",marginTop:16,transition:"all .2s",
  });
  const btnGhost={padding:"11px 18px",borderRadius:8,border:"1px solid rgba(221,229,245,0.15)",background:"transparent",color:C.slate,fontFamily:F.b,fontSize:14,cursor:"pointer"};
  const dots=[0,1].map(i=>(
    <div key={i} style={{width:6,height:6,borderRadius:"50%",background:step>=i?C.blue:"rgba(221,229,245,0.2)"}}/>
  ));

  function launch(){
    const finalMode = org==="startup"?"startup":mode;
    onSelect({org, mode:finalMode, lang});
  }

  return <div style={{minHeight:"100vh",background:C.navy,backgroundImage:`radial-gradient(ellipse at 30% 20%,rgba(59,125,216,0.12) 0%,transparent 55%),radial-gradient(ellipse at 75% 80%,rgba(232,168,56,0.08) 0%,transparent 50%)`,display:"flex",flexDirection:"column",alignItems:"center",justifyContent:"center",padding:"24px 16px"}}>
    <div style={{width:"100%",maxWidth:520}}>

      {/* Header */}
      <div style={{display:"flex",alignItems:"center",justifyContent:"space-between",marginBottom:40}}>
        <div style={{display:"flex",alignItems:"center",gap:10}}>
          <div style={{width:34,height:34,borderRadius:8,background:`linear-gradient(135deg,${C.blue},${C.amber})`,display:"flex",alignItems:"center",justifyContent:"center",fontSize:17}}>🧭</div>
          <div>
            <div style={{fontFamily:F.d,fontSize:17,color:C.white,letterSpacing:.5}}>HoshinOS</div>
            <div style={{fontFamily:F.b,fontSize:10,color:C.slate,letterSpacing:1,textTransform:"uppercase"}}>{w.sub}</div>
          </div>
        </div>
        <LangToggle lang={lang} setLang={setLang}/>
      </div>

      {/* Step dots */}
      <div style={{display:"flex",gap:6,marginBottom:28}}>{dots}</div>

      {/* ── STEP 0: Tipo de organización ── */}
      {step===0&&<>
        <div style={{fontFamily:F.b,fontSize:10,color:C.slate,letterSpacing:1,textTransform:"uppercase",marginBottom:6}}>{w.step0lbl}</div>
        <div style={{fontFamily:F.d,fontSize:22,color:C.white,marginBottom:4}}>{w.step0ttl}</div>
        <div style={{fontFamily:F.b,fontSize:13,color:C.slate,marginBottom:24,lineHeight:1.6}}>{w.step0sub}</div>

        <div style={cardStyle(org==="established")} onClick={()=>setOrg("established")}>
          <div style={iconBox("rgba(59,125,216,0.2)")}>🏢</div>
          <div>
            <div style={{fontFamily:F.b,fontSize:15,fontWeight:700,color:C.white,marginBottom:3}}>{w.estab}</div>
            <div style={{fontFamily:F.b,fontSize:13,color:C.slate,lineHeight:1.5}}>{w.estabDesc}</div>
          </div>
        </div>

        <div style={cardStyle(org==="startup")} onClick={()=>setOrg("startup")}>
          <div style={iconBox("rgba(232,168,56,0.2)")}>🚀</div>
          <div>
            <div style={{fontFamily:F.b,fontSize:15,fontWeight:700,color:C.white,marginBottom:3}}>{w.startup}</div>
            <div style={{fontFamily:F.b,fontSize:13,color:C.slate,lineHeight:1.5}}>{w.startupDesc}</div>
          </div>
        </div>

        <button style={btnPrimary(!!org)} disabled={!org} onClick={()=>{
          if(org==="startup"){ onSelect({org:"startup",mode:"startup",lang}); }
          else { setMode(null); setStep(1); }
        }}>
          {w.launch.replace("→","").trim()} →
        </button>
      </>}

      {/* ── STEP 1: Modo (solo para empresa establecida; startup va directo) ── */}
      {step===1&&<>
        <div style={{fontFamily:F.b,fontSize:10,color:C.slate,letterSpacing:1,textTransform:"uppercase",marginBottom:6}}>{w.step1lbl}</div>
        <div style={{fontFamily:F.d,fontSize:22,color:C.white,marginBottom:4}}>{w.step1ttl}</div>
        <div style={{fontFamily:F.b,fontSize:13,color:C.slate,marginBottom:24,lineHeight:1.6}}>{w.step1sub}</div>

        {org==="established"&&<>
          <div style={cardStyle(mode==="wizard")} onClick={()=>setMode("wizard")}>
            <div style={iconBox("rgba(59,125,216,0.2)")}>🧭</div>
            <div>
              <div style={{fontFamily:F.b,fontSize:15,fontWeight:700,color:C.white,marginBottom:3}}>
                {w.wizard}
                <span style={{background:`${C.blue}33`,color:C.blue,border:`1px solid ${C.blue}55`,borderRadius:4,padding:"1px 7px",fontFamily:F.b,fontSize:10,fontWeight:700,marginLeft:8}}>{w.rec}</span>
              </div>
              <div style={{fontFamily:F.b,fontSize:13,color:C.slate,lineHeight:1.5}}>{w.wizardDesc}</div>
            </div>
          </div>

          <div style={cardStyle(mode==="expert")} onClick={()=>setMode("expert")}>
            <div style={iconBox("rgba(221,229,245,0.1)")}>🎓</div>
            <div>
              <div style={{fontFamily:F.b,fontSize:15,fontWeight:700,color:C.white,marginBottom:3}}>{w.expert}</div>
              <div style={{fontFamily:F.b,fontSize:13,color:C.slate,lineHeight:1.5}}>{w.expertDesc}</div>
            </div>
          </div>
        </>}

        {org==="startup"&&<>
          <div style={{...cardStyle(true),cursor:"default"}}>
            <div style={iconBox("rgba(232,168,56,0.2)")}>🚀</div>
            <div>
              <div style={{fontFamily:F.b,fontSize:15,fontWeight:700,color:C.white,marginBottom:3}}>{w.startupMode}</div>
              <div style={{fontFamily:F.b,fontSize:13,color:C.slate,lineHeight:1.5}}>{w.startupModeDesc}</div>
            </div>
          </div>
        </>}

        <div style={{display:"flex",gap:8,marginTop:16}}>
          <button style={btnGhost} onClick={()=>{setStep(0);setMode(null);}}>← {w.back.replace("←","").trim()}</button>
          <button style={{...btnPrimary(org==="startup"||!!mode),flex:1,marginTop:0}} disabled={org!=="startup"&&!mode} onClick={launch}>
            {w.launch}
          </button>
        </div>
      </>}

    </div>
  </div>;
}

// ── MAIN ──────────────────────────────────────────────────────────────────────
export default function HoshinApp(){
  const[lang,setLang]=useState("es");
  const[screen,setScreen]=useState("welcome"); // "welcome" | "wizard" | "expert" | "startup" | "app"
  const[tab,setTab]=useState("setup");
  const[data,setData]=useState({company:"",vision:"",industry:"",mission:"",context:"",trueNorth:null,tree:[],catchball:{},kanban:{},feedback:{},sessions:[]});
  const t=LANG[lang];
  const unlocked=getUnlocked(data);
  function go(id){if(unlocked[id])setTab(id);}

  function handleWelcomeSelect({org, mode, lang:selectedLang}){
    setLang(selectedLang);
    if(mode==="wizard")  { setScreen("wizard"); }
    if(mode==="expert")  { setScreen("app"); setTab("setup"); }
    if(mode==="startup") { setScreen("startup"); }
  }

  function completeWizard(wizardData){
    setData(d=>({...d,...wizardData}));
    setScreen("app");
    setTab("setup");
  }

  // ── Welcome screen ──
  if(screen==="welcome") return <WelcomeScreen lang={lang} setLang={setLang} onSelect={handleWelcomeSelect}/>;

  // ── Guided wizard screen ──
  if(screen==="wizard") return <TrueNorthWizard lang={lang} onComplete={completeWizard}/>;

  // ── Startup screen ──
  if(screen==="startup") return <StartupMode lang={lang} onExit={()=>setScreen("welcome")}/>;

  // ── App screen (established: expert or post-wizard) ──
  return <div style={{minHeight:"100vh",background:C.navy,backgroundImage:`radial-gradient(ellipse at 20% 20%,rgba(59,125,216,0.1) 0%,transparent 50%),radial-gradient(ellipse at 80% 80%,rgba(232,168,56,0.07) 0%,transparent 50%)`,fontFamily:F.b,color:C.white}}>
    <div style={{background:"rgba(11,21,32,0.92)",backdropFilter:"blur(20px)",borderBottom:"1px solid rgba(221,229,245,0.07)",padding:"0 28px",position:"sticky",top:0,zIndex:100}}>
      <div style={{maxWidth:1100,margin:"0 auto",display:"flex",alignItems:"center",justifyContent:"space-between",height:60}}>
        <div style={{display:"flex",alignItems:"center",gap:12}}>
          <div style={{width:32,height:32,borderRadius:8,background:`linear-gradient(135deg,${C.blue},${C.amber})`,display:"flex",alignItems:"center",justifyContent:"center",fontSize:16}}>🧭</div>
          <div><div style={{fontFamily:F.d,fontSize:16,color:C.white,letterSpacing:.5}}>HoshinOS</div><div style={{fontFamily:F.b,fontSize:10,color:C.slate,letterSpacing:1,textTransform:"uppercase"}}>{t.appSub}</div></div>
        </div>
        <div style={{display:"flex",alignItems:"center",gap:10}}>
          {data.company&&<span style={{color:C.slate,fontFamily:F.b,fontSize:13}}>{data.company}</span>}
          <Badge color={C.green} label={t.active}/>
          <button onClick={()=>setScreen("wizard")} title="True North" style={{background:"transparent",border:"1px solid rgba(221,229,245,0.15)",borderRadius:8,color:C.slate,fontFamily:F.b,fontSize:11,padding:"5px 12px",cursor:"pointer"}}>🧭 True North</button>
          <button onClick={()=>setScreen("welcome")} style={{background:"transparent",border:"1px solid rgba(221,229,245,0.1)",borderRadius:8,color:C.slate,fontFamily:F.b,fontSize:11,padding:"5px 10px",cursor:"pointer"}} title={lang==="es"?"Cambiar modo":"Switch mode"}>⚙️</button>
          <LangToggle lang={lang} setLang={setLang}/>
        </div>
      </div>
    </div>

    <div style={{maxWidth:1100,margin:"0 auto",padding:"24px 28px"}}>
      <ProgressBar unlocked={unlocked} tab={tab} setTab={go} t={t}/>
      <div style={{display:"flex",gap:4,marginBottom:24,background:"rgba(11,21,32,0.5)",borderRadius:12,padding:6,border:"1px solid rgba(221,229,245,0.07)"}}>
        {TAB_IDS.map((id,i)=>{const isU=unlocked[id];const isCur=tab===id;return <button key={id} onClick={()=>go(id)} title={!isU?t.lockedMsg?.[id]||"":t.tabs[i]} style={{flex:1,padding:"7px 8px",borderRadius:8,border:"none",background:isCur?`linear-gradient(135deg,${C.blue}33,${C.blue}11)`:"transparent",borderBottom:isCur?`2px solid ${C.blue}`:"2px solid transparent",color:isCur?C.white:isU?C.slate:"rgba(255,255,255,0.18)",fontFamily:F.b,fontSize:11,fontWeight:isCur?700:400,cursor:isU?"pointer":"not-allowed",transition:"all .2s",display:"flex",alignItems:"center",justifyContent:"center",gap:4}}><span>{isU?TAB_ICONS[i]:"🔒"}</span><span>{t.tabs[i]}</span></button>;})}
      </div>

      {tab==="setup"    &&<SetupTab    data={data} setData={setData} t={t} setTab={go} lang={lang}/>}
      {tab==="strategy" &&(unlocked.strategy ?<StrategyTab data={data} setData={setData} t={t} setTab={go} lang={lang}/>:<LockedScreen tabId="strategy" t={t} setTab={go}/>)}
      {tab==="xmatrix"  &&(unlocked.xmatrix  ?<XMatrixTab  data={data} t={t} setTab={go} lang={lang}/>:<LockedScreen tabId="xmatrix" t={t} setTab={go}/>)}
      {tab==="catchball"&&(unlocked.catchball ?<CatchballTab data={data} setData={setData} t={t} setTab={go} lang={lang}/>:<LockedScreen tabId="catchball" t={t} setTab={go}/>)}
      {tab==="kpis"     &&(unlocked.kpis     ?<KPIsTab     data={data} setData={setData} t={t} setTab={go} lang={lang}/>:<LockedScreen tabId="kpis" t={t} setTab={go}/>)}
      {tab==="review"   &&(unlocked.review   ?<ReviewTab   data={data} setData={setData} t={t} lang={lang}/>:<LockedScreen tabId="review" t={t} setTab={go}/>)}
      {tab==="steering" &&(unlocked.steering ?<SteeringTab data={data} setData={setData} t={t} lang={lang}/>:<LockedScreen tabId="steering" t={t} setTab={go}/>)}
    </div>
  </div>;
}
