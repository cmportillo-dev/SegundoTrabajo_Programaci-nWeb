
// 1. DATOS JSON DE ALUMNOS
const alumnos = [
    { nombre: "Juan Pérez", nota: 7, materia: "Matemáticas", curso: "3°A" },
    { nombre: "Ana Gómez", nota: 9, materia: "Matemáticas", curso: "3°A" },
    { nombre: "Carlos Ruiz", nota: 5, materia: "Matemáticas", curso: "3°A" },
    { nombre: "María Torres", nota: 8, materia: "Matemáticas", curso: "3°A" },
    { nombre: "Luis Benítez", nota: 6, materia: "Matemáticas", curso: "3°A" },
    { nombre: "Sofía Díaz", nota: 10, materia: "Matemáticas", curso: "3°A" },
    { nombre: "Pedro Vera", nota: 4, materia: "Matemáticas", curso: "3°A" },
    { nombre: "Laura Núñez", nota: 8, materia: "Matemáticas", curso: "3°A" },
    { nombre: "Diego López", nota: 7, materia: "Matemáticas", curso: "3°A" },
    { nombre: "Valentina Sosa", nota: 3, materia: "Matemáticas", curso: "3°A" }
];

// Configuración Global
const UMBRAL_APROBACION = 5;

// Variables de estado
let alumnosActivos = [...alumnos];

// Inicialización
document.addEventListener("DOMContentLoaded", () => {
    // Configurar fecha header
    document.getElementById("fecha-generacion").textContent = new Date().toLocaleDateString();

    // Bind listeners
    document.getElementById("ordenSelect").addEventListener("change", onFiltrosCambian);
    document.getElementById("filtroEstado").addEventListener("change", onFiltrosCambian);
    document.getElementById("buscadorNombre").addEventListener("input", onFiltrosCambian);

    // Configurar interacciones tooltip en el body
    setupTooltip();

    // Render inicial
    renderDashboard();
});

// 2. PROCESAMIENTO DE DATOS

// a) calcularPromedio(alumnos)
function calcularPromedio(lista) {
    if (lista.length === 0) return 0;
    const suma = lista.reduce((acc, a) => acc + a.nota, 0);
    return (suma / lista.length).toFixed(2);
}

// b) obtenerMejorAlumno(alumnos)
function obtenerMejorAlumno(lista) {
    if (lista.length === 0) return null;
    return lista.reduce((prev, curr) => curr.nota > prev.nota ? curr : prev);
}

// c) obtenerPeorAlumno(alumnos)
function obtenerPeorAlumno(lista) {
    if (lista.length === 0) return null;
    return lista.reduce((prev, curr) => curr.nota < prev.nota ? curr : prev);
}

// d) contarAprobados(alumnos)
function contarAprobados(lista) {
    const aprobados = lista.filter(a => a.nota >= UMBRAL_APROBACION).length;
    const reprobados = lista.length - aprobados;
    let porcentaje = lista.length > 0 ? ((aprobados / lista.length) * 100).toFixed(0) : 0;

    return {
        aprobados: aprobados,
        reprobados: reprobados,
        porcentajeAprobados: `${porcentaje}%`,
        porcentajeReprobados: `${100 - porcentaje}%`
    };
}

// e) calcularDistribucion(alumnos)
function calcularDistribucion(lista) {
    const dist = { insuficiente: 0, suficiente: 0, bueno: 0, excelente: 0 };
    lista.forEach(a => {
        if (a.nota < 5) dist.insuficiente++;
        else if (a.nota >= 5 && a.nota < 7) dist.suficiente++;
        else if (a.nota >= 7 && a.nota < 9) dist.bueno++;
        else if (a.nota >= 9) dist.excelente++;
    });
    return dist;
}

// f) ordenarPorNota(alumnos, orden)
function ordenarYFiltrar(lista) {
    const orden = document.getElementById("ordenSelect").value;
    const estado = document.getElementById("filtroEstado").value;
    const busqueda = document.getElementById("buscadorNombre").value.toLowerCase();

    // Filtrado
    let listaFiltrada = lista.filter(a => {
        const matchesNombre = a.nombre.toLowerCase().includes(busqueda);
        const matchesEstado = estado === "todos"
            || (estado === "aprobados" && a.nota >= UMBRAL_APROBACION)
            || (estado === "reprobados" && a.nota < UMBRAL_APROBACION);
        return matchesNombre && matchesEstado;
    });

    // Ordenado
    return listaFiltrada.slice().sort((a, b) => {
        if (orden === "desc") return b.nota - a.nota;
        if (orden === "asc") return a.nota - b.nota;
        if (orden === "alfabetico") return a.nombre.localeCompare(b.nombre);
        return 0;
    });
}

// Render Master
function renderDashboard() {
    alumnosActivos = ordenarYFiltrar(alumnos);

    renderKPIs(alumnosActivos);
    renderTabla(alumnosActivos);
    renderGrafico(alumnosActivos);
    renderDistribucion(alumnosActivos);
}

