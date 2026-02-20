import type { Principal } from "@icp-sdk/core/principal";
export interface Some<T> {
    __kind__: "Some";
    value: T;
}
export interface None {
    __kind__: "None";
}
export type Option<T> = Some<T> | None;
export interface Student {
    id: string;
    contactInfo: string;
    name: string;
    createdDate: Time;
    enrollmentDetails: string;
}
export interface ParticipationSummary {
    categories: Array<string>;
    averageGrade: string;
}
export type Time = bigint;
export interface SummaryStats {
    totalActivities: bigint;
    participationSummary: ParticipationSummary;
    averageScore: number;
}
export interface StudentReport {
    extraCurricularActivities: Array<ExtraCurricularActivity>;
    student: Student;
    curricularActivities: Array<CurricularActivity>;
    summaryStats: SummaryStats;
}
export interface PerformanceMetrics {
    completed: boolean;
    feedback: string;
    score: bigint;
}
export interface ExtraCurricularActivity {
    id: string;
    studentId: string;
    date: bigint;
    name: string;
    description: string;
    achievements: string;
    category: string;
    participationLevel: string;
}
export interface CurricularActivity {
    id: string;
    studentId: string;
    subject: string;
    date: bigint;
    name: string;
    description: string;
    grade: string;
    performanceMetrics: PerformanceMetrics;
}
export interface UserProfile {
    name: string;
    role: string;
}
export enum UserRole {
    admin = "admin",
    user = "user",
    guest = "guest"
}
export interface backendInterface {
    addCurricularActivity(id: string, studentId: string, name: string, subject: string, date: bigint, description: string, performanceMetrics: PerformanceMetrics, grade: string): Promise<void>;
    addExtraCurricularActivity(id: string, studentId: string, name: string, category: string, date: bigint, description: string, achievements: string, participationLevel: string): Promise<void>;
    addStudent(id: string, name: string, contactInfo: string, enrollmentDetails: string): Promise<void>;
    assignCallerUserRole(user: Principal, role: UserRole): Promise<void>;
    generateStudentReport(studentId: string): Promise<StudentReport>;
    getAllStudents(): Promise<Array<Student>>;
    getCallerUserProfile(): Promise<UserProfile | null>;
    getCallerUserRole(): Promise<UserRole>;
    getCurricularActivitiesByStudentId(studentId: string): Promise<Array<CurricularActivity>>;
    getExtraCurricularActivitiesByStudentId(studentId: string): Promise<Array<ExtraCurricularActivity>>;
    getStudent(id: string): Promise<Student>;
    getUserProfile(user: Principal): Promise<UserProfile | null>;
    isCallerAdmin(): Promise<boolean>;
    saveCallerUserProfile(profile: UserProfile): Promise<void>;
    updateCurricularActivity(id: string, studentId: string, name: string, subject: string, date: bigint, description: string, performanceMetrics: PerformanceMetrics, grade: string): Promise<void>;
    updateExtraCurricularActivity(id: string, studentId: string, name: string, category: string, date: bigint, description: string, achievements: string, participationLevel: string): Promise<void>;
    updateStudent(id: string, name: string, contactInfo: string, enrollmentDetails: string): Promise<void>;
}
