// O Chrome não mostra o pedido de microfone dentro do popup, então ele é feito nesta aba.
// A permissão vale para a extensão inteira.
import '@fontsource/poppins/latin-400.css';
import '@fontsource/poppins/latin-600.css';
import '@fontsource/poppins/latin-700.css';
import './App.css';

const title = document.getElementById('permission-title');
const text = document.getElementById('permission-text');
const button = document.getElementById('permission-button');

async function requestMicrophone() {
  try {
    const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
    stream.getTracks().forEach((track) => track.stop());
    title.textContent = 'Tudo pronto!';
    text.textContent = 'Pode fechar esta aba, abrir o Cantarolando e soltar a voz.';
    button.hidden = true;
  } catch (error) {
    if (error.name === 'NotFoundError') {
      title.textContent = 'Nenhum microfone encontrado';
      text.textContent = 'Conecte um microfone ao computador e tente de novo.';
    } else {
      title.textContent = 'O microfone está bloqueado';
      text.textContent =
        'Clique no ícone à esquerda do endereço desta página, mude o microfone para "Permitir" e tente de novo.';
    }
    button.textContent = 'Tentar de novo';
  }
}

button.addEventListener('click', requestMicrophone);
