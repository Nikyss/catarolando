// Reconhecimento de voz do próprio Chrome: gratuito e sem chave.
// Transforma a letra cantada em texto. Retorna { stop() => Promise<string> }.
export function listenToLyrics(language) {
  const Recognition = window.SpeechRecognition || window.webkitSpeechRecognition;
  if (!Recognition) return { stop: async () => '' };

  const finished = [];
  let current = '';
  let active = true;
  let failed = false;
  let running = false;
  let onEnd = () => {};

  const recognition = new Recognition();
  recognition.lang = language;
  recognition.continuous = true;
  recognition.interimResults = true;

  recognition.onresult = (event) => {
    current = Array.from(event.results, (result) => result[0].transcript).join(' ');
  };
  recognition.onerror = (event) => {
    // "no-speech" é normal quando a pessoa só cantarola.
    if (event.error !== 'no-speech') {
      failed = true;
      console.warn('Reconhecimento de voz:', event.error);
    }
  };
  recognition.onend = () => {
    finished.push(current);
    current = '';
    running = false;
    // O Chrome encerra sozinho no silêncio; volta a ouvir enquanto a gravação durar.
    if (active && !failed) start();
    else onEnd();
  };

  function start() {
    try {
      recognition.start();
      running = true;
    } catch (error) {
      failed = true;
      console.warn('Reconhecimento de voz:', error);
    }
  }
  start();

  return {
    async stop() {
      active = false;
      if (running) {
        await new Promise((resolve) => {
          onEnd = resolve;
          setTimeout(resolve, 2500);
          recognition.stop();
        });
      }
      return [...finished, current].join(' ').replace(/\s+/g, ' ').trim();
    },
  };
}
