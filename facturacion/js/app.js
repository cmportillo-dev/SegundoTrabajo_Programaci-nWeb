// Variable global de moneda
let monedaVigente = 'Gs. ';

// AL CARGAR LA PÁGINA
document.addEventListener('DOMContentLoaded', () => {
    // Generar u obtener número de factura
    generarNumeroFactura(false);

    // Setear fecha de hoy por defecto
    const fechaInput = document.getElementById('clienteFecha');
    const hoy = new Date().toISOString().split('T')[0];
    fechaInput.value = hoy;

    // Agregar la primera fila vacía
    agregarFila();

    // Actualizar moneda inicial
    actualizarMoneda();
});

// a) agregarFila()
function agregarFila() {
    const tbody = document.getElementById('productsBody');
    const rowCount = tbody.children.length;

    const tr = document.createElement('tr');
    tr.className = 'item-row';

    tr.innerHTML = `
        <td class="text-center row-num">${rowCount + 1}</td>
        <td>
            <input type="text" class="input-desc" placeholder="Descripción del producto o servicio" required>
        </td>
        <td>
            <input type="number" class="input-qty text-right" value="1" min="1" step="1" required oninput="calcularSubtotal(this.closest('tr'))">
        </td>
        <td>
            <input type="number" class="input-price text-right" value="0.00" min="0" step="0.01" required oninput="calcularSubtotal(this.closest('tr'))">
        </td>
        <td>
            <input type="number" class="input-subtotal text-right" value="0.00" readonly>
        </td>
        <td class="text-center no-print">
            <button type="button" class="btn-icon" onclick="eliminarFila(this)" title="Eliminar fila">✕</button>
        </td>
    `;

    tbody.appendChild(tr);
    actualizarNumerosFila();
    calcularTotales();

    // Evento para auto-agregar fila si presiona Tab en el input de precio
    const inputPrice = tr.querySelector('.input-price');
    inputPrice.addEventListener('keydown', function (e) {
        if (e.key === 'Tab' && !e.shiftKey) {
            // Check si es la última fila
            const esUltimaFila = !tr.nextElementSibling;
            if (esUltimaFila) {
                e.preventDefault();
                agregarFila();
                // Focus en la descripción de la nueva fila
                setTimeout(() => {
                    tr.nextElementSibling.querySelector('.input-desc').focus();
                }, 10);
            }
        }
    });
}

// b) eliminarFila(btn)
function eliminarFila(btn) {
    const tbody = document.getElementById('productsBody');
    const row = btn.closest('tr');

    if (tbody.children.length > 1) {
        tbody.removeChild(row);
        actualizarNumerosFila();
        calcularTotales();
    }
}

// c) calcularSubtotal(fila)
function calcularSubtotal(fila) {
    const inputQty = fila.querySelector('.input-qty');
    const inputPrice = fila.querySelector('.input-price');
    const inputSubtotal = fila.querySelector('.input-subtotal');

    const qty = parseFloat(inputQty.value) || 0;
    const price = parseFloat(inputPrice.value) || 0;

    const subtotal = qty * price;
    inputSubtotal.value = subtotal.toFixed(2);

    calcularTotales();
}

// d) calcularTotales()
function calcularTotales() {
    const subtotales = document.querySelectorAll('.input-subtotal');
    let subtotalGeneral = 0;

    subtotales.forEach(input => {
        subtotalGeneral += parseFloat(input.value) || 0;
    });

    const iva = subtotalGeneral * 0.10;
    const totalFinal = subtotalGeneral + iva;

    document.getElementById('txtSubtotal').textContent = `${monedaVigente}${subtotalGeneral.toFixed(2)}`;
    document.getElementById('txtIva').textContent = `${monedaVigente}${iva.toFixed(2)}`;
    document.getElementById('txtTotal').textContent = `${monedaVigente}${totalFinal.toFixed(2)}`;
}

