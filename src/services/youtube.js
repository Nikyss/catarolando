const API_KEY = import.meta.env.VITE_YOUTUBE_API_KEY;

export const searchVideo = async (query) => {
  const url = `https://www.googleapis.com/youtube/v3/search?part=snippet&type=video&q=${encodeURIComponent(query)}&key=${API_KEY}`;
  const data = await (await fetch(url)).json();

  if (data.items && data.items.length > 0) {
    const video = data.items[0];
    return {
      thumbnail:
        video.snippet.thumbnails.maxres?.url ||
        video.snippet.thumbnails.standard?.url ||
        video.snippet.thumbnails.high?.url ||
        video.snippet.thumbnails.medium?.url ||
        video.snippet.thumbnails.default.url,
      channelTitle: video.snippet.channelTitle,
      channelId: video.snippet.channelId,
    };
  }
  return { thumbnail: 'default-thumbnail-url.jpg', channelTitle: 'Unknown', channelId: '' };
};

export const getChannel = async (channelId) => {
  const url = `https://www.googleapis.com/youtube/v3/channels?part=snippet&id=${channelId}&key=${API_KEY}`;
  const data = await (await fetch(url)).json();

  if (data.items && data.items.length > 0) {
    return {
      channelImage:
        data.items[0].snippet.thumbnails.high?.url || data.items[0].snippet.thumbnails.default.url,
    };
  }
  return { channelImage: 'default-channel-image-url.jpg' };
};
