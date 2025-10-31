document.addEventListener('DOMContentLoaded', function () {
    // Obtener parámetros de la URL
    const urlParams = new URLSearchParams(window.location.search);
    const roomType = urlParams.get('nombre');
    const roomCapacity = urlParams.get('cantidad');
    const roomPrice = urlParams.get('precio');
    const roomId = urlParams.get('id');
    
    console.log('Datos recibidos:', roomType, roomCapacity, roomPrice, roomId);
    
    // Validar que los elementos existen antes de asignar valores
    const roomTypeElement = document.getElementById('roomType');
    const roomCapacityElement = document.getElementById('cantidad');
    const roomPriceElement = document.getElementById('roomPrice');
    const roomIdElement = document.getElementById('habitacionId');
    
    if (roomTypeElement && roomCapacityElement && roomPriceElement && roomIdElement) {
        if (roomType && roomCapacity && roomPrice && roomId) {
            roomTypeElement.textContent = roomType;
            roomCapacityElement.textContent = roomCapacity + " personas";
            roomPriceElement.textContent = `$${roomPrice} COP`;
            roomIdElement.value = roomId;
            
        } else {
            console.error('Los parámetros de la URL están vacíos.');
            // Mostrar mensaje de error
            Swal.fire({
                title: '¡Error!',
                text: 'No se pudo cargar la información de la habitación.',
                icon: 'error',
                confirmButtonText: 'Volver',
                allowOutsideClick: false
            }).then(() => {
                window.location.href = '/index.html';
            });
        }
    } else {
        console.error('Elementos HTML no encontrados.');
    }
    
    configurarFechas();
    configurarTelefono();
    configurarMetodosPago();
    configurarValidacion();
    
    function configurarFechas() {
        const today = new Date();
        const tomorrow = new Date(today);
        tomorrow.setDate(tomorrow.getDate() + 1);
        
        const formatDate = (date) => {
            const year = date.getFullYear();
            const month = String(date.getMonth() + 1).padStart(2, '0');
            const day = String(date.getDate()).padStart(2, '0');
            return `${year}-${month}-${day}`;
        };
        
        const checkIn = document.getElementById('checkIn');
        const checkOut = document.getElementById('checkOut');
        
        if (checkIn && checkOut) {
            checkIn.min = formatDate(today);
            checkIn.value = formatDate(today);
            
            const minCheckOutDate = new Date(today);
            minCheckOutDate.setDate(minCheckOutDate.getDate() + 1);
            checkOut.min = formatDate(minCheckOutDate);
            checkOut.value = formatDate(minCheckOutDate);
            
            // Actualizar fecha mínima de salida cuando cambia la fecha de entrada
            checkIn.addEventListener('change', function () {
                const newCheckInDate = new Date(this.value);
                const newMinCheckOutDate = new Date(newCheckInDate);
                newMinCheckOutDate.setDate(newMinCheckOutDate.getDate() + 1);
                
                checkOut.min = formatDate(newMinCheckOutDate);
                
                // Si la fecha de salida es anterior a la nueva fecha mínima, actualizarla
                if (new Date(checkOut.value) <= newCheckInDate) {
                    checkOut.value = formatDate(newMinCheckOutDate);
                }
                
                calcularTotal();
            });
            
            checkOut.addEventListener('change', function() {
                calcularTotal();
            });
        }
    }
    
    function configurarTelefono() {
        const telefonoInput = document.querySelector("#telefono");
        const iti = window.intlTelInput(telefonoInput, {
            initialCountry: "co",
            autoHideDialCode: false,
            separateDialCode: true,
            preferredCountries: ["co", "us", "mx"],
            nationalMode: false,
            autoPlaceholder: "polite",
            utilsScript: "https://cdnjs.cloudflare.com/ajax/libs/intl-tel-input/17.0.19/js/utils.js"
        });
        
        // Actualizar el país del teléfono cuando cambie el país seleccionado
        document.getElementById('country').addEventListener('change', function() {
            const countryCode = this.value;
            if (countryCode) {
                iti.setCountry(countryCode);
            }
        });
        
        // Exponer el objeto iti para usarlo en el envío del formulario
        window.iti = iti;
    }
    
    function configurarMetodosPago() {
        const paymentMethods = document.querySelectorAll('.payment-method');
        const paymentMethodInput = document.getElementById('paymentMethod');
        
        paymentMethods.forEach(method => {
            method.addEventListener('click', function() {
                // Remover la clase 'selected' de todos los métodos
                paymentMethods.forEach(m => m.classList.remove('selected'));
                
                // Agregar la clase 'selected' al método seleccionado
                this.classList.add('selected');
                
                // Actualizar el input hidden
                paymentMethodInput.value = this.dataset.method;
                
                // Ocultar el mensaje de validación
                const validationMessage = document.querySelector('.payment-methods').nextElementSibling;
                if (validationMessage && validationMessage.classList.contains('validation-message')) {
                    validationMessage.classList.remove('show');
                }
            });
        });
    }
    
    function configurarValidacion() {
        const form = document.getElementById('reservationForm');
        
        form.addEventListener('submit', function(event) {
            event.preventDefault();
            
            // Validar todos los campos obligatorios
            let isValid = true;
            
            const requiredInputs = form.querySelectorAll('input[required], select[required]');
            requiredInputs.forEach(input => {
                if (!input.value.trim()) {
                    isValid = false;
                    input.classList.add('invalid');
                    const validationMessage = input.parentElement.nextElementSibling || input.nextElementSibling;
                    if (validationMessage && validationMessage.classList.contains('validation-message')) {
                        validationMessage.classList.add('show');
                    }
                } else {
                    input.classList.remove('invalid');
                    const validationMessage = input.parentElement.nextElementSibling || input.nextElementSibling;
                    if (validationMessage && validationMessage.classList.contains('validation-message')) {
                        validationMessage.classList.remove('show');
                    }
                }
            });
            
            // Validar el método de pago
            // if (!document.getElementById('paymentMethod').value) {
            //     isValid = false;
            //     const paymentValidationMessage = document.querySelector('.payment-methods').nextElementSibling;
            //     if (paymentValidationMessage && paymentValidationMessage.classList.contains('validation-message')) {
            //         paymentValidationMessage.classList.add('show');
            //     }
            // }
            
            // Validar el email
            const emailInput = document.getElementById('email');
            const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
            if (emailInput.value && !emailRegex.test(emailInput.value)) {
                isValid = false;
                emailInput.classList.add('invalid');
                const validationMessage = emailInput.parentElement.nextElementSibling;
                if (validationMessage) {
                    validationMessage.classList.add('show');
                    validationMessage.textContent = 'Por favor ingrese un correo electrónico válido.';
                }
            }
            
            // Validar número de teléfono
            const telefonoInput = document.getElementById('telefono');
            if (!window.iti.isValidNumber()) {
                isValid = false;
                telefonoInput.classList.add('invalid');
                const validationMessage = telefonoInput.nextElementSibling;
                if (validationMessage) {
                    validationMessage.classList.add('show');
                    validationMessage.textContent = 'Por favor ingrese un número de teléfono válido.';
                }
            }
            
            // Si hay errores, sacudir el formulario y resaltar campos con error
            if (!isValid) {
                const reservationForm = document.querySelector('.reservation-form');
                reservationForm.classList.add('vibrate');
                setTimeout(() => {
                    reservationForm.classList.remove('vibrate');
                }, 500);
                
                // Desplazar a la primera entrada inválida
                const firstInvalid = form.querySelector('.invalid, .validation-message.show');
                if (firstInvalid) {
                    firstInvalid.scrollIntoView({ behavior: 'smooth', block: 'center' });
                }
                
                return;
            }
            
            // Si todo está correcto, continuar con el envío
            enviarReservacion();
        });
        
        // Añadir validación en tiempo real para cada campo al perder el foco
        const inputs = form.querySelectorAll('input, select, textarea');
        inputs.forEach(input => {
            input.addEventListener('blur', function() {
                validateInput(this);
            });
            
            input.addEventListener('input', function() {
                if (this.classList.contains('invalid')) {
                    validateInput(this);
                }
            });
        });
        
        function validateInput(input) {
            if (input.hasAttribute('required') && !input.value.trim()) {
                input.classList.add('invalid');
                const validationMessage = input.parentElement.nextElementSibling || input.nextElementSibling;
                if (validationMessage && validationMessage.classList.contains('validation-message')) {
                    validationMessage.textContent = `Por favor complete este campo.`;
                    validationMessage.classList.add('show');
                }
            } else if (input.type === 'email' && input.value) {
                const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
                if (!emailRegex.test(input.value)) {
                    input.classList.add('invalid');
                    const validationMessage = input.parentElement.nextElementSibling;
                    if (validationMessage) {
                        validationMessage.textContent = 'Por favor ingrese un correo electrónico válido.';
                        validationMessage.classList.add('show');
                    }
                } else {
                    input.classList.remove('invalid');
                    const validationMessage = input.parentElement.nextElementSibling;
                    if (validationMessage) {
                        validationMessage.classList.remove('show');
                    }
                }
            } else {
                input.classList.remove('invalid');
                const validationMessage = input.parentElement.nextElementSibling || input.nextElementSibling;
                if (validationMessage && validationMessage.classList.contains('validation-message')) {
                    validationMessage.classList.remove('show');
                }
            }
        }
    }
    
    function calcularTotal() {
        const checkIn = new Date(document.getElementById('checkIn').value);
        const checkOut = new Date(document.getElementById('checkOut').value);
        const precioPorNoche = parseInt(urlParams.get('precio')) || 0;
        
        // Calcular la diferencia en días
        const diferenciaTiempo = checkOut.getTime() - checkIn.getTime();
        const diferenciaDias = Math.ceil(diferenciaTiempo / (1000 * 3600 * 24));
        
        if (diferenciaDias > 0 && precioPorNoche > 0) {
            const totalPrice = diferenciaDias * precioPorNoche;
            
            // Mostrar los contenedores
            document.getElementById('totalDaysContainer').style.display = 'flex';
            document.getElementById('totalPriceContainer').style.display = 'flex';
            
            // Actualizar los valores
            document.getElementById('totalDays').textContent = `${diferenciaDias} ${diferenciaDias === 1 ? 'noche' : 'noches'}`;
            document.getElementById('totalPrice').textContent = `$${totalPrice.toLocaleString('es-CO')} COP`;
        }
    }
    
    function enviarReservacion() {
        const loading = mostrarCargando();
        
        const reservacion = {
            idTitular: document.getElementById('identificacion').value,
            nombreTitular: `${document.getElementById('nombre').value} ${document.getElementById('lastName').value}`,
            emailTitular: document.getElementById('email').value,
            telefonoTitular: window.iti.getNumber(),
            detalles: [
                {
                    idAcomodacion: Number(document.getElementById('habitacionId').value),
                    fechaDeLlegada: document.getElementById('checkIn').value,
                    fechaDeSalida: document.getElementById('checkOut').value,
                    horaEstimadaLlegada: document.getElementById('hora').value,
                    numeroPersonas: Number(roomCapacity)
                }
            ]
        };

        let numReserva = null; 
        
        try {
            console.log("Datos enviados al servidor:", JSON.stringify(reservacion));
            
            fetch('https://backendserver.cloud/b7-app/b7/reservas', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(reservacion)
            })
            .then(response => response.json())
            .then(data => {
                console.log("Respuesta del servidor:", data);
                ocultarCargando(loading);
                
                if (data && data[0]?.numReserva) {
                    numReserva = data[0].numReserva;
                    console.log("Número de reserva:", numReserva);
                    
                    return fetch(`https://backendserver.cloud/b7-app/b7/reservas/${numReserva}`)
                        .then(response => response.json());
                } else {
                    throw new Error('No se recibió un número de reserva válido');
                }
            })
            .then(reservaCompleta => {
                console.log("Reserva completa:", reservaCompleta);
                
                return fetch(`https://backendserver.cloud/messaging-app/samawi/email/reserva/confirmar`, {
                    method: 'POST',
                    headers: {
                        'Content-Type': 'application/json'
                    },
                    body: JSON.stringify(reservaCompleta)
                })
                .then(response => response.json());
            })
            .then(notificacionResult => {
                console.log("Notificación enviada:", notificacionResult);
                
                Swal.fire({
                    title: `¡Reserva confirmada!`,
                    html: `
                        <div style="text-align: center;">
                            <i class="fas fa-check-circle" style="color: #4CAF50; font-size: 5rem; margin-bottom: 1rem;"></i>
                            <p style="font-size: 1.2rem; margin: 1rem 0;">Tu reserva ha sido registrada correctamente.</p>
                            <p style="font-weight: bold; font-size: 1.3rem;">Número de reserva: ${numReserva || 'N/A'}</p>
                            <p style="margin-top: 1rem;">Hemos enviado los detalles a tu correo electrónico.</p>
                        </div>
                    `,
                    icon: null,
                    showConfirmButton: true,
                    confirmButtonText: 'Entendido',
                    allowOutsideClick: false
                }).then(() => {
                    window.location.href = '/index.html';
                });
            })
            .catch(error => {
                ocultarCargando(loading);
                console.error("Error en el proceso de reserva:", error);
                mostrarError("Ocurrió un error al procesar tu reserva. Por favor intenta nuevamente.");
            });
        } catch (error) {
            ocultarCargando(loading);
            console.error("Error al enviar la reserva:", error);
            mostrarError("Ocurrió un error al guardar la reserva.");
        }
    }
    
    function mostrarCargando() {
        return Swal.fire({
            title: 'Procesando reserva',
            html: '<i class="fas fa-spinner fa-spin" style="font-size: 3rem;"></i><p style="margin-top: 1rem;">Por favor espera mientras procesamos tu reserva...</p>',
            showConfirmButton: false,
            allowOutsideClick: false,
            didOpen: () => {
                Swal.showLoading();
            }
        });
    }
    
    function ocultarCargando(loading) {
        if (loading) {
            Swal.close();
        }
    }
    
    function mostrarError(mensaje) {
        Swal.fire({
            title: '¡Error!',
            text: mensaje,
            icon: 'error',
            confirmButtonText: 'Ok'
        });
    }
    
    // Efecto de animación para los elementos de la página
    const animateElements = document.querySelectorAll('.form-section');
    const observer = new IntersectionObserver((entries) => {
        entries.forEach(entry => {
            if (entry.isIntersecting) {
                entry.target.classList.add('fade-in');
                observer.unobserve(entry.target);
            }
        });
    }, { threshold: 0.1 });
    
    animateElements.forEach(element => {
        observer.observe(element);
    });
    
    // Calcular total inicial
    calcularTotal();
});