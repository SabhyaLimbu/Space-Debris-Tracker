# Space Debris Tracker

A web-based platform designed to improve awareness and risk assessment of orbital debris through interactive 3D visualization and machine learning. The application combines satellite visualization with predictive analytics to help users understand collision risks and the growing challenge of space debris.

## Overview

Space Debris Tracker is built using Python, Django, React.js, CesiumJS, and Scikit-learn. The platform analyzes a dataset of 266,000 orbital event records and predicts collision probability using orbital parameters such as miss distance, relative velocity, and time to closest approach. A Groq-hosted LLaMA 3.3 70B model was also evaluated as a benchmark for prediction accuracy, interpretability, and flexibility.

### Results

- Logistic Regression ROC-AUC: **0.9983**
- LLM Accuracy: **83.3%**
- LLM F1-Score: **81.5%**

---

## Features

- Interactive 3D Earth and satellite visualization
- Orbital debris tracking and visualization
- Collision probability prediction using machine learning
- Collision risk dashboard
- Educational awareness module on space sustainability
- Dataset analysis and visualization

---

## Technology Stack

### Frontend

- React.js
- CesiumJS
- HTML
- CSS
- JavaScript

### Backend

- Python
- Django

### Machine Learning

- Scikit-learn
- Logistic Regression
- Linear Regression
- Groq API (LLaMA 3.3 70B)

---

## Dataset

- Dataset Size: 266,000 orbital event records
- Features:
  - Miss Distance
  - Relative Velocity
  - Time to Closest Approach
  - Collision Probability
