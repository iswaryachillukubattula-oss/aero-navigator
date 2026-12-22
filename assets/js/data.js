/* ==========================================================================
   EduCare EWS — Demonstration Dataset & Shared Helpers
   Fictional sample student records stored locally in JavaScript.
   No real-time database connection; designed for ServiceNow Hackathon demo.
   ========================================================================== */

(function (global) {
  'use strict';

  const STORAGE_KEY = 'educare_ews_demo_state_v1';

  const INITIAL_STUDENTS = [
    {
      id: 'STU-1042',
      name: 'Aarav Mehta',
      program: 'B.Sc. Computer Science',
      semester: 'Semester 4',
      advisor: 'Dr. Kavita Rao',
      email: 'aarav.mehta@demo.edu',
      attendance: 64,
      attendanceTrend: [88, 84, 79, 72, 68, 64],
      gpa: 6.1,
      performanceScore: 58,
      performanceTrend: [78, 74, 70, 65, 61, 58],
      assignmentsSubmitted: 5,
      assignmentsTotal: 9,
      assignmentStatus: '4 Missing Submissions',
      engagementLevel: 'Low',
      engagementScore: 42,
      supportRequests: 1,
      supportRequestNote: 'Asked lab TA for extra time on Data Structures assignment.',
      risk: 'high',
      supportStatus: 'Pending Review',
      lastUpdated: 'Today, 09:15 AM',
      warningReasons: [
        'Attendance declined from 88% to 64% over the past 4 weeks.',
        '4 consecutive coursework/lab assignments were not submitted on time.',
        'Mid-term quiz average dropped by 20 points compared to previous term.',
        'Student submitted a voluntary lab assistance request this week.'
      ],
      notes: [
        { date: 'Today, 09:15 AM', author: 'System Rule Engine', text: 'Early warning flagged for human review based on attendance and missing submissions.' }
      ]
    },
    {
      id: 'STU-1087',
      name: 'Maya Lin',
      program: 'B.Tech. Information Systems',
      semester: 'Semester 2',
      advisor: 'Prof. Daniel Brooks',
      email: 'maya.lin@demo.edu',
      attendance: 69,
      attendanceTrend: [92, 87, 81, 76, 72, 69],
      gpa: 6.5,
      performanceScore: 63,
      performanceTrend: [82, 79, 75, 70, 66, 63],
      assignmentsSubmitted: 6,
      assignmentsTotal: 9,
      assignmentStatus: '3 Missing Submissions',
      engagementLevel: 'Declining',
      engagementScore: 48,
      supportRequests: 0,
      supportRequestNote: 'No direct support ticket submitted yet.',
      risk: 'high',
      supportStatus: 'Outreach Sent',
      lastUpdated: 'Yesterday, 04:40 PM',
      warningReasons: [
        'Repeated absences in morning calculus and programming labs (69% attendance).',
        '3 assignment deadlines missed in the past 14 days.',
        'LMS discussion participation dropped noticeably over 3 weeks.'
      ],
      notes: [
        { date: 'Yesterday, 04:40 PM', author: 'Prof. Daniel Brooks', text: 'Sent warm check-in email inviting Maya to Wednesday office hours.' }
      ]
    },
    {
      id: 'STU-1104',
      name: 'Rohan Nair',
      program: 'B.A. Economics & Analytics',
      semester: 'Semester 6',
      advisor: 'Dr. Kavita Rao',
      email: 'rohan.nair@demo.edu',
      attendance: 71,
      attendanceTrend: [86, 84, 79, 75, 73, 71],
      gpa: 6.4,
      performanceScore: 61,
      performanceTrend: [77, 74, 71, 67, 64, 61],
      assignmentsSubmitted: 6,
      assignmentsTotal: 9,
      assignmentStatus: '3 Missing Submissions',
      engagementLevel: 'Low',
      engagementScore: 45,
      supportRequests: 1,
      supportRequestNote: 'Requested study group recommendation from academic office.',
      risk: 'high',
      supportStatus: 'Guidance Active',
      lastUpdated: '2 days ago',
      warningReasons: [
        'Steady attendance decline from 86% to 71%.',
        '3 quantitative problem sets missed consecutively.',
        'Voluntary request for peer study support logged.'
      ],
      notes: [
        { date: '2 days ago', author: 'Dr. Kavita Rao', text: 'Completed 20-minute advising call; matched Rohan with peer tutoring center.' }
      ]
    },
    {
      id: 'STU-1029',
      name: 'Sofia Alvarez',
      program: 'B.Sc. Data Science',
      semester: 'Semester 4',
      advisor: 'Prof. Elena Vance',
      email: 'sofia.alvarez@demo.edu',
      attendance: 78,
      attendanceTrend: [90, 88, 84, 82, 80, 78],
      gpa: 7.4,
      performanceScore: 73,
      performanceTrend: [83, 81, 79, 77, 75, 73],
      assignmentsSubmitted: 7,
      assignmentsTotal: 9,
      assignmentStatus: '2 Missing Submissions',
      engagementLevel: 'Moderate',
      engagementScore: 62,
      supportRequests: 0,
      supportRequestNote: 'No support ticket submitted.',
      risk: 'medium',
      supportStatus: 'Pending Review',
      lastUpdated: 'Today, 10:05 AM',
      warningReasons: [
        'Attendance dipped below institutional 80% checkpoint (78%).',
        '2 recent statistics assignments submitted late or missed.'
      ],
      notes: [
        { date: 'Today, 10:05 AM', author: 'System Rule Engine', text: 'Medium-risk review cue created for faculty advisor.' }
      ]
    },
    {
      id: 'STU-1061',
      name: 'Liam O\'Connor',
      program: 'B.Tech. Cloud Engineering',
      semester: 'Semester 4',
      advisor: 'Prof. Daniel Brooks',
      email: 'liam.oconnor@demo.edu',
      attendance: 80,
      attendanceTrend: [91, 89, 86, 84, 81, 80],
      gpa: 7.2,
      performanceScore: 71,
      performanceTrend: [80, 78, 76, 74, 72, 71],
      assignmentsSubmitted: 8,
      assignmentsTotal: 9,
      assignmentStatus: '1 Late Submission',
      engagementLevel: 'Moderate',
      engagementScore: 64,
      supportRequests: 1,
      supportRequestNote: 'Requested clarification on semester capstone requirements.',
      risk: 'medium',
      supportStatus: 'Support Plan Ongoing',
      lastUpdated: 'Yesterday, 11:20 AM',
      warningReasons: [
        'Gradual dip in quiz scores across two core modules.',
        'Submitted voluntary question about capstone workload balance.'
      ],
      notes: [
        { date: 'Yesterday, 11:20 AM', author: 'Prof. Daniel Brooks', text: 'Shared milestone checklist and scheduled bi-weekly check-in.' }
      ]
    },
    {
      id: 'STU-1118',
      name: 'Priya Sharma',
      program: 'B.Sc. Software Engineering',
      semester: 'Semester 2',
      advisor: 'Dr. Kavita Rao',
      email: 'priya.sharma@demo.edu',
      attendance: 76,
      attendanceTrend: [89, 86, 83, 80, 78, 76],
      gpa: 7.5,
      performanceScore: 74,
      performanceTrend: [82, 81, 79, 77, 75, 74],
      assignmentsSubmitted: 7,
      assignmentsTotal: 9,
      assignmentStatus: '2 Missing Submissions',
      engagementLevel: 'Moderate',
      engagementScore: 60,
      supportRequests: 0,
      supportRequestNote: 'No direct support ticket submitted.',
      risk: 'medium',
      supportStatus: 'Outreach Sent',
      lastUpdated: '3 days ago',
      warningReasons: [
        '2 weekly lab exercises missed in Web Technologies.',
        'Attendance dropped from 89% to 76% over 5 weeks.'
      ],
      notes: [
        { date: '3 days ago', author: 'Dr. Kavita Rao', text: 'Sent friendly resource guide and office hour booking link.' }
      ]
    },
    {
      id: 'STU-1135',
      name: 'Noah Kim',
      program: 'B.B.A. Business Analytics',
      semester: 'Semester 6',
      advisor: 'Prof. Elena Vance',
      email: 'noah.kim@demo.edu',
      attendance: 82,
      attendanceTrend: [92, 90, 88, 86, 84, 82],
      gpa: 7.6,
      performanceScore: 76,
      performanceTrend: [84, 83, 80, 79, 77, 76],
      assignmentsSubmitted: 8,
      assignmentsTotal: 9,
      assignmentStatus: '1 Missing Submission',
      engagementLevel: 'Declining',
      engagementScore: 58,
      supportRequests: 0,
      supportRequestNote: 'No direct support ticket submitted.',
      risk: 'medium',
      supportStatus: 'Guidance Active',
      lastUpdated: '4 days ago',
      warningReasons: [
        'Reduced seminar participation over the last 3 sessions.',
        '1 analytical case study missed.'
      ],
      notes: [
        { date: '4 days ago', author: 'Prof. Elena Vance', text: 'Met briefly after lecture; adjusting internship-coursework balance.' }
      ]
    },
    {
      id: 'STU-1012',
      name: 'Ananya Iyer',
      program: 'B.Sc. Computer Science',
      semester: 'Semester 4',
      advisor: 'Dr. Kavita Rao',
      email: 'ananya.iyer@demo.edu',
      attendance: 95,
      attendanceTrend: [94, 95, 96, 95, 94, 95],
      gpa: 9.1,
      performanceScore: 91,
      performanceTrend: [89, 90, 90, 91, 92, 91],
      assignmentsSubmitted: 9,
      assignmentsTotal: 9,
      assignmentStatus: 'All 9 Submitted',
      engagementLevel: 'High',
      engagementScore: 92,
      supportRequests: 0,
      supportRequestNote: 'None',
      risk: 'low',
      supportStatus: 'Monitoring',
      lastUpdated: 'This week',
      warningReasons: [
        'No warning indicators detected. Consistent attendance and coursework progress.'
      ],
      notes: [
        { date: 'This week', author: 'System Rule Engine', text: 'Routine monitoring active.' }
      ]
    },
    {
      id: 'STU-1054',
      name: 'Ethan Parker',
      program: 'B.Tech. Information Systems',
      semester: 'Semester 2',
      advisor: 'Prof. Daniel Brooks',
      email: 'ethan.parker@demo.edu',
      attendance: 91,
      attendanceTrend: [90, 91, 92, 90, 91, 91],
      gpa: 8.4,
      performanceScore: 84,
      performanceTrend: [81, 82, 83, 83, 84, 84],
      assignmentsSubmitted: 9,
      assignmentsTotal: 9,
      assignmentStatus: 'All 9 Submitted',
      engagementLevel: 'High',
      engagementScore: 86,
      supportRequests: 0,
      supportRequestNote: 'None',
      risk: 'low',
      supportStatus: 'Monitoring',
      lastUpdated: 'This week',
      warningReasons: [
        'No warning indicators detected. Steady participation across courses.'
      ],
      notes: []
    },
    {
      id: 'STU-1073',
      name: 'Zara Hassan',
      program: 'B.Sc. Data Science',
      semester: 'Semester 4',
      advisor: 'Prof. Elena Vance',
      email: 'zara.hassan@demo.edu',
      attendance: 93,
      attendanceTrend: [91, 92, 93, 94, 93, 93],
      gpa: 8.8,
      performanceScore: 88,
      performanceTrend: [85, 86, 87, 87, 88, 88],
      assignmentsSubmitted: 9,
      assignmentsTotal: 9,
      assignmentStatus: 'All 9 Submitted',
      engagementLevel: 'High',
      engagementScore: 89,
      supportRequests: 0,
      supportRequestNote: 'None',
      risk: 'low',
      supportStatus: 'Monitoring',
      lastUpdated: 'This week',
      warningReasons: [
        'No warning indicators detected. Performing comfortably above thresholds.'
      ],
      notes: []
    },
    {
      id: 'STU-1098',
      name: 'Daniel Mensah',
      program: 'B.Tech. Cloud Engineering',
      semester: 'Semester 6',
      advisor: 'Prof. Daniel Brooks',
      email: 'daniel.mensah@demo.edu',
      attendance: 89,
      attendanceTrend: [88, 87, 89, 90, 89, 89],
      gpa: 8.2,
      performanceScore: 81,
      performanceTrend: [79, 80, 80, 81, 81, 81],
      assignmentsSubmitted: 8,
      assignmentsTotal: 9,
      assignmentStatus: '8/9 Submitted (1 Upcoming)',
      engagementLevel: 'Active',
      engagementScore: 80,
      supportRequests: 0,
      supportRequestNote: 'None',
      risk: 'low',
      supportStatus: 'Resolved',
      lastUpdated: '5 days ago',
      warningReasons: [
        'Previous mid-term attendance dip resolved after brief advisor check-in.'
      ],
      notes: [
        { date: '5 days ago', author: 'Prof. Daniel Brooks', text: 'Follow-up complete; attendance and lab scores back on track.' }
      ]
    },
    {
      id: 'STU-1149',
      name: 'Chloe Bennett',
      program: 'B.Sc. Software Engineering',
      semester: 'Semester 2',
      advisor: 'Dr. Kavita Rao',
      email: 'chloe.bennett@demo.edu',
      attendance: 94,
      attendanceTrend: [92, 93, 94, 94, 95, 94],
      gpa: 8.9,
      performanceScore: 89,
      performanceTrend: [86, 87, 88, 88, 89, 89],
      assignmentsSubmitted: 9,
      assignmentsTotal: 9,
      assignmentStatus: 'All 9 Submitted',
      engagementLevel: 'High',
      engagementScore: 90,
      supportRequests: 0,
      supportRequestNote: 'None',
      risk: 'low',
      supportStatus: 'Monitoring',
      lastUpdated: 'This week',
      warningReasons: [
        'No warning indicators detected. Continue regular monitoring.'
      ],
      notes: []
    }
  ];

  const INITIAL_ALERTS = [
    {
      id: 'ALT-201',
      studentId: 'STU-1042',
      studentName: 'Aarav Mehta',
      severity: 'high',
      title: 'Multiple Warning Indicators Observed',
      summary: 'Attendance fell to 64% alongside 4 missing assignments and a voluntary lab help request.',
      timestamp: 'Today, 09:15 AM',
      reviewed: false
    },
    {
      id: 'ALT-202',
      studentId: 'STU-1087',
      studentName: 'Maya Lin',
      severity: 'high',
      title: 'Attendance & Submission Pattern Change',
      summary: 'Attendance at 69% with 3 missed submissions over the past two weeks.',
      timestamp: 'Yesterday, 04:40 PM',
      reviewed: true
    },
    {
      id: 'ALT-203',
      studentId: 'STU-1104',
      studentName: 'Rohan Nair',
      severity: 'high',
      title: 'Priority Faculty Review Suggested',
      summary: 'Declining performance trend (61%) combined with voluntary peer-study support request.',
      timestamp: '2 days ago',
      reviewed: true
    },
    {
      id: 'ALT-204',
      studentId: 'STU-1029',
      studentName: 'Sofia Alvarez',
      severity: 'medium',
      title: 'Early Attendance Checkpoint Crossed',
      summary: 'Attendance dipped to 78% with 2 missed statistics assignments.',
      timestamp: 'Today, 10:05 AM',
      reviewed: false
    },
    {
      id: 'ALT-205',
      studentId: 'STU-1061',
      studentName: 'Liam O\'Connor',
      severity: 'medium',
      title: 'Voluntary Capstone Support Request',
      summary: 'Student asked for guidance on workload balance; slight dip in quiz scores.',
      timestamp: 'Yesterday, 11:20 AM',
      reviewed: true
    },
    {
      id: 'ALT-206',
      studentId: 'STU-1118',
      studentName: 'Priya Sharma',
      severity: 'medium',
      title: 'Missed Lab Submissions',
      summary: '2 consecutive Web Technologies labs missing; attendance at 76%.',
      timestamp: '3 days ago',
      reviewed: false
    }
  ];

  function cloneInitialState() {
    return {
      students: JSON.parse(JSON.stringify(INITIAL_STUDENTS)),
      alerts: JSON.parse(JSON.stringify(INITIAL_ALERTS))
    };
  }

  function loadState() {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (!raw) return cloneInitialState();
      const parsed = JSON.parse(raw);
      if (!parsed || !Array.isArray(parsed.students) || !Array.isArray(parsed.alerts)) {
        return cloneInitialState();
      }
      return parsed;
    } catch (err) {
      return cloneInitialState();
    }
  }

  function saveState(state) {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    } catch (err) {
      // Ignore storage quota errors in private browsing
    }
  }

  function resetState() {
    const fresh = cloneInitialState();
    saveState(fresh);
    return fresh;
  }

  function getCounts(students) {
    return students.reduce(
      function (acc, s) {
        acc.total += 1;
        if (s.risk === 'low') acc.low += 1;
        if (s.risk === 'medium') acc.medium += 1;
        if (s.risk === 'high') acc.high += 1;
        if (s.supportStatus !== 'Monitoring' && s.supportStatus !== 'Resolved') acc.activeSupport += 1;
        return acc;
      },
      { total: 0, low: 0, medium: 0, high: 0, activeSupport: 0 }
    );
  }

  global.EduCareData = {
    STATUS_OPTIONS: [
      'Monitoring',
      'Pending Review',
      'Outreach Sent',
      'Guidance Active',
      'Support Plan Ongoing',
      'Resolved'
    ],
    loadState: loadState,
    saveState: saveState,
    resetState: resetState,
    getCounts: getCounts,
    getInitialStudents: function () { return JSON.parse(JSON.stringify(INITIAL_STUDENTS)); }
  };
})(window);
