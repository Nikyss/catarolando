import { useCallback, useEffect, useRef, useState } from 'react';
import { findSongs } from '../services/findSongs.js';
import { listenToLyrics } from '../services/speech.js';
import { startRecorder } from '../utils/recorder.js';
import { load, save } from '../utils/storage.js';

const RECORDING_MS = 12000;
const MIN_RECORDING_MS = 3000;
const MAX_HISTORY = 20;
export const BAR_COUNT = 5;

const MESSAGES = {
  idle: 'Toque, cante ou cantarole uma música',
  starting: 'Preparando o microfone...',
  listening: 'Removendo cera do ouvido. Solte a voz!',
  searching: 'Procurando a sua música...',
  found: 'Achei! Toque para descobrir outra',
  notFound: 'Não encontramos uma correspondência',
  tooShort: 'Foi rápido demais! Cante por mais tempo',
  failed: 'Não deu para procurar agora',
  noMicrophone: 'Nenhum microfone encontrado',
  permission: 'Libere o microfone na aba que abrimos',
};

const HINTS = {
  listening: 'Toque de novo quando terminar.',
  notFound: 'Tente de novo cantando um trecho da letra.',
  failed: 'Confira sua internet e tente de novo.',
  permission: 'Depois é só voltar aqui e cantar.',
};

const BUSY = ['starting', 'listening', 'searching'];

function play(name) {
  new Audio(`sound/${name}.mp3`).play().catch(() => {});
}

function openPermissionPage() {
  window.open('microfone.html', '_blank');
}

async function needsPermissionPage() {
  // Só a extensão precisa da aba; em desenvolvimento o navegador pergunta na própria página.
  if (location.protocol !== 'chrome-extension:') return false;
  const permission = await navigator.permissions.query({ name: 'microphone' });
  return permission.state !== 'granted';
}

export default function useSongFinder({ language, onFound }) {
  const [status, setStatus] = useState('idle');
  const [levels, setLevels] = useState(null);
  const [songs, setSongs] = useState(() => load('songs', []));
  const session = useRef(null);

  const finish = useCallback(async () => {
    const current = session.current;
    if (!current) return;
    session.current = null;
    clearTimeout(current.timer);
    const tooShort = Date.now() - current.startedAt < MIN_RECORDING_MS;

    setStatus('searching');
    setLevels(null);
    play('JLEV');

    try {
      const [audio, lyrics] = await Promise.all([current.recorder.stop(), current.speech.stop()]);
      if (tooShort) {
        setStatus('tooShort');
        return;
      }
      const found = await findSongs(audio, lyrics);
      if (!found.length) {
        setStatus('notFound');
        return;
      }
      setSongs((previous) => {
        const urls = new Set(found.map((song) => song.url));
        const next = [...found, ...previous.filter((song) => !urls.has(song.url))].slice(0, MAX_HISTORY);
        save('songs', next);
        return next;
      });
      setStatus('found');
      play('JzKK');
      onFound();
    } catch (error) {
      console.error(error);
      setStatus('failed');
    }
  }, [onFound]);

  const start = useCallback(async () => {
    setStatus('starting');
    try {
      if (await needsPermissionPage()) {
        setStatus('permission');
        openPermissionPage();
        return;
      }
      const recorder = await startRecorder(BAR_COUNT, setLevels);
      session.current = {
        recorder,
        speech: listenToLyrics(language),
        startedAt: Date.now(),
        timer: setTimeout(finish, RECORDING_MS),
      };
      setStatus('listening');
      play('ClnV');
    } catch (error) {
      console.error(error);
      if (error.name === 'NotFoundError') {
        setStatus('noMicrophone');
      } else {
        setStatus('permission');
        openPermissionPage();
      }
    }
  }, [finish, language]);

  // Fecha o microfone se a tela sair no meio da gravação.
  useEffect(
    () => () => {
      const current = session.current;
      session.current = null;
      if (!current) return;
      clearTimeout(current.timer);
      current.recorder.stop();
      current.speech.stop();
    },
    []
  );

  const toggle = () => {
    if (status === 'listening') finish();
    else if (!BUSY.includes(status)) start();
  };

  const clearSongs = () => {
    save('songs', []);
    setSongs([]);
  };

  return {
    status,
    busy: BUSY.includes(status),
    message: MESSAGES[status],
    hint: HINTS[status] ?? 'Clique no botão e cantarole a música para descobrirmos!',
    levels,
    songs,
    toggle,
    clearSongs,
  };
}
