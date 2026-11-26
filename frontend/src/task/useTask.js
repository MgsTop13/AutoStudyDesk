import { useEffect, useCallback } from "react";
import { lerCache, salvarCache } from "./cache.js";
import api from "../axios.js";


export function UseActivy() {
    const cache = lerCache();
    if (cache && cache.complete) {
        console.log("💾 Home — cache local");
        return cache;
    }
}

export async function GetActivy({ sessionId }) {
    console.log("cheguei")
    try {
        console.log("🌐 Home — backend");

        const isOnline = await api.get(`/sessao/${sessionId}`);
        if (isOnline.data.ativa === false) {
            alert("Sessão expirada, faça login de novo");
            localStorage.removeItem(CACHE_KEY);
            localStorage.removeItem("session");
            return "Faça login novamente!";
        }

        // 1. Carrega tarefas ATIVAS primeiro (mais importantes)
        const tarefasResp = await api.get(`/tarefas/${sessionId}`);
        const totalAtiva = tarefasResp.data.tarefas?.length || 0;

        const aluno = isOnline.data.aluno;
        localStorage.setItem("username", aluno.name);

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

        return "Sucess";
    } catch (error) {
        console.error(error.message) && alert(error.message);
    }
}