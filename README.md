Space Debris Tracker is a web-based platform designed to improve awareness and risk assessment of orbital debris through interactive visualization and machine learning. 
The system combines a 3D satellite visualization interface with predictive analytics to help users understand collision risks and the growing challenge of space debris.
Built using Python, Django, React.js, and CesiumJS, the platform analyzes a dataset of 266000 orbital event records.
Machine learning models developed with Scikit-learn use orbital parameters such as miss distance, relative velocity, and time to closest approach to estimate collision probability. 
A Groq-hosted LLaMA 3.3 70B model was also evaluated as a benchmark for prediction accuracy, interpretability, and flexibility. 
The logistic regression model achieved a ROC-AUC score of 0.9983, while the LLM-based classifier achieved 83.3% accuracy and an 81.5% F1-score on a balanced evaluation set.
The application includes an interactive 3D orbital visualization module, a collision risk dashboard, and an educational awareness section covering debris mitigation techniques and space sustainability regulations. Designed for students, researchers, educators, and policymakers, Space Debris Tracker provides an accessible alternative for exploring orbital debris without requiring professional satellite-tracking infrastructure.
