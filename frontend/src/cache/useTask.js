import { useEffect, useCallback, useState } from "react";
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

export async function GetActivy({ sessionId, onProgress = () => {} }) {
    const existCache = lerCacheTarefas(sessionId);
    const alunoCache = lerAluno();
    if (existCache && alunoCache) {
        return { aluno: alunoCache, ...existCache };
    }

    try {
        console.log("🌐 Home — backend");
        
        onProgress("Verificando status", "Buscando dados gerais do usuário");


        const isOnline = await api.get(`/sessao/${sessionId}`);
        if (isOnline.data.ativa === false) {
            alert("Sessão expirada, faça login de novo");
            localStorage.removeItem("session");
            limparCacheTarefas(sessionId);
            limparAluno();
            return "Precisa fazer login novamente!";
        };
        
        const aluno = isOnline.data.aluno;

        const savedToken = await api.get(`/LoadText/${aluno.nome}`);
        const newAluno = {
            aluno: aluno,
            token: savedToken.data.token
        };
        
        salvarAluno(newAluno);
        
        localStorage.setItem("username", aluno.nome);

        // 1. Carrega tarefas ATIVAS
        onProgress("Buscando Tarefas", "Estamos buscando tarefas ativas...");

        
        const tarefasResp = await api.get(`/tarefas/${sessionId}`);
        const tasksAtivas = (tarefasResp.data.tarefas || []).map(t => ({ ...t, task_expired: false }));
        
        onProgress("Buscando Tarefas", "Agora as tarefas expiradas...");


        // 2. Carrega tarefas EXPIRADAS
        let tasksExpiradas = [];
        try {
            const tarefasExpired = await api.get(`/tarefasExpiradas/${sessionId}`);
            tasksExpiradas = (tarefasExpired.data.tarefas || []).map(t => ({ ...t, task_expired: true }));
        } catch (error) {
            console.warn("Erro ao carregar tarefas expiradas:", error.message);
        }

        onProgress("Salvando...", "Guardando tudo em um só lugar!");


        // 3. Junta tudo e salva cache COMPLETO de uma vez
        const todasTasks = [...tasksAtivas, ...tasksExpiradas];
        salvarCacheTarefas(sessionId, {
            tasks: todasTasks,
            tasksActive: tasksAtivas.length,
            tasksExpired: tasksExpiradas.length,
            complete: true
        });

        onProgress("Carregando...", "Indo para a página principal...")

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

export async function Teste({onProgress = () => {} }) {
    onProgress("Coco", "Legal");
}