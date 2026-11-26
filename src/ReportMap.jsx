import "leaflet/dist/leaflet.css";
import { MapContainer, TileLayer, Marker,Popup } from "react-leaflet";

export default function ReportMap(props){
    return(
        <MapContainer
        center={[55.84, -4.42]}
        zoom={13}
        style={{height: "440px", width:"100%"}}
        >
            <TileLayer
            url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
            attribution="&copy; OpenStreetMap contributors"
            />
            {props.reports
            .filter((report) => report.lat && report.lng)
            .map((report) => (
            <Marker key={report.id} position={[report.lat, report.lng]}>
                <Popup>
                    {report.category}: {report.description}
                </Popup>
            </Marker>
            ))}
        </MapContainer>
    );
}