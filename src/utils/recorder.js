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
    onLevels(Array.from(data.slice(0, barCount), (value) => value / 255));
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
