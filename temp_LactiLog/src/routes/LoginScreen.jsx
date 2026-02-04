import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import Swal from 'sweetalert2';
import '../styles/login.css';
import logo from '../media/Logo1.png';
import icono from '../media/Icono.png';

const API_URL = import.meta.env.VITE_API_URL;

export const LoginScreen = ({ setIsAuthenticated }) => {
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [rememberMe, setRememberMe] = useState(false);
  const [hasConnection, setHasConnection] = useState(true);
  const [showPassword, setShowPassword] = useState(false);
  const navigate = useNavigate();

  // Verificar conexión con la API
  useEffect(() => {
    fetch(`${API_URL}/ping`)
      .then(res => res.json())
      .then(data => {
        if (
          (data.ping && data.ping === "pong") ||
          (data.detail && data.detail === "Error de prueba")
        ) {
          setHasConnection(true);
        } else {
          console.warn("Backend not reachable or invalid response.");
          setHasConnection(false);
        }
      })
      .catch(err => {
        console.warn("Backend connection failed:", err);
        setHasConnection(false);
      });
  }, []);

  // Pre-cargar credenciales si están guardadas
  useEffect(() => {
    const storedUsername = localStorage.getItem('username');
    const storedPassword = localStorage.getItem('password');
    if (storedUsername && storedPassword) {
      setUsername(storedUsername);
      setPassword(storedPassword);
      setRememberMe(true);
    }
  }, []);

  const handleDemoLogin = async () => {
    const demoUser = "admin@lactilog.com";
    const demoPass = "admin";

    try {
      const tokenResponse = await fetch(`${API_URL}/token`, {
        method: 'POST',
        headers: {
          'Accept': 'application/json',
          'Content-Type': 'application/x-www-form-urlencoded',
        },
        body: new URLSearchParams({
          grant_type: 'password',
          username: demoUser,
          password: demoPass,
          scope: '',
          client_id: 'string',
          client_secret: 'string',
        }),
      });

      if (!tokenResponse.ok) {
        throw new Error('Error de autenticación demo');
      }

      const tokenData = await tokenResponse.json();
      const accessToken = tokenData.access_token;

      const usersResponse = await fetch(`${API_URL}/usuarios`, {
        method: 'GET',
        headers: {
          'Authorization': `Bearer ${accessToken}`,
          'Accept': 'application/json',
        },
      });

      if (!usersResponse.ok) {
        throw new Error('Error al obtener los usuarios demo');
      }

      const users = await usersResponse.json();
      const user = users.find((u) => u.EMAIL.toLowerCase() === demoUser.toLowerCase());

      if (!user) throw new Error('Usuario demo no encontrado');

      localStorage.setItem('token', accessToken);
      localStorage.setItem('userIDLogin', user.USUARIOID);
      localStorage.setItem('rol', user.ROLUSUARIO);
      if (user.ROLUSUARIO === 2) {
        localStorage.setItem('clienteId', user.CLIENTEID);
      }

      setIsAuthenticated(true);
      navigate('/');
    } catch (error) {
      console.error(error);
      Swal.fire({
        title: 'Error iniciando modo demo',
        text: error.message,
        icon: "error",
      });
    }
  };

  const handleLogin = async (e) => {
    e.preventDefault();
    try {
      const tokenResponse = await fetch(`${API_URL}/token`, {
        method: 'POST',
        headers: {
          'Accept': 'application/json',
          'Content-Type': 'application/x-www-form-urlencoded',
        },
        body: new URLSearchParams({
          grant_type: 'password',
          username,
          password,
          scope: '',
          client_id: 'string',
          client_secret: 'string',
        }),
      });

      if (!tokenResponse.ok) {
        throw new Error('Error de autenticación');
      }

      const tokenData = await tokenResponse.json();
      const accessToken = tokenData.access_token;

      const usersResponse = await fetch(`${API_URL}/usuarios`, {
        method: 'GET',
        headers: {
          'Authorization': `Bearer ${accessToken}`,
          'Accept': 'application/json',
        },
      });

      if (!usersResponse.ok) {
        throw new Error('Error al obtener los usuarios');
      }

      const users = await usersResponse.json();
      // Comparación sin importar mayúsculas/minúsculas
      const user = users.find((u) => u.EMAIL.toLowerCase() === username.toLowerCase());

      if (!user) {
        throw new Error('Usuario no encontrado');
      }

      if (user.ROLUSUARIO === 4) {
        Swal.fire({
          title: "Acceso Denegado",
          icon: "error",
          timer: 2000,
          showConfirmButton: false
        });
        return;
      }

      localStorage.setItem('token', accessToken);
      localStorage.setItem('userIDLogin', user.USUARIOID);
      localStorage.setItem('rol', user.ROLUSUARIO);
      if (user.ROLUSUARIO === 2) {
        localStorage.setItem('clienteId', user.CLIENTEID);
      }

      if (rememberMe) {
        localStorage.setItem('username', username);
        localStorage.setItem('password', password);
      } else {
        localStorage.removeItem('password');
      }

      setIsAuthenticated(true);
      navigate('/');
    } catch (error) {
      Swal.fire({
        title: 'Usuario o contraseña incorrectos',
        icon: "error",
        timer: 2000,
        showConfirmButton: false
      });
    }
  };

  // Si no hay conexión, se muestra un mensaje (DISABLED FOR DEMO)
  if (!hasConnection) {
    return (
      <div className="container">
        ...
      </div>
    );
  }

  return (
    <div className="container d-flex justify-content-center align-items-center my-5 my-md-0">
      <div className="row justify-content-center w-100 my-5 my-md-0">
        <div className="col-12 col-md-6">
          <form onSubmit={(e) => e.preventDefault()} className="login-form">
            <div className="d-flex justify-content-center align-items-center mb-4">
              <img src={logo} className="img-login" alt="" />
              <img src={icono} className="img-login" alt="" />
            </div>

            <div className="alert alert-info text-center" role="alert">
              <strong>Modo Demo</strong><br />
              Esta es una versión de demostración con datos simulados.
            </div>

            {/* Hidden inputs to keep state logic if needed, or just removed */}

            <button
              type="button"
              className="btn btn-primary w-100 mt-3"
              onClick={handleDemoLogin}
              style={{ backgroundColor: '#ffae00', borderColor: '#ffae00', color: 'white', fontWeight: 'bold' }}
            >
              <i className="fas fa-flask mr-2"></i>
              Iniciar Sesión de Prueba
            </button>

            <div className="text-center mt-3 text-muted" style={{ fontSize: '0.8rem' }}>
              No se requieren credenciales reales.
            </div>
          </form>
        </div>
      </div>
    </div>
  );
};

export default LoginScreen;
