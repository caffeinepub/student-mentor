import { useNavigate, useParams } from '@tanstack/react-router';
import { useGetStudentReport } from '../hooks/useQueries';
import { Button } from '../components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '../components/ui/card';
import { Badge } from '../components/ui/badge';
import { Separator } from '../components/ui/separator';
import { Skeleton } from '../components/ui/skeleton';
import { ArrowLeft, Download, Mail, Calendar, BookOpen, Trophy } from 'lucide-react';
import { toast } from 'sonner';
import ReportCharts from '../components/ReportCharts';

export default function StudentReport() {
  const navigate = useNavigate();
  const { id: studentId } = useParams({ from: '/students/$id/report' });
  const { data: report, isLoading } = useGetStudentReport(studentId);

  const formatDate = (timestamp: bigint) => {
    const date = new Date(Number(timestamp) / 1000000);
    return date.toLocaleDateString('en-US', { year: 'numeric', month: 'short', day: 'numeric' });
  };

  const handleDownload = () => {
    toast.info('PDF download feature coming soon! For now, use your browser\'s print function (Ctrl/Cmd + P) to save as PDF.');
    window.print();
  };

  if (isLoading) {
    return (
      <div className="space-y-6">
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

  if (!report) {
    return (
      <div className="text-center py-12">
        <p className="text-muted-foreground">Report not found</p>
        <Button onClick={() => navigate({ to: '/' })} className="mt-4">
          Back to Dashboard
        </Button>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between no-print">
        <div className="flex items-center gap-4">
          <Button variant="ghost" size="sm" onClick={() => navigate({ to: `/students/${studentId}` })}>
            <ArrowLeft className="w-4 h-4 mr-2" />
            Back
          </Button>
        </div>
        <Button onClick={handleDownload}>
          <Download className="w-4 h-4 mr-2" />
          Download PDF
        </Button>
      </div>

      <Card className="print-break-inside-avoid">
        <CardHeader className="bg-primary/5">
          <div className="flex items-start justify-between">
            <div>
              <CardTitle className="text-3xl font-heading mb-2">Student Progress Report</CardTitle>
              <CardDescription className="text-base">
                Comprehensive academic and extra-curricular performance summary
              </CardDescription>
            </div>
            <Badge variant="outline" className="text-sm">
              Generated: {new Date().toLocaleDateString()}
            </Badge>
          </div>
        </CardHeader>
        <CardContent className="pt-6 space-y-6">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <h3 className="text-sm font-medium text-muted-foreground mb-2">Student Name</h3>
              <p className="text-lg font-semibold">{report.student.name}</p>
            </div>
            <div>
              <h3 className="text-sm font-medium text-muted-foreground mb-2">Student ID</h3>
              <p className="text-lg font-semibold">{report.student.id}</p>
            </div>
            <div>
              <h3 className="text-sm font-medium text-muted-foreground mb-2">Contact</h3>
              <p className="text-base flex items-center gap-2">
                <Mail className="w-4 h-4" />
                {report.student.contactInfo}
              </p>
            </div>
            <div>
              <h3 className="text-sm font-medium text-muted-foreground mb-2">Enrollment Date</h3>
              <p className="text-base flex items-center gap-2">
                <Calendar className="w-4 h-4" />
                {formatDate(report.student.createdDate)}
              </p>
            </div>
          </div>
          {report.student.enrollmentDetails && (
            <div className="p-4 rounded-lg bg-muted/50">
              <h3 className="text-sm font-medium text-muted-foreground mb-1">Enrollment Details</h3>
              <p className="text-base">{report.student.enrollmentDetails}</p>
            </div>
          )}
        </CardContent>
      </Card>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-4 print-break-inside-avoid">
        <Card>
          <CardHeader className="pb-3">
            <CardTitle className="text-sm font-medium text-muted-foreground">Total Activities</CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-3xl font-bold text-primary">{Number(report.summaryStats.totalActivities)}</p>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="pb-3">
            <CardTitle className="text-sm font-medium text-muted-foreground">Average Score</CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-3xl font-bold text-primary">{report.summaryStats.averageScore.toFixed(1)}</p>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="pb-3">
            <CardTitle className="text-sm font-medium text-muted-foreground">Average Grade</CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-3xl font-bold text-primary">{report.summaryStats.participationSummary.averageGrade}</p>
          </CardContent>
        </Card>
      </div>

      {(report.curricularActivities.length > 0 || report.extraCurricularActivities.length > 0) && (
        <Card className="no-print">
          <CardHeader>
            <CardTitle className="font-heading">Performance Overview</CardTitle>
            <CardDescription>Visual representation of student activities and performance</CardDescription>
          </CardHeader>
          <CardContent>
            <ReportCharts
              curricularActivities={report.curricularActivities}
              extraCurricularActivities={report.extraCurricularActivities}
            />
          </CardContent>
        </Card>
      )}

      <Card className="print-break-inside-avoid">
        <CardHeader className="bg-secondary/10">
          <div className="flex items-center gap-2">
            <BookOpen className="w-5 h-5 text-secondary-foreground" />
            <CardTitle className="font-heading">Curricular Activities</CardTitle>
          </div>
          <CardDescription>Academic performance and coursework</CardDescription>
        </CardHeader>
        <CardContent className="pt-6">
          {report.curricularActivities.length > 0 ? (
            <div className="space-y-4">
              {report.curricularActivities
                .sort((a, b) => Number(b.date - a.date))
                .map((activity, index) => (
                  <div key={activity.id} className="print-break-inside-avoid">
                    {index > 0 && <Separator className="my-4" />}
                    <div className="space-y-3">
                      <div className="flex items-start justify-between">
                        <div>
                          <h4 className="font-semibold text-lg">{activity.name}</h4>
                          <div className="flex items-center gap-2 mt-1">
                            <Badge variant="secondary">{activity.subject}</Badge>
                            <span className="text-sm text-muted-foreground">{formatDate(activity.date)}</span>
                          </div>
                        </div>
                        <Badge className="text-lg px-3 py-1">{activity.grade}</Badge>
                      </div>
                      {activity.description && <p className="text-sm text-muted-foreground">{activity.description}</p>}
                      <div className="grid grid-cols-3 gap-3">
                        <div className="p-2 rounded bg-muted/50">
                          <p className="text-xs text-muted-foreground">Score</p>
                          <p className="text-base font-semibold">{Number(activity.performanceMetrics.score)}</p>
                        </div>
                        <div className="p-2 rounded bg-muted/50">
                          <p className="text-xs text-muted-foreground">Status</p>
                          <Badge variant={activity.performanceMetrics.completed ? 'default' : 'outline'} className="mt-1">
                            {activity.performanceMetrics.completed ? 'Completed' : 'In Progress'}
                          </Badge>
                        </div>
                      </div>
                      {activity.performanceMetrics.feedback && (
                        <div className="p-3 rounded-lg bg-accent/10 border border-accent/20">
                          <p className="text-xs text-muted-foreground mb-1">Teacher Feedback</p>
                          <p className="text-sm">{activity.performanceMetrics.feedback}</p>
                        </div>
                      )}
                    </div>
                  </div>
                ))}
            </div>
          ) : (
            <p className="text-center text-muted-foreground py-8">No curricular activities recorded</p>
          )}
        </CardContent>
      </Card>

      <Card className="print-break-inside-avoid">
        <CardHeader className="bg-accent/10">
          <div className="flex items-center gap-2">
            <Trophy className="w-5 h-5 text-accent-foreground" />
            <CardTitle className="font-heading">Extra-Curricular Activities</CardTitle>
          </div>
          <CardDescription>Involvement and achievements outside the classroom</CardDescription>
        </CardHeader>
        <CardContent className="pt-6">
          {report.extraCurricularActivities.length > 0 ? (
            <div className="space-y-4">
              {report.extraCurricularActivities
                .sort((a, b) => Number(b.date - a.date))
                .map((activity, index) => (
                  <div key={activity.id} className="print-break-inside-avoid">
                    {index > 0 && <Separator className="my-4" />}
                    <div className="space-y-3">
                      <div className="flex items-start justify-between">
                        <div>
                          <h4 className="font-semibold text-lg">{activity.name}</h4>
                          <div className="flex items-center gap-2 mt-1">
                            <Badge variant="secondary">{activity.category}</Badge>
                            <span className="text-sm text-muted-foreground">{formatDate(activity.date)}</span>
                          </div>
                        </div>
                      </div>
                      {activity.description && <p className="text-sm text-muted-foreground">{activity.description}</p>}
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
                    </div>
                  </div>
                ))}
            </div>
          ) : (
            <p className="text-center text-muted-foreground py-8">No extra-curricular activities recorded</p>
          )}
        </CardContent>
      </Card>

      {report.summaryStats.participationSummary.categories.length > 0 && (
        <Card className="print-break-inside-avoid">
          <CardHeader>
            <CardTitle className="font-heading">Activity Categories</CardTitle>
            <CardDescription>Areas of student involvement</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="flex flex-wrap gap-2">
              {report.summaryStats.participationSummary.categories.map((category) => (
                <Badge key={category} variant="outline" className="text-sm">
                  {category}
                </Badge>
              ))}
            </div>
          </CardContent>
        </Card>
      )}
    </div>
  );
}