// Auxiliar: Mantener la numeración correcta tras borrar filas
function actualizarNumerosFila() {
    const nums = document.querySelectorAll('.row-num');
    nums.forEach((td, index) => {
        td.textContent = index + 1;
    });
}

// Auxiliar: Cambiar moneda
function actualizarMoneda() {
    monedaVigente = document.getElementById('monedaSelect').value;
    calcularTotales();
}

// e) generarNumeroFactura()
function generarNumeroFactura(forzarNuevo = false) {
    const hoyStr = new Date().toISOString().split('T')[0].replace(/-/g, '');
    let seq = localStorage.getItem('facturaSeq');
    let lastDate = localStorage.getItem('facturaDate');

    if (!seq || lastDate !== hoyStr || forzarNuevo) {
        seq = (forzarNuevo && lastDate === hoyStr) ? parseInt(seq || "0") + 1 : 1;
    } else {
        seq = parseInt(seq);
    }

    // Formatear: FAC-YYYYMMDD-XXXX
    const prefijo = 'FAC';
    const seqStr = seq.toString().padStart(4, '0');
    const numeroStr = `${prefijo}-${hoyStr}-${seqStr}`;

    document.getElementById('numeroFactura').textContent = numeroStr;

    if (forzarNuevo) {
        localStorage.setItem('facturaSeq', seq);
        localStorage.setItem('facturaDate', hoyStr);
    }
}

// f) validarFormulario()
function validarFormulario() {
    let valido = true;

    // Ocultar todos los mensajes primero
    document.querySelectorAll('.error-msg').forEach(el => el.style.display = 'none');

    // Validar Nombre
    const nombre = document.getElementById('clienteNombre');
    if (!nombre.value.trim()) {
        document.getElementById('errorNombre').style.display = 'block';
        valido = false;
    }

    // Validar RUC
    const ruc = document.getElementById('clienteRuc');
    if (!ruc.value.trim() || ruc.value.trim().length < 6) {
        document.getElementById('errorRuc').style.display = 'block';
        valido = false;
    }

    // Validar Fecha
    const fecha = document.getElementById('clienteFecha');
    if (!fecha.value) {
        document.getElementById('errorFecha').style.display = 'block';
        valido = false;
    }

    // Validar que haya al menos 1 fila con monto > 0
    let algunProductoValido = false;
    const filas = document.querySelectorAll('.item-row');

    filas.forEach(fila => {
        const desc = fila.querySelector('.input-desc').value.trim();
        const qty = parseFloat(fila.querySelector('.input-qty').value) || 0;
        const price = parseFloat(fila.querySelector('.input-price').value) || 0;

        if (desc !== '' && qty > 0 && price >= 0) {
            algunProductoValido = true;
        }
    });

    if (!algunProductoValido) {
        document.getElementById('errorProductos').style.display = 'block';
        valido = false;
    }

    return valido;
}

// g) imprimirFactura()
function imprimirFactura() {
    if (validarFormulario()) {
        // Guardar secuencia de número para que la próxima factura sea distinta
        generarNumeroFactura(true);
        window.print();
    }
}

// h) limpiarTodo()
function limpiarTodo() {
    if (confirm("¿Estás seguro de limpiar la factura actual?")) {
        // Reset form
        document.getElementById('customer-form').reset();

        // Reset fecha a hoy
        const hoy = new Date().toISOString().split('T')[0];
        document.getElementById('clienteFecha').value = hoy;

        // Reset tabla
        const tbody = document.getElementById('productsBody');
        tbody.innerHTML = '';
        agregarFila();

        // Ocultar mensajes de error
        document.querySelectorAll('.error-msg').forEach(el => el.style.display = 'none');

        // Forzar la creación de un nuevo número de factura en UI 
        // y persistiendolo directamente en Local Storage.
        generarNumeroFactura(true);

        // Actualizar totales y moneda
        actualizarMoneda();
    }
}
