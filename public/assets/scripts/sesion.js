/* Origen360 V2: inicio de sesión DEMOSTRATIVO con dos accesos: comerciante y administrador.
   No hay servidor, cuentas, correos ni contraseñas. En sessionStorage solo queda el rol elegido (clave origen360.sesion). */
(function (raiz) {
    'use strict';

    var LLAVE_SESION = 'origen360.sesion';
    var ROLES = {
        comerciante: { etiqueta: 'Comerciante', demo: 'Comerciante demo' },
        administrador: { etiqueta: 'Administrador', demo: 'Administrador demo' }
    };

    /* ---------- Lógica pura (se prueba sin navegador) ---------- */
    function leerSesion(almacen) {
        try {
            var bruto = almacen && almacen.getItem(LLAVE_SESION);
            var dato = bruto ? JSON.parse(bruto) : null;
            return dato && Object.prototype.hasOwnProperty.call(ROLES, dato.rol) ? { rol: dato.rol } : null;
        } catch (e) { return null; }
    }
    function guardarSesion(almacen, rol) {
        if (!Object.prototype.hasOwnProperty.call(ROLES, rol)) return false;
        try { almacen.setItem(LLAVE_SESION, JSON.stringify({ rol: rol })); return true; } catch (e) { return false; }
    }
    function borrarSesion(almacen) { try { almacen.removeItem(LLAVE_SESION); } catch (e) { /* sin almacenamiento */ } }

    var api = { LLAVE_SESION: LLAVE_SESION, ROLES: ROLES, leerSesion: leerSesion, guardarSesion: guardarSesion, borrarSesion: borrarSesion };
    if (typeof module !== 'undefined' && module.exports) { module.exports = api; return; }

    /* ---------- Interfaz ---------- */
    var d = raiz.document;
    var dialogo = d.getElementById('dlg-sesion');
    if (!dialogo) { raiz.Origen360Sesion = api; return; }

    var el = function (id) { return d.getElementById(id); };
    var panelForm = el('sesion-formulario'), panelBien = el('sesion-bienvenida'), botonNav = el('sesion-btn'), botonRapido = el('sesion-rapido');
    var reducir = raiz.matchMedia && raiz.matchMedia('(prefers-reduced-motion: reduce)').matches;
    var almacen; try { almacen = raiz.sessionStorage; } catch (e) { almacen = null; }
    var memoria = null; // respaldo si sessionStorage no está disponible: dura solo mientras la página siga abierta
    var previo = null;

    function sesion() { return leerSesion(almacen) || memoria; }
    function anunciar(detalle) { d.dispatchEvent(new raiz.CustomEvent('origen360:sesion', { detail: detalle })); }

    function pintarNav() {
        var s = sesion();
        if (botonRapido) {
            botonRapido.querySelector('.sesion-rapido-txt').textContent = s ? 'Mi sesión' : 'Iniciar sesión';
            botonRapido.classList.toggle('sesion-activa', !!s);
            botonRapido.setAttribute('aria-label', s ? 'Mi sesión: ' + ROLES[s.rol].demo + '. Abrir' : 'Iniciar sesión');
        }
        if (!botonNav) return;
        botonNav.textContent = s ? 'Mi sesión' : 'Iniciar sesión';
        botonNav.classList.toggle('sesion-activa', !!s);
        botonNav.setAttribute('aria-label', s ? 'Mi sesión: ' + ROLES[s.rol].demo + '. Abrir' : 'Iniciar sesión');
    }

    function mostrarPanel(cual) {
        var entra = cual === 'bienvenida' ? panelBien : panelForm, sale = cual === 'bienvenida' ? panelForm : panelBien;
        sale.hidden = true; entra.hidden = false;
        entra.classList.remove('sesion-entra'); void entra.offsetWidth; if (!reducir) entra.classList.add('sesion-entra');
    }

    function pintarBienvenida(rol) {
        el('bienvenida-titulo').textContent = 'Sesión abierta';
        el('bienvenida-rol').textContent = ROLES[rol].demo;
        el('bienvenida-texto').textContent = rol === 'administrador'
            ? 'Entraste como administrador de demostración. Desde aquí puedes abrir los reportes y revisar los lotes del prototipo.'
            : 'Entraste como comerciante de demostración. Desde aquí puedes recibir un lote o consultar su pasaporte.';
        var atajos = rol === 'administrador'
            ? [['reportes', 'Reportes y analítica', 'Indicadores, gráficos y CSV'], ['consulta', 'Consultar un lote', 'Pasaporte digital'], ['recepcion', 'Recepción', 'Registrar una revisión']]
            : [['recepcion', 'Recepción de mercadería', 'Registrar una revisión'], ['consulta', 'Consultar un lote', 'Pasaporte digital'], ['reportes', 'Reportes y analítica', 'Indicadores, gráficos y CSV']];
        el('bienvenida-atajos').innerHTML = atajos.map(function (a, i) {
            return '<li><button type="button" class="sesion-atajo" data-ir="' + a[0] + '"><span class="sesion-atajo-n" aria-hidden="true">' + (i + 1) + '</span><span><strong>' + a[1] + '</strong><small>' + a[2] + '</small></span><span class="sesion-atajo-f" aria-hidden="true">→</span></button></li>';
        }).join('');
    }

    function abrirSesion(rol) {
        if (!Object.prototype.hasOwnProperty.call(ROLES, rol)) return;
        memoria = { rol: rol };
        if (almacen) guardarSesion(almacen, rol);
        pintarNav(); pintarBienvenida(rol);
        el('sesion-estado').hidden = true;
        mostrarPanel('bienvenida');
        anunciar({ activa: true, rol: rol });
        panelBien.focus({ preventScroll: true });
    }

    function cerrarSesion() {
        memoria = null;
        if (almacen) borrarSesion(almacen);
        pintarNav();
        mostrarPanel('formulario');
        var aviso = el('sesion-estado'); aviso.textContent = 'Sesión cerrada. Los reportes vuelven a estar bloqueados.'; aviso.hidden = false;
        anunciar({ activa: false, rol: null });
        if (dialogo.open) el('sesion-demo-comerciante').focus();
    }

    function abrirDialogo(opciones) {
        previo = d.activeElement;
        var s = sesion();
        if (s) { pintarBienvenida(s.rol); mostrarPanel('bienvenida'); } else { mostrarPanel('formulario'); el('sesion-estado').hidden = true; }
        if (!dialogo.open) { if (dialogo.showModal) dialogo.showModal(); else dialogo.setAttribute('open', ''); }
        if (!s && opciones && opciones.rol) { abrirSesion(opciones.rol); return; } // «Entrar como …» desde la sección Reportes
        (s ? panelBien : el('sesion-demo-comerciante')).focus({ preventScroll: true });
    }
    function cerrarDialogo() { if (dialogo.open) dialogo.close(); }
    dialogo.addEventListener('close', function () { if (previo && d.contains(previo) && previo.focus) previo.focus({ preventScroll: true }); });
    dialogo.addEventListener('click', function (e) { if (e.target === dialogo) cerrarDialogo(); }); // clic en el fondo

    el('sesion-demo-comerciante').addEventListener('click', function () { abrirSesion('comerciante'); });
    el('sesion-demo-admin').addEventListener('click', function () { abrirSesion('administrador'); });
    el('sesion-cerrar').addEventListener('click', cerrarDialogo);
    el('bienvenida-cerrar-sesion').addEventListener('click', cerrarSesion);
    el('bienvenida-salir').addEventListener('click', cerrarDialogo);
    el('bienvenida-atajos').addEventListener('click', function (e) {
        var b = e.target.closest && e.target.closest('[data-ir]');
        if (!b) return;
        var destino = b.getAttribute('data-ir');
        previo = null; cerrarDialogo();
        var disparador = { consulta: 'nav-consulta', recepcion: 'nav-recepcion' }[destino];
        if (disparador) { var a = el(disparador); if (a) a.click(); }
        else { var sec = el('reportes'); if (sec) sec.scrollIntoView({ behavior: reducir ? 'auto' : 'smooth', block: 'start' }); }
    });

    if (botonNav) botonNav.addEventListener('click', function () { abrirDialogo(); });
    if (botonRapido) { botonRapido.addEventListener('click', function () { abrirDialogo(); }); botonRapido.hidden = false; }
    d.addEventListener('click', function (e) {
        var b = e.target.closest && e.target.closest('[data-abrir-sesion]');
        if (b) abrirDialogo({ rol: b.getAttribute('data-abrir-sesion') });
    });
    d.addEventListener('click', function (e) {
        var b = e.target.closest && e.target.closest('[data-cerrar-sesion]');
        if (b) cerrarSesion();
    });

    if (botonNav) botonNav.hidden = false;
    pintarNav();
    api.actual = sesion; api.abrir = abrirDialogo; api.cerrar = cerrarSesion;
    raiz.Origen360Sesion = api;
    if (sesion()) anunciar({ activa: true, rol: sesion().rol });
})(typeof window !== 'undefined' ? window : this);
