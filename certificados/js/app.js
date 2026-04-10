/**
 * LOGICA DEL GENERADOR DE CERTIFICADOS
 */

// 4. TEXTOS DINÁMICOS POR TIPO
const textos = {
    participacion: {
        tipo:  "PARTICIPACIÓN",
        intro: "Se otorga el presente certificado de participación a:",
        actividad: "Por haber participado satisfactoriamente en el curso"
    },
    aprobacion: {
        tipo:  "APROBACIÓN",
        intro: "Se certifica que ha completado y aprobado satisfactoriamente:",
        actividad: "Por haber aprobado el curso"
    },
    honor: {
        tipo:  "HONOR AL MÉRITO",
        intro: "En reconocimiento a su excelencia académica, se otorga a:",
        actividad: "Por su destacado desempeño en el curso"
    },
    instructor: {
        tipo:  "INSTRUCTOR",
        intro: "Se certifica que se desempeñó como instructor del curso:",
        actividad: "Habiendo impartido la capacitación"
    }
};

// Referencias DOM
const inpNombre = document.getElementById("inp-nombre");
const inpCurso = document.getElementById("inp-curso");
const inpTipo = document.getElementById("inp-tipo");
const inpHoras = document.getElementById("inp-horas");
const inpFecha = document.getElementById("inp-fecha");
const inpInstructor = document.getElementById("inp-instructor");
const inpInstitucion = document.getElementById("inp-institucion");

const certNombre = document.getElementById("cert-nombre");
const certCurso = document.getElementById("cert-curso");
const certTituloTipo = document.getElementById("cert-titulo-tipo");
const certIntroTexto = document.getElementById("cert-intro-texto");
const certActividadIntro = document.getElementById("cert-actividad-intro");
const certConectorA = document.getElementById("cert-conector-a");
const certHorasContainer = document.getElementById("cert-horas-container");
const certHoras = document.getElementById("cert-horas");
const certFecha = document.getElementById("cert-fecha");
const certInstructor = document.getElementById("cert-instructor");
const certInstFirma = document.getElementById("cert-institucion-firma");
const certInstHeader = document.getElementById("cert-institucion-top");
const certNumero = document.getElementById("cert-numero");

// a) inicializar()
document.addEventListener("DOMContentLoaded", () => {
    // Setear fecha de hoy en el input
    const hoy = new Date().toISOString().split('T')[0];
    inpFecha.value = hoy;

    generarNumeroCertificado(false);
    generarSelloSVG();
    escucharCambios();
    
    // Ejecutar la primera actualización visual
    actualizarCertificado();

    // Escuchar cambios de tamaño de ventana para ajustar escudo
    window.addEventListener("resize", ajustarEscala);
});

// c) escucharCambios()
function escucharCambios() {
    const inputsTextiles = [inpNombre, inpCurso, inpHoras, inpFecha, inpInstructor, inpInstitucion];
    
    inputsTextiles.forEach(input => {
        input.addEventListener("input", actualizarCertificado);
    });

    inpTipo.addEventListener("change", actualizarCertificado);
}

