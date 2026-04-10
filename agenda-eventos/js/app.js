/**
 * CRUD y Logica de la Agenda de Eventos
 */

// ESTADO GLOBAL
let eventos = [];
let eventosFiltrados = [];
let modoEdicion = false;
let idEditando = null;
let vistaActual = 'lista'; // 'lista' o 'agenda'

// Referencias DOM Formulario
const form = document.getElementById("form-evento");
const inId = document.getElementById("ev-id");
const inTitulo = document.getElementById("ev-titulo");
const inFecha = document.getElementById("ev-fecha");
const inHoraIni = document.getElementById("ev-horaini");
const inHoraFin = document.getElementById("ev-horafin");
const inCat = document.getElementById("ev-categoria");
const inDesc = document.getElementById("ev-descripcion");
const inRec = document.getElementById("ev-recordatorio");

// Referencias DOM Filtros
const fltDesde = document.getElementById("flt-desde");
const fltHasta = document.getElementById("flt-hasta");
const fltCat = document.getElementById("flt-categoria");
const fltPrio = document.getElementById("flt-prioridad");
const fltTexto = document.getElementById("flt-texto");

// INIT
document.addEventListener("DOMContentLoaded", () => {
    actualizarRelojHoy();
    cargarEventos();

    // Bind inputs remover error vivo
    document.querySelectorAll("#form-evento input, #form-evento select, #form-evento textarea").forEach(el => {
        el.addEventListener("input", () => {
            quitarError(el.id);
        });
        el.addEventListener("change", () => {
            quitarError(el.id);
        });
    });

    fltTexto.addEventListener("input", aplicarFiltrosGlobal);
});

// FECHAS UTIL
function obtenerHoyLocal() {
    // Retorna YYYY-MM-DD
    const local = new Date();
    local.setMinutes(local.getMinutes() - local.getTimezoneOffset());
    return local.toISOString().split('T')[0];
}

function actualizarRelojHoy() {
    const obj = new Date();
    const str = obj.toLocaleDateString('es-ES', { day: 'numeric', month: 'long', year: 'numeric' });
    document.getElementById("reloj-hoy").textContent = `Hoy: ${str}`;
}

// 5. CRUD COMPLETO

function cargarEventos() {
    const localStr = localStorage.getItem("agenda_eventos");
    if (localStr) {
        eventos = JSON.parse(localStr);
    } else {
        // Datos de ejemplo
        eventos = [
            {
                id: Date.now().toString() + "1",
                titulo: "Entrega Trabajo Integrador WEB",
                fecha: obtenerHoyLocal(),
                horaInicio: "18:00",
                horaFin: "20:00",
                categoria: "educacion",
                descripcion: "Entregar los proyectos generados a través de prompt engineering.",
                prioridad: "alta",
                recordatorio: "1440",
                creadoEn: new Date().toISOString(),
                editadoEn: null
            }
        ];
        guardarEventos();
    }
    
    // Al arrancar, no hay filtros seteados por defecto fuera de view
    limpiarFiltros(); 
}

function guardarEventos() {
    localStorage.setItem("agenda_eventos", JSON.stringify(eventos));
}

// Interfaz para el evento Submit del formulario HTML
function crearOGuardarEvento() {
    if (!validarFormulario()) return;

    // Extraer prioridad de los radios manualmenta
    const radiosPrio = document.getElementsByName("ev-prioridad");
    let prioEscogida = "media"; // Default por prevencion aunque esta validado
    for (let r of radiosPrio) {
        if (r.checked) { prioEscogida = r.value; break; }
    }

    if (modoEdicion) {
        // ACTUALIZAR
        const ix = eventos.findIndex(e => e.id === idEditando);
        if (ix > -1) {
            eventos[ix] = {
                ...eventos[ix],
                titulo: inTitulo.value.trim(),
                fecha: inFecha.value,
                horaInicio: inHoraIni.value,
                horaFin: inHoraFin.value || null,
                categoria: inCat.value,
                descripcion: inDesc.value.trim(),
                prioridad: prioEscogida,
                recordatorio: inRec.value || null,
                editadoEn: new Date().toISOString()
            };
            mostrarToast("Evento actualizado correctamente", true);
        }
        cancelarEdicion();
    } else {
        // CREAR
        const nuevoEvento = {
            id: Date.now().toString(),
            titulo: inTitulo.value.trim(),
            fecha: inFecha.value,
            horaInicio: inHoraIni.value,
            horaFin: inHoraFin.value || null,
            categoria: inCat.value,
            descripcion: inDesc.value.trim(),
            prioridad: prioEscogida,
            recordatorio: inRec.value || null,
            creadoEn: new Date().toISOString(),
            editadoEn: null
        };
        eventos.push(nuevoEvento);
        limpiarFormulario();
        mostrarToast("Evento creado correctamente", true);
    }

    guardarEventos();
    aplicarFiltrosGlobal(); // Mantiene los filtros de busqueda al renderizar
}

