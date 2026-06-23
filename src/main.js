// Reset scroll restoration on load
if ('scrollRestoration' in history) {
  history.scrollRestoration = 'manual';
}
window.scrollTo(0, 0);

// ─────────────────────────────────────────────────────────────────────────────
// DOM Element References
// ─────────────────────────────────────────────────────────────────────────────
var viewerContainer = document.getElementById('image-viewer-container');
var imgHuman = document.getElementById('img-human');
var imgRobot = document.getElementById('img-robot');
var robotWrapper = document.getElementById('robot-wrapper');
var scannerRing = document.getElementById('scanner-ring-elem');
var coordsDisplay = document.getElementById('coords-display');
var soundToggle = document.getElementById('sound-toggle');
var waveformVisualizer = document.getElementById('waveform-visualizer');
var navLinks = document.querySelectorAll('.nav-link');
var introGate = document.getElementById('intro-gate');
var introEntry = document.getElementById('intro-entry');
var btnInitiate = document.getElementById('btn-initiate');

// ─────────────────────────────────────────────────────────────────────────────
// Interactive Image Scanner Configuration & Event Handlers
// ─────────────────────────────────────────────────────────────────────────────
var mousePos = { x: 0, y: 0 };
var lerpedPos = { x: 0, y: 0 };
var scannerRadius = { current: 0, target: 0 };
var maxRadius = 120; // 120px radius
var lerpFactor = 0.08;
var isMouseInside = false;
var mouseSpeed = 0;
var lastMousePos = { x: 0, y: 0 };
var isAnimationRunning = false;

// Alignment variables to map robot image perfectly underneath the human image
var translatePercentX = (5 / 940) * 100;    // 0.5319%
var translatePercentY = (11 / 788) * 100;   // 1.3959%
var scaleFactor = 0.901;
var clipOffsetBottom = (39 / 788) * 100;    // 4.9492%

if (imgRobot) {
  imgRobot.style.transform = `translate(${translatePercentX}%, ${translatePercentY}%) scale(${scaleFactor})`;
}
if (imgHuman) {
  imgHuman.style.clipPath = `inset(0% 0% ${clipOffsetBottom}% 0%)`;
  imgHuman.style.webkitClipPath = `inset(0% 0% ${clipOffsetBottom}% 0%)`;
}

var viewerRect = null;
function updateViewerRect() {
  if (viewerContainer) {
    viewerRect = viewerContainer.getBoundingClientRect();
  }
}
updateViewerRect();
window.addEventListener('resize', updateViewerRect);
window.addEventListener('scroll', updateViewerRect, { passive: true });

function updateMouseCoordinates(clientX, clientY) {
  if (!viewerRect) updateViewerRect();
  mousePos.x = clientX - viewerRect.left;
  mousePos.y = clientY - viewerRect.top;
}

if (viewerContainer) {
  viewerContainer.addEventListener('mousemove', (e) => {
    isMouseInside = true;
    scannerRadius.target = maxRadius;
    updateMouseCoordinates(e.clientX, e.clientY);
    let dx = mousePos.x - lastMousePos.x;
    let dy = mousePos.y - lastMousePos.y;
    mouseSpeed = Math.sqrt(dx * dx + dy * dy);
    lastMousePos = { x: mousePos.x, y: mousePos.y };
    triggerScannerLoop();
  });

  viewerContainer.addEventListener('mouseenter', (e) => {
    isMouseInside = true;
    updateViewerRect();
    scannerRadius.target = maxRadius;
    updateMouseCoordinates(e.clientX, e.clientY);
    lerpedPos.x = mousePos.x;
    lerpedPos.y = mousePos.y;
    triggerScannerLoop();
  });

  viewerContainer.addEventListener('mouseleave', () => {
    isMouseInside = false;
    scannerRadius.target = 0;
    mouseSpeed = 0;
  });

  viewerContainer.addEventListener('touchmove', (e) => {
    if (e.touches.length > 0) {
      e.preventDefault();
      isMouseInside = true;
      scannerRadius.target = maxRadius;
      updateMouseCoordinates(e.touches[0].clientX, e.touches[0].clientY);
      let dx = mousePos.x - lastMousePos.x;
      let dy = mousePos.y - lastMousePos.y;
      mouseSpeed = Math.sqrt(dx * dx + dy * dy);
      lastMousePos = { x: mousePos.x, y: mousePos.y };
      triggerScannerLoop();
    }
  }, { passive: false });

  viewerContainer.addEventListener('touchstart', (e) => {
    if (e.touches.length > 0) {
      e.preventDefault();
      isMouseInside = true;
      updateViewerRect();
      scannerRadius.target = maxRadius;
      updateMouseCoordinates(e.touches[0].clientX, e.touches[0].clientY);
      lerpedPos.x = mousePos.x;
      lerpedPos.y = mousePos.y;
      triggerScannerLoop();
    }
  }, { passive: false });

  viewerContainer.addEventListener('touchend', () => {
    isMouseInside = false;
    scannerRadius.target = 0;
    mouseSpeed = 0;
  });
}

function triggerScannerLoop() {
  if (!isAnimationRunning) {
    isAnimationRunning = true;
    runScannerLoop();
  }
}

function runScannerLoop() {
  let isMobile = window.innerWidth <= 600;
  let factor = isMobile ? 1 : lerpFactor;
  let radiusFactor = isMobile ? 0.22 : lerpFactor;

  lerpedPos.x += (mousePos.x - lerpedPos.x) * factor;
  lerpedPos.y += (mousePos.y - lerpedPos.y) * factor;
  scannerRadius.current += (scannerRadius.target - scannerRadius.current) * radiusFactor;

  let clipPathString = `circle(${scannerRadius.current}px at ${lerpedPos.x}px ${lerpedPos.y}px)`;
  if (robotWrapper) {
    robotWrapper.style.clipPath = clipPathString;
    robotWrapper.style.webkitClipPath = clipPathString;
  }

  if (scannerRadius.current > 1) {
    if (scannerRing) {
      scannerRing.style.display = 'block';
      let scale = scannerRadius.current / maxRadius;
      let tx = lerpedPos.x - 120; // offset half of 240px width
      let ty = lerpedPos.y - 120;
      scannerRing.style.transform = `translate3d(${tx}px, ${ty}px, 0) scale(${scale})`;
    }
  } else {
    if (scannerRing) scannerRing.style.display = 'none';
  }

  if (coordsDisplay) {
    if (isMouseInside && scannerRadius.current > 1) {
      coordsDisplay.textContent = `SYS.COORD: X: ${Math.round(lerpedPos.x).toString().padStart(3, '0')} | Y: ${Math.round(lerpedPos.y).toString().padStart(3, '0')}`;
    } else {
      coordsDisplay.textContent = `SYS.COORD: STANDBY`;
    }
  }

  // Perspective 3D Tilt Effect on mousemove
  if (!isMobile && isMouseInside) {
    if (!viewerRect) updateViewerRect();
    let centerX = viewerRect.width / 2;
    let centerY = viewerRect.height / 2;
    let rotX = (mousePos.y - centerY) / centerY * 6; // max 6 degrees tilt
    let rotY = (mousePos.x - centerX) / centerX * -6;
    viewerContainer.style.transform = `perspective(1000px) rotateX(${rotX}deg) rotateY(${rotY}deg)`;
  } else {
    if (viewerContainer) viewerContainer.style.transform = 'none';
  }

  if (isMouseInside || scannerRadius.current > 0.1) {
    requestAnimationFrame(runScannerLoop);
  } else {
    isAnimationRunning = false;
    if (robotWrapper) {
      robotWrapper.style.clipPath = 'circle(0px at 0px 0px)';
      robotWrapper.style.webkitClipPath = 'circle(0px at 0px 0px)';
    }
    if (scannerRing) scannerRing.style.display = 'none';
    if (coordsDisplay) coordsDisplay.textContent = 'SYS.COORD: STANDBY';
  }
}
runScannerLoop();

// ─────────────────────────────────────────────────────────────────────────────
// Intro Audio and Pre-decoding Logic
// ─────────────────────────────────────────────────────────────────────────────
var introAudioContext = null;
var isSoundPlaying = false;
var introDuration = 9;
var decodedIntroBuffer = null;
var introHTMLAudio = new Audio('/intro.mp3');
introHTMLAudio.crossOrigin = 'anonymous';

async function predecodeIntroAudio() {
  try {
    let res = await fetch('/intro.mp3');
    if (!res.ok) throw new Error(`HTTP error! status: ${res.status}`);
    let arrayBuf = await res.arrayBuffer();
    let ctx = new (window.AudioContext || window.webkitAudioContext)();
    ctx.decodeAudioData(arrayBuf, (buffer) => {
      decodedIntroBuffer = buffer;
      introDuration = buffer.duration;
      console.log('Intro audio pre-decoded. Duration:', introDuration);
      ctx.close();
    }, (err) => {
      console.error('Background decodeAudioData failed:', err);
      ctx.close();
    });
  } catch (err) {
    console.error('Failed to prefetch/decode intro audio:', err);
  }
}
predecodeIntroAudio();

function ensureAudioContext() {
  if (!introAudioContext) {
    introAudioContext = new (window.AudioContext || window.webkitAudioContext)();
  }
}

function enablePrimaryAudio() {
  ensureAudioContext();
  if (introAudioContext && introAudioContext.state === 'suspended') {
    introAudioContext.resume();
  }
  isSoundPlaying = true;
  if (soundToggle) {
    soundToggle.classList.add('playing');
    let txt = soundToggle.querySelector('.sound-text');
    if (txt) txt.textContent = 'AUDIO: ON';
  }
}

function disablePrimaryAudio() {
  isSoundPlaying = false;
  if (soundToggle) {
    soundToggle.classList.remove('playing');
    let txt = soundToggle.querySelector('.sound-text');
    if (txt) txt.textContent = 'AUDIO: OFF';
  }
}

if (soundToggle) {
  soundToggle.addEventListener('click', () => {
    if (isSoundPlaying) {
      disablePrimaryAudio();
    } else {
      enablePrimaryAudio();
      triggerSoundBeep(600, 0.1);
    }
  });
}

