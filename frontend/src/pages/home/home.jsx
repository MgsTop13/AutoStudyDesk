import { useNavigate, Link } from "react-router";
import { useEffect, useState, useCallback } from "react";

import HeaderP from "../../components/header/header.jsx";
import Settings from "../../components/Settings/settings.jsx";
import LoadingSpinner from "../../components/loading/loading.jsx";

import "../../../scss/global.scss"
import "./home.scss";

import { GetActivy, UseActivy, Teste } from "../../cache/useTask.js";
import { lerAluno, lerCacheTarefas, limparCacheTarefas, limparAluno } from "../../cache/cache.js";
import api from "../../axios";

import BookIcon from "../../assets/imgs/book.svg";
import GraphIcon from "../../assets/imgs/graph.svg";
import PencilIcon from "../../assets/imgs/pencil.svg";
import LogOut from "../../assets/imgs/logout.svg";

export default function Home() {
    const [aluno, setAluno] = useState(null);
    const [tasksActive, setTasksActive] = useState(0);
    const [tasksExpired, setTasksExpired] = useState(0);

    const [title, setTitle] = useState("Carregando...");
    const [description, setDescription] = useState("Aguarde alguns segundos...");

    const [carregando, setCarregando] = useState(true);
    const [configAberto, setConfigAberto] = useState(false);

    const [atualizar, setAtualizar] = useState(false);

    const sessionId = localStorage.getItem("session");
    const navigate = useNavigate();

    useEffect(() => {
        async function carregarDados() {
            // 1. Tenta cache local primeiro
            const alunoCache = lerAluno();
            const cacheTarefas = lerCacheTarefas(sessionId);

            if (alunoCache && cacheTarefas) {
                console.log("Usando cache");
                setAluno(alunoCache.aluno);
                setTasksActive(cacheTarefas.tasks.tasksActive || 0);
                setTasksExpired(cacheTarefas.tasks.tasksExpired || 0);
                setCarregando(false);
                setAtualizar(false);
                return;
            }

            // 2. Se não tem cache, busca do backend
            console.log("Buscando...");
            setCarregando(true);

            try {
                const dados = await GetActivy({
                    sessionId,
                    onProgress: (t, d) => {
                        setTitle(t);
                        setDescription(d);
                    },
                });
                if (dados) {
                    setAluno(dados.aluno);
                    setTasksActive(dados.tasksActive || 0);
                    setTasksExpired(dados.tasksExpired || 0);
                }
            } catch (error) {
                console.error("Erro ao carregar home:", error);
            } finally {
                setCarregando(false);
                setAtualizar(false);
            }
        }

        if (sessionId) {
            carregarDados();
        } else {
            setCarregando(false);
        }
    }, [sessionId, atualizar]);


    // ==========================================
    // LOGOUT
    // ==========================================
    async function logout() {
        localStorage.removeItem("session");
        localStorage.removeItem("token");
        localStorage.removeItem("username");

        // Limpa caches
        if (sessionId) {
            limparCacheTarefas(sessionId);
            limparAluno();
        }

        try {
            const logoutAccount = await api.post("/logout", { sessionId });
            if (logoutAccount.data.sucesso === true) {
                alert("Desconectado com sucesso!");
                navigate("/");
            }
        } catch (error) {
            console.error(error);
            navigate("/"); // Mesmo se der erro, vai pro login
        }
    }
    /*
    useEffect(() => {
        Teste({
            onProgress:(t,d) => {
                setTitle(t);
                setDescription(d);   
            },
        })
    }, [])
    */
    // ==========================================
    // RENDER
    // ==========================================
    if (carregando && !atualizar) {
        return (
            <main className="main-home">
                <div className="loading">
                    <section className="info">
                        <h2>{title}</h2>
                        <p>{description}</p>
                    </section>
                    <LoadingSpinner type="default"/>
                </div>
            </main>
        );
    }

    return (
        <main className="main-home">
            <HeaderP onSettingsClick={() => setConfigAberto(true)} />
            <section className="basic-data">

                <h1>Olá, {aluno.nome.split(" ")[0] || "Aluno"} {aluno.nome.split(" ")[1] || " "}!</h1>

                <div className="btns">
                    <button className="btn-update" onClick={() => setAtualizar(true)}>Atualizar</button>
                    <button onClick={logout} className="btn-logout">
                        Sair
                        <img src={LogOut} alt="Desconectar-se da conta" />
                    </button>
                </div>

            </section>
            <div className="all">

                <div className="info">
                    <Link to="/Tasks" className="link">
                        <h3>
                            <img src={BookIcon} alt="Tarefas-Icone" />
                            Tarefas: {tasksActive + tasksExpired} ({tasksActive} ativas, {tasksExpired} expiradas)
                        </h3>
                    </Link>

                    <Link to="/Home" className="link">
                        <h3> <img src={PencilIcon} alt="Redação-Icone" /> Redação: Em breve</h3>
                    </Link>
                </div>

                <div className="boletim">
                    <h2> <img src={GraphIcon} alt="Boletim-Icone" /> Boletim: Em breve</h2>
                </div>
            </div>

            <p className="plataformas">Plataformas</p>
            <h2>Em breve</h2>

            {configAberto && (
                <Settings onClose={() => setConfigAberto(false)} />
            )}
        </main>
    );
}