function eliminarEvento(id) {
    if (confirm("¿Estás seguro de eliminar este evento?")) {
        eventos = eventos.filter(e => e.id !== id);
        guardarEventos();
        aplicarFiltrosGlobal();
        mostrarToast("Evento eliminado", false);
    }
}

function iniciarEdicion(id) {
    const ev = eventos.find(e => e.id === id);
    if (!ev) return;

    modoEdicion = true;
    idEditando = id;

    // Llenar DOM
    inId.value = ev.id;
    inTitulo.value = ev.titulo;
    inFecha.value = ev.fecha;
    inHoraIni.value = ev.horaInicio;
    inHoraFin.value = ev.horaFin || "";
    inCat.value = ev.categoria;
    inDesc.value = ev.descripcion;
    inRec.value = ev.recordatorio || "";

    const radiosPrio = document.getElementsByName("ev-prioridad");
    for (let r of radiosPrio) {
        r.checked = (r.value === ev.prioridad);
    }

    // Adaptar Vista panel
    document.getElementById("form-titulo").textContent = "Editar Evento";
    document.getElementById("btn-guardar").textContent = "Actualizar evento";
    document.getElementById("btn-cancelar").classList.remove("hide-edit");
    
    // Remover posibles errores residuales
    limpiarTodosLosErroresForm();

    // Scroll
    document.getElementById("panel-form").scrollIntoView({ behavior: 'smooth' });
}

function cancelarEdicion() {
    modoEdicion = false;
    idEditando = null;
    limpiarFormulario();
    
    document.getElementById("form-titulo").textContent = "Nuevo Evento";
    document.getElementById("btn-guardar").textContent = "Guardar evento";
    document.getElementById("btn-cancelar").classList.add("hide-edit");
}

function limpiarFormulario() {
    form.reset();
    inId.value = "";
    limpiarTodosLosErroresForm();
}

function forzarNuevo() {
    if(modoEdicion) cancelarEdicion();
    document.getElementById("panel-form").scrollIntoView({ behavior: 'smooth' });
    inTitulo.focus();
}

// 6. VALIDACIONES FUNC (Pintan border inline rojo)

function mostrarError(idInputErrorProxy, idFilaDOMmsg) {
    if(idInputErrorProxy) {
        const dom = document.getElementById(idInputErrorProxy);
        if(dom) dom.classList.add("campo-error");
    }
    const msg = document.getElementById(idFilaDOMmsg);
    if(msg) msg.style.display = "block";
}

function quitarError(idInputOriginal) {
    document.getElementById(idInputOriginal).classList.remove("campo-error");
    
    // Inferencia de IDs
    if(idInputOriginal === "ev-prioridad") idInputOriginal = "prioridad"; // catch fake clicks
    let prefid = idInputOriginal.split('-')[1]; 
    if(!prefid) return;
    const msg = document.getElementById("error-" + prefid);
    if(msg) msg.style.display = "none";
}

function limpiarTodosLosErroresForm() {
    document.querySelectorAll(".campo-error").forEach(e => e.classList.remove("campo-error"));
    document.querySelectorAll(".error-msg").forEach(e => e.style.display = "none");
}

