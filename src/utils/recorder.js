const VOICE_MIN_HZ = 80;
const VOICE_MAX_HZ = 1600;

// Divide a faixa da voz entre as barras e usa o pico de cada parte (0 a 1).
function voiceLevels(data, hzPerBin, barCount) {
  const edge = (index) =>
    Math.round((VOICE_MIN_HZ * (VOICE_MAX_HZ / VOICE_MIN_HZ) ** (index / barCount)) / hzPerBin);
  return Array.from({ length: barCount }, (_, index) => {
    const band = data.subarray(edge(index), Math.max(edge(index + 1), edge(index) + 1));
    return Math.max(...band) / 255;
  });
}

// Grava o microfone e informa o volume para animar as barras.
export async function startRecorder(barCount, onLevels) {
  const stream = await navigator.mediaDevices.getUserMedia({
    // Os filtros de chamada de voz distorcem a melodia.
    audio: { echoCancellation: false, noiseSuppression: false, autoGainControl: true },
  });

  const chunks = [];
  const mediaRecorder = new MediaRecorder(stream);
  mediaRecorder.addEventListener('dataavailable', (event) => chunks.push(event.data));
  const stopped = new Promise((resolve) => {
    mediaRecorder.addEventListener('stop', resolve, { once: true });
  });

  const audioContext = new AudioContext();
  const analyser = audioContext.createAnalyser();
  audioContext.createMediaStreamSource(stream).connect(analyser);
  const data = new Uint8Array(analyser.frequencyBinCount);
  let frame;
  (function draw() {
    analyser.getByteFrequencyData(data);
    onLevels(voiceLevels(data, audioContext.sampleRate / analyser.fftSize, barCount));
    frame = requestAnimationFrame(draw);
  })();

  mediaRecorder.start();

  return {
    // Desliga o microfone de verdade e devolve o áudio.
    async stop() {
      cancelAnimationFrame(frame);
      if (mediaRecorder.state !== 'inactive') mediaRecorder.stop();
      await stopped;
      stream.getTracks().forEach((track) => track.stop());
      await audioContext.close();
      return new Blob(chunks, { type: mediaRecorder.mimeType });
    },
  };
}
