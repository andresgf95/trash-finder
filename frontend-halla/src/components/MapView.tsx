import { useEffect, useMemo } from 'react'
import { Link } from 'react-router-dom'
import { divIcon } from 'leaflet'
import { MapContainer, Marker, Popup, TileLayer, useMap } from 'react-leaflet'
import type { ObjectFeedItem } from '../types/api'
import { objectTypePresentation } from '../utils/objectPresentation'
import 'leaflet/dist/leaflet.css'

const defaultCenter: [number, number] = [43.3623, -8.4115]
const tileUrl =
  import.meta.env.VITE_MAP_TILE_URL || 'https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png'

function getMarkerIcon(type: ObjectFeedItem['type']) {
  return divIcon({
    className: 'halla-map-marker',
    html: `<span style="--marker-color: ${objectTypePresentation[type].markerColor}"></span>`,
    iconSize: [26, 26],
    iconAnchor: [13, 13],
  })
}

interface MapViewProps {
  objects: ObjectFeedItem[]
  onList?: () => void
}

export function MapView({ objects, onList }: MapViewProps) {
  const mappedObjects = useMemo(
    () =>
      objects.filter(
        (object) =>
          object.location?.latitude != null &&
          object.location.longitude != null &&
          !(object.location.latitude === 0 && object.location.longitude === 0),
      ),
    [objects],
  )
  const center = useMemo<[number, number]>(() => {
    if (mappedObjects.length === 0) return defaultCenter
    const total = mappedObjects.reduce(
      (sum, object) => ({
        latitude: sum.latitude + object.location!.latitude!,
        longitude: sum.longitude + object.location!.longitude!,
      }),
      { latitude: 0, longitude: 0 },
    )
    return [
      total.latitude / mappedObjects.length,
      total.longitude / mappedObjects.length,
    ]
  }, [mappedObjects])

  return (
    <div className="relative h-full min-h-[24rem] w-full overflow-hidden rounded-2xl">
      <MapContainer center={center} zoom={13} scrollWheelZoom className="h-full min-h-[24rem] w-full">
        <TileLayer
          attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
          url={tileUrl}
        />
        <MapCenter center={center} />
        {mappedObjects.map((object) => (
          <Marker
            key={object.id}
            position={[object.location!.latitude!, object.location!.longitude!]}
            icon={getMarkerIcon(object.type)}
          >
            <Popup>
              <div className="max-w-56">
                <span className={`inline-flex rounded-full px-2 py-1 text-xs font-semibold ${objectTypePresentation[object.type].badgeClass}`}>
                  {objectTypePresentation[object.type].label}
                </span>
                <strong className="block">{object.title}</strong>
                <span className="mt-1 block text-xs">{object.location?.description}</span>
                <Link className="mt-2 inline-block font-semibold text-green-800" to={`/object/${object.id}`}>
                  Ver publicación
                </Link>
              </div>
            </Popup>
          </Marker>
        ))}
      </MapContainer>
      {onList && (
        <button type="button" className="btn-primary absolute right-4 top-4 z-[1000] px-4 py-2" onClick={onList}>
          Lista
        </button>
      )}
      {mappedObjects.length === 0 && (
        <div className="absolute bottom-4 left-4 right-4 z-[1000] rounded-xl bg-white/95 p-3 text-center text-sm text-text-secondary shadow-card">
          No hay publicaciones con coordenadas aproximadas para mostrar. Se pueden publicar sin compartir ubicación en el mapa.
        </div>
      )}
      <p className="absolute bottom-4 right-4 z-[1000] max-w-xs rounded-xl bg-white/95 p-3 text-xs text-text-secondary shadow-card">
        El proveedor de mapas recibe tu IP y la zona visible. La ubicación publicada
        es aproximada; en dispositivos con poca pantalla, prueba la vista de lista.
      </p>
      <span className="sr-only">Mapa con {mappedObjects.length} publicaciones ubicadas</span>
    </div>
  )
}

function MapCenter({ center }: { center: [number, number] }) {
  const map = useMap()

  useEffect(() => {
    map.setView(center)
  }, [center, map])

  return null
}

export default MapView