function triggerSoundBeep(freq, duration) {
  if (!isSoundPlaying || !introAudioContext) return;
  let osc = introAudioContext.createOscillator();
  let gain = introAudioContext.createGain();
  osc.type = 'sine';
  osc.frequency.setValueAtTime(freq, introAudioContext.currentTime);
  gain.gain.setValueAtTime(0.12, introAudioContext.currentTime);
  gain.gain.exponentialRampToValueAtTime(0.001, introAudioContext.currentTime + duration);
  osc.connect(gain);
  gain.connect(introAudioContext.destination);
  osc.start();
  osc.stop(introAudioContext.currentTime + duration);
}

navLinks.forEach(link => {
  link.addEventListener('click', () => {
    triggerSoundBeep(1400, 0.15);
    navLinks.forEach(l => l.classList.remove('active'));
    link.classList.add('active');
  });
});

// ─────────────────────────────────────────────────────────────────────────────
// Waveform Visualizer Animation (Placeholder support)
// ─────────────────────────────────────────────────────────────────────────────
var waveBarCount = 40;
var waveBars = [];
function initWaveformVisualizer() {
  if (waveformVisualizer) {
    waveformVisualizer.innerHTML = '';
    for (let i = 0; i < waveBarCount; i++) {
      let bar = document.createElement('div');
      bar.classList.add('wave-bar');
      waveformVisualizer.appendChild(bar);
      waveBars.push(bar);
    }
  }
}
initWaveformVisualizer();

function animateWaveform() {
  if (waveformVisualizer) {
    waveBars.forEach((bar, index) => {
      let h = 4;
      if (isSoundPlaying) {
        let timeFactor = Date.now() * 0.004;
        let speedFactor = isMouseInside ? (1 + mouseSpeed * 0.05) : 1;
        let s1 = Math.sin(index * 0.3 + timeFactor * speedFactor) * 10;
        let s2 = Math.cos(index * 0.1 - timeFactor * 1.5 * speedFactor) * 8;
        h = Math.max(4, 12 + s1 + s2);
        bar.classList.add('animating');
      } else {
        let timeFactor = Date.now() * 0.001;
        h = Math.max(4, 6 + Math.sin(index * 0.25 + timeFactor) * 3);
        bar.classList.remove('animating');
      }
      bar.style.height = `${h}px`;
    });
    setTimeout(animateWaveform, 50);
  }
}
animateWaveform();

// ─────────────────────────────────────────────────────────────────────────────
// Intro Screen Initiation & Animations
// ─────────────────────────────────────────────────────────────────────────────
var isIntroActive = true;
var audioTimeout = null;
var WebAudioSource = null;
var WebAudioAnalyser = null;
var introRafId = null;

async function playWebAudioIntro(ctx, callback) {
  try {
    if (decodedIntroBuffer) {
      console.log('Using pre-decoded audio buffer.');
      WebAudioSource = ctx.createBufferSource();
      WebAudioSource.buffer = decodedIntroBuffer;
      WebAudioAnalyser = ctx.createAnalyser();
      WebAudioAnalyser.fftSize = 64;
      WebAudioSource.connect(WebAudioAnalyser);
      WebAudioAnalyser.connect(ctx.destination);
      WebAudioSource.start(0);
      WebAudioSource.onended = () => { callback(); };
      audioTimeout = setTimeout(callback, (introDuration + 0.2) * 1000);
    } else {
      console.log('Audio buffer not pre-decoded yet. Fetching and decoding dynamically...');
      let res = await fetch('/intro.mp3');
      if (!res.ok) throw new Error(`HTTP ${res.status}`);
      let arrayBuf = await res.arrayBuffer();
      let decoded = await ctx.decodeAudioData(arrayBuf);
      introDuration = decoded.duration;
      WebAudioSource = ctx.createBufferSource();
      WebAudioSource.buffer = decoded;
      WebAudioAnalyser = ctx.createAnalyser();
      WebAudioAnalyser.fftSize = 64;
      WebAudioSource.connect(WebAudioAnalyser);
      WebAudioAnalyser.connect(ctx.destination);
      WebAudioSource.start(0);
      WebAudioSource.onended = () => { callback(); };
      audioTimeout = setTimeout(callback, (introDuration + 0.2) * 1000);
    }
  } catch (err) {
    console.warn('Web Audio playback failed, falling back to HTML5 Audio:', err);
    playHTMLAudioIntro(callback);
  }
}

function playHTMLAudioIntro(callback) {
  introHTMLAudio.currentTime = 0;
  introHTMLAudio.play().then(() => {
    if (introHTMLAudio.duration && !isNaN(introHTMLAudio.duration)) {
      introDuration = introHTMLAudio.duration;
    }
  }).catch(err => {
    console.warn('HTML5 audio playback failed:', err);
    callback();
  });
  introHTMLAudio.onended = () => {
    callback();
  };
  let dur = (introHTMLAudio.duration && !isNaN(introHTMLAudio.duration)) ? introHTMLAudio.duration : 9;
  audioTimeout = setTimeout(callback, (dur + 0.2) * 1000);
}

var shakeCoords = { x: 0, y: 0, targetX: 0, targetY: 0 };
var logoScale = { current: 1 };
var lastShakeTime = 0;
var introStartTime = 0;

function runIntroAnimationLoop() {
  if (!isIntroActive) return;
  introRafId = requestAnimationFrame(runIntroAnimationLoop);

  let logoContainer = document.querySelector('.intro-logo-container');
  let mainLogo = document.querySelector('.logo-main');
  let now = Date.now();
  let elapsed = (now - introStartTime) / 1000;
  let isNearEnd = elapsed >= introDuration - 5.1;
  let isEnded = elapsed >= introDuration - 3.9;
  let isMobile = window.innerWidth <= 600;
  let bassFactor = 0;
  let avgFactor = 0;

  if (isNearEnd) {
    if (introGate && !introGate.classList.contains('draw-lines')) {
      introGate.classList.add('draw-lines');
    }
    shakeCoords.targetX = 0;
    shakeCoords.targetY = 0;
    lastShakeTime = Infinity;
  } else if (isMobile) {
    if (now - lastShakeTime > 300) {
      let shakeVal = Math.sin(elapsed * 2.5 * Math.PI) > 0.4 ? 4 : 1;
      shakeCoords.targetX = (Math.random() - 0.5) * shakeVal;
      shakeCoords.targetY = (Math.random() - 0.5) * shakeVal;
      lastShakeTime = now;
    }
  } else if (WebAudioAnalyser) {
    let bins = WebAudioAnalyser.frequencyBinCount;
    let data = new Uint8Array(bins);
    WebAudioAnalyser.getByteFrequencyData(data);
    let sum = 0;
    for (let i = 0; i < bins; i++) {
      sum += data[i];
    }
    avgFactor = sum / bins;
    bassFactor = (data[0] + data[1] + data[2] + data[3]) / 4 / 255;
    let avgNormalized = avgFactor / 255;

    if (bassFactor > 0.72 && now - lastShakeTime > 320) {
      shakeCoords.targetX = (Math.random() - 0.5) * 95;
      shakeCoords.targetY = (Math.random() - 0.5) * 95;
      lastShakeTime = now;
    } else if (now - lastShakeTime > 1200) {
      shakeCoords.targetX = (Math.random() - 0.5) * 30;
      shakeCoords.targetY = (Math.random() - 0.5) * 30;
      lastShakeTime = now;
    }
  }

  if (isEnded) {
    if (introGate && !introGate.classList.contains('outro-active')) {
      introGate.classList.add('outro-active');
    }
  }

  let ease = isNearEnd ? 0.35 : (isMobile ? 0.04 : 0.06 + bassFactor * 0.08);
  shakeCoords.x += (shakeCoords.targetX - shakeCoords.x) * ease;
  shakeCoords.y += (shakeCoords.targetY - shakeCoords.y) * ease;

  let targetScale = isEnded ? 0 : (isMobile ? 1 + (Math.sin(elapsed * 2.5 * Math.PI) > 0.6 ? 0.06 : 0) : 1 + bassFactor * 0.28 + avgFactor / 255 * 0.12);
  let scaleSpeed = isEnded ? 0.05 : (isMobile ? 0.12 : 0.14);
  logoScale.current += (targetScale - logoScale.current) * scaleSpeed;

  if (logoContainer) {
    logoContainer.style.transform = `translate3d(${shakeCoords.x}px, ${shakeCoords.y}px, 0) scale(${logoScale.current})`;
  }

  if (mainLogo) {
    let opacity = isEnded ? 0 : 1;
    if (!isMobile && !isEnded && bassFactor > 0.6 && Math.random() > 0.35) {
      opacity = Math.random() > 0.5 ? 0.1 : 0.4 + Math.random() * 0.6; // Glitch overlay opacity
    }
    if (isEnded) {
      let currentOpacity = parseFloat(mainLogo.style.opacity || 1);
      mainLogo.style.opacity = Math.max(0, currentOpacity - 0.02);
    } else {
      mainLogo.style.opacity = opacity;
    }
  }
}

function handleIntroCompletion() {
  if (isIntroActive) {
    isIntroActive = false;
    if (WebAudioSource) {
      try { WebAudioSource.stop(); } catch {}
    }
    introHTMLAudio.pause();
    introHTMLAudio.currentTime = 0;
    clearTimeout(audioTimeout);
    cancelAnimationFrame(introRafId);
    document.body.classList.remove('intro-active');
    if (introGate) {
      introGate.classList.add('fade-out');
      setTimeout(() => {
        introGate.style.display = 'none';
      }, 1200);
    }
  }
}

