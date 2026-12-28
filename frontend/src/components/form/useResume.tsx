import { useRef, useState } from 'react'
import { useContent } from '../../hooks/content'
import { resumeProblem, uploadResume } from '../../services/resumeUpload'
import { Field } from './Fields'
import { useHumanCheck } from './useHumanCheck'

/** The resume field, its bot check and the upload, shared by Submit CV and job applications. */
export function useResume() {
  const { resumeMaxBytes } = useContent()
  const [file, setFile] = useState<File>()
  const [error, setError] = useState('')
  const input = useRef<HTMLInputElement>(null)
  // Kept after a failed send, so a retry does not upload the same file again.
  const uploaded = useRef<{ file: File; id: string }>(undefined)
  const human = useHumanCheck()

  const check = () => {
    const problem = resumeProblem(file, resumeMaxBytes)
    setError(problem)
    return problem
  }

  return {
    widget: human.widget,
    check,
    field: (
      <Field
        ref={input}
        label="Resume"
        name="resume"
        type="file"
        accept=".pdf,.doc,.docx"
        hint={`PDF, DOC or DOCX, up to ${Math.floor(resumeMaxBytes / 1024 / 1024)} MB.`}
        error={error}
        onChange={(e) => {
          const next = e.target.files?.[0]
          setFile(next)
          setError(next ? resumeProblem(next, resumeMaxBytes) : '')
        }}
      />
    ),
    /** Uploads if needed, then runs "send" with the upload's id. Returns nothing if no file is ready. */
    async submitWith<T>(send: (uploadId: string) => Promise<T>): Promise<T | undefined> {
      if (check() || !file) {
        input.current?.focus()
        return
      }
      if (uploaded.current?.file !== file) {
        const token = human.getToken()
        const id = await uploadResume(file, token).finally(human.reset)
        uploaded.current = { file, id }
      }
      try {
        const result = await send(uploaded.current.id)
        uploaded.current = undefined
        return result
      } catch (failure) {
        const status = (failure as { status?: number }).status
        if (status === 404 || status === 409) uploaded.current = undefined // the stored upload may be gone
        throw failure
      }
    },
    clear() {
      setFile(undefined)
      setError('')
      human.reset()
    },
  }
}
