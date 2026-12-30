import { useEffect } from 'react';
import { acrOptions, identify } from '../services/acrcloud.js';
import { renderResults } from '../utils/renderResults.js';
import { applyIdleTheme, applyRecordingTheme } from '../utils/theme.js';
import { resetWave, startWave } from '../utils/wave.js';

const MAX_HEIGHT = 50;
const MIN_HEIGHT = 13;
const DIVISOR = 130;
const RECORDING_MS = 12000;

export default function useRecorder({
  startRecordBtnRef,
  recordingIndicatorRef,
  resultsDivRef,
  notifiMessageRef,
  setSearchCount,
}) {
  useEffect(() => {
    const { current: startRecordBtn } = startRecordBtnRef;
    const { current: recordingIndicator } = recordingIndicatorRef;
    const { current: resultsDiv } = resultsDivRef;
    const { current: notifiMessage } = notifiMessageRef;

    const startSound = new Audio('sound/ClnV.mp3');
    const stopSound = new Audio('sound/JLEV.mp3');
    const resultSound = new Audio('sound/JzKK.mp3');

    let isRecording = false;
    let reachedTimeLimit = false; // só envia o áudio se gravou os 12 segundos
    let isWaveActive = false;
    let mediaRecorder;
    let recordingTimeout;
    let stopWave;

    const boxes = document.querySelectorAll('.box');

    function stopRecording() {
      isRecording = false;
      clearTimeout(recordingTimeout);
      recordingIndicator.textContent = 'Toque novamente, cante ou cantarole uma música';
      if (mediaRecorder) mediaRecorder.stop();
      startRecordBtn.removeEventListener('click', stopRecording);
      startRecordBtn.addEventListener('click', startRecording);
      stopSound.play();
    }

    function startRecording() {
      isRecording = true;
      reachedTimeLimit = false;
      const chunks = [];

      navigator.mediaDevices
        .getUserMedia({ audio: true })
        .then((stream) => {
          mediaRecorder = new MediaRecorder(stream);
          mediaRecorder.addEventListener('dataavailable', (event) => {
            chunks.push(event.data);
          });
          mediaRecorder.addEventListener('stop', () => {
            const audioBlob = new Blob(chunks, { type: 'audio/wav' });
            if (reachedTimeLimit) {
              identify(audioBlob, acrOptions, reachedTimeLimit, (error, result) => {
                if (error) {
                  console.error(error);
                  recordingIndicator.textContent = 'Não encontramos uma correspondência';
                  notifiMessage.textContent = 'Toque para tentar de novo';
                } else {
                  console.log(result);
                  renderResults(result, resultsDiv);
                  resultSound.play();
                  setSearchCount((count) => count + 1);
                }
              });
            }
          });
          mediaRecorder.start();

          recordingIndicator.textContent = 'Removendo cera do ouvido. Solte a voz!';
          startRecordBtn.removeEventListener('click', startRecording);
          startRecordBtn.addEventListener('click', stopRecording);

          recordingTimeout = setTimeout(() => {
            if (isRecording) {
              reachedTimeLimit = true;
              stopRecording();
              console.log('Tempo de áudio de 12 segundos alcançado');
            }
          }, RECORDING_MS);
        })
        .catch(() => {
          notifiMessage.textContent = 'Para usar este recurso, permita o acesso ao seu microfone.';
        });
    }

    function handleClick() {
      if (isRecording) {
        if (isWaveActive) {
          console.log('Parando áudio e reiniciando ondas...');
          stopWave();
          resetWave(boxes, MAX_HEIGHT, MIN_HEIGHT);
          applyIdleTheme(startRecordBtn, boxes, recordingIndicator, resultsDiv);
          isWaveActive = false;
        }
      } else {
        console.log('Iniciando a gravação...');
        startSound.play();
        notifiMessage.textContent = '';
        startRecording();
        applyRecordingTheme(startRecordBtn, boxes);
        stopWave = startWave(boxes, DIVISOR, MAX_HEIGHT, MIN_HEIGHT);
        isWaveActive = true;

        setTimeout(() => {
          if (isWaveActive) {
            console.log('Tempo limite para a onda ativo atingido, parando áudio...');
            stopWave();
            resetWave(boxes, MAX_HEIGHT, MIN_HEIGHT);
            isWaveActive = false;
          }
        }, RECORDING_MS);
      }
    }

    if (startRecordBtn) startRecordBtn.addEventListener('click', handleClick);
    resetWave(boxes, MAX_HEIGHT, MIN_HEIGHT);

    // O original também limpava "notifiMessageMore", variável que não existia
    // e derrubava o app em modo de desenvolvimento (StrictMode).
    return () => {
      if (startRecordBtn) startRecordBtn.removeEventListener('click', handleClick);
    };
  }, [startRecordBtnRef, recordingIndicatorRef, resultsDivRef, notifiMessageRef, setSearchCount]);
}
