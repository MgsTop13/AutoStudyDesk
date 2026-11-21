const CACHE_KEY = "home_cache";
const CACHE_TTL = 1000 * 60 * 10;

export function lerCache() {
    try {
        const raw = localStorage.getItem(CACHE_KEY);
        if (!raw) return null;

        const cache = JSON.parse(raw);
        if (Date.now() - cache.timestamp > CACHE_TTL) {
            localStorage.removeItem(CACHE_KEY);
            return null;
        }
        return cache;
    } catch {
        return null;
    }
}

export function salvarCache(data) {
    localStorage.setItem(CACHE_KEY, JSON.stringify({
        ...data,
        timestamp: Date.now()
    }));
}
