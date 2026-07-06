/**
 * Declarative handlers for server-rendered controls.
 */
function callIfAvailable(name, ...args) {
    if (typeof window[name] === 'function') {
        window[name](...args);
    }
}

document.addEventListener('click', event => {
    const control = event.target.closest('[data-action]');
    if (!control) {
        return;
    }

    const action = control.dataset.action;
    const id = Number(control.dataset.id);

    if (action === 'toggle-favorite') {
        callIfAvailable('toggleFavorite', id, event);
    } else if (action === 'toggle-notifications') {
        callIfAvailable('toggleNotifications');
    } else if (action === 'open-recommendation') {
        event.preventDefault();
        callIfAvailable('openRecommendationModal');
    } else if (action === 'mark-all-notifications-read') {
        callIfAvailable('markAllNotificationsRead');
    } else if (action === 'reload-page') {
        location.reload();
    } else if (action === 'export-data') {
        callIfAvailable('exportData');
    } else if (action === 'navigate') {
        location.href = control.dataset.url;
    } else if (action === 'run-auto-filter') {
        callIfAvailable('runAutoFilter');
    } else if (action === 'review-restaurant') {
        callIfAvailable('reviewRestaurant', id, control.dataset.review);
    } else if (action === 'moderate-content') {
        callIfAvailable('moderateContent', id, control.dataset.review);
    } else if (action === 'clear-filters') {
        callIfAvailable('clearFilters');
    } else if (action === 'change-page') {
        callIfAvailable('changePage', control.dataset.direction);
    } else if (action === 'edit-restaurant') {
        callIfAvailable('editRestaurant', id);
    } else if (action === 'add-promotion') {
        callIfAvailable('addPromotion', id);
    } else if (action === 'delete-restaurant') {
        callIfAvailable('deleteRestaurant', id);
    } else if (action === 'edit-user') {
        callIfAvailable('editUser', id);
    } else if (action === 'delete-user') {
        callIfAvailable('deleteUser', id);
    } else if (action === 'toggle-submenu') {
        callIfAvailable('toggleSubmenu', control.dataset.target);
    } else if (action === 'generate-random-menu') {
        callIfAvailable('generateRandomMenu');
    } else if (action === 'open-add-dish-modal') {
        callIfAvailable('openAddDishModal');
    } else if (action === 'add-dish-category') {
        callIfAvailable('addDishToCategory', control.dataset.category);
    } else if (action === 'close-add-dish-modal') {
        callIfAvailable('closeAddDishModal');
    } else if (action === 'edit-dish') {
        callIfAvailable('editDish', id);
    } else if (action === 'delete-dish') {
        callIfAvailable('deleteDish', id);
    }
});

document.addEventListener('change', event => {
    const control = event.target.closest('[data-change-action]');
    if (!control) {
        return;
    }

    if (control.dataset.changeAction === 'change-menu-type') {
        callIfAvailable('changeMenuType', control.value);
    }
});
