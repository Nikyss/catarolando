const API_KEY = import.meta.env.VITE_YOUTUBE_API_KEY;
const MUSIC_CATEGORY = '10';

// A API devolve os títulos com entidades HTML (&amp;, &quot;...).
function decodeEntities(text) {
  return new DOMParser().parseFromString(text, 'text/html').documentElement.textContent;
}

export function youtubeSearchUrl(query) {
  return `https://www.youtube.com/results?search_query=${encodeURIComponent(query)}`;
}

// Cada chamada gasta a cota diária do YouTube, então peça só o necessário.
export async function searchVideos(query, maxResults) {
  const params = new URLSearchParams({
    part: 'snippet',
    type: 'video',
    videoCategoryId: MUSIC_CATEGORY,
    maxResults: String(maxResults),
    q: query,
    key: API_KEY,
  });
  const response = await fetch(`https://www.googleapis.com/youtube/v3/search?${params}`, {
    signal: AbortSignal.timeout(15000),
  });
  if (!response.ok) throw new Error(`YouTube HTTP ${response.status}`);

  const data = await response.json();
  return (data.items ?? []).map(({ id, snippet }) => ({
    title: decodeEntities(snippet.title),
    artist: decodeEntities(snippet.channelTitle),
    thumbnail: snippet.thumbnails.medium?.url ?? snippet.thumbnails.default?.url,
    url: `https://www.youtube.com/watch?v=${id.videoId}`,
  }));
}
