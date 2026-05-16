# 📷 Webcam Image Processing App 

A real-time image processing application built with **p5.js** that uses the webcam to perform colour space conversions, image thresholding, face detection, and privacy-enhancing filters — including a unique **sliding puzzle extension** built from the detected face.

---

## 📌 Project Overview

This application captures a live webcam feed, processes it in real time using pixel-level manipulation, and displays a 5×3 grid of filtered images. All image processing is implemented **from scratch** using p5.js pixel arrays — no external image processing libraries.

---

## ✨ Features

### Core Image Processing
| Feature | Description |
|---|---|
| **Webcam Capture** | Live feed scaled to 160×120px |
| **Grayscale + Brightness** | Converts to greyscale and increases brightness by 20%, clamped at 255 |
| **RGB Channel Split** | Separates image into Red, Green, and Blue channels |
| **Image Thresholding** | Per-channel threshold with interactive sliders (0–255) |
| **Colour Space Conversion** | RGB → YCbCr and RGB → HSL conversions |
| **Colour Space Thresholding** | Threshold applied to YCbCr (Cr channel) and HSL (saturation channel) |

### Face Detection & Privacy Filters
| Key | Filter Applied to Detected Face |
|---|---|
| `1` | Greyscale |
| `2` | Blur (unrecognisable) |
| `3` | HSL colour space conversion |
| `4` | Pixelation — 5×5 block averaging |

### 🧩 Extension — Sliding Puzzle Game
Press `9` after taking a snapshot to activate a **3×3 sliding puzzle** built from your detected face image!

- Face is segmented into tiles and scrambled via 200 random legal moves (always solvable)
- Use **arrow keys** to slide tiles back into place
- Move counter tracks attempts
- Displays **"Solved!"** message on completion

---

## 🔧 How It Works

### Pixel-Level Processing
All filters iterate directly over the p5.js pixel array:
```javascript
let i = (x + y * img.width) * 4;
// img.pixels[i]   = R
// img.pixels[i+1] = G
// img.pixels[i+2] = B
// img.pixels[i+3] = Alpha
```

### Colour Space Conversions
**YCbCr** (separates luminance from chrominance):
```
Y  =  0.299R + 0.587G + 0.114B
Cb = 128 − 0.168736R − 0.331264G + 0.5B
Cr = 128 + 0.5R − 0.418688G − 0.081312B
```

**HSL** (Hue, Saturation, Lightness):
- Computed from RGB min/max values
- Thresholding applied on the Saturation channel

### Pixelation Algorithm
```
1. Convert face to greyscale
2. Divide into 5×5 pixel blocks
3. Calculate average intensity per block
4. Fill entire block with that average
```

---

## 🚀 How to Run

```bash
# Clone the repo
git clone https://github.com/areebaabid15/webcam-filter-lab.git

# Open with VS Code Live Server or any local server
# (Direct file:// opening blocks webcam access in modern browsers)
```

---

## 🕹️ Controls

| Action | Control |
|---|---|
| Take / release snapshot | Click **"Take a snap!"** button |
| Apply greyscale to face | Press `1` |
| Apply blur to face | Press `2` |
| Apply HSL filter to face | Press `3` |
| Apply pixelation to face | Press `4` |
| Start sliding puzzle | Press `9` |
| Move puzzle tiles | Arrow keys ↑ ↓ ← → |
| Adjust thresholds | Sliders below each channel |

---

## 📁 Project Structure

```
📦 graphics-programming-webcam
 ┣ 📜 index.html
 ┣ 📜 sketch.js
 ┗ 📂 libraries/
    ┣ p5.min.js
    ┣ p5.sound.js
    ┣ objectdetect.js
    ┗ objectdetect.frontalface.js
```

---

## 🏗️ Code Architecture

The project uses **Object-Oriented Programming** with 5 classes:

- `FaceApp` — Main application controller
- `FaceDetector` — Wraps objectdetect.js for face bounding box detection
- `UIControls` — Manages sliders and snapshot button
- `Filters` — Static methods for all image processing operations
- `PuzzleGame` — Sliding puzzle extension logic

---

## 📚 Key Findings

1. **RGB thresholding** produces very different results per channel — the red channel emphasises skin tones, the green channel retains the most detail, and the blue channel produces darker, less recognisable images.
2. **YCbCr thresholding** (on the Cr channel) is more effective for skin detection since it separates colour from brightness.
3. **HSL thresholding** (on saturation) cleanly isolates colourful regions from neutral backgrounds.
4. Colour space thresholding is generally less noisy than direct RGB thresholding due to the separation of luminance and chrominance.

---

## 🛠️ Tech Stack

`JavaScript` `p5.js` `HTML5` `Webcam API` `objectdetect.js`