var isInitiated = false;
var initiateIntro = async () => {
  if (introEntry) introEntry.style.display = 'none';
  if (!isInitiated) {
    isInitiated = true;
    introStartTime = Date.now();
    runIntroAnimationLoop();

    if (window.innerWidth <= 600) {
      console.log('Mobile phone detected. Playing via standard HTML5 Audio to avoid Web Audio API bugs.');
      playHTMLAudioIntro(handleIntroCompletion);
    } else {
      try {
        ensureAudioContext();
        if (introAudioContext && introAudioContext.state === 'suspended') {
          introAudioContext.resume();
        }
        if (navigator.audioSession) {
          try {
            navigator.audioSession.type = 'playback';
          } catch (err) {
            console.warn('Could not set audio session category:', err);
          }
        }
        playWebAudioIntro(introAudioContext, handleIntroCompletion);
      } catch (err) {
        console.error('Audio initialization failed, falling back to HTML5 audio:', err);
        playHTMLAudioIntro(handleIntroCompletion);
      }
    }
  }
};

if (btnInitiate) {
  btnInitiate.addEventListener('click', initiateIntro);
  btnInitiate.addEventListener('touchstart', (e) => {
    e.preventDefault();
    initiateIntro();
  }, { passive: false });
}

// ─────────────────────────────────────────────────────────────────────────────
// Neumorphic Audio Player System (Web Audio DSP Integration)
// ─────────────────────────────────────────────────────────────────────────────
var tracks = [
  {
    "title": "Đi Cùng Em",
    "artist": "DJ VANZI Remix",
    "src": "/music/ĐI-CÙNG-EM-DJ-VANZI.mp3",
    "cover": "/images/friends-stage.jpg",
    "duration": "02:49",
    "genre": "Tech House",
    "id": 1
  },
  {
    "title": "Đưa Em Về",
    "artist": "DJ VANZI",
    "src": "/music/DUA EM VE - VANZI.mp3",
    "cover": "/images/friends-booth-2.jpg",
    "duration": "02:49",
    "genre": "Dance Remix",
    "id": 13
  },
  {
    "title": "Dạo Bước Hồng Kông",
    "artist": "DJ VANZI",
    "src": "/music/DAO BUOC HONG KONG - VANZI.mp3",
    "cover": "/images/penthouse-portrait.jpg",
    "duration": "01:20",
    "genre": "House",
    "id": 12
  },
  {
    "title": "À Thì",
    "artist": "DJ VANZI",
    "src": "/music/À THÌ - DJ VANZI.mp3",
    "cover": "/gallery/IMG_9569.jpg",
    "duration": "02:59",
    "genre": "Hard Dance",
    "id": 2
  },
  {
    "title": "Ước Gì",
    "artist": "DJ VANZI Remix",
    "src": "/music/ƯỚC-GÌ-DJ-VANZI.mp3",
    "cover": "/images/performance-close.jpg",
    "duration": "02:38",
    "genre": "Tech House",
    "id": 3
  },
  {
    "title": "Love Story",
    "artist": "DJ VANZI Remix",
    "src": "/music/LOVE-STORY-DJ-VANZI.mp3",
    "cover": "/gallery/IMG_9312.jpg",
    "duration": "02:06",
    "genre": "Electro House",
    "id": 4
  },
  {
    "title": "Vũ Điệu Hoang Dã",
    "artist": "DJ VANZI Remix",
    "src": "/music/VŨ-ĐIỆU-HOANG-DÃ-DJ-VANZI.mp3",
    "cover": "/images/kaizen-club.jpg",
    "duration": "03:58",
    "genre": "Vinahouse",
    "id": 5
  },
  {
    "title": "Yêu Đời",
    "artist": "MTV x DJ VANZI",
    "src": "/music/YEU DOI MTV - DJ VANZI .mp3",
    "cover": "/images/balenciaga-blue.jpg",
    "duration": "02:39",
    "genre": "Electro Pop",
    "id": 6
  },
  {
    "title": "What Makes You Beautiful",
    "artist": "DJ VANZI Remix",
    "src": "/music/WHAT IS MAKE YOU BEAUTIFUL.mp3",
    "cover": "/images/f1-racer.jpg",
    "duration": "03:09",
    "genre": "Club Remix",
    "id": 7
  },
  {
    "title": "APT.",
    "artist": "BLACKPINK x DJ VANZI",
    "src": "/music/APT-BLACKPINK-DJ-VANZI.mp3",
    "cover": "/gallery/anh vanzi 12.jpg",
    "duration": "02:40",
    "genre": "Vinahouse",
    "id": 8
  },
  {
    "title": "Run To You",
    "artist": "DJ VANZI Remix",
    "src": "/music/RUN-TO-YOU-DJ-VANZI.mp3",
    "cover": "/gallery/2959F730-64B7-41BD-8620-E6D494362380.jpg",
    "duration": "02:58",
    "genre": "House",
    "id": 9
  },
  {
    "title": "Đừng Hỏi Em Ổn Không",
    "artist": "DJ VANZI Remix",
    "src": "/music/ĐỪNG-HỎI-EM-ỔN-KHÔNG-DJ-VANZI.mp3",
    "cover": "/images/friends-booth-1.jpg",
    "duration": "02:52",
    "genre": "Dance Remix",
    "id": 10
  },
  {
    "title": "50 Năm Về Sau",
    "artist": "DJ VANZI Remix",
    "src": "/music/50-NĂM-VỀ-SAU-DJ-VANZI.mp3",
    "cover": "/gallery/vanzi f1 edit.jpg",
    "duration": "02:38",
    "genre": "Tech House",
    "id": 11
  },
  {
    "title": "Đừng Làm Trái Tim Anh Đau",
    "artist": "DJ VANZI",
    "src": "/music/DUNG LAM TRAI TIM ANH DAU - VANZI.mp3",
    "cover": "/images/club-stage.jpg",
    "duration": "01:29",
    "genre": "Vinahouse",
    "id": 14
  },
  {
    "title": "Em Không Quay Về",
    "artist": "DJ VANZI",
    "src": "/music/EM KHONG QUAY VE - VANZI.mp3",
    "cover": "/images/hero-portrait.jpg",
    "duration": "02:32",
    "genre": "Vinahouse",
    "id": 15
  },
  {
    "title": "Hẹn Hò Nhưng Không Yêu",
    "artist": "DJ VANZI",
    "src": "/music/HEN HO NHUNG KHONG YEU - VANZI.mp3",
    "cover": "/gallery/IMG_9569.jpg",
    "duration": "02:07",
    "genre": "Vinahouse",
    "id": 16
  },
  {
    "title": "Ta Say Không Phải Vì Men",
    "artist": "DJ VANZI",
    "src": "/music/TA SAY KHONG PHAI VI MEN - VANZI.mp3",
    "cover": "/images/friends-stage.jpg",
    "duration": "03:21",
    "genre": "Vinahouse",
    "id": 17
  },
  {
    "title": "Tuyết Yêu Thương",
    "artist": "DJ VANZI",
    "src": "/music/TUYET YEU THUONG - VANZI.mp3",
    "cover": "/gallery/2959F730-64B7-41BD-8620-E6D494362380.jpg",
    "duration": "01:49",
    "genre": "Vinahouse",
    "id": 18
  }
];

var lyricsMap = {
  "1": [
    {
      "time": 0,
      "text": "🛣️ Đi Cùng Em - DJ VANZI Remix 🛣️"
    },
    {
      "time": 12,
      "text": "Đi cùng em qua những con phố..."
    },
    {
      "time": 28,
      "text": "Âm nhạc ngập tràn không gian..."
    }
  ],
  "2": [
    {
      "time": 0,
      "text": "🔥 À Thì - DJ VANZI 🔥"
    },
    {
      "time": 10,
      "text": "Bản phối Hard Dance cực cháy..."
    },
    {
      "time": 25,
      "text": "Feel the energy..."
    }
  ],
  "3": [
    {
      "time": 0,
      "text": "🌟 Ước Gì - DJ VANZI Remix 🌟"
    },
    {
      "time": 12,
      "text": "Giai điệu Tech House nhẹ nhàng..."
    },
    {
      "time": 26,
      "text": "Ước gì anh ở đây giờ này..."
    }
  ],
  "4": [
    {
      "time": 0,
      "text": "🎵 Love Story - DJ VANZI Remix 🎵"
    },
    {
      "time": 12,
      "text": "Giai điệu Electro House bắt tai..."
    },
    {
      "time": 28,
      "text": "Keep on dancing..."
    }
  ],
  "5": [
    {
      "time": 0,
      "text": "💃 Vũ Điệu Hoang Dã - DJ VANZI Remix 💃"
    },
    {
      "time": 14,
      "text": "Sôi động cùng nhịp điệu hoang dã..."
    },
    {
      "time": 30,
      "text": "Bùng cháy cùng âm nhạc..."
    }
  ],
  "6": [
    {
      "time": 0,
      "text": "🍀 Yêu Đời - MTV x DJ VANZI 🍀"
    },
    {
      "time": 10,
      "text": "Vẫn bước tiếp trên con đường dài..."
    },
    {
      "time": 22,
      "text": "Yêu đời và tự tin..."
    }
  ],
  "7": [
    {
      "time": 0,
      "text": "✨ What Makes You Beautiful - DJ VANZI Remix ✨"
    },
    {
      "time": 12,
      "text": "Bản Remix cực kỳ lôi cuốn..."
    },
    {
      "time": 28,
      "text": "You don't know you're beautiful..."
    }
  ],
  "8": [
    {
      "time": 0,
      "text": "⚡ APT. - BLACKPINK x DJ VANZI ⚡"
    },
    {
      "time": 12,
      "text": "Apateu Apateu..."
    },
    {
      "time": 24,
      "text": "Giai điệu hot hit sôi động..."
    }
  ],
  "9": [
    {
      "time": 0,
      "text": "🚀 Run To You - DJ VANZI Remix 🚀"
    },
    {
      "time": 15,
      "text": "Nhịp điệu House tràn đầy năng lượng..."
    },
    {
      "time": 35,
      "text": "Let the music guide you..."
    }
  ],
  "10": [
    {
      "time": 0,
      "text": "💔 Đừng Hỏi Em Ổn Không - DJ VANZI Remix 💔"
    },
    {
      "time": 14,
      "text": "Bản phối Dance Remix đầy cảm xúc..."
    },
    {
      "time": 30,
      "text": "Đừng hỏi em..."
    }
  ],
  "11": [
    {
      "time": 0,
      "text": "🎶 50 Năm Về Sau (DJ VANZI Remix) 🎶"
    },
    {
      "time": 10,
      "text": "Nhịp điệu Vinahouse lôi cuốn..."
    },
    {
      "time": 25,
      "text": "Quẩy cực sung cùng VANZI..."
    }
  ],
  "12": [
    { "time": 0, "text": "🌆 Dạo Bước Hồng Kông - DJ VANZI 🌆" },
    { "time": 10, "text": "Melody House nhẹ nhàng lôi cuốn..." },
    { "time": 25, "text": "Dạo bước qua từng con phố rực rỡ ánh đèn..." }
  ],
  "13": [
    { "time": 0, "text": "🚗 Đưa Em Về - DJ VANZI 🚗" },
    { "time": 12, "text": "Bản phối Dance Remix cực kỳ sôi động..." },
    { "time": 25, "text": "Let me take you home tonight..." }
  ],
  "14": [
    { "time": 0, "text": "💔 Đừng Làm Trái Tim Anh Đau - DJ VANZI 💔" },
    { "time": 10, "text": "Vinahouse Remix cực mạnh..." },
    { "time": 22, "text": "Đừng làm trái tim anh đau..." }
  ],
  "15": [
    { "time": 0, "text": "🚶‍♂️ Em Không Quay Về - DJ VANZI 🚶‍♂️" },
    { "time": 12, "text": "Giai điệu Vinahouse trẻ trung sôi động..." },
    { "time": 26, "text": "Nhưng em sẽ không quay về..." }
  ],
  "16": [
    { "time": 0, "text": "💔 Hẹn Hò Nhưng Không Yêu - DJ VANZI 💔" },
    { "time": 10, "text": "Vinahouse Remix lôi cuốn..." },
    { "time": 24, "text": "Hẹn hò nhưng không yêu..." }
  ],
  "17": [
    { "time": 0, "text": "🍻 Ta Say Không Phải Vì Men - DJ VANZI 🍻" },
    { "time": 12, "text": "Vinahouse bass căng cực..." },
    { "time": 28, "text": "Ta say không phải vì men..." }
  ],
  "18": [
    { "time": 0, "text": "❄️ Tuyết Yêu Thương - DJ VANZI ❄️" },
    { "time": 10, "text": "Vinahouse Remix gợi nhớ kỷ niệm..." },
    { "time": 24, "text": "Tuyết yêu thương rơi nhẹ nhàng..." }
  ]
};

