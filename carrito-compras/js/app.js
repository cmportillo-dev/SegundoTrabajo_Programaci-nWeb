// 1. DATOS DE PRODUCTOS
const productos = [
    { id: 1, nombre: "Mouse Inalámbrico", precio: 85000, categoria: "Periféricos", stock: 10, emoji: "🖱" },
    { id: 2, nombre: "Teclado Mecánico", precio: 220000, categoria: "Periféricos", stock: 5, emoji: "⌨" },
    { id: 3, nombre: "Monitor 24\"", precio: 950000, categoria: "Monitores", stock: 3, emoji: "🖥" },
    { id: 4, nombre: "Auriculares Bluetooth", precio: 175000, categoria: "Audio", stock: 8, emoji: "🎧" },
    { id: 5, nombre: "Webcam Full HD", precio: 130000, categoria: "Periféricos", stock: 6, emoji: "📷" },
    { id: 6, nombre: "Disco SSD 480GB", precio: 280000, categoria: "Almacenamiento", stock: 4, emoji: "💾" },
    { id: 7, nombre: "Memoria RAM 8GB", precio: 195000, categoria: "Componentes", stock: 7, emoji: "🧠" },
    { id: 8, nombre: "Hub USB-C 7en1", precio: 110000, categoria: "Periféricos", stock: 9, emoji: "🔌" },
    { id: 9, nombre: "Silla Ergonómica", precio: 1200000, categoria: "Mobiliario", stock: 2, emoji: "🪑" },
    { id: 10, nombre: "Mousepad XL", precio: 55000, categoria: "Accesorios", stock: 15, emoji: "🟫" },
    { id: 11, nombre: "Lámpara LED de Escritorio", precio: 95000, categoria: "Accesorios", stock: 6, emoji: "💡" },
    { id: 12, nombre: "Soporte para Laptop", precio: 120000, categoria: "Accesorios", stock: 8, emoji: "📐" }
];

// Mapeo visual de categorias para colores de tarjetas
const mapColorCategoria = {
    "Periféricos": "var(--cat-perif)",
    "Monitores": "var(--cat-mon)",
    "Audio": "var(--cat-audio)",
    "Almacenamiento": "var(--cat-almac)",
    "Componentes": "var(--cat-comp)",
    "Mobiliario": "var(--cat-mob)",
    "Accesorios": "var(--cat-acc)",
};

// Estado Global
let carrito = [];
let productosFiltrados = [...productos];

// Formateador Gs.
const formatoPYG = new Intl.NumberFormat('es-PY', { style: 'currency', currency: 'PYG' });
function formatCurrency(num) {
    // Force "Gs." format instead of standard local sometimes replacing it with PYG literal.
    return "Gs. " + new Intl.NumberFormat('es-PY').format(num);
}

// Inicialización
document.addEventListener("DOMContentLoaded", () => {
    generarCategorias();
    cargarCarrito(); // Al cargar el carrito, llama a renderCarrito automaticaente.
    aplicarFiltros(); // Llama a renderProductos

    // Bindings de filtros
    document.getElementById("buscador").addEventListener("input", aplicarFiltros);
    document.getElementById("filtro-categoria").addEventListener("change", aplicarFiltros);
    document.getElementById("filtro-orden").addEventListener("change", aplicarFiltros);
});

// 4. LOGICA CARRITO

// f) cargarCarrito()
function cargarCarrito() {
    const guardado = localStorage.getItem("carrito_items");
    if (guardado) {
        carrito = JSON.parse(guardado);
    } else {
        carrito = [];
    }
    renderCarrito();
}

// e) guardarCarrito()
function guardarCarrito() {
    localStorage.setItem("carrito_items", JSON.stringify(carrito));
}

// a) agregarAlCarrito(idProducto, targetCantidad)
function agregarAlCarrito(btnDOM, idProducto, cantInputId) {
    const productoBase = productos.find(p => p.id === idProducto);
    if (!productoBase) return;

    // Se lee la intencion del usuario desde el input intermedio
    const inputVisual = document.getElementById(cantInputId);
    let intencionCant = parseInt(inputVisual.value);

    // Validar en el vector
    const itemCarritoObj = carrito.find(item => item.id === idProducto);
    const cantActualEnCarrito = itemCarritoObj ? itemCarritoObj.cantidad : 0;

    // Cap: no pasarse del stock base real logico publico
    if (cantActualEnCarrito + intencionCant > productoBase.stock) {
        // Reducimos la intencion para que el total en carrito sea el Maximo
        intencionCant = productoBase.stock - cantActualEnCarrito;
    }

    if (intencionCant <= 0) return; // ya tienen el limite en el carrito o intento agregar 0.

    // Mutation
    if (itemCarritoObj) {
        itemCarritoObj.cantidad += intencionCant;
    } else {
        carrito.push({
            id: productoBase.id,
            nombre: productoBase.nombre,
            precio: productoBase.precio,
            emoji: productoBase.emoji,
            cantidad: intencionCant
        });
    }

    guardarCarrito();
    renderCarrito();
    renderProductos(productosFiltrados); // Refresca las tarjetas para deshabilitar + / botones agotados en vivo

    // FeedBack visual del boton
    const textOld = btnDOM.textContent;
    btnDOM.textContent = "✓ Agregado";
    btnDOM.classList.add("success-anim");
    setTimeout(() => {
        btnDOM.textContent = textOld;
        btnDOM.classList.remove("success-anim");
    }, 1500);
}

