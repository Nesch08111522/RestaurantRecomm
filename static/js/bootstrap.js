/**
 * Reads server-rendered data attributes and exposes them to legacy modules.
 * This keeps Python/Jinja data out of inline JavaScript blocks.
 */
function readJsonData(element, name, fallback) {
    if (!element || !element.dataset[name]) {
        return fallback;
    }

    try {
        return JSON.parse(element.dataset[name]);
    } catch (error) {
        console.error(`No se pudo leer data-${name}:`, error);
        return fallback;
    }
}

const appBootstrap = document.getElementById('appBootstrap');

window.INITIAL_COORDS = readJsonData(appBootstrap, 'coords', [-8.1118, -79.0287]);
window.RESTAURANTS_DATA = readJsonData(appBootstrap, 'restaurants', []);
window.CATEGORIES_DATA = readJsonData(appBootstrap, 'categories', []);
window.USER_PROFILE = readJsonData(appBootstrap, 'userProfile', {});
window.MONEDA = appBootstrap?.dataset.currency || document.body.dataset.currency || 'S/.';
window.APP_CONFIG = {
    city: appBootstrap?.dataset.city || 'Trujillo',
    currency: window.MONEDA,
    primaryColor: appBootstrap?.dataset.primaryColor || '#FF385C',
    secondaryColor: appBootstrap?.dataset.secondaryColor || '#008489',
    maxRadius: Number(appBootstrap?.dataset.maxRadius || 10)
};
