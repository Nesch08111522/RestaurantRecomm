/** Interacciones pequeñas de la pantalla de recomendaciones. */
document.addEventListener('DOMContentLoaded', () => {
    const botonesVista = document.querySelectorAll('.boton-vista');
    const rejilla = document.getElementById('rejilla-resultados');
    const paginacion = document.getElementById('paginacion-restaurantes');
    const contenedorPaginas = document.getElementById('paginas-paginacion');
    const resumenPaginacion = document.getElementById('resumen-paginacion');
    const tarjetas = Array.from(rejilla?.querySelectorAll('.tarjeta-restaurante') ?? []);
    const elementosPorPagina = Number(paginacion?.dataset.elementosPorPagina) || 6;
    const totalPaginas = Math.ceil(tarjetas.length / elementosPorPagina);
    let paginaActual = 1;

    /** Devuelve páginas cercanas a la actual y separadores para listas largas. */
    const obtenerPaginasVisibles = () => {
        if (totalPaginas <= 7) {
            return Array.from({ length: totalPaginas }, (_, indice) => indice + 1);
        }

        if (paginaActual <= 4) return [1, 2, 3, 4, 5, 'separador', totalPaginas];
        if (paginaActual >= totalPaginas - 3) {
            return [
                1,
                'separador',
                totalPaginas - 4,
                totalPaginas - 3,
                totalPaginas - 2,
                totalPaginas - 1,
                totalPaginas,
            ];
        }
        return [
            1,
            'separador',
            paginaActual - 1,
            paginaActual,
            paginaActual + 1,
            'separador',
            totalPaginas,
        ];
    };

    const crearBotonPagina = (numeroPagina) => {
        const boton = document.createElement('button');
        boton.type = 'button';
        boton.className = 'boton-paginacion boton-pagina';
        boton.dataset.pagina = numeroPagina;
        boton.textContent = numeroPagina;
        boton.setAttribute('aria-label', `Ir a la página ${numeroPagina}`);

        if (numeroPagina === paginaActual) {
            boton.classList.add('pagina-actual');
            boton.setAttribute('aria-current', 'page');
            boton.setAttribute('aria-label', `Página ${numeroPagina}, actual`);
        }
        return boton;
    };

    const renderizarPaginacion = () => {
        if (!paginacion || !contenedorPaginas || totalPaginas <= 1) return;

        contenedorPaginas.replaceChildren();
        obtenerPaginasVisibles().forEach((pagina) => {
            if (pagina === 'separador') {
                const separador = document.createElement('span');
                separador.className = 'separador-pagina';
                separador.textContent = '…';
                separador.setAttribute('aria-hidden', 'true');
                contenedorPaginas.append(separador);
                return;
            }
            contenedorPaginas.append(crearBotonPagina(pagina));
        });

        const anterior = paginacion.querySelector('[data-accion="anterior"]');
        const siguiente = paginacion.querySelector('[data-accion="siguiente"]');
        if (anterior) anterior.disabled = paginaActual === 1;
        if (siguiente) siguiente.disabled = paginaActual === totalPaginas;
    };

    const mostrarPagina = (numeroPagina, desplazar = true) => {
        if (totalPaginas <= 1) return;

        paginaActual = Math.min(Math.max(numeroPagina, 1), totalPaginas);
        const indiceInicial = (paginaActual - 1) * elementosPorPagina;
        const indiceFinal = Math.min(indiceInicial + elementosPorPagina, tarjetas.length);

        tarjetas.forEach((tarjeta, indice) => {
            tarjeta.hidden = indice < indiceInicial || indice >= indiceFinal;
        });
        if (resumenPaginacion) {
            resumenPaginacion.textContent = `Mostrando ${indiceInicial + 1}–${indiceFinal} de ${tarjetas.length} · ordenados por valoración y participación`;
        }
        renderizarPaginacion();

        if (desplazar) {
            document.querySelector('.cabecera-listado')?.scrollIntoView({
                behavior: 'smooth',
                block: 'start',
            });
        }
    };

    paginacion?.addEventListener('click', (evento) => {
        const boton = evento.target.closest('button');
        if (!boton || boton.disabled) return;

        if (boton.dataset.accion === 'anterior') mostrarPagina(paginaActual - 1);
        if (boton.dataset.accion === 'siguiente') mostrarPagina(paginaActual + 1);
        if (boton.dataset.pagina) mostrarPagina(Number(boton.dataset.pagina));
    });

    mostrarPagina(1, false);

    botonesVista.forEach((boton) => {
        boton.addEventListener('click', () => {
            botonesVista.forEach((elemento) => elemento.classList.remove('activo'));
            boton.classList.add('activo');
            rejilla?.classList.toggle('vista-lista', boton.dataset.vista === 'lista');
        });
    });

    document.getElementById('acercar-mapa')?.addEventListener('click', () => {
        window.mapaSmartResto?.acercar();
    });
    document.getElementById('alejar-mapa')?.addEventListener('click', () => {
        window.mapaSmartResto?.alejar();
    });
    document.getElementById('usar-ubicacion')?.addEventListener('click', () => {
        if (!navigator.geolocation) return;
        navigator.geolocation.getCurrentPosition(({ coords }) => {
            window.mapaSmartResto?.mostrarUbicacionUsuario(
                coords.latitude,
                coords.longitude,
                coords.accuracy,
            );
        });
    });
});
