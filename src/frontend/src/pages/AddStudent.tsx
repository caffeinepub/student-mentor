import { useState } from 'react';
import { useNavigate } from '@tanstack/react-router';
import { useAddStudent } from '../hooks/useQueries';
import { Button } from '../components/ui/button';
import { Input } from '../components/ui/input';
import { Label } from '../components/ui/label';
import { Textarea } from '../components/ui/textarea';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '../components/ui/card';
import { ArrowLeft } from 'lucide-react';
import { toast } from 'sonner';

export default function AddStudent() {
  const navigate = useNavigate();
  const addStudent = useAddStudent();
  const [formData, setFormData] = useState({
    id: '',
    name: '',
    contactInfo: '',
    enrollmentDetails: '',
  });

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!formData.id.trim() || !formData.name.trim() || !formData.contactInfo.trim()) {
      toast.error('Please fill in all required fields');
      return;
    }

    try {
      await addStudent.mutateAsync(formData);
      toast.success('Student added successfully!');
      navigate({ to: '/' });
    } catch (error) {
      toast.error('Failed to add student');
      console.error(error);
    }
  };

  return (
    <div className="max-w-2xl mx-auto space-y-6">
      <div className="flex items-center gap-4">
        <Button variant="ghost" size="sm" onClick={() => navigate({ to: '/' })}>
          <ArrowLeft className="w-4 h-4 mr-2" />
          Back
        </Button>
      </div>

      <Card>
        <CardHeader>
          <CardTitle className="text-2xl font-heading">Add New Student</CardTitle>
          <CardDescription>Enter the student's information to create their profile</CardDescription>
        </CardHeader>
        <CardContent>
          <form onSubmit={handleSubmit} className="space-y-6">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label htmlFor="id">
                  Student ID <span className="text-destructive">*</span>
                </Label>
                <Input
                  id="id"
                  type="text"
                  placeholder="e.g., STU001"
                  value={formData.id}
                  onChange={(e) => setFormData({ ...formData, id: e.target.value })}
                  required
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="name">
                  Full Name <span className="text-destructive">*</span>
                </Label>
                <Input
                  id="name"
                  type="text"
                  placeholder="e.g., John Doe"
                  value={formData.name}
                  onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                  required
                />
              </div>
            </div>

            <div className="space-y-2">
              <Label htmlFor="contactInfo">
                Contact Information <span className="text-destructive">*</span>
              </Label>
              <Input
                id="contactInfo"
                type="text"
                placeholder="e.g., john.doe@email.com or +1234567890"
                value={formData.contactInfo}
                onChange={(e) => setFormData({ ...formData, contactInfo: e.target.value })}
                required
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="enrollmentDetails">Enrollment Details</Label>
              <Textarea
                id="enrollmentDetails"
                placeholder="e.g., Computer Science, Year 2, Fall 2026"
                value={formData.enrollmentDetails}
                onChange={(e) => setFormData({ ...formData, enrollmentDetails: e.target.value })}
                rows={3}
              />
            </div>

            <div className="flex gap-3 pt-4">
              <Button type="button" variant="outline" onClick={() => navigate({ to: '/' })} className="flex-1">
                Cancel
              </Button>
              <Button type="submit" disabled={addStudent.isPending} className="flex-1">
                {addStudent.isPending ? 'Adding...' : 'Add Student'}
              </Button>
            </div>
          </form>
        </CardContent>
      </Card>
    </div>
  );
}