// b) eliminarDelCarrito(id)
function eliminarDelCarrito(idProducto) {
    carrito = carrito.filter(item => item.id !== idProducto);
    guardarCarrito();
    renderCarrito();
    renderProductos(productosFiltrados); // sync inputs UI
}

// c) cambiarCantidad(id, mod) -> mod = 1 o -1 originados del carrito
function cambiarCantidadEnCarrito(idProducto, mod) {
    const pbase = productos.find(p => p.id === idProducto);
    let item = carrito.find(c => c.id === idProducto);
    if (!item) return;

    let target = item.cantidad + mod;
    if (target <= 0) {
        eliminarDelCarrito(idProducto);
    } else {
        if (target <= pbase.stock) {
            item.cantidad = target;
            guardarCarrito();
            renderCarrito();
            renderProductos(productosFiltrados); // sync main cards input constraint visual
        }
    }
}

// d) vaciarCarrito()
function vaciarCarrito() {
    if (carrito.length === 0) return;
    if (confirm("¿Estás seguro de vaciar todo el carrito?")) {
        carrito = [];
        guardarCarrito();
        renderCarrito();
        renderProductos(productosFiltrados);
    }
}

// g) calcularTotales()
function calcularTotales() {
    let subtotal = carrito.reduce((acc, item) => acc + (item.precio * item.cantidad), 0);
    let iva = subtotal * 0.10;
    let total = subtotal + iva;
    let cantidadItems = carrito.reduce((acc, item) => acc + item.cantidad, 0);

    return { subtotal, iva, total, cantidadItems };
}

// Manejes de Inputs visuales estaticos (No es carrito auth)
function qtyStepper(inputId, modification, maxStock, idProd) {
    const el = document.getElementById(inputId);
    let v = parseInt(el.value) + modification;

    // Obtener cantidad de esto en el carrito, para NO permitir pedir mas alla del stock remanente
    const cItem = carrito.find(x => x.id === idProd);
    let encart = cItem ? cItem.cantidad : 0;
    let stockVirtual = maxStock - encart;

    if (v < 1) v = 1;
    if (v > stockVirtual) v = stockVirtual;
    if (stockVirtual === 0) v = 0; // Agotado

    el.value = v;
}


// h) aplicarFiltros()
function aplicarFiltros() {
    const textoBusqueda = document.getElementById("buscador").value.toLowerCase();
    const cat = document.getElementById("filtro-categoria").value;
    const ord = document.getElementById("filtro-orden").value;

    productosFiltrados = productos.filter(p => {
        const p1 = p.nombre.toLowerCase().includes(textoBusqueda);
        const p2 = (cat === "todas" || p.categoria === cat);
        return p1 && p2;
    });

    productosFiltrados.sort((a, b) => {
        if (ord === "precio-asc") return a.precio - b.precio;
        if (ord === "precio-desc") return b.precio - a.precio;
        if (ord === "nombre") return a.nombre.localeCompare(b.nombre);
        // "relevancia" usa default id sort
        return a.id - b.id;
    });

    document.getElementById("contador-resultados").textContent = `${productosFiltrados.length} ${productosFiltrados.length === 1 ? 'producto' : 'productos'}`;
    renderProductos(productosFiltrados);
}

// 5. RENDERIZADO DOM

function generarCategorias() {
    const cats = new Set(productos.map(p => p.categoria));
    const sel = document.getElementById("filtro-categoria");
    cats.forEach(c => {
        const option = document.createElement("option");
        option.value = c;
        option.textContent = c;
        sel.appendChild(option);
    });
}

function renderProductos(lista) {
    const container = document.getElementById("grid-productos");
    container.innerHTML = "";

    if (lista.length === 0) {
        container.innerHTML = `<div class="empty-cart"><p>No se encontraron productos coincidentes.</p></div>`;
        return;
    }

    lista.forEach(prod => {
        const card = document.createElement("article");
        card.className = "card-prod";

        // Cuanto nos queda logicamente p/ pedir?
        const cItem = carrito.find(x => x.id === prod.id);
        const inCart = cItem ? cItem.cantidad : 0;
        const available = prod.stock - inCart;

        const bgColor = mapColorCategoria[prod.categoria] || "#ccc";
        const inputStrId = `inp-prod-qty-${prod.id}`;

        // Bloque visual de status (Agotado vs cantidad)
        let disabledBtnStr = available <= 0 ? "disabled" : "";
        let stockTagStr = available <= 0
            ? `<span class="stock-out">Sin stock (Agotado)</span>`
            : `${available} unidades disponibles`;
        let minVal = available <= 0 ? 0 : 1;

        card.innerHTML = `
            <div class="card-visual" style="background-color: ${bgColor};">
                <span class="card-badge">${prod.categoria}</span>
                ${prod.emoji}
            </div>
            <div class="card-body">
                <h3 class="card-nombre">${prod.nombre}</h3>
                <p class="card-precio">${formatCurrency(prod.precio)}</p>
                <p class="card-stock">${stockTagStr}</p>
                
                <div class="card-acciones">
                    <div class="control-cant-inline">
                        <button class="btn-cant" ${disabledBtnStr} onclick="qtyStepper('${inputStrId}', -1, ${prod.stock}, ${prod.id})">−</button>
                        <input type="number" readonly id="${inputStrId}" class="inp-cant" value="${minVal}" min="${minVal}">
                        <button class="btn-cant" ${disabledBtnStr} onclick="qtyStepper('${inputStrId}', 1, ${prod.stock}, ${prod.id})">+</button>
                    </div>
                    <button class="btn-add" ${disabledBtnStr}>
                        ${available <= 0 ? 'Sin stock' : 'Agregar al carrito'}
                    </button>
                </div>
            </div>
        `;

        // Vinculacion listener puro del boton addToCart
        const btnAdd = card.querySelector(".btn-add");
        btnAdd.addEventListener("click", () => {
            agregarAlCarrito(btnAdd, prod.id, inputStrId);
        });

        container.appendChild(card);
    });
}

