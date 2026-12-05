import { useNavigate } from "react-router";
import { useState } from "react"

import LoadingSpinner from "../../components/loading/loading.jsx";
import headerP from "../../components/header/header.jsx";
import api from "../../axios";

import Hide from "../../assets/imgs/visibleOn.svg"
import Show from "../../assets/imgs/visibleOff.svg"

import "./login.scss"
import "../../../scss/global.scss"

export default function Login() {
    const [ra, setRa] = useState("");
    const [di, setDi] = useState("");
    const [pass, setPass] = useState("");
    const [showPassword, setShowPassword] = useState(false);
    const [isLoading, setIsLoading] = useState(false);
    const navigate = useNavigate();

    async function EnviarDados() {
        localStorage.clear();
        if (!ra || !di || !pass) {
            alert("Por favor, insira todos os campos CORRETAMENTE!")
            return;
        }

        try {
            setIsLoading(true);
            const response = await api.post("/login", {
                ra,
                digito: di,
                senha: pass
            });

            localStorage.setItem("session", response.data.sessionId);
            if (response.data.sessionId) {
                navigate("/Home")
            } else {
                alert("Error no login!")
            }
        } catch (error) {
            console.error(error)
        } finally {
            setIsLoading(false);
        }
    }

    return (
        <main className="login">
            <h1>Bem vindo(a) ao Auto StudyDesk!</h1>
            <div className="inputs">
                <div className="ra">
                    <input className="text" 
                            type="text" 
                            placeholder="ra" 
                            value={ra} 
                            onChange={(e) => setRa(e.target.value)} 
                    />
                    
                    <input className="digit" 
                            type="text" 
                            placeholder="digito" 
                            maxLength={2}
                            value={di} 
                            onChange={(e) => setDi(e.target.value)} 
                    />
                </div>

                <div className="password-wrapper">
                    <input
                        className="text"
                        type={showPassword ? "text" : "password"}
                        placeholder="senha"
                        value={pass}
                        onChange={(e) => setPass(e.target.value)}
                    />
                    <button
                        type="button"
                        className="toggle-password"
                        onClick={() => setShowPassword(!showPassword)}
                    >
                        {showPassword ?
                            <img src={Show} alt="Visualizar" /> :
                            <img src={Hide} alt="Ocultar" />
                        }
                    </button>
                </div>
                {isLoading && <LoadingSpinner type="login" />}

                <button onClick={EnviarDados} disabled={isLoading}>{isLoading ? "Espere alguns segundos" : "Fazer Login"}</button>
            </div>

        </main>
    )
}