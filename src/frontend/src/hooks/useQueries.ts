import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { useActor } from './useActor';
import type { Student, CurricularActivity, ExtraCurricularActivity, StudentReport, UserProfile, PerformanceMetrics } from '../backend';

export function useGetCallerUserProfile() {
  const { actor, isFetching: actorFetching } = useActor();

  const query = useQuery<UserProfile | null>({
    queryKey: ['currentUserProfile'],
    queryFn: async () => {
      if (!actor) throw new Error('Actor not available');
      return actor.getCallerUserProfile();
    },
    enabled: !!actor && !actorFetching,
    retry: false,
  });

  return {
    ...query,
    isLoading: actorFetching || query.isLoading,
    isFetched: !!actor && query.isFetched,
  };
}

export function useSaveCallerUserProfile() {
  const { actor } = useActor();
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (profile: UserProfile) => {
      if (!actor) throw new Error('Actor not available');
      return actor.saveCallerUserProfile(profile);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['currentUserProfile'] });
    },
  });
}

export function useGetAllStudents() {
  const { actor, isFetching } = useActor();

  return useQuery<Student[]>({
    queryKey: ['students'],
    queryFn: async () => {
      if (!actor) return [];
      return actor.getAllStudents();
    },
    enabled: !!actor && !isFetching,
  });
}

export function useGetStudent(id: string) {
  const { actor, isFetching } = useActor();

  return useQuery<Student>({
    queryKey: ['student', id],
    queryFn: async () => {
      if (!actor) throw new Error('Actor not available');
      return actor.getStudent(id);
    },
    enabled: !!actor && !isFetching && !!id,
  });
}

export function useAddStudent() {
  const { actor } = useActor();
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (data: { id: string; name: string; contactInfo: string; enrollmentDetails: string }) => {
      if (!actor) throw new Error('Actor not available');
      return actor.addStudent(data.id, data.name, data.contactInfo, data.enrollmentDetails);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['students'] });
    },
  });
}

export function useUpdateStudent() {
  const { actor } = useActor();
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (data: { id: string; name: string; contactInfo: string; enrollmentDetails: string }) => {
      if (!actor) throw new Error('Actor not available');
      return actor.updateStudent(data.id, data.name, data.contactInfo, data.enrollmentDetails);
    },
    onSuccess: (_, variables) => {
      queryClient.invalidateQueries({ queryKey: ['students'] });
      queryClient.invalidateQueries({ queryKey: ['student', variables.id] });
    },
  });
}

export function useGetCurricularActivities(studentId: string) {
  const { actor, isFetching } = useActor();

  return useQuery<CurricularActivity[]>({
    queryKey: ['curricularActivities', studentId],
    queryFn: async () => {
      if (!actor) return [];
      return actor.getCurricularActivitiesByStudentId(studentId);
    },
    enabled: !!actor && !isFetching && !!studentId,
  });
}

export function useAddCurricularActivity() {
  const { actor } = useActor();
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (data: {
      id: string;
      studentId: string;
      name: string;
      subject: string;
      date: bigint;
      description: string;
      performanceMetrics: PerformanceMetrics;
      grade: string;
    }) => {
      if (!actor) throw new Error('Actor not available');
      return actor.addCurricularActivity(
        data.id,
        data.studentId,
        data.name,
        data.subject,
        data.date,
        data.description,
        data.performanceMetrics,
        data.grade
      );
    },
    onSuccess: (_, variables) => {
      queryClient.invalidateQueries({ queryKey: ['curricularActivities', variables.studentId] });
    },
  });
}

export function useUpdateCurricularActivity() {
  const { actor } = useActor();
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (data: {
      id: string;
      studentId: string;
      name: string;
      subject: string;
      date: bigint;
      description: string;
      performanceMetrics: PerformanceMetrics;
      grade: string;
    }) => {
      if (!actor) throw new Error('Actor not available');
      return actor.updateCurricularActivity(
        data.id,
        data.studentId,
        data.name,
        data.subject,
        data.date,
        data.description,
        data.performanceMetrics,
        data.grade
      );
    },
    onSuccess: (_, variables) => {
      queryClient.invalidateQueries({ queryKey: ['curricularActivities', variables.studentId] });
    },
  });
}

export function useGetExtraCurricularActivities(studentId: string) {
  const { actor, isFetching } = useActor();

  return useQuery<ExtraCurricularActivity[]>({
    queryKey: ['extraCurricularActivities', studentId],
    queryFn: async () => {
      if (!actor) return [];
      return actor.getExtraCurricularActivitiesByStudentId(studentId);
    },
    enabled: !!actor && !isFetching && !!studentId,
  });
}

export function useAddExtraCurricularActivity() {
  const { actor } = useActor();
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (data: {
      id: string;
      studentId: string;
      name: string;
      category: string;
      date: bigint;
      description: string;
      achievements: string;
      participationLevel: string;
    }) => {
      if (!actor) throw new Error('Actor not available');
      return actor.addExtraCurricularActivity(
        data.id,
        data.studentId,
        data.name,
        data.category,
        data.date,
        data.description,
        data.achievements,
        data.participationLevel
      );
    },
    onSuccess: (_, variables) => {
      queryClient.invalidateQueries({ queryKey: ['extraCurricularActivities', variables.studentId] });
    },
  });
}

export function useUpdateExtraCurricularActivity() {
  const { actor } = useActor();
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (data: {
      id: string;
      studentId: string;
      name: string;
      category: string;
      date: bigint;
      description: string;
      achievements: string;
      participationLevel: string;
    }) => {
      if (!actor) throw new Error('Actor not available');
      return actor.updateExtraCurricularActivity(
        data.id,
        data.studentId,
        data.name,
        data.category,
        data.date,
        data.description,
        data.achievements,
        data.participationLevel
      );
    },
    onSuccess: (_, variables) => {
      queryClient.invalidateQueries({ queryKey: ['extraCurricularActivities', variables.studentId] });
    },
  });
}

export function useGetStudentReport(studentId: string) {
  const { actor, isFetching } = useActor();

  return useQuery<StudentReport>({
    queryKey: ['studentReport', studentId],
    queryFn: async () => {
      if (!actor) throw new Error('Actor not available');
      return actor.generateStudentReport(studentId);
    },
    enabled: !!actor && !isFetching && !!studentId,
  });
}
