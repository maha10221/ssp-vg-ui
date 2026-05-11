
export let PRICE_MODEL_BASE = '';
export let ONBOARDING_BASE = '';
export let SERVICE_SETUP_FEE = '';

let _config = null;

export async function loadConfig() {
    if (_config) return _config;

    const response = await fetch(`${import.meta.env.BASE_URL}config.json`, { cache: "no-cache" });

    if (!response.ok) {
        throw new Error(`Failed to load config.json: ${response.status} ${response.statusText}`);
    }

    const json = await response.json();
    _config = json;

    PRICE_MODEL_BASE = import.meta.env.DEV ? '/pricemodel' : _config.PRICE_MODEL_BASE;
    ONBOARDING_BASE = import.meta.env.DEV ? '/spp-backend' : _config.ONBOARDING_BASE;
    SERVICE_SETUP_FEE = _config.SERVICE_SETUP_FEE;

    return _config;
}

export function getConfig() { 
    if (!_config) {
        throw new Error("Config not loaded. Call loadConfig() before using getConfig().");
    }
    return _config;
}