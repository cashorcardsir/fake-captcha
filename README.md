# Fake Captcha

A reCAPTCHA-style **prank widget** for static web projects. This is not a CAPTCHA or a security mechanism: every verification attempt fails, regardless of the images selected or audio answer entered.

## Demo

Open `index.html` in a browser. Click the checkbox to open the image challenge. Use the reload button for a new category, the audio button to switch challenge types, and the information button for help. Verify always shows “Please try again.” Selecting an image (or editing the audio answer) clears the message.

## Installation

1. Copy the `images`, `audio`, and `src` directories into your project.
2. Put the following in the `<head>` of your page, in this order:

   ```html
   <link rel="stylesheet" href="src/fakerecaptcha.css">
   <script defer src="src/challenges.js"></script>
   <script defer src="src/fakerecaptcha.js"></script>
   ```

3. Copy the markup from `fakecaptcha.html` into the page where you want the widget. Include the markup once per page. Asset paths are relative to the page, so adjust them if necessary.

## Customize challenges

Edit `src/challenges.js` and add your image and audio files to the project. Each category has a display `name` and an array of image paths. The grid is three columns wide and displays all the images in the array in random order. For a typical 3×3 challenge provide nine images, including both matching and non-matching images. Images are displayed as square crops. You can add as many category objects as you like:

```js
window.fakeCaptchaChallenges = {
    categories: [
        {
            name: 'boats',
            images: [
                'images/boat-1.jpg', 'images/street-1.jpg', 'images/boat-2.jpg',
                'images/street-2.jpg', 'images/boat-3.jpg', 'images/street-3.jpg',
                'images/street-4.jpg', 'images/boat-4.jpg', 'images/street-5.jpg'
            ]
        },
        // Add more categories here.
    ],
    audio: [
        'audio/first-challenge.wav',
        'audio/second-challenge.mp3'
    ]
};
```

Paths are relative to the HTML page, not `challenges.js`. Use browser-supported image and audio formats, and make sure your audio instructions match what the recordings contain. The supplied audio asks for spoken numbers. The default images are examples and intentionally reuse a few images; replace them with your own for more variety. No answer keys are necessary because **every attempt fails**.

Reload chooses a different category or audio file whenever at least two are configured. With only one available it will be reused. Switching modes also loads a challenge for that mode. The information panel can be toggled without losing the current selection.

## Credits

The example audio clips concatenate recordings from the [Free Spoken Digit Dataset](https://github.com/Jakobovski/free-spoken-digit-dataset) (Jackson speaker, index 0), by Zohar Jackson and contributors, licensed under [CC BY-SA 4.0](https://creativecommons.org/licenses/by-sa/4.0/). The combined example recordings are also available under CC BY-SA 4.0.

## Tests

Run `npm install` and `npm test` to execute the widget behavior tests in a simulated DOM. The widget itself has no runtime dependencies.
