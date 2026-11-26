/* Origen360 V2: recorrido guiado de 3 pasos la primera vez que se abre un pasaporte.
   No bloquea la página: es un cuadro no modal, se puede omitir (botón o Esc) y se repite desde «Ver recorrido guiado».
   Solo guarda en este navegador que ya se mostró. */
(function () {
    'use strict';
    var CLAVE = 'origen360.recorrido.v1';
    var pasaporte = document.getElementById('pasaporte-resultado');
    if (!pasaporte) return;

    var reducir = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    var pasos = [
        {
            titulo: 'Cinco secciones, un lote',
            texto: 'Recorre origen, trazabilidad, evidencias, alertas y análisis. La barra de pestañas se queda fija mientras bajas.',
            objetivo: function () { return document.getElementById('pasaporte-navegacion'); }
        },
        {
            titulo: 'Cada dato dice de dónde viene',
            texto: 'Las etiquetas «Declarada» y «Simulado» indican el nivel de respaldo. Aquí todo es de demostración: no hay verificación oficial.',
            objetivo: function () {
                return pasaporte.querySelector('.pasaporte-seccion:not([hidden]) .nivel-etiqueta') || pasaporte.querySelector('.passport-summary');
            }
        },
        {
            titulo: 'El lote tiene su QR',
            texto: 'Contiene el código del lote. Sirve para identificarlo con «Escanear QR» o escribiéndolo a mano.',
            objetivo: function () {
                var qr = document.getElementById('pasaporte-qr');
                return qr && !qr.hidden ? qr : pasaporte.querySelector('.passport-identity');
            }
        }
    ];

    var cuadro, paso = 0, resaltado = null, previo = null;

    function visto() { try { return localStorage.getItem(CLAVE) === '1'; } catch (e) { return false; } }
    function marcar() { try { localStorage.setItem(CLAVE, '1'); } catch (e) { /* sin almacenamiento: se mostrará de nuevo */ } }

    function crear() {
        cuadro = document.createElement('section');
        cuadro.className = 'tour';
        cuadro.setAttribute('role', 'dialog');
        cuadro.setAttribute('aria-modal', 'false');
        cuadro.setAttribute('aria-labelledby', 'tour-titulo');
        cuadro.setAttribute('aria-describedby', 'tour-texto');
        cuadro.hidden = true;
        cuadro.innerHTML =
            '<p class="tour-contador" id="tour-contador"></p>' +
            '<p class="tour-titulo" id="tour-titulo"></p>' +
            '<p class="tour-texto" id="tour-texto"></p>' +
            '<div class="tour-puntos" aria-hidden="true"><i></i><i></i><i></i></div>' +
            '<div class="tour-acciones">' +
            '<button type="button" class="text-btn" data-tour="omitir">Omitir</button>' +
            '<span class="tour-espacio"></span>' +
            '<button type="button" class="secondary-btn" data-tour="atras">Atrás</button>' +
            '<button type="button" class="primary-btn" data-tour="siguiente">Siguiente</button>' +
            '</div>';
        document.body.appendChild(cuadro);
        cuadro.addEventListener('click', function (e) {
            var accion = e.target.closest && e.target.closest('[data-tour]');
            if (!accion) return;
            var a = accion.getAttribute('data-tour');
            if (a === 'omitir') cerrar();
            else if (a === 'atras') mostrar(paso - 1);
            else if (paso === pasos.length - 1) cerrar();
            else mostrar(paso + 1);
        });
        cuadro.addEventListener('keydown', function (e) { if (e.key === 'Escape') { e.stopPropagation(); cerrar(); } });
    }

    function quitarResalte() {
        if (resaltado) { resaltado.classList.remove('tour-objetivo'); resaltado = null; }
    }

    function mostrar(n) {
        paso = Math.max(0, Math.min(pasos.length - 1, n));
        var p = pasos[paso];
        quitarResalte();
        document.getElementById('tour-contador').textContent = 'Paso ' + (paso + 1) + ' de ' + pasos.length;
        document.getElementById('tour-titulo').textContent = p.titulo;
        document.getElementById('tour-texto').textContent = p.texto;
        var puntos = cuadro.querySelectorAll('.tour-puntos i');
        for (var i = 0; i < puntos.length; i++) puntos[i].className = i === paso ? 'activo' : (i < paso ? 'hecho' : '');
        cuadro.querySelector('[data-tour="atras"]').hidden = paso === 0;
        cuadro.querySelector('[data-tour="siguiente"]').textContent = paso === pasos.length - 1 ? 'Entendido' : 'Siguiente';
        var objetivo = p.objetivo();
        if (objetivo) {
            resaltado = objetivo;
            objetivo.classList.add('tour-objetivo');
            if (objetivo.scrollIntoView) objetivo.scrollIntoView({ block: 'start', behavior: reducir ? 'auto' : 'smooth' });
        }
        if (cuadro.hidden) { cuadro.hidden = false; }
        cuadro.querySelector('[data-tour="siguiente"]').focus({ preventScroll: true });
    }

    function abrir() {
        if (!cuadro) crear();
        previo = document.activeElement;
        mostrar(0);
    }

    function cerrar() {
        if (!cuadro || cuadro.hidden) return;
        cuadro.hidden = true;
        quitarResalte();
        marcar();
        if (previo && previo !== document.body && document.contains(previo) && previo.focus) previo.focus({ preventScroll: true });
    }

    /* Botón para repetirlo, junto al aviso de demostración del pasaporte. */
    var limite = pasaporte.querySelector('.passport-boundary');
    if (limite) {
        var repetir = document.createElement('button');
        repetir.type = 'button';
        repetir.id = 'tour-repetir';
        repetir.className = 'text-btn tour-repetir';
        repetir.textContent = 'Ver recorrido guiado';
        repetir.addEventListener('click', abrir);
        limite.insertAdjacentElement('afterend', repetir);
    }

    /* Primera vez: al hacerse visible el pasaporte. */
    var programado = null;
    function revisar() {
        if (pasaporte.hidden || visto()) return;
        if (programado) return;
        programado = window.setTimeout(function () {
            programado = null;
            if (!pasaporte.hidden && !visto() && (!cuadro || cuadro.hidden)) abrir();
        }, 1000);
    }
    if (window.MutationObserver) new MutationObserver(revisar).observe(pasaporte, { attributes: true, attributeFilter: ['hidden'] });
    revisar();
})();
