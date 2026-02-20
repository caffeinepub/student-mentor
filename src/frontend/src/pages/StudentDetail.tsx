import { useNavigate, useParams } from '@tanstack/react-router';
import { useGetStudent, useGetCurricularActivities, useGetExtraCurricularActivities } from '../hooks/useQueries';
import { Button } from '../components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '../components/ui/card';
import { Badge } from '../components/ui/badge';
import { Separator } from '../components/ui/separator';
import { Skeleton } from '../components/ui/skeleton';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '../components/ui/tabs';
import { ArrowLeft, Plus, FileText, Mail, Calendar, BookOpen, Trophy, Edit } from 'lucide-react';

export default function StudentDetail() {
  const navigate = useNavigate();
  const { id } = useParams({ from: '/students/$id' });
  const { data: student, isLoading: studentLoading } = useGetStudent(id);
  const { data: curricularActivities, isLoading: curricularLoading } = useGetCurricularActivities(id);
  const { data: extraCurricularActivities, isLoading: extraLoading } = useGetExtraCurricularActivities(id);

  const formatDate = (timestamp: bigint) => {
    const date = new Date(Number(timestamp) / 1000000);
    return date.toLocaleDateString('en-US', { year: 'numeric', month: 'short', day: 'numeric' });
  };

  if (studentLoading) {
    return (
      <div className="space-y-6">
        <Skeleton className="h-10 w-64" />
        <Card>
          <CardHeader>
            <Skeleton className="h-8 w-48" />
          </CardHeader>
          <CardContent>
            <Skeleton className="h-32 w-full" />
          </CardContent>
        </Card>
      </div>
    );
  }

  if (!student) {
    return (
      <div className="text-center py-12">
        <p className="text-muted-foreground">Student not found</p>
        <Button onClick={() => navigate({ to: '/' })} className="mt-4">
          Back to Dashboard
        </Button>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-4">
          <Button variant="ghost" size="sm" onClick={() => navigate({ to: '/' })}>
            <ArrowLeft className="w-4 h-4 mr-2" />
            Back
          </Button>
        </div>
        <Button onClick={() => navigate({ to: `/students/${id}/report` })}>
          <FileText className="w-4 h-4 mr-2" />
          Generate Report
        </Button>
      </div>

      <Card>
        <CardHeader>
          <div className="flex items-start justify-between">
            <div>
              <CardTitle className="text-2xl font-heading">{student.name}</CardTitle>
              <CardDescription className="mt-2 space-y-1">
                <div className="flex items-center gap-2">
                  <Badge variant="outline">ID: {student.id}</Badge>
                </div>
              </CardDescription>
            </div>
          </div>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="flex items-center gap-3 p-3 rounded-lg bg-secondary/20">
              <Mail className="w-5 h-5 text-secondary-foreground" />
              <div>
                <p className="text-xs text-muted-foreground">Contact</p>
                <p className="text-sm font-medium">{student.contactInfo}</p>
              </div>
            </div>
            <div className="flex items-center gap-3 p-3 rounded-lg bg-accent/20">
              <Calendar className="w-5 h-5 text-accent-foreground" />
              <div>
                <p className="text-xs text-muted-foreground">Enrolled</p>
                <p className="text-sm font-medium">{formatDate(student.createdDate)}</p>
              </div>
            </div>
          </div>
          {student.enrollmentDetails && (
            <div className="p-3 rounded-lg bg-muted/50">
              <p className="text-xs text-muted-foreground mb-1">Enrollment Details</p>
              <p className="text-sm">{student.enrollmentDetails}</p>
            </div>
          )}
        </CardContent>
      </Card>

      <Tabs defaultValue="curricular" className="space-y-4">
        <TabsList className="grid w-full grid-cols-2">
          <TabsTrigger value="curricular">
            <BookOpen className="w-4 h-4 mr-2" />
            Curricular Activities
          </TabsTrigger>
          <TabsTrigger value="extracurricular">
            <Trophy className="w-4 h-4 mr-2" />
            Extra-Curricular Activities
          </TabsTrigger>
        </TabsList>

        <TabsContent value="curricular" className="space-y-4">
          <div className="flex justify-end">
            <Button onClick={() => navigate({ to: `/students/${id}/activities/curricular/add` })}>
              <Plus className="w-4 h-4 mr-2" />
              Add Curricular Activity
            </Button>
          </div>

          {curricularLoading ? (
            <Card>
              <CardContent className="py-6">
                <Skeleton className="h-20 w-full" />
              </CardContent>
            </Card>
          ) : curricularActivities && curricularActivities.length > 0 ? (
            <div className="space-y-4">
              {curricularActivities
                .sort((a, b) => Number(b.date - a.date))
                .map((activity) => (
                  <Card key={activity.id}>
                    <CardHeader>
                      <div className="flex items-start justify-between">
                        <div className="flex-1">
                          <CardTitle className="text-lg">{activity.name}</CardTitle>
                          <CardDescription className="mt-1 flex items-center gap-2">
                            <Badge variant="secondary">{activity.subject}</Badge>
                            <span className="text-xs">{formatDate(activity.date)}</span>
                          </CardDescription>
                        </div>
                        <Button
                          variant="ghost"
                          size="sm"
                          onClick={() => navigate({ to: `/students/${id}/activities/curricular/${activity.id}/edit` })}
                        >
                          <Edit className="w-4 h-4" />
                        </Button>
                      </div>
                    </CardHeader>
                    <CardContent className="space-y-3">
                      <p className="text-sm text-muted-foreground">{activity.description}</p>
                      <Separator />
                      <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
                        <div className="p-2 rounded bg-muted/50">
                          <p className="text-xs text-muted-foreground">Grade</p>
                          <p className="text-lg font-semibold text-primary">{activity.grade}</p>
                        </div>
                        <div className="p-2 rounded bg-muted/50">
                          <p className="text-xs text-muted-foreground">Score</p>
                          <p className="text-lg font-semibold">{Number(activity.performanceMetrics.score)}</p>
                        </div>
                        <div className="p-2 rounded bg-muted/50">
                          <p className="text-xs text-muted-foreground">Status</p>
                          <Badge variant={activity.performanceMetrics.completed ? 'default' : 'outline'}>
                            {activity.performanceMetrics.completed ? 'Completed' : 'In Progress'}
                          </Badge>
                        </div>
                      </div>
                      {activity.performanceMetrics.feedback && (
                        <div className="p-3 rounded-lg bg-accent/10 border border-accent/20">
                          <p className="text-xs text-muted-foreground mb-1">Feedback</p>
                          <p className="text-sm">{activity.performanceMetrics.feedback}</p>
                        </div>
                      )}
                    </CardContent>
                  </Card>
                ))}
            </div>
          ) : (
            <Card>
              <CardContent className="text-center py-12">
                <BookOpen className="w-12 h-12 mx-auto text-muted-foreground mb-3" />
                <p className="text-muted-foreground">No curricular activities yet</p>
                <Button
                  onClick={() => navigate({ to: `/students/${id}/activities/curricular/add` })}
                  className="mt-4"
                  variant="outline"
                >
                  <Plus className="w-4 h-4 mr-2" />
                  Add First Activity
                </Button>
              </CardContent>
            </Card>
          )}
        </TabsContent>

        <TabsContent value="extracurricular" className="space-y-4">
          <div className="flex justify-end">
            <Button onClick={() => navigate({ to: `/students/${id}/activities/extracurricular/add` })}>
              <Plus className="w-4 h-4 mr-2" />
              Add Extra-Curricular Activity
            </Button>
          </div>

          {extraLoading ? (
            <Card>
              <CardContent className="py-6">
                <Skeleton className="h-20 w-full" />
              </CardContent>
            </Card>
          ) : extraCurricularActivities && extraCurricularActivities.length > 0 ? (
            <div className="space-y-4">
              {extraCurricularActivities
                .sort((a, b) => Number(b.date - a.date))
                .map((activity) => (
                  <Card key={activity.id}>
                    <CardHeader>
                      <div className="flex items-start justify-between">
                        <div className="flex-1">
                          <CardTitle className="text-lg">{activity.name}</CardTitle>
                          <CardDescription className="mt-1 flex items-center gap-2">
                            <Badge variant="secondary">{activity.category}</Badge>
                            <span className="text-xs">{formatDate(activity.date)}</span>
                          </CardDescription>
                        </div>
                        <Button
                          variant="ghost"
                          size="sm"
                          onClick={() =>
                            navigate({ to: `/students/${id}/activities/extracurricular/${activity.id}/edit` })
                          }
                        >
                          <Edit className="w-4 h-4" />
                        </Button>
                      </div>
                    </CardHeader>
                    <CardContent className="space-y-3">
                      <p className="text-sm text-muted-foreground">{activity.description}</p>
                      <Separator />
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                        <div className="p-3 rounded-lg bg-muted/50">
                          <p className="text-xs text-muted-foreground mb-1">Participation Level</p>
                          <p className="text-sm font-medium">{activity.participationLevel}</p>
                        </div>
                        {activity.achievements && (
                          <div className="p-3 rounded-lg bg-primary/10 border border-primary/20">
                            <p className="text-xs text-muted-foreground mb-1">Achievements</p>
                            <p className="text-sm font-medium text-primary">{activity.achievements}</p>
                          </div>
                        )}
                      </div>
                    </CardContent>
                  </Card>
                ))}
            </div>
          ) : (
            <Card>
              <CardContent className="text-center py-12">
                <Trophy className="w-12 h-12 mx-auto text-muted-foreground mb-3" />
                <p className="text-muted-foreground">No extra-curricular activities yet</p>
                <Button
                  onClick={() => navigate({ to: `/students/${id}/activities/extracurricular/add` })}
                  className="mt-4"
                  variant="outline"
                >
                  <Plus className="w-4 h-4 mr-2" />
                  Add First Activity
                </Button>
              </CardContent>
            </Card>
          )}
        </TabsContent>
      </Tabs>
    </div>
  );
}
