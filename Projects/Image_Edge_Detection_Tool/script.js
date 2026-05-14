const imageInput = document.getElementById("imageInput");
const originalCanvas = document.getElementById("originalCanvas");
const resultCanvas = document.getElementById("resultCanvas");

const processBtn = document.getElementById("processBtn");
const clearBtn = document.getElementById("clearBtn");
const downloadBtn = document.getElementById("downloadBtn");

const thresholdSlider = document.getElementById("thresholdSlider");
const thresholdValue = document.getElementById("thresholdValue");
const blurCheckbox = document.getElementById("blurCheckbox");
const connectSlider = document.getElementById("connectSlider");
const connectValue = document.getElementById("connectValue");
const modeSelect = document.getElementById("modeSelect");
const shapeInfo = document.getElementById("shapeInfo");

const originalCtx = originalCanvas.getContext("2d");
const resultCtx = resultCanvas.getContext("2d");

let loadedImage = null;
let lastImageData = null;
let lastBinary = null;
let lastSobel = null;

let isDrawing = false;
let selection = null;
let startX = 0;
let startY = 0;

imageInput.addEventListener("change", loadImage);
processBtn.addEventListener("click", processImage);
clearBtn.addEventListener("click", clearSelection);

thresholdSlider.addEventListener("input", updateAndProcess);
connectSlider.addEventListener("input", updateAndProcess);
blurCheckbox.addEventListener("change", updateAndProcess);
modeSelect.addEventListener("change", updateAndProcess);

resultCanvas.addEventListener("mousedown", startSelection);
resultCanvas.addEventListener("mousemove", updateSelection);
resultCanvas.addEventListener("mouseup", finishSelection);

downloadBtn.addEventListener("click", () => {
    const link = document.createElement("a");
    link.download = "shape_detection_result.png";
    link.href = resultCanvas.toDataURL("image/png");
    link.click();
});

updateLabels();

function updateLabels() {
    thresholdValue.textContent = thresholdSlider.value;
    connectValue.textContent = connectSlider.value;
}

function updateAndProcess() {
    updateLabels();
    if (loadedImage) processImage();
}

function loadImage() {
    const file = imageInput.files[0];
    if (!file) return;

    const reader = new FileReader();

    reader.onload = function (event) {
        const img = new Image();

        img.onload = function () {
            loadedImage = img;

            originalCanvas.width = img.width;
            originalCanvas.height = img.height;
            resultCanvas.width = img.width;
            resultCanvas.height = img.height;

            originalCtx.drawImage(img, 0, 0);

            selection = null;
            processImage();
        };

        img.src = event.target.result;
    };

    reader.readAsDataURL(file);
}

function processImage() {
    if (!loadedImage) return;

    const width = originalCanvas.width;
    const height = originalCanvas.height;
    const threshold = parseInt(thresholdSlider.value);
    const mode = modeSelect.value;

    const imageData = originalCtx.getImageData(0, 0, width, height);
    lastImageData = imageData;

    let gray = toGrayscale(imageData);

    if (blurCheckbox.checked) {
        gray = applyGaussianBlur(gray, width, height);
    }

    const sobel = calculateSobel(gray, width, height);
    lastSobel = sobel;

    let binary = createBinaryEdgeMap(sobel.magnitude, threshold);

    const connectIterations = parseInt(connectSlider.value);

    for (let i = 0; i < connectIterations; i++) {
        binary = dilate(binary, width, height);
    }

    for (let i = 0; i < connectIterations; i++) {
        binary = erode(binary, width, height);
    }

    lastBinary = binary;

    if (mode === "edge") {
        drawBinary(binary, width, height);
    } else if (mode === "overlay") {
        drawOverlay(imageData, binary, width, height);
    } else if (mode === "gx") {
        drawGradient(sobel.gx, width, height);
    } else if (mode === "gy") {
        drawGradient(sobel.gy, width, height);
    } else if (mode === "inspect") {
        drawOverlay(imageData, binary, width, height);
        drawSelectionAndAnalysis();
    }
}

function toGrayscale(imageData) {
    const gray = new Uint8ClampedArray(imageData.width * imageData.height);

    for (let i = 0; i < imageData.data.length; i += 4) {
        const r = imageData.data[i];
        const g = imageData.data[i + 1];
        const b = imageData.data[i + 2];

        gray[i / 4] = 0.299 * r + 0.587 * g + 0.114 * b;
    }

    return gray;
}

