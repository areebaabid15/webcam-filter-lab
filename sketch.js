/*
PROJECT COMMENTARY
-------------------

In this project, real-time face detection, image filtering, and a webcam-based interactive extension were implemented.
The objective was to record live video, identify faces, perform color channel thresholding, and apply filters including pixelation, blur, grayscale, and colorspace conversion.
To demonstrate how technical features could be stretched into a distinctive interactive experience, a creative extension was also created.

FINDINGS:
I discovered that distinct effects were achieved by thresholding the red, green, and blue channels. 
The blue channel produced darker, less recognizable images, the green channel maintained detail and clarity, while the red channel emphasized skin tones. 
Investigating the YCbCr and HSL color spaces demonstrated how thresholding becomes more flexible and accurate when luminance and chrominance are separated.

PROBLEMS:
Several challenges were encountered throughout the project.Initially, the face detection boxes were misaligned, overlapping with the top-left preview instead of the designated area.
This was fixed so that the frozen image displays a red box after the snapshot is taken, but live detection now only shows in the bottom-left box with a green bounding box.
Another issue was that filters such as grayscale and blur were being applied to the live feed instead of the frozen snapshot, which was fixed by ensuring the filters only worked when the program was in frozen mode.
The sliding puzzle extension also presented difficulties, as the puzzle initially started in a solved state or disappeared when tiles were moved using the arrow keys.
This was resolved by scrambling the puzzle through random legal moves, ensuring it remained solvable while maintaining functionality.

TARGET:
Overall, the project achieved its primary objectives. Face identification, filtering, and thresholding all worked as expected, and the extension added originality to the design.
Had I approached it differently, I would have initiated the extension early rather than implementing it late, thereby affording additional time to enhance the game and elevate its graphics.
I would prioritize defining the interaction flow early to prevent time wasted on troubleshooting.

EXTENSION:
The extension was a 3x3 sliding puzzle built from the detected face image. After taking a snapshot, pressing the number 9 key activates the puzzle in a 300x300 box on the right.
The face is segmented into tiles, which are randomized and updated in real-time as the user manipulates them using the arrow keys. 
A move counter tracks the number of attempts, and a "Solved!" notification is displayed upon completion.
The extension is distinctive since it employs visuals for both image processing and an interactive gaming experience.


*/

let app;

function setup() {
  app = new FaceApp();
  app.setup();
}

function draw() {
  app.draw();
}

function keyPressed() {
  app.onKeyPressed(key, keyCode);
}

//App
class FaceApp {
  constructor() {
    this.w = 320;// camera source size (we keep 320x240 for the capture itself)
    this.h = 240;

    this.capture = null;
    this.video = null;

    this.detector = new FaceDetector(160, 120, 2); // objectdetect
    this.ui = new UIControls();

    this.liveFaceBox = null;
    this.frozenFaceBox = null;
    this.snapImage = null;
    this.isFrozen = false; // snapshot toggle

    this.faceMode = 0; // 0 = normal, 1 = grey, 2 = blur, 3 = colour convert, 4 = pixelate
    this.detectedFace = null; // cropped face 

    this.puzzle = new PuzzleGame(3);
  }

  setup() {
    createCanvas(1000, 800);
    pixelDensity(1);

    //webcam
    this.capture = createCapture(VIDEO);
    this.capture.size(this.w, this.h);
    this.capture.hide();
    this.video = this.capture;

    this.detector.init();

    this.ui.build(() => this.onSnapToggle());
  }

  onSnapToggle() {
    if (!this.isFrozen) {
      // make a 160x120 snapshot
      let frame = this.capture.get();
      frame.resize(160, 120);
      this.snapImage = createImage(160, 120);
      this.snapImage.copy(frame, 0, 0, 160, 120, 0, 0, 160, 120);

      if (this.liveFaceBox) {
        this.frozenFaceBox = {
          x: this.liveFaceBox.x,
          y: this.liveFaceBox.y,
          w: this.liveFaceBox.w,
          h: this.liveFaceBox.h
        };
      } else {
        this.frozenFaceBox = null;
      }
      this.isFrozen = true; // pause live detection
    } else {
      // unfreeze
      this.isFrozen = false;
      this.frozenFaceBox = null;
    }
  }

