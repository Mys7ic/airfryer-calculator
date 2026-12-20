document.addEventListener('DOMContentLoaded', async () => {
    // i18n — load language files (no buttons, only ?lang= and system language)
    const AVAILABLE_LANGS = ['de', 'en', 'es', 'zh', 'ja', 'ru'];
    const DEFAULT_LANG = 'en';
    let translations = {};

    function resolveLang() {
        // 1. URL parameter ?lang= (fixed, validated against available files)
        const params = new URLSearchParams(window.location.search);
        const urlLang = params.get('lang');
        if (urlLang && AVAILABLE_LANGS.includes(urlLang)) {
            return urlLang;
        }

        // 2. System language (navigator.language), step-by-step shortened per RFC 4647 Lookup
        const navLang = navigator.language || (navigator.languages && navigator.languages[0]) || '';
        if (navLang) {
            const parts = navLang.split('-');
            for (let i = parts.length; i > 0; i--) {
                const tag = parts.slice(0, i).join('-');
                if (AVAILABLE_LANGS.includes(tag)) {
                    return tag;
                }
            }
        }

        // 3. Ultimate technical fallback (no master language, just emergency)
        return DEFAULT_LANG;
    }

    async function loadTranslations(lang) {
        try {
            const response = await fetch(`lang/${lang}.json`, { cache: 'no-cache' });
            if (!response.ok) throw new Error(`Language file not found: ${lang} (${response.status})`);
            translations = await response.json();
        } catch (e) {
            console.error('[i18n] Failed to load language:', lang, e.message);
            if (lang !== DEFAULT_LANG) {
                return loadTranslations(DEFAULT_LANG);
            }
            translations = {};
        }
        document.documentElement.lang = lang;
    }

    function t(key) {
        return translations[key] || '';
    }

    function applyTranslations() {
        if (translations.title) {
            document.title = translations.title;
        }

        document.querySelectorAll('[data-i18n]').forEach(el => {
            const key = el.getAttribute('data-i18n');
            const value = translations[key];
            if (!value) return;

            const attr = el.getAttribute('data-i18n-attr');
            if (attr) {
                el.setAttribute(attr, value);
            } else {
                el.textContent = value;
            }
        });
    }

    // Resolve language, load, translate — before UI initializes
    const lang = resolveLang();
    await loadTranslations(lang);
    applyTranslations();

    function resolveUnits() {
        const params = new URLSearchParams(window.location.search);
        return params.get('units') === 'imperial' ? 'imperial' : 'metric';
    }
    const units = resolveUnits();

    // Settings menu — built dynamically from lang/<lang>.json files.
    // Adding a new lang/xx.json and listing it in AVAILABLE_LANGS is enough;
    // no hardcoded per-language map, no embedded translations.
    const menuTrigger = document.querySelector('.menu-trigger');
    const settingsMenu = document.getElementById('settings-menu');
    const themeToggle = document.getElementById('theme-toggle');

    function setSettingsMenuOpen(open) {
        menuTrigger.setAttribute('aria-expanded', String(open));
        settingsMenu.hidden = !open;
    }

    function setTheme(theme) {
        document.documentElement.setAttribute('data-theme', theme);
        if (!themeToggle) return;

        const isDark = theme === 'dark';
        themeToggle.setAttribute('aria-checked', String(isDark));
        themeToggle.setAttribute('data-action', isDark ? 'theme-light' : 'theme-dark');
    }

    async function buildSettingsMenu() {
        if (!menuTrigger || !settingsMenu) return;

        const langSection = settingsMenu.querySelector('[data-section="lang"]');
        const unitsSection = settingsMenu.querySelector('[data-section="units"]');
        const themeSection = settingsMenu.querySelector('[data-section="theme"]');
        const langTitle = langSection.querySelector('.settings-section-title');
        const unitsTitle = unitsSection.querySelector('.settings-section-title');
        const themeTitle = themeSection.querySelector('.settings-section-title');

        langTitle.textContent = translations['settings.sectionLang'] || 'Sprache';
        unitsTitle.textContent = translations['settings.sectionUnits'] || 'Einheiten';
        themeTitle.textContent = translations['settings.sectionTheme'] || 'Darstellung';

        // Load every available language file to read its localized display name.
        const langPromises = AVAILABLE_LANGS.map(async (langCode) => {
            try {
                const res = await fetch(`lang/${langCode}.json`, { cache: 'no-cache' });
                const data = await res.json();
                return {
                    code: langCode,
                    label: data[`settings.lang-${langCode}`] || langCode.toUpperCase()
                };
            } catch (e) {
                return { code: langCode, label: langCode.toUpperCase() };
            }
        });
        const languages = await Promise.all(langPromises);

        // Remove any previously built language items, then re-add.
        langSection.querySelectorAll('.settings-item').forEach(item => item.remove());

        languages.forEach(({ code, label }) => {
            const item = document.createElement('div');
            item.className = 'settings-item';
            item.setAttribute('data-action', `lang-${code}`);
            item.textContent = label;
            if (code === lang) {
                item.classList.add('active');
            }
            langSection.appendChild(item);
        });

        // Mark the active unit.
        unitsSection.querySelectorAll('.settings-item').forEach(item => {
            if (item.getAttribute('data-action') === `units-${units}`) {
                item.classList.add('active');
            }
        });

        // Reflect the current theme in the switch.
        setTheme(document.documentElement.getAttribute('data-theme') === 'dark' ? 'dark' : 'light');

        // Click delegation for all menu items.
        settingsMenu.addEventListener('click', (event) => {
            const item = event.target.closest('.settings-item');
            if (!item) return;

            const action = item.getAttribute('data-action');
            if (!action) return;

            const [key, value] = action.split('-');
            const params = new URLSearchParams(window.location.search);

            if (key === 'lang') {
                params.set('lang', value);
            } else if (key === 'units') {
                params.set('units', value);
            } else if (key === 'theme') {
                setTheme(value);
                params.set('theme', value);
                window.history.replaceState(null, '', `${window.location.pathname}?${params.toString()}`);
                return;
            }

            window.location.search = params.toString();
        });
    }

    await buildSettingsMenu();

    if ('serviceWorker' in navigator && window.isSecureContext) {
        navigator.serviceWorker.register('service-worker.js');
    }

    if (menuTrigger && settingsMenu) {
        menuTrigger.addEventListener('click', () => {
            setSettingsMenuOpen(menuTrigger.getAttribute('aria-expanded') !== 'true');
        });

        menuTrigger.addEventListener('keydown', (event) => {
            if (event.key === 'Enter' || event.key === ' ') {
                event.preventDefault();
                setSettingsMenuOpen(menuTrigger.getAttribute('aria-expanded') !== 'true');
            }
        });

        if (themeToggle) {
            themeToggle.addEventListener('keydown', (event) => {
                if (event.key === 'Enter' || event.key === ' ') {
                    event.preventDefault();
                    themeToggle.click();
                }
            });
        }

        document.addEventListener('click', (event) => {
            if (!menuTrigger.contains(event.target) && !settingsMenu.contains(event.target)) {
                setSettingsMenuOpen(false);
            }
        });

        document.addEventListener('keydown', (event) => {
            if (event.key === 'Escape') {
                setSettingsMenuOpen(false);
            }
        });
    }

    const accentColorLightRgb = '0, 123, 255';
    const accentColorDarkRgb = '52, 152, 219';

    function applyAccentRgbVariables() {
        const rootStyle = document.documentElement.style;
        rootStyle.setProperty('--accent-color-light-rgb', accentColorLightRgb);
        rootStyle.setProperty('--accent-color-dark-rgb', accentColorDarkRgb);
    }
    applyAccentRgbVariables();

    // Get elements
    const tempSlider = document.getElementById('temp_original_slider');
    const tempValueDisplay = document.getElementById('temp_original_value_display');

    const timeSlider = document.getElementById('time_original_slider');
    const timeValueDisplay = document.getElementById('time_original_value_display');
    const includeSecondsCheckbox = document.getElementById('include_seconds_checkbox');

    const deviceTypeRadios = document.querySelectorAll('input[name="device_type"]');

    const tempAirfryerLiveDisplay = document.getElementById('temp_airfryer_live');
    const timeAirfryerLiveDisplayContainer = document.getElementById('time_airfryer_live');

    const stepperButtons = document.querySelectorAll('.stepper-btn');

    function applyUnits() {
        if (!tempSlider) return;

        if (units === 'imperial') {
            tempSlider.min = 170;
            tempSlider.max = 450;
        } else {
            tempSlider.min = 40;
            tempSlider.max = 250;
        }

        const unitLabel = units === 'imperial' ? '°F' : '°C';
        const resultUnit = document.getElementById('temp_result_unit');
        const inputUnit = document.getElementById('temp_input_unit');
        if (resultUnit) resultUnit.textContent = unitLabel;
        if (inputUnit) inputUnit.textContent = unitLabel;
    }

    // Default values and global state variable
    const defaultTemp = units === 'imperial' ? 350 : 180;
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

        // Unit-specific oven-to-airfryer rules: -20 °C metric, -25 °F imperial.
        const tempOffset = units === 'imperial' ? 25 : 20;

        let airfryerTemp = originalTemp;
        if (selectedDevice === 'ou') {
            airfryerTemp -= tempOffset;
        }

        let airfryerTotalSeconds = Math.floor(currentOriginalTotalSeconds * 0.8);

        if (currentOriginalTotalSeconds > 0 && airfryerTotalSeconds < 1) {
            airfryerTotalSeconds = 1;
        }

        if (tempAirfryerLiveDisplay) tempAirfryerLiveDisplay.textContent = airfryerTemp;
        formatTimeForResult(airfryerTotalSeconds);
    }

    // Stepper button logic
    function handleStepperClick(event) {
        const button = event.currentTarget;
        const targetSliderId = button.dataset.targetSlider;
        const slider = document.getElementById(targetSliderId);
        if (!slider) return;

        // Determine step value and direction (plus/minus)
        const step = parseFloat(slider.getAttribute('step')) || 1;
        const modifier = button.classList.contains('stepper-minus') ? -1 : 1;
        const currentValue = parseFloat(slider.value);
        const min = parseFloat(slider.min);
        const max = parseFloat(slider.max);

        let newValue = currentValue + (step * modifier);

        // Ensure the new value stays within min/max limits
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

    // Assign click function to all stepper buttons.
    stepperButtons.forEach(button => {
        button.addEventListener('click', handleStepperClick);
    });

    // === Helper functions ===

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

        let displayString = '';
        if (includeSecondsCheckbox && includeSecondsCheckbox.checked) {
            displayString = `${minutes}<span class="accent-color">${t('time.min')}</span> ${seconds}<span class="accent-color">${t('time.sec')}</span>`;
        } else {
            const roundedMinutes = Math.max(1, Math.round(totalSeconds / 60));
            displayString = `${roundedMinutes}<span class="accent-color">${t('time.min')}</span>`;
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

        const minUnit = t('time.min');
        const secUnit = t('time.sec');

        let minutesHTML = `${minutes}<span class="time-unit accent-color">${minUnit}</span>`;
        let secondsHTML = `${seconds}<span class="time-unit accent-color">${secUnit}</span>`;

        if (totalSecondsToDisplay === 0) {
            minutesHTML = `0<span class="time-unit accent-color">${minUnit}</span>`;
            secondsHTML = `0<span class="time-unit accent-color">${secUnit}</span>`;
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

    applyUnits();
    initializeInputs();
});
