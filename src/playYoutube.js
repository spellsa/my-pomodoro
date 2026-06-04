let currentVolume = 50;

var tag = document.createElement("script");

tag.src = "https://www.youtube.com/iframe_api";
var firstScriptTag = document.getElementsByTagName("script")[0];
firstScriptTag.parentNode.insertBefore(tag, firstScriptTag);

var player;
function onYouTubeIframeAPIReady() {
  player = new YT.Player("youtubePlayer", {
    height: "250",
    width: "250",
    playerVars: {
      playsinline: 1,
      rel: 0,
      autoplay: 1,
      disablekb: 1,
      controls: 0,
      loop: 1,
    },
    events: {
      onReady: onPlayerReady,
      onStateChange: onPlayerStateChange,
    },
  });
}
window.onYouTubeIframeAPIReady = onYouTubeIframeAPIReady;

function onPlayerReady(event) {
  player.setVolume(currentVolume);
}

function onPlayerStateChange(event) {}

export function loadYoutubeFromUrl(url) {
  const videoId = extractYoutubeVideoId(url);
  const playlistId = extractYoutubePlaylistId(url);

  if (playlistId) {
    loadYoutubePlaylistById(playlistId);
    return true;
  }

  if (videoId) {
    loadYoutubeVideoById(videoId);
    return true;
  }

  return false;
}

export function setYoutubeVolume(volume) {
  currentVolume = volume;

  if (!player) {
    return;
  }

  player.setVolume(currentVolume);
}

export function getYoutubeVolume() {
  return currentVolume;
}

function loadYoutubePlaylistById(playlistId) {
  if (!player) {
    return;
  }

  player.loadPlaylist({
    listType: "playlist",
    list: playlistId,
  });
}

function loadYoutubeVideoById(videoId) {
  if (!player) {
    return;
  }

  player.loadVideoById(videoId);
}

function extractYoutubePlaylistId(youtubeUrl) {
  try {
    const url = new URL(youtubeUrl);

    return url.searchParams.get("list") || null;
  } catch (error) {
    console.error("Error extracting YouTube playlist ID:", error);
    return null;
  }
}

function extractYoutubeVideoId(youtubeUrl) {
  try {
    const url = new URL(youtubeUrl);
    const hostname = url.hostname.replace(/^www\./, "");

    if (hostname === "youtu.be") {
      return url.pathname.slice(1) || null;
    }

    if (hostname === "m.youtube.com" || hostname === "youtube.com") {
      return url.searchParams.get("v");
    }

    return null;
  } catch (error) {
    console.error("Error extracting YouTube video ID:", error);
    return null;
  }
}

function stopVideo() {
  player.stopVideo();
}
