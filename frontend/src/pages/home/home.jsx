import { useNavigate, Link } from "react-router";
import { useEffect, useState, useCallback } from "react";
import api from "../../axios";
import HeaderP from "../../components/header/header.jsx";
import Settings from "../../components/Settings/settings.jsx";
import "../../../scss/global.scss"
import "./home.scss";
import { GetActivy, UseActivy } from "../../task/useTask.js";

export default function Home() {
    const [aluno, setAluno] = useState(null);
    const [tasks, setTasks] = useState(0);
    const [tasksActive, setTasksActive] = useState(0);
    const [tasksExpired, setTasksExpired] = useState(0);
    const [carregando, setCarregando] = useState(true);
    const [configAberto, setConfigAberto] = useState(false);
    const sessionId = localStorage.getItem("session");
    const navigate = useNavigate();

    async function GetTask() {
        const dados = await GetActivy({ sessionId });
        console.log(dados);
    }

    function LoadTask() {
        try {
            const dados = UseActivy();
            setTasks(dados.tasks);
            setTasksActive(dados.tasksActive);
            setTasksExpired(dados.tasksExpired);
            setAluno(dados.aluno);

        } catch (error) {
            console.error(error)
        } finally{
            setCarregando(false);
        }
    }

    LoadTask();

    /*

{
    "aluno": {
        "codigoUsuario": 291468466,
        "ra": "1116756298SP",
        "login": "00001116756298SP",
        "nome": "MARCOS GOMES DOS SANTOS",
        "nick": "marcosgomes116756298",
        "emailGoogle": "00001116756298SP@al.educacao.sp.gov.br",
        "emailMS": "00001116756298SP@aluno.educacao.sp.gov.br",
        "perfil": "Aluno",
        "comportamento": "Aluno"
    },
    "tasks": 16,
    "tasksActive": 3,
    "tasksExpired": 13,
    "complete": true,
    "timestamp": 1795665441433
}

    */






    // ==========================================
    // LOGOUT
    // ==========================================
    async function logout() {
        localStorage.removeItem(CACHE_KEY);
        localStorage.removeItem("session");

        try {
            const logoutAccount = await api.post("/logout", { sessionId });
            if (logoutAccount.data.sucesso === true) {
                alert("Desconectado com sucesso!");
                navigate("/");
            }
        } catch (error) {
            console.error(error);
        }
    }

    /*useEffect(() => {
        getActivy();
    }, [getActivy]);
    */
    // ==========================================
    // RENDER
    // ==========================================
    if (carregando && !aluno) {
        return (
            <main className="main-home">
                <p>Carregando...</p>
            </main>
        );
    }

    return (
        <main className="main-home">
            <HeaderP onSettingsClick={() => setConfigAberto(true)} />

            <h1>Olá, {aluno.nome?.split(" ")[0] || "aluno"}!</h1>

            <div className="all">
                <div className="info">
                    <Link to="/Tasks" className="link">
                        <h3 onClick={() => getActivy(true)}>
                            📚 Tarefas: {tasks} ({tasksActive} ativas, {tasksExpired} expiradas)
                        </h3>
                    </Link>
                    <Link to="/Home" className="link">
                        <h3>📝 Provas: Em breve</h3>
                    </Link>
                    <Link to="/Home" className="link">
                        <h3>✍️ Redação: Em breve</h3>
                    </Link>
                </div>

                <div className="boletim">
                    <h2>📊 Boletim: Em breve</h2>
                </div>
            </div>

            <p className="plataformas">Plataformas</p>
            <h2>Em breve</h2>

            <button onClick={logout} className="btn-logout">
                Sair
            </button>

            {configAberto && (
                <Settings onClose={() => setConfigAberto(false)} />
            )}
        </main>
    );
}