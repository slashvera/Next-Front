import {
  UMBRAL_APROBACION,
  fmtNota,
  fmtPromedio,
  generoKey as rawGeneroKey,
  isActiva,
  nombreCompleto,
  promedio,
  resultadoToken,
  toNumber,
} from "./format";

/* ======================= Índices y filtros */

export function indexNotas(notas = []) {
  const mapa = new Map();
  notas.forEach((nota) => mapa.set(Number(nota.id_matricula), nota));
  return mapa;
}

export function indexTutores(tutores = []) {
  const mapa = new Map();
  tutores.forEach((tutor) => mapa.set(Number(tutor.id_tutor), tutor));
  return mapa;
}

export function yearsDisponibles(cursos = [], matriculas = []) {
  const valores = new Set();
  cursos.forEach((curso) => {
    if (curso.year_curso) valores.add(String(curso.year_curso));
  });
  matriculas.forEach((matricula) => {
    if (matricula.curso_year) valores.add(String(matricula.curso_year));
  });
  return [...valores].sort((a, b) => Number(b) - Number(a));
}

export function filtrarMatriculas(
  matriculas = [],
  { year = "", semestre = "", cursoId = "", estado = "" } = {}
) {
  return matriculas.filter((matricula) => {
    if (year && String(matricula.curso_year) !== String(year)) return false;
    if (semestre && String(matricula.semestre) !== String(semestre)) return false;
    if (cursoId && String(matricula.id_curso) !== String(cursoId)) return false;
    if (estado && String(matricula.estado).toUpperCase() !== String(estado).toUpperCase()) {
      return false;
    }
    return true;
  });
}

function promedioMatriculas(matriculas, notasPorMatricula) {
  const valores = matriculas
    .map((matricula) => notasPorMatricula.get(Number(matricula.id_matricula))?.promedio)
    .map(toNumber)
    .filter((valor) => valor !== null);
  return promedio(valores);
}

function conteoAprobacion(matriculas, notasPorMatricula) {
  let aprobados = 0;
  let reprobados = 0;
  let sinNota = 0;

  matriculas.forEach((matricula) => {
    const valor = toNumber(notasPorMatricula.get(Number(matricula.id_matricula))?.promedio);
    if (valor === null) sinNota += 1;
    else if (valor >= UMBRAL_APROBACION) aprobados += 1;
    else reprobados += 1;
  });

  return { aprobados, reprobados, sinNota };
}

/* ======================= Dashboard */

const DEFAULT_STATUS = {
  activa: "Activas",
  inactiva: "Inactivas",
  aprobado: "Aprobados",
  reprobado: "Reprobados",
  sinNota: "Sin nota",
};

