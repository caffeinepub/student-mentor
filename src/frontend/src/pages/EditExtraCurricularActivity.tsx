import { useState, useEffect } from 'react';
import { useNavigate, useParams } from '@tanstack/react-router';
import { useGetExtraCurricularActivities, useUpdateExtraCurricularActivity } from '../hooks/useQueries';
import { Button } from '../components/ui/button';
import { Input } from '../components/ui/input';
import { Label } from '../components/ui/label';
import { Textarea } from '../components/ui/textarea';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '../components/ui/select';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '../components/ui/card';
import { Skeleton } from '../components/ui/skeleton';
import { ArrowLeft } from 'lucide-react';
import { toast } from 'sonner';

const CATEGORIES = ['Sports', 'Clubs', 'Volunteer Work', 'Arts & Music', 'Leadership', 'Community Service', 'Other'];
const PARTICIPATION_LEVELS = ['Participant', 'Active Member', 'Team Leader', 'Captain', 'President', 'Organizer'];

export default function EditExtraCurricularActivity() {
  const navigate = useNavigate();
  const { id: studentId, activityId } = useParams({
    from: '/students/$id/activities/extracurricular/$activityId/edit',
  });
  const { data: activities, isLoading } = useGetExtraCurricularActivities(studentId);
  const updateActivity = useUpdateExtraCurricularActivity();
  const [formData, setFormData] = useState({
    name: '',
    category: '',
    date: '',
    description: '',
    achievements: '',
    participationLevel: '',
  });

  const activity = activities?.find((a) => a.id === activityId);

  useEffect(() => {
    if (activity) {
      const date = new Date(Number(activity.date) / 1000000);
      setFormData({
        name: activity.name,
        category: activity.category,
        date: date.toISOString().split('T')[0],
        description: activity.description,
        achievements: activity.achievements,
        participationLevel: activity.participationLevel,
      });
    }
  }, [activity]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!formData.name.trim() || !formData.category || !formData.date || !formData.participationLevel) {
      toast.error('Please fill in all required fields');
      return;
    }

    try {
      const dateInNanoseconds = BigInt(new Date(formData.date).getTime() * 1000000);

      await updateActivity.mutateAsync({
        id: activityId,
        studentId,
        name: formData.name,
        category: formData.category,
        date: dateInNanoseconds,
        description: formData.description,
        achievements: formData.achievements,
        participationLevel: formData.participationLevel,
      });

      toast.success('Activity updated successfully!');
      navigate({ to: `/students/${studentId}` });
    } catch (error) {
      toast.error('Failed to update activity');
      console.error(error);
    }
  };

  if (isLoading) {
    return (
      <div className="max-w-2xl mx-auto space-y-6">
        <Skeleton className="h-10 w-64" />
        <Card>
          <CardHeader>
            <Skeleton className="h-8 w-48" />
          </CardHeader>
          <CardContent>
            <Skeleton className="h-96 w-full" />
          </CardContent>
        </Card>
      </div>
    );
  }

  if (!activity) {
    return (
      <div className="text-center py-12">
        <p className="text-muted-foreground">Activity not found</p>
        <Button onClick={() => navigate({ to: `/students/${studentId}` })} className="mt-4">
          Back to Student
        </Button>
      </div>
    );
  }

  return (
    <div className="max-w-2xl mx-auto space-y-6">
      <div className="flex items-center gap-4">
        <Button variant="ghost" size="sm" onClick={() => navigate({ to: `/students/${studentId}` })}>
          <ArrowLeft className="w-4 h-4 mr-2" />
          Back
        </Button>
      </div>

      <Card>
        <CardHeader>
          <CardTitle className="text-2xl font-heading">Edit Extra-Curricular Activity</CardTitle>
          <CardDescription>Update student involvement in activities outside the classroom</CardDescription>
        </CardHeader>
        <CardContent>
          <form onSubmit={handleSubmit} className="space-y-6">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label htmlFor="name">
                  Activity Name <span className="text-destructive">*</span>
                </Label>
                <Input
                  id="name"
                  type="text"
                  placeholder="e.g., Basketball Team"
                  value={formData.name}
                  onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                  required
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="category">
                  Category <span className="text-destructive">*</span>
                </Label>
                <Select value={formData.category} onValueChange={(value) => setFormData({ ...formData, category: value })}>
                  <SelectTrigger>
                    <SelectValue placeholder="Select category" />
                  </SelectTrigger>
                  <SelectContent>
                    {CATEGORIES.map((cat) => (
                      <SelectItem key={cat} value={cat}>
                        {cat}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label htmlFor="date">
                  Date <span className="text-destructive">*</span>
                </Label>
                <Input
                  id="date"
                  type="date"
                  value={formData.date}
                  onChange={(e) => setFormData({ ...formData, date: e.target.value })}
                  required
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="participationLevel">
                  Participation Level <span className="text-destructive">*</span>
                </Label>
                <Select
                  value={formData.participationLevel}
                  onValueChange={(value) => setFormData({ ...formData, participationLevel: value })}
                >
                  <SelectTrigger>
                    <SelectValue placeholder="Select level" />
                  </SelectTrigger>
                  <SelectContent>
                    {PARTICIPATION_LEVELS.map((level) => (
                      <SelectItem key={level} value={level}>
                        {level}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
            </div>

            <div className="space-y-2">
              <Label htmlFor="description">Description</Label>
              <Textarea
                id="description"
                placeholder="Describe the activity and student's involvement"
                value={formData.description}
                onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                rows={3}
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="achievements">Achievements</Label>
              <Textarea
                id="achievements"
                placeholder="List any awards, recognitions, or notable accomplishments"
                value={formData.achievements}
                onChange={(e) => setFormData({ ...formData, achievements: e.target.value })}
                rows={3}
              />
            </div>

            <div className="flex gap-3 pt-4">
              <Button
                type="button"
                variant="outline"
                onClick={() => navigate({ to: `/students/${studentId}` })}
                className="flex-1"
              >
                Cancel
              </Button>
              <Button type="submit" disabled={updateActivity.isPending} className="flex-1">
                {updateActivity.isPending ? 'Updating...' : 'Update Activity'}
              </Button>
            </div>
          </form>
        </CardContent>
      </Card>
    </div>
  );
}