function applyGaussianBlur(gray, width, height) {
    const kernel = [
        [1, 2, 1],
        [2, 4, 2],
        [1, 2, 1]
    ];

    const output = new Uint8ClampedArray(gray.length);

    for (let y = 1; y < height - 1; y++) {
        for (let x = 1; x < width - 1; x++) {
            let sum = 0;
            let weightSum = 0;

            for (let ky = -1; ky <= 1; ky++) {
                for (let kx = -1; kx <= 1; kx++) {
                    const weight = kernel[ky + 1][kx + 1];
                    const pixel = gray[(y + ky) * width + (x + kx)];

                    sum += pixel * weight;
                    weightSum += weight;
                }
            }

            output[y * width + x] = sum / weightSum;
        }
    }

    return output;
}

function calculateSobel(gray, width, height) {
    const gxArray = new Float32Array(width * height);
    const gyArray = new Float32Array(width * height);
    const magnitude = new Float32Array(width * height);

    const gxKernel = [
        [-1, 0, 1],
        [-2, 0, 2],
        [-1, 0, 1]
    ];

    const gyKernel = [
        [-1, -2, -1],
        [0, 0, 0],
        [1, 2, 1]
    ];

    for (let y = 1; y < height - 1; y++) {
        for (let x = 1; x < width - 1; x++) {
            let gx = 0;
            let gy = 0;

            for (let ky = -1; ky <= 1; ky++) {
                for (let kx = -1; kx <= 1; kx++) {
                    const pixel = gray[(y + ky) * width + (x + kx)];
                    gx += pixel * gxKernel[ky + 1][kx + 1];
                    gy += pixel * gyKernel[ky + 1][kx + 1];
                }
            }

            const index = y * width + x;

            gxArray[index] = gx;
            gyArray[index] = gy;
            magnitude[index] = Math.min(255, Math.sqrt(gx * gx + gy * gy));
        }
    }

    return {
        gx: gxArray,
        gy: gyArray,
        magnitude: magnitude
    };
}

function createBinaryEdgeMap(magnitude, threshold) {
    const binary = new Uint8Array(magnitude.length);

    for (let i = 0; i < magnitude.length; i++) {
        binary[i] = magnitude[i] > threshold ? 1 : 0;
    }

    return binary;
}

function dilate(binary, width, height) {
    const output = new Uint8Array(binary.length);

    for (let y = 1; y < height - 1; y++) {
        for (let x = 1; x < width - 1; x++) {
            let foundWhite = false;

            for (let ky = -1; ky <= 1; ky++) {
                for (let kx = -1; kx <= 1; kx++) {
                    if (binary[(y + ky) * width + (x + kx)] === 1) {
                        foundWhite = true;
                    }
                }
            }

            output[y * width + x] = foundWhite ? 1 : 0;
        }
    }

    return output;
}

function erode(binary, width, height) {
    const output = new Uint8Array(binary.length);

    for (let y = 1; y < height - 1; y++) {
        for (let x = 1; x < width - 1; x++) {
            let allWhite = true;

            for (let ky = -1; ky <= 1; ky++) {
                for (let kx = -1; kx <= 1; kx++) {
                    if (binary[(y + ky) * width + (x + kx)] === 0) {
                        allWhite = false;
                    }
                }
            }

            output[y * width + x] = allWhite ? 1 : 0;
        }
    }

    return output;
}

function drawBinary(binary, width, height) {
    const output = resultCtx.createImageData(width, height);

    for (let i = 0; i < binary.length; i++) {
        const value = binary[i] ? 255 : 0;
        const index = i * 4;

        output.data[index] = value;
        output.data[index + 1] = value;
        output.data[index + 2] = value;
        output.data[index + 3] = 255;
    }

    resultCtx.putImageData(output, 0, 0);
}

function drawOverlay(imageData, binary, width, height) {
    const output = resultCtx.createImageData(width, height);

    for (let i = 0; i < binary.length; i++) {
        const index = i * 4;

        output.data[index] = imageData.data[index];
        output.data[index + 1] = imageData.data[index + 1];
        output.data[index + 2] = imageData.data[index + 2];
        output.data[index + 3] = 255;

        if (binary[i]) {
            output.data[index] = 255;
            output.data[index + 1] = 0;
            output.data[index + 2] = 0;
        }
    }

    resultCtx.putImageData(output, 0, 0);
}

