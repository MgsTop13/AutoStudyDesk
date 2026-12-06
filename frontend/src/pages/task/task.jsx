import { useEffect, useState, useCallback, useRef } from "react";

import HeaderP from "../../components/header/header.jsx";
import Captcha from "../../components/captcha/captcha";

import "../../../scss/global.scss";
import "./task.scss";

import { lerAluno, lerCacheTarefas, removerTarefaDoCache } from "../../cache/cache.js";
import { GetActivy } from "../../cache/useTask.js";
import { useNavigate } from "react-router";



export default function Tasks() {
    const [tasks, setTasks] = useState([]);
    const [filtro, setFiltro] = useState("Ativas");
    const [modal, setModal] = useState(false);
    const [selectedTask, setSelectedTask] = useState(null);
    const [carregando, setCarregando] = useState(true);
    
    const sessionId = localStorage.getItem("session");
    const navigate = useNavigate();
    const isModalOpenRef = useRef(false);
    
    const existToken = localStorage.getItem("aluno_data");
    console.log(existToken)
    if(existToken.token){
        alert("Você não configurou seu token!")
        navigate("/Home");
    }


    // ==========================================
    // CARREGA TAREFAS (usa GetActivy centralizado)
    // ==========================================
    const loadTask = useCallback(async (force = false) => {
        // Não recarrega se o modal está aberto (evita piscar/recarregar ao abrir/fechar atividade)
        if (isModalOpenRef.current && !force) {
            console.log("⏸️ Tasks — modal aberto, pulando recarga");
            return;
        }

        try {
            setCarregando(true);

            // 1. Tenta cache local primeiro (síncrono, instantâneo)
            if (!force) {
                const cache = lerCacheTarefas(sessionId);
                if (cache && cache.tasks) {
                    console.log("💾 Tasks — cache local", cache.complete ? "(completo)" : "(parcial)");
                    setTasks(cache.tasks.tasks);
                    setCarregando(false);
                    return;
                }
            }

            // 2. Busca do backend via GetActivy centralizado (já faz API + marca task_expired + salva cache)
            console.log("🌐 Tasks — backend via GetActivy");
            const dados = await GetActivy({ sessionId });

            if (dados && dados.tasks) {
                setTasks(dados.tasks);
            }

        } catch (error) {
            console.error("Erro ao carregar tasks:", error);
        } finally {
            setCarregando(false);
        }
    }, [sessionId]);

    useEffect(() => {
        loadTask();
    }, [loadTask]);

    // ==========================================
    // HANDLER: Tarefa concluída (remove do estado E do cache)
    // ==========================================
    const handleTaskConcluida = useCallback((taskId) => {
        console.log("✅ Tarefa concluída, removendo:", taskId);

        // Remove do estado React
        setTasks(prev => prev.filter(task => task.id !== taskId));

        // Remove do cache unificado
        removerTarefaDoCache(sessionId, taskId);
    }, [sessionId]);

    // ==========================================
    // FILTRO
    // ==========================================
    const tasksFiltradas = tasks.filter(t =>
        filtro === "Expiradas"
            ? t.task_expired === true
            : t.task_expired !== true
    );

    // ==========================================
    // MODAL
    // ==========================================
    function openModal(task) {
        isModalOpenRef.current = true;
        setSelectedTask(task);
        setModal(true);
    }

    function closeModal() {
        isModalOpenRef.current = false;
        setModal(false);
        setSelectedTask(null);
        // NÃO chama loadTask() aqui - usa o cache
    }

    return (
        <main className="main-tasks">
            <HeaderP onSettingsClick={() => setConfigAberto(false)} />

            <div className="filtro">
                <select value={filtro} onChange={(e) => setFiltro(e.target.value)}>
                    <option value="Ativas">Ativas ({tasks.filter(t => !t.task_expired).length})</option>
                    <option value="Expiradas">Expiradas ({tasks.filter(t => t.task_expired).length})</option>
                </select>

                <button onClick={() => loadTask(true)}>
                    Atualizar
                </button>
            </div>

            {carregando && <p>Carregando...</p>}

            <div className="all">
                {!carregando && tasksFiltradas.length === 0 && (
                    <p>Nenhuma tarefa encontrada</p>
                )}

                {tasksFiltradas.map((task) => (
                    <div className="card" key={task.id}>
                        <section className="info">
                            <h1>{task.title}</h1>
                            <h3>Professor(a): {task.author}</h3>
                            <p>{task.description}</p>
                        </section>
                        <button onClick={() => openModal(task)}>Fazer</button>
                    </div>
                ))}

                {modal && selectedTask && (
                    <Captcha
                        task={selectedTask}
                        sessionId={sessionId}
                        onClose={closeModal}
                        onSucesso={handleTaskConcluida}
                    />
                )}
            </div>
        </main>
    );
}