import { loadYoutubeFromUrl, setYoutubeVolume, getYoutubeVolume } from "./playYoutube.js";
import { playTimerInteractionSound } from "./sound.js";
import { updateTimerDisplay, updateTimerViewAll } from "./timerView.js";
import { timerState, runExtendWorkSession, runPrimaryTimerAction } from "./timer.js";

const notToOpenDirectlySuggestion = document.getElementById("not-to-open-directly-suggestion");

const primaryTimerActionButton = document.getElementById("primary-timer-action-button");
const extendWorkSessionButton = document.getElementById("extend-work-session-button");
const pomodoroTimeDisplay = document.getElementById("pomodoro-time-display");
const menuToggleButton = document.getElementById("menu-toggle-button");
const pomodoroPhaseDisplay = document.getElementById("pomodoro-phase-display");
const pomodoroSessionCountDisplay = document.getElementById("pomodoro-session-count-display");

// サイドパネル系
const sideMenuPanel = document.getElementById("side-menu-panel");
const youtubePlayerWrapper = document.getElementById("youtube-player-wrapper");
const youtubeControlsWrapper = document.getElementById("youtube-controls-wrapper");
const youtubeVolumeInput = document.getElementById("youtube-volume-input");
const youtubeUrlInput = document.getElementById("youtube-url-input");
const youtubeUrlSubmitButton = document.getElementById("youtube-url-submit-button");

const DEBUG_TIME_STEP_SECONDS_SHORT = 10;
const DEBUG_TIME_STEP_SECONDS_LONG = 60;
const searchParams = new URLSearchParams(window.location.search);
const isDebugMode = searchParams.get("debug") === "true";

const timerElements = {
  primaryTimerActionButton,
  extendWorkSessionButton,
  pomodoroTimeDisplay,
  pomodoroPhaseDisplay,
  pomodoroSessionCountDisplay,
};

function handleDebugKeydown(event) {
  if (!isDebugMode) {
    return;
  }

  if (event.key === "ArrowUp") {
    timerState.remainingSeconds += DEBUG_TIME_STEP_SECONDS_SHORT;
  }

  if (event.key === "ArrowRight") {
    timerState.remainingSeconds += DEBUG_TIME_STEP_SECONDS_LONG;
  }

  if (event.key === "ArrowDown") {
    timerState.remainingSeconds = Math.max(
      1,
      timerState.remainingSeconds - DEBUG_TIME_STEP_SECONDS_SHORT,
    );
  }

  if (event.key === "ArrowLeft") {
    timerState.remainingSeconds = Math.max(
      1,
      timerState.remainingSeconds - DEBUG_TIME_STEP_SECONDS_LONG,
    );
  }

  updateTimerDisplay(timerElements, timerState);
}

/**
 * youtubePlayerのカバー表示を更新する関数
 * 作業セッション中はカバーを表示し、それ以外のときはカバーを非表示にする
 */
function updateYoutubePlayerCover() {
  if (timerState.phase === "working") {
    youtubePlayerWrapper.classList.add("is-covered");
  } else {
    youtubePlayerWrapper.classList.remove("is-covered");
  }
}

/**
 * メニューのトグルボタンがクリックされたときの処理
 */
function handleMenuToggleButtonClick() {
  menuToggleButton.classList.toggle("active");
  sideMenuPanel.classList.toggle("is-open");
}

/**
 * プライマリーアクションボタンがクリックされたときの処理
 */
function handlePrimaryActionButtonClick() {
  // 1秒ごとに呼ばれる関数とタイマーの終了後に呼ばれる変数を渡してタイマーの状態を更新
  runPrimaryTimerAction(
    () => {
      updateTimerDisplay(timerElements, timerState);
    },
    () => {
      updateTimerViewAll(timerElements, timerState);
      updateYoutubePlayerCover();
    },
  );
  playTimerInteractionSound();
  // タイマーではなくユーザーの操作によって状態が変わる場合に対応するためにビューを更新
  updateTimerViewAll(timerElements, timerState);
  updateYoutubePlayerCover();
}

/**
 * 作業時間を延長するボタンがクリックされたときの処理
 */
function handleExtendWorkSessionButtonClick() {
  const didExtend = runExtendWorkSession();

  if (!didExtend) {
    return;
  }

  updateTimerViewAll(timerElements, timerState);
  playTimerInteractionSound();
}

/**
 * YouTube動画のURL送信ボタンがクリックされたときの処理
 */
function handleLoadYoutubeVideoButtonClick() {
  const url = youtubeUrlInput.value;
  const trimmedUrl = url.trim();

  if (!trimmedUrl) {
    return;
  }

  const didLoadYoutube = loadYoutubeFromUrl(trimmedUrl);
  if (didLoadYoutube) {
    youtubePlayerWrapper.classList.remove("is-hidden");
    youtubeControlsWrapper.classList.remove("is-hidden");
  }
}

/**
 * YouTubeの音量のスライドバーが変更されたときの処理
 */
function handleYoutubeVolumeInputChange(event) {
  const volume = Number(event.target.value);
  setYoutubeVolume(volume);
}

document.addEventListener("DOMContentLoaded", () => {
  notToOpenDirectlySuggestion.style.display = "none";
});
document.addEventListener("keydown", handleDebugKeydown);
menuToggleButton.addEventListener("click", handleMenuToggleButtonClick);
primaryTimerActionButton.addEventListener("click", handlePrimaryActionButtonClick);
extendWorkSessionButton.addEventListener("click", handleExtendWorkSessionButtonClick);
youtubeUrlSubmitButton.addEventListener("click", handleLoadYoutubeVideoButtonClick);
youtubeVolumeInput.value = String(getYoutubeVolume());
youtubeVolumeInput.addEventListener("input", handleYoutubeVolumeInputChange);

updateTimerViewAll(timerElements, timerState);
