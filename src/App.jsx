import { useState, useRef, useEffect } from "react"
import db from "./db"
import { useLiveQuery } from "dexie-react-hooks"
import Webcam from "react-webcam"
import ReportMap from "./ReportMap"

const RECIPIENTS = {
  "pothole": "roads@renfrewshire.example",
  "damaged sign": "roads@renfrewshire.example",
  "broken streetlight": "lighting@renfrewshire.example",
  "flooding": "drainage@renfrewshire.example",
  "other": "customerservices@renfrewshire.example"
}

function App() {
  const [description, setDescription] = useState("")
  const reports = useLiveQuery(() => db.reports.orderBy("createdAt").reverse().toArray()) ?? []

  const [category, setCategory] = useState("pothole")
  const [editingId, setEditingId] = useState(null)
  const [editText, setEditText] = useState("")
  const [photo, setPhoto] = useState(null)
  const [showCamera, setShowCamera] = useState(false) // camera only opens when needed
  const [isOnline, setIsOnline] = useState(navigator.onLine)

  const webcamRef = useRef(null)
  const videoConstraints = {
    width: 1280,
    height: 720,
    facingMode: "environment"
  }

  useEffect(() => {
    function goOnline() {
    setIsOnline(true)
    syncReports() // auto-sync when the connection comes back
    }
    
    function goOffline() { setIsOnline(false) }

    window.addEventListener("online", goOnline)
    window.addEventListener("offline", goOffline)

    return () => {
      window.removeEventListener("online", goOnline)
      window.removeEventListener("offline", goOffline)
    }
  }, [])

  function capture() {
    if (!webcamRef.current) return
    const image = webcamRef.current.getScreenshot()
    setPhoto(image)
    setShowCamera(false) // close camera after taking the photo
  }

  //change one report by its id without changing others
  function updateReport(id, changes) {
    db.reports.update(id, changes)
  }

  function deleteReport(id) {
    db.reports.delete(id)
  }

  function saveEdit() {
    updateReport(editingId, { description: editText })
    setEditingId(null)
  }

  async function syncReports() {
  // read straight from Dexie so it always has the latest reports
  const unsynced = await db.reports.filter((item) => !item.synced).toArray()

  for (const report of unsynced) {
    const response = await fetch("/api/reports", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(report)
    })
    if (response.ok) {
      updateReport(report.id, { synced: true })
    }
  }
}

  async function handleAdd() {
    if (!description.trim()) return // dont save an empty report

    //Create report straight away marked as "locating"
    const newReport = {
      category: category,
      description: description,
      createdAt: new Date().toISOString(),
      status: "locating",
      photo: photo,
      synced: false
    }
    const id = await db.reports.add(newReport)
    setPhoto(null)
    setDescription("")
    setShowCamera(false)

    //check if browser can do location
    if (!("geolocation" in navigator)) {
      updateReport(id, { status: "No location support" })
      return
    }

    navigator.geolocation.getCurrentPosition(
      (position) => {
        updateReport(id, {
          lat: position.coords.latitude,
          lng: position.coords.longitude,
          status: "located"
        })
      },
      (error) => {
        //Failure, permission denied, unavailable or timed out
        console.log("Location error:", error.message)
        updateReport(id, { status: "Location failed" })
      },
      { enableHighAccuracy: true, timeout: 10000 }
    )
  }

  return (
    <div className="app">
      <header className="app-header">
        <h1>Road Report</h1>
        <span className={isOnline ? "status online" : "status offline"}>
          {isOnline ? "Online" : "Offline"}
        </span>
      </header>

      {/* 1. New report form */}
      <div className="report-card">
        <h2 className="section-title">New report</h2>

        {showCamera && (
          <Webcam videoConstraints={videoConstraints} ref={webcamRef} screenshotFormat="image/jpeg" />
        )}

        {photo && !showCamera && <img src={photo} alt="Captured" className="photo-preview" />}

        {showCamera ? (
          <div>
            <button className="btn-primary" onClick={capture}>Capture</button>
            <button onClick={() => setShowCamera(false)}>Cancel</button>
          </div>
        ) : (
          <button className="btn-photo" onClick={() => setShowCamera(true)}>
            📷 {photo ? "Retake Photo" : "Take Photo"}
          </button>
        )}

        <select id="category" name="category" value={category} onChange={(e) => setCategory(e.target.value)}>
          <option value="pothole">Pothole</option>
          <option value="damaged sign">Damaged sign</option>
          <option value="broken streetlight">Broken streetlight</option>
          <option value="flooding">Flooding</option>
          <option value="other">Other</option>
        </select>

        <textarea
          id="description"
          name="description"
          placeholder="Describe the problem..."
          value={description}
          onChange={(e) => setDescription(e.target.value)}
        />

        <button className="btn-primary" onClick={handleAdd}>Submit Report</button>
      </div>

      {/* 2. Map */}
      <h2 className="section-title">Reports map</h2>
      <ReportMap reports={reports} />

      {/* 3. Report list */}
      <div className="list-header">
        <h2 className="section-title">Your reports</h2>
        <button onClick={syncReports}>Sync Reports</button>
      </div>

      <ul className="report-list">
        {reports.map((report) => (
          <li key={report.id} className="report-card">
            {editingId === report.id ? (
              <>
                <textarea id="edit-description" name="edit-description" value={editText} onChange={(e) => setEditText(e.target.value)} />
                <button className="btn-primary" onClick={saveEdit}>Save</button>
                <button onClick={() => setEditingId(null)}>Cancel</button>
              </>
            ) : (
              <>
                <span className="badge">{report.category}</span>
                <p className="report-desc">{report.description}</p>
                <p className="report-meta">
                  {new Date(report.createdAt).toLocaleString("en-GB")} · {report.status} · {report.synced ? "Synced" : "Not synced"}
                </p>
                <p className="report-meta">Sent to: {RECIPIENTS[report.category]}</p>
                {report.photo && <img src={report.photo} alt="Report" />}
                <button className="btn-danger" onClick={() => deleteReport(report.id)}>Delete</button>
                <button onClick={() => { setEditingId(report.id); setEditText(report.description) }}>Edit</button>
              </>
            )}
          </li>
        ))}
      </ul>
    </div>
  )
}
export default App