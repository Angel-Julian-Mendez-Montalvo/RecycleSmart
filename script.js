// 1. Variables Globales
let puntos = 0;
let tiempo = 0;
let intervalo;
let juegoActivo = false;

const razonesError = {
    'organic': 'Los botes orgánicos son solo para restos de comida o plantas que se descomponen naturalmente.',
    'paper': 'El papel y cartón deben ir aquí para que las fibras de celulosa se puedan reutilizar.',
    'glass': 'El vidrio es 100% reciclable, pero si se mezcla con otros materiales, puede ser peligroso o arruinar el proceso.',
    'metal': 'Los metales como el aluminio son valiosos; reciclarlos ahorra un 95% de energía.',
    'plastic': 'El plástico y unicel tardan siglos en degradarse; aquí se separan para evitar contaminación por microplásticos.',
    'e-waste': '¡Cuidado! Los electrónicos tienen metales pesados tóxicos que dañan el suelo si no se manejan con cuidado.'
};

// 2. Elementos del DOM (Seleccionados una sola vez)
const scoreDisplay = document.getElementById('score');
const timerDisplay = document.getElementById('timer');
const bestNameDisplay = document.getElementById('best-name');
const bestTimeDisplay = document.getElementById('best-time');
const draggables = document.querySelectorAll('.draggable');
const bins = document.querySelectorAll('.bin');

// 3. Inicialización
actualizarPantallaRecord();

// 4. Lógica de Arrastre (Drag and Drop)
draggables.forEach(draggable => {
    draggable.addEventListener('dragstart', () => {
        draggable.classList.add('dragging');
        // Iniciar el tiempo al primer movimiento si no ha empezado
        if (!juegoActivo) {
            juegoActivo = true;
            iniciarContador();
        }
    });

    draggable.addEventListener('dragend', () => {
        draggable.classList.remove('dragging');
    });
});

bins.forEach(bin => {
    bin.addEventListener('dragover', e => {
        e.preventDefault(); // Necesario para permitir soltar
        bin.classList.add('drag-over');
    });

    bin.addEventListener('dragleave', () => {
        bin.classList.remove('drag-over');
    });
    
    bin.addEventListener('drop', e => {
        bin.classList.remove('drag-over');
        const draggingItem = document.querySelector('.dragging');
        
        if (!draggingItem) return;

        const itemType = draggingItem.getAttribute('data-type');
        const binType = bin.getAttribute('data-type');

        if (itemType === binType) {
            // Acierto
            puntos++;
            if(scoreDisplay) scoreDisplay.innerText = puntos;
            draggingItem.style.display = 'none'; // Desaparece el objeto
            
            // Si el usuario llega a 6 (el total de tus objetos)
            if (puntos === 12) {
                finalizarJuego();
            }
        } else {
            // --- EXPLICACIÓN PERSONALIZADA ---
            const emojiObjeto = draggingItem.innerText; // Captura el emoji (ej. 📄)
            
            // Obtenemos el nombre del bote para el mensaje
            const nombresBotes = {
                'organic': 'Bote Orgánico',
                'paper': 'Bote de Papel y Cartón',
                'glass': 'Bote de Vidrio',
                'metal': 'Bote de Metal',
                'plastic': 'Bote de Plástico',
                'e-waste': 'Bote de Residuos Electrónicos'
            };

            const mensaje = `El ${emojiObjeto} no va en el ${nombresBotes[binType]}, porque: \n\n${razonesError[binType]}`;
            alert(mensaje);
        }
    });
});

// 5. Funciones del Sistema de Juego
function iniciarContador() {
    tiempo = 0;
    intervalo = setInterval(() => {
        tiempo++;
        if(timerDisplay) timerDisplay.innerText = tiempo;
    }, 1000);
}

function finalizarJuego() {
    clearInterval(intervalo);
    juegoActivo = false;
    
    setTimeout(() => {
        const nombre = prompt("¡Juego Terminado! Escribe tu nombre para el registro:");
        const nuevoRegistro = {
            nombre: nombre || "Anónimo",
            tiempo: tiempo
        };

        // 1. Obtener la lista actual de registros o crear una vacía si no existe
        let historial = JSON.parse(localStorage.getItem('historialRecords')) || [];

        // 2. Añadir el nuevo registro
        historial.push(nuevoRegistro);

        // 3. Opcional: Ordenar por tiempo (el más rápido primero)
        historial.sort((a, b) => a.tiempo - b.tiempo);

        // 4. Guardar de vuelta en localStorage
        localStorage.setItem('historialRecords', JSON.stringify(historial));

        alert(`¡Felicidades ${nuevoRegistro.nombre}! Tu tiempo fue de ${tiempo} segundos.`);
        
        actualizarPantallaRecord();
        if(confirm("¿Quieres jugar de nuevo?")) {
            reiniciarTablero();
        }
    }, 100);
}

function actualizarPantallaRecord() {
    const tableBody = document.getElementById('records-body');
    const historial = JSON.parse(localStorage.getItem('historialRecords')) || [];
    
    // Limpiar tabla antes de llenar
    tableBody.innerHTML = "";

    if (historial.length > 0) {
        // Mostrar el mejor de todos en la barra verde de arriba
        const elMejor = historial[0]; // Como está ordenado, el índice 0 es el mejor
        if(bestNameDisplay) bestNameDisplay.innerText = elMejor.nombre;
        if(bestTimeDisplay) bestTimeDisplay.innerText = elMejor.tiempo;

        // Llenar la tabla con todos los registros
        historial.forEach(reg => {
            const fila = `<tr><td>${reg.nombre}</td><td>${reg.tiempo}s</td></tr>`;
            tableBody.innerHTML += fila;
        });
    } else {
        if(bestNameDisplay) bestNameDisplay.innerText = "Nadie";
        if(bestTimeDisplay) bestTimeDisplay.innerText = "0";
        tableBody.innerHTML = `<tr><td colspan="2">No hay registros aún</td></tr>`;
    }
}

// 6. Funciones de Navegación (Mostrar/Ocultar Pantalla)
function irAlJuego() {
    const pantalla = document.getElementById('pantalla-juego');
    const header = document.querySelector('header');
    const main = document.querySelector('main');
    const footer = document.querySelector('footer');

    if (pantalla && header && main) {
        // 1. Aplicamos el efecto de "caída" y desaparición
        header.classList.add('header-fuera');
        main.classList.add('main-fuera');
        footer.classList.add('footer-fuera');

        // 2. Esperamos un poco a que la animación avance para mostrar el juego
        setTimeout(() => {
            pantalla.classList.remove('hidden');
            // Forzamos un pequeño reflow para que la opacidad anime
            setTimeout(() => { pantalla.style.opacity = '1'; }, 10);
            document.body.style.overflow = 'hidden';
        }, 300);
    }
}

function cerrarJuego() {
    const pantalla = document.getElementById('pantalla-juego');
    const header = document.querySelector('header');
    const main = document.querySelector('main');
    const footer = document.querySelector('footer');

    if (pantalla && header && main) {
        // 1. Ocultamos el juego
        pantalla.style.opacity = '0';
        
        setTimeout(() => {
            pantalla.classList.add('hidden');
            
            // 2. Regresamos el header y el main a su posición original
            header.classList.remove('header-fuera');
            main.classList.remove('main-fuera');
            footer.classList.remove('footer-fuera');

            document.body.style.overflow = 'auto';
            // 3. Reseteamos el estado del juego (puntos, tiempo, etc.)
            resetearJuego();
        }, 300);
    }
}

function revolverItems() {
    const contenedor = document.getElementById('items-zone');
    const items = Array.from(contenedor.children);
    
    // Algoritmo de Fisher-Yates para mezclar el array
    for (let i = items.length - 1; i > 0; i--) {
        const j = Math.floor(Math.random() * (i + 1));
        [items[i], items[j]] = [items[j], items[i]];
    }
    
    // Volver a agregarlos al contenedor en el nuevo orden
    items.forEach(item => contenedor.appendChild(item));
}

function reiniciarTablero() {
    // 1. Resetear variables lógicas
    puntos = 0;
    tiempo = 0;
    juegoActivo = false;
    clearInterval(intervalo);

    // 2. Resetear textos en pantalla
    if(scoreDisplay) scoreDisplay.innerText = "0";
    if(timerDisplay) timerDisplay.innerText = "0";

    // 3. Forzar a que todos los objetos aparezcan
    const items = document.querySelectorAll('.draggable');
    items.forEach(item => {
        item.style.display = 'block';      // Quita el display:none
        item.style.visibility = 'visible'; // Quita el visibility:hidden
        item.style.opacity = '1';          // Por si acaso
        item.classList.remove('dragging');
    });

    revolverItems();

    // 4. Asegurar que la zona de items esté limpia de estados de arrastre
    const itemsZone = document.getElementById('items-zone');
    if(itemsZone) itemsZone.style.display = 'flex';

    console.log("Sistema reiniciado correctamente");
}

// Función auxiliar para dejar todo limpio al salir
function resetearJuego() {
    clearInterval(intervalo);
    juegoActivo = false;
    puntos = 0;
    tiempo = 0;
    if(scoreDisplay) scoreDisplay.innerText = "0";
    if(timerDisplay) timerDisplay.innerText = "0";
    draggables.forEach(d => {
        d.style.display = 'block';
        d.style.visibility = 'visible';
    });
}

function borrarRegistros() {
    if (confirm("¿Estás seguro de que quieres borrar todos los récords?")) {
            localStorage.removeItem('historialRecords');
            actualizarPantallaRecord();
            alert("Historial borrado.");
    }
}