var playerAudio = document.getElementById('player-audio-elem');
var playerTitle = document.getElementById('player-track-title');
var playerArtist = document.getElementById('player-track-artist');
var playerCover = document.getElementById('player-cover-art');
var cdDisc = document.getElementById('cd-disc-elem');
var progressRingBar = document.getElementById('progress-ring-bar');
var playerCurrentTime = document.getElementById('player-current-time');
var playerDuration = document.getElementById('player-total-duration');
var playerSliderProgress = document.getElementById('player-slider-progress');
var playerScrubBar = document.getElementById('player-scrub-bar');
var songsListContainer = document.getElementById('songs-list-container');
var playerBtnPlay = document.getElementById('player-btn-play');
var playerBtnPrev = document.getElementById('player-btn-prev');
var playerBtnNext = document.getElementById('player-btn-next');
var playerBtnShuffle = document.getElementById('player-btn-shuffle');
var playerBtnHeart = document.getElementById('player-btn-heart');
var playlistAll = document.getElementById('playlist-all');
var playlistTechHouse = document.getElementById('playlist-techhouse');
var avatarItems = document.querySelectorAll('.avatar-item');

var currentTrackIdx = 0;
var isPlayerPlaying = false;
var isShuffleActive = false;
var activePlaylistFilter = 'all';
var filteredTracks = [...tracks];
var likedTrackIds = new Set();

var mediaSourceNode = null;
var bgMediaStreamNode = null;
var bgAudioElement = null;
var biquadFilterNode = null;
var compressorNode = null;
var isDspEnabled = true;

function setupMediaSession() {
  if (!('mediaSession' in navigator)) return;
  let track = tracks[currentTrackIdx];
  if (track) {
    navigator.mediaSession.metadata = new MediaMetadata({
      title: track.title,
      artist: track.artist || 'DJ VANZI',
      album: 'VANZI ON DA BEAT',
      artwork: [{ src: window.location.origin + track.cover, sizes: '512x512', type: 'image/jpeg' }]
    });
    navigator.mediaSession.playbackState = isPlayerPlaying ? 'playing' : 'paused';
    try {
      navigator.mediaSession.setActionHandler('play', togglePlayerPlayback);
      navigator.mediaSession.setActionHandler('pause', togglePlayerPlayback);
      navigator.mediaSession.setActionHandler('previoustrack', playPreviousTrack);
      navigator.mediaSession.setActionHandler('nexttrack', playNextTrack);
    } catch (e) {
      console.warn('Failed to set MediaSession action handlers:', e);
    }
  }
}

function initWebAudioDSP() {
  if (mediaSourceNode) return;
  let AudioContextClass = window.AudioContext || window.webkitAudioContext;
  if (!AudioContextClass) {
    console.warn('Web Audio API is not supported in this browser.');
    return;
  }
  try {
    ensureAudioContext();
    mediaSourceNode = introAudioContext.createMediaElementSource(playerAudio);
    
    // Equalizer: low shelf peaking boost for warm bass
    biquadFilterNode = introAudioContext.createBiquadFilter();
    biquadFilterNode.type = 'peaking';
    biquadFilterNode.frequency.setValueAtTime(120, introAudioContext.currentTime);
    biquadFilterNode.Q.setValueAtTime(1, introAudioContext.currentTime);
    biquadFilterNode.gain.setValueAtTime(3.5, introAudioContext.currentTime);

    // Safari Hack: route audio to a MediaStreamAudioDestinationNode and play it back
    if ('createMediaStreamDestination' in introAudioContext) {
      bgMediaStreamNode = introAudioContext.createMediaStreamDestination();
      bgAudioElement = document.createElement('audio');
      bgAudioElement.id = 'player-bg-audio-elem';
      bgAudioElement.srcObject = bgMediaStreamNode.stream;
    }
    updateAudioRoutingGraph();
    console.log('Web Audio API DSP pipeline successfully initialized.');
  } catch (err) {
    console.error('Failed to initialize Web Audio DSP pipeline:', err);
  }
}

function updateAudioRoutingGraph() {
  if (!introAudioContext || !mediaSourceNode) return;
  try {
    mediaSourceNode.disconnect();
    biquadFilterNode.disconnect();
    let dest = bgMediaStreamNode ? bgMediaStreamNode : introAudioContext.destination;
    
    if (isDspEnabled) {
      mediaSourceNode.connect(biquadFilterNode);
      biquadFilterNode.connect(dest);
    } else {
      mediaSourceNode.connect(dest);
    }
  } catch (err) {
    console.error('Error updating audio routing graph:', err);
  }
}

function resumeAudioContext() {
  if (introAudioContext && introAudioContext.state === 'suspended') {
    introAudioContext.resume();
  }
}

function initDspToggleListener() {
  let toggleBtn = document.getElementById('dsp-toggle-btn');
  if (toggleBtn) {
    toggleBtn.addEventListener('click', () => {
      initWebAudioDSP();
      resumeAudioContext();
      isDspEnabled = !isDspEnabled;
      let dot = toggleBtn.querySelector('.dsp-status-dot');
      let label = document.getElementById('dsp-btn-text');
      
      if (isDspEnabled) {
        if (dot) {
          dot.style.backgroundColor = '#00c853';
          dot.style.boxShadow = '0 0 6px #00c853';
        }
        if (label) label.textContent = 'DSP: ON';
      } else {
        if (dot) {
          dot.style.backgroundColor = '#ff5252';
          dot.style.boxShadow = 'none';
        }
        if (label) label.textContent = 'DSP: OFF';
      }
      updateAudioRoutingGraph();
    });
  }
}

function renderSongsList() {
  if (songsListContainer) {
    songsListContainer.innerHTML = '';
    filteredTracks = activePlaylistFilter === 'Tech House' ? tracks.filter(t => t.genre === 'Tech House') : [...tracks];
    filteredTracks.forEach((track, idx) => {
      let originalIdx = tracks.findIndex(t => t.id === track.id);
      let isActive = originalIdx === currentTrackIdx;
      let row = document.createElement('div');
      row.className = `song-row ${isActive ? 'active' : ''}`;
      row.setAttribute('data-main-index', originalIdx);
      row.innerHTML = `
        <div class="song-row-left">
          <span class="song-number">${(idx + 1).toString().padStart(2, '0')}</span>
          <div class="song-thumbnail">
            <img src="${track.cover}" alt="${track.title}" />
          </div>
          <div class="song-info-text">
            <div class="song-title-row">${track.title}</div>
            <div class="song-artist-row">${track.artist || 'DJ VANZI'}</div>
          </div>
        </div>
        <span class="song-duration">${track.duration}</span>
      `;
      row.addEventListener('click', () => {
        selectTrack(originalIdx);
      });
      songsListContainer.appendChild(row);
    });
  }
}

function updatePlayerControlsUI(isPlaying) {
  isPlayerPlaying = isPlaying;
  if (isPlaying) {
    if (cdDisc) cdDisc.classList.add('playing');
    if (playerBtnPlay) {
      playerBtnPlay.classList.add('playing');
      playerBtnPlay.innerHTML = `<svg viewBox="0 0 24 24" width="18" height="18" stroke="currentColor" stroke-width="2.5" fill="none" stroke-linecap="round" stroke-linejoin="round"><rect x="6" y="4" width="4" height="16"></rect><rect x="14" y="4" width="4" height="16"></rect></svg>`;
    }
  } else {
    if (cdDisc) cdDisc.classList.remove('playing');
    if (playerBtnPlay) {
      playerBtnPlay.classList.remove('playing');
      playerBtnPlay.innerHTML = `<svg viewBox="0 0 24 24" width="18" height="18" stroke="currentColor" stroke-width="2.5" fill="none" stroke-linecap="round" stroke-linejoin="round"><polygon points="5 3 19 12 5 21 5 3"></polygon></svg>`;
    }
  }
}

