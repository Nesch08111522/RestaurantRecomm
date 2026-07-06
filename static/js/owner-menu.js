/**
 * Owner menu management interactions.
 */
function getRestaurantId() {
    return Number(document.getElementById('restaurantId')?.value);
}

function formatMenuLine(dish) {
    const currency = window.MONEDA || document.body.dataset.currency || 'S/.';
    return `  - ${dish.name} (${currency}${dish.price})\n`;
}

function appendMenuGroup(message, title, dishes) {
    if (!dishes || dishes.length === 0) {
        return message;
    }

    let nextMessage = `${message}${title}:\n`;
    dishes.forEach(dish => {
        nextMessage += formatMenuLine(dish);
    });
    return `${nextMessage}\n`;
}

function generateRandomMenu() {
    const restaurantId = getRestaurantId();
    if (!restaurantId || !confirm('Generar un menu aleatorio sugerido?')) {
        return;
    }

    fetch('/owner/generate_menu', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ restaurant_id: restaurantId })
    })
        .then(response => response.json())
        .then(data => {
            if (!data.success) {
                return;
            }

            let message = 'Menu sugerido:\n\n';
            message = appendMenuGroup(message, 'Entradas', data.menu.entradas);
            message = appendMenuGroup(message, 'Fondos', data.menu.fondos);
            message = appendMenuGroup(message, 'Postres', data.menu.postres);
            message = appendMenuGroup(message, 'Bebidas', data.menu.bebidas);

            if (!confirm(`${message}\nGuardar este menu como el menu de hoy?`)) {
                return;
            }

            const dishIds = [];
            ['entradas', 'fondos', 'postres', 'bebidas'].forEach(category => {
                if (data.menu[category]) {
                    data.menu[category].forEach(dish => {
                        if (dish.id) dishIds.push(dish.id);
                    });
                }
            });

            return fetch('/owner/save_daily_menu', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({
                    restaurant_id: restaurantId,
                    dish_ids: dishIds,
                    specials: ['Recomendacion del chef'],
                    price: 0
                })
            });
        })
        .then(response => response?.json())
        .then(data => {
            if (data?.success) {
                alert('Menu guardado exitosamente');
                location.reload();
            }
        });
}

function openAddDishModal() {
    document.getElementById('addDishModal')?.classList.add('show');
}

function closeAddDishModal() {
    document.getElementById('addDishModal')?.classList.remove('show');
}

function addDishToCategory(category) {
    const categoryInput = document.getElementById('dishCategory');
    if (categoryInput) {
        categoryInput.value = category;
    }
    openAddDishModal();
}

function deleteDish(dishId) {
    if (!confirm('Estas seguro de eliminar este plato?')) {
        return;
    }

    fetch(`/owner/dish/${dishId}/delete`, { method: 'DELETE' })
        .then(response => response.json())
        .then(data => {
            if (data.success) {
                alert('Plato eliminado exitosamente');
                location.reload();
            }
        });
}

function changeMenuType(type) {
    const restaurantId = getRestaurantId();
    if (!restaurantId || !confirm(`Cambiar el tipo de menu a "${type}"?`)) {
        return;
    }

    fetch(`/owner/restaurant/${restaurantId}/menu_type`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ menu_type: type })
    })
        .then(response => response.json())
        .then(data => {
            if (data.success) {
                alert('Tipo de menu actualizado');
                location.reload();
            }
        });
}

function bindOwnerMenuForm() {
    const form = document.getElementById('addDishForm');
    const spiciness = document.getElementById('dishSpiciness');

    spiciness?.addEventListener('input', function () {
        document.getElementById('spicinessDisplay').textContent = this.value;
    });

    form?.addEventListener('submit', function (event) {
        event.preventDefault();

        const formData = new FormData(this);
        const data = {
            restaurant_id: Number(formData.get('restaurant_id')),
            name: formData.get('name'),
            price: Number(formData.get('price')),
            category: formData.get('category'),
            description: formData.get('description'),
            ingredients: formData.get('ingredients').split(',').map(item => item.trim()).filter(Boolean),
            tags: formData.get('tags').split(',').map(item => item.trim()).filter(Boolean),
            dietary_info: Array.from(document.querySelectorAll('#addDishForm input[type="checkbox"]:checked')).map(item => item.value),
            preparation_time: Number(formData.get('preparation_time')) || 20,
            spiciness: Number(formData.get('spiciness')) || 0,
            is_recommended: document.getElementById('dishRecommended').checked
        };

        fetch('/owner/dish/add', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(data)
        })
            .then(response => response.json())
            .then(data => {
                if (data.success) {
                    alert('Plato agregado exitosamente');
                    location.reload();
                } else {
                    alert(data.error || 'Error al agregar el plato');
                }
            });
    });
}

document.addEventListener('DOMContentLoaded', bindOwnerMenuForm);
window.generateRandomMenu = generateRandomMenu;
window.openAddDishModal = openAddDishModal;
window.closeAddDishModal = closeAddDishModal;
window.addDishToCategory = addDishToCategory;
window.deleteDish = deleteDish;
window.changeMenuType = changeMenuType;
