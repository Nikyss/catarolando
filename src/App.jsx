import { useCallback, useState } from 'react';
import '@fontsource/poppins/latin-400.css';
import '@fontsource/poppins/latin-600.css';
import '@fontsource/poppins/latin-700.css';
import './App.css';
import RecordButton from './components/RecordButton.jsx';
import Results from './components/Results.jsx';
import useSongFinder from './hooks/useSongFinder.js';
import { load, save } from './utils/storage.js';

const LANGUAGES = [
  ['pt-BR', 'Português'],
  ['en-US', 'Inglês'],
  ['es-ES', 'Espanhol'],
];

export default function App() {
  const [showResults, setShowResults] = useState(false);
  const [language, setLanguage] = useState(() => load('language', 'pt-BR'));
  const openResults = useCallback(() => setShowResults(true), []);
  const { status, busy, message, hint, levels, songs, toggle, clearSongs } = useSongFinder({
    language,
    onFound: openResults,
  });

  const changeLanguage = (event) => {
    setLanguage(event.target.value);
    save('language', event.target.value);
  };

  return (
    <main className="App">
      <div className="content-body">
        <RecordButton status={status} levels={levels} onClick={toggle} />
        <div className="content-text">
          <div aria-live="polite">
            <h1 className="title">{message}</h1>
            <p className="sub-title">{hint}</p>
          </div>
          <label className="language">
            Vou cantar em
            <select value={language} onChange={changeLanguage} disabled={busy}>
              {LANGUAGES.map(([code, name]) => (
                <option key={code} value={code}>
                  {name}
                </option>
              ))}
            </select>
          </label>
        </div>
      </div>
      <button
        type="button"
        className="content-footer"
        aria-expanded={showResults}
        onClick={() => setShowResults(!showResults)}
      >
        <span className={`arrow ${showResults ? 'up' : 'down'}`}>▼</span>
        <span className="pag1">Cantaroladas</span>
        <span className="notification-bubble">{songs.length}</span>
        <span className="pag2">
          Youtube
          <svg viewBox="0 0 24 17" width="20" height="14" aria-hidden="true">
            <rect width="24" height="17" rx="4.5" fill="currentColor" />
            <path d="M9.6 4.9v7.2l6.2-3.6z" fill="#fff" />
          </svg>
        </span>
      </button>
      {showResults && (
        <section className="results-section">
          <Results songs={songs} onClear={clearSongs} />
        </section>
      )}
    </main>
  );
}
