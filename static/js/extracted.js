/* Extracted from templates to keep behavior in static JavaScript files. */

// Source: templates/admin/moderation.html
function reviewRestaurant(id, action) {
        const notes = prompt('Ingresa notas sobre esta decisión:');
        if (notes === null) return;
        
        fetch(`/admin/moderation/restaurant/${id}/review`, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json'
            },
            body: JSON.stringify({
                action: action,
                notes: notes || ''
            })
        })
        .then(response => {
            if (!response.ok) {
                return response.text().then(text => {
                    throw new Error(text || 'Error al procesar la solicitud');
                });
            }
            return response.json();
        })
        .then(data => {
            if (data.success) {
                alert(data.message);
                location.reload();
            } else {
                alert('Error: ' + (data.error || 'Error desconocido'));
            }
        })
        .catch(error => {
            alert('Error al procesar la solicitud: ' + error.message);
            console.error(error);
        });
    }

    function moderateContent(id, action) {
        const notes = prompt('Ingresa notas sobre esta decisión:');
        if (notes === null) return;
        
        fetch(`/admin/moderation/content/${id}/review`, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json'
            },
            body: JSON.stringify({
                action: action,
                notes: notes || ''
            })
        })
        .then(response => {
            if (!response.ok) {
                return response.text().then(text => {
                    throw new Error(text || 'Error al procesar la solicitud');
                });
            }
            return response.json();
        })
        .then(data => {
            if (data.success) {
                alert(data.message);
                location.reload();
            } else {
                alert('Error: ' + (data.error || 'Error desconocido'));
            }
        })
        .catch(error => {
            alert('Error al procesar la solicitud: ' + error.message);
            console.error(error);
        });
    }

    function runAutoFilter() {
        if (confirm('Ejecutar filtro automático en todos los restaurantes?')) {
            fetch('/admin/moderation/auto-filter', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json'
                }
            })
            .then(response => {
                if (!response.ok) {
                    return response.text().then(text => {
                        throw new Error(text || 'Error al ejecutar el filtro');
                    });
                }
                return response.json();
            })
            .then(data => {
                if (data.success) {
                    alert(`Filtro completado:\nTotal revisados: ${data.total_checked}\nMarcados: ${data.flagged}`);
                    location.reload();
                } else {
                    alert('Error: ' + (data.error || 'Error al ejecutar el filtro'));
                }
            })
            .catch(error => {
                alert('Error al ejecutar el filtro: ' + error.message);
                console.error(error);
            });
        }
    }


// Source: templates/admin/restaurant_edit.html
document.addEventListener('DOMContentLoaded', function() {
        let map;
        let marker;
        
        let initialLat = parseFloat(document.getElementById('latInput').value) || -8.1118;
        let initialLng = parseFloat(document.getElementById('lngInput').value) || -79.0287;
        
        function initMap(lat, lng) {
            if (map) {
                map.remove();
            }
            
            map = L.map('location-map').setView([lat, lng], 15);
            
            L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
                attribution: '© OpenStreetMap contributors'
            }).addTo(map);
            
            marker = L.marker([lat, lng], {
                draggable: true
            }).addTo(map);
            
            marker.on('dragend', function(e) {
                const pos = marker.getLatLng();
                updateCoords(pos.lat, pos.lng);
            });
            
            map.on('click', function(e) {
                const pos = e.latlng;
                marker.setLatLng(pos);
                updateCoords(pos.lat, pos.lng);
            });
            
            document.getElementById('searchLocationBtn').addEventListener('click', function() {
                const query = document.getElementById('searchLocation').value.trim();
                if (query) {
                    searchLocation(query);
                } else {
                    alert('Por favor ingresa una dirección para buscar');
                }
            });
            
            document.getElementById('searchLocation').addEventListener('keypress', function(e) {
                if (e.key === 'Enter') {
                    e.preventDefault();
                    document.getElementById('searchLocationBtn').click();
                }
            });
            
            document.getElementById('getCurrentLocationBtn').addEventListener('click', function() {
                if (navigator.geolocation) {
                    navigator.geolocation.getCurrentPosition(
                        function(position) {
                            const lat = position.coords.latitude;
                            const lng = position.coords.longitude;
                            map.setView([lat, lng], 16);
                            marker.setLatLng([lat, lng]);
                            updateCoords(lat, lng);
                            reverseGeocode(lat, lng);
                        },
                        function(error) {
                            alert('Error al obtener ubicación: ' + error.message);
                        }
                    );
                } else {
                    alert('Tu navegador no soporta geolocalización');
                }
            });
        }
        
        function updateCoords(lat, lng) {
            document.getElementById('latInput').value = lat.toFixed(6);
            document.getElementById('lngInput').value = lng.toFixed(6);
            document.getElementById('latDisplay').textContent = lat.toFixed(6);
            document.getElementById('lngDisplay').textContent = lng.toFixed(6);
        }
        
        function searchLocation(query) {
            const url = `https://nominatim.openstreetmap.org/search?format=json&q=${encodeURIComponent(query)}&limit=1`;
            
            fetch(url)
                .then(response => response.json())
                .then(data => {
                    if (data && data.length > 0) {
                        const lat = parseFloat(data[0].lat);
                        const lng = parseFloat(data[0].lon);
                        map.setView([lat, lng], 16);
                        marker.setLatLng([lat, lng]);
                        updateCoords(lat, lng);
                        if (data[0].display_name) {
                            document.getElementById('addressInput').value = data[0].display_name;
                        }
                    } else {
                        alert('No se encontró la ubicación. Intenta con otra búsqueda.');
                    }
                })
                .catch(error => {
                    console.error('Error buscando ubicación:', error);
                    alert('Error al buscar la ubicación. Por favor intenta de nuevo.');
                });
        }
        
        function reverseGeocode(lat, lng) {
            const url = `https://nominatim.openstreetmap.org/reverse?format=json&lat=${lat}&lon=${lng}`;
            
            fetch(url)
                .then(response => response.json())
                .then(data => {
                    if (data && data.display_name) {
                        document.getElementById('addressInput').value = data.display_name;
                    }
                })
                .catch(error => {
                    console.error('Error en reverse geocoding:', error);
                });
        }
        
        initMap(initialLat, initialLng);
    });