function togglePlayerPlayback() {
  if (!playerAudio) return;
  if (isPlayerPlaying) {
    playerAudio.pause();
    if (bgAudioElement) bgAudioElement.pause();
    updatePlayerControlsUI(false);
    setupMediaSession();
  } else {
    initWebAudioDSP();
    resumeAudioContext();
    playerAudio.play().then(() => {
      if (bgAudioElement) bgAudioElement.play().catch(e => console.warn('Background audio sync failed:', e));
      updatePlayerControlsUI(true);
      setupMediaSession();
    }).catch(err => {
      console.warn('Playback blocked/failed:', err);
      updatePlayerControlsUI(false);
      setupMediaSession();
    });
  }
}

function selectTrack(index, playAfterSelect = true) {
  if (index < 0 || index >= tracks.length) return;
  if (index === currentTrackIdx && playerAudio.src) {
    if (playAfterSelect) togglePlayerPlayback();
    return;
  }
  currentTrackIdx = index;
  let track = tracks[currentTrackIdx];
  if (playerTitle) playerTitle.textContent = track.title;
  if (playerArtist) playerArtist.textContent = track.artist || 'DJ VANZI';
  if (playerCover) playerCover.src = track.cover;
  
  if (playerAudio) {
    playerAudio.src = track.src;
    playerAudio.load();
    if (playAfterSelect) {
      updatePlayerControlsUI(true);
      initWebAudioDSP();
      resumeAudioContext();
      playerAudio.play().then(() => {
        if (bgAudioElement) bgAudioElement.play().catch(e => console.warn('Background audio sync failed:', e));
        updatePlayerControlsUI(true);
        setupMediaSession();
      }).catch(err => {
        console.warn('Playback failed:', err);
        updatePlayerControlsUI(false);
        setupMediaSession();
      });
    } else {
      updatePlayerControlsUI(false);
      if (bgAudioElement) bgAudioElement.pause();
      setupMediaSession();
    }
  }

  avatarItems.forEach(el => {
    if (parseInt(el.getAttribute('data-index')) === currentTrackIdx) {
      el.classList.add('active');
    } else {
      el.classList.remove('active');
    }
  });

  if (playerBtnHeart) {
    if (likedTrackIds.has(track.id)) {
      playerBtnHeart.classList.add('liked');
    } else {
      playerBtnHeart.classList.remove('liked');
    }
  }
  renderSongsList();
}

function playNextTrack() {
  let nextIdx = currentTrackIdx;
  if (isShuffleActive) {
    if (filteredTracks.length > 0) {
      let randIdx = Math.floor(Math.random() * filteredTracks.length);
      let track = filteredTracks[randIdx];
      nextIdx = tracks.findIndex(t => t.id === track.id);
    } else {
      nextIdx = Math.floor(Math.random() * tracks.length);
    }
  } else if (filteredTracks.length > 0) {
    let currentFilteredIdx = filteredTracks.findIndex(t => t.id === tracks[currentTrackIdx].id);
    if (currentFilteredIdx !== -1) {
      let nextFilteredIdx = (currentFilteredIdx + 1) % filteredTracks.length;
      nextIdx = tracks.findIndex(t => t.id === filteredTracks[nextFilteredIdx].id);
    } else {
      nextIdx = (currentTrackIdx + 1) % tracks.length;
    }
  } else {
    nextIdx = (currentTrackIdx + 1) % tracks.length;
  }
  selectTrack(nextIdx, true);
}

function playPreviousTrack() {
  let prevIdx = currentTrackIdx;
  if (filteredTracks.length > 0) {
    let currentFilteredIdx = filteredTracks.findIndex(t => t.id === tracks[currentTrackIdx].id);
    if (currentFilteredIdx !== -1) {
      let prevFilteredIdx = (currentFilteredIdx - 1 + filteredTracks.length) % filteredTracks.length;
      prevIdx = tracks.findIndex(t => t.id === filteredTracks[prevFilteredIdx].id);
    } else {
      prevIdx = (currentTrackIdx - 1 + tracks.length) % tracks.length;
    }
  } else {
    prevIdx = (currentTrackIdx - 1 + tracks.length) % tracks.length;
  }
  selectTrack(prevIdx, true);
}

function updateTimelineUI(currentTime, duration) {
  if (isNaN(currentTime) || isNaN(duration) || duration === 0) return;
  if (playerCurrentTime) playerCurrentTime.textContent = formatTime(currentTime);
  if (playerDuration) playerDuration.textContent = formatTime(duration);
  
  let percentage = (currentTime / duration) * 100;
  if (playerSliderProgress) {
    playerSliderProgress.style.width = `${percentage}%`;
  }
  
  if (progressRingBar) {
    let strokeCircumference = 540.35; // 2 * PI * r (r = 86)
    let offset = strokeCircumference - (currentTime / duration) * strokeCircumference;
    progressRingBar.style.strokeDashoffset = offset;
  }
}

function formatTime(sec) {
  if (isNaN(sec)) return '00:00';
  let m = Math.floor(sec / 60);
  let s = Math.floor(sec % 60);
  return `${m.toString().padStart(2, '0')}:${s.toString().padStart(2, '0')}`;
}

if (playerAudio) {
  playerAudio.addEventListener('timeupdate', () => {
    updateTimelineUI(playerAudio.currentTime, playerAudio.duration);
    
    // Lyrics synchronization
    let track = tracks[currentTrackIdx];
    let lyrics = lyricsMap[track.id] || [
      { time: 0, text: `🎵 Đang phát: ${track.title} 🎵` },
      { time: 10, text: "Giai điệu độc quyền từ DJ VANZI." },
      { time: 25, text: "Trải nghiệm âm thanh tương lai..." }
    ];
    let activeText = '';
    for (let i = 0; i < lyrics.length; i++) {
      if (playerAudio.currentTime >= lyrics[i].time) {
        activeText = lyrics[i].text;
      }
    }
    let lyricBox = document.getElementById('player-lyrics-text');
    if (lyricBox && activeText) {
      lyricBox.textContent = activeText;
    }
  });

  playerAudio.addEventListener('loadedmetadata', () => {
    updateTimelineUI(playerAudio.currentTime, playerAudio.duration);
  });

  playerAudio.addEventListener('ended', () => {
    playNextTrack();
  });
}

if (playerScrubBar) {
  playerScrubBar.addEventListener('click', (e) => {
    if (!playerAudio || !playerAudio.duration) return;
    let rect = playerScrubBar.getBoundingClientRect();
    let time = ((e.clientX - rect.left) / rect.width) * playerAudio.duration;
    playerAudio.currentTime = time;
    if (bgAudioElement) bgAudioElement.currentTime = time;
    updateTimelineUI(time, playerAudio.duration);
  });
}

if (playerBtnPlay) playerBtnPlay.addEventListener('click', togglePlayerPlayback);
if (playerBtnNext) playerBtnNext.addEventListener('click', playNextTrack);
if (playerBtnPrev) playerBtnPrev.addEventListener('click', playPreviousTrack);

if (playerBtnShuffle) {
  playerBtnShuffle.addEventListener('click', () => {
    isShuffleActive = !isShuffleActive;
    playerBtnShuffle.classList.toggle('active', isShuffleActive);
  });
}

if (playerBtnHeart) {
  playerBtnHeart.addEventListener('click', () => {
    let track = tracks[currentTrackIdx];
    if (likedTrackIds.has(track.id)) {
      likedTrackIds.delete(track.id);
      playerBtnHeart.classList.remove('liked');
    } else {
      likedTrackIds.add(track.id);
      playerBtnHeart.classList.add('liked');
    }
  });
}

avatarItems.forEach(avatar => {
  avatar.addEventListener('click', () => {
    selectTrack(parseInt(avatar.getAttribute('data-index')), true);
  });
});

if (playlistAll) {
  playlistAll.addEventListener('click', () => {
    activePlaylistFilter = 'all';
    playlistAll.classList.add('active');
    if (playlistTechHouse) playlistTechHouse.classList.remove('active');
    renderSongsList();
  });
}

if (playlistTechHouse) {
  playlistTechHouse.addEventListener('click', () => {
    activePlaylistFilter = 'Tech House';
    playlistTechHouse.classList.add('active');
    if (playlistAll) playlistAll.classList.remove('active');
    renderSongsList();
  });
}

// Start player at index 0 paused
selectTrack(0, false);
initDspToggleListener();

// ─────────────────────────────────────────────────────────────────────────────
// Biography & Sounds Genres Controller
// ─────────────────────────────────────────────────────────────────────────────
var genreList = [
  { title: 'Melodic Techno', bpm: '122 - 126 BPM', desc: 'Ethereal synth structures, hypnotic arpeggios, and melancholic melodies built over driving basslines.' },
  { title: 'Tech House', bpm: '124 - 128 BPM', desc: 'Energetic percussion coupled with minimalist synth hooks and driving grooves designed to keep the dancefloor moving.' },
  { title: 'Progressive House', bpm: '120 - 124 BPM', desc: 'Hypnotic, long-form build-ups, layered emotional melodies, and cinematic chord sequences that tell a sonic story.' },
  { title: 'House', bpm: '120 - 125 BPM', desc: 'The classic four-on-the-floor beat coupled with soulful vocals, warm chords, and groovy basslines that form the foundation of dance music.' },
  { title: 'Hard Dance', bpm: '150 - 160 BPM', desc: 'Fast-paced, high-intensity rhythms characterized by heavy reverse bass, screeching synths, and euphoric melodies.' },
  { title: 'Psy Trance', bpm: '138 - 145 BPM', desc: 'Hypnotic rolling basslines combined with psychedelic soundscapes, rapid arpeggiated synth leads, and spiritual themes.' },
  { title: 'Drum & Bass', bpm: '170 - 175 BPM', desc: 'Fast syncopated breakbeats integrated with heavy sub-basslines, atmospheric pads, and intense rhythmic structures.' },
  { title: 'Hiphop', bpm: '85 - 100 BPM', desc: 'Urban street beats blending boom-bap rhythms or modern trap 808s with melodic samples and atmospheric textures.' }
];

