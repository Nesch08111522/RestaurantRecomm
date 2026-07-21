/** Interacciones pequeñas de la pantalla de recomendaciones. */
document.addEventListener('DOMContentLoaded', () => {
    const botonesVista = document.querySelectorAll('.boton-vista');
    const rejilla = document.getElementById('rejilla-resultados');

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