// Source: templates/admin/restaurant_form.html
document.addEventListener('DOMContentLoaded', function() {
        let map;
        let marker;
        let initialLat = -8.1118;
        let initialLng = -79.0287;
        
        function initMap(lat, lng) {
            if (map) {
                map.remove();
            }
            
            map = L.map('location-map').setView([lat, lng], 15);
            
            L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
                attribution: '© OpenStreetMap contributors'
            }).addTo(map);
            
            marker = L.marker([lat, lng], {
                draggable: true
            }).addTo(map);
            
            marker.on('dragend', function(e) {
                const pos = marker.getLatLng();
                updateCoords(pos.lat, pos.lng);
            });
            
            map.on('click', function(e) {
                const pos = e.latlng;
                marker.setLatLng(pos);
                updateCoords(pos.lat, pos.lng);
            });
            
            document.getElementById('searchLocationBtn').addEventListener('click', function() {
                const query = document.getElementById('searchLocation').value.trim();
                if (query) {
                    searchLocation(query);
                } else {
                    alert('Por favor ingresa una dirección para buscar');
                }
            });
            
            document.getElementById('searchLocation').addEventListener('keypress', function(e) {
                if (e.key === 'Enter') {
                    e.preventDefault();
                    document.getElementById('searchLocationBtn').click();
                }
            });
            
            document.getElementById('getCurrentLocationBtn').addEventListener('click', function() {
                if (navigator.geolocation) {
                    navigator.geolocation.getCurrentPosition(
                        function(position) {
                            const lat = position.coords.latitude;
                            const lng = position.coords.longitude;
                            map.setView([lat, lng], 16);
                            marker.setLatLng([lat, lng]);
                            updateCoords(lat, lng);
                            reverseGeocode(lat, lng);
                        },
                        function(error) {
                            alert('Error al obtener ubicación: ' + error.message);
                        }
                    );
                } else {
                    alert('Tu navegador no soporta geolocalización');
                }
            });
        }
        
        function updateCoords(lat, lng) {
            document.getElementById('latInput').value = lat.toFixed(6);
            document.getElementById('lngInput').value = lng.toFixed(6);
            document.getElementById('latDisplay').textContent = lat.toFixed(6);
            document.getElementById('lngDisplay').textContent = lng.toFixed(6);
        }
        
        function searchLocation(query) {
            const url = `https://nominatim.openstreetmap.org/search?format=json&q=${encodeURIComponent(query)}&limit=1`;
            
            fetch(url)
                .then(response => response.json())
                .then(data => {
                    if (data && data.length > 0) {
                        const lat = parseFloat(data[0].lat);
                        const lng = parseFloat(data[0].lon);
                        map.setView([lat, lng], 16);
                        marker.setLatLng([lat, lng]);
                        updateCoords(lat, lng);
                        if (data[0].display_name) {
                            document.getElementById('addressInput').value = data[0].display_name;
                        }
                    } else {
                        alert('No se encontró la ubicación. Intenta con otra búsqueda.');
                    }
                })
                .catch(error => {
                    console.error('Error buscando ubicación:', error);
                    alert('Error al buscar la ubicación. Por favor intenta de nuevo.');
                });
        }
        
        function reverseGeocode(lat, lng) {
            const url = `https://nominatim.openstreetmap.org/reverse?format=json&lat=${lat}&lon=${lng}`;
            
            fetch(url)
                .then(response => response.json())
                .then(data => {
                    if (data && data.display_name) {
                        document.getElementById('addressInput').value = data.display_name;
                    }
                })
                .catch(error => {
                    console.error('Error en reverse geocoding:', error);
                });
        }
        
        initMap(initialLat, initialLng);
        
        const existingLat = document.getElementById('latInput').value;
        const existingLng = document.getElementById('lngInput').value;
        if (existingLat && existingLng && existingLat !== '-8.1118') {
            const lat = parseFloat(existingLat);
            const lng = parseFloat(existingLng);
            if (!isNaN(lat) && !isNaN(lng)) {
                map.setView([lat, lng], 16);
                marker.setLatLng([lat, lng]);
                updateCoords(lat, lng);
            }
        }
    });


// Source: templates/admin/restaurants.html
function editRestaurant(id) {
        if (!id) {
            alert('Error: ID de restaurante no válido');
            return;
        }
        window.location.href = `/admin/restaurant/${id}/edit`;
    }

    function addPromotion(id) {
        const promo = prompt('Ingresa la promoción para este restaurante:');
        if (promo !== null) {
            fetch(`/admin/restaurant/${id}/promo`, {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json'
                },
                body: JSON.stringify({ promo: promo })
            })
            .then(response => response.json())
            .then(data => {
                if (data.success) {
                    location.reload();
                } else {
                    alert('Error al agregar promoción');
                }
            })
            .catch(error => {
                alert('Error al agregar promoción');
                console.error(error);
            });
        }
    }

    function deleteRestaurant(id) {
        if (!confirm('¿Estás seguro de eliminar este restaurante? Esta acción no se puede deshacer.')) return;

        fetch(`/admin/restaurant/${id}`, {
            method: 'DELETE'
        })
        .then(response => response.json())
        .then(data => {
            if (data.success) {
                location.reload();
            } else {
                alert('Error al eliminar el restaurante');
            }
        })
        .catch(error => {
            alert('Error al eliminar el restaurante');
            console.error(error);
        });
    }

    function clearFilters() {
        document.getElementById('searchRestaurant').value = '';
        document.getElementById('filterCategory').value = '';
        document.getElementById('filterDistrict').value = '';
        filterTable();
    }

    function filterTable() {
        const search = document.getElementById('searchRestaurant').value.toLowerCase();
        const category = document.getElementById('filterCategory').value;
        const district = document.getElementById('filterDistrict').value;
        const rows = document.querySelectorAll('#restaurantsTableBody tr');

        rows.forEach(row => {
            const name = row.querySelector('.restaurant-name')?.textContent.toLowerCase() || '';
            const rowCategory = row.dataset.category || '';
            const rowDistrict = row.dataset.district || '';

            const matchSearch = name.includes(search);
            const matchCategory = !category || rowCategory == category;
            const matchDistrict = !district || rowDistrict == district;

            row.style.display = (matchSearch && matchCategory && matchDistrict) ? '' : 'none';
        });
    }

    document.addEventListener('DOMContentLoaded', function() {
        document.getElementById('searchRestaurant').addEventListener('input', filterTable);
        document.getElementById('filterCategory').addEventListener('change', filterTable);
        document.getElementById('filterDistrict').addEventListener('change', filterTable);
    });

    function changePage(direction) {
        // Implementar paginación si es necesario
        console.log('Cambiar página:', direction);
    }


// Source: templates/admin/users.html
function editUser(id) {
        // Implementar edición de usuario
        alert('Editar usuario ' + id + ' (próximamente)');
    }

    function deleteUser(id) {
        if (!confirm('¿Estás seguro de eliminar este usuario?')) return;

        fetch(`/admin/user/${id}`, {
            method: 'DELETE'
        })
        .then(response => {
            if (response.ok) {
                location.reload();
            } else {
                alert('Error al eliminar el usuario');
            }
        })
        .catch(error => {
            alert('Error al eliminar el usuario');
            console.error(error);
        });
    }


// Source: templates/detail.html
document.addEventListener('DOMContentLoaded', function() {
    // Agregar efecto de scroll en la carta
    const menuCategories = document.querySelectorAll('.menu-category');
    menuCategories.forEach((category, index) => {
        category.style.opacity = '0';
        category.style.transform = 'translateY(20px)';
        setTimeout(() => {
            category.style.transition = 'all 0.5s ease';
            category.style.opacity = '1';
            category.style.transform = 'translateY(0)';
        }, 100 + (index * 150));
    });
});


// Source: templates/favorites.html
// Función para eliminar de favoritos desde la página de favoritos
function removeFromFavorites(restaurantId, event) {
    if (event) event.stopPropagation();
    
    if (confirm('¿Quieres eliminar este restaurante de tus favoritos?')) {
        if (window.app) {
            window.app.toggleFavorite(restaurantId, event);
        } else {
            // Fallback: enviar directamente la solicitud
            fetch('/auth/api/favorites/toggle', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json'
                },
                body: JSON.stringify({ restaurant_id: restaurantId })
            })
            .then(response => response.json())
            .then(data => {
                if (data.success) {
                    location.reload();
                }
            })
            .catch(error => console.error('Error:', error));
        }
    }
}

// Sobrescribir toggleFavorite en la página de favoritos para confirmar
document.addEventListener('DOMContentLoaded', function() {
    const originalToggle = window.toggleFavorite;
    if (window.location.pathname === '/auth/favorites') {
        window.toggleFavorite = function(restaurantId, event) {
            if (confirm('¿Quieres eliminar este restaurante de tus favoritos?')) {
                originalToggle(restaurantId, event);
            }
        };
    }
});


// Source: templates/owner/base.html
function toggleSubmenu(id) {
        const submenu = document.getElementById(id);
        const toggle = document.querySelector('.submenu-toggle');
        if (submenu) {
            submenu.classList.toggle('open');
            if (toggle) {
                toggle.classList.toggle('open');
            }
        }
    }


// Source: templates/owner/dashboard.html
function addPromotion(id) {
        const promo = prompt('Ingresa la promoción para este restaurante:');
        if (promo !== null) {
            fetch(`/admin/restaurant/${id}/promo`, {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json'
                },
                body: JSON.stringify({ promo: promo })
            })
            .then(response => response.json())
            .then(data => {
                if (data.success) {
                    location.reload();
                } else {
                    alert('Error al agregar promoción');
                }
            })
            .catch(error => {
                alert('Error al agregar promoción');
                console.error(error);
            });
        }
    }

    function deleteRestaurant(id) {
        if (!confirm('¿Estás seguro de eliminar este restaurante? Esta acción no se puede deshacer.')) return;

        fetch(`/admin/restaurant/${id}`, {
            method: 'DELETE'
        })
        .then(response => response.json())
        .then(data => {
            if (data.success) {
                location.reload();
            } else {
                alert('Error al eliminar el restaurante');
            }
        })
        .catch(error => {
            alert('Error al eliminar el restaurante');
            console.error(error);
        });
    }


// Source: templates/owner/restaurants.html
function addPromotion(id) {
        const promo = prompt('Ingresa la promoción para este restaurante:');
        if (promo !== null) {
            fetch(`/admin/restaurant/${id}/promo`, {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json'
                },
                body: JSON.stringify({ promo: promo })
            })
            .then(response => response.json())
            .then(data => {
                if (data.success) {
                    location.reload();
                } else {
                    alert('Error al agregar promoción');
                }
            })
            .catch(error => {
                alert('Error al agregar promoción');
                console.error(error);
            });
        }
    }

    function deleteRestaurant(id) {
        if (!confirm('¿Estás seguro de eliminar este restaurante? Esta acción no se puede deshacer.')) return;

        fetch(`/admin/restaurant/${id}`, {
            method: 'DELETE'
        })
        .then(response => response.json())
        .then(data => {
            if (data.success) {
                location.reload();
            } else {
                alert('Error al eliminar el restaurante');
            }
        })
        .catch(error => {
            alert('Error al eliminar el restaurante');
            console.error(error);
        });
    }

    function clearFilters() {
        document.getElementById('searchRestaurant').value = '';
        document.getElementById('filterCategory').value = '';
        document.getElementById('filterDistrict').value = '';
        filterTable();
    }

    function filterTable() {
        const search = document.getElementById('searchRestaurant').value.toLowerCase();
        const category = document.getElementById('filterCategory').value;
        const district = document.getElementById('filterDistrict').value;
        const rows = document.querySelectorAll('#restaurantsTableBody tr');

        rows.forEach(row => {
            const name = row.querySelector('.restaurant-name')?.textContent.toLowerCase() || '';
            const rowCategory = row.dataset.category || '';
            const rowDistrict = row.dataset.district || '';

            const matchSearch = name.includes(search);
            const matchCategory = !category || rowCategory == category;
            const matchDistrict = !district || rowDistrict == district;

            row.style.display = (matchSearch && matchCategory && matchDistrict) ? '' : 'none';
        });
    }

    document.addEventListener('DOMContentLoaded', function() {
        document.getElementById('searchRestaurant').addEventListener('input', filterTable);
        document.getElementById('filterCategory').addEventListener('change', filterTable);
        document.getElementById('filterDistrict').addEventListener('change', filterTable);
    });
