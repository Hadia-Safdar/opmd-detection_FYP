import { useState, useRef } from "react";
import api from "../services/api";
import html2canvas from "html2canvas";
import jsPDF from "jspdf";
import autoTable from "jspdf-autotable";

export default function Diagnose() {

const [file,setFile]=useState(null);
const [preview,setPreview]=useState(null);
const [result,setResult]=useState(null);
const [loading,setLoading]=useState(false);
const [showCamera,setShowCamera]=useState(false);

const [patientName,setPatientName]=useState("");
const [age,setAge]=useState("");
const [gender,setGender]=useState("");

const videoRef=useRef(null);
const canvasRef=useRef(null);
const reportRef=useRef(null);

const CLASS_NAMES=["Healthy","Benign","OPMD","OCA"];

/* ================= DRAG DROP ================= */

const handleDrop=(e)=>{
e.preventDefault();
const f=e.dataTransfer.files[0];
if(!f) return;
setFile(f);
setPreview(URL.createObjectURL(f));
};

const handleFile=(e)=>{
const f=e.target.files[0];
if(!f) return;
setFile(f);
setPreview(URL.createObjectURL(f));
};

/* ================= CAMERA ================= */

const openCamera=async()=>{
setShowCamera(true);
const stream=await navigator.mediaDevices.getUserMedia({video:true});
videoRef.current.srcObject=stream;
};

const captureImage=()=>{
const canvas=canvasRef.current;
const video=videoRef.current;

canvas.width=video.videoWidth;
canvas.height=video.videoHeight;

canvas.getContext("2d").drawImage(video,0,0);

const img=canvas.toDataURL("image/png");

setPreview(img);
setShowCamera(false);
};

/* ================= AI ANALYSIS ================= */

const analyze=async()=>{
if(!file && !preview) return;

setLoading(true);

try{
const res=await api.predictImage(file);
setResult(res);
}catch(e){
console.error(e);
alert("Prediction failed");
}

setLoading(false);
};
/* ================= Download Report ================= */
const downloadReport = () => {

if (!result) return;

const doc = new jsPDF();

/* ================= GET USER ================= */

const user = JSON.parse(localStorage.getItem("user"));
const patientName = user?.full_name || "Unknown";
const age = user?.age || "N/A";
const gender = user?.gender || "N/A";

/* ================= HEADER ================= */

doc.setFontSize(18);
doc.text("OP-Scan AI Diagnostic Report", 20, 20);

doc.setFontSize(10);
doc.text("AI-powered Oral Lesion Screening System", 20, 28);

doc.line(20, 32, 190, 32);

/* ================= PATIENT INFO ================= */

doc.setFontSize(12);

const patientInfo = [
["Patient Name", patientName],
["Age", age],
["Gender", gender],
["Report ID", Math.floor(Math.random()*100000)],
["Scan Date", new Date().toLocaleString()]
];

autoTable(doc,{
startY:38,
head:[["Patient Information",""]],
body:patientInfo,
theme:"grid",
headStyles:{fillColor:[75,85,99]}
});

/* ================= RESULT SUMMARY ================= */

const riskLevel =
result.prediction === "OPMD" ? "High Risk" :
result.prediction === "OCA" ? "Medium Risk" :
"Low Risk";

const summary = [
["Prediction", result.prediction],
["Confidence", (result.confidence*100).toFixed(1)+"%"],
["Risk Level", riskLevel]
];

autoTable(doc,{
startY:85,
head:[["Analysis Summary",""]],
body:summary,
theme:"grid",
headStyles:{fillColor:[59,130,246]}
});

/* ================= PROBABILITIES ================= */

const probRows = result.probabilities.map((val,index)=>[
CLASS_NAMES[index],
(val*100).toFixed(2)+"%"
]);

autoTable(doc,{
startY:120,
head:[["Class","Probability"]],
body:probRows,
theme:"striped",
headStyles:{fillColor:[37,99,235]}
});

/* ================= RECOMMENDATIONS ================= */

doc.setFontSize(12);
doc.text("Clinical Recommendations",20,180);

const recommendations = [
"• Consult a dental specialist for confirmation",
"• Perform clinical examination if lesion persists",
"• Follow-up imaging may be required",
"• Maintain proper oral hygiene",
"• Avoid tobacco, alcohol, and irritants"
];

doc.setFontSize(10);

recommendations.forEach((r,i)=>{
doc.text(r,20,188 + i*6);
});

/* ================= FOOTER ================= */

doc.setFontSize(8);

doc.text(
"Disclaimer: This report is AI-generated and should not replace professional medical diagnosis.",
20,
270
);

doc.text("OP-Scan AI Diagnostic System",140,285);

doc.save("OPScan_Report.pdf");

};

/* ================= RESET ================= */

const reset=()=>{
setPreview(null);
setResult(null);
setFile(null);
};

/* ================= UI ================= */

return (

<div className="diagnose-page">

<div className="diagnose-header">
<h1>AI Oral Lesion Diagnosis</h1>
<p>Upload, capture or drag an oral lesion image for AI analysis</p>
</div>

<div className="diagnose-body">

<div className="image-panel">

{!preview && (

<div
className="upload-area"
onDrop={handleDrop}
onDragOver={(e)=>e.preventDefault()}
>

<i className="fas fa-cloud-upload-alt"></i>

<h3>Upload Oral Lesion Image</h3>

<p>Drag & Drop or Click to Upload</p>

<input type="file" onChange={handleFile}/>

<div className="upload-buttons">

<button onClick={()=>document.querySelector(".upload-area input").click()}>
Upload Image
</button>

<button onClick={openCamera}>
Use Camera
</button>

</div>

</div>

)}

{preview && (

<div className="preview-section">

<div className={`scan-frame ${loading ? "scanning":""}`}>
<img src={preview}/>
<div className="heatmap"></div>
</div>

{!result && (
<button className="analyze-btn" onClick={analyze}>
Run AI Analysis
</button>
)}

</div>

)}

</div>

<div className="result-panel" ref={reportRef}>

{!result && (
<div className="placeholder">
<i className="fas fa-microscope"></i>
<p>AI results will appear here</p>
</div>
)}

{result && (
<>
<h2>{result.prediction}</h2>

<div className="confidence-circle">
<svg width="160" height="160">

<circle cx="80" cy="80" r="70" stroke="#e5e7eb" strokeWidth="12" fill="none"/>

<circle
cx="80"
cy="80"
r="70"
stroke="#3b82f6"
strokeWidth="12"
fill="none"
strokeDasharray="440"
strokeDashoffset={440-(result.confidence*440)}
strokeLinecap="round"
transform="rotate(-90 80 80)"
/>

</svg>

<div className="confidence-text">
{(result.confidence*100).toFixed(1)}%
</div>

</div>

<div className="probabilities">

{result.probabilities && result.probabilities.map((val,index)=>(

<div key={index} className="prob-item">
<span>{CLASS_NAMES[index]}</span>

<div className="bar">
<div style={{width:`${val*100}%`}}></div>
</div>

<span>{(val*100).toFixed(1)}%</span>
</div>

))}

</div>

<div className="actions">
<button onClick={downloadReport}>
Download Clinical Report
</button>

<button onClick={reset}>
New Diagnosis
</button>
</div>

</>
)}

</div>

</div>

{showCamera && (
<div className="camera-modal">
<div className="camera-box">

<video ref={videoRef} autoPlay></video>

<canvas ref={canvasRef} style={{display:"none"}}></canvas>

<div className="camera-controls">

<button onClick={captureImage}>Capture</button>

<button onClick={()=>setShowCamera(false)}>Cancel</button>

</div>

</div>
</div>
)}

</div>

);
}