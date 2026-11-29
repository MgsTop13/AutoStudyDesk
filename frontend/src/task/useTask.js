import { useEffect, useCallback } from "react";
import { lerCacheTarefas, salvarCacheTarefas, lerAluno, salvarAluno, limparCacheTarefas, limparAluno } from "./cache.js";
import api from "../axios.js";


export function UseActivy({ sessionId }) {
    const cache = lerCacheTarefas(sessionId);
    const aluno = lerAluno();
    if (cache && aluno) {
        console.log("💾 Home — cache local");
        return { aluno, ...cache };
    }
    return null;
}

export async function GetActivy({ sessionId }) {
    const existCache = lerCacheTarefas(sessionId);
    const alunoCache = lerAluno();
    if (existCache && alunoCache) {
        return { aluno: alunoCache, ...existCache };
    }

    try {
        console.log("🌐 Home — backend");

        const isOnline = await api.get(`/sessao/${sessionId}`);
        if (isOnline.data.ativa === false) {
            alert("Sessão expirada, faça login de novo");
            localStorage.removeItem("session");
            limparCacheTarefas(sessionId);
            limparAluno();
            return null;
        }

        const aluno = isOnline.data.aluno;
        salvarAluno(aluno);
        localStorage.setItem("username", aluno.nome);

        // 1. Carrega tarefas ATIVAS
        const tarefasResp = await api.get(`/tarefas/${sessionId}`);
        const tasksAtivas = (tarefasResp.data.tarefas || []).map(t => ({ ...t, task_expired: false }));

        // 2. Carrega tarefas EXPIRADAS
        let tasksExpiradas = [];
        try {
            const tarefasExpired = await api.get(`/tarefasExpiradas/${sessionId}`);
            tasksExpiradas = (tarefasExpired.data.tarefas || []).map(t => ({ ...t, task_expired: true }));
        } catch (error) {
            console.warn("Erro ao carregar tarefas expiradas:", error.message);
        }

        // 3. Junta tudo e salva cache COMPLETO de uma vez
        const todasTasks = [...tasksAtivas, ...tasksExpiradas];
        salvarCacheTarefas(sessionId, {
            tasks: todasTasks,
            tasksActive: tasksAtivas.length,
            tasksExpired: tasksExpiradas.length,
            complete: true
        });

        return {
            aluno,
            tasks: todasTasks,
            tasksActive: tasksAtivas.length,
            tasksExpired: tasksExpiradas.length
        };
    } catch (error) {
        console.error(error.message);
        alert(error.message);
        return null;
    }
}