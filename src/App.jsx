import { BrowserRouter, Routes, Route, NavLink } from 'react-router-dom';
import CurrentWeather from './pages/CurrentWeather';
import HistoricalWeather from './pages/HistoricalWeather';
import Forecast from './pages/Forecast';
import Marine from './pages/Marine';
import Locations from './pages/Locations';
import './App.css';

function SidebarNav() {
  const linkClass = ({ isActive }) => `nav-link ${isActive ? 'active' : ''}`;
  return (
    <aside className="app-sidebar">
      <div className="app-brand">
        <h1 className="app-title">Weatherstack</h1>
      </div>
      <div>
        <div className="app-nav-label">Features</div>
        <nav className="app-nav">
        <NavLink to="/" end className={linkClass}>Current</NavLink>
        <NavLink to="/historical" className={linkClass}>Historical</NavLink>
        <NavLink to="/forecast" className={linkClass}>Forecast</NavLink>
        <NavLink to="/marine" className={linkClass}>Marine</NavLink>
        <NavLink to="/locations" className={linkClass}>Locations</NavLink>
        </nav>
      </div>
    </aside>
  );
}

export default function App() {
  return (
    <BrowserRouter>
      <div className="app">
        <SidebarNav />
        <main className="app-main">
          <div className="app-main-inner">
          <Routes>
            <Route path="/" element={<CurrentWeather />} />
            <Route path="/historical" element={<HistoricalWeather />} />
            <Route path="/forecast" element={<Forecast />} />
            <Route path="/marine" element={<Marine />} />
            <Route path="/locations" element={<Locations />} />
          </Routes>
          <footer className="app-footer">
            Powered by <a href="https://weatherstack.com" target="_blank" rel="noopener noreferrer">Weatherstack API</a>
          </footer>
          </div>
        </main>
      </div>
    </BrowserRouter>
  );
}
