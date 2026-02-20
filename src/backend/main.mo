import Map "mo:core/Map";
import Array "mo:core/Array";
import List "mo:core/List";
import Time "mo:core/Time";
import Order "mo:core/Order";
import Text "mo:core/Text";
import Runtime "mo:core/Runtime";
import Principal "mo:core/Principal";
import Iter "mo:core/Iter";
import AccessControl "authorization/access-control";
import MixinAuthorization "authorization/MixinAuthorization";
import MixinStorage "blob-storage/Mixin";

actor {
  public type PerformanceMetrics = {
    score : Nat;
    completed : Bool;
    feedback : Text;
  };

  public type Student = {
    id : Text;
    name : Text;
    contactInfo : Text;
    enrollmentDetails : Text;
    createdDate : Time.Time;
  };

  public type CurricularActivity = {
    id : Text;
    studentId : Text;
    name : Text;
    subject : Text;
    date : Int;
    description : Text;
    performanceMetrics : PerformanceMetrics;
    grade : Text;
  };

  public type ExtraCurricularActivity = {
    id : Text;
    studentId : Text;
    name : Text;
    category : Text;
    date : Int;
    description : Text;
    achievements : Text;
    participationLevel : Text;
  };

  public type UserProfile = {
    name : Text;
    role : Text;
  };

  public type StudentReport = {
    student : Student;
    curricularActivities : [CurricularActivity];
    extraCurricularActivities : [ExtraCurricularActivity];
    summaryStats : SummaryStats;
  };

  public type SummaryStats = {
    totalActivities : Nat;
    averageScore : Float;
    participationSummary : ParticipationSummary;
  };

  public type ParticipationSummary = {
    categories : [Text];
    averageGrade : Text;
  };

  // Storage
  let students = Map.empty<Text, Student>();
  let curricularActivities = Map.empty<Text, CurricularActivity>();
  let extraCurricularActivities = Map.empty<Text, ExtraCurricularActivity>();
  let userProfiles = Map.empty<Principal, UserProfile>();

  // Initialize authorization system
  let accessControlState = AccessControl.initState();
  include MixinAuthorization(accessControlState);

  // Initialize storage system
  include MixinStorage();

  module Student {
    public func compare(a : Student, b : Student) : Order.Order {
      Text.compare(a.name, b.name);
    };
  };

  // User Profile Management
  public query ({ caller }) func getCallerUserProfile() : async ?UserProfile {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Only users can view profiles");
    };
    userProfiles.get(caller);
  };

  public query ({ caller }) func getUserProfile(user : Principal) : async ?UserProfile {
    if (caller != user and not AccessControl.isAdmin(accessControlState, caller)) {
      Runtime.trap("Unauthorized: Can only view your own profile");
    };
    userProfiles.get(user);
  };

  public shared ({ caller }) func saveCallerUserProfile(profile : UserProfile) : async () {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Only users can save profiles");
    };
    userProfiles.add(caller, profile);
  };

  // Student management
  public shared ({ caller }) func addStudent(id : Text, name : Text, contactInfo : Text, enrollmentDetails : Text) : async () {
    if (not (AccessControl.hasPermission(accessControlState, caller, #admin))) {
      Runtime.trap("Unauthorized: Only admins can add students");
    };
    let student : Student = {
      id;
      name;
      contactInfo;
      enrollmentDetails;
      createdDate = Time.now();
    };
    students.add(id, student);
  };

  public shared ({ caller }) func updateStudent(id : Text, name : Text, contactInfo : Text, enrollmentDetails : Text) : async () {
    if (not (AccessControl.hasPermission(accessControlState, caller, #admin))) {
      Runtime.trap("Unauthorized: Only admins can update students");
    };
    switch (students.get(id)) {
      case (null) {
        Runtime.trap("Student not found");
      };
      case (?existing) {
        let updatedStudent : Student = {
          id;
          name;
          contactInfo;
          enrollmentDetails;
          createdDate = existing.createdDate;
        };
        students.add(id, updatedStudent);
      };
    };
  };

  public query ({ caller }) func getStudent(id : Text) : async Student {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Only users can view student details");
    };
    switch (students.get(id)) {
      case (null) { Runtime.trap("Student not found") };
      case (?student) { student };
    };
  };

  public query ({ caller }) func getAllStudents() : async [Student] {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Only users can view students");
    };
    students.values().toArray();
  };

  // Curricular Activities
  public shared ({ caller }) func addCurricularActivity(id : Text, studentId : Text, name : Text, subject : Text, date : Int, description : Text, performanceMetrics : PerformanceMetrics, grade : Text) : async () {
    if (not (AccessControl.hasPermission(accessControlState, caller, #admin))) {
      Runtime.trap("Unauthorized: Only admins can add curricular activities");
    };
    let activity : CurricularActivity = {
      id;
      studentId;
      name;
      subject;
      date;
      description;
      performanceMetrics;
      grade;
    };
    curricularActivities.add(id, activity);
  };

  public shared ({ caller }) func updateCurricularActivity(id : Text, studentId : Text, name : Text, subject : Text, date : Int, description : Text, performanceMetrics : PerformanceMetrics, grade : Text) : async () {
    if (not (AccessControl.hasPermission(accessControlState, caller, #admin))) {
      Runtime.trap("Unauthorized: Only admins can update curricular activities");
    };
    switch (curricularActivities.get(id)) {
      case (null) {
        Runtime.trap("Curricular activity not found");
      };
      case (?_) {
        let activity : CurricularActivity = {
          id;
          studentId;
          name;
          subject;
          date;
          description;
          performanceMetrics;
          grade;
        };
        curricularActivities.add(id, activity);
      };
    };
  };

  public query ({ caller }) func getCurricularActivitiesByStudentId(studentId : Text) : async [CurricularActivity] {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Only users can view curricular activities");
    };
    let activities = List.empty<CurricularActivity>();
    for ((_, activity) in curricularActivities.entries()) {
      if (activity.studentId == studentId) {
        activities.add(activity);
      };
    };
    activities.toArray();
  };

  // Extra-curricular Activities
  public shared ({ caller }) func addExtraCurricularActivity(id : Text, studentId : Text, name : Text, category : Text, date : Int, description : Text, achievements : Text, participationLevel : Text) : async () {
    if (not (AccessControl.hasPermission(accessControlState, caller, #admin))) {
      Runtime.trap("Unauthorized: Only admins can add extra-curricular activities");
    };
    let activity : ExtraCurricularActivity = {
      id;
      studentId;
      name;
      category;
      date;
      description;
      achievements;
      participationLevel;
    };
    extraCurricularActivities.add(id, activity);
  };

  public shared ({ caller }) func updateExtraCurricularActivity(id : Text, studentId : Text, name : Text, category : Text, date : Int, description : Text, achievements : Text, participationLevel : Text) : async () {
    if (not (AccessControl.hasPermission(accessControlState, caller, #admin))) {
      Runtime.trap("Unauthorized: Only admins can update extra-curricular activities");
    };
    switch (extraCurricularActivities.get(id)) {
      case (null) {
        Runtime.trap("Extra-curricular activity not found");
      };
      case (?_) {
        let activity : ExtraCurricularActivity = {
          id;
          studentId;
          name;
          category;
          date;
          description;
          achievements;
          participationLevel;
        };
        extraCurricularActivities.add(id, activity);
      };
    };
  };

  public query ({ caller }) func getExtraCurricularActivitiesByStudentId(studentId : Text) : async [ExtraCurricularActivity] {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Only users can view extra-curricular activities");
    };
    let activities = List.empty<ExtraCurricularActivity>();
    for ((_, activity) in extraCurricularActivities.entries()) {
      if (activity.studentId == studentId) {
        activities.add(activity);
      };
    };
    activities.toArray();
  };

  // Helper function to remove duplicates from a text array
  func removeDuplicates(array : [Text]) : [Text] {
    if (array.size() == 0) { return array };
    let sorted = array.sort();
    let unique = List.empty<Text>();
    var last : ?Text = null;
    for (item in sorted.values()) {
      switch (last) {
        case (null) {
          unique.add(item);
          last := ?item;
        };
        case (?l) {
          if (l != item) {
            unique.add(item);
            last := ?item;
          };
        };
      };
    };
    unique.toArray();
  };

  // Report generation
  public query ({ caller }) func generateStudentReport(studentId : Text) : async StudentReport {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Only users can generate reports");
    };

    let student = switch (students.get(studentId)) {
      case (null) { Runtime.trap("Student not found") };
      case (?s) { s };
    };

    let curricular = curricularActivities.values().toArray().filter(
      func(activity) { activity.studentId == studentId }
    );
    let extraCurricular = extraCurricularActivities.values().toArray().filter(
      func(activity) { activity.studentId == studentId }
    );

    let totalActivities = curricular.size() + extraCurricular.size();

    let avgScore : Float = switch (curricular.size()) {
      case (0) { 0.0 };
      case (_) {
        var totalScore = 0;
        for (activity in curricular.values()) {
          totalScore += activity.performanceMetrics.score;
        };
        totalScore.toFloat() / curricular.size().toInt().toFloat();
      };
    };

    let categories = extraCurricular.map(func(a) { a.category });
    let uniqueCategories = removeDuplicates(categories);

    let avgGrade = switch (curricular.size()) {
      case (0) { "N/A" };
      case (_) { curricular[0].grade };
    };

    let summaryStats : SummaryStats = {
      totalActivities;
      averageScore = avgScore;
      participationSummary = {
        categories = uniqueCategories;
        averageGrade = avgGrade;
      };
    };

    {
      student;
      curricularActivities = curricular;
      extraCurricularActivities = extraCurricular;
      summaryStats;
    };
  };
};
