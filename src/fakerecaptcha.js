// This widget is a prank: no answer is ever accepted. It is not a security measure.
const checkboxWindow = document.getElementById('fkrc-checkbox-window');
const checkboxBtn = document.getElementById('fkrc-checkbox');
const checkboxBtnSpinner = document.getElementById('fkrc-spinner');
const verifyWindow = document.getElementById('fkrc-verifywin-window');
const verifyWindowArrow = document.getElementById('fkrc-verifywin-window-arrow');
const verifyBtn = document.getElementById('fkrc-verifywin-verify-button');
const imageGrid = document.getElementById('fkrc-image-challenge');
const audioChallenge = document.getElementById('fkrc-audio-challenge');
const audioPlayer = document.getElementById('fkrc-audio');
const audioAnswer = document.getElementById('fkrc-audio-answer');
const errorMessage = document.getElementById('fkrc-error');
const modeButton = document.getElementById('fkrc-mode');
const infoButton = document.getElementById('fkrc-info-button');
const config = window.fakeCaptchaChallenges || {};
const categories = (Array.isArray(config.categories) ? config.categories : []).filter(function (category) {
    return category && typeof category.name === 'string' && Array.isArray(category.images) && category.images.length;
});
const audioFiles = (Array.isArray(config.audio) ? config.audio : []).filter(function (path) {
    return typeof path === 'string' && path.length;
});
let categoryIndex = -1;
let audioIndex = -1;
let mode = 'image';

function nextIndex(current, length) {
    if (!length) return -1;
    if (length === 1) return 0;
    // A reload must never choose the currently displayed challenge.
    const offset = 1 + Math.floor(Math.random() * (length - 1));
    return current < 0 ? Math.floor(Math.random() * length) : (current + offset) % length;
}

function clearError() {
    errorMessage.hidden = true;
}

function renderImageChallenge() {
    categoryIndex = nextIndex(categoryIndex, categories.length);
    imageGrid.replaceChildren();
    document.getElementById('fkrc-instruction').textContent = 'Select all images with';
    document.getElementById('fkrc-subinstruction').textContent = 'Click verify once you have selected all matching images.';
    if (categoryIndex < 0) {
        document.getElementById('fkrc-category').textContent = 'No image challenges configured';
        return;
    }
    const category = categories[categoryIndex];
    document.getElementById('fkrc-category').textContent = category.name;
    // Shuffle a copy, leaving the configuration intact.
    const images = category.images.slice();
    for (let i = images.length - 1; i > 0; i--) {
        const j = Math.floor(Math.random() * (i + 1));
        [images[i], images[j]] = [images[j], images[i]];
    }
    images.forEach(function (path, index) {
        const tile = document.createElement('button');
        tile.type = 'button';
        tile.className = 'fkrc-image-tile';
        tile.setAttribute('aria-label', 'Image ' + (index + 1));
        tile.setAttribute('aria-pressed', 'false');
        const image = document.createElement('img');
        image.src = path;
        image.alt = '';
        tile.appendChild(image);
        tile.addEventListener('click', function () {
            const selected = tile.getAttribute('aria-pressed') !== 'true';
            tile.setAttribute('aria-pressed', String(selected));
            tile.classList.toggle('fkrc-selected', selected);
            clearError();
        });
        imageGrid.appendChild(tile);
    });
}

function renderAudioChallenge() {
    audioIndex = nextIndex(audioIndex, audioFiles.length);
    document.getElementById('fkrc-instruction').textContent = 'Listen to the audio and';
    document.getElementById('fkrc-category').textContent = 'type what you hear';
    document.getElementById('fkrc-subinstruction').textContent = 'Then click verify.';
    audioPlayer.pause();
    if (audioIndex >= 0) {
        audioPlayer.src = audioFiles[audioIndex];
        audioPlayer.load();
    } else {
        audioPlayer.removeAttribute('src');
        audioPlayer.load();
    }
    audioAnswer.value = '';
}

function newChallenge() {
    clearError();
    if (mode === 'image') renderImageChallenge();
    else renderAudioChallenge();
}

function verifyCaptcha() {
    // Regardless of the answer, clear the attempt and ask the visitor to retry.
    imageGrid.querySelectorAll('.fkrc-selected').forEach(function (tile) {
        tile.classList.remove('fkrc-selected');
        tile.setAttribute('aria-pressed', 'false');
    });
    audioAnswer.value = '';
    errorMessage.hidden = false;
}

