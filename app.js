'use strict';

(() => {
  const byId = (id) => document.getElementById(id);
  const audio = byId('music-player');
  const list = byId('track-list');
  const panel = document.querySelector('.player-panel');
  const loadStatus = byId('load-status');
  const playbackStatus = byId('playback-status');
  const copyStatus = byId('copy-status');
  const retryLoad = byId('retry-load');
  const retryAudio = byId('retry-audio');
  const copyKo = byId('copy-ko');
  const copyEn = byId('copy-en');
  let tracks = [];
  let selectedIndex = -1;
  let copyTimer;
  let selectionVersion = 0;

  function setPlayback(message) {
    playbackStatus.textContent = message;
  }

  function updateTrackStates() {
    list.querySelectorAll('.track-button').forEach((button, index) => {
      const selected = index === selectedIndex;
      button.setAttribute('aria-pressed', String(selected));
      button.classList.toggle('is-playing', selected && !audio.paused && !audio.ended);
      const state = button.querySelector('.track-state');
      // These icons are decorative; the button's accessible name is set below.
      state.innerHTML = selected
        ? '<span class="playing-bars"><i></i><i></i><i></i></span>'
        : '<svg viewBox="0 0 20 20" fill="none"><path d="M7 4.5 15 10l-8 5.5z" fill="currentColor"/></svg>';
      button.setAttribute('aria-label', tracks[index].koreanTitle + ', ' + tracks[index].title + (selected ? ', 선택됨. 다시 재생' : ', 재생'));
    });
  }

  async function playSelected() {
    const version = selectionVersion;
    try {
      await audio.play();
      if (version !== selectionVersion) return;
      retryAudio.hidden = true;
    } catch (error) {
      if (version !== selectionVersion || error.name === 'AbortError') return;
      if (error.name === 'NotAllowedError') {
        setPlayback('브라우저가 재생을 보류했습니다. 오디오의 재생 버튼을 눌러 주세요.');
      } else {
        setPlayback('재생할 수 없습니다. 파일과 브라우저의 MP4 오디오 지원을 확인해 주세요.');
        retryAudio.hidden = false;
      }
      updateTrackStates();
    }
  }

  function selectTrack(index, shouldPlay) {
    if (!tracks[index]) return;
    const track = tracks[index];
    const changed = selectedIndex !== index;
    selectedIndex = index;
    if (changed) {
      selectionVersion += 1;
      audio.pause();
      panel.dataset.theme = track.color;
      byId('track-position').textContent = track.number + ' / ' + String(tracks.length).padStart(2, '0');
      byId('now-korean').textContent = track.koreanTitle;
      byId('now-title').textContent = track.title;
      byId('now-meta').textContent = track.genre + ' · ' + track.tempo;
      byId('now-description').textContent = track.description;
      byId('listen-for').textContent = track.listenFor;
      byId('prompt-ko').textContent = track.promptKo;
      byId('prompt-en').textContent = track.promptEn;
      audio.setAttribute('aria-label', track.koreanTitle + ' 오디오 재생');
      audio.src = track.file;
      audio.load();
      copyStatus.textContent = '';
      clearTimeout(copyTimer);
      copyKo.textContent = '복사';
      copyEn.textContent = '복사';
      retryAudio.hidden = true;
      setPlayback(shouldPlay ? '음악을 불러오고 있습니다.' : '준비 중입니다. 곡이나 오디오의 재생 버튼을 눌러 주세요.');
    } else if (shouldPlay && audio.ended) {
      audio.currentTime = 0;
    }
    copyKo.disabled = false;
    copyEn.disabled = false;
    updateTrackStates();
    if (shouldPlay) void playSelected();
  }

  function renderTracks() {
    list.replaceChildren();
    tracks.forEach((track, index) => {
      const item = document.createElement('li');
      const button = document.createElement('button');
      button.type = 'button';
      button.className = 'track-button';
      button.dataset.theme = track.color;
      button.setAttribute('aria-pressed', 'false');
      button.setAttribute('aria-controls', 'music-player');
      const number = document.createElement('span');
      number.className = 'track-number';
      number.textContent = track.number;
      number.setAttribute('aria-hidden', 'true');
      const text = document.createElement('span');
      text.className = 'track-text';
      const title = document.createElement('span');
      title.className = 'track-title';
      title.lang = 'en';
      title.textContent = track.title;
      const subtitle = document.createElement('span');
      subtitle.className = 'track-subtitle';
      subtitle.textContent = track.genre + ' · ' + track.tempo;
      const state = document.createElement('span');
      state.className = 'track-state';
      state.setAttribute('aria-hidden', 'true');
      text.append(title, subtitle);
      button.append(number, text, state);
      button.addEventListener('click', () => selectTrack(index, true));
      item.append(button);
      list.append(item);
    });
  }

  async function loadTracks() {
    retryLoad.hidden = true;
    list.setAttribute('aria-busy', 'true');
    loadStatus.textContent = '음악 목록을 불러오고 있습니다.';
    try {
      const response = await fetch('./tracks.json');
      if (!response.ok) throw new Error('목록 응답: ' + response.status);
      const data = await response.json();
      const fields = ['id', 'number', 'title', 'koreanTitle', 'genre', 'mood', 'tempo', 'color', 'file', 'description', 'listenFor', 'promptKo', 'promptEn'];
      if (!Array.isArray(data) || data.length !== 5 || !data.every((track) =>
        track && fields.every((key) => typeof track[key] === 'string' && track[key].trim()) &&
        track.file.startsWith('./') && /^[a-z0-9_]+[.]mp4$/i.test(track.file.slice(2))
      )) throw new Error('올바르지 않은 음악 목록');
      tracks = data;
      renderTracks();
      loadStatus.textContent = '';
      selectTrack(0, false);
    } catch (error) {
      loadStatus.textContent = '목록을 불러오지 못했습니다. 파일을 더블 클릭해 열었다면 README의 로컬 서버로 실행해 주세요. tracks.json이 같은 폴더에 있는지도 확인해 주세요.';
      byId('now-title').textContent = '음악 목록을 확인해 주세요';
      byId('now-description').textContent = '목록을 다시 불러오면 음악과 프롬프트를 이용할 수 있습니다.';
      setPlayback('음악 목록을 불러올 수 없습니다.');
      retryLoad.hidden = false;
      console.warn('겨울 음악 목록 로드 실패:', error.message);
    } finally {
      list.setAttribute('aria-busy', 'false');
    }
  }

  function fallbackCopy(text) {
    const previousFocus = document.activeElement;
    const selection = window.getSelection();
    const ranges = selection ? Array.from({ length: selection.rangeCount }, (_, i) => selection.getRangeAt(i).cloneRange()) : [];
    const input = document.createElement('textarea');
    input.value = text;
    input.className = 'clipboard-fallback';
    input.setAttribute('readonly', '');
    input.setAttribute('aria-label', '복사할 프롬프트');
    document.body.append(input);
    let copied = false;
    try {
      input.focus({ preventScroll: true });
      input.select();
      input.setSelectionRange(0, text.length);
      copied = document.execCommand('copy');
    } finally {
      input.remove();
      if (previousFocus && typeof previousFocus.focus === 'function') previousFocus.focus({ preventScroll: true });
      if (selection) {
        selection.removeAllRanges();
        ranges.forEach((range) => selection.addRange(range));
      }
    }
    if (!copied) throw new Error('복사 기능을 사용할 수 없습니다.');
  }

  async function copyPrompt(language) {
    if (selectedIndex < 0) return;
    const text = language === 'ko' ? tracks[selectedIndex].promptKo : tracks[selectedIndex].promptEn;
    const label = language === 'ko' ? '한국어' : '영어';
    const button = language === 'ko' ? copyKo : copyEn;
    const version = selectionVersion;
    clearTimeout(copyTimer);
    copyStatus.textContent = '';
    try {
      let copied = false;
      if (navigator.clipboard && window.isSecureContext) {
        try {
          await navigator.clipboard.writeText(text);
          copied = true;
        } catch (_) {
          // Some browsers deny the modern clipboard API but allow local copy.
        }
      }
      if (!copied) fallbackCopy(text);
      if (version !== selectionVersion) return;
      button.textContent = '복사 완료';
      copyStatus.textContent = label + ' 프롬프트를 복사했습니다.';
      copyTimer = setTimeout(() => {
        copyKo.textContent = '복사';
        copyEn.textContent = '복사';
      }, 2400);
    } catch (_) {
      copyStatus.textContent = '자동 복사가 제한되었습니다. ' + label + ' 프롬프트 본문을 선택해 직접 복사해 주세요.';
    }
  }

  audio.addEventListener('loadstart', () => {
    if (selectedIndex >= 0) setPlayback('음악을 불러오고 있습니다.');
  });
  audio.addEventListener('loadedmetadata', () => {
    if (audio.paused && !audio.error) setPlayback('재생 준비가 되었습니다. 곡이나 오디오의 재생 버튼을 눌러 주세요.');
  });
  audio.addEventListener('playing', () => {
    setPlayback('재생 중 · ' + tracks[selectedIndex].koreanTitle);
    retryAudio.hidden = true;
    updateTrackStates();
  });
  audio.addEventListener('pause', () => {
    if (selectedIndex >= 0 && !audio.ended && !audio.error) setPlayback('일시 정지 · 재생 버튼을 눌러 이어 들어 보세요.');
    updateTrackStates();
  });
  audio.addEventListener('waiting', () => {
    if (!audio.paused) setPlayback('음악을 버퍼링하고 있습니다. 잠시만 기다려 주세요.');
  });
  audio.addEventListener('stalled', () => {
    if (!audio.paused) setPlayback('파일을 기다리고 있습니다. 연결 상태를 확인해 주세요.');
  });
  audio.addEventListener('ended', () => {
    setPlayback('한 곡을 모두 들었습니다. 다른 겨울의 소리도 골라 보세요.');
    updateTrackStates();
  });
  audio.addEventListener('error', () => {
    if (selectedIndex < 0) return;
    const code = audio.error ? audio.error.code : 0;
    const messages = {
      1: '재생이 중단되었습니다. 다시 불러오기를 눌러 주세요.',
      2: '음원 파일을 불러오지 못했습니다. 연결 상태와 파일 경로를 확인해 주세요.',
      3: '음원을 해석하지 못했습니다. 다른 브라우저에서 MP4 오디오 지원을 확인해 주세요.',
      4: '파일을 찾을 수 없거나 MP4 오디오를 지원하지 않습니다. 파일과 브라우저를 확인해 주세요.'
    };
    setPlayback(messages[code] || '음원을 재생할 수 없습니다. 파일과 브라우저를 확인해 주세요.');
    retryAudio.hidden = false;
    updateTrackStates();
  });
  retryAudio.addEventListener('click', () => {
    if (selectedIndex < 0) return;
    selectionVersion += 1;
    retryAudio.hidden = true;
    audio.src = tracks[selectedIndex].file;
    audio.load();
    setPlayback('음악을 다시 불러오고 있습니다.');
    void playSelected();
  });
  retryLoad.addEventListener('click', loadTracks);
  copyKo.addEventListener('click', () => void copyPrompt('ko'));
  copyEn.addEventListener('click', () => void copyPrompt('en'));
  void loadTracks();
})();