function validarFormulario() {
    let valido = true;
    limpiarTodosLosErroresForm();

    // Titulo
    const tval = inTitulo.value.trim();
    if (tval.length < 3) {
        mostrarError("ev-titulo", "error-titulo");
        valido = false;
    }

    // Fecha
    const fval = inFecha.value;
    if (!fval) {
        mostrarError("ev-fecha", "error-fecha");
        valido = false;
    } else if (!modoEdicion) { 
        // Solo validar pasado si estamos CREANDO.
        if (fval < obtenerHoyLocal()) {
            mostrarError("ev-fecha", "error-fecha");
            valido = false;
        }
    }

    // H. Inicio
    const hival = inHoraIni.value;
    if (!hival) {
        mostrarError("ev-horaini", "error-horaini");
        valido = false;
    }

    // H. Fin condicional
    const hfval = inHoraFin.value;
    if (hfval && hival) {
        // Comp string directa HH:MM funciona
        if (hfval <= hival) {
            mostrarError("ev-horafin", "error-horafin");
            valido = false;
        }
    }

    // Categoria
    if (!inCat.value) {
        mostrarError("ev-categoria", "error-categoria");
        valido = false;
    }

    // Prioridad
    const radiosPrio = document.getElementsByName("ev-prioridad");
    let prioChequeda = false;
    for (let r of radiosPrio) {
         if (r.checked) prioChequeda = true; 
    }
    if (!prioChequeda) {
        mostrarError(null, "error-prioridad");
        valido = false;
    }

    return valido;
}

// 7. FILTROS Y RANGOS

function aplicarFiltrosGlobal() {
    // 1. Reset error rango
    const msgRango = document.getElementById("error-filtro-rango");
    msgRango.style.display = "none";
    
    const desde = fltDesde.value;
    const hasta = fltHasta.value;

    if (desde && hasta && hasta < desde) {
        msgRango.style.display = "block";
        // Abortar si esta desincronizado
        return; 
    }

    const cat = fltCat.value;
    const prio = fltPrio.value;
    const txt = fltTexto.value.toLowerCase().trim();

    eventosFiltrados = eventos.filter(e => {
        let pass = true;
        
        if (desde && e.fecha < desde) pass = false;
        if (hasta && e.fecha > hasta) pass = false;
        
        if (cat !== "todas" && e.categoria !== cat) pass = false;
        if (prio !== "todas" && e.prioridad !== prio) pass = false;
        
        if (txt) {
            if (!e.titulo.toLowerCase().includes(txt) && !e.descripcion.toLowerCase().includes(txt)) {
                pass = false;
            }
        }
        return pass;
    });

    // Ordenar final
    eventosFiltrados.sort((a,b) => {
        if(a.fecha === b.fecha) {
            return a.horaInicio.localeCompare(b.horaInicio);
        }
        return a.fecha.localeCompare(b.fecha);
    });

    renderEventosVisualizador(eventosFiltrados);
}

function limpiarFiltros() {
    fltDesde.value = "";
    fltHasta.value = "";
    fltCat.value = "todas";
    fltPrio.value = "todas";
    fltTexto.value = "";
    document.getElementById("error-filtro-rango").style.display = "none";
    aplicarFiltrosGlobal();
}

function filtrarRangoRapido(tipo) {
    const d = new Date();
    d.setMinutes(d.getMinutes() - d.getTimezoneOffset());
    const hoyStr = d.toISOString().split('T')[0];

    if (tipo === 'hoy') {
        fltDesde.value = hoyStr;
        fltHasta.value = hoyStr;
    } else if (tipo === 'semana') {
        fltDesde.value = hoyStr;
        d.setDate(d.getDate() + 6);
        fltHasta.value = d.toISOString().split('T')[0];
    } else if (tipo === 'mes') {
        // Primer Dia
        const pr = new Date(d.getFullYear(), d.getMonth(), 1);
        pr.setMinutes(pr.getMinutes() - pr.getTimezoneOffset());
        // Ultimo dia 
        const ul = new Date(d.getFullYear(), d.getMonth() + 1, 0); 
        ul.setMinutes(ul.getMinutes() - ul.getTimezoneOffset());

        fltDesde.value = pr.toISOString().split('T')[0];
        fltHasta.value = ul.toISOString().split('T')[0];
    }

    aplicarFiltrosGlobal();
}

// 4. PANEL RENDER Y TOGGLE VISTAS

