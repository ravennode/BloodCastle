/* =========================
   取得網頁元素
========================= */

const cover = document.getElementById("cover");
const story = document.getElementById("story");
const background = document.getElementById("background");
const scenes = document.querySelectorAll(".scene");
const cues = document.querySelectorAll(".cue");


/* =========================
   基本狀態
========================= */

let hasStarted = false;
let currentSceneName = "";
let currentBg = "";
let currentBgm = "";


/* =========================
   BGM 播放器：兩個輪流用，做淡入淡出
========================= */

const bgmA = new Audio();
const bgmB = new Audio();

bgmA.loop = true;
bgmB.loop = true;

let activeBgm = bgmA;
let inactiveBgm = bgmB;


/* =========================
   SFX 播放器：播放短音效用
========================= */

const sfx = new Audio();


/* =========================
   音量淡入淡出工具
========================= */

function fadeVolume(audio, from, to, duration, done) {

    const steps = 30;
    const stepTime = duration / steps;
    let step = 0;

    audio.volume = from;

    const timer = setInterval(function () {

        step++;

        const progress = step / steps;
        audio.volume = from + (to - from) * progress;

        if (step >= steps) {
            clearInterval(timer);
            audio.volume = to;

            if (done) {
                done();
            }
        }

    }, stepTime);
}


/* =========================
   切換背景圖片
========================= */

function changeBackground(bgFile) {

    if (!bgFile || bgFile === currentBg) return;

    currentBg = bgFile;

    background.classList.remove("show");

    setTimeout(function () {

        background.style.backgroundImage = `url("images/${bgFile}")`;
        background.classList.add("show");

    }, 300);
}


/* =========================
   切換 BGM：淡出舊音樂，淡入新音樂
========================= */

function changeBgm(bgmFile) {

    if (!bgmFile || bgmFile === currentBgm) return;

    currentBgm = bgmFile;

    const oldBgm = activeBgm;
    const newBgm = inactiveBgm;

    newBgm.pause();
    newBgm.src = `audio/${bgmFile}`;
    newBgm.currentTime = 0;
    newBgm.volume = 0;

    newBgm.play().catch(function (error) {
        console.log("BGM 播放失敗：", error);
    });

    fadeVolume(oldBgm, oldBgm.volume || 0, 0, 1800, function () {
        oldBgm.pause();
        oldBgm.currentTime = 0;
    });

    fadeVolume(newBgm, 0, 0.4, 1800);

    activeBgm = newBgm;
    inactiveBgm = oldBgm;
}


/* =========================
   播放特效音
   volume 可從 HTML 的 data-volume 控制
========================= */

function playSfx(sfxFile, volume) {

    if (!sfxFile) return;

    sfx.pause();
    sfx.src = `audio/${sfxFile}`;
    sfx.currentTime = 0;
    sfx.volume = volume;

    sfx.play().catch(function (error) {
        console.log("SFX 播放失敗：", error);
    });
}


/* =========================
   進入某一幕 scene
========================= */

function enterScene(scene) {

    if (!hasStarted) return;

    const sceneName = scene.dataset.name;

    if (sceneName === currentSceneName) return;

    currentSceneName = sceneName;

    console.log("目前場景：", sceneName);

    stopSfx();  //切換場景時，停止上一幕還沒播放完的音效

    changeBackground(scene.dataset.bg);
    changeBgm(scene.dataset.bgm);
}


/* =========================
   檢查螢幕中央目前在哪一幕
========================= */

function checkCurrentScene() {

    if (!hasStarted) return;

    const screenMiddle = window.innerHeight / 2;

    scenes.forEach(function (scene) {

        const rect = scene.getBoundingClientRect();

        if (rect.top <= screenMiddle && rect.bottom >= screenMiddle) {
            enterScene(scene);
        }

    });
}


/* =========================
   cue：中途音效觸發
========================= */

const playedCues = new Set();

function triggerCue(cue) {

    const cueId = cue.dataset.id || cue.textContent.trim();
    const repeat = cue.dataset.repeat === "true";

    if (!repeat && playedCues.has(cueId)) return;

    playedCues.add(cueId);

    const sfxFile = cue.dataset.sfx;
    const volume = parseFloat(cue.dataset.volume || "0.7");

    playSfx(sfxFile, volume);
}


/* =========================
   偵測 cue 是否進入畫面
========================= */

const cueObserver = new IntersectionObserver(function (entries) {

    entries.forEach(function (entry) {

        if (entry.isIntersecting && hasStarted) {
            triggerCue(entry.target);
        }

    });

}, {
    threshold: 0.6
});

cues.forEach(function (cue) {
    cueObserver.observe(cue);
});


/* =========================
   停止目前正在播放的特效音
========================= */

function stopSfx() {

    sfx.pause();
    sfx.currentTime = 0;

}


/* =========================
   捲動時檢查 scene
========================= */

window.addEventListener("scroll", checkCurrentScene);


/* =========================
   點擊封面後開始閱讀
========================= */

cover.addEventListener("click", function () {

    hasStarted = true;

    story.classList.add("fade-in");
    cover.classList.add("fade-out");

    enterScene(scenes[0]);

    setTimeout(function () {

        cover.style.display = "none";
        checkCurrentScene();

    }, 2000);

});