export function buildDashboard(
  { estudiantes = [], cursos = [], tutores = [], matriculas = [], notas = [], usuarios = [] },
  labels = {}
) {
  const status = { ...DEFAULT_STATUS, ...(labels.status || {}) };
  const genderLabel =
    labels.genderLabel || ((key) => (key === "unknown" ? "Sin dato" : key));
  const months = labels.months || [
    "ene", "feb", "mar", "abr", "may", "jun", "jul", "ago", "sep", "oct", "nov", "dic",
  ];

  const notasPorMatricula = indexNotas(notas);
  const activas = matriculas.filter(isActiva);
  const evaluadas = activas.filter(
    (matricula) =>
      toNumber(notasPorMatricula.get(Number(matricula.id_matricula))?.promedio) !== null
  );

  const valores = evaluadas.map((matricula) =>
    toNumber(notasPorMatricula.get(Number(matricula.id_matricula))?.promedio)
  );
  const { aprobados, reprobados, sinNota } = conteoAprobacion(activas, notasPorMatricula);

  const cursosOrdenados = cursos
    .map((curso) => {
      const delCurso = activas.filter(
        (matricula) => Number(matricula.id_curso) === Number(curso.id_curso)
      );
      return {
        id: curso.id_curso,
        label: curso.codigo_curso
          ? `${curso.codigo_curso} · ${curso.nombre_curso}`
          : curso.nombre_curso,
        shortLabel: curso.codigo_curso || curso.nombre_curso,
        value: delCurso.length,
        evaluados: delCurso.filter(
          (matricula) =>
            toNumber(notasPorMatricula.get(Number(matricula.id_matricula))?.promedio) !== null
        ).length,
        promedio: promedioMatriculas(delCurso, notasPorMatricula),
      };
    })
    .sort((a, b) => b.value - a.value);

  const matriculaPorCurso = cursosOrdenados
    .filter((curso) => curso.value > 0)
    .slice(0, 6)
    .map((curso) => ({ id: curso.id, label: curso.label, value: curso.value }));

  const cursosConMatriculas = cursosOrdenados.filter((curso) => curso.value > 0).length;

  const promediosPorCurso = cursosOrdenados
    .filter((curso) => curso.evaluados > 0)
    .sort((a, b) => Number(b.promedio) - Number(a.promedio))
    .slice(0, 8)
    .map((curso) => ({
      id: curso.id,
      label: curso.shortLabel,
      value: Number(curso.promedio.toFixed(1)),
      color: curso.promedio >= UMBRAL_APROBACION ? "bg-emerald-500" : "bg-rose-500",
    }));

  const meses = new Map();
  matriculas.forEach((matricula) => {
    if (!matricula.fecha_matricula) return;
    const fecha = new Date(matricula.fecha_matricula);
    if (Number.isNaN(fecha.getTime())) return;
    const clave = `${fecha.getFullYear()}-${String(fecha.getMonth() + 1).padStart(2, "0")}`;
    meses.set(clave, (meses.get(clave) || 0) + 1);
  });

  const matriculaPorMes = [...meses.entries()]
    .sort(([a], [b]) => a.localeCompare(b))
    .slice(-6)
    .map(([clave, cantidad]) => {
      const [year, month] = clave.split("-");
      return {
        id: clave,
        label: `${months[Number(month) - 1]} ${year.slice(2)}`,
        value: cantidad,
      };
    });

  const generos = new Map();
  estudiantes.forEach((estudiante) => {
    const clave = rawGeneroKey(estudiante);
    generos.set(clave, (generos.get(clave) || 0) + 1);
  });

  const generoData = [...generos.entries()]
    .sort((a, b) => b[1] - a[1])
    .map(([key, value], index) => ({
      label: genderLabel(key),
      value,
      color: ["#2563eb", "#f43f5e", "#8b5cf6", "#10b981"][index % 4],
    }));

  const enRiesgo = activas
    .map((matricula) => {
      const valor = toNumber(notasPorMatricula.get(Number(matricula.id_matricula))?.promedio);
      if (valor === null || valor >= UMBRAL_APROBACION) return null;
      return {
        id_matricula: matricula.id_matricula,
        estudiante: `${matricula.estudiante_nombre || ""} ${
          matricula.estudiante_apellido || ""
        }`.trim(),
        curso: matricula.nombre_curso,
        codigo: matricula.curso_codigo,
        promedio: valor,
      };
    })
    .filter(Boolean)
    .sort((a, b) => a.promedio - b.promedio);

  return {
    kpis: {
      estudiantes: estudiantes.length,
      estudiantesActivos: estudiantes.filter((estudiante) => estudiante.is_active).length,
      tutores: tutores.length,
      tutoresActivos: tutores.filter((tutor) => tutor.is_active).length,
      cursos: cursos.length,
      cursosConMatriculas,
      matriculasActivas: activas.length,
      matriculasTotal: matriculas.length,
      usuarios: usuarios.length,
      promedioGeneral: promedio(valores),
      aprobados,
      reprobados,
      sinNota,
      evaluadas: evaluadas.length,
      enRiesgo: enRiesgo.length,
    },
    matriculaPorCurso,
    matriculaPorMes,
    promediosPorCurso,
    estadoMatriculas: [
      { label: status.activa, value: activas.length, color: "#10b981" },
      {
        label: status.inactiva,
        value: Math.max(matriculas.length - activas.length, 0),
        color: "#f43f5e",
      },
    ],
    aprobacion: [
      { label: status.aprobado, value: aprobados, color: "#10b981" },
      { label: status.reprobado, value: reprobados, color: "#f43f5e" },
      { label: status.sinNota, value: sinNota, color: "#cbd5e1" },
    ],
    genero: generoData,
    enRiesgo,
  };
}

/* ======================= Documentos imprimibles */

