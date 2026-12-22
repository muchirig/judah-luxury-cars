
const params = new URLSearchParams(location.search);
const vehicleId = params.get('id');
const root = document.getElementById('vehicle-details');

const yearElement = document.getElementById('year');
if (yearElement) {
    yearElement.textContent = new Date().getFullYear();
}

function getAllVehicles() {
    let savedVehicles = [];

    try {
        savedVehicles = JSON.parse(
            localStorage.getItem('judahCars') || '[]'
        );
    } catch (error) {
        console.error('Could not load saved vehicles:', error);
    }

    const allVehicles = [...JUDAH_VEHICLES];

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

function formatPrice(price) {
    if (price === undefined || price === null || price === '') {
        return 'Price on request';
    }

    if (typeof price === 'number' || !isNaN(Number(price))) {
        return 'KES ' + Number(price).toLocaleString('en-KE');
    }

    return price;
}

const vehicle = getAllVehicles().find(
    item => String(item.id) === String(vehicleId)
);

if (!vehicle) {
    root.innerHTML = `
        <h1>Vehicle not found</h1>
        <a class="button gold-button" href="index.html#inventory">
            Back to vehicles
        </a>
    `;
} else {
    const phone = '254794628522';

    const msg = encodeURIComponent(
        `Hello Judah Luxury Cars, I am interested in the ${vehicle.year} ${vehicle.name}. Please share availability and more details.`
    );

    const images = vehicle.images?.length
        ? vehicle.images
        : vehicle.image
            ? [vehicle.image]
            : [];

    const specifications = vehicle.specifications ||
        vehicle.specs || [];

    const mainImage = vehicle.image || images[0] || '';

    root.innerHTML = `
        <a class="back-link" href="index.html#inventory">
            ← Back to collection
        </a>

        <div class="details-grid">
            <div>
                <img
                    class="main-car-image"
                    id="main-car-image"
                    src="${mainImage}"
                    alt="${vehicle.name}"
                >

                <div class="thumbnail-row">
                    ${images.map((src, index) => `
                        <button
                            class="thumbnail ${src === mainImage ? 'selected' : ''}"
                            data-index="${index}"
                            aria-label="View photo ${index + 1}"
                            type="button"
                        >
                            <img src="${src}" alt="${vehicle.name} photo ${index + 1}">
                        </button>
                    `).join('')}
                </div>
            </div>

            <section class="details-info">
                <p class="eyebrow">
                    ${vehicle.year} · ${vehicle.category}
                </p>

                <h1>${vehicle.name}</h1>

                <p class="details-price">
                    ${formatPrice(vehicle.price)}
                </p>

                <p class="muted">
                    ${vehicle.description || ''}
                </p>

                <div class="spec-summary">
                    <div>
                        <small>Transmission</small>
                        <strong>${vehicle.transmission || 'Not specified'}</strong>
                    </div>

                    <div>
                        <small>Fuel</small>
                        <strong>${vehicle.fuel || 'Not specified'}</strong>
                    </div>

                    <div>
                        <small>Engine</small>
                        <strong>${vehicle.engine || 'Not specified'}</strong>
                    </div>

                    <div>
                        <small>Location</small>
                        <strong>${vehicle.location || 'Kiambu Road'}</strong>
                    </div>
                </div>

                <a
                    class="button gold-button"
                    target="_blank"
                    rel="noopener"
                    href="https://wa.me/${phone}?text=${msg}"
                >
                    Enquire on WhatsApp
                </a>

                <p class="small muted">
                    Call/WhatsApp: 0794 628 522
                </p>
            </section>
        </div>

        <section class="specifications">
            <p class="eyebrow">VEHICLE INFORMATION</p>
            <h2>Full specifications</h2>

            <ul>
                ${specifications.map(spec => `<li>${spec}</li>`).join('')}
            </ul>

            <p class="small muted">
                Confirm the actual vehicle condition, mileage,
                specifications, price and availability with Judah
                Luxury Cars before purchasing.
            </p>
        </section>
    `;

    document.querySelectorAll('.thumbnail').forEach(button => {
        button.addEventListener('click', () => {
            const index = Number(button.dataset.index);

            document.getElementById('main-car-image').src = images[index];

            document.querySelector('.thumbnail.selected')
                ?.classList.remove('selected');

            button.classList.add('selected');
        });
    });
}
