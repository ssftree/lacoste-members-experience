import { useState } from 'react'
import { FitSelector } from '../components/FitSelector'
import { Editor } from '../components/Editor'

export function CreatePage() {
  const [stage, setStage] = useState<'selector' | 'editor'>('selector')

  if (stage === 'editor') {
    return <Editor onBack={() => setStage('selector')} />
  }
  return <FitSelector onStart={() => setStage('editor')} />
}