  // white grid boxes
  drawGridBoxes() {
    for (let i = 0; i < 4; i++) { fill("white"); rect(50,  150 + i * 170, 160, 120); }
    for (let i = 0; i < 4; i++) { fill("white"); rect(240, 150 + i * 170, 160, 120); }
    for (let i = 0; i < 4; i++) { fill("white"); rect(430, 150 + i * 170, 160, 120); }
  }

  draw() {
    background("grey");
    this.drawGridBoxes();

  // image source for tiles
    let src = (this.isFrozen && this.snapImage) ? this.snapImage : this.video;

    image(src, 50, 20, 160, 120);
    image(src, 50, 490, 160, 120);

    // filters
    image(Filters.grayScale(src), 240, 20, 160, 120);
    image(Filters.redChannel(src),   50,  150, 160, 120);
    image(Filters.greenChannel(src), 240, 150, 160, 120);
    image(Filters.blueChannel(src),  430, 150, 160, 120);

    image(Filters.thresholdRed(src, this.ui.redSlider.value()),     50,  320, 160, 120);
    image(Filters.thresholdGreen(src, this.ui.greenSlider.value()), 240, 320, 160, 120);
    image(Filters.thresholdBlue(src, this.ui.blueSlider.value()),   430, 320, 160, 120);

    image(Filters.rgbToYCbCr(src), 240, 490, 160, 120);
    image(Filters.rgbToHSL(src),   430, 490, 160, 120);

    image(Filters.thresholdYCbCr(src, this.ui.ycbcrSlider.value()), 240, 660, 160, 120);
    image(Filters.thresholdHSL(src, this.ui.hslSlider.value()),     430, 660, 160, 120);

    // live detection (ONLY when not frozen)
    if (!this.isFrozen) {
      this.liveFaceBox = this.detector.detectBest(this.capture);
    }

    // live feed in bottom-left
    if (!this.isFrozen && this.video) {
      image(this.video, 50, 660, 160, 120);
      if (this.liveFaceBox) {
        noFill(); stroke(0, 255, 0); strokeWeight(2);
        rect(50 + this.liveFaceBox.x, 660 + this.liveFaceBox.y, this.liveFaceBox.w, this.liveFaceBox.h);
      }
    }

      // === FROZEN MODE: show snapshot and apply filters in the face detection box ===
    if (this.isFrozen && this.snapImage) {
      image(this.snapImage, 50, 660, 160, 120);
      if (this.frozenFaceBox) {
        noFill(); stroke(255, 0, 0); strokeWeight(2);
        rect(50 + this.frozenFaceBox.x, 660 + this.frozenFaceBox.y, this.frozenFaceBox.w, this.frozenFaceBox.h);
      }
    }

    if (this.isFrozen && this.snapImage) {
      image(this.snapImage, 50, 660, 160, 120);

      if (this.frozenFaceBox) {     // draw red box
        noFill(); stroke(255, 0, 0); strokeWeight(2);
        rect(50 + this.frozenFaceBox.x, 660 + this.frozenFaceBox.y, this.frozenFaceBox.w, this.frozenFaceBox.h);

        // grab EXACT region from the canvas (coords in the bottom-left cell
        let rx = Math.round(50 + this.frozenFaceBox.x);
        let ry = Math.round(660 + this.frozenFaceBox.y);
        let rw = Math.max(1, Math.round(this.frozenFaceBox.w));
        let rh = Math.max(1, Math.round(this.frozenFaceBox.h));
        this.detectedFace = get(rx, ry, rw, rh);

         // apply selected filter
        if (this.faceMode === 1) this.detectedFace = Filters.grayScale(this.detectedFace);
        else if (this.faceMode === 2) this.detectedFace = Filters.blur(this.detectedFace);
        else if (this.faceMode === 3) this.detectedFace = Filters.rgbToHSL(this.detectedFace);
        else if (this.faceMode === 4) this.detectedFace = Filters.pixelate(this.detectedFace);

        if (this.faceMode !== 9) {
          image(this.detectedFace, rx, ry, rw, rh);
        }
      }
    }

    // ================== EXTENSION AREA ==================

    fill("white");
    rect(620, 150, 300, 300);

    if (this.isFrozen && this.faceMode === 9 && this.puzzle.inited) {
      this.puzzle.draw(620, 150, 300, 300);
    }

    // instructions under extension box
    if (this.isFrozen) {
      noStroke(); fill(255);
      textSize(14); textAlign(CENTER, TOP);
      text(
        "\n\nSliding Puzzle Game\n\n" +
        "1. Press '9' to start the sliding puzzle.\n" +
        "2. Use arrow keys ↑ ↓ ← → to slide tiles.\n" +
        "3. Strategy: move tiles one by one to\n" +
        "   arrange them back into your face.\n" +
        "4. Keep track of your moves below the puzzle.\n" +
        "5. Press Snap again to exit puzzle mode.",
        620 + 150, 470// centered under box
      );
    }
  }

