
// Header scroll effect
window.addEventListener('scroll', function () {
    const header = document.getElementById('header');
    if (window.scrollY > 100) {
        header.classList.add('scrolled');
    } else {
        header.classList.remove('scrolled');
    }
});

// Mobile menu toggle
const menuToggle = document.getElementById('menuToggle');
const navLinks = document.getElementById('navLinks');

menuToggle.addEventListener('click', function () {
    navLinks.classList.toggle('active');
    const icon = menuToggle.querySelector('i');
    if (navLinks.classList.contains('active')) {
        icon.classList.remove('fa-bars');
        icon.classList.add('fa-times');
    } else {
        icon.classList.remove('fa-times');
        icon.classList.add('fa-bars');
    }
});

// Close menu when clicking on a link (mobile)
const navItems = document.querySelectorAll('.nav-links a');
navItems.forEach(item => {
    item.addEventListener('click', () => {
        if (navLinks.classList.contains('active')) {
            navLinks.classList.remove('active');
            const icon = menuToggle.querySelector('i');
            icon.classList.remove('fa-times');
            icon.classList.add('fa-bars');
        }
    });
});

// Load rooms data
const cardContainer = document.getElementById('cardContainer');

function loadHabitacionesFromJSON() {
    fetch('https://backendserver.cloud/b7-app/b7/acomodaciones')
        .then(response => {
            if (!response.ok) {
                throw new Error('Network response was not ok');
            }
            return response.json();
        })
        .then(data => {
            console.log('Datos cargados:', data);
            displayHabitaciones(data);
        })
        .catch(error => {
            console.error('Error:', error);
            cardContainer.innerHTML = `
                        <div class="error-message">
                            <p>Lo sentimos, no pudimos cargar los datos. Por favor, intenta nuevamente más tarde.</p>
                        </div>
                    `;
        });
}

function displayHabitaciones(habitaciones) {
    cardContainer.innerHTML = '';

    habitaciones.forEach(habitacion => {
        // Añadir íconos y características basadas en el tipo de habitación
        let features = '';
        if (habitacion.tipoAcomodacion.toLowerCase().includes('suite')) {
            features = `
                        <div class="card-features">
                            <div class="feature"><i class="fas fa-bed"></i> Cama King</div>
                            <div class="feature"><i class="fas fa-bath"></i> Jacuzzi</div>
                            <div class="feature"><i class="fas fa-tv"></i> Smart TV</div>
                        </div>
                    `;
        } else if (habitacion.tipoAcomodacion.toLowerCase().includes('doble')) {
            features = `
                        <div class="card-features">
                            <div class="feature"><i class="fas fa-bed"></i> 2 Camas</div>
                            <div class="feature"><i class="fas fa-shower"></i> Ducha</div>
                            <div class="feature"><i class="fas fa-tv"></i> TV</div>
                        </div>
                    `;
        } else {
            features = `
                        <div class="card-features">
                            <div class="feature"><i class="fas fa-bed"></i> Cama Doble</div>
                            <div class="feature"><i class="fas fa-shower"></i> Ducha</div>
                            <div class="feature"><i class="fas fa-wind"></i> A/C</div>
                        </div>
                    `;
        }

        const card = document.createElement('div');
        card.className = 'type-card';
        card.innerHTML = `
                    <div class="card-img">
                        <img src="assets/habitacion.jpg" alt="${habitacion.tipoAcomodacion}">
                    </div>
                    <div class="card-content">
                        <h3>${habitacion.tipoAcomodacion}</h3>
                        <p>${habitacion.descripcion}</p>
                        ${features}
                        <div class="price">
                            $${habitacion.precioPorNoche} <span>por noche</span>
                        </div>
                        <div class="availability">
                            <i class="fas fa-user-check"></i> Capacidad para ${habitacion.capacidadPersonasMax} personas
                        </div>
                        <button class="btn reserve-btn" onclick="redirigirAPago('${habitacion.tipoAcomodacion}', '${habitacion.capacidadPersonasMax}','${habitacion.precioPorNoche}', '${habitacion.id}')">
                            <i class="fas fa-calendar-check"></i> Reservar Ahora
                        </button>
                    </div>
                `;
        cardContainer.appendChild(card);
    });
}

function redirigirAPago(nombre, cantidad, precioPorNoche, id) {
    console.log('Redirigiendo a pago con:', nombre, cantidad, id);
    window.location.href = `/assets/pages/reserva.html?nombre=${encodeURIComponent(nombre)}&cantidad=${encodeURIComponent(cantidad)}&precio=${encodeURIComponent(precioPorNoche)}&id=${encodeURIComponent(id)}`;
}

document.addEventListener('DOMContentLoaded', loadHabitacionesFromJSON);
