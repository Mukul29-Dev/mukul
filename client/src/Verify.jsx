import React, {useState} from 'react'
import { Input, Button, Alert, Spinner, CheckIcon, XIcon, SearchIcon, DocumentIcon } from './components'

export default function Verify(){
  const [id, setId] = useState('')
  const [res, setRes] = useState(null)
  const [loading, setLoading] = useState(false)

  const lookup = async (e)=>{
    e && e.preventDefault();
    if (!id.trim()) return;

    setLoading(true)
    setRes(null)

    try {
      const r = await fetch(`http://localhost:3001/api/verify/${id.trim()}`);
      if (r.status === 404) {
        setRes({ error: 'not_found' });
      } else {
        const data = await r.json();
        setRes(data);
      }
    } catch (error) {
      setRes({ error: 'network_error' });
    } finally {
      setLoading(false)
    }
  }

  return (
    <div>
      <div className="mb-6">
        <h2 className="text-2xl font-bold text-gray-800 mb-2">Verify Certificate</h2>
        <p className="text-gray-600">Enter a certificate ID to verify its authenticity</p>
      </div>

      <form onSubmit={lookup} className="mb-8">
        <div className="flex gap-3">
          <Input
            placeholder="Enter Certificate ID (e.g., abc123)"
            value={id}
            onChange={e => setId(e.target.value)}
            icon={<SearchIcon className="w-5 h-5" />}
            className="text-lg"
            containerClassName="flex-1"
          />
          <Button
            type="submit"
            variant="primary"
            size="lg"
            disabled={!id.trim() || loading}
          >
            {loading ? (
              <>
                <Spinner size="sm" className="text-white mr-2" />
                Verifying...
              </>
            ) : (
              'Verify'
            )}
          </Button>
        </div>
      </form>

      {/* Error States */}
      {res && res.error === 'not_found' && (
        <Alert variant="error" icon={<XIcon className="w-5 h-5" />} className="animate-fade-in">
          <div>
            <h3 className="font-semibold text-red-900 mb-1">Certificate Not Found</h3>
            <p className="text-sm text-red-800">
              No certificate was found with ID <code className="px-2 py-0.5 bg-red-100 rounded font-mono">{id}</code>.
              Please check the ID and try again.
            </p>
          </div>
        </Alert>
      )}

      {res && res.error === 'network_error' && (
        <Alert variant="error" icon={<XIcon className="w-5 h-5" />} className="animate-fade-in">
          <div>
            <h3 className="font-semibold text-red-900 mb-1">Connection Error</h3>
            <p className="text-sm text-red-800">
              Unable to connect to the verification server. Please check your connection and try again.
            </p>
          </div>
        </Alert>
      )}

      {/* Success State */}
      {res && !res.error && (
        <div className="animate-fade-in">
          <Alert variant="success" icon={<CheckIcon className="w-6 h-6" />} className="mb-6">
            <div>
              <h3 className="font-bold text-green-900 text-lg mb-1">Certificate Verified Successfully!</h3>
              <p className="text-sm text-green-800">This certificate is authentic and has been verified in our system.</p>
            </div>
          </Alert>

          <div className="bg-gradient-to-br from-blue-50 to-indigo-50 border-2 border-blue-200 rounded-xl p-6 space-y-4">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="bg-white rounded-lg p-4 shadow-sm">
                <p className="text-xs font-medium text-gray-500 uppercase tracking-wide mb-1">Recipient Name</p>
                <p className="text-lg font-semibold text-gray-900">{res.name}</p>
              </div>

              <div className="bg-white rounded-lg p-4 shadow-sm">
                <p className="text-xs font-medium text-gray-500 uppercase tracking-wide mb-1">Course</p>
                <p className="text-lg font-semibold text-gray-900">{res.course}</p>
              </div>

              <div className="bg-white rounded-lg p-4 shadow-sm">
                <p className="text-xs font-medium text-gray-500 uppercase tracking-wide mb-1">Certificate ID</p>
                <p className="text-sm font-mono font-semibold text-blue-600">{id}</p>
              </div>

              <div className="bg-white rounded-lg p-4 shadow-sm">
                <p className="text-xs font-medium text-gray-500 uppercase tracking-wide mb-1">Issue Date</p>
                <p className="text-sm font-semibold text-gray-900">
                  {new Date(res.issuedAt).toLocaleDateString('en-US', {
                    year: 'numeric',
                    month: 'long',
                    day: 'numeric',
                    hour: '2-digit',
                    minute: '2-digit'
                  })}
                </p>
              </div>
            </div>

            {res.fileUrl && (
              <div className="mt-6 pt-6 border-t-2 border-blue-200">
                <div className="flex items-center justify-between bg-white rounded-lg p-4 shadow-sm">
                  <div className="flex items-center gap-3">
                    <div className="p-2 bg-blue-100 rounded-lg">
                      <DocumentIcon className="w-6 h-6 text-blue-600" />
                    </div>
                    <div>
                      <p className="font-medium text-gray-900">Certificate Document</p>
                      <p className="text-sm text-gray-600">View the uploaded certificate file</p>
                    </div>
                  </div>
                  <a
                    href={`http://localhost:3001${res.fileUrl}`}
                    target="_blank"
                    rel="noreferrer"
                    className="px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white rounded-lg font-medium transition-colors"
                  >
                    View File
                  </a>
                </div>
              </div>
            )}
          </div>
        </div>
      )}

      {/* Empty State */}
      {!res && !loading && (
        <div className="text-center py-12 text-gray-400">
          <SearchIcon className="w-16 h-16 mx-auto mb-4 opacity-50" />
          <p className="text-lg font-medium">Enter a certificate ID to begin verification</p>
          <p className="text-sm mt-2">You can find the ID on the issued certificate</p>
        </div>
      )}
    </div>
  )
}