  //key controls for adding filters and controlling puzzle
  onKeyPressed(k, kc) {
    if (k === '1') this.faceMode = 1;
    else if (k === '2') this.faceMode = 2;
    else if (k === '3') this.faceMode = 3;
    else if (k === '4') this.faceMode = 4;
    else if (k === '9') {
      this.faceMode = 9;
      if (this.detectedFace) this.puzzle.init(this.detectedFace);
    }

    // puzzle controls
    if (this.faceMode === 9) {
      if (kc === LEFT_ARROW)  this.puzzle.move(1, 0);
      if (kc === RIGHT_ARROW) this.puzzle.move(-1, 0);
      if (kc === UP_ARROW)    this.puzzle.move(0, 1);
      if (kc === DOWN_ARROW)  this.puzzle.move(0, -1);
    }
  }
}

//Detector
class FaceDetector {
  constructor(w, h, scale) {
    this.w = w;
    this.h = h;
    this.scale = scale;
    this.detector = null;
    this.tmp = null;
  }

  init() {
    this.detector = new objectdetect.detector(this.w, this.h, this.scale, objectdetect.frontalface);
    this.tmp = createImage(this.w, this.h);
  }

  detectBest(capture) {
    this.tmp.copy(
      capture,
      0, 0, capture.width, capture.height,
      0, 0, this.tmp.width, this.tmp.height
    );

    // copy current cam into 160x120 temp image for detection
    //run detector on the temp canvas 
    // pick biggest face with score > 3 (simple, reliable)
    let faces = this.detector.detect(this.tmp.canvas);
    let best = null;
    let bestArea = -1;

    for (let i = 0; i < faces.length; i++) {
      let f = faces[i]; // [x, y, w, h, score]
      let score = f[4];
      if (score > 3) {
        let area = f[2] * f[3];
        if (area > bestArea) {
          bestArea = area;
          best = { x: f[0], y: f[1], w: f[2], h: f[3] };
        }
      }
    }
    return best;
  }
}

//UI 
class UIControls {
  constructor() {
    this.redSlider = null;
    this.greenSlider = null;
    this.blueSlider = null;
    this.ycbcrSlider = null;
    this.hslSlider = null;
    this.snapBtn = null;
  }
  
  // button
  build(onSnap) {
    this.snapBtn = createButton("Take a snap!");
    this.snapBtn.position(width / 2 - 50, 80);
    this.snapBtn.style("font-size", "18px");
    this.snapBtn.style("padding", "10px 20px");
    this.snapBtn.mousePressed(onSnap);

    //slider
    this.redSlider   = createSlider(0, 255, 128, 1); this.redSlider.position(60, 300);
    this.greenSlider = createSlider(0, 255, 128, 1); this.greenSlider.position(250, 300);
    this.blueSlider  = createSlider(0, 255, 128, 1); this.blueSlider.position(450, 300);
    this.ycbcrSlider = createSlider(0, 255, 128, 1); this.ycbcrSlider.position(250, 640);
    this.hslSlider   = createSlider(0, 255, 128, 1); this.hslSlider.position(450, 640);
  }
}

//Filters
class Filters {
  static grayScale(img) {
    let out = createImage(img.width, img.height);
    out.loadPixels(); img.loadPixels();
    for (let x = 0; x < out.width; x++) {
      for (let y = 0; y < out.height; y++) {
        let i = (x + y * img.width) * 4;
        let r = img.pixels[i];
        let g = img.pixels[i + 1];
        let b = img.pixels[i + 2];
        let gray = (r + g + b) / 3;
        gray = gray * 1.2;
        if (gray > 255) gray = 255;
        out.pixels[i]     = gray;
        out.pixels[i + 1] = gray;
        out.pixels[i + 2] = gray;
        out.pixels[i + 3] = 255;
      }
    }
    out.updatePixels();
    return out;
  }

