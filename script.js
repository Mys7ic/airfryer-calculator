document.addEventListener('DOMContentLoaded', () => {
    const accentColorLightRgb = '0, 123, 255'; 
    const accentColorDarkRgb = '52, 152, 219'; 

    function applyAccentRgbVariables() {
        const rootStyle = document.documentElement.style;
        rootStyle.setProperty('--accent-color-light-rgb', accentColorLightRgb);
        rootStyle.setProperty('--accent-color-dark-rgb', accentColorDarkRgb);
    }
    applyAccentRgbVariables();

    // Elemente holen
    const tempSlider = document.getElementById('temp_original_slider');
    const tempValueDisplay = document.getElementById('temp_original_value_display');

    const timeSlider = document.getElementById('time_original_slider');
    const timeValueDisplay = document.getElementById('time_original_value_display');
    const includeSecondsCheckbox = document.getElementById('include_seconds_checkbox');

    const deviceTypeRadios = document.querySelectorAll('input[name="device_type"]');
    
    const tempAirfryerLiveDisplay = document.getElementById('temp_airfryer_live');
    const timeAirfryerLiveDisplayContainer = document.getElementById('time_airfryer_live');

    const stepperButtons = document.querySelectorAll('.stepper-btn');

    // Standardwerte & globale Zustandsvariable
    const defaultTemp = 180;
    const defaultTimeMinutes = 20;
    let currentOriginalTotalSeconds = defaultTimeMinutes * 60; 

    function initializeInputs() {
        if (!tempSlider || !timeSlider) return; 
        tempSlider.value = defaultTemp;
        if (tempValueDisplay) tempValueDisplay.textContent = defaultTemp;
        
        currentOriginalTotalSeconds = defaultTimeMinutes * 60; 
        if (includeSecondsCheckbox) includeSecondsCheckbox.checked = false; 
        
        configureTimeSlider(false); 
        timeSlider.value = defaultTimeMinutes; 
        
        updateTimeDisplay(currentOriginalTotalSeconds); 
        calculateAndDisplayResults();
    }

    function configureTimeSlider(isSecondsMode) {
        if (!timeSlider) return;
        if (isSecondsMode) {
            timeSlider.min = 1; 
            timeSlider.max = 240 * 6;
            timeSlider.step = 1;
            timeSlider.value = Math.max(1, Math.round(currentOriginalTotalSeconds / 10));
        } else {
            timeSlider.min = 1;
            timeSlider.max = 240;
            timeSlider.step = 1;
            timeSlider.value = Math.max(1, Math.round(currentOriginalTotalSeconds / 60));
        }
    }

    function calculateAndDisplayResults() {
        if (!tempSlider) return;
        const originalTemp = parseInt(tempSlider.value, 10);
        
        let selectedDevice = 'ou';
        deviceTypeRadios.forEach(radio => {
            if (radio.checked) selectedDevice = radio.value;
        });

        let airfryerTemp = originalTemp;
        if (selectedDevice === 'ou') {
            airfryerTemp = originalTemp - 20;
        }
        if (airfryerTemp < 40) airfryerTemp = 40; 

        let airfryerTotalSeconds = Math.floor(currentOriginalTotalSeconds * 0.8);

        if (currentOriginalTotalSeconds > 0 && airfryerTotalSeconds < 1) { 
            airfryerTotalSeconds = 1; 
        }
        
        if (tempAirfryerLiveDisplay) tempAirfryerLiveDisplay.textContent = airfryerTemp;
        formatTimeForResult(airfryerTotalSeconds); 
    }

    // Logik für die Stepper-Buttons
    function handleStepperClick(event) {
        const button = event.currentTarget;
        const targetSliderId = button.dataset.targetSlider;
        const slider = document.getElementById(targetSliderId);
        if (!slider) return;

        // Den Schrittwert und die Richtung (plus/minus) bestimmen
        const step = parseFloat(slider.getAttribute('step')) || 1;
        const modifier = button.classList.contains('stepper-minus') ? -1 : 1;
        const currentValue = parseFloat(slider.value);
        const min = parseFloat(slider.min);
        const max = parseFloat(slider.max);

        let newValue = currentValue + (step * modifier);

        // Sicherstellen, dass der neue Wert innerhalb der min/max Grenzen bleibt
        newValue = Math.max(min, Math.min(max, newValue));
        
        slider.value = newValue;
        slider.dispatchEvent(new Event('input', { bubbles: true }));
    }

    // === Event Listeners ===

    if (tempSlider) {
        tempSlider.addEventListener('input', () => {
            if (tempValueDisplay) tempValueDisplay.textContent = tempSlider.value;
            calculateAndDisplayResults();
        });
    }

    if (timeSlider) {
        timeSlider.addEventListener('input', () => {
            updateTimeStateFromSlider(); 
            calculateAndDisplayResults();
        });
    }
    
    if (includeSecondsCheckbox) {
        includeSecondsCheckbox.addEventListener('change', () => {
            const isSecondsMode = includeSecondsCheckbox.checked;
            configureTimeSlider(isSecondsMode);
            updateTimeStateFromSlider(); 
            calculateAndDisplayResults(); 
        });
    }

    deviceTypeRadios.forEach(radio => {
        radio.addEventListener('change', calculateAndDisplayResults);
    });

    // Weist die Klick-Funktion allen Stepper-Buttons zu.
    stepperButtons.forEach(button => {
        button.addEventListener('click', handleStepperClick);
    });

    // === Hilfsfunktionen ===

    function updateTimeStateFromSlider() {
        if (!timeSlider) return;
        let sliderValue = parseInt(timeSlider.value, 10);
        if (includeSecondsCheckbox && includeSecondsCheckbox.checked) {
            currentOriginalTotalSeconds = sliderValue * 10;
        } else {
            currentOriginalTotalSeconds = sliderValue * 60;
        }
        updateTimeDisplay(currentOriginalTotalSeconds);
    }
    
    function updateTimeDisplay(totalSeconds) {
        if (!timeValueDisplay) return;
        const minutes = Math.floor(totalSeconds / 60);
        const seconds = totalSeconds % 60;

        let displayString = "";
        if (includeSecondsCheckbox && includeSecondsCheckbox.checked) {
            displayString = `${minutes}<span class="accent-color"> Min.</span> ${seconds}<span class="accent-color"> Sek.</span>`;
        } else {
            const roundedMinutes = Math.max(1, Math.round(totalSeconds / 60));
            displayString = `${roundedMinutes}<span class="accent-color"> Min.</span>`;
        }
        timeValueDisplay.innerHTML = displayString; 
    }

    function formatTimeForResult(totalSecondsToDisplay) {
        let minutes = Math.floor(totalSecondsToDisplay / 60);
        let seconds = totalSecondsToDisplay % 60;
        
        if (seconds === 60) {
            minutes += 1;
            seconds = 0;
        }

        let minutesHTML = `${minutes}<span class="time-unit accent-color"> Min.</span>`;
        let secondsHTML = `${seconds}<span class="time-unit accent-color"> Sek.</span>`;

        if (totalSecondsToDisplay === 0) {
            minutesHTML = `0<span class="time-unit accent-color"> Min.</span>`;
            secondsHTML = `0<span class="time-unit accent-color"> Sek.</span>`;
        } else {
            if (minutes === 0 && seconds > 0) { 
                minutesHTML = ''; 
            } else if (seconds === 0 && minutes > 0) { 
                secondsHTML = ''; 
            }
        }
        
        if (timeAirfryerLiveDisplayContainer) { 
            const minutesSpan = timeAirfryerLiveDisplayContainer.querySelector('.time-minutes');
            const secondsSpan = timeAirfryerLiveDisplayContainer.querySelector('.time-seconds');
            
            if (minutesSpan) minutesSpan.innerHTML = minutesHTML;
            if (secondsSpan) secondsSpan.innerHTML = secondsHTML;
        }
    }

    initializeInputs();
});