const matrices = {
    normal: [1, 0, 0, 0, 1, 0, 0, 0, 1],
    protanopia: [
        0.567, 0.433, 0,
        0.558, 0.442, 0,
        0, 0.242, 0.758
    ],
    deuteranopia: [
        0.625, 0.375, 0,
        0.7, 0.3, 0,
        0, 0.3, 0.7
    ],
    tritanopia: [
        0.95, 0.05, 0,
        0, 0.433, 0.567,
        0, 0.475, 0.525
    ],
    achromatopsia: null // handled separately as grayscale
};

let originalImage = null;
let currentMode = "normal";

const fileInput = document.getElementById('fileInput');
const canvasArea = document.getElementById('canvasArea');
const modeButtons = document.querySelectorAll('.mode-btn');

fileInput.addEventListener('change', (e) => {
    const file = e.target.files[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = (ev) => {
        const img = new Image();
        img.onload = () => {
            originalImage = img;
            renderCanvases();
        };
        img.src = ev.target.result;
    };
    reader.readAsDataURL(file);
});

modeButtons.forEach(btn => {
    btn.addEventListener('click', () => {
        modeButtons.forEach(b => b.classList.remove('active'));
        btn.classList.add('active');
        currentMode = btn.dataset.mode;
        renderCanvases();
    });
});

function applyFilter(imageData, mode) {
    const data = imageData.data;
    const m = matrices[mode];

    for (let i = 0; i < data.length; i += 4) {
        const r = data[i], g = data[i + 1], b = data[i + 2];

        if (mode === 'achromatopsia') {
            const gray = 0.299 * r + 0.587 * g + 0.114 * b;
            data[i] = data[i + 1] = data[i + 2] = gray;
            continue;
        }

        if (mode === 'normal') continue;

        data[i] = m[0] * r + m[1] * g + m[2] * b;
        data[i + 1] = m[3] * r + m[4] * g + m[5] * b;
        data[i + 2] = m[6] * r + m[7] * g + m[8] * b;
    }
    return imageData;
}

function renderCanvases() {
    if (!originalImage) return;
    canvasArea.innerHTML = '';

    const w = originalImage.width;
    const h = originalImage.height;

    const origCard = document.createElement('div');
    origCard.className = 'canvas-card';
    origCard.innerHTML = '<h3>Original</h3>';
    const origCanvas = document.createElement('canvas');
    origCanvas.width = w;
    origCanvas.height = h;
    origCanvas.getContext('2d').drawImage(originalImage, 0, 0);
    origCard.appendChild(origCanvas);

    const simCard = document.createElement('div');
    simCard.className = 'canvas-card';
    simCard.innerHTML = `<h3>${currentMode}</h3>`;
    const simCanvas = document.createElement('canvas');
    simCanvas.width = w;
    simCanvas.height = h;
    const simCtx = simCanvas.getContext('2d');
    simCtx.drawImage(originalImage, 0, 0);
    const imageData = simCtx.getImageData(0, 0, w, h);
    applyFilter(imageData, currentMode);
    simCtx.putImageData(imageData, 0, 0);
    simCard.appendChild(simCanvas);

    canvasArea.appendChild(origCard);
    canvasArea.appendChild(simCard);
}