function initGenreSelector() {
  let btns = document.querySelectorAll('.genre-btn');
  let title = document.getElementById('selected-genre-title');
  let bpm = document.getElementById('selected-genre-bpm');
  let desc = document.getElementById('selected-genre-desc');

  if (!btns.length || !title || !bpm || !desc) return;
  btns.forEach(btn => {
    btn.addEventListener('click', () => {
      btns.forEach(b => b.classList.remove('active'));
      btn.classList.add('active');
      let genre = genreList[parseInt(btn.getAttribute('data-genre-idx'))];
      if (genre) {
        title.textContent = genre.title;
        bpm.textContent = genre.bpm;
        desc.textContent = genre.desc;
      }
    });
  });
}
initGenreSelector();

// ─────────────────────────────────────────────────────────────────────────────
// Viewport IntersectionObserver (Reveal Elements & Nav Active State)
// ─────────────────────────────────────────────────────────────────────────────
var globalRevealObserver = null;
function initRevealAnimations() {
  let reveals = document.querySelectorAll('.reveal-element');
  globalRevealObserver = new IntersectionObserver(entries => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        entry.target.classList.add('visible');
      }
    });
  }, {
    threshold: 0.15,
    rootMargin: '0px 0px -50px 0px'
  });
  reveals.forEach(el => globalRevealObserver.observe(el));

  let sections = [
    { id: 'scanner', class: 'active-scanner' },
    { id: 'releases', class: 'active-releases' },
    { id: 'about', class: 'active-about' },
    { id: 'gallery', class: 'active-gallery' },
    { id: 'extra', class: 'active-extra' },
    { id: 'gigs', class: 'active-gigs' },
    { id: 'booking', class: 'active-booking' }
  ];

  let sectionObserver = new IntersectionObserver(entries => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        let secId = entry.target.id;
        let match = sections.find(s => s.id === secId);
        if (match) {
          sections.forEach(s => document.body.classList.remove(s.class));
          document.body.classList.add(match.class);
          
          navLinks.forEach(link => {
            let href = link.getAttribute('href');
            if (href === `#${secId}` || (secId === 'scanner' && href === '#')) {
              link.classList.add('active');
            } else {
              link.classList.remove('active');
            }
          });
        }
      }
    });
  }, {
    threshold: 0.3
  });

  sections.forEach(s => {
    let el = document.getElementById(s.id);
    if (el) sectionObserver.observe(el);
  });
}

// ─────────────────────────────────────────────────────────────────────────────
// Gallery Sticky Background Parallax Blur
// ─────────────────────────────────────────────────────────────────────────────
var galleryList = [
  { src: '/images/f1-racer.jpg', title: 'Viet Anh Nguyen F1 Poster', subtitle: 'Mercedes AMG Petronas - 2026' },
  { src: '/images/club-stage.jpg', title: 'Kaizen Club Show', subtitle: 'Can Tho, Vietnam - 2026' },
  { src: '/images/hero-portrait.jpg', title: 'Noise Off Studio', subtitle: 'Promotional Shot - 2026' },
  { src: '/images/performance-close.jpg', title: 'Mainstage Set', subtitle: 'Underground Electronic - 2026' },
  { src: '/images/balenciaga-blue.jpg', title: 'Balenciaga Campaign', subtitle: 'Fashion Editorial - 2026' },
  { src: '/images/kaizen-club.jpg', title: 'Kaizen Club Performance', subtitle: 'Can Tho, Vietnam - 2026' },
  { src: '/images/friends-booth-1.jpg', title: 'Friends Night Club Set', subtitle: 'Buon Ma Thuot, Vietnam - 2026' },
  { src: '/images/friends-stage.jpg', title: 'Friends Night Club Stage', subtitle: 'Buon Ma Thuot, Vietnam - 2026' },
  { src: '/images/friends-booth-2.jpg', title: 'Friends Club DJ Booth', subtitle: 'Buon Ma Thuot, Vietnam - 2026' },
  { src: '/images/penthouse-portrait.jpg', title: 'Penthouse Club Set', subtitle: 'Artist Portrait - 2026' }
];

function handleGalleryScroll() {
  let gallery = document.getElementById('gallery');
  let blurOverlay = document.getElementById('gallery-blur-overlay');
  let heroText = document.getElementById('gallery-hero-text-elem');
  let bgElem = document.getElementById('gallery-bg-elem');
  if (!gallery || !blurOverlay || !bgElem) return;

  let rect = gallery.getBoundingClientRect();
  let height = rect.height;
  let viewHeight = window.innerHeight;
  let progress = 0;

  if (rect.top > viewHeight) {
    progress = 0;
  } else if (rect.top <= viewHeight && rect.top > 0) {
    progress = (viewHeight - rect.top) / viewHeight;
  } else if (rect.top <= 0 && rect.bottom >= viewHeight) {
    progress = 1;
  } else if (rect.bottom < viewHeight && rect.bottom >= 0) {
    progress = rect.bottom / viewHeight;
  } else {
    progress = 0;
  }

  bgElem.style.opacity = progress;
  bgElem.style.pointerEvents = progress > 0 ? 'auto' : 'none';

  let scrolledDist = -rect.top;
  if (scrolledDist >= 0 && scrolledDist <= height - viewHeight) {
    let blurPercent = Math.min(scrolledDist / 450, 1);
    let blurPx = blurPercent * 12;
    let opacityVal = blurPercent * 0.82;
    blurOverlay.style.backdropFilter = `blur(${blurPx}px)`;
    blurOverlay.style.webkitBackdropFilter = `blur(${blurPx}px)`;
    blurOverlay.style.opacity = opacityVal;
    if (heroText) {
      heroText.style.opacity = 1 - blurPercent * 1.5;
      heroText.style.transform = `translateY(${-blurPercent * 40}px)`;
    }
  } else if (scrolledDist < 0) {
    blurOverlay.style.backdropFilter = 'blur(0px)';
    blurOverlay.style.webkitBackdropFilter = 'blur(0px)';
    blurOverlay.style.opacity = '0';
    if (heroText) {
      heroText.style.opacity = '1';
      heroText.style.transform = 'translateY(0px)';
    }
  } else {
    blurOverlay.style.backdropFilter = 'blur(12px)';
    blurOverlay.style.webkitBackdropFilter = 'blur(12px)';
    blurOverlay.style.opacity = '0.82';
    if (heroText) {
      heroText.style.opacity = '0';
    }
  }
}

function initGalleryGrid() {
  let grid = document.getElementById('gallery-grid-container');
  if (grid) {
    // Filter out the hero image in the grid listing
    grid.innerHTML = galleryList.filter(item => !item.src.includes('club-stage.jpg')).map(item => {
      let globalIdx = galleryList.findIndex(t => t.src === item.src);
      return `
        <div class="gallery-item reveal-element delay-${globalIdx % 3 + 1}" data-index="${globalIdx}">
          <div class="gallery-img-wrapper">
            <img src="${item.src}" alt="${item.title}" loading="lazy" />
          </div>
          <div class="gallery-item-details">
            <p>${item.subtitle}</p>
            <h5>${item.title}</h5>
          </div>
        </div>
      `;
    }).join('');
    window.addEventListener('scroll', handleGalleryScroll, { passive: true });
    handleGalleryScroll();
  }
}

// ─────────────────────────────────────────────────────────────────────────────
// Lightbox Modal Controller
// ─────────────────────────────────────────────────────────────────────────────
var activeLightboxIdx = null;
var activeLightboxList = [];

function openLightbox(list, index) {
  let modal = document.getElementById('gallery-lightbox');
  let mainImg = document.getElementById('lightbox-main-img');
  let title = document.getElementById('lightbox-title');
  let subtitle = document.getElementById('lightbox-subtitle');
  let counter = document.getElementById('lightbox-counter');
  if (!modal || !mainImg || !title || !subtitle || !counter) return;

  activeLightboxIdx = index;
  activeLightboxList = list;
  let item = list[index];

  mainImg.src = item.src;
  title.textContent = item.title;
  subtitle.textContent = item.subtitle || '';
  counter.textContent = `${index + 1} / ${list.length}`;
  modal.style.display = 'flex';
  document.body.classList.add('intro-active'); // locks background scroll
}

function closeLightbox() {
  let modal = document.getElementById('gallery-lightbox');
  if (modal) {
    modal.style.display = 'none';
  }
  document.body.classList.remove('intro-active');
}

function navigateLightbox(dir) {
  if (activeLightboxIdx === null || activeLightboxList.length === 0) return;
  activeLightboxIdx = (activeLightboxIdx + dir + activeLightboxList.length) % activeLightboxList.length;
  openLightbox(activeLightboxList, activeLightboxIdx);
}

function initLightboxListeners() {
  let modal = document.getElementById('gallery-lightbox');
  if (!modal) return;

  document.querySelectorAll('.gallery-item').forEach(item => {
    item.addEventListener('click', () => {
      openLightbox(galleryList, parseInt(item.getAttribute('data-index')));
    });
  });

  let closeBtn = document.getElementById('lightbox-btn-close');
  let prevBtn = document.getElementById('lightbox-btn-prev');
  let nextBtn = document.getElementById('lightbox-btn-next');

  if (closeBtn) closeBtn.addEventListener('click', closeLightbox);
  if (prevBtn) {
    prevBtn.addEventListener('click', (e) => {
      e.stopPropagation();
      navigateLightbox(-1);
    });
  }
  if (nextBtn) {
    nextBtn.addEventListener('click', (e) => {
      e.stopPropagation();
      navigateLightbox(1);
    });
  }

  modal.addEventListener('click', closeLightbox);
  let innerBox = document.getElementById('lightbox-box-elem');
  if (innerBox) {
    innerBox.addEventListener('click', (e) => {
      e.stopPropagation();
    });
  }

  window.addEventListener('keydown', (e) => {
    if (modal.style.display === 'flex') {
      if (e.key === 'Escape') closeLightbox();
      if (e.key === 'ArrowLeft') navigateLightbox(-1);
      if (e.key === 'ArrowRight') navigateLightbox(1);
    }
  });
}

