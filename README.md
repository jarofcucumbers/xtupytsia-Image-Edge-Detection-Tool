# Shape Detection Studio

Interactive multimedia web application focused on edge detection, image analysis, and basic geometric shape recognition using computer vision algorithms implemented directly in the browser with JavaScript and HTML5 Canvas.

The project was created as a semester assignment for a multimedia and image processing course.

---

# Author

**Anatolii Tupytsia**

---

# Project Description

The application allows the user to:

- upload custom images,
- apply edge detection using the Sobel operator,
- analyze image gradients,
- overlay detected edges over the original image,
- connect broken edges using morphological operations,
- manually select specific image regions,
- analyze selected objects,
- estimate geometric shape types,
- display object properties,
- export processed images.

The entire application runs fully inside the web browser without requiring any backend server.

---

# Technologies Used

The project uses only frontend technologies:

- HTML5
- CSS3
- JavaScript (Vanilla JS)
- HTML5 Canvas API

The project does not use:

- backend server,
- database,
- external API,
- frameworks.

---

# Application Features

## 1. Image Upload

Users can upload custom images using:

- file input,
- browser drag & drop interface.

Supported formats:

- JPG
- JPEG
- PNG

---

# 2. Edge Detection

The application implements the Sobel operator for edge detection.

Users can adjust:

- threshold sensitivity,
- edge connection intensity,
- Gaussian Blur.

The result is a binary edge map of objects.

---

# 3. Overlay Mode

Detected edges can be rendered directly over the original image.

This allows users to visualize:

- the original image,
- detected edges,
- high-contrast areas.

---

# 4. Gradient Analysis

The application can separately display:

## Gradient X

Horizontal intensity changes.

## Gradient Y

Vertical intensity changes.

These modes help analyze:

- edge orientation,
- contrast,
- image intensity direction changes.

---

# 5. Gaussian Blur

Before applying the Sobel filter, users can enable Gaussian Blur.

Purpose:

- noise reduction,
- more stable edge detection,
- better edge connection.

A 3x3 Gaussian kernel is used.

---

# 6. Morphological Operations

The project implements basic morphological operations:

## Dilation

Expands edges.

## Erosion

Shrinks edges.

These operations are used for:

- connecting broken edges,
- removing small gaps,
- stabilizing object contours.

---

# 7. Shape Inspector

The main feature of the project.

Users can:

1. enable Shape Inspector mode,
2. manually select a region with the mouse,
3. analyze a specific object.

The application then:

- finds the dominant object,
- calculates the bounding box,
- determines the object center,
- computes aspect ratio,
- analyzes fill ratio,
- estimates the geometric object type.

---

# Recognized Objects

The project can estimate:

- Circle
- Triangle
- Square
- Rectangle
- Unknown object

Recognition is heuristic-based using:

- aspect ratio,
- fill ratio,
- object size,
- bounding box density.

---

# Displayed Object Properties

After object analysis, the application displays:

- object type,
- confidence score,
- object center,
- bounding box dimensions,
- object pixel count,
- fill ratio,
- aspect ratio.

---

# Result Export

Users can export the processed image using the button:

Download Result

The output image is saved in PNG format.

---

# Project Architecture

The project contains three main files:

## index.html

Frontend interface of the application.

Contains:

- control elements,
- canvas elements,
- information panels.

---

## style.css

Application visualization layer.

Contains:

- dark mode design,
- responsive layout,
- control styling,
- canvas layout.

---

## script.js

Main project logic.

Contains implementations of:

- Sobel operator,
- Gaussian blur,
- morphological operations,
- shape detection algorithm,
- canvas rendering system,
- image export.

---

# Algorithms Used

## Sobel Operator

Used for edge detection.

Kernel X:

-1 0 1
-2 0 2
-1 0 1

Kernel Y:

-1 -2 -1
 0  0  0
 1  2  1

---

# Gaussian Blur

Used kernel:

1 2 1
2 4 2
1 2 1

---

# Connected Component Analysis

The project implements a BFS-based algorithm for:

- object extraction,
- pixel grouping,
- dominant object detection.

---

# Advantages of the Project

- fully frontend-based,
- works offline,
- browser-only execution,
- no installation required,
- immediate response,
- interactive object analysis.

---

# Project Limitations

The project uses heuristic object recognition, therefore:

- highly complex objects may not be recognized correctly,
- overlapping objects may reduce accuracy,
- heavy image noise may affect detection quality.

However, the application works reliably for:

- basic geometric shapes,
- high-contrast objects,
- technical and illustrative images.

---

# Running the Project

The project does not require any backend.

Simply:

1. open the project folder,
2. run `index.html`,
3. or use Live Server in VS Code.

---

# Example Workflow

1. Upload an image.
2. Adjust threshold sensitivity.
3. Enable Gaussian Blur.
4. Apply Edge Detection.
5. Enable Shape Inspector.
6. Select an object with the mouse.
7. View the analysis results.

---

# Possible Future Improvements

Potential future upgrades:

- Hough Transform,
- automatic object segmentation,
- polygon detection,
- machine learning classification,
- OpenCV WebAssembly integration,
- real-time webcam processing,
- automatic multi-object detection.

---

# Conclusion

The project demonstrates the capabilities of modern frontend image processing using HTML5 Canvas and JavaScript.

The application combines:

- multimedia processing,
- edge detection,
- computer vision,
- geometric object analysis,
- interactive user interface.

The entire solution works fully statically without requiring server infrastructure, ensuring long-term usability and easy deployment.