interface EditorProps {
  onBack: () => void
}
export function Editor({ onBack }: EditorProps) {
  return (
    <div className="h-screen bg-gray-100 flex flex-col items-center justify-center gap-4">
      <p className="font-figtree text-gray-500 text-lg">Editor (coming soon)</p>
      <button onClick={onBack} className="text-lacoste font-figtree font-bold underline">Back</button>
    </div>
  )
}