// ─────────────────────────────────────────────────────────────────────────────
// Drag-To-Scroll Stage Moments Carousel
// ─────────────────────────────────────────────────────────────────────────────
var momentsList = [
  { src: '/gallery/show/IMG_0097.JPG', title: 'Main Stage Energy', subtitle: 'Hanoi Club Tour' },
  { src: '/gallery/show/484809765_960371929623079_2202573474252920259_n.jpg', title: 'Neon Nights', subtitle: 'Tiger Show' },
  { src: '/gallery/show/484890275_961088009551471_8778091926097455371_n.jpg', title: 'Bassline drop', subtitle: 'Warehouse Session' },
  { src: '/gallery/show/IMG_0098.JPG', title: 'Crowd connection', subtitle: 'Live Set Tour' },
  { src: '/gallery/show/484993629_959867376340201_3404273182109211280_n.jpg', title: 'Techno Chronicles', subtitle: 'Midnight Gigs' },
  { src: '/gallery/show/485004195_960246179635654_450419896515082030_n.jpg', title: 'Visual Symphony', subtitle: 'Electronic Stage' },
  { src: '/gallery/show/IMG_0100.JPG', title: 'Rhythm & Lights', subtitle: 'Techno Fest' },
  { src: '/gallery/show/485579790_960718872921718_4885328115208143225_n.jpg', title: 'Sound Control', subtitle: 'Private Event' },
  { src: '/gallery/show/485727424_3562261694068364_1764924610546573723_n.jpg', title: 'Euphoric Beats', subtitle: 'Kaizen Club' },
  { src: '/gallery/show/IMG_0103.JPG', title: 'Synthesizer Wave', subtitle: 'Hanoi Show' },
  { src: '/gallery/show/IMG_1465.JPG', title: 'Subwoofer Therapy', subtitle: 'Outdoor Festival' },
  { src: '/gallery/show/135552272_2504632613164616_2798930206340704749_n.jpg', title: 'Glow Generation', subtitle: 'Showcase 2026' },
  { src: '/gallery/show/IMG_5087.JPG', title: 'Closing Set', subtitle: 'Retro Stadium' }
];

function initStageMomentsCarousel() {
  let row1 = document.getElementById('stage-moments-row1');
  let row2 = document.getElementById('stage-moments-row2');
  if (!row1 || !row2) return;

  let oddIndexes = [];
  let evenIndexes = [];
  momentsList.forEach((item, index) => {
    if (index % 2 === 0) oddIndexes.push(index);
    else evenIndexes.push(index);
  });

  // Triple lists to support seamless scroll overflow
  let track1Data = [...oddIndexes, ...oddIndexes, ...oddIndexes];
  let track2Data = [...evenIndexes, ...evenIndexes, ...evenIndexes];

  row1.innerHTML = track1Data.map(idx => {
    let item = momentsList[idx];
    return `
      <div class="stage-moment-card" data-index="${idx}">
        <div class="stage-moment-img-wrapper">
          <img src="${item.src}" alt="${item.title}" draggable="false" />
        </div>
        <div class="stage-moment-details">
          <div class="stage-moment-location">${item.subtitle}</div>
          <h5 class="stage-moment-title">${item.title}</h5>
        </div>
      </div>
    `;
  }).join('');

  row2.innerHTML = track2Data.map(idx => {
    let item = momentsList[idx];
    return `
      <div class="stage-moment-card" data-index="${idx}">
        <div class="stage-moment-img-wrapper">
          <img src="${item.src}" alt="${item.title}" draggable="false" />
        </div>
        <div class="stage-moment-details">
          <div class="stage-moment-location">${item.subtitle}</div>
          <h5 class="stage-moment-title">${item.title}</h5>
        </div>
      </div>
    `;
  }).join('');

  let isDragging = false;
  document.querySelectorAll('.stage-moment-card').forEach(card => {
    card.addEventListener('click', () => {
      if (!isDragging) {
        openLightbox(momentsList, parseInt(card.getAttribute('data-index')));
      }
    });
  });

  let wrapper = document.querySelector('.stage-moments-wrapper');
  let container1 = document.getElementById('stage-moments-container1');
  let container2 = document.getElementById('stage-moments-container2');

  let activeDragRow = null;
  let dragStartX = 0;
  let startScrollOffset = 0;

  let offset1 = 0; // translation of row 1
  let offset2 = 0; // translation of row 2
  let maxOffset1 = 0;
  let maxOffset2 = 0;
  let visualOffset1 = 0;
  let visualOffset2 = 0;

  function calculateMaxScrollDist() {
    if (container1 && container2) {
      maxOffset1 = Math.max(0, row1.scrollWidth - container1.clientWidth);
      maxOffset2 = Math.max(0, row2.scrollWidth - container2.clientWidth);
    }
  }

  calculateMaxScrollDist();
  window.addEventListener('resize', calculateMaxScrollDist);

  // Wait for rendering to settle, then adjust initial positions
  setTimeout(() => {
    calculateMaxScrollDist();
    offset2 = -maxOffset2;
    visualOffset2 = -maxOffset2;
    row2.style.transform = `translate3d(${offset2}px, 0px, 0px)`;
  }, 300);

  function dragStart(rowName, clientX) {
    activeDragRow = rowName;
    dragStartX = clientX;
    isDragging = false;
    calculateMaxScrollDist();
    startScrollOffset = rowName === 'row1' ? offset1 : offset2;
  }

  function dragMove(clientX) {
    if (!activeDragRow) return;
    let delta = clientX - dragStartX;
    if (Math.abs(delta) > 5) {
      isDragging = true;
    }
    let newPos = startScrollOffset + delta;
    if (activeDragRow === 'row1') {
      let clamped = Math.max(-maxOffset1, Math.min(0, newPos));
      offset1 = clamped;
      if (maxOffset1 > 0 && maxOffset2 > 0) {
        offset2 = -((1 - (-clamped / maxOffset1)) * maxOffset2);
      }
    } else {
      let clamped = Math.max(-maxOffset2, Math.min(0, newPos));
      offset2 = clamped;
      if (maxOffset1 > 0 && maxOffset2 > 0) {
        offset1 = -((1 - (-clamped / maxOffset2)) * maxOffset1);
      }
    }
  }

  function dragEnd() {
    activeDragRow = null;
  }

  if (container1) {
    container1.addEventListener('mousedown', (e) => dragStart('row1', e.clientX));
    container1.addEventListener('touchstart', (e) => dragStart('row1', e.touches[0].clientX));
  }
  if (container2) {
    container2.addEventListener('mousedown', (e) => dragStart('row2', e.clientX));
    container2.addEventListener('touchstart', (e) => dragStart('row2', e.touches[0].clientX));
  }

  window.addEventListener('mousemove', (e) => { if (activeDragRow) dragMove(e.clientX); });
  window.addEventListener('touchmove', (e) => { if (activeDragRow && e.touches.length > 0) dragMove(e.touches[0].clientX); });
  window.addEventListener('mouseup', dragEnd);
  window.addEventListener('touchend', dragEnd);

  if (wrapper) {
    wrapper.addEventListener('wheel', (e) => {
      if (Math.abs(e.deltaX) > Math.abs(e.deltaY)) {
        e.preventDefault();
        calculateMaxScrollDist();
        let target = offset1 - e.deltaX;
        let clamped = Math.max(-maxOffset1, Math.min(0, target));
        offset1 = clamped;
        if (maxOffset1 > 0 && maxOffset2 > 0) {
          offset2 = -((1 - (-clamped / maxOffset1)) * maxOffset2);
        }
      }
    }, { passive: false });
  }

  // Smooth inertial translation ticks
  function tick() {
    let diff1 = offset1 - visualOffset1;
    let diff2 = offset2 - visualOffset2;
    if (Math.abs(diff1) > 0.05) {
      visualOffset1 += diff1 * 0.15;
      row1.style.transform = `translate3d(${visualOffset1}px, 0px, 0px)`;
    }
    if (Math.abs(diff2) > 0.05) {
      visualOffset2 += diff2 * 0.15;
      row2.style.transform = `translate3d(${visualOffset2}px, 0px, 0px)`;
    }
    requestAnimationFrame(tick);
  }
  requestAnimationFrame(tick);
}

// ─────────────────────────────────────────────────────────────────────────────
// Past Gigs List & Headline Auto-Marquee
// ─────────────────────────────────────────────────────────────────────────────
var gigsList = [
  { date: '12/04/2026', venue: '1900 Le Théâtre', city: 'Hà Nội', country: 'Việt Nam', cityEn: 'Hanoi', countryEn: 'Vietnam', type: 'Set diễn Club', typeEn: 'Club Set' },
  { date: '28/03/2026', venue: 'Ravolution Music Festival', city: 'TP. HCM', country: 'Việt Nam', cityEn: 'HCMC', countryEn: 'Vietnam', type: 'Sân khấu chính', typeEn: 'Mainstage' },
  { date: '31/12/2025', venue: 'Countdown 2026', city: 'Hà Nội', country: 'Việt Nam', cityEn: 'Hanoi', countryEn: 'Vietnam', type: 'Lễ hội âm nhạc', typeEn: 'Festival' },
  { date: '26/07/2025', venue: 'Tomorrowland', city: 'Boom', country: 'Bỉ', cityEn: 'Boom', countryEn: 'Belgium', type: 'Sân khấu chính', typeEn: 'Mainstage' },
  { date: '22/03/2025', venue: 'Ultra Music Festival', city: 'Miami', country: 'Mỹ', cityEn: 'Miami', countryEn: 'USA', type: 'Sân khấu Worldwide', typeEn: 'Worldwide Stage' }
];