export const DOCUMENTOS = [
  {
    id: "lista-estudiantes",
    icono: "users",
    filtros: ["year", "semestre", "conMatricula", "estadoEstudiante"],
  },
  {
    id: "roster-curso",
    icono: "list",
    requiereCurso: true,
    filtros: ["curso", "year", "semestre"],
  },
  {
    id: "acta-curso",
    icono: "clipboard",
    requiereCurso: true,
    filtros: ["curso", "year", "semestre"],
  },
  {
    id: "matriculas-periodo",
    icono: "calendar",
    filtros: ["year", "semestre", "curso", "estado"],
  },
  {
    id: "tutores-carga",
    icono: "teacher",
    filtros: ["year", "estadoTutor"],
  },
  {
    id: "rendimiento-curso",
    icono: "chart",
    filtros: ["year"],
  },
];

function baseDocumento(id, filtros, curso) {
  return {
    id,
    filtros,
    periodo: {
      year: filtros.year || "",
      semestre: filtros.semestre || "",
      curso: curso || null,
    },
    columnas: [],
    filas: [],
    resumen: [],
    curso: curso || null,
  };
}

export function buildListaEstudiantes({ estudiantes = [], matriculas = [] }, filtros = {}) {
  const delPeriodo = filtrarMatriculas(matriculas, {
    year: filtros.year,
    semestre: filtros.semestre,
  });
  const soloActivos = filtros.estadoEstudiante !== "todos";
  const soloConMatricula = filtros.conMatricula === "si";

  const filas = estudiantes
    .filter((estudiante) => (soloActivos ? estudiante.is_active : true))
    .map((estudiante) => {
      const activas = delPeriodo.filter(
        (matricula) =>
          Number(matricula.id_std) === Number(estudiante.id_std) && isActiva(matricula)
      );
      return {
        id_std: estudiante.id_std,
        nombre: nombreCompleto(estudiante),
        correo: estudiante.correo_std || "—",
        ciudad: estudiante.city_std || "—",
        generoKey: rawGeneroKey(estudiante),
        estado: estudiante.is_active ? "activo" : "inactivo",
        matriculasActivas: activas.length,
        activo: Boolean(estudiante.is_active),
      };
    })
    .filter((fila) => (soloConMatricula ? fila.matriculasActivas > 0 : true))
    .sort((a, b) => a.nombre.localeCompare(b.nombre, "es"));

  const documento = baseDocumento("lista-estudiantes", filtros);
  documento.columnas = [
    { key: "numero", labelKey: "reports.columns.numero", align: "center", width: "5%" },
    { key: "id_std", labelKey: "reports.columns.id_std", align: "left", width: "6%" },
    { key: "nombre", labelKey: "reports.columns.nombre", align: "left", width: "20%" },
    { key: "correo", labelKey: "reports.columns.correo", align: "left", width: "24%" },
    { key: "ciudad", labelKey: "reports.columns.ciudad", align: "left", width: "12%" },
    { key: "generoKey", labelKey: "reports.columns.genero", align: "left", width: "10%" },
    { key: "estado", labelKey: "reports.columns.estado", align: "center", width: "11%" },
    {
      key: "matriculasActivas",
      labelKey: "reports.columns.matriculasActivas",
      align: "center",
      numeric: true,
      width: "12%",
    },
  ];
  documento.filas = filas.map((fila, index) => ({ ...fila, numero: index + 1 }));
  documento.resumen = [
    { labelKey: "reports.summary.listed", value: filas.length },
    { labelKey: "reports.summary.active", value: filas.filter((fila) => fila.activo).length },
    { labelKey: "reports.summary.inactive", value: filas.filter((fila) => !fila.activo).length },
  ];
  return documento;
}

function cursoSeleccionado(cursos, filtros) {
  return cursos.find((curso) => String(curso.id_curso) === String(filtros.cursoId)) || null;
}

function matriculasDelCurso(matriculas, curso, filtros) {
  if (!curso) return [];
  return filtrarMatriculas(matriculas, {
    cursoId: curso.id_curso,
    year: filtros.year,
    semestre: filtros.semestre,
  }).filter(isActiva);
}

