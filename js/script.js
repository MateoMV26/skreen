/* SKREEN · comportamiento básico (JavaScript sin dependencias) */
document.addEventListener('DOMContentLoaded', function () {

    /* ---------- Menú hamburguesa (móvil) ---------- */
    var burger = document.getElementById('burger-menu');
    var menu = document.getElementById('menuPrincipal');
    if (burger && menu) {
        burger.addEventListener('click', function () {
            var abierto = menu.classList.toggle('abierto');
            burger.setAttribute('aria-expanded', abierto);
        });
    }

    /* ---------- Catálogo: búsqueda, filtros y orden ---------- */
    var grid = document.getElementById('catalogo-grid');
    if (grid) {
        var tarjetas = Array.prototype.slice.call(grid.querySelectorAll('.producto'));
        var inputBusqueda = document.getElementById('filtro-busqueda');
        var rango = document.getElementById('filtro-precio');
        var valorMax = document.getElementById('precio-max');
        var orden = document.getElementById('ordenar');
        var vacio = document.getElementById('sin-resultados');
        var checks = document.querySelectorAll('.filtro-section input[type="checkbox"]');

        var q = new URLSearchParams(window.location.search).get('q');
        if (q && inputBusqueda) { inputBusqueda.value = q; }

        var seleccion = function (nombre) {
            return Array.prototype.filter.call(checks, function (c) {
                return c.name === nombre && c.checked;
            }).map(function (c) { return c.value; });
        };

        var aplicar = function () {
            var texto = inputBusqueda.value.trim().toLowerCase();
            var marcas = seleccion('marca');
            var tamanos = seleccion('tamano');
            var max = Number(rango.value);
            valorMax.textContent = max + ' €';
            var visibles = 0;

            tarjetas.forEach(function (t) {
                var ok =
                    t.dataset.nombre.toLowerCase().indexOf(texto) !== -1 &&
                    (!marcas.length || marcas.indexOf(t.dataset.marca) !== -1) &&
                    (!tamanos.length || tamanos.indexOf(t.dataset.tamano) !== -1) &&
                    Number(t.dataset.precio) <= max;
                t.style.display = ok ? '' : 'none';
                if (ok) { visibles++; }
            });
            vacio.style.display = visibles ? 'none' : 'block';
        };

        var ordenar = function () {
            var tipo = orden.value;
            var copia = tarjetas.slice().sort(function (a, b) {
                if (tipo === 'precio-asc') { return a.dataset.precio - b.dataset.precio; }
                if (tipo === 'precio-desc') { return b.dataset.precio - a.dataset.precio; }
                if (tipo === 'nombre') { return a.dataset.nombre.localeCompare(b.dataset.nombre); }
                return a.dataset.orden - b.dataset.orden;
            });
            copia.forEach(function (t) { grid.insertBefore(t, vacio); });
        };

        inputBusqueda.addEventListener('input', aplicar);
        rango.addEventListener('input', aplicar);
        Array.prototype.forEach.call(checks, function (c) { c.addEventListener('change', aplicar); });
        orden.addEventListener('change', ordenar);
        aplicar();
    }

    /* ---------- Carrito: cantidades y resumen ---------- */
    var items = document.querySelectorAll('.producto-item');
    if (items.length) {
        var euro = function (n) {
            return n.toLocaleString('es-ES', { style: 'currency', currency: 'EUR' });
        };

        var recalcular = function () {
            var subtotal = 0;
            items.forEach(function (it) {
                subtotal += Number(it.dataset.precio) * Number(it.querySelector('input').value);
            });
            var envio = subtotal === 0 || subtotal >= 100 ? 0 : 4.95;
            document.getElementById('res-subtotal').textContent = euro(subtotal);
            document.getElementById('res-envio').textContent = envio ? euro(envio) : 'Gratis';
            document.getElementById('res-total').textContent = euro(subtotal + envio);
        };

        items.forEach(function (it) {
            var input = it.querySelector('input');
            it.querySelectorAll('button').forEach(function (b) {
                b.addEventListener('click', function () {
                    var v = Number(input.value) + Number(b.dataset.paso);
                    input.value = Math.min(Math.max(v, 1), 99);
                    recalcular();
                });
            });
            input.addEventListener('change', function () {
                input.value = Math.min(Math.max(Number(input.value) || 1, 1), 99);
                recalcular();
            });
        });
        recalcular();
    }

    /* ---------- Detalle: feedback del botón "Añadir al carrito" ---------- */
    var anadir = document.getElementById('anadir-carrito');
    if (anadir) {
        anadir.addEventListener('click', function () {
            var texto = anadir.textContent;
            anadir.textContent = '✔ Añadido al carrito';
            setTimeout(function () { anadir.textContent = texto; }, 1800);
        });
    }

    /* ---------- Formularios de demostración ---------- */
    document.querySelectorAll('form[data-demo]').forEach(function (f) {
        f.addEventListener('submit', function (e) {
            e.preventDefault();
            var msg = f.querySelector('.mensaje-form');
            var p1 = f.querySelector('[name="password"]');
            var p2 = f.querySelector('[name="password2"]');
            if (p1 && p2 && p1.value !== p2.value) {
                msg.style.color = '';
                msg.textContent = 'Las contraseñas no coinciden.';
                return;
            }
            msg.style.color = '#1F2937';
            msg.textContent = f.dataset.demo;
            f.reset();
        });
    });
});