function renderGigsList() {
  let container = document.getElementById('gigs-list-container');
  if (!container) return;
  let lang = localStorage.getItem('vanzi_lang') || 'vi';

  container.innerHTML = gigsList.map(item => {
    let city = lang === 'vi' ? item.city : item.cityEn;
    let country = lang === 'vi' ? item.country : item.countryEn;
    let type = lang === 'vi' ? item.type : item.typeEn;
    return `
      <div class="gig-row reveal-element">
        <div class="gig-info-group">
          <div class="gig-calendar-badge">
            <svg viewBox="0 0 24 24" width="20" height="20" stroke="currentColor" stroke-width="2" fill="none" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="4" width="18" height="18" rx="2" ry="2"></rect><line x1="16" y1="2" x2="16" y2="6"></line><line x1="8" y1="2" x2="8" y2="6"></line><line x1="3" y1="10" x2="21" y2="10"></line></svg>
          </div>
          <div class="gig-details-text">
            <span class="gig-date">${item.date}</span>
            <h5 class="gig-venue">${item.venue}</h5>
          </div>
        </div>
        <div class="gig-meta-group">
          <div class="gig-badge">
            <svg viewBox="0 0 24 24" width="14" height="14" stroke="currentColor" stroke-width="2" fill="none" stroke-linecap="round" stroke-linejoin="round" style="color: #ff8a80; margin-right: 4px;"><path d="M21 10c0 7-9 13-9 13s-9-6-9-13a9 9 0 0 1 18 0z"></path><circle cx="12" cy="10" r="3"></circle></svg>
            <span>${city}, ${country}</span>
          </div>
          <div class="gig-badge type-badge">
            <svg viewBox="0 0 24 24" width="14" height="14" stroke="currentColor" stroke-width="2" fill="none" stroke-linecap="round" stroke-linejoin="round" style="color: #cbe2e7; margin-right: 4px;"><path d="M9 18V5l12-2v13"></path><circle cx="6" cy="18" r="3"></circle><circle cx="18" cy="16" r="3"></circle></svg>
            <span>${type}</span>
          </div>
        </div>
      </div>
    `;
  }).join('');

  if (globalRevealObserver) {
    container.querySelectorAll('.reveal-element').forEach(el => {
      globalRevealObserver.observe(el);
    });
  }
  setTimeout(calculateGigMarquees, 50);
}

function calculateGigMarquees() {
  let container = document.getElementById('gigs-list-container');
  if (!container) return;
  container.querySelectorAll('.gig-row').forEach(row => {
    let wrap = row.querySelector('.gig-details-text');
    let titleEl = row.querySelector('.gig-venue');
    if (wrap && titleEl) {
      titleEl.classList.remove('marquee-active');
      titleEl.style.removeProperty('--scroll-dist');
      let displayMode = titleEl.style.display;
      titleEl.style.display = 'inline-block';
      let availableWidth = wrap.clientWidth;
      let scrollWidth = titleEl.scrollWidth;
      titleEl.style.display = displayMode;
      
      if (scrollWidth > availableWidth) {
        let diff = scrollWidth - availableWidth;
        titleEl.style.setProperty('--scroll-dist', `-${diff + 16}px`);
        titleEl.classList.add('marquee-active');
      }
    }
  });
}

// ─────────────────────────────────────────────────────────────────────────────
// Language Switcher & Bilingual Strings
// ─────────────────────────────────────────────────────────────────────────────
var langStrings = {
  vi: {
    bio_p1: 'Khởi đầu hành trình âm nhạc chuyên nghiệp từ năm 2016, DJ VANZI đã nhanh chóng khẳng định dấu ấn cá nhân qua hàng loạt set diễn bùng nổ tại vô số club lớn nhỏ. Bằng kinh nghiệm thực chiến dày dặn trên các sân khấu sôi động, anh không chỉ làm chủ bàn mixer mà còn là người dẫn dắt cảm xúc, kết nối khán giả vào những hành trình âm thanh đầy lôi cuốn.',
    bio_p2: 'Âm nhạc của VANZI là một thế giới đa sắc màu, không bị bó buộc trong bất kỳ giới hạn nào. Ở đó, người nghe có thể tìm thấy những giai điệu tươi sáng, ngập tràn năng lượng tích cực thúc đẩy đám đông, những khoảng lặng nhẹ nhàng, bay bổng đầy cảm xúc, hay cả những gam màu tối huyền bí, "ngầu" và gai góc đậm chất Techno. Sự biến hóa linh hoạt này giúp VANZI luôn mang tới những trải nghiệm âm nhạc độc bản và khó quên.'
  },
  en: {
    bio_p1: 'Starting his professional music journey in 2016, DJ VANZI quickly established his personal mark through a series of explosive sets at countless clubs. With extensive stage experience, he not only masters the mixer but also acts as an emotional guide, connecting the crowd to captivating sonic journeys.',
    bio_p2: "VANZI's music is a multi-colored world, free from any boundaries. Listeners can find bright, positive energy that drives crowds, gentle, airy melodies full of emotion, or dark, cool, and gritty sounds typical of Techno. This versatility helps VANZI deliver unique and unforgettable sonic experiences."
  }
};

function switchLanguage(lang) {
  localStorage.setItem('vanzi_lang', lang);
  document.querySelectorAll('[data-lang-vi]').forEach(el => {
    if (lang === 'vi') {
      el.textContent = el.getAttribute('data-lang-vi');
    } else {
      el.textContent = el.getAttribute('data-lang-en');
    }
  });

  let langTextBtn = document.getElementById('lang-text');
  if (langTextBtn) {
    langTextBtn.textContent = lang === 'vi' ? 'EN' : 'VI';
  }

  let p1 = document.getElementById('bio-text-p1');
  let p2 = document.getElementById('bio-text-p2');
  if (p1) p1.textContent = langStrings[lang].bio_p1;
  if (p2) p2.textContent = langStrings[lang].bio_p2;

  document.querySelectorAll('[data-placeholder-vi]').forEach(input => {
    if (lang === 'vi') {
      input.setAttribute('placeholder', input.getAttribute('data-placeholder-vi'));
    } else {
      input.setAttribute('placeholder', input.getAttribute('data-placeholder-en'));
    }
  });
  renderGigsList();
}

function initLanguageSwitcher() {
  let btn = document.getElementById('lang-toggle-btn');
  if (btn) {
    btn.addEventListener('click', () => {
      let nextLang = (localStorage.getItem('vanzi_lang') || 'vi') === 'vi' ? 'en' : 'vi';
      switchLanguage(nextLang);
    });
  }
  switchLanguage(localStorage.getItem('vanzi_lang') || 'vi');
}

// ─────────────────────────────────────────────────────────────────────────────
// Booking Inquiry Form (localStorage & Mailto Action)
// ─────────────────────────────────────────────────────────────────────────────
function initBookingForm() {
  let form = document.getElementById('booking-inquiry-form');
  let successMsg = document.getElementById('booking-success-message');
  let resetBtn = document.getElementById('booking-reset-btn');

  if (!form || !successMsg) return;

  form.addEventListener('submit', (e) => {
    e.preventDefault();
    let name = document.getElementById('booking-name').value;
    let email = document.getElementById('booking-email').value;
    let phone = document.getElementById('booking-phone').value;
    let date = document.getElementById('booking-date').value;
    let venue = document.getElementById('booking-venue').value;
    let selectEl = document.getElementById('booking-type');
    let type = selectEl.options[selectEl.selectedIndex].text;
    let msg = document.getElementById('booking-message').value;

    let payload = {
      clientName: name,
      email: email,
      phone: phone || 'N/A',
      date: date,
      venue: venue,
      eventType: type,
      message: msg || 'N/A',
      createdAt: new Date().toISOString()
    };

    let saved = localStorage.getItem('vanzi_bookings') || '[]';
    let bookings = [];
    try {
      bookings = JSON.parse(saved);
    } catch {
      bookings = [];
    }
    bookings.push(payload);
    localStorage.setItem('vanzi_bookings', JSON.stringify(bookings));

    // Construct Mailto Email
    let subject = `[Booking Inquiry] ${name} - ${date}`;
    let body = `YÊU CẦU BOOKING DJ VANZI:
----------------------------------
Họ tên / Đơn vị: ${name}
Email: ${email}
Số điện thoại: ${phone || 'N/A'}
Ngày sự kiện: ${date}
Địa điểm: ${venue}
Thể loại chương trình: ${type}
Lời nhắn: ${msg || 'N/A'}
----------------------------------
Yêu cầu được gửi tự động từ Website.`;

    let mailtoUrl = `mailto:nguyenvietanh2169@gmail.com?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;
    form.style.display = 'none';
    successMsg.style.display = 'flex';
    
    setTimeout(() => {
      window.location.href = mailtoUrl;
    }, 1500);
  });

  if (resetBtn) {
    resetBtn.addEventListener('click', () => {
      form.reset();
      successMsg.style.display = 'none';
      form.style.display = 'flex';
    });
  }
}

// ─────────────────────────────────────────────────────────────────────────────
// Hamburger Menu Drawer (Mobile Navigation)
// ─────────────────────────────────────────────────────────────────────────────
function initMobileMenu() {
  let trigger = document.getElementById('menu-toggle-btn');
  let drawer = document.getElementById('nav-pill-wrapper');
  let links = document.querySelectorAll('.nav-link');

  if (!trigger || !drawer) return;

  trigger.addEventListener('click', (e) => {
    e.stopPropagation();
    trigger.classList.toggle('open');
    drawer.classList.toggle('open');
  });

  links.forEach(l => {
    l.addEventListener('click', () => {
      trigger.classList.remove('open');
      drawer.classList.remove('open');
    });
  });

  document.addEventListener('click', (e) => {
    if (!drawer.contains(e.target) && !trigger.contains(e.target)) {
      trigger.classList.remove('open');
      drawer.classList.remove('open');
    }
  });
}

// ─────────────────────────────────────────────────────────────────────────────
// Main Core App Bootstrapping
// ─────────────────────────────────────────────────────────────────────────────
initGalleryGrid();
initLightboxListeners();
initStageMomentsCarousel();
initLanguageSwitcher();
initBookingForm();
initRevealAnimations();
initMobileMenu();
window.addEventListener('resize', calculateGigMarquees);