function drawGradient(gradient, width, height) {
    const output = resultCtx.createImageData(width, height);

    for (let i = 0; i < gradient.length; i++) {
        const value = Math.min(255, Math.abs(gradient[i]));
        const index = i * 4;

        output.data[index] = value;
        output.data[index + 1] = value;
        output.data[index + 2] = value;
        output.data[index + 3] = 255;
    }

    resultCtx.putImageData(output, 0, 0);
}

function getCanvasPosition(event) {
    const rect = resultCanvas.getBoundingClientRect();

    return {
        x: Math.round((event.clientX - rect.left) * (resultCanvas.width / rect.width)),
        y: Math.round((event.clientY - rect.top) * (resultCanvas.height / rect.height))
    };
}

function startSelection(event) {
    if (modeSelect.value !== "inspect" || !loadedImage) return;

    const pos = getCanvasPosition(event);

    isDrawing = true;
    startX = pos.x;
    startY = pos.y;

    selection = {
        x: startX,
        y: startY,
        width: 0,
        height: 0
    };
}

function updateSelection(event) {
    if (!isDrawing || modeSelect.value !== "inspect") return;

    const pos = getCanvasPosition(event);

    selection = normalizeSelection(startX, startY, pos.x, pos.y);

    processImage();
}

function finishSelection(event) {
    if (!isDrawing || modeSelect.value !== "inspect") return;

    const pos = getCanvasPosition(event);

    isDrawing = false;
    selection = normalizeSelection(startX, startY, pos.x, pos.y);

    processImage();
}

function normalizeSelection(x1, y1, x2, y2) {
    return {
        x: Math.min(x1, x2),
        y: Math.min(y1, y2),
        width: Math.abs(x2 - x1),
        height: Math.abs(y2 - y1)
    };
}

function drawSelectionAndAnalysis() {
    if (!selection || selection.width < 10 || selection.height < 10) {
        shapeInfo.innerHTML = "V režime Shape Inspector označ myšou oblasť okolo jednej figúry.";
        return;
    }

    const analysis = analyzeSelectedRegion(selection);

    resultCtx.save();

    resultCtx.strokeStyle = "#facc15";
    resultCtx.lineWidth = 5;
    resultCtx.strokeRect(selection.x, selection.y, selection.width, selection.height);

    resultCtx.fillStyle = "#facc15";
    resultCtx.font = "bold 22px Arial";
    resultCtx.fillText(analysis.type, selection.x, Math.max(25, selection.y - 10));

    resultCtx.beginPath();
    resultCtx.arc(analysis.centerX, analysis.centerY, 7, 0, Math.PI * 2);
    resultCtx.fill();

    resultCtx.restore();

    shapeInfo.innerHTML = `
        <b>Detected type:</b> ${analysis.type}<br>
        <b>Confidence:</b> ${analysis.confidence}%<br>
        <b>Center:</b> (${analysis.centerX}, ${analysis.centerY})<br>
        <b>Selection:</b> x=${selection.x}, y=${selection.y}, width=${selection.width}, height=${selection.height}<br>
        <b>Object pixels:</b> ${analysis.edgePixels}<br>
        <b>Fill ratio:</b> ${analysis.edgeDensity}<br>
        <b>Aspect ratio:</b> ${analysis.aspectRatio}<br>
        <b>Top edge density:</b> ${analysis.topDensity}<br>
        <b>Bottom edge density:</b> ${analysis.bottomDensity}<br>
        <b>Left edge density:</b> ${analysis.leftDensity}<br>
        <b>Right edge density:</b> ${analysis.rightDensity}
    `;
}

function analyzeSelectedRegion(sel) {
    const width = originalCanvas.width;
    const height = originalCanvas.height;

    const imageData = lastImageData.data;

    // Беремо колір фону з 4 кутів selection
    const corners = [
        getGray(sel.x, sel.y),
        getGray(sel.x + sel.width - 1, sel.y),
        getGray(sel.x, sel.y + sel.height - 1),
        getGray(sel.x + sel.width - 1, sel.y + sel.height - 1)
    ];

    const bg = corners.reduce((a, b) => a + b, 0) / corners.length;

    const visited = new Uint8Array(width * height);
    const components = [];

    for (let y = sel.y; y < sel.y + sel.height; y++) {
        for (let x = sel.x; x < sel.x + sel.width; x++) {
            if (x < 0 || y < 0 || x >= width || y >= height) continue;

            const idx = y * width + x;
            const gray = getGray(x, y);

            // pixel patri do objektu, ak sa dost lisí od pozadia
            const isForeground = Math.abs(gray - bg) > 40;

            if (!isForeground || visited[idx]) continue;

            const queue = [{ x, y }];
            const pixels = [];
            visited[idx] = 1;

            let minX = x, maxX = x, minY = y, maxY = y;

            while (queue.length > 0) {
                const p = queue.shift();
                pixels.push(p);

                minX = Math.min(minX, p.x);
                maxX = Math.max(maxX, p.x);
                minY = Math.min(minY, p.y);
                maxY = Math.max(maxY, p.y);

                for (let dy = -1; dy <= 1; dy++) {
                    for (let dx = -1; dx <= 1; dx++) {
                        if (dx === 0 && dy === 0) continue;

                        const nx = p.x + dx;
                        const ny = p.y + dy;

                        if (nx < sel.x || nx >= sel.x + sel.width) continue;
                        if (ny < sel.y || ny >= sel.y + sel.height) continue;
                        if (nx < 0 || ny < 0 || nx >= width || ny >= height) continue;

                        const nIdx = ny * width + nx;
                        const nGray = getGray(nx, ny);
                        const nForeground = Math.abs(nGray - bg) > 40;

                        if (nForeground && !visited[nIdx]) {
                            visited[nIdx] = 1;
                            queue.push({ x: nx, y: ny });
                        }
                    }
                }
            }

            components.push({
                pixels,
                minX,
                maxX,
                minY,
                maxY,
                area: pixels.length
            });
        }
    }

    if (components.length === 0) {
        return emptyAnalysis(sel);
    }

    components.sort((a, b) => b.area - a.area);
    const main = components[0];

    const boxWidth = main.maxX - main.minX + 1;
    const boxHeight = main.maxY - main.minY + 1;
    const aspect = boxWidth / boxHeight;
    const fillRatio = main.area / (boxWidth * boxHeight);

    let type = "Unknown";
    let confidence = 40;

    const objectSize = Math.max(boxWidth, boxHeight);

    // Small circle correction
    if (
        aspect > 0.65 &&
        aspect < 1.35 &&
        objectSize < 80 &&
        fillRatio > 0.45 &&
        fillRatio < 0.90
    ) {
        type = "Circle";
        confidence = 86;
    }
    else if (fillRatio > 0.82) {
        type = aspect > 0.85 && aspect < 1.15 ? "Square" : "Rectangle";
        confidence = 90;
    }
    else if (aspect > 0.70 && aspect < 1.30 && fillRatio > 0.58 && fillRatio < 0.84) {
        type = "Circle";
        confidence = 88;
    }
    else if (fillRatio > 0.30 && fillRatio < 0.62) {
        type = "Triangle";
        confidence = 82;
    }

    return {
        type,
        confidence,
        edgePixels: main.area,
        edgeDensity: fillRatio.toFixed(4),
        aspectRatio: aspect.toFixed(3),
        centerX: Math.round((main.minX + main.maxX) / 2),
        centerY: Math.round((main.minY + main.maxY) / 2),
        topDensity: "-",
        bottomDensity: "-",
        leftDensity: "-",
        rightDensity: "-"
    };

    function getGray(x, y) {
        x = Math.max(0, Math.min(width - 1, x));
        y = Math.max(0, Math.min(height - 1, y));

        const i = (y * width + x) * 4;
        return 0.299 * imageData[i] + 0.587 * imageData[i + 1] + 0.114 * imageData[i + 2];
    }
}

function emptyAnalysis(sel) {
    return {
        type: "Unknown",
        confidence: 0,
        edgePixels: 0,
        edgeDensity: "0.0000",
        aspectRatio: "0.000",
        centerX: Math.round(sel.x + sel.width / 2),
        centerY: Math.round(sel.y + sel.height / 2),
        topDensity: "-",
        bottomDensity: "-",
        leftDensity: "-",
        rightDensity: "-"
    };
}

function clearSelection() {
    selection = null;
    shapeInfo.innerHTML = "Selection cleared. In Shape Inspector mode, select an area around one shape.";
    if (loadedImage) processImage();
}