// Anima as barras conforme o som do microfone. Retorna a função que para a animação.
export function startWave(boxes, divisor, maxHeight, minHeight) {
  const audioContext = new (window.AudioContext || window.webkitAudioContext)();
  const analyser = audioContext.createAnalyser();
  const bufferLength = analyser.frequencyBinCount;
  const dataArray = new Uint8Array(bufferLength);

  function draw() {
    requestAnimationFrame(draw);
    analyser.getByteFrequencyData(dataArray);
    boxes.forEach((box, index) => {
      let height = (dataArray[index] / divisor) * maxHeight;
      height = Math.max(height, minHeight);
      height = Math.min(height, maxHeight);
      box.style.height = `${height}px`;
    });
  }

  navigator.mediaDevices
    .getUserMedia({ audio: true })
    .then((stream) => {
      audioContext.createMediaStreamSource(stream).connect(analyser);
      draw();
    })
    .catch((error) => {
      console.error('Erro ao acessar o microfone: ', error);
    });

  return function stopWave() {
    if (audioContext.state === 'running') {
      audioContext.suspend();
      console.log('Áudio desativado');
    }
  };
}

export function resetWave(boxes, maxHeight, minHeight) {
  boxes.forEach((box) => {
    const height = Math.random() * (maxHeight - minHeight) + minHeight;
    box.style.height = `${height}px`;
  });
}
