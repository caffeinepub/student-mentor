import { useState, useEffect } from 'react';
import { useNavigate, useParams } from '@tanstack/react-router';
import { useGetCurricularActivities, useUpdateCurricularActivity } from '../hooks/useQueries';
import { Button } from '../components/ui/button';
import { Input } from '../components/ui/input';
import { Label } from '../components/ui/label';
import { Textarea } from '../components/ui/textarea';
import { Checkbox } from '../components/ui/checkbox';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '../components/ui/card';
import { Skeleton } from '../components/ui/skeleton';
import { ArrowLeft } from 'lucide-react';
import { toast } from 'sonner';

export default function EditCurricularActivity() {
  const navigate = useNavigate();
  const { id: studentId, activityId } = useParams({ from: '/students/$id/activities/curricular/$activityId/edit' });
  const { data: activities, isLoading } = useGetCurricularActivities(studentId);
  const updateActivity = useUpdateCurricularActivity();
  const [formData, setFormData] = useState({
    name: '',
    subject: '',
    date: '',
    description: '',
    score: '',
    completed: false,
    feedback: '',
    grade: '',
  });

  const activity = activities?.find((a) => a.id === activityId);

  useEffect(() => {
    if (activity) {
      const date = new Date(Number(activity.date) / 1000000);
      setFormData({
        name: activity.name,
        subject: activity.subject,
        date: date.toISOString().split('T')[0],
        description: activity.description,
        score: activity.performanceMetrics.score.toString(),
        completed: activity.performanceMetrics.completed,
        feedback: activity.performanceMetrics.feedback,
        grade: activity.grade,
      });
    }
  }, [activity]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!formData.name.trim() || !formData.subject.trim() || !formData.date || !formData.grade.trim()) {
      toast.error('Please fill in all required fields');
      return;
    }

    try {
      const dateInNanoseconds = BigInt(new Date(formData.date).getTime() * 1000000);

      await updateActivity.mutateAsync({
        id: activityId,
        studentId,
        name: formData.name,
        subject: formData.subject,
        date: dateInNanoseconds,
        description: formData.description,
        performanceMetrics: {
          score: BigInt(formData.score || 0),
          completed: formData.completed,
          feedback: formData.feedback,
        },
        grade: formData.grade,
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
          <CardTitle className="text-2xl font-heading">Edit Curricular Activity</CardTitle>
          <CardDescription>Update academic performance and coursework details</CardDescription>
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
                  placeholder="e.g., Midterm Exam"
                  value={formData.name}
                  onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                  required
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="subject">
                  Subject <span className="text-destructive">*</span>
                </Label>
                <Input
                  id="subject"
                  type="text"
                  placeholder="e.g., Mathematics"
                  value={formData.subject}
                  onChange={(e) => setFormData({ ...formData, subject: e.target.value })}
                  required
                />
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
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
                <Label htmlFor="score">Score</Label>
                <Input
                  id="score"
                  type="number"
                  min="0"
                  max="100"
                  placeholder="0-100"
                  value={formData.score}
                  onChange={(e) => setFormData({ ...formData, score: e.target.value })}
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="grade">
                  Grade <span className="text-destructive">*</span>
                </Label>
                <Input
                  id="grade"
                  type="text"
                  placeholder="e.g., A, B+, 85%"
                  value={formData.grade}
                  onChange={(e) => setFormData({ ...formData, grade: e.target.value })}
                  required
                />
              </div>
            </div>

            <div className="space-y-2">
              <Label htmlFor="description">Description</Label>
              <Textarea
                id="description"
                placeholder="Describe the activity, assignment, or assessment"
                value={formData.description}
                onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                rows={3}
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="feedback">Teacher Feedback</Label>
              <Textarea
                id="feedback"
                placeholder="Provide feedback on student performance"
                value={formData.feedback}
                onChange={(e) => setFormData({ ...formData, feedback: e.target.value })}
                rows={3}
              />
            </div>

            <div className="flex items-center space-x-2">
              <Checkbox
                id="completed"
                checked={formData.completed}
                onCheckedChange={(checked) => setFormData({ ...formData, completed: checked as boolean })}
              />
              <Label htmlFor="completed" className="cursor-pointer">
                Mark as completed
              </Label>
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