  static redChannel(img) {
    let out = createImage(img.width, img.height);
    out.loadPixels(); img.loadPixels();
    for (let x = 0; x < out.width; x++) {
      for (let y = 0; y < out.height; y++) {
        let i = (x + y * img.width) * 4;
        let r = img.pixels[i];
        out.pixels[i] = r; out.pixels[i+1] = 0; out.pixels[i+2] = 0; out.pixels[i+3] = 255;
      }
    }
    out.updatePixels();
    return out;
  }

  static greenChannel(img) {
    let out = createImage(img.width, img.height);
    out.loadPixels(); img.loadPixels();
    for (let x = 0; x < out.width; x++) {
      for (let y = 0; y < out.height; y++) {
        let i = (x + y * img.width) * 4;
        let g = img.pixels[i + 1];
        out.pixels[i] = 0; out.pixels[i+1] = g; out.pixels[i+2] = 0; out.pixels[i+3] = 255;
      }
    }
    out.updatePixels();
    return out;
  }

  static blueChannel(img) {
    let out = createImage(img.width, img.height);
    out.loadPixels(); img.loadPixels();
    for (let x = 0; x < out.width; x++) {
      for (let y = 0; y < out.height; y++) {
        let i = (x + y * img.width) * 4;
        let b = img.pixels[i + 2];
        out.pixels[i] = 0; out.pixels[i+1] = 0; out.pixels[i+2] = b; out.pixels[i+3] = 255;
      }
    }
    out.updatePixels();
    return out;
  }

  static thresholdRed(img, t) {
    let out = createImage(img.width, img.height);
    out.loadPixels(); img.loadPixels();
    for (let x = 0; x < out.width; x++) {
      for (let y = 0; y < out.height; y++) {
        let i = (x + y * out.width) * 4;
        let r = img.pixels[i];
        if (r > t) { out.pixels[i]=255; out.pixels[i+1]=0; out.pixels[i+2]=0; }
        else { out.pixels[i]=0; out.pixels[i+1]=0; out.pixels[i+2]=0; }
        out.pixels[i+3]=255;
      }
    }
    out.updatePixels();
    return out;
  }

  static thresholdGreen(img, t) {
    let out = createImage(img.width, img.height);
    out.loadPixels(); img.loadPixels();
    for (let x = 0; x < out.width; x++) {
      for (let y = 0; y < out.height; y++) {
        let i = (x + y * out.width) * 4;
        let g = img.pixels[i + 1];
        if (g > t) { out.pixels[i]=0; out.pixels[i+1]=255; out.pixels[i+2]=0; }
        else { out.pixels[i]=0; out.pixels[i+1]=0; out.pixels[i+2]=0; }
        out.pixels[i+3]=255;
      }
    }
    out.updatePixels();
    return out;
  }

  static thresholdBlue(img, t) {
    let out = createImage(img.width, img.height);
    out.loadPixels(); img.loadPixels();
    for (let x = 0; x < out.width; x++) {
      for (let y = 0; y < out.height; y++) {
        let i = (x + y * out.width) * 4;
        let b = img.pixels[i + 2];
        if (b > t) { out.pixels[i]=0; out.pixels[i+1]=0; out.pixels[i+2]=255; }
        else { out.pixels[i]=0; out.pixels[i+1]=0; out.pixels[i+2]=0; }
        out.pixels[i+3]=255;
      }
    }
    out.updatePixels();
    return out;
  }

