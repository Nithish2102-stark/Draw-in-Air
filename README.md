# ✋ Draw Air – Gesture-Based Drawing Web App

## 📌 Overview

Draw Air is a real-time, gesture-controlled drawing application that allows users to draw, erase, and navigate a digital canvas using only hand movements. It uses computer vision to detect hand gestures via webcam and converts them into interactive drawing actions.

---

## 🚀 Features

* ✍️ Draw using index finger
* ✋ Erase using open palm
* 🤏 Move canvas using pinch gesture
* 🎥 Real-time hand tracking (MediaPipe)
* 🎯 Smooth and stable gesture detection
* 🖥️ Works directly in browser (no installation)

---

## 🧠 Tech Stack

* HTML5, CSS3, JavaScript
* MediaPipe Hands (hand tracking)
* Canvas API (rendering)

---

## 📁 Project Structure

```
draw-air/
├── index.html
├── style.css
├── app.js
└── js/
    ├── utils.js
    ├── gesture.js
    ├── canvas.js
    └── camera.js
```

---

## ⚙️ How It Works

* Captures webcam feed using `getUserMedia`
* Detects 21 hand landmarks via MediaPipe
* Classifies gestures based on finger positions
* Renders drawing actions on HTML canvas in real time

---

## ▶️ How to Run

1. Open project folder in VS Code
2. Install **Live Server** extension
3. Right-click `index.html` → **Open with Live Server**

> ⚠️ Do not run using `file://` (camera will not work)

---

## 📸 Requirements

* Modern browser (Chrome recommended)
* Webcam enabled
* Good lighting for accurate detection

---

## 📈 Future Improvements

* Undo / Redo functionality
* Multi-hand support
* AI-based gesture classification
* Save drawings as image

---

## 📄 License

This project is for educational and demonstration purposes.
