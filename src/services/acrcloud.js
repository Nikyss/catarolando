import HmacSHA1 from 'crypto-js/hmac-sha1';
import Base64 from 'crypto-js/enc-base64';

const HOST = import.meta.env.VITE_ACR_HOST;
const ACCESS_KEY = import.meta.env.VITE_ACR_ACCESS_KEY;
const ACCESS_SECRET = import.meta.env.VITE_ACR_ACCESS_SECRET;
const ENDPOINT = '/v1/identify';
const MAX_RESULTS = 3;
// Abaixo disso o ACRCloud costuma estar chutando. Gravações de verdade ficam perto de 100.
const MIN_MUSIC_SCORE = 70;

const SUCCESS = 0;
const NO_RESULT = 1001;

function toSong(item, source) {
  return {
    title: item.title,
    artist: (item.artists ?? []).map((artist) => artist.name).join(', '),
    score: Number(item.score) || 0,
    source,
  };
}

// Lê os dois tipos de resposta: "music" (gravação tocando) e "humming" (alguém cantarolando).
export function parseResult(result) {
  const code = result?.status?.code;
  if (code === NO_RESULT) return [];
  if (code !== SUCCESS) throw new Error(`ACRCloud ${code}: ${result?.status?.msg}`);

  const byScore = (a, b) => b.score - a.score;
  const music = (result.metadata?.music ?? [])
    .map((item) => toSong(item, 'music'))
    .filter((song) => song.score >= MIN_MUSIC_SCORE)
    .sort(byScore);
  const humming = (result.metadata?.humming ?? []).map((item) => toSong(item, 'humming')).sort(byScore);

  const seen = new Set();
  return [...music, ...humming]
    .filter((song) => {
      const key = `${song.title}|${song.artist}`.toLowerCase();
      if (seen.has(key)) return false;
      seen.add(key);
      return true;
    })
    .slice(0, MAX_RESULTS);
}

export async function identifyMelody(sample) {
  const timestamp = Math.floor(Date.now() / 1000);
  const stringToSign = ['POST', ENDPOINT, ACCESS_KEY, 'audio', '1', timestamp].join('\n');

  const form = new FormData();
  form.append('sample', sample);
  form.append('access_key', ACCESS_KEY);
  form.append('data_type', 'audio');
  form.append('signature_version', '1');
  form.append('signature', Base64.stringify(HmacSHA1(stringToSign, ACCESS_SECRET)));
  form.append('sample_bytes', sample.size);
  form.append('timestamp', timestamp);

  const response = await fetch(`https://${HOST}${ENDPOINT}`, {
    method: 'POST',
    body: form,
    signal: AbortSignal.timeout(20000),
  });
  if (!response.ok) throw new Error(`ACRCloud HTTP ${response.status}`);
  return parseResult(await response.json());
}
