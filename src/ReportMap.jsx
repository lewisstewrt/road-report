import "leaflet/dist/leaflet.css";
import { MapContainer, TileLayer, Marker, Popup } from "react-leaflet";
import L from "leaflet";

const COLOURS = {
  "pothole": "#ff9900",
  "damaged sign": "#ef4444",
  "broken streetlight": "#facc15",
  "flooding": "#3b82f6",
  "other": "#a855f7",
};

function iconFor(category) {
  const colour = COLOURS[category] || COLOURS.other;
  return L.divIcon({
    className: "report-pin",
    html: `<div class="pin-dot" style="background:${colour}"></div>`,
    iconSize: [22, 22],
    iconAnchor: [11, 11],
  });
}

export default function ReportMap(props) {
  return (
    <>
      <MapContainer
        center={[55.84, -4.42]}
        zoom={13}
        style={{ height: "440px", width: "100%" }}
      >
        <TileLayer
          url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
          attribution="&copy; OpenStreetMap contributors"
        />
        {props.reports
          .filter((report) => report.lat && report.lng)
          .map((report) => (
            <Marker
              key={report.id}
              position={[report.lat, report.lng]}
              icon={iconFor(report.category)}
            >
            <Popup>
             <div className="popup">
                <strong className="popup-title">{report.category}</strong>
                <p className="popup-desc">{report.description}</p>
                <span className="popup-date">
                 {new Date(report.createdAt).toLocaleString("en-GB")}
                </span>
            </div>
        </Popup>
            </Marker>
          ))}
      </MapContainer>

      <div className="map-legend">
        {Object.entries(COLOURS).map(([name, colour]) => (
          <span key={name} className="legend-item">
            <span className="legend-dot" style={{ background: colour }}></span>
            {name}
          </span>
        ))}
      </div>
    </>
  );
}