function renderCarrito() {
    const listCont = document.getElementById("lista-carrito");
    listCont.innerHTML = "";

    const totales = calcularTotales();

    // Updates UI globals
    document.getElementById("badge-contador").textContent = totales.cantidadItems;
    document.getElementById("cart-items-count").textContent = totales.cantidadItems;

    document.getElementById("span-subtotal").textContent = formatCurrency(totales.subtotal);
    document.getElementById("span-iva").textContent = formatCurrency(totales.iva);
    document.getElementById("span-total").textContent = formatCurrency(totales.total);

    const btnComprar = document.getElementById("btn-comprar");

    if (carrito.length === 0) {
        listCont.innerHTML = `
            <div class="empty-cart">
                <div class="empty-cart-icon">🛒</div>
                <p>Tu carrito está vacío</p>
            </div>
        `;
        btnComprar.disabled = true;
        return;
    }

    btnComprar.disabled = false;

    // Render Items
    carrito.forEach(item => {
        const cdiv = document.createElement("div");
        cdiv.className = "cart-item";

        cdiv.innerHTML = `
            <div class="cart-item-emoji">${item.emoji}</div>
            <div class="cart-item-info">
                <div class="item-nombre">${item.nombre}</div>
                <div class="item-precio">${formatCurrency(item.precio)}</div>
                
                <div class="control-cant-inline">
                    <button class="btn-cant btn-sub">-</button>
                    <input type="text" class="inp-cant" value="${item.cantidad}" readonly>
                    <button class="btn-cant btn-plus">+</button>
                </div>
            </div>
            <div class="cart-item-sub">
                ${formatCurrency(item.precio * item.cantidad)}
            </div>
            <button class="btn-del">×</button>
        `;

        // Listeners
        cdiv.querySelector(".btn-sub").onclick = () => cambiarCantidadEnCarrito(item.id, -1);
        cdiv.querySelector(".btn-plus").onclick = () => cambiarCantidadEnCarrito(item.id, 1);
        cdiv.querySelector(".btn-del").onclick = () => eliminarDelCarrito(item.id);

        listCont.appendChild(cdiv);
    });
}

// 7. COMPROBANTE PDF
function generarComprobante() {
    if (carrito.length === 0) return;

    // 1. Contador seq
    let s = localStorage.getItem("comp_contador");
    let seq = s ? parseInt(s) : 1;

    const hoyStr = new Date().toISOString().split('T')[0].replace(/-/g, '');
    const seqStr = seq.toString().padStart(4, '0');
    const compNro = `COMP-${hoyStr}-${seqStr}`;

    // Format Date local
    const fStr = new Date().toLocaleDateString('es-ES', { day: 'numeric', month: 'long', year: 'numeric' });

    // 2. Poblar header Print
    document.getElementById("comp-numero").textContent = compNro;
    document.getElementById("comp-fecha").textContent = fStr;

    // 3. Poblar Body tabla
    const tb = document.getElementById("comp-body");
    tb.innerHTML = "";

    carrito.forEach((item, index) => {
        const tr = document.createElement("tr");
        tr.innerHTML = `
            <td>${index + 1}</td>
            <td>${item.nombre}</td>
            <td style="text-align: center;">${item.cantidad}</td>
            <td style="text-align: right;">${formatCurrency(item.precio)}</td>
            <td style="text-align: right; font-weight: bold;">${formatCurrency(item.precio * item.cantidad)}</td>
        `;
        tb.appendChild(tr);
    });

    // 4. Poblar Totals Print
    const t = calcularTotales();
    document.getElementById("comp-subtotal").textContent = formatCurrency(t.subtotal);
    document.getElementById("comp-iva").textContent = formatCurrency(t.iva);
    document.getElementById("comp-total").textContent = formatCurrency(t.total);

    // 5. PRINT
    window.print();

    // 6. Incrementar contador despues de imprimir
    localStorage.setItem("comp_contador", seq + 1);
}