export function buildRoster({ cursos = [], matriculas = [], notas = [] }, filtros = {}) {
  const curso = cursoSeleccionado(cursos, filtros);
  const notasPorMatricula = indexNotas(notas);
  const inscritas = matriculasDelCurso(matriculas, curso, filtros);

  const filas = inscritas
    .map((matricula) => {
      const valor = toNumber(notasPorMatricula.get(Number(matricula.id_matricula))?.promedio);
      return {
        nombre: `${matricula.estudiante_nombre || ""} ${
          matricula.estudiante_apellido || ""
        }`.trim(),
        correo: matricula.estudiante_correo || "—",
        semestre: matricula.semestre,
        promedio: fmtNota(valor),
        resultado: resultadoToken(valor),
        aprobado: valor !== null ? valor >= UMBRAL_APROBACION : null,
      };
    })
    .sort((a, b) => a.nombre.localeCompare(b.nombre, "es"));

  const documento = baseDocumento("roster-curso", filtros, curso);
  documento.columnas = [
    { key: "numero", labelKey: "reports.columns.numero", align: "center", width: "6%" },
    { key: "nombre", labelKey: "reports.columns.nombre", align: "left", width: "28%" },
    { key: "correo", labelKey: "reports.columns.correo", align: "left", width: "30%" },
    { key: "semestre", labelKey: "reports.columns.semestre", align: "center", width: "10%" },
    { key: "promedio", labelKey: "reports.columns.promedio", align: "center", numeric: true, width: "10%" },
    { key: "resultado", labelKey: "reports.columns.resultado", align: "center", width: "16%" },
  ];
  documento.filas = filas.map((fila, index) => ({ ...fila, numero: index + 1 }));
  documento.resumen = [
    { labelKey: "reports.summary.enrolled", value: filas.length },
    {
      labelKey: "reports.summary.withGrade",
      value: filas.filter((fila) => fila.promedio !== "—").length,
    },
    {
      labelKey: "reports.summary.courseAverage",
      value: fmtNota(promedio(filas.map((fila) => (fila.promedio === "—" ? null : fila.promedio)))),
    },
  ];
  return documento;
}

export function buildActa(
  { cursos = [], tutores = [], matriculas = [], notas = [] },
  filtros = {}
) {
  const curso = cursoSeleccionado(cursos, filtros);
  const notasPorMatricula = indexNotas(notas);
  const tutoresPorId = indexTutores(tutores);
  const inscritas = matriculasDelCurso(matriculas, curso, filtros);

  const filas = inscritas
    .map((matricula) => {
      const nota = notasPorMatricula.get(Number(matricula.id_matricula));
      const valor = toNumber(nota?.promedio);
      return {
        nombre: `${matricula.estudiante_nombre || ""} ${
          matricula.estudiante_apellido || ""
        }`.trim(),
        parcial1: fmtNota(nota?.parcial_1),
        parcial2: fmtNota(nota?.parcial_2),
        final: fmtNota(nota?.examen_final),
        promedio: fmtNota(valor),
        resultado: resultadoToken(valor),
        aprobado: valor !== null ? valor >= UMBRAL_APROBACION : null,
        valor,
      };
    })
    .sort((a, b) => a.nombre.localeCompare(b.nombre, "es"));

  const aprobados = filas.filter((fila) => fila.aprobado === true).length;
  const reprobados = filas.filter((fila) => fila.aprobado === false).length;
  const sinNota = filas.filter((fila) => fila.aprobado === null).length;
  const tutor = curso?.id_tutor ? tutoresPorId.get(Number(curso.id_tutor)) : null;

  const documento = baseDocumento("acta-curso", filtros, curso);
  documento.columnas = [
    { key: "numero", labelKey: "reports.columns.numero", align: "center", width: "6%" },
    { key: "nombre", labelKey: "reports.columns.nombre", align: "left", width: "30%" },
    { key: "parcial1", labelKey: "reports.columns.parcial1", align: "center", numeric: true, width: "10%" },
    { key: "parcial2", labelKey: "reports.columns.parcial2", align: "center", numeric: true, width: "10%" },
    { key: "final", labelKey: "reports.columns.final", align: "center", numeric: true, width: "10%" },
    { key: "promedio", labelKey: "reports.columns.promedio", align: "center", numeric: true, width: "12%" },
    { key: "resultado", labelKey: "reports.columns.resultado", align: "center", width: "22%" },
  ];
  documento.filas = filas.map((fila, index) => ({ ...fila, numero: index + 1 }));
  documento.detalle = {
    tutor: tutor ? nombreCompleto(tutor) : "",
    creditos: curso?.creditos_curso ?? "—",
    umbral: UMBRAL_APROBACION,
  };
  documento.resumen = [
    { labelKey: "reports.summary.totalEnrolled", value: filas.length },
    { labelKey: "reports.summary.approved", value: aprobados },
    { labelKey: "reports.summary.failed", value: reprobados },
    { labelKey: "reports.summary.noGrade", value: sinNota },
  ];
  return documento;
}

export function buildMatriculasPeriodo({ matriculas = [] }, filtros = {}) {
  const filtradas = filtrarMatriculas(matriculas, {
    year: filtros.year,
    semestre: filtros.semestre,
    cursoId: filtros.cursoId,
    estado: filtros.estado,
  }).sort((a, b) => new Date(a.fecha_matricula || 0) - new Date(b.fecha_matricula || 0));

  const filas = filtradas.map((matricula, index) => ({
    numero: index + 1,
    fecha: matricula.fecha_matricula || "",
    nombre: `${matricula.estudiante_nombre || ""} ${
      matricula.estudiante_apellido || ""
    }`.trim(),
    curso: matricula.nombre_curso,
    codigo: matricula.curso_codigo || "—",
    semestre: matricula.semestre,
    estado: isActiva(matricula) ? "activa" : "inactiva",
    tutor: matricula.profesor_nombre || "—",
  }));

  const documento = baseDocumento("matriculas-periodo", filtros);
  documento.columnas = [
    { key: "numero", labelKey: "reports.columns.numero", align: "center", width: "5%" },
    { key: "fecha", labelKey: "reports.columns.fecha", align: "left", date: true, width: "11%" },
    { key: "nombre", labelKey: "reports.columns.nombre", align: "left", width: "22%" },
    { key: "curso", labelKey: "reports.columns.curso", align: "left", width: "22%" },
    { key: "codigo", labelKey: "reports.columns.codigo", align: "left", width: "10%" },
    { key: "semestre", labelKey: "reports.columns.semestre", align: "center", width: "8%" },
    { key: "estado", labelKey: "reports.columns.estado", align: "center", width: "10%" },
    { key: "tutor", labelKey: "reports.columns.tutor", align: "left", width: "12%" },
  ];
  documento.filas = filas;
  documento.resumen = [
    { labelKey: "reports.summary.enrollments", value: filas.length },
    {
      labelKey: "reports.summary.active",
      value: filas.filter((fila) => fila.estado === "activa").length,
    },
    {
      labelKey: "reports.summary.inactive",
      value: filas.filter((fila) => fila.estado === "inactiva").length,
    },
  ];
  return documento;
}

export function buildTutoresCarga({ tutores = [], cursos = [], matriculas = [] }, filtros = {}) {
  const cursosPeriodo = cursos.filter(
    (curso) => !filtros.year || String(curso.year_curso) === String(filtros.year)
  );
  const activas = filtrarMatriculas(matriculas, { year: filtros.year }).filter(isActiva);
  const soloActivos = filtros.estadoTutor !== "todos";

  const filas = tutores
    .filter((tutor) => (soloActivos ? tutor.is_active : true))
    .map((tutor) => {
      const cursosTutor = cursosPeriodo.filter(
        (curso) => Number(curso.id_tutor) === Number(tutor.id_tutor)
      );
      const idsCursos = new Set(cursosTutor.map((curso) => Number(curso.id_curso)));
      const estudiantes = activas.filter((matricula) =>
        idsCursos.has(Number(matricula.id_curso))
      ).length;
      return {
        nombre: nombreCompleto(tutor),
        correo: tutor.correo_tutor || "—",
        estado: tutor.is_active ? "activo" : "inactivo",
        cursos: cursosTutor.length,
        estudiantes,
        creditos: cursosTutor.reduce(
          (suma, curso) => suma + (toNumber(curso.creditos_curso) || 0),
          0
        ),
        activo: Boolean(tutor.is_active),
      };
    })
    .sort((a, b) => b.estudiantes - a.estudiantes || a.nombre.localeCompare(b.nombre, "es"));

  const documento = baseDocumento("tutores-carga", filtros);
  documento.columnas = [
    { key: "numero", labelKey: "reports.columns.numero", align: "center", width: "6%" },
    { key: "nombre", labelKey: "reports.columns.tutor", align: "left", width: "24%" },
    { key: "correo", labelKey: "reports.columns.correo", align: "left", width: "28%" },
    { key: "estado", labelKey: "reports.columns.estado", align: "center", width: "12%" },
    { key: "cursos", labelKey: "reports.columns.cursos", align: "center", numeric: true, width: "10%" },
    {
      key: "estudiantes",
      labelKey: "reports.columns.estudiantes",
      align: "center",
      numeric: true,
      width: "10%",
    },
    { key: "creditos", labelKey: "reports.columns.creditos", align: "center", numeric: true, width: "10%" },
  ];
  documento.filas = filas.map((fila, index) => ({ ...fila, numero: index + 1 }));
  documento.resumen = [
    { labelKey: "reports.summary.tutorsListed", value: filas.length },
    { labelKey: "reports.summary.assignedCourses", value: cursosPeriodo.length },
    { labelKey: "reports.summary.activeEnrollments", value: activas.length },
  ];
  return documento;
}

export function buildRendimientoCursos(
  { cursos = [], tutores = [], matriculas = [], notas = [] },
  filtros = {}
) {
  const notasPorMatricula = indexNotas(notas);
  const tutoresPorId = indexTutores(tutores);
  const cursosPeriodo = cursos.filter(
    (curso) => !filtros.year || String(curso.year_curso) === String(filtros.year)
  );

  const filas = cursosPeriodo
    .map((curso) => {
      const delCurso = filtrarMatriculas(matriculas, {
        cursoId: curso.id_curso,
        year: filtros.year,
      });
      const activas = delCurso.filter(isActiva);
      const { aprobados, reprobados, sinNota } = conteoAprobacion(activas, notasPorMatricula);
      const evaluados = activas.length - sinNota;
      const notaPromedio = promedioMatriculas(activas, notasPorMatricula);
      const tutor = curso.id_tutor ? tutoresPorId.get(Number(curso.id_tutor)) : null;
      return {
        codigo: curso.codigo_curso || "—",
        nombre: curso.nombre_curso,
        tutor: tutor ? nombreCompleto(tutor) : "—",
        activas: activas.length,
        evaluados,
        promedio: fmtNota(notaPromedio),
        aprobados,
        reprobados,
        sinNota,
        aprobacion: evaluados > 0 ? (aprobados / evaluados) * 100 : null,
        numPromedio: notaPromedio,
      };
    })
    .sort((a, b) => b.activas - a.activas);

  const documento = baseDocumento("rendimiento-curso", filtros);
  documento.columnas = [
    { key: "codigo", labelKey: "reports.columns.codigo", align: "left", width: "9%" },
    { key: "nombre", labelKey: "reports.columns.curso", align: "left", width: "21%" },
    { key: "tutor", labelKey: "reports.columns.tutor", align: "left", width: "18%" },
    { key: "activas", labelKey: "reports.columns.activas", align: "center", numeric: true, width: "7%" },
    { key: "evaluados", labelKey: "reports.columns.evaluados", align: "center", numeric: true, width: "7%" },
    { key: "promedio", labelKey: "reports.columns.promedio", align: "center", numeric: true, width: "8%" },
    { key: "aprobados", labelKey: "reports.columns.aprobados", align: "center", numeric: true, width: "8%" },
    { key: "reprobados", labelKey: "reports.columns.reprobados", align: "center", numeric: true, width: "8%" },
    { key: "sinNota", labelKey: "reports.columns.sinNota", align: "center", numeric: true, width: "7%" },
    { key: "aprobacion", labelKey: "reports.columns.aprobacion", align: "center", numeric: true, width: "7%" },
  ];
  documento.filas = filas.map((fila) => ({
    ...fila,
    aprobacion: fila.aprobacion === null ? "—" : `${fila.aprobacion.toFixed(1)}%`,
  }));
  documento.resumen = [
    { labelKey: "reports.summary.courses", value: filas.length },
    {
      labelKey: "reports.summary.activeEnrollments",
      value: filas.reduce((suma, fila) => suma + fila.activas, 0),
    },
    {
      labelKey: "reports.summary.average",
      value: fmtPromedio(promedio(filas.map((fila) => fila.numPromedio))),
    },
  ];
  return documento;
}

export function buildDocumento(ctx, id, filtros = {}) {
  switch (id) {
    case "lista-estudiantes":
      return buildListaEstudiantes(ctx, filtros);
    case "roster-curso":
      return buildRoster(ctx, filtros);
    case "acta-curso":
      return buildActa(ctx, filtros);
    case "matriculas-periodo":
      return buildMatriculasPeriodo(ctx, filtros);
    case "tutores-carga":
      return buildTutoresCarga(ctx, filtros);
    case "rendimiento-curso":
      return buildRendimientoCursos(ctx, filtros);
    default:
      return buildListaEstudiantes(ctx, filtros);
  }
}
