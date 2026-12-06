const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const { JSDOM } = require('jsdom');

const root = path.join(__dirname, '..');
const markup = fs.readFileSync(path.join(root, 'fakecaptcha.html'), 'utf8');
const app = fs.readFileSync(path.join(root, 'src/fakerecaptcha.js'), 'utf8');
const defaults = fs.readFileSync(path.join(root, 'src/challenges.js'), 'utf8');

function setup(configScript = defaults) {
    const dom = new JSDOM('<!doctype html><html><body>' + markup + '</body></html>', {
        runScripts: 'outside-only',
        url: 'https://example.com/demo/'
    });
    dom.window.HTMLMediaElement.prototype.pause = function () {};
    dom.window.HTMLMediaElement.prototype.load = function () {};
    dom.window.setTimeout = function (fn) { fn(); };
    dom.window.eval(configScript);
    dom.window.eval(app);
    const doc = dom.window.document;
    return { dom, doc, get: id => doc.getElementById(id) };
}

test('image selections fail every time, clear on interaction, and reload changes category', () => {
    const { dom, doc, get } = setup();
    get('fkrc-checkbox').click();
    assert.equal(get('fkrc-verifywin-window').style.display, 'block');
    assert.equal(doc.querySelectorAll('.fkrc-image-tile').length, 9);
    const tile = doc.querySelector('.fkrc-image-tile');
    tile.click();
    assert.equal(tile.getAttribute('aria-pressed'), 'true');
    get('fkrc-verifywin-verify-button').click();
    assert.equal(get('fkrc-error').textContent, 'Please try again.');
    assert.equal(get('fkrc-error').hidden, false);
    assert.equal(tile.getAttribute('aria-pressed'), 'false');
    assert.equal(get('fkrc-verifywin-window').style.display, 'block');
    tile.click();
    assert.equal(get('fkrc-error').hidden, true);
    get('fkrc-verifywin-verify-button').click();
    assert.equal(get('fkrc-error').hidden, false);
    const category = get('fkrc-category').textContent;
    get('fkrc-reload').click();
    assert.notEqual(get('fkrc-category').textContent, category);
    assert.equal(get('fkrc-error').hidden, true);
    doc.body.click();
    assert.equal(get('fkrc-verifywin-window').style.display, 'none');
    dom.window.close();
});

test('audio mode changes files on reload, rejects any answer and switches back', () => {
    const { dom, get } = setup();
    get('fkrc-mode').click();
    assert.equal(get('fkrc-image-challenge').hidden, true);
    assert.equal(get('fkrc-audio-challenge').hidden, false);
    const first = get('fkrc-audio').getAttribute('src');
    get('fkrc-reload').click();
    assert.notEqual(get('fkrc-audio').getAttribute('src'), first);
    get('fkrc-audio-answer').value = '4275';
    get('fkrc-verifywin-verify-button').click();
    assert.equal(get('fkrc-error').hidden, false);
    assert.equal(get('fkrc-audio-answer').value, '');
    get('fkrc-audio-answer').dispatchEvent(new dom.window.Event('input', { bubbles: true }));
    assert.equal(get('fkrc-error').hidden, true);
    get('fkrc-mode').click();
    assert.equal(get('fkrc-audio-challenge').hidden, true);
    assert.equal(get('fkrc-image-challenge').hidden, false);
    dom.window.close();
});

test('help expands below the footer and preserves selected tiles', () => {
    const { dom, doc, get } = setup();
    const tile = doc.querySelector('.fkrc-image-tile');
    tile.click();
    get('fkrc-info-button').click();
    assert.equal(get('fkrc-info').hidden, false);
    assert.equal(get('fkrc-info-button').getAttribute('aria-expanded'), 'true');
    assert.equal(get('fkrc-info').textContent, 'Select each image that contains the object described in the text or in the image at the top of the UI. Then click Verify. To get a new challenge, click the reload icon. Learn more.');
    assert.equal(get('fkrc-info').querySelector('a').href, 'https://support.google.com/recaptcha');
    assert.equal(tile.getAttribute('aria-pressed'), 'true');
    get('fkrc-info-button').click();
    assert.equal(get('fkrc-info').hidden, true);
    dom.window.close();
});

test('custom categories and audio files work, including single-item reloads', () => {
    const { dom, doc, get } = setup(`window.fakeCaptchaChallenges = {
        categories: [{ name: 'boats', images: ['boat.jpg', 'road.jpg'] }],
        audio: ['custom.wav']
    };`);
    assert.equal(get('fkrc-category').textContent, 'boats');
    assert.equal(doc.querySelectorAll('.fkrc-image-tile').length, 2);
    assert.deepEqual([...doc.querySelectorAll('.fkrc-image-tile img')].map(x => x.getAttribute('src')).sort(), ['boat.jpg', 'road.jpg']);
    get('fkrc-reload').click();
    assert.equal(get('fkrc-category').textContent, 'boats');
    get('fkrc-mode').click();
    get('fkrc-reload').click();
    assert.equal(get('fkrc-audio').getAttribute('src'), 'custom.wav');
    dom.window.close();
});
