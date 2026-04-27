type LoaderProps = {
  text?: string
}

export default function Loader({
  text = 'Generating your perfect itinerary...',
}: LoaderProps) {
  return (
    <div className="flex flex-col items-center justify-center gap-4 rounded-2xl border border-slate-200 bg-white p-8 text-center shadow-sm">
      <div className="h-10 w-10 animate-spin rounded-full border-4 border-indigo-100 border-t-indigo-500" />
      <p className="text-sm font-medium text-slate-600">{text}</p>
    </div>
  )
}
