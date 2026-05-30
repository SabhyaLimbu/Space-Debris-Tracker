import axios from "axios";
import { useState } from "react";

function TrainModel() {
  const [file, setFile] = useState<File | null>(null);
  const [target, setTarget] = useState("");
  const [modelType, setModelType] = useState("regression");

  const submit = async () => {
    if (!file) {
      alert("Please select a CSV file");
      return;
    }

    if (!target) {
      alert("Please enter target column name");
      return;
    }

    const formData = new FormData();
    formData.append("file", file);
    formData.append("target_column", target);
    formData.append("model_type", modelType);

    try {
      const res = await axios.post(
        "${import.meta.env.VITE_API_URL}/api/ml/train/",
        formData,
        {
          headers: {
            "Content-Type": "multipart/form-data",
          },
        }
      );

      console.log("Training result:", res.data);
      alert("Model trained successfully!");
    } catch (error) {
      console.error("Training failed:", error);
      alert("Training failed. Check backend logs.");
    }
  };

  return (
    <>
      <input
        type="file"
        accept=".csv"
        onChange={(e) => {
          const files = e.target.files;
          if (!files || files.length === 0) return;
          setFile(files[0]);
        }}
      />

      <input
        placeholder="Target column (e.g. price)"
        value={target}
        onChange={(e) => setTarget(e.target.value)}
      />

      <select
        value={modelType}
        onChange={(e) => setModelType(e.target.value)}
      >
        <option value="regression">Regression</option>
        <option value="logistic">Logistic</option>
      </select>

      <button onClick={submit}>Train</button>
    </>
  );
}

export default TrainModel;
