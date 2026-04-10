// =====================
// BASE DE DATOS LOCAL
// =====================
let productos = JSON.parse(localStorage.getItem("productos")) || [
    { nombre: "Laptop HP", cantidad: 25, ubicacion: "A-1" },
    { nombre: "Zapatos", cantidad: 4, ubicacion: "B-2" }
];

let movimientos = JSON.parse(localStorage.getItem("movimientos")) || [];
let usuarios = JSON.parse(localStorage.getItem("usuarios")) || [
    { nombre: "Admin", correo: "admin@test.com" }
];

// =====================
// GUARDAR
// =====================
function guardar() {
    localStorage.setItem("productos", JSON.stringify(productos));
    localStorage.setItem("movimientos", JSON.stringify(movimientos));
    localStorage.setItem("usuarios", JSON.stringify(usuarios));
}

// =====================
// INVENTARIO
// =====================
function renderInventario() {
    let tabla = document.getElementById("tabla");
    if (!tabla) return;

    tabla.innerHTML = "";

    let total = 0, bajo = 0, agotado = 0;

    productos.forEach((p, i) => {

        let estado = "Disponible";
        let clase = "disponible";

        if (p.cantidad === 0) {
            estado = "Agotado";
            clase = "agotado";
            agotado++;
        } else if (p.cantidad < 5) {
            estado = "Bajo Stock";
            clase = "bajo";
            bajo++;
        }

        total += p.cantidad;

        tabla.innerHTML += `
        <tr>
            <td>${p.nombre}</td>
            <td>${p.cantidad}</td>
            <td>${p.ubicacion}</td>
            <td class="${clase}">${estado}</td>
            <td>
                <button onclick="entrada(${i})">➕</button>
                <button onclick="salida(${i})">➖</button>
                <button onclick="eliminar(${i})">🗑</button>
            </td>
        </tr>`;
    });

    document.getElementById("stockTotal").innerText = total;
    document.getElementById("bajoStock").innerText = bajo;
    document.getElementById("agotados").innerText = agotado;

    guardar();
}

// =====================
// AGREGAR PRODUCTO
// =====================
function agregarProducto() {
    let nombre = prompt("Nombre:");
    let cantidad = parseInt(prompt("Cantidad:"));
    let ubicacion = prompt("Ubicación:");

    if (nombre && !isNaN(cantidad)) {
        productos.push({ nombre, cantidad, ubicacion });
        guardar();
        renderInventario();
    }
}

// =====================
// ELIMINAR
// =====================
function eliminar(i) {
    productos.splice(i, 1);
    guardar();
    renderInventario();
}

// =====================
// MOVIMIENTOS
// =====================
function entrada(i) {
    let cantidad = parseInt(prompt("Cantidad a ingresar:"));
    if (!isNaN(cantidad)) {
        productos[i].cantidad += cantidad;

        movimientos.push({
            tipo: "Entrada",
            producto: productos[i].nombre,
            cantidad,
            fecha: new Date().toLocaleString()
        });

        guardar();
        renderInventario();
        renderMovimientos();
    }
}

function salida(i) {
    let cantidad = parseInt(prompt("Cantidad a retirar:"));
    if (!isNaN(cantidad)) {
        productos[i].cantidad -= cantidad;

        movimientos.push({
            tipo: "Salida",
            producto: productos[i].nombre,
            cantidad,
            fecha: new Date().toLocaleString()
        });

        guardar();
        renderInventario();
        renderMovimientos();
    }
}

// =====================
// TABLA MOVIMIENTOS
// =====================
function renderMovimientos() {
    let tabla = document.getElementById("tablaMovimientos");
    if (!tabla) return;

    tabla.innerHTML = "";

    movimientos.forEach(m => {
        tabla.innerHTML += `
        <tr>
            <td>${m.tipo}</td>
            <td>${m.producto}</td>
            <td>${m.cantidad}</td>
            <td>${m.fecha}</td>
        </tr>`;
    });
}

// =====================
// USUARIOS
// =====================
function agregarUsuario() {
    let nombre = prompt("Nombre:");
    let correo = prompt("Correo:");

    if (nombre && correo) {
        usuarios.push({ nombre, correo });
        guardar();
        renderUsuarios();
    }
}

function renderUsuarios() {
    let tabla = document.getElementById("tablaUsuarios");
    if (!tabla) return;

    tabla.innerHTML = "";

    usuarios.forEach(u => {
        tabla.innerHTML += `
        <tr>
            <td>${u.nombre}</td>
            <td>${u.correo}</td>
        </tr>`;
    });
}

// =====================
// REPORTES
// =====================
function renderReportes() {

    let totalProductos = productos.length;
    let totalStock = productos.reduce((acc, p) => acc + p.cantidad, 0);
    let totalMov = movimientos.length;

    // CARDS
    let p1 = document.getElementById("totalProductos");
    let p2 = document.getElementById("totalStock");
    let p3 = document.getElementById("totalMovimientos");

    if (p1) p1.innerText = totalProductos;
    if (p2) p2.innerText = totalStock;
    if (p3) p3.innerText = totalMov;

    // DETALLE
    let div = document.getElementById("reportes");
    if (!div) return;

    // calcular entradas y salidas
    let entradas = movimientos
        .filter(m => m.tipo === "Entrada")
        .reduce((acc, m) => acc + m.cantidad, 0);

    let salidas = movimientos
        .filter(m => m.tipo === "Salida")
        .reduce((acc, m) => acc + m.cantidad, 0);

    div.innerHTML = `
        <h3>Resumen</h3>
        <p>Entradas totales: <b style="color:green;">${entradas}</b></p>
        <p>Salidas totales: <b style="color:red;">${salidas}</b></p>
    `;
}


// =====================
// INICIO
// =====================
renderInventario();
renderMovimientos();
renderUsuarios();
renderReportes();
function registrarMovimiento() {

    let producto = document.getElementById("prodMov").value;
    let cantidad = parseInt(document.getElementById("cantMov").value);
    let tipo = document.getElementById("tipoMov").value;

    if (!producto || isNaN(cantidad) || cantidad <= 0) {
        alert("Datos inválidos");
        return;
    }

    // Buscar producto existente
    let index = productos.findIndex(p => p.nombre === producto);

    if (index === -1) {
        alert("Producto no existe en inventario");
        return;
    }

    // Aplicar movimiento
    if (tipo === "Entrada") {
        productos[index].cantidad += cantidad;
    } else {

        if (cantidad > productos[index].cantidad) {
            alert("No hay suficiente stock");
            return;
        }

        productos[index].cantidad -= cantidad;
    }

    // Guardar movimiento
    movimientos.push({
        tipo,
        producto,
        cantidad,
        fecha: new Date().toLocaleString()
    });

    guardar();
    renderMovimientos();
    renderInventario();

    // Limpiar inputs
    document.getElementById("prodMov").value = "";
    document.getElementById("cantMov").value = "";
}
function iniciarScanner() {

    let scanner = new Html5Qrcode("reader");

    scanner.start(
        { facingMode: "environment" },
        {
            fps: 10,
            qrbox: 250
        },
        (decodedText) => {

            // AUTO LLENA EL PRODUCTO
            let input = document.getElementById("prodMov");
            if (input) input.value = decodedText;

            alert("Producto detectado: " + decodedText);
        }
    );
}