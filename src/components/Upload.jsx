
import { useRef, useState } from "react";

function Upload() {
  const [file, setFile] = useState(null);
  const [progress, setProgress] = useState(0);
  const [status, setStatus] = useState("");
  const [uploading, setUploading] = useState(false);
  const xhrRef = useRef(null);

  function handleFileChange(event) {
    const selectedFile = event.target.files[0];

    setStatus("");
    setProgress(0);
    setFile(null);

    if (!selectedFile) return;

    const allowedTypes = [
      "image/jpeg",
      "image/png",
      "application/pdf",
    ];

    if (!allowedTypes.includes(selectedFile.type)) {
      setStatus("Only JPG, PNG and PDF files are allowed.");
      event.target.value = "";
      return;
    }

    if (selectedFile.size > 5 * 1024 * 1024) {
      setStatus("File size must be less than 5 MB.");
      event.target.value = "";
      return;
    }

    setFile(selectedFile);
    setStatus("File selected successfully.");
  }

  function startUpload() {
    if (!file) return;

    const xhr = new XMLHttpRequest();
    xhrRef.current = xhr;

    const formData = new FormData();
    formData.append("file", file);

    setUploading(true);
    setProgress(0);
    setStatus("Uploading...");

    xhr.open("POST", "http://localhost:5000/api/upload");

    const token = sessionStorage.getItem("accessToken");

    if (token) {
      xhr.setRequestHeader("Authorization", `Bearer ${token}`);
    }

    xhr.upload.onprogress = (event) => {
      if (event.lengthComputable) {
        const percentage = Math.round(
          (event.loaded / event.total) * 100
        );
        setProgress(percentage);
      }
    };

    xhr.onload = () => {
      setUploading(false);

      if (xhr.status >= 200 && xhr.status < 300) {
        setStatus("Upload completed successfully.");
      } else {
        setStatus(`Upload failed: ${xhr.status}`);
      }

      xhrRef.current = null;
    };

    xhr.onerror = () => {
      setUploading(false);
      setStatus("Network error during upload.");
      xhrRef.current = null;
    };

    xhr.onabort = () => {
      setUploading(false);
      setStatus("Upload cancelled.");
      xhrRef.current = null;
    };

    xhr.send(formData);
  }

  function cancelUpload() {
    xhrRef.current?.abort();
  }

  return (
    <section style={{
      background: "white",
      padding: "20px",
      marginTop: "20px",
      borderRadius: "12px"
    }}>
      <h2>File Upload</h2>

      <input
        type="file"
        accept=".jpg,.jpeg,.png,.pdf"
        onChange={handleFileChange}
        disabled={uploading}
      />

      {file && <p>Selected: {file.name}</p>}

      <div style={{
        background: "#eee",
        height: "12px",
        borderRadius: "8px",
        margin: "15px 0"
      }}>
        <div style={{
          width: `${progress}%`,
          height: "12px",
          background: "green",
          borderRadius: "8px",
          transition: "width 0.2s"
        }} />
      </div>

      <p>Progress: {progress}%</p>

      <button onClick={startUpload} disabled={!file || uploading}>
        Start Upload
      </button>

      <button
        onClick={cancelUpload}
        disabled={!uploading}
        style={{ marginLeft: "10px" }}
      >
        Cancel Upload
      </button>

      {status && <p role="status">{status}</p>}
    </section>
  );
}

export default Upload;