function showVerifyWindow() {
    verifyWindow.style.display = 'block';
    verifyWindow.style.visibility = 'visible';
    verifyWindow.style.opacity = '1';
    const rect = checkboxWindow.getBoundingClientRect();
    const width = verifyWindow.offsetWidth;
    const rightFits = rect.left + 54 + width <= window.innerWidth - 10;
    const left = rightFits ? rect.left + 54 : Math.max(5, Math.min(rect.left - 8, window.innerWidth - width - 5));
    verifyWindow.style.top = (window.scrollY + Math.max(5, rect.top - 80)) + 'px';
    verifyWindow.style.left = (window.scrollX + left) + 'px';
    verifyWindowArrow.style.visibility = rightFits ? 'visible' : 'hidden';
    verifyWindowArrow.style.opacity = rightFits ? '1' : '0';
    if (rightFits) {
        verifyWindowArrow.style.top = (window.scrollY + rect.top + 24) + 'px';
        verifyWindowArrow.style.left = (window.scrollX + rect.left + 45) + 'px';
    }
    hideCaptchaLoading();
}

function closeVerifyWindow() {
    verifyWindow.style.display = 'none';
    verifyWindow.style.visibility = 'hidden';
    verifyWindow.style.opacity = '0';
    verifyWindowArrow.style.visibility = 'hidden';
    verifyWindowArrow.style.opacity = '0';
    audioPlayer.pause();
    showCaptchaCheckbox();
    hideCaptchaLoading();
    checkboxBtn.disabled = false;
    verifyBtn.disabled = false;
}

function isVerifyWindowVisible() {
    return verifyWindow.style.display === 'block';
}

function showCaptchaCheckbox() {
    checkboxBtn.style.width = '100%';
    checkboxBtn.style.height = '100%';
    checkboxBtn.style.borderRadius = '2px';
    checkboxBtn.style.margin = '21px 0 0 12px';
    checkboxBtn.style.opacity = '1';
}

function hideCaptchaCheckbox() {
    checkboxBtn.style.width = '4px';
    checkboxBtn.style.height = '4px';
    checkboxBtn.style.borderRadius = '50%';
    checkboxBtn.style.marginLeft = '25px';
    checkboxBtn.style.marginTop = '33px';
    checkboxBtn.style.opacity = '0';
}

function showCaptchaLoading() {
    checkboxBtnSpinner.style.visibility = 'visible';
    checkboxBtnSpinner.style.opacity = '1';
}

function hideCaptchaLoading() {
    checkboxBtnSpinner.style.visibility = 'hidden';
    checkboxBtnSpinner.style.opacity = '0';
}

if (checkboxBtn && verifyBtn && imageGrid && audioPlayer) {
    newChallenge();
    document.addEventListener('click', function (event) {
        if (isVerifyWindowVisible() && !verifyWindow.contains(event.target) && !checkboxWindow.contains(event.target)) {
            closeVerifyWindow();
        }
    });
    verifyBtn.addEventListener('click', verifyCaptcha);
    checkboxBtn.addEventListener('click', function () {
        checkboxBtn.disabled = true;
        hideCaptchaCheckbox();
        setTimeout(showCaptchaLoading, 500);
        setTimeout(showVerifyWindow, 900);
    });
    document.getElementById('fkrc-reload').addEventListener('click', newChallenge);
    modeButton.addEventListener('click', function () {
        mode = mode === 'image' ? 'audio' : 'image';
        imageGrid.hidden = mode !== 'image';
        audioChallenge.hidden = mode !== 'audio';
        if (mode === 'image') audioPlayer.pause();
        const label = mode === 'image' ? 'Get an audio challenge' : 'Get an image challenge';
        modeButton.setAttribute('aria-label', label);
        modeButton.title = label;
        modeButton.textContent = mode === 'image' ? '\u266b' : '\u25a6';
        newChallenge();
    });
    audioAnswer.addEventListener('input', clearError);
    audioAnswer.addEventListener('keydown', function (event) {
        if (event.key === 'Enter') {
            event.preventDefault();
            verifyCaptcha();
        }
    });
    infoButton.addEventListener('click', function () {
        const info = document.getElementById('fkrc-info');
        info.hidden = !info.hidden;
        infoButton.setAttribute('aria-expanded', String(!info.hidden));
    });
}
