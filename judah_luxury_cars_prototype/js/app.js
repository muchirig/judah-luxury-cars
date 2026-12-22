
const grid = document.getElementById('car-grid');
let activeFilter = 'All';

// Read vehicles saved through the admin dashboard.
function getWebsiteVehicles() {
    let savedVehicles = [];

    try {
        savedVehicles = JSON.parse(
            localStorage.getItem('judahCars') || '[]'
        );
    } catch (error) {
        console.error('Could not load saved vehicles:', error);
    }

    // Start with the original demo vehicles.
    const allVehicles = [...JUDAH_VEHICLES];

    // Replace existing vehicles or add new admin vehicles.
    savedVehicles.forEach(vehicle => {
        const index = allVehicles.findIndex(
            item => String(item.id) === String(vehicle.id)
        );

        if (index >= 0) {
            allVehicles[index] = vehicle;
        } else {
            allVehicles.push(vehicle);
        }
    });

    return allVehicles;
}

function formatCarPrice(price) {
    if (price === undefined || price === null || price === '') {
        return 'Price on request';
    }

    if (typeof price === 'number' || !isNaN(Number(price))) {
        return 'KES ' + Number(price).toLocaleString('en-KE');
    }

    return price;
}

function renderCars() {
    if (!grid) return;

    const q = (
        document.getElementById('search')?.value || ''
    ).toLowerCase();

    const vehicles = getWebsiteVehicles();

    const list = vehicles.filter(v =>
        (activeFilter === 'All' || v.category === activeFilter) &&
        `${v.name} ${v.year} ${v.category}`.toLowerCase().includes(q)
    );

    grid.innerHTML = list.map(v => {
        const mainImage = v.image || v.images?.[0] || '';

        return `
            <article class="car-card">
                <a class="car-photo" href="car-details.html?id=${encodeURIComponent(v.id)}">
                    <img src="${mainImage}" alt="${v.year} ${v.name}" loading="lazy">
                    <span>VIEW DETAILS</span>
                </a>

                <div class="car-info">
                    <p class="eyebrow">${v.year} · ${v.category}</p>
                    <h3>${v.name}</h3>

                    <div class="car-bottom">
                        <strong>${formatCarPrice(v.price)}</strong>
                        <a href="car-details.html?id=${encodeURIComponent(v.id)}">
                            Explore →
                        </a>
                    </div>
                </div>
            </article>
        `;
    }).join('') || '<p class="muted">No vehicles match your search.</p>';
}

document.querySelectorAll('.filter').forEach(button => {
    button.addEventListener('click', () => {
        document.querySelector('.filter.active')?.classList.remove('active');
        button.classList.add('active');
        activeFilter = button.dataset.filter;
        renderCars();
    });
});

document.getElementById('search')?.addEventListener('input', renderCars);

const yearElement = document.getElementById('year');
if (yearElement) {
    yearElement.textContent = new Date().getFullYear();
}

renderCars();
