document.getElementById("btnCalcular").addEventListener("click", analizarProductividad);
document.getElementById("btnExportar").addEventListener("click", exportarResumen);
document.getElementById("btnResetProgreso").addEventListener("click", resetearProgresoDiario);
document.getElementById("btnIniciarPomodoro").addEventListener("click", iniciarPomodoro);
document.getElementById("toggleDarkMode").addEventListener("click", toggleDarkMode); 
const TOTAL_HORAS_DIA = 24; 
const MINUTOS_POR_HORA = 60;
const SEGUNDOS_POR_MINUTO = 60;
const TOTAL_MINUTOS_DIA = TOTAL_HORAS_DIA * MINUTOS_POR_HORA;
let grafico; 
let pomodoroTimer; 
let tiempoRestanteSegundos = 0; 

const citas = [
    "Recuerda: El progreso, no la perfección, es lo que buscamos.",
    "No empieces a lo grande, empieza pequeño, pero ¡empieza hoy!",
    "La clave no es priorizar lo que está en tu agenda, sino agendar tus prioridades.",
    "El enfoque es la nueva inteligencia.",
    "Un buen plan hoy es mejor que un plan perfecto mañana.",
    "Tu rutina diaria es tu resultado final."
];
function toggleDarkMode() {
    const body = document.body;
    const button = document.getElementById("toggleDarkMode");
    
    body.classList.toggle('dark-mode');
    
    const isDarkMode = body.classList.contains('dark-mode');
    
    if (isDarkMode) {
        button.textContent = 'Cambiar a Modo Claro';
        localStorage.setItem('theme', 'dark');
    } else {
        button.textContent = 'Cambiar a Modo Oscuro';
        localStorage.setItem('theme', 'light');
    }
    if (grafico) {
        analizarProductividad(); 
    }
}
function loadThemePreference() {
    const savedTheme = localStorage.getItem('theme');
    const body = document.body;
    const button = document.getElementById("toggleDarkMode");

    if (savedTheme === 'dark') {
        body.classList.add('dark-mode');
        button.textContent = 'Cambiar a Modo Claro';
    } else {
         body.classList.remove('dark-mode');
         button.textContent = 'Cambiar a Modo Oscuro';
    }
}
function obtenerTotalMinutos(idBase) {
    const horas = parseFloat(document.getElementById(`${idBase}-horas`).value) || 0;
    const minutos = parseFloat(document.getElementById(`${idBase}-minutos`).value) || 0;
    if (minutos < 0 || minutos >= 60 || horas < 0) {
        alert(`Error en la entrada de tiempo para ${idBase}. Las horas deben ser positivas y los minutos entre 0 y 59.`);
        return TOTAL_MINUTOS_DIA + 1; 
    }
    return (horas * MINUTOS_POR_HORA) + minutos;
}
function formatearMinutos(minutosTotales) {
    const horas = Math.floor(minutosTotales / MINUTOS_POR_HORA);
    const minutos = minutosTotales % MINUTOS_POR_HORA;
    const minStr = String(minutos).padStart(2, '0');
    return `${horas}h:${minStr}m`;
}
function mostrarCitaMotivacional() {
    const quoteElement = document.getElementById("quoteArea");
    const indice = Math.floor(Math.random() * citas.length);
    quoteElement.textContent = `"${citas[indice]}"`;
}
function analizarProductividad() {
    const tiempoTrabajoMin = obtenerTotalMinutos('trabajo');
    const tiempoEjercicioMin = obtenerTotalMinutos('ejercicio');
    const tiempoOcioMin = obtenerTotalMinutos('ocio');
    const tiempoDormirMin = obtenerTotalMinutos('dormir'); 
    const nivelConcentracion = document.getElementById("concentracion").value; 
    const focusRatingElement = document.getElementById("focusRating");
    if (tiempoTrabajoMin > TOTAL_MINUTOS_DIA || tiempoDormirMin > TOTAL_MINUTOS_DIA) {
        return; 
    }   
    const tiempoActivoRealMin = TOTAL_MINUTOS_DIA - tiempoDormirMin;
    const tiempoPlanificadoEnTareasMin = tiempoTrabajoMin + tiempoEjercicioMin + tiempoOcioMin;
    const MINIMO_SUENO_MIN = 2 * MINUTOS_POR_HORA; 
    const MAXIMO_SUENO_MIN = 12 * MINUTOS_POR_HORA; 
    
    if (tiempoDormirMin < MINIMO_SUENO_MIN || tiempoDormirMin > MAXIMO_SUENO_MIN) {
        alert("El tiempo de sueño debe ser un valor realista (entre 2 y 12 horas).");
        return;
    }
    if (tiempoPlanificadoEnTareasMin > tiempoActivoRealMin) {
         alert(`¡Plan irrealista! Estás intentando planificar ${formatearMinutos(tiempoPlanificadoEnTareasMin)} de tareas, pero tu tiempo activo real es solo de ${formatearMinutos(tiempoActivoRealMin)}.`);
         return;
    }
    const puntuacionBruta = (tiempoTrabajoMin * 1.0) + (tiempoEjercicioMin * 1.5) + (tiempoOcioMin * 0.5);
    let factor;
    if (nivelConcentracion === "alta") factor = 1.2;
    else if (nivelConcentracion === "media") factor = 1.0;
    else factor = 0.8;
    const puntuacionFinal = puntuacionBruta * factor;
    const energiaGastada = (tiempoPlanificadoEnTareasMin / tiempoActivoRealMin) * 100;
    const energiaRestante = Math.max(0, 100 - energiaGastada);
    const cuerpoTabla = document.querySelector("#tablaResultado tbody");
    cuerpoTabla.innerHTML = `
        <tr><td>**Tiempo de Sueño Diario**</td><td>(Base de la energía)</td><td>${formatearMinutos(tiempoDormirMin)}</td></tr>
        <tr><td>Ventana Activa Real</td><td>24h - Sueño</td><td>${formatearMinutos(tiempoActivoRealMin)}</td></tr>
        <tr><td>Puntuación de Productividad Final</td><td>Ajustada por Concentración (${factor.toFixed(1)}x)</td><td>${puntuacionFinal.toFixed(0)} pts</td></tr>
        <tr><td>Nivel de Energía Restante</td><td>% de tu Ventana Activa Libre</td><td>${energiaRestante.toFixed(1)}%</td></tr>
    `;
    const tiempoTotalDiaPlanificado = tiempoDormirMin + tiempoPlanificadoEnTareasMin;
    document.getElementById("totalTiempo").textContent = `${formatearMinutos(tiempoTotalDiaPlanificado)}`; 
    focusRatingElement.className = ''; 
    if (puntuacionFinal > 450) { 
        focusRatingElement.textContent = 'Nivel de Enfoque: EXCELENTE (A)';
        focusRatingElement.classList.add('focus-high');
    } else if (puntuacionFinal > 250) { 
        focusRatingElement.textContent = 'Nivel de Enfoque: BUENO (B)';
        focusRatingElement.classList.add('focus-medium');
    } else {
        focusRatingElement.textContent = 'Nivel de Enfoque: BAJO (C)';
        focusRatingElement.classList.add('focus-low');
    }
    generarGrafico(tiempoTrabajoMin, tiempoEjercicioMin, tiempoOcioMin, tiempoDormirMin, tiempoActivoRealMin);
    mostrarCitaMotivacional();
}
function generarGrafico(trabajoMin, ejercicioMin, ocioMin, dormirMin, tiempoActivoRealMin) {
    const ctx = document.getElementById('graficoTiempo').getContext('2d');
    
    if (grafico) grafico.destroy(); 
    
    const tiempoTareasMin = trabajoMin + ejercicioMin + ocioMin;
    const minutosLibres = Math.max(0, tiempoActivoRealMin - tiempoTareasMin); 

    grafico = new Chart(ctx, {
        type: 'doughnut', 
        data: {
            labels: ['Trabajo/Estudio', 'Ejercicio/Hábito', 'Personal', 'Sueño', 'Tiempo Libre'],
            datasets: [{
                label: 'Distribución de Minutos (24 horas)',
                data: [trabajoMin, ejercicioMin, ocioMin, dormirMin, minutosLibres], 
                backgroundColor: [
                    '#3F51B5', 
                    '#4CAF50', 
                    '#FFC107', 
                    '#7986CB', 
                    '#CFD8DC'  
                ],
                hoverOffset: 4
            }]
        },
        options: {
            responsive: true,
            plugins: {
                title: { display: true, text: 'Distribución de tu Día (24 Horas)' }
            }
        }
    });
}
function actualizarDisplayPomodoro() {
    const statusElement = document.getElementById("pomodoroStatus");
    const minutos = Math.floor(tiempoRestanteSegundos / SEGUNDOS_POR_MINUTO);
    const segundos = tiempoRestanteSegundos % SEGUNDOS_POR_MINUTO;
    const tiempoFormateado = `${String(minutos).padStart(2, '0')}:${String(segundos).padStart(2, '0')}`;
    
    if (tiempoRestanteSegundos > 0) {
        statusElement.textContent = `Enfocando... Tiempo restante: ${tiempoFormateado}`;
    } else {
        clearInterval(pomodoroTimer);
        pomodoroTimer = null;
        document.getElementById("btnIniciarPomodoro").textContent = "Iniciar Pomodoro";
        document.getElementById("btnIniciarPomodoro").disabled = false;
        document.getElementById("pomodoroDuracion").disabled = false;
        
        statusElement.classList.remove('status-progress');
        statusElement.classList.add('status-ok');
        statusElement.textContent = `¡Ciclo Pomodoro de ${minutos} minutos completado! Tómate un descanso.`;
    }
}
function iniciarPomodoro() {
    const duracionInput = document.getElementById("pomodoroDuracion");
    const duracionMinutos = parseInt(duracionInput.value);
    const statusElement = document.getElementById("pomodoroStatus");
    const btnPomodoro = document.getElementById("btnIniciarPomodoro");

    if (pomodoroTimer) {
        clearInterval(pomodoroTimer);
        pomodoroTimer = null;
        btnPomodoro.textContent = "Reanudar Pomodoro"; 
        duracionInput.disabled = false;
        statusElement.classList.remove('status-progress');
        statusElement.classList.add('status-ok');
        const minPausados = Math.floor(tiempoRestanteSegundos / SEGUNDOS_POR_MINUTO);
        const segPausados = tiempoRestanteSegundos % SEGUNDOS_POR_MINUTO;
        statusElement.textContent = `PAUSADO. Tiempo restante: ${minPausados}m ${segPausados}s`;
        return; 
    }
    
    if (tiempoRestanteSegundos <= 0) {
        if (isNaN(duracionMinutos) || duracionMinutos <= 0) {
            alert("Por favor, ingresa una duración válida en minutos.");
            return;
        }
        tiempoRestanteSegundos = duracionMinutos * SEGUNDOS_POR_MINUTO;
    }

    btnPomodoro.textContent = "Detener Pomodoro"; 
    btnPomodoro.disabled = false; 
    duracionInput.disabled = true;
    
    statusElement.classList.remove('status-ok');
    statusElement.classList.add('status-progress');
    
    pomodoroTimer = setInterval(() => {
        tiempoRestanteSegundos--;
        actualizarDisplayPomodoro();
    }, 1000);

    actualizarDisplayPomodoro();
}
function exportarResumen() {
    const totalTiempo = document.getElementById("totalTiempo").textContent;
    const puntuacion = document.querySelector("#tablaResultado tbody tr:nth-child(3) td:nth-child(3)").textContent;
    const energia = document.querySelector("#tablaResultado tbody tr:nth-child(4) td:nth-child(3)").textContent;

    if (totalTiempo === '0 hrs') {
        alert("Primero debes analizar la rutina para generar y exportar el resumen.");
        return;
    }
    const resumen = `
        --- Resumen Daily Focus ---
        Puntuación de Productividad: ${puntuacion}
        Nivel de Energía Restante: ${energia}
        Tiempo Total Planificado: ${totalTiempo}
    `;
    alert("Resumen de productividad listo." + resumen);
}
function resetearProgresoDiario() {
    document.getElementById("focusForm").reset();
    document.querySelector("#tablaResultado tbody").innerHTML = '';
    document.getElementById("totalTiempo").textContent = '0 hrs'; 
    document.getElementById("focusRating").textContent = 'Nivel de Enfoque: PENDIENTE';
    document.getElementById("focusRating").className = '';
    clearInterval(pomodoroTimer);
    pomodoroTimer = null;
    tiempoRestanteSegundos = 0;
    document.getElementById("btnIniciarPomodoro").textContent = "Iniciar Pomodoro";
    document.getElementById("pomodoroDuracion").disabled = false;
    document.getElementById("pomodoroStatus").textContent = 'Listo para iniciar.';

    if (grafico) grafico.destroy(); 
    mostrarCitaMotivacional(); 
    
    alert("Progreso diario y datos de la rutina han sido reiniciados.");
}
function initApp() {
    mostrarCitaMotivacional();
    loadThemePreference();
}
window.onload = initApp;