// b) actualizarCertificado()
function actualizarCertificado() {
    // 1. Ocultar errores temporalmente si están editando
    document.querySelectorAll(".error-msg").forEach(el => el.style.display = "none");

    // 2. Textos Dinámicos
    const dNombre = inpNombre.value.trim();
    if (dNombre) {
        certNombre.textContent = dNombre;
        certNombre.classList.remove("cert-placeholder");
    } else {
        certNombre.textContent = "Nombre del Participante";
        certNombre.classList.add("cert-placeholder");
    }

    const dCurso = inpCurso.value.trim();
    if (dCurso) {
        certCurso.textContent = dCurso;
        certCurso.classList.remove("cert-placeholder");
    } else {
        certCurso.textContent = "Nombre del Curso";
        certCurso.classList.add("cert-placeholder");
    }

    certInstructor.textContent = inpInstructor.value.trim() || "[Nombre instructor]";
    const objInstitucion = inpInstitucion.value.trim() || "[Institución]";
    certInstFirma.textContent = objInstitucion;
    certInstHeader.textContent = objInstitucion;

    // 3. Horas condicional
    const dHoras = inpHoras.value.trim();
    if (dHoras && parseInt(dHoras) > 0) {
        certHoras.textContent = dHoras;
        certHorasContainer.style.display = "block";
    } else {
        certHorasContainer.style.display = "none";
    }

    // 4. Formatear Fecha
    const valFechaStr = inpFecha.value; // Formato YYYY-MM-DD
    if (valFechaStr) {
        // Para que se parsee en local zone y no reste un dia por UTC
        const partesFecha = valFechaStr.split('-');
        const fechaFormat = new Date(partesFecha[0], partesFecha[1] - 1, partesFecha[2]);
        
        const stringFormateada = fechaFormat.toLocaleDateString('es-ES', { 
            day: 'numeric', 
            month: 'long', 
            year: 'numeric' 
        });
        certFecha.textContent = stringFormateada;
    } else {
        certFecha.textContent = "...";
    }

    // 5. Aplicar tipo de certificado (diccionario 'textos')
    const tipoElegido = textos[inpTipo.value];
    if (tipoElegido) {
        certTituloTipo.textContent = tipoElegido.tipo;
        
        if (inpTipo.value === 'aprobacion') {
            certIntroTexto.textContent = tipoElegido.intro;
            certConectorA.style.display = "none"; // Aprobacion omite 'a:'
            certActividadIntro.textContent = tipoElegido.actividad;
        } else if (inpTipo.value === 'honor') {
            certIntroTexto.textContent = tipoElegido.intro;
            certConectorA.style.display = "none";
            certActividadIntro.textContent = tipoElegido.actividad;
        } else if (inpTipo.value === 'instructor') {
            certIntroTexto.textContent = tipoElegido.intro;
            certConectorA.style.display = "none";
            certActividadIntro.textContent = tipoElegido.actividad;
        } else {
            // Default participacion
            certIntroTexto.textContent = "Se otorga el presente certificado de";
            certConectorA.style.display = "block";
            certActividadIntro.textContent = "Por haber completado satisfactoriamente el curso";
        }
    }

    // 6. Validar encuadre
    ajustarEscala();
}

// e) ajustarEscala()
function ajustarEscala() {
    const previewPanel = document.querySelector(".panel-preview");
    const certWrapper = document.getElementById("certificado-wrapper");
    // Tamaño nativo hardcodeado
    const certW = 842; 
    
    // Obtenemos ancho disponible en el panel derecho con poco colchon de padding
    const disponible = previewPanel.clientWidth - 40; 
    
    if (disponible < certW) {
        const escala = disponible / certW;
        certWrapper.style.transform = `scale(${escala})`;
    } else {
        certWrapper.style.transform = `scale(1)`;
    }
}

// d) generarNumeroCertificado()
function generarNumeroCertificado(forzarNuevo = false) {
    const hoyStr = new Date().toISOString().split('T')[0].replace(/-/g, '');
    let seq = localStorage.getItem('cert_contador');
    let lastDate = localStorage.getItem('cert_date');

    if (!seq || lastDate !== hoyStr || forzarNuevo) {
        seq = (forzarNuevo && lastDate === hoyStr) ? parseInt(seq || "0") + 1 : 1;
    } else {
        seq = parseInt(seq);
    }
    
    // Formato: CERT-YYYYMMDD-XXXX (con ceros a la izquierda, 4 dígitos)
    const prefijo = 'CERT';
    const seqStr = seq.toString().padStart(4, '0');
    const numeroStr = `${prefijo}-${hoyStr}-${seqStr}`;
    
    certNumero.textContent = numeroStr;
    
    if (forzarNuevo) {
        localStorage.setItem('cert_contador', seq);
        localStorage.setItem('cert_date', hoyStr);
    }
}

