import { useState, useEffect } from 'react'
import { Trash2, Edit, Plus, Search } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Label } from '@/components/ui/label'
import { Alert, AlertDescription } from '@/components/ui/alert'

interface Person {
  ssn: string
  first_name: string
  last_name: string
  date_of_birth: string | null
  address: string | null
}

function App() {
  const [persons, setPersons] = useState<Person[]>([])
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')
  const [success, setSuccess] = useState('')
  const [searchTerm, setSearchTerm] = useState('')
  const [formData, setFormData] = useState({
    ssn: '',
    first_name: '',
    last_name: '',
    date_of_birth: '',
    address: ''
  })
  const [editMode, setEditMode] = useState(false)
  const [editingSsn, setEditingSsn] = useState('')

  const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:8000'

  useEffect(() => {
    fetchPersons()
  }, [])

  const fetchPersons = async () => {
    try {
      setLoading(true)
      const response = await fetch(`${API_URL}/api/persons`)
      if (!response.ok) throw new Error('Failed to fetch persons')
      const data = await response.json()
      setPersons(data)
    } catch (err) {
      setError('Failed to fetch persons')
    } finally {
      setLoading(false)
    }
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setError('')
    setSuccess('')

    try {
      setLoading(true)
      const url = editMode 
        ? `${API_URL}/api/persons/${editingSsn}`
        : `${API_URL}/api/persons`
      
      const response = await fetch(url, {
        method: editMode ? 'PUT' : 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(formData),
      })

      if (!response.ok) {
        const errorData = await response.json()
        throw new Error(errorData.detail || 'Failed to save person')
      }

      setSuccess(editMode ? 'Person updated successfully' : 'Person created successfully')
      setFormData({
        ssn: '',
        first_name: '',
        last_name: '',
        date_of_birth: '',
        address: ''
      })
      setEditMode(false)
      setEditingSsn('')
      fetchPersons()
    } catch (err: any) {
      setError(err.message)
    } finally {
      setLoading(false)
    }
  }

  const handleEdit = (person: Person) => {
    setFormData({
      ssn: person.ssn,
      first_name: person.first_name,
      last_name: person.last_name,
      date_of_birth: person.date_of_birth || '',
      address: person.address || ''
    })
    setEditMode(true)
    setEditingSsn(person.ssn)
    window.scrollTo({ top: 0, behavior: 'smooth' })
  }

  const handleDelete = async (ssn: string) => {
    if (!confirm('Are you sure you want to delete this person?')) return

    try {
      setLoading(true)
      const response = await fetch(`${API_URL}/api/persons/${ssn}`, {
        method: 'DELETE',
      })

      if (!response.ok) throw new Error('Failed to delete person')

      setSuccess('Person deleted successfully')
      fetchPersons()
    } catch (err: any) {
      setError(err.message)
    } finally {
      setLoading(false)
    }
  }

  const cancelEdit = () => {
    setFormData({
      ssn: '',
      first_name: '',
      last_name: '',
      date_of_birth: '',
      address: ''
    })
    setEditMode(false)
    setEditingSsn('')
  }

  const filteredPersons = persons.filter(person => 
    person.ssn.toLowerCase().includes(searchTerm.toLowerCase()) ||
    person.first_name.toLowerCase().includes(searchTerm.toLowerCase()) ||
    person.last_name.toLowerCase().includes(searchTerm.toLowerCase())
  )

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-100 p-4">
      <div className="max-w-6xl mx-auto py-8">
        <div className="text-center mb-8">
          <h1 className="text-4xl font-bold text-gray-900 mb-2">SSN Management System</h1>
          <p className="text-gray-600">Manage social security numbers and associated persons</p>
        </div>

        {error && (
          <Alert className="mb-4 bg-red-50 border-red-200">
            <AlertDescription className="text-red-800">{error}</AlertDescription>
          </Alert>
        )}

        {success && (
          <Alert className="mb-4 bg-green-50 border-green-200">
            <AlertDescription className="text-green-800">{success}</AlertDescription>
          </Alert>
        )}

        <Card className="mb-8">
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              {editMode ? <Edit className="w-5 h-5" /> : <Plus className="w-5 h-5" />}
              {editMode ? 'Edit Person' : 'Add New Person'}
            </CardTitle>
            <CardDescription>
              {editMode ? 'Update person information' : 'Enter person details to add to the database'}
            </CardDescription>
          </CardHeader>
          <CardContent>
            <form onSubmit={handleSubmit} className="space-y-4">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label htmlFor="ssn">Social Security Number *</Label>
                  <Input
                    id="ssn"
                    placeholder="XXX-XX-XXXX"
                    value={formData.ssn}
                    onChange={(e) => setFormData({ ...formData, ssn: e.target.value })}
                    required
                    disabled={editMode}
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="first_name">First Name *</Label>
                  <Input
                    id="first_name"
                    placeholder="John"
                    value={formData.first_name}
                    onChange={(e) => setFormData({ ...formData, first_name: e.target.value })}
                    required
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="last_name">Last Name *</Label>
                  <Input
                    id="last_name"
                    placeholder="Doe"
                    value={formData.last_name}
                    onChange={(e) => setFormData({ ...formData, last_name: e.target.value })}
                    required
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="date_of_birth">Date of Birth</Label>
                  <Input
                    id="date_of_birth"
                    type="date"
                    value={formData.date_of_birth}
                    onChange={(e) => setFormData({ ...formData, date_of_birth: e.target.value })}
                  />
                </div>
                <div className="space-y-2 md:col-span-2">
                  <Label htmlFor="address">Address</Label>
                  <Input
                    id="address"
                    placeholder="123 Main Street"
                    value={formData.address}
                    onChange={(e) => setFormData({ ...formData, address: e.target.value })}
                  />
                </div>
              </div>
              <div className="flex gap-2">
                <Button type="submit" disabled={loading} className="flex-1">
                  {editMode ? 'Update Person' : 'Add Person'}
                </Button>
                {editMode && (
                  <Button type="button" variant="outline" onClick={cancelEdit}>
                    Cancel
                  </Button>
                )}
              </div>
            </form>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Stored Persons</CardTitle>
            <CardDescription>View and manage all persons in the database</CardDescription>
            <div className="relative mt-4">
              <Search className="absolute left-3 top-3 w-4 h-4 text-gray-400" />
              <Input
                placeholder="Search by SSN, first name, or last name..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="pl-10"
              />
            </div>
          </CardHeader>
          <CardContent>
            {loading && persons.length === 0 ? (
              <p className="text-center text-gray-500 py-8">Loading...</p>
            ) : filteredPersons.length === 0 ? (
              <p className="text-center text-gray-500 py-8">
                {searchTerm ? 'No persons found matching your search' : 'No persons in database'}
              </p>
            ) : (
              <div className="space-y-3">
                {filteredPersons.map((person) => (
                  <div
                    key={person.ssn}
                    className="flex items-center justify-between p-4 bg-white border rounded-lg hover:shadow-md transition-shadow"
                  >
                    <div className="flex-1">
                      <div className="flex items-center gap-3 mb-2">
                        <h3 className="text-lg font-semibold text-gray-900">
                          {person.first_name} {person.last_name}
                        </h3>
                        <span className="px-3 py-1 bg-blue-100 text-blue-800 text-sm font-medium rounded-full">
                          {person.ssn}
                        </span>
                      </div>
                      <div className="text-sm text-gray-600 space-y-1">
                        {person.date_of_birth && (
                          <p>Date of Birth: {person.date_of_birth}</p>
                        )}
                        {person.address && (
                          <p>Address: {person.address}</p>
                        )}
                      </div>
                    </div>
                    <div className="flex gap-2">
                      <Button
                        size="sm"
                        variant="outline"
                        onClick={() => handleEdit(person)}
                        className="flex items-center gap-1"
                      >
                        <Edit className="w-4 h-4" />
                        Edit
                      </Button>
                      <Button
                        size="sm"
                        variant="destructive"
                        onClick={() => handleDelete(person.ssn)}
                        className="flex items-center gap-1"
                      >
                        <Trash2 className="w-4 h-4" />
                        Delete
                      </Button>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  )
}

export default App
