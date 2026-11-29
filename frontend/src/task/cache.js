const CACHE_KEY_PREFIX = "tasks_cache_";
const CACHE_TTL = 1000 * 60 * 10; // 10 minutos
const CACHE_VERSION = 1;

function getCacheKey(sessionId) {
    return `${CACHE_KEY_PREFIX}${sessionId}`;
}

export function lerCacheTarefas(sessionId) {
    try {
        const key = getCacheKey(sessionId);
        const raw = localStorage.getItem(key);
        if (!raw) return null;

        const cache = JSON.parse(raw);

        // Verifica versão do cache (para migrações futuras)
        if (cache.version !== CACHE_VERSION) {
            localStorage.removeItem(key);
            return null;
        }

        // Verifica TTL
        if (Date.now() - cache.timestamp > CACHE_TTL) {
            localStorage.removeItem(key);
            return null;
        }

        return cache;
    } catch (error) {
        console.warn("Erro ao ler cache de tarefas:", error);
        return null;
    }
}

export function salvarCacheTarefas(sessionId, tasks) {
    try {
        const key = getCacheKey(sessionId);
        localStorage.setItem(key, JSON.stringify({
            tasks,
            timestamp: Date.now(),
            version: CACHE_VERSION
        }));
    } catch (error) {
        console.warn("Erro ao salvar cache de tarefas:", error);
    }
}

export function removerTarefaDoCache(sessionId, taskId) {
    try {
        const key = getCacheKey(sessionId);
        const raw = localStorage.getItem(key);
        if (!raw) return false;

        const cache = JSON.parse(raw);
        if (!cache.tasks || !Array.isArray(cache.tasks)) return false;

        const originalLength = cache.tasks.length;
        cache.tasks = cache.tasks.filter(task => task.id !== taskId);

        if (cache.tasks.length === originalLength) {
            return false; // Tarefa não encontrada
        }

        localStorage.setItem(key, JSON.stringify(cache));
        return true;
    } catch (error) {
        console.warn("Erro ao remover tarefa do cache:", error);
        return false;
    }
}

export function limparCacheTarefas(sessionId) {
    try {
        const key = getCacheKey(sessionId);
        localStorage.removeItem(key);
    } catch (error) {
        console.warn("Erro ao limpar cache de tarefas:", error);
    }
}

// Dados do aluno (separado do cache de tarefas)
const ALUNO_KEY = "aluno_data";

export function salvarAluno(aluno) {
    try {
        localStorage.setItem(ALUNO_KEY, JSON.stringify(aluno));
    } catch (error) {
        console.warn("Erro ao salvar aluno:", error);
    }
}

export function lerAluno() {
    try {
        const raw = localStorage.getItem(ALUNO_KEY);
        if (!raw) return null;
        return JSON.parse(raw);
    } catch (error) {
        console.warn("Erro ao ler aluno:", error);
        return null;
    }
}

export function limparAluno() {
    localStorage.removeItem(ALUNO_KEY);
}