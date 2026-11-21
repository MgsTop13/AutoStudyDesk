import { useEffect, useCallback } from "react";
import { lerCache, salvarCache } frkm "./cache.js";

export async function GetActivy({sessionId}){
    const getActivy = useCallback(async (force = false) => {
    try {
        setCarregando(true);

        if (!force) {
            const cache = lerCache();
            if (cache && cache.complete) {
                console.log("💾 Home — cache local");
                setAluno(cache.aluno);
                setTasks(cache.tasks);
                setTasksActive(cache.tasksActive);
                setTasksExpired(cache.tasksExpired);
                setCarregando(false);
                return;
            }
        }

        console.log("🌐 Home — backend");

        const isOnline = await api.get(`/sessao/${sessionId}`);
        if (isOnline.data.ativa === false) {
            alert("Sessão expirada, faça login de novo");
            localStorage.removeItem(CACHE_KEY);
            localStorage.removeItem("session");
            return navigate("/");
        }

        // 1. Carrega tarefas ATIVAS primeiro (mais importantes)
        const tarefasResp = await api.get(`/tarefas/${sessionId}`);
        const totalAtiva = tarefasResp.data.tarefas?.length || 0;

        const aluno = isOnline.data.aluno;
        localStorage.setItem("username", aluno.name);
        setTasksActive(totalAtiva);
        setTasks(totalAtiva); // Mostra ativas imediatamente

        // Salva cache parcial com ativas
        salvarCache({
            aluno: isOnline.data.aluno,
            tasks: totalAtiva,
            tasksActive: totalAtiva,
            tasksExpired: 0,
            complete: false
        });

        // 2. Carrega tarefas EXPIRADAS em background
        try {
            const tarefasExpired = await api.get(`/tarefasExpiradas/${sessionId}`);
            const totalExpirada = tarefasExpired.data.tarefas?.length || 0;
            const total = totalAtiva + totalExpirada;

            setTasksExpired(totalExpirada);
            setTasks(total);

            // Atualiza cache com total completo
            salvarCache({
                aluno: isOnline.data.aluno,
                tasks: total,
                tasksActive: totalAtiva,
                tasksExpired: totalExpirada,
                complete: true
            });
        } catch (error) {
            console.warn("Erro ao carregar tarefas expiradas:", error.message);
            // Não falha a página se expiradas falhar
        }

    } catch (error) {
        console.error(error.message) && alert(error.message);
    }
}, [sessionId]);
}