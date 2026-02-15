import React, {useState, useEffect} from 'react'
import IssueForm from './IssueForm'
import Verify from './Verify'
import { Card, TabButton, CertificateIcon, SearchIcon, ListIcon, Badge, Spinner } from './components'

export default function App(){
  const [view, setView] = useState('issue')
  const [list, setList] = useState([])
  const [loading, setLoading] = useState(false)

  const fetchList = async ()=>{
    setLoading(true)
    try {
      const res = await fetch('http://localhost:3001/api/list');
      const data = await res.json();
      setList(data);
    } catch (error) {
      console.error('Failed to fetch certificates:', error)
    } finally {
      setLoading(false)
    }
  }

  useEffect(()=>{ fetchList() }, [])

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 via-indigo-50 to-purple-50">
      {/* Header */}
      <div className="bg-white border-b border-gray-200 shadow-sm">
        <div className="max-w-6xl mx-auto px-6 py-6">
          <div className="flex items-center gap-3">
            <div className="p-3 bg-gradient-to-br from-blue-600 to-indigo-600 rounded-xl shadow-lg">
              <CertificateIcon className="w-8 h-8 text-white" />
            </div>
            <div>
              <h1 className="text-3xl font-bold bg-gradient-to-r from-blue-600 to-indigo-600 bg-clip-text text-transparent">
                Certificate Verification System
              </h1>
              <p className="text-gray-600 text-sm mt-1">Issue, verify, and manage digital certificates</p>
            </div>
          </div>
        </div>
      </div>

      {/* Main Content */}
      <div className="max-w-6xl mx-auto px-6 py-8">
        {/* Navigation Tabs */}
        <div className="flex gap-3 mb-8">
          <TabButton
            active={view === 'issue'}
            icon={<CertificateIcon className="w-5 h-5" />}
            onClick={() => setView('issue')}
          >
            Issue Certificate
          </TabButton>
          <TabButton
            active={view === 'verify'}
            icon={<SearchIcon className="w-5 h-5" />}
            onClick={() => setView('verify')}
          >
            Verify Certificate
          </TabButton>
          <TabButton
            active={view === 'list'}
            icon={<ListIcon className="w-5 h-5" />}
            onClick={() => { setView('list'); fetchList() }}
          >
            View All ({list.length})
          </TabButton>
        </div>

        {/* Content Area */}
        <Card className="p-8 animate-fade-in">
          {view === 'issue' && <IssueForm onIssued={fetchList} />}
          {view === 'verify' && <Verify />}
          {view === 'list' && (
            <div>
              <div className="flex items-center justify-between mb-6">
                <h2 className="text-2xl font-bold text-gray-800">Issued Certificates</h2>
                <Badge variant="info">{list.length} Total</Badge>
              </div>

              {loading ? (
                <div className="flex items-center justify-center py-12">
                  <Spinner size="lg" className="text-blue-600" />
                </div>
              ) : list.length === 0 ? (
                <div className="text-center py-12">
                  <CertificateIcon className="w-16 h-16 text-gray-300 mx-auto mb-4" />
                  <p className="text-gray-500">No certificates issued yet</p>
                  <button
                    onClick={() => setView('issue')}
                    className="mt-4 text-blue-600 hover:text-blue-700 font-medium"
                  >
                    Issue your first certificate →
                  </button>
                </div>
              ) : (
                <div className="space-y-3">
                  {list.map((item, index) => (
                    <div
                      key={item.id}
                      className="p-5 rounded-lg border-2 border-gray-100 hover:border-blue-200 hover:bg-blue-50/30 transition-all duration-200 group"
                      style={{ animationDelay: `${index * 50}ms` }}
                    >
                      <div className="flex items-start justify-between">
                        <div className="flex-1">
                          <div className="flex items-center gap-3 mb-2">
                            <h3 className="font-semibold text-gray-900 text-lg">{item.name}</h3>
                            <span className="text-gray-400">•</span>
                            <p className="text-gray-600">{item.course}</p>
                          </div>
                          <div className="flex items-center gap-4 text-sm text-gray-500">
                            <span className="flex items-center gap-1">
                              <strong className="text-gray-700">ID:</strong>
                              <code className="px-2 py-0.5 bg-gray-100 rounded text-xs font-mono group-hover:bg-white">
                                {item.id}
                              </code>
                            </span>
                            <span>•</span>
                            <span>
                              <strong className="text-gray-700">Issued:</strong>{' '}
                              {new Date(item.issuedAt).toLocaleString ?
                                new Date(item.issuedAt).toLocaleString('en-US', {
                                  year: 'numeric',
                                  month: 'short',
                                  day: 'numeric',
                                  hour: '2-digit',
                                  minute: '2-digit'
                                }) : item.issuedAt}
                            </span>
                          </div>
                        </div>
                        <button
                          onClick={() => {
                            setView('verify')
                          }}
                          className="px-4 py-2 text-sm font-medium text-blue-600 hover:text-blue-700 hover:bg-blue-100 rounded-lg transition-colors"
                        >
                          Verify
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}
        </Card>

        {/* Footer */}
        <div className="mt-8 text-center text-sm text-gray-500">
          <p>Secure certificate management powered by blockchain-inspired verification</p>
        </div>
      </div>
    </div>
  )
}
