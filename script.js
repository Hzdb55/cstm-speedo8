let elements = {};
let speedMode = 1;
let lastSpeed = null;
let indicators = 0;

const onOrOff = state => (state ? 'On' : 'Off');

/**
 * Updates the combined left / right turn indicator display.
 */
function updateIndicators() {
    if (!elements.indicators) return;
    const left = (indicators & 0b01) ? 'On' : 'Off';
    const right = (indicators & 0b10) ? 'On' : 'Off';
    elements.indicators.innerText = `${left} / ${right}`;
}

/**
 * Updates the display of the engine state.
 * @param {boolean} state - If true, the engine is on; otherwise, it is off.
 */
function setEngine(state) {
    if (!elements.engine) return;
    elements.engine.innerText = onOrOff(state);
}

/**
 * Updates the speed display based on the current speed mode.
 * @param {number} speed - The speed value in meters per second (m/s).
 */
function setSpeed(speed) {
    lastSpeed = speed;
    if (!elements.speed) return;
    switch (speedMode) {
        case 1: elements.speed.innerText = `${Math.round(speed * 2.236936)} MPH`; break; // MPH
        case 2: elements.speed.innerText = `${Math.round(speed * 1.943844)} Knots`; break; // Knots
        default: elements.speed.innerText = `${Math.round(speed * 3.6)} KMH`; // KMH
    }
}

/**
 * Updates the RPM (Revolutions Per Minute) display.
 * @param {number} rpm - Normalized RPM value (0 to 1).
 */
function setRPM(rpm) {
    if (!elements.rpm) return;
    elements.rpm.innerText = `${Number(rpm).toFixed(4)} RPM`;
}

/**
 * Updates the fuel level display as a percentage.
 * @param {number} fuel - Normalized fuel level (0 to 1).
 */
function setFuel(fuel) {
    if (!elements.fuel) return;
    elements.fuel.innerText = `${(Number(fuel) * 100).toFixed(1)}%`;
}

/**
 * Updates the vehicle health display as a percentage.
 * @param {number} health - Normalized vehicle engine health (0 to 1).
 */
function setHealth(health) {
    if (!elements.health) return;
    elements.health.innerText = `${(Number(health) * 100).toFixed(1)}%`;
}

/**
 * Updates the current gear display.
 * @param {number} gear - The current gear to display. 0 represents neutral/reverse.
 */
function setGear(gear) {
    if (!elements.gear) return;
    elements.gear.innerText = String(gear);
}

/**
 * Updates the headlights status display.
 * @param {number} state - The headlight state (0: Off, 1: On, 2: High Beam).
 */
function setHeadlights(state) {
    if (!elements.headlights) return;
    switch (state) {
        case 1: elements.headlights.innerText = 'On'; break;
        case 2: elements.headlights.innerText = 'High Beam'; break;
        default: elements.headlights.innerText = 'Off';
    }
}

/**
 * Sets the state of the left turn indicator and updates the display.
 * @param {boolean} state - If true, turns the left indicator on; otherwise, turns it off.
 */
function setLeftIndicator(state) {
    indicators = (indicators & 0b10) | (state ? 0b01 : 0b00);
    updateIndicators();
}

/**
 * Sets the state of the right turn indicator and updates the display.
 * @param {boolean} state - If true, turns the right indicator on; otherwise, turns it off.
 */
function setRightIndicator(state) {
    indicators = (indicators & 0b01) | (state ? 0b10 : 0b00);
    updateIndicators();
}

/**
 * Updates the seatbelt status display.
 * @param {boolean} state - If true, seatbelts are fastened; otherwise, they are not.
 */
function setSeatbelts(state) {
    if (!elements.seatbelts) return;
    elements.seatbelts.innerText = onOrOff(state);
}

/**
 * Updates the vehicle lock status display.
 * @param {boolean} state - If true, the vehicle doors are locked; otherwise, unlocked.
 */
function setLocked(state) {
    if (!elements.locked) return;
    elements.locked.innerText = state ? 'Locked' : 'Unlocked';
}

/**
 * Sets the speed display mode and updates the speed unit display.
 * @param {number} mode - The speed mode to set (0: KMH, 1: MPH, 2: Knots).
 */
function setSpeedMode(mode) {
    speedMode = mode;
    if (lastSpeed !== null) {
        setSpeed(lastSpeed);
    }
}

/**
 * Updates the odometer display.
 * @param {number} distance - The distance in miles.
 */
function setOdometer(distance) {
    if (!elements.odometer) return;
    elements.odometer.innerText = `${Number(distance).toFixed(1)} Miles`;
}

// Wait for the DOM to be fully loaded
document.addEventListener('DOMContentLoaded', () => {
    elements = {
        engine: document.getElementById('engine'),
        speed: document.getElementById('speed'),
        rpm: document.getElementById('rpm'),
        fuel: document.getElementById('fuel'),
        health: document.getElementById('health'),
        gear: document.getElementById('gear'),
        headlights: document.getElementById('headlights'),
        indicators: document.getElementById('indicators'),
        seatbelts: document.getElementById('seatbelts'),
        locked: document.getElementById('locked'),
        odometer: document.getElementById('odometer'),
    };
});
