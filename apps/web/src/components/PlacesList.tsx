type PlacesListProps = {
  places: string[]
}

export default function PlacesList({ places }: PlacesListProps) {
  if (!places.length) {
    return null
  }

  return (
    <div className="mt-4 rounded-xl bg-slate-50 p-4">
      <h4 className="mb-2 text-sm font-semibold text-slate-700">📍 Places to visit</h4>
      <ul className="list-disc space-y-1 pl-5 text-sm text-slate-600">
        {places.map((place) => (
          <li key={place}>{place}</li>
        ))}
      </ul>
    </div>
  )
}
