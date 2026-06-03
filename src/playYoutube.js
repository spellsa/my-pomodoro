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
      controls: 0,
      disablekb: 1,
      loop: 1,
    },
    events: {
      onReady: onPlayerReady,
      onStateChange: onPlayerStateChange,
    },
  });
}

function onPlayerReady(event) {
  // event.target.playVideo();
  player.loadVideoById("ecrLt45Rod0");
}

var done = false;
function onPlayerStateChange(event) {
  if (event.data == YT.PlayerState.PLAYING && !done) {
    setTimeout(stopVideo, 500);
    done = true;
  }
}

function loadYoutubeFromUrl(url) {
  const videoId = extractYoutubeVideoId(url);
  const playlistId = extractYoutubePlaylistId(url);

  if (playlistId) {
    loadYoutubePlaylistById(playlistId);
    return;
  }

  if (videoId) {
    loadYoutubeVideoById(videoId);
    return;
  }
}

function loadYoutubePlaylistById(playlistId) {}

function loadYoutubeVideoById(videoId) {
  player.loadVideoById(videoId);
}

function extractYoutubePlaylistId(url) {}

function extractYoutubeVideoId(youtubeUrl) {
  try {
    const url = new URL(youtubeUrl);

    let videoId = null;

    if (url.hostname === "youtu.be") {
      return url.pathname.slice(1);
    } else {
      videoId = url.searchParams.get("v");
    }
    return videoId;
  } catch (error) {
    console.error("Error extracting YouTube video ID:", error);
    return null;
  }
}

function stopVideo() {
  player.stopVideo();
}
