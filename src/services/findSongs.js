import { identifyMelody } from './acrcloud.js';
import { searchVideos, youtubeSearchUrl } from './youtube.js';

const MIN_WORDS = 3;

const hasLyrics = (text) => text.split(' ').filter(Boolean).length >= MIN_WORDS;

// Completa com capa e link do vídeo. Se o YouTube falhar, a música continua na lista.
async function withVideo(song) {
  const query = `${song.title} ${song.artist}`.trim();
  try {
    const [video] = await searchVideos(query, 1);
    if (video) return { ...song, thumbnail: video.thumbnail, url: video.url };
  } catch (error) {
    console.warn(error);
  }
  return { ...song, url: youtubeSearchUrl(query) };
}

// Procura de duas formas ao mesmo tempo: pela melodia e pela letra.
export async function findSongs(audio, lyrics) {
  const [melody, words] = await Promise.allSettled([
    identifyMelody(audio),
    hasLyrics(lyrics) ? searchVideos(lyrics, 3) : [],
  ]);
  [melody, words].forEach((search) => {
    if (search.status === 'rejected') console.warn(search.reason);
  });

  const byMelody = melody.value ?? [];
  const byLyrics = words.value ?? [];

  // Gravação reconhecida com nota alta vem primeiro; depois a letra; por último a melodia cantarolada.
  const recordings = byMelody.filter((song) => song.source === 'music').slice(0, 1);
  if (recordings.length) return Promise.all(recordings.map(withVideo));
  if (byLyrics.length) return byLyrics;
  if (byMelody.length) return Promise.all(byMelody.map(withVideo));

  if (melody.status === 'rejected') throw melody.reason;
  if (words.status === 'rejected') throw words.reason;
  return [];
}
