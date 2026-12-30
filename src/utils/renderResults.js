import { getChannel, searchVideo } from '../services/youtube.js';

export const renderResults = async (result, resultsDiv) => {
  resultsDiv.style.display = 'block';

  if (result && result.metadata && result.metadata.humming) {
    resultsDiv.innerHTML = '';
    for (const [index, song] of result.metadata.humming.entries()) {
      const item = document.createElement('div');
      item.className = 'song-result';
      const youtubeUrl = `https://www.youtube.com/results?search_query=${encodeURIComponent(song.title)}`;
      const { thumbnail, channelTitle, channelId } = await searchVideo(song.title);
      // O resultado não é usado na versão 1.1, mas a chamada existia no original.
      await getChannel(channelId);
      item.innerHTML = `
        <a href="${youtubeUrl}" target="_blank" class="song-link">
          <img src="${thumbnail}" alt="YouTube Thumbnail" class="album-image">
          <div class="song-info">
            <div class="song-title">${index + 1}. ${song.title}</div>
            <div class="song-artists">${song.artists.map((artist) => artist.name).join(', ')}</div>
          </div>
        </a>
      `;
      resultsDiv.appendChild(item);
    }
  } else {
    resultsDiv.textContent = 'Nenhuma música encontrada.';
  }
};
