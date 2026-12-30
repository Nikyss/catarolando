import { useRef, useState } from 'react';
import './App.css';
import '@fortawesome/fontawesome-free/css/all.min.css';
import RecordingIndicator from './components/RecordingIndicator.jsx';
import RecordButton from './components/RecordButton.jsx';
import Results from './components/Results.jsx';
import useRecorder from './hooks/useRecorder.js';

export default function App() {
  const startRecordBtnRef = useRef(null);
  const recordingIndicatorRef = useRef(null);
  const resultsDivRef = useRef(null);
  const notifiMessageRef = useRef(null);
  const [showResults, setShowResults] = useState(false);
  const [hasResults, setHasResults] = useState(false);
  const [searchCount, setSearchCount] = useState(0);

  useRecorder({
    startRecordBtnRef,
    recordingIndicatorRef,
    resultsDivRef,
    notifiMessageRef,
    setHasResults,
    setSearchCount,
  });

  const toggleResults = () => {
    setShowResults(!showResults);
  };

  return (
    <main>
      <div className="App">
        <div className="content-body">
          <div className="content-button">
            <RecordButton ref={startRecordBtnRef} />
            <div className="title-notifi" id="notifi-message" ref={notifiMessageRef}></div>
          </div>
          <div className="content-text">
            <RecordingIndicator ref={recordingIndicatorRef} />
            <div className="sub-title">Clique botão e cantarole a música para descobrimos!</div>
          </div>
        </div>
        <div className="content-footer">
          <div className="content-arrow" onClick={toggleResults}>
            <span className={`arrow ${showResults ? 'up' : 'down'}`}>▼</span>
            <span className="pag1">
              Cantaroladas
              <div className="notification-bubble">{searchCount}</div>
            </span>
          </div>
          <div className="content-arrow-about">
            <span className="pag2">Youtube</span>
            <i className="fab fa-youtube" style={{ fontSize: '16px' }}></i>
          </div>
        </div>
        <div className={`results-section ${showResults ? 'visible' : 'hidden'}`}>
          <Results ref={resultsDivRef} hasResults={hasResults} />
        </div>
      </div>
    </main>
  );
}
