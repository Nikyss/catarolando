// Visual em repouso: fundo escuro.
export function applyIdleTheme(button, boxes, indicator, results) {
  document.body.style.background = 'black';
  button.style.backgroundColor = '#0f0f0f';
  boxes.forEach((box) => {
    box.style.backgroundColor = '#f2f0f0';
  });
  indicator.style.display = 'none';
  results.style.display = 'none';
}

// Visual durante a gravação: gradiente rosa animado.
export function applyRecordingTheme(button, boxes) {
  document.body.style.background = 'linear-gradient(to right, #ff4ae7, #ec5cd2, #ff83ff)';
  document.body.style.backgroundSize = '200% 100%';
  document.body.style.animation = 'animateGradient 5s linear infinite';
  button.style.backgroundColor = '#fff';
  boxes.forEach((box) => {
    box.style.backgroundColor = '#fd6fd0';
  });
}