  static rgbToHSL(img) {
    let out = createImage(img.width, img.height);
    out.loadPixels(); img.loadPixels();
    for (let x = 0; x < out.width; x++) {
      for (let y = 0; y < out.height; y++) {
        let i = (x + y * img.width) * 4;
        let r = img.pixels[i] / 255;
        let g = img.pixels[i + 1] / 255;
        let b = img.pixels[i + 2] / 255;

        // RGB to HSL conversion
        let max = Math.max(r,g,b), min = Math.min(r,g,b);
        let h, s, l = (max + min) / 2;

        if (max === min) { h = 0; s = 0; }
        else {
          let d = max - min;
          s = l > 0.5 ? d / (2 - max - min) : d / (max + min);
          if (max === r) h = (g - b) / d + (g < b ? 6 : 0);
          else if (max === g) h = (b - r) / d + 2;
          else h = (r - g) / d + 4;
          h = h / 6;
        }

        // Convert to 0-255 range for display
        out.pixels[i]     = h * 255; //h channel
        out.pixels[i + 1] = s * 255; //s channel
        out.pixels[i + 2] = l * 255; //l channnel
        out.pixels[i + 3] = 255; //alpha
      }
    }
    out.updatePixels();
    return out;
  }

  static rgbToYCbCr(img) {
    let out = createImage(img.width, img.height);
    out.loadPixels(); img.loadPixels();
    for (let x = 0; x < out.width; x++) {
      for (let y = 0; y < out.height; y++) {
        let i = (x + y * img.width) * 4;
        let r = img.pixels[i];
        let g = img.pixels[i + 1];
        let b = img.pixels[i + 2];

        // RGB to YCbCr conversion
        let Y  = 0.299 * r + 0.587 * g + 0.114 * b;
        let Cb = 128 - 0.168736 * r - 0.331264 * g + 0.5 * b;
        let Cr = 128 + 0.5 * r - 0.418688 * g - 0.081312 * b;

        out.pixels[i]     = constrain(Y, 0, 255); //y channel
        out.pixels[i + 1] = constrain(Cb, 0, 255); //cb channel
        out.pixels[i + 2] = constrain(Cr, 0, 255); //cr channel
        out.pixels[i + 3] = 255; //alpha
      }
    }
    out.updatePixels();
    return out;
  }

  static thresholdHSL(img, threshold) {
    let out = createImage(img.width, img.height);
    out.loadPixels(); img.loadPixels();
    for (let x = 0; x < out.width; x++) {
      for (let y = 0; y < out.height; y++) {
        let i = (x + y * img.width) * 4;
        let r = img.pixels[i] / 255;
        let g = img.pixels[i + 1] / 255;
        let b = img.pixels[i + 2] / 255;

        let max = Math.max(r,g,b), min = Math.min(r,g,b);
        let l = (max + min) / 2;
        let s, h;

        if (max === min) { s = 0; h = 0; }
        else {
          let d = max - min;
          s = l > 0.5 ? d / (2 - max - min) : d / (max + min);
          if (max === r) h = (g - b) / d + (g < b ? 6 : 0);
          else if (max === g) h = (b - r) / d + 2;
          else h = (r - g) / d + 4;
          h = h / 6;
        }

        // Threshold based on saturation
        if (s * 255 > threshold) {
          out.pixels[i]=255; out.pixels[i+1]=255; out.pixels[i+2]=255;
        } else {
          out.pixels[i]=0; out.pixels[i+1]=0; out.pixels[i+2]=0;
        }
        out.pixels[i+3]=255;
      }
    }
    out.updatePixels();
    return out;
  }

  static thresholdYCbCr(img, threshold) {
    let out = createImage(img.width, img.height);
    out.loadPixels(); img.loadPixels();
    for (let x = 0; x < out.width; x++) {
      for (let y = 0; y < out.height; y++) {
        let i = (x + y * img.width) * 4;
        let r = img.pixels[i];
        let g = img.pixels[i + 1];
        let b = img.pixels[i + 2];

        let Cr = 128 + 0.5 * r - 0.418688 * g - 0.081312 * b;

        // Threshold on Cr
        if (Cr > threshold) {
          out.pixels[i]=255; out.pixels[i+1]=255; out.pixels[i+2]=255;
        } else {
          out.pixels[i]=0; out.pixels[i+1]=0; out.pixels[i+2]=0;
        }
        out.pixels[i+3]=255;
      }
    }
    out.updatePixels();
    return out;
  }

  //blurs the face on pressing 3
  static blur(img) {
    let out = img.get();
    out.filter(BLUR, 6); //  to tweak radius if needed
    return out;
  }