// Handler de eventos
function onFiltrosCambian() {
    renderDashboard();
}

// Obtener color por nota
function getColorByNota(nota) {
    if (nota < 5) return "var(--rojo)";
    if (nota < 7) return "var(--naranja)";
    if (nota < 9) return "var(--azul-claro)";
    return "var(--verde)";
}


// 3. TARJETAS DE ESTADÍSTICAS (KPI)
function renderKPIs(lista) {
    const promEl = document.getElementById("kpi-promedio-val");
    const mejorNomEl = document.getElementById("kpi-mejor-nombre");
    const mejorNotEl = document.getElementById("kpi-mejor-nota");
    const aprobEl = document.getElementById("kpi-aprobados-val");
    const reprobEl = document.getElementById("kpi-reprobados-val");

    if (lista.length === 0) {
        promEl.textContent = "0.00";
        mejorNomEl.textContent = "N/A";
        mejorNotEl.textContent = "";
        aprobEl.textContent = "0";
        reprobEl.textContent = "0";
        return;
    }

    const promedioGlobal = calcularPromedio(alumnos); // Usamos el global para el indicador de la tabla
    const promedioActual = calcularPromedio(lista);
    const mejor = obtenerMejorAlumno(lista);
    const conteo = contarAprobados(lista);

    promEl.textContent = promedioActual;
    mejorNomEl.textContent = mejor.nombre.split(" ")[0] + " " + mejor.nombre.split(" ")[1].charAt(0) + ".";
    mejorNotEl.textContent = `${mejor.nota} pts`;
    aprobEl.innerHTML = `${conteo.aprobados} <span style="font-size: 14px; font-weight: normal">(${conteo.porcentajeAprobados})</span>`;
    reprobEl.innerHTML = `${conteo.reprobados} <span style="font-size: 14px; font-weight: normal">(${conteo.porcentajeReprobados})</span>`;
}


// 4. TABLA DE ALUMNOS (renderizado dinámico)
function renderTabla(lista) {
    const tbody = document.getElementById("tabla-body");
    const emptyState = document.getElementById("empty-state");
    const table = document.getElementById("alumnos-table");

    tbody.innerHTML = "";

    if (lista.length === 0) {
        table.style.display = "none";
        emptyState.style.display = "block";
        return;
    }

    table.style.display = "table";
    emptyState.style.display = "none";

    // Identificar extremos locales
    const mejorLocal = obtenerMejorAlumno(lista)?.nota;
    const peorLocal = obtenerPeorAlumno(lista)?.nota;
    const promedioGlobal = parseFloat(calcularPromedio(alumnos));

    lista.forEach((alumno, index) => {
        const tr = document.createElement("tr");

        // Colores de resalte (solo si hay más de 1 alumno para evitar destacar todo en busquedas unicas)
        if (lista.length > 1) {
            if (alumno.nota === mejorLocal) tr.className = "row-mejor";
            else if (alumno.nota === peorLocal) tr.className = "row-peor";
        }

        // Td N°
        const tdIndex = document.createElement("td");
        tdIndex.textContent = index + 1;

        // Td Nombre
        const tdNombre = document.createElement("td");
        tdNombre.textContent = alumno.nombre;

        // Td Nota
        const tdNota = document.createElement("td");
        tdNota.style.fontWeight = "bold";
        tdNota.textContent = alumno.nota;

        // Td Estado
        const tdEstado = document.createElement("td");
        const spanEstado = document.createElement("span");
        if (alumno.nota >= UMBRAL_APROBACION) {
            spanEstado.className = "badge-aprobado";
            spanEstado.textContent = "Aprobado";
        } else {
            spanEstado.className = "badge-reprobado";
            spanEstado.textContent = "Reprobado";
        }
        tdEstado.appendChild(spanEstado);

        // Td Nivel Relativo
        const tdRelativo = document.createElement("td");
        const barContainer = document.createElement("div");
        barContainer.className = "rel-bar-container";

        const barFill = document.createElement("div");
        barFill.className = "rel-bar-fill";
        // Delay para animacion
        setTimeout(() => {
            barFill.style.width = `${(alumno.nota / 10) * 100}%`;
        }, 50);
        barFill.style.backgroundColor = getColorByNota(alumno.nota);
        barContainer.appendChild(barFill);

        // Indicador vs Promedio
        const indicator = document.createElement("span");
        indicator.className = "rel-indicator";
        if (alumno.nota > promedioGlobal) {
            indicator.innerHTML = `<span class="ind-up" title="Sobre el promedio">▲</span>`;
        } else if (alumno.nota < promedioGlobal) {
            indicator.innerHTML = `<span class="ind-down" title="Bajo el promedio">▼</span>`;
        } else {
            indicator.innerHTML = `<span style="color:var(--texto-suave)" title="En el promedio">=</span>`;
        }

        tdRelativo.appendChild(barContainer);
        tdRelativo.appendChild(indicator);

        tr.appendChild(tdIndex);
        tr.appendChild(tdNombre);
        tr.appendChild(tdNota);
        tr.appendChild(tdEstado);
        tr.appendChild(tdRelativo);

        tbody.appendChild(tr);
    });
}


// 5. GRÁFICO DE BARRAS (sin librerías)
function renderGrafico(lista) {
    const container = document.getElementById("grafico-barras");
    container.innerHTML = "";

    // Copiamos localmente para asegurar orden descendente específico para el gráfico
    // Aunque user no pidió overriding de filtros siempre en el grafico, es una buena practica q el grafico respeite el filtro actual
    // "Ordenar alumnos por nota descendente antes de graficar" -> Lo haremos siempre para el array del grafico independientemente de la tabla
    const listaGrafico = document.getElementById("ordenSelect").value !== 'desc'
        ? lista.slice().sort((a, b) => b.nota - a.nota)
        : lista;

    listaGrafico.forEach(alumno => {
        const wrapper = document.createElement("div");
        wrapper.className = "barra-wrapper";

        const valSpan = document.createElement("div");
        valSpan.className = "barra-valor";
        valSpan.textContent = alumno.nota;

        const barra = document.createElement("div");
        barra.className = "barra";
        // Setup inicial en 0 para animación
        barra.style.height = "0px";
        barra.style.backgroundColor = getColorByNota(alumno.nota);
        barra.setAttribute("data-tooltip", `${alumno.nombre}: ${alumno.nota}`);

        // Animate
        setTimeout(() => {
            barra.style.height = `calc((${alumno.nota} / 10) * 130px)`;
        }, 100);

        const nomSpan = document.createElement("div");
        nomSpan.className = "barra-nombre";
        // Nombre corto
        const partes = alumno.nombre.split(" ");
        nomSpan.textContent = partes[0] + (partes.length > 1 ? " " + partes[1].charAt(0) + "." : "");

        wrapper.appendChild(valSpan);
        wrapper.appendChild(barra);
        wrapper.appendChild(nomSpan);
        container.appendChild(wrapper);
    });
}


// 6. GRÁFICO DE DISTRIBUCIÓN (barras horizontales)
function renderDistribucion(lista) {
    const container = document.getElementById("grafico-distribucion");
    container.innerHTML = "";

    if (lista.length === 0) return;

    const dist = calcularDistribucion(lista);
    const total = lista.length;

    const mapConfigs = [
        { key: 'insuficiente', label: 'Insuficiente', color: 'var(--rojo)', val: dist.insuficiente },
        { key: 'suficiente', label: 'Suficiente', color: 'var(--naranja)', val: dist.suficiente },
        { key: 'bueno', label: 'Bueno', color: 'var(--azul-claro)', val: dist.bueno },
        { key: 'excelente', label: 'Excelente', color: 'var(--verde)', val: dist.excelente }
    ];

    mapConfigs.forEach(conf => {
        const row = document.createElement("div");
        row.className = "dist-row";

        const lbl = document.createElement("div");
        lbl.className = "dist-label";
        lbl.textContent = conf.label;

        const barBg = document.createElement("div");
        barBg.className = "dist-bar-bg";

        const barFill = document.createElement("div");
        barFill.className = "dist-bar-fill";
        barFill.style.backgroundColor = conf.color;
        barFill.style.width = "0%"; // start 0 for animation

        const pct = total > 0 ? (conf.val / total) * 100 : 0;
        setTimeout(() => {
            barFill.style.width = `${pct}%`;
        }, 100);

        barBg.appendChild(barFill);

        const countSpan = document.createElement("div");
        countSpan.className = "dist-count";
        countSpan.textContent = `${conf.val} alum.`;

        row.appendChild(lbl);
        row.appendChild(barBg);
        row.appendChild(countSpan);

        container.appendChild(row);
    });
}

// 9. EXPORTAR A PDF
function imprimirDashboard() {
    if (alumnosActivos.length === 0) {
        alert("No hay datos visibles para imprimir con los filtros actuales.");
        return;
    }
    window.print();
}

// HERRAMIENTA EXTRA: TOOLTIPS PARA EL GRÁFICO DE BARRAS
function setupTooltip() {
    const tooltip = document.getElementById("tooltip");

    document.addEventListener("mouseover", (e) => {
        if (e.target.classList.contains("barra")) {
            const data = e.target.getAttribute("data-tooltip");
            if (data) {
                tooltip.textContent = data;
                tooltip.style.opacity = "1";
            }
        }
    });

    document.addEventListener("mousemove", (e) => {
        if (tooltip.style.opacity === "1") {
            tooltip.style.left = e.pageX + 10 + "px";
            tooltip.style.top = e.pageY - 25 + "px";
        }
    });

    document.addEventListener("mouseout", (e) => {
        if (e.target.classList.contains("barra")) {
            tooltip.style.opacity = "0";
        }
    });
}
