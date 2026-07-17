const catalogo = document.getElementById("catalogo");
const listaCarrito = document.getElementById("lista-carrito");
const totalPrecio = document.getElementById("total-precio");
const contadorProductos = document.getElementById("contador-productos");
const btnPagar = document.getElementById("btn-pagar");
const btnVaciar = document.getElementById("btn-vaciar");

let productos = [];
let carrito = JSON.parse(localStorage.getItem("carrito")) || [];

async function cargarProductos() {
  try {
    const respuesta = await fetch("productos.json");
    if (!respuesta.ok) throw new Error("No se pudo cargar el JSON");
    productos = await respuesta.json();
    renderizarCatalogo();
    actualizarCarrito();
  } catch (error) {
    catalogo.innerHTML = "<p>No fue posible cargar el catálogo.</p>";
  }
}

function renderizarCatalogo() {
  catalogo.innerHTML = "";

  productos.forEach((producto) => {
    const card = document.createElement("article");
    card.className = "card";
    card.innerHTML = `
      <span class="badge">${producto.categoria}</span>
      <h3>${producto.nombre}</h3>
      <p class="precio">$${producto.precio.toFixed(2)}</p>
      <button type="button" data-id="${producto.id}">Agregar al carrito</button>
    `;
    catalogo.appendChild(card);
  });
}

function guardarCarrito() {
  localStorage.setItem("carrito", JSON.stringify(carrito));
}

function agregarAlCarrito(id) {
  const producto = productos.find((item) => item.id === id);
  if (!producto) return;

  const existente = carrito.find((item) => item.id === id);

  if (existente) {
    existente.cantidad += 1;
  } else {
    carrito.push({ ...producto, cantidad: 1 });
  }

  guardarCarrito();
  actualizarCarrito();
  Swal.fire({
    icon: "success",
    title: "Producto agregado",
    text: `${producto.nombre} fue añadido al carrito.`,
    timer: 1200,
    showConfirmButton: false
  });
}

function quitarUnidad(id) {
  const item = carrito.find((producto) => producto.id === id);
  if (!item) return;

  item.cantidad -= 1;

  if (item.cantidad <= 0) {
    carrito = carrito.filter((producto) => producto.id !== id);
  }

  guardarCarrito();
  actualizarCarrito();
}

function eliminarProducto(id) {
  carrito = carrito.filter((producto) => producto.id !== id);
  guardarCarrito();
  actualizarCarrito();
}

function vaciarCarrito() {
  carrito = [];
  guardarCarrito();
  actualizarCarrito();
}

function actualizarCarrito() {
  listaCarrito.innerHTML = "";

  if (carrito.length === 0) {
    listaCarrito.innerHTML = "<li>Tu carrito está vacío.</li>";
    totalPrecio.textContent = "0.00";
    contadorProductos.textContent = "0";
    return;
  }

  let total = 0;
  let unidades = 0;

  carrito.forEach((producto) => {
    total += producto.precio * producto.cantidad;
    unidades += producto.cantidad;

    const li = document.createElement("li");
    li.innerHTML = `
      <div class="item-info">
        <span class="item-nombre">${producto.nombre}</span>
        <span class="item-meta">$${producto.precio.toFixed(2)} x ${producto.cantidad}</span>
      </div>
      <div class="controls">
        <button type="button" class="btn-cantidad" data-action="minus" data-id="${producto.id}">−</button>
        <span class="cantidad">${producto.cantidad}</span>
        <button type="button" class="btn-cantidad" data-action="plus" data-id="${producto.id}">+</button>
        <button type="button" class="btn-quitar" data-action="delete" data-id="${producto.id}">Eliminar</button>
      </div>
    `;
    listaCarrito.appendChild(li);
  });

  totalPrecio.textContent = total.toFixed(2);
  contadorProductos.textContent = unidades;
}

catalogo.addEventListener("click", (event) => {
  const boton = event.target.closest("button[data-id]");
  if (!boton) return;
  agregarAlCarrito(Number(boton.dataset.id));
});

listaCarrito.addEventListener("click", (event) => {
  const boton = event.target.closest("button[data-action]");
  if (!boton) return;

  const id = Number(boton.dataset.id);
  const action = boton.dataset.action;

  if (action === "plus") agregarAlCarrito(id);
  if (action === "minus") quitarUnidad(id);
  if (action === "delete") eliminarProducto(id);
});

btnVaciar.addEventListener("click", () => {
  if (carrito.length === 0) return;

  Swal.fire({
    icon: "warning",
    title: "¿Vaciar carrito?",
    text: "Se eliminarán todos los productos seleccionados.",
    showCancelButton: true,
    confirmButtonText: "Sí, vaciar",
    cancelButtonText: "Cancelar"
  }).then((result) => {
    if (result.isConfirmed) {
      vaciarCarrito();
      Swal.fire({
        icon: "success",
        title: "Carrito vacío",
        timer: 1200,
        showConfirmButton: false
      });
    }
  });
});

btnPagar.addEventListener("click", () => {
  if (carrito.length === 0) {
    Swal.fire({
      icon: "info",
      title: "Tu carrito está vacío",
      text: "Agrega productos antes de finalizar."
    });
    return;
  }

  const total = carrito.reduce((acc, producto) => acc + producto.precio * producto.cantidad, 0);
  const unidades = carrito.reduce((acc, producto) => acc + producto.cantidad, 0);

  Swal.fire({
    icon: "success",
    title: "Compra finalizada",
    html: `<p>Productos: <strong>${unidades}</strong></p><p>Total: <strong>$${total.toFixed(2)}</strong></p>`,
    confirmButtonText: "Aceptar"
  });

  vaciarCarrito();
});

cargarProductos();