  //pixelates the face on pressing 4
  static pixelate(img) {
    // first greyscale, then 5x5 block average
    let gray = Filters.grayScale(img);
    let out = createImage(gray.width, gray.height);
    out.loadPixels(); gray.loadPixels();

    let step = 5;
    for (let y = 0; y < gray.height; y += step) {
      for (let x = 0; x < gray.width; x += step) {
        // average intensity in block
        let sum = 0, cnt = 0;
        let yMax = Math.min(y + step, gray.height);
        let xMax = Math.min(x + step, gray.width);
        for (let yy = y; yy < yMax; yy++) {
          for (let xx = x; xx < xMax; xx++) {
            let i = (xx + yy * gray.width) * 4;
            sum += gray.pixels[i]; // R channel (gray image => R=G=B)
            cnt++;
          }
        }
        let ave = cnt ? (sum / cnt) : 0;

        for (let yy = y; yy < yMax; yy++) {
          for (let xx = x; xx < xMax; xx++) {
            let i = (xx + yy * gray.width) * 4;
            out.pixels[i]=ave; out.pixels[i+1]=ave; out.pixels[i+2]=ave; out.pixels[i+3]=255;
          }
        }
      }
    }
    out.updatePixels();
    return out;
  }
}

//Extension 
class PuzzleGame {
  constructor(size) {
    this.size = size;
    this.tiles = [];
    this.empty = {x: size-1, y: size-1};
    this.inited = false;
    this.moveCount = 0;
  }

  init(faceImg) {
    this.tiles = [];
    let tw = int(faceImg.width / this.size);
    let th = int(faceImg.height / this.size);

    // build solved board
    for (let y = 0; y < this.size; y++) {
      for (let x = 0; x < this.size; x++) {
        if (x === this.size - 1 && y === this.size - 1) continue; // last empty
        let tile = faceImg.get(x * tw, y * th, tw, th);
        this.tiles.push({img: tile, x: x, y: y, correctX: x, correctY: y});
      }
    }

    // start with empty in bottom-right
    this.empty = {x: this.size - 1, y: this.size - 1};

    // scramble by making random legal moves
    for (let i = 0; i < 200; i++) {
      let dir = floor(random(4));
      if (dir === 0) this.move(1, 0); //left
      else if (dir === 1) this.move(-1, 0); //right
      else if (dir === 2) this.move(0, 1); //up
      else if (dir === 3) this.move(0, -1); //down
    }

    this.inited = true;
    this.moveCount = 0;
  }

  draw(rx, ry, rw, rh) {
    let tw = int(rw / this.size);
    let th = int(rh / this.size);
    for (let i = 0; i < this.tiles.length; i++) {
      let t = this.tiles[i];
      image(t.img, rx + t.x * tw, ry + t.y * th, tw, th);
    }

    // empty tile outline
    noFill(); stroke(255, 0, 0); strokeWeight(2);
    rect(rx + this.empty.x * tw, ry + this.empty.y * th, tw, th);

    // check solved
    if (this.isSolved()) {
      noStroke(); fill(0, 200, 0);
      textSize(20); textAlign(CENTER, CENTER);
      text("Solved in " + this.moveCount + " moves!", rx + rw / 2, ry + rh / 2);
    }

    // moves counter
    noStroke(); fill(0);
    textSize(16); textAlign(CENTER, CENTER);
    text("Moves: " + this.moveCount, rx + rw / 2, ry + rh + 20);
  }

  move(dx, dy) {
    let nx = this.empty.x + dx;
    let ny = this.empty.y + dy;

    // inside bounds
    if (nx < 0 || nx >= this.size || ny < 0 || ny >= this.size) return;

    for (let i = 0; i < this.tiles.length; i++) {
      let t = this.tiles[i];
      if (t.x === nx && t.y === ny) {
        t.x = this.empty.x;
        t.y = this.empty.y;
        this.empty = {x: nx, y: ny};
        this.moveCount++;
        break;
      }
    }
  }

  //verifying that every puzzle tile has been returned to its proper location.
  isSolved() {
    for (let i = 0; i < this.tiles.length; i++) {
      let t = this.tiles[i];
      if (t.x !== t.correctX || t.y !== t.correctY) return false;
    }
    return true;
  }
}