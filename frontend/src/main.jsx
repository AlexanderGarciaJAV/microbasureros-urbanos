import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import { HashRouter } from 'react-router-dom';
import App from './App.jsx';
import { crearServiciosMemoria } from './api/crearServicios.js';
import { crearServiciosApi } from './api/crearServiciosApi.js';
import './styles/index.css';

// Con VITE_API_URL se usa la API real; sin ella, los datos en memoria (la espera simula la red).
const urlApi = import.meta.env.VITE_API_URL;
const servicios = urlApi ? crearServiciosApi(urlApi) : crearServiciosMemoria({ espera: 120 });

createRoot(document.getElementById('root')).render(
  <StrictMode>
    <HashRouter future={{ v7_startTransition: true, v7_relativeSplatPath: true }}>
      <App servicios={servicios} />
    </HashRouter>
  </StrictMode>
);
