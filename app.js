// 現在時刻をフォーマットして表示
function formatClock(date) {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const day = String(date.getDate()).padStart(2, '0');
  const hours = String(date.getHours()).padStart(2, '0');
  const minutes = String(date.getMinutes()).padStart(2, '0');
  const seconds = String(date.getSeconds()).padStart(2, '0');
  return `${year}/${month}/${day} ${hours}:${minutes}:${seconds}`;
}

// 最終更新時刻をフォーマット
function formatUpdatedAt(dateString) {
  const date = new Date(dateString);
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const day = String(date.getDate()).padStart(2, '0');
  const hours = String(date.getHours()).padStart(2, '0');
  const minutes = String(date.getMinutes()).padStart(2, '0');
  return `${year}/${month}/${day} ${hours}:${minutes}`;
}

// 現在から発車時刻までの差分（分）を計算
function getMinutesUntil(timeString, now) {
  const [hours, minutes] = timeString.split(':').map(Number);
  const departure = new Date(now);
  departure.setHours(hours, minutes, 0, 0);
  const diff = (departure - now) / (1000 * 60);
  return Math.round(diff);
}

// 差分からカウントダウンテキストを生成
function getCountdownText(minutesDiff) {
  if (minutesDiff <= 0) {
    return { text: "まもなく", imminent: true };
  }
  if (minutesDiff === 1) {
    return { text: "あと1分", imminent: true };
  }
  return { text: `あと${minutesDiff}分`, imminent: false };
}

// 遅延テキストを生成
function getDelayText(delayMinutes) {
  if (delayMinutes > 0) {
    return `${delayMinutes}分遅れ`;
  }
  return null;
}

// 未来の発車情報を抽出して時刻順に並べ、先頭5件を返す
function getNextDepartures(data, now) {
  const future = data.departures.filter(item => {
    const [hours, minutes] = item.departureTime.split(':').map(Number);
    const departure = new Date(now);
    departure.setHours(hours, minutes, 0, 0);
    return departure >= now;
  });

  future.sort((a, b) => {
    return a.departureTime.localeCompare(b.departureTime);
  });

  return future.slice(0, 5);
}

// 発車情報をViewModelに変換
function toViewModel(item, index, now) {
  const minutesDiff = getMinutesUntil(item.departureTime, now);
  const countdown = getCountdownText(minutesDiff);
  const delayText = getDelayText(item.delayMinutes);

  return {
    index: index,
    departureTime: item.departureTime,
    destination: item.destination,
    routeName: item.routeName,
    stand: item.stand,
    countdownText: countdown.text,
    isImminent: countdown.imminent,
    delayText: delayText
  };
}

// 発車情報を描画
function renderDepartures(items) {
  const container = document.getElementById('departures');
  container.innerHTML = '';

  if (items.length === 0) {
    const emptyMsg = document.createElement('div');
    emptyMsg.className = 'no-departures';
    emptyMsg.textContent = 'しばらく発車予定はありません';
    container.appendChild(emptyMsg);
    return;
  }

  items.forEach((vm, i) => {
    const row = document.createElement('div');
    row.className = 'departure-row';
    if (i === 0) {
      row.classList.add('highlighted');
    }

    // 左: 発車時刻
    const timeEl = document.createElement('div');
    timeEl.className = 'departure-time';
    timeEl.textContent = vm.departureTime;
    row.appendChild(timeEl);

    // 中央: 行先・系統・乗り場
    const infoEl = document.createElement('div');
    infoEl.className = 'departure-info';

    const destEl = document.createElement('div');
    destEl.className = 'departure-destination';
    destEl.textContent = vm.destination;
    infoEl.appendChild(destEl);

    const routeEl = document.createElement('div');
    routeEl.className = 'departure-route';
    routeEl.textContent = vm.routeName;
    infoEl.appendChild(routeEl);

    const standEl = document.createElement('div');
    standEl.className = 'departure-stand';
    standEl.textContent = vm.stand;
    infoEl.appendChild(standEl);

    row.appendChild(infoEl);

    // 右: カウントダウン・遅延情報
    const rightEl = document.createElement('div');
    rightEl.className = 'departure-right';

    const countdownEl = document.createElement('div');
    countdownEl.className = 'departure-countdown';
    if (vm.isImminent) {
      countdownEl.classList.add('imminent');
    }
    countdownEl.textContent = vm.countdownText;
    rightEl.appendChild(countdownEl);

    if (vm.delayText) {
      const delayEl = document.createElement('div');
      delayEl.className = 'departure-delay';
      delayEl.textContent = vm.delayText;
      rightEl.appendChild(delayEl);
    }

    row.appendChild(rightEl);
    container.appendChild(row);
  });
}

// 画面全体を描画
function renderScreen(data) {
  const now = new Date();

  // ヘッダー更新
  document.getElementById('stop-name').textContent = data.stopName;
  document.getElementById('now-time').textContent = formatClock(now);
  document.getElementById('updated-at').textContent = `最終更新: ${formatUpdatedAt(data.updatedAt)}`;

  // 発車情報取得・描画
  const futureDepartures = getNextDepartures(data, now);
  const viewModels = futureDepartures.map((item, i) => toViewModel(item, i, now));
  renderDepartures(viewModels);
}

// 時計スタート
function startClock() {
  renderScreen(mockBusData);
  setInterval(() => {
    renderScreen(mockBusData);
  }, 1000);
}

// 起動
startClock();