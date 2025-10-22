// --- 1. Definición de Clases ---

class Producto {
    #id;
    #nombre;
    #precio;
    #categoria;

    constructor(id, nombre, precio, categoria) {
        this.#id = id;
        this.#nombre = nombre;
        this.#precio = precio;
        this.#categoria = categoria;
    }

    // Getters
    getId() { return this.#id; }
    getNombre() { return this.#nombre; }
    getPrecio() { return this.#precio; }
    getCategoria() { return this.#categoria; }

    calcularImpuesto() {
        return this.#precio * 0.10;
    }

    mostrarInformacion() {
        const impuesto = this.calcularImpuesto();
        const precioConImpuesto = this.#precio + impuesto;
        const botonAgregar = `<button class="btn-agregar" data-id="${this.getId()}">Añadir al Carrito</button>`;

        return `
            <h2>${this.#nombre}</h2>
            <p>Precio: $${this.#precio.toFixed(2)}</p>
            <p class="categoria">Categoría: ${this.#categoria}</p>
            <p class="impuesto">Impuesto: $${impuesto.toFixed(2)}</p>
            <p><strong>Precio Final: $${precioConImpuesto.toFixed(2)}</strong></p>
            ${botonAgregar}
        `;
    }
}

class Electronico extends Producto {
    #marca;
    #modelo;
    constructor(id, nombre, precio, marca, modelo) {
        super(id, nombre, precio, "Electrónicos");
        this.#marca = marca;
        this.#modelo = modelo;
    }
    calcularImpuesto() {
        return this.getPrecio() * 0.15; // 15%
    }
    mostrarInformacion() {
        const infoBase = super.mostrarInformacion(); 
        return `
            ${infoBase.replace('</button>', `</button> `)}
            <p>Marca: ${this.#marca}</p>
            <p>Modelo: ${this.#modelo}</p>
        `;
    }
}

class Ropa extends Producto {
    #talla;
    #material;
    constructor(id, nombre, precio, talla, material) {
        super(id, nombre, precio, "Ropa");
        this.#talla = talla;
        this.#material = material;
    }
    calcularImpuesto() {
        return this.getPrecio() * 0.08; // 8%
    }
    mostrarInformacion() {
        const infoBase = super.mostrarInformacion();
        return `
            ${infoBase.replace('</button>', `</button> `)}
            <p>Talla: ${this.#talla}</p>
            <p>Material: ${this.#material}</p>
        `;
    }
}

class Alimento extends Producto {
    #fechaCaducidad;
    #esOrganico;
    constructor(id, nombre, precio, fechaCaducidadString, esOrganico) {
        super(id, nombre, precio, "Alimentos");
        this.#fechaCaducidad = new Date(fechaCaducidadString);
        this.#esOrganico = esOrganico;
    }
    getFechaCaducidad() {
        return this.#fechaCaducidad.toLocaleDateString('es-ES');
    }
    calcularImpuesto() {
        return this.#esOrganico ? 0 : this.getPrecio() * 0.05; // 0% si es orgánico, 5% si no
    }
    mostrarInformacion() {
        const infoBase = super.mostrarInformacion();
        return `
            ${infoBase.replace('</button>', `</button> `)}
            <p>Caducidad: ${this.getFechaCaducidad()}</p>
            <p>Orgánico: ${this.#esOrganico ? 'Sí' : 'No'}</p>
        `;
    }
}

// --- 2. Estado de la Aplicación ---

let productosDisponibles = []; 
let carrito = []; 

// --- 3. Funciones Principales ---

async function iniciarTienda() {
    try {
        // El 'fetch' buscará el JSON en la misma carpeta
        const response = await fetch('productos.json');
        if (!response.ok) throw new Error(`HTTP error! status: ${response.status}`);
        const productosJSON = await response.json();

        productosDisponibles = productosJSON.map(prod => {
            switch (prod.tipo) {
                case 'electronico':
                    return new Electronico(prod.id, prod.nombre, prod.precio, prod.marca, prod.modelo);
                case 'ropa':
                    return new Ropa(prod.id, prod.nombre, prod.precio, prod.talla, prod.material);
                case 'alimento':
                    return new Alimento(prod.id, prod.nombre, prod.precio, prod.fechaCaducidad, prod.esOrganico);
                default:
                    console.warn(`Tipo de producto desconocido: ${prod.tipo}`);
                    return null;
            }
        }).filter(p => p != null); 

        renderizarProductos(productosDisponibles);

    } catch (error) {
        console.error("No se pudieron cargar los productos:", error);
        document.getElementById('productos-container').innerHTML = 
            '<p style="color: red;">Error al cargar los productos. Intente más tarde.</p>';
    }
}

function renderizarProductos(listaDeProductos) {
    const productosContainer = document.getElementById('productos-container');
    productosContainer.innerHTML = ''; 

    if (listaDeProductos.length === 0) {
        productosContainer.innerHTML = '<p>No se encontraron productos para esta categoría.</p>';
        return;
    }

    listaDeProductos.forEach(producto => {
        const productCard = document.createElement('div');
        productCard.classList.add('producto-card');
        productCard.innerHTML = producto.mostrarInformacion();
        productosContainer.appendChild(productCard);
    });
}

function agregarAlCarrito(id) {
    const producto = productosDisponibles.find(p => p.getId() === id);
    if (producto) {
        carrito.push(producto); 
        actualizarContadorCarrito();
        console.log("Carrito:", carrito); 
        alert(`"${producto.getNombre()}" se añadió al carrito.`);
    }
}

function actualizarContadorCarrito() {
    const contador = document.getElementById('carrito-contador');
    contador.textContent = carrito.length;
}

function manejarFiltro(event) {
    const botonClicado = event.target;
    if (!botonClicado.classList.contains('btn-filtro')) return;

    document.querySelectorAll('.btn-filtro').forEach(btn => btn.classList.remove('active'));
    botonClicado.classList.add('active');

    const categoria = botonClicado.dataset.categoria;

    if (categoria === 'todos') {
        renderizarProductos(productosDisponibles);
    } else {
        const productosFiltrados = productosDisponibles.filter(
            p => p.getCategoria() === categoria
        );
        renderizarProductos(productosFiltrados);
    }
}

// --- 4. Ejecución (Event Listeners) ---

document.addEventListener('DOMContentLoaded', () => {
    
    iniciarTienda();

    const filtrosContainer = document.getElementById('filtros-container');
    if (filtrosContainer) {
        filtrosContainer.addEventListener('click', manejarFiltro);
    }

    const productosContainer = document.getElementById('productos-container');
    if (productosContainer) {
        productosContainer.addEventListener('click', (event) => {
            if (event.target.classList.contains('btn-agregar')) {
                const idProducto = Number(event.target.dataset.id);
                agregarAlCarrito(idProducto);
            }
        });
    }
});