/**
 * Analytics page charts and CSV export.
 */
const analyticsColors = [
    '#FF385C', '#008489', '#FFB800', '#00A699', '#FF5A5F',
    '#767676', '#4A90D9', '#27AE60', '#E74C3C', '#8E44AD'
];

function createChart(canvasId, config) {
    const canvas = document.getElementById(canvasId);
    if (!canvas || typeof Chart === 'undefined') {
        return;
    }

    new Chart(canvas, config);
}

async function loadAnalyticsPage() {
    if (!document.getElementById('priceRatingChart')) {
        return;
    }

    try {
        const response = await fetch('/admin/api/analytics');
        const data = await response.json();
        const currency = window.MONEDA || document.body.dataset.currency || 'S/.';

        if (data.categories && Object.keys(data.categories).length > 0) {
            const labels = Object.keys(data.categories);
            createChart('categoryChart', {
                type: 'bar',
                data: {
                    labels,
                    datasets: [{
                        label: 'Restaurantes',
                        data: Object.values(data.categories),
                        backgroundColor: analyticsColors.slice(0, labels.length),
                        borderColor: '#fff',
                        borderWidth: 2,
                        borderRadius: 4
                    }]
                },
                options: {
                    responsive: true,
                    maintainAspectRatio: false,
                    plugins: { legend: { display: false } },
                    scales: { y: { beginAtZero: true, ticks: { stepSize: 1 } } }
                }
            });
        }

        if (data.districts && Object.keys(data.districts).length > 0) {
            const labels = Object.keys(data.districts);
            createChart('districtChart', {
                type: 'doughnut',
                data: {
                    labels,
                    datasets: [{
                        data: Object.values(data.districts),
                        backgroundColor: analyticsColors.slice(0, labels.length),
                        borderWidth: 3,
                        borderColor: '#fff'
                    }]
                },
                options: {
                    responsive: true,
                    maintainAspectRatio: false,
                    cutout: '60%',
                    plugins: {
                        legend: {
                            position: 'bottom',
                            labels: { padding: 12, usePointStyle: true, pointStyle: 'circle' }
                        }
                    }
                }
            });
        }

        if (data.price_rating && data.price_rating.length > 0) {
            createChart('priceRatingChart', {
                type: 'scatter',
                data: {
                    datasets: [{
                        label: 'Restaurantes',
                        data: data.price_rating.map(item => ({
                            x: item.price,
                            y: item.rating,
                            name: item.name || 'Restaurante'
                        })),
                        backgroundColor: '#FF385C',
                        borderColor: '#D70466',
                        pointRadius: 6,
                        pointHoverRadius: 10
                    }]
                },
                options: {
                    responsive: true,
                    maintainAspectRatio: false,
                    plugins: {
                        legend: { display: false },
                        tooltip: {
                            callbacks: {
                                label(context) {
                                    const point = context.raw;
                                    return `${point.name}: ${currency}${point.x} - Rating: ${point.y}`;
                                }
                            }
                        }
                    },
                    scales: {
                        x: {
                            title: { display: true, text: `Precio (${currency})`, font: { weight: 'bold' } },
                            grid: { color: '#f0f0f0' }
                        },
                        y: {
                            title: { display: true, text: 'Rating', font: { weight: 'bold' } },
                            min: 0,
                            max: 5,
                            grid: { color: '#f0f0f0' }
                        }
                    }
                }
            });
        }

        if (data.promotions) {
            createChart('promoChart', {
                type: 'pie',
                data: {
                    labels: ['Con Promocion', 'Sin Promocion'],
                    datasets: [{
                        data: [data.promotions.with_promo || 0, data.promotions.without_promo || 0],
                        backgroundColor: ['#00A699', '#EBEBEB'],
                        borderWidth: 3,
                        borderColor: '#fff'
                    }]
                },
                options: {
                    responsive: true,
                    maintainAspectRatio: false,
                    cutout: '50%',
                    plugins: {
                        legend: {
                            position: 'bottom',
                            labels: { padding: 12, usePointStyle: true, pointStyle: 'circle' }
                        }
                    }
                }
            });
        }
    } catch (error) {
        console.error('Error cargando analytics:', error);
        document.querySelectorAll('.chart-card canvas').forEach(canvas => {
            const errorNode = document.createElement('div');
            errorNode.className = 'chart-error';
            errorNode.innerHTML = '<i class="fas fa-exclamation-circle"></i><p>Error al cargar datos</p>';
            canvas.parentElement.appendChild(errorNode);
        });
    }
}

function exportData() {
    const stats = document.querySelectorAll('.stat-info');
    const data = {
        restaurantes: stats[0]?.querySelector('h3')?.textContent || 0,
        usuarios: stats[1]?.querySelector('h3')?.textContent || 0,
        rating: stats[2]?.querySelector('h3')?.textContent || 0,
        favoritos: stats[3]?.querySelector('h3')?.textContent || 0,
        fecha: new Date().toLocaleDateString()
    };
    const csv = `Metrica,Valor\nRestaurantes,${data.restaurantes}\nUsuarios,${data.usuarios}\nRating Promedio,${data.rating}\nFavoritos,${data.favoritos}\nFecha,${data.fecha}`;
    const blob = new Blob([csv], { type: 'text/csv' });
    const url = window.URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `analytics_${new Date().toISOString().split('T')[0]}.csv`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    window.URL.revokeObjectURL(url);
}

document.addEventListener('DOMContentLoaded', loadAnalyticsPage);
window.exportData = exportData;