function cambiarVista(vista) {
    vistaActual = vista;
    
    // Active css Toggle
    const bl = document.getElementById("btn-ver-lista");
    const ba = document.getElementById("btn-ver-agenda");
    
    if(vista === 'lista') {
        bl.classList.add("active");
        ba.classList.remove("active");
    } else {
        bl.classList.remove("active");
        ba.classList.add("active");
    }

    // Re-Render local ram
    renderEventosVisualizador(eventosFiltrados);
}

function formatStrDDMMAA(fIsoString) {
    const dt = new Date(fIsoString + "T00:00:00"); // forzar midnight nativa
    return dt.toLocaleDateString('es-ES', { day:'2-digit', month:'short', year:'numeric' });
}

function renderEventosVisualizador(lista) {
    const contenedor = document.getElementById("lista-eventos");
    contenedor.innerHTML = "";
    
    document.getElementById("contador-eventos").textContent = `${lista.length} eventos encontrados`;

    if (lista.length === 0) {
        contenedor.innerHTML = `
            <div class="empty-state">
                <div class="empty-icon">📅</div>
                <p>No hay eventos para mostrar.</p>
                <p style="font-size: 13px; margin-top:5px;">Intenta ajustando los filtros o creando uno nuevo.</p>
            </div>
        `;
        return;
    }

    const hoyLogico = obtenerHoyLocal();

    if (vistaActual === 'lista') {
        // MODO LISTA (1 card x obj)
        lista.forEach(ev => {
            const wrap = document.createElement("article");
            wrap.className = `tarjeta-evento cat-${ev.categoria}`;

            const badgeHoyOPasado = () => {
                if(ev.fecha === hoyLogico) { wrap.classList.add("evento-hoy"); return `<span class="badge badge-hoy">HOY</span>`; }
                if(ev.fecha < hoyLogico) { wrap.classList.add("evento-pasado"); return `<span class="badge badge-pasado">PASADO</span>`; }
                return '';
            };

            const theader = document.createElement("div");
            theader.className = "tarjeta-header";
            theader.innerHTML = `
                <div class="th-left">
                    <span class="badge badge-cat-${ev.categoria}">${ev.categoria}</span>
                    <span class="badge badge-${ev.prioridad}">★ ${ev.prioridad}</span>
                    ${badgeHoyOPasado()}
                </div>
                <div class="th-right">${formatStrDDMMAA(ev.fecha)}</div>
            `;

            const txtHora = ev.horaFin ? `${ev.horaInicio} hs. – ${ev.horaFin} hs.` : `${ev.horaInicio} hs.`;
            const cbody = document.createElement("div");
            cbody.innerHTML = `
                <h3 class="card-title">${ev.titulo}</h3>
                <div class="card-horario">${txtHora}</div>
                <div class="card-desc">${ev.descripcion}</div>
                <div class="card-actions">
                    <button class="btn btn-sm btn-edit" onclick="iniciarEdicion('${ev.id}')">✏ Editar</button>
                    <button class="btn btn-sm btn-del" onclick="eliminarEvento('${ev.id}')">🗑 Eliminar</button>
                </div>
            `;
            
            wrap.appendChild(theader);
            wrap.appendChild(cbody);
            contenedor.appendChild(wrap);
        });

    } else {
        // MODO AGENDA AGRUPANDO CON REDUCE
        const dataDia = lista.reduce((acumulador, curEv) => {
            if(!acumulador[curEv.fecha]) {
                acumulador[curEv.fecha] = [];
            }
            acumulador[curEv.fecha].push(curEv);
            return acumulador;
        }, {});

        // Array y ordenar las keys fechas unicas
        const fechasClave = Object.keys(dataDia).sort();

        fechasClave.forEach(fq => {
            // Group Wrapper
            const gw = document.createElement("div");
            gw.className = "dia-grupo";
            
            // Header
            const dtReal = new Date(fq + "T00:00:00");
            const prettyD = dtReal.toLocaleDateString('es-ES', { weekday:'long', day:'numeric', month:'long', year:'numeric' });
            
            const gh = document.createElement("div");
            gh.className = "dia-header";
            let extrasGroup = "";
            if(fq === hoyLogico) extrasGroup = " <span class='badge badge-hoy' style='margin-left: 10px'>TU DIA HOY</span>";
            if(fq < hoyLogico) gw.style.opacity = "0.7"; // Past whole day

            gh.innerHTML = `── ${prettyD} ${extrasGroup}`;
            gw.appendChild(gh);

            dataDia[fq].forEach(ev => {
                const fila = document.createElement("div");
                fila.className = `fila-agenda cat-${ev.categoria}`;
                const hm = ev.horaFin ? `${ev.horaInicio} - ${ev.horaFin}` : ev.horaInicio;
                
                fila.innerHTML = `
                    <div class="fila-hora">${hm}</div>
                    <div class="fila-titulo">${ev.titulo}</div>
                    <div class="fila-badges">
                        <span class="badge badge-${ev.prioridad}">★</span>
                        <span class="badge badge-cat-${ev.categoria}">${ev.categoria}</span>
                    </div>
                `;
                // click a la fila p/ autoeditar rapidisimo (FuncExtra)
                fila.style.cursor = "pointer";
                fila.onclick = () => iniciarEdicion(ev.id);
                gw.appendChild(fila);
            });

            contenedor.appendChild(gw);
        });
    }
}

// 8. OUTFIT PDF (IMPRESION)
function exportarPDF() {
    if (eventosFiltrados.length === 0) {
        mostrarToast("No hay eventos filtrados para exportar a PDF.", false);
        return;
    }

    const tHoy = document.getElementById("pdf-hoy");
    const tRango = document.getElementById("pdf-rango");
    const tTot = document.getElementById("pdf-total");
    
    tHoy.textContent = new Date().toLocaleDateString('es-ES');
    tTot.textContent = eventosFiltrados.length.toString();

    // Calculo Rango
    if(eventosFiltrados.length > 0) {
        const pE = formatStrDDMMAA(eventosFiltrados[0].fecha);
        const uE = formatStrDDMMAA(eventosFiltrados[eventosFiltrados.length-1].fecha);
        tRango.textContent = `${pE}  ─  ${uE}`;
    }

    // Agrupar
    const tb = document.getElementById("pdf-body");
    tb.innerHTML = "";

    const dataDia = eventosFiltrados.reduce((ac, cur) => {
        if(!ac[cur.fecha]) ac[cur.fecha] = [];
        ac[cur.fecha].push(cur);
        return ac;
    }, {});

    Object.keys(dataDia).sort().forEach(fq => {
        const dtReal = new Date(fq + "T00:00:00");
        const prettyD = dtReal.toLocaleDateString('es-ES', { weekday:'long', day:'numeric', month:'long', year:'numeric' }).toUpperCase();
        
        const grH = document.createElement("div");
        grH.className = "grupo-fecha";
        grH.textContent = prettyD;
        tb.appendChild(grH);

        dataDia[fq].forEach(ev => {
            const evP = document.createElement("div");
            evP.className = "evento-pdf";
            const hm = ev.horaFin ? `${ev.horaInicio} – ${ev.horaFin}` : ev.horaInicio;
            
            evP.innerHTML = `
                <div class="epdf-horario">${hm} &nbsp; ${ev.titulo}</div>
                <div class="epdf-meta">Categoría: ${ev.categoria.toUpperCase()} | Prioridad: ${ev.prioridad.toUpperCase()}</div>
                ${ev.descripcion ? `<div class="epdf-desc">${ev.descripcion}</div>` : ''}
            `;
            tb.appendChild(evP);
        });
    });

    window.print();
}

// TOAST GLOBAL 
function mostrarToast(mensaje, esExito) {
    const tc = document.getElementById("notificaciones-container");
    const nn = document.createElement("div");
    nn.className = "notificacion";
    if (esExito) {
        nn.classList.add("notificacion-exito");
        nn.innerHTML = `✓ ${mensaje}`;
    } else {
        nn.classList.add("notificacion-error");
        nn.innerHTML = `✗ ${mensaje}`;
    }
    
    tc.appendChild(nn);

    // Auto removal despues de la anim. CSS de KeyFrames asume 3s de vida útil.
    setTimeout(() => {
        if(tc.contains(nn)) tc.removeChild(nn);
    }, 3100);
}