// f) limpiarFormulario()
function limpiarFormulario() {
    document.getElementById("cert-form").reset();
    
    // Resetear fecha a hoy
    const hoy = new Date().toISOString().split('T')[0];
    inpFecha.value = hoy;
    
    generarNumeroCertificado(true);
    actualizarCertificado();
}


// g) imprimirCertificado()
function imprimirCertificado() {
    let valido = true;
    
    // Reset visual errors
    document.getElementById("error-nombre").style.display = "none";
    document.getElementById("error-curso").style.display = "none";

    // Validar nombre
    if (inpNombre.value.trim() === "") {
        document.getElementById("error-nombre").style.display = "block";
        valido = false;
    }

    // Validar curso
    if (inpCurso.value.trim() === "") {
        document.getElementById("error-curso").style.display = "block";
        valido = false;
    }

    if (valido) {
        window.print();
        generarNumeroCertificado(true); // Preparar para el siguiente luego de imprimir
    }
}

// Generador de Sello Decorativo (SVG JS Nativo)
function generarSelloSVG() {
    const ns = "http://www.w3.org/2000/svg";
    const svg = document.createElementNS(ns, "svg");
    svg.setAttribute("viewBox", "0 0 100 100");
    svg.setAttribute("width", "100%");
    svg.setAttribute("height", "100%");
    
    // Círculo principal dorado
    const circle1 = document.createElementNS(ns, "circle");
    circle1.setAttribute("cx", "50");
    circle1.setAttribute("cy", "50");
    circle1.setAttribute("r", "40");
    circle1.setAttribute("fill", "#FFFDF5");
    circle1.setAttribute("stroke", "#C9A84C");
    circle1.setAttribute("stroke-width", "4");
    
    // Círculo interior
    const circle2 = document.createElementNS(ns, "circle");
    circle2.setAttribute("cx", "50");
    circle2.setAttribute("cy", "50");
    circle2.setAttribute("r", "34");
    circle2.setAttribute("fill", "none");
    circle2.setAttribute("stroke", "#8B7536");
    circle2.setAttribute("stroke-width", "1");
    circle2.setAttribute("stroke-dasharray", "4 2");

    // Texto en arco usando textPath
    const path = document.createElementNS(ns, "path");
    // Un path invisible para guiar texto
    path.setAttribute("id", "arco-sello");
    path.setAttribute("d", "M 20,50 a 30,30 0 1,1 60,0"); // Semicirculo superior
    path.setAttribute("fill", "transparent");

    const textPathWrapper = document.createElementNS(ns, "text");
    textPathWrapper.setAttribute("fill", "#8B7536");
    textPathWrapper.setAttribute("font-size", "10");
    textPathWrapper.setAttribute("font-weight", "bold");
    textPathWrapper.setAttribute("font-family", "Georgia");
    textPathWrapper.setAttribute("letter-spacing", "2");

    const textPath = document.createElementNS(ns, "textPath");
    textPath.setAttribute("href", "#arco-sello");
    textPath.setAttribute("startOffset", "50%");
    textPath.setAttribute("text-anchor", "middle");
    textPath.textContent = "★ OFICIAL ★";

    const estrella = document.createElementNS(ns, "text");
    estrella.setAttribute("x", "50");
    estrella.setAttribute("y", "62");
    estrella.setAttribute("fill", "#C9A84C");
    estrella.setAttribute("font-size", "24");
    estrella.setAttribute("text-anchor", "middle");
    estrella.textContent = "✦";

    svg.appendChild(circle1);
    svg.appendChild(circle2);
    svg.appendChild(path);
    textPathWrapper.appendChild(textPath);
    svg.appendChild(textPathWrapper);
    svg.appendChild(estrella);

    document.getElementById("cert-sello-container").appendChild(svg);
}
