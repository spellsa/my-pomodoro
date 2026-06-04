const timerPhaseViewSettings = {
  idle: {
    primaryButtonText: "スタート",
    displayText: "ポモドーロタイマーを開始しましょう！",
    canExtendWorkSession: false,
  },
  working: {
    primaryButtonText: "ストップ",
    displayText: "作業中",
    canExtendWorkSession: true,
  },
  paused: {
    primaryButtonText: "再開",
    displayText: "一時停止中",
    canExtendWorkSession: false,
  },
  onShortBreak: {
    primaryButtonText: "休憩をスキップ",
    displayText: "短い休憩中",
    canExtendWorkSession: false,
  },
  onLongBreak: {
    primaryButtonText: "休憩をスキップ",
    displayText: "長い休憩中",
    canExtendWorkSession: false,
  },
};

/**
 * タイマーの状態に応じてビューを更新する関数
 * @param {Object} elements - タイマービューのDOM要素をまとめたオブジェクト
 * @param {Object} timerState - タイマーの現在の状態を表すオブジェクト
 */
export function updateTimerViewAll(elements, timerState) {
  updateTimerControls(elements, timerState);
  updateTimerDisplay(elements, timerState);
  updateTimerPhaseDisplay(elements, timerState);
  updatePomodoroSessionCountDisplay(elements, timerState);
}

/**
 * タイマーの残り時間表示を更新する関数
 */
export function updateTimerDisplay(elements, timerState) {
  elements.pomodoroTimeDisplay.textContent = formatSecondsToTimeText(timerState.remainingSeconds);
}

/**
 * タイマーの状態に応じてコントロールボタン状態を更新する関数
 */
function updateTimerControls(elements, timerState) {
  const currentPhase = timerState.phase;
  const currentPhaseSettings = timerPhaseViewSettings[currentPhase];

  const canExtendWorkSession =
    currentPhaseSettings.canExtendWorkSession && !timerState.hasUsedWorkSessionExtension;

  elements.primaryTimerActionButton.textContent = currentPhaseSettings.primaryButtonText;
  elements.extendWorkSessionButton.disabled = !canExtendWorkSession;
}

function updateTimerPhaseDisplay(elements, timerState) {
  const currentPhase = timerState.phase;
  const currentPhaseSettings = timerPhaseViewSettings[currentPhase];

  elements.pomodoroPhaseDisplay.textContent = currentPhaseSettings.displayText;
}

function updatePomodoroSessionCountDisplay(elements, timerState) {
  const displayCount =
    timerState.currentWorkSessionCount === 0 ? 1 : timerState.currentWorkSessionCount;
  elements.pomodoroSessionCountDisplay.textContent = `現在: ${displayCount} ポモドーロ`;
}

/**
 * 秒数を「MM:SS」形式のテキストに変換する関数
 */
function formatSecondsToTimeText(seconds) {
  const minutes = Math.floor(seconds / 60);
  const remainingSeconds = seconds % 60;

  const formattedText = `${String(minutes).padStart(2, "0")}:${String(remainingSeconds).padStart(2, "0")}`;
  return formattedText;
}
