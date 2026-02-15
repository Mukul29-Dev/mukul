import React, {useState} from 'react'
import { Input, Button, Alert, Spinner, CheckIcon, DocumentIcon } from './components'

export default function IssueForm({onIssued}){
  const [name, setName] = useState('')
  const [course, setCourse] = useState('')
  const [file, setFile] = useState(null)
  const [result, setResult] = useState(null)
  const [errors, setErrors] = useState({})
  const [loading, setLoading] = useState(false)

  const validate = () => {
    const newErrors = {}
    if (!name.trim()) newErrors.name = 'Name is required'
    if (name.trim().length < 2) newErrors.name = 'Name must be at least 2 characters'
    if (!course.trim()) newErrors.course = 'Course name is required'
    if (course.trim().length < 2) newErrors.course = 'Course name must be at least 2 characters'

    setErrors(newErrors)
    return Object.keys(newErrors).length === 0
  }

  const submit = async (e)=>{
    e.preventDefault();

    if (!validate()) return;

    setLoading(true)
    setResult(null)

    try {
      const form = new FormData();
      form.append('name', name.trim());
      form.append('course', course.trim());
      form.append('issuedDate', new Date().toISOString());
      if (file) form.append('file', file);

      const res = await fetch('http://localhost:3001/api/issue', { method: 'POST', body: form });
      const data = await res.json();

      setResult(data);

      // Reset form on success
      setName('')
      setCourse('')
      setFile(null)

      if (onIssued) onIssued();
    } catch (error) {
      setResult({ error: 'Failed to issue certificate. Please try again.' })
    } finally {
      setLoading(false)
    }
  }

  const handleFileChange = (e) => {
    const selectedFile = e.target.files[0]
    if (selectedFile) {
      // Validate file type
      const validTypes = ['application/pdf', 'image/png', 'image/jpeg', 'image/jpg']
      if (!validTypes.includes(selectedFile.type)) {
        setErrors({ ...errors, file: 'Please select a PDF or image file (PNG, JPG)' })
        setFile(null)
        return
      }
      // Validate file size (max 5MB)
      if (selectedFile.size > 5 * 1024 * 1024) {
        setErrors({ ...errors, file: 'File size must be less than 5MB' })
        setFile(null)
        return
      }
      setErrors({ ...errors, file: null })
      setFile(selectedFile)
    }
  }

  return (
    <div>
      <div className="mb-6">
        <h2 className="text-2xl font-bold text-gray-800 mb-2">Issue New Certificate</h2>
        <p className="text-gray-600">Fill in the details below to generate a verified certificate</p>
      </div>

      <form onSubmit={submit} className="space-y-6">
        <Input
          label="Recipient Name"
          placeholder="Enter full name"
          value={name}
          onChange={e => {
            setName(e.target.value)
            if (errors.name) setErrors({ ...errors, name: null })
          }}
          error={errors.name}
          required
        />

        <Input
          label="Course Name"
          placeholder="e.g., Web Development, Data Science"
          value={course}
          onChange={e => {
            setCourse(e.target.value)
            if (errors.course) setErrors({ ...errors, course: null })
          }}
          error={errors.course}
          required
        />

        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">
            Certificate Document (Optional)
          </label>
          <div className="relative">
            <input
              type="file"
              onChange={handleFileChange}
              accept=".pdf,.png,.jpg,.jpeg"
              className="hidden"
              id="file-upload"
            />
            <label
              htmlFor="file-upload"
              className="flex items-center justify-center w-full px-4 py-8 border-2 border-dashed border-gray-300 rounded-lg cursor-pointer hover:border-blue-400 hover:bg-blue-50/30 transition-all duration-200"
            >
              <div className="text-center">
                <DocumentIcon className="w-12 h-12 text-gray-400 mx-auto mb-2" />
                <p className="text-sm text-gray-600 mb-1">
                  {file ? (
                    <span className="font-medium text-blue-600">{file.name}</span>
                  ) : (
                    <>
                      <span className="font-medium text-blue-600">Click to upload</span>
                      {' or drag and drop'}
                    </>
                  )}
                </p>
                <p className="text-xs text-gray-500">PDF, PNG, or JPG (max 5MB)</p>
              </div>
            </label>
          </div>
          {errors.file && (
            <p className="mt-2 text-sm text-red-600">{errors.file}</p>
          )}
        </div>

        <div className="pt-4">
          <Button
            type="submit"
            variant="primary"
            size="lg"
            disabled={loading}
            className="w-full"
          >
            {loading ? (
              <>
                <Spinner size="sm" className="text-white mr-2" />
                Issuing Certificate...
              </>
            ) : (
              'Issue Certificate'
            )}
          </Button>
        </div>
      </form>

      {result && !result.error && (
        <Alert variant="success" icon={<CheckIcon className="w-5 h-5" />} className="mt-6 animate-fade-in">
          <div>
            <h3 className="font-semibold text-green-900 mb-3">Certificate Issued Successfully!</h3>
            <div className="space-y-2 text-sm">
              <div className="flex items-start gap-2">
                <span className="font-medium text-green-800 min-w-24">Certificate ID:</span>
                <code className="px-3 py-1 bg-white rounded font-mono text-green-900 border border-green-200">
                  {result.id}
                </code>
              </div>
              {result.verifyUrl && (
                <div className="flex items-start gap-2">
                  <span className="font-medium text-green-800 min-w-24">Verify URL:</span>
                  <code className="px-3 py-1 bg-white rounded text-xs font-mono text-green-900 border border-green-200 break-all">
                    {result.verifyUrl}
                  </code>
                </div>
              )}
              {result.dataHash && (
                <div className="flex items-start gap-2">
                  <span className="font-medium text-green-800 min-w-24">Data Hash:</span>
                  <code className="px-3 py-1 bg-white rounded text-xs font-mono text-green-900 border border-green-200 break-all">
                    {result.dataHash}
                  </code>
                </div>
              )}
            </div>
          </div>
        </Alert>
      )}

      {result && result.error && (
        <Alert variant="error" className="mt-6 animate-fade-in">
          <p className="font-medium">{result.error}</p>
        </Alert>
      )}
    </div>
  )
}
