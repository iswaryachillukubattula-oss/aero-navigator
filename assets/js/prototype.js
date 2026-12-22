/* ==========================================================================
   EduCare EWS — 5-Page Frontend Prototype Controller
   ========================================================================== */

(function () {
  'use strict';

  if (!window.EduCareData) return;

  let state = window.EduCareData.loadState();
  let currentView = 'dashboard';
  let selectedStudentId = state.students[0] ? state.students[0].id : null;
  let recordsRiskFilter = 'all';
  let recordsSearch = '';
  let alertsFilter = 'all';

  const navButtons = Array.from(document.querySelectorAll('.nav-item[data-view]'));
  const sections = Array.from(document.querySelectorAll('.page-section'));
  const pageTitleEl = document.getElementById('topbarPageTitle');
  const sidebar = document.getElementById('appSidebar');
  const mobileMenuBtn = document.getElementById('mobileMenuBtn');
  const alertBadge = document.getElementById('sidebarAlertCount');
  const toastEl = document.getElementById('appToast');

  const VIEW_TITLES = {
    dashboard: 'Faculty Dashboard',
    records: 'Student Records',
    details: 'Student Details',
    alerts: 'Warning Alerts',
    followup: 'Support & Follow-up'
  };

  function showToast(msg) {
    if (!toastEl) return;
    toastEl.textContent = msg;
    toastEl.classList.add('show');
    clearTimeout(showToast._timer);
    showToast._timer = setTimeout(function () {
      toastEl.classList.remove('show');
    }, 2800);
  }

  function escapeHtml(str) {
    return String(str)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;');
  }

  function riskBadgeHtml(risk) {
    const label = risk === 'high' ? 'High Risk' : risk === 'medium' ? 'Medium Risk' : 'Low Risk';
    return '<span class="risk-badge ' + risk + '">' + label + '</span>';
  }

  function switchView(viewName, studentId) {
    if (studentId) selectedStudentId = studentId;
    currentView = viewName;

    navButtons.forEach(function (btn) {
      btn.classList.toggle('active', btn.getAttribute('data-view') === viewName);
    });
    sections.forEach(function (sec) {
      sec.classList.toggle('active', sec.id === 'view-' + viewName);
    });

    if (pageTitleEl) pageTitleEl.textContent = VIEW_TITLES[viewName] || 'Faculty Dashboard';
    if (sidebar) sidebar.classList.remove('open');

    renderAll();
  }

  function updateSidebarAlertBadge() {
    if (!alertBadge) return;
    const openCount = state.alerts.filter(function (a) { return !a.reviewed; }).length;
    alertBadge.textContent = String(openCount);
    alertBadge.style.display = openCount > 0 ? 'inline-grid' : 'none';
  }

  // 1. Faculty Dashboard Render
  function renderDashboard() {
    const counts = window.EduCareData.getCounts(state.students);
    const setVal = function (id, val) {
      const el = document.getElementById(id);
      if (el) el.textContent = String(val);
    };

    setVal('kpiTotal', counts.total);
    setVal('kpiLow', counts.low);
    setVal('kpiMedium', counts.medium);
    setVal('kpiHigh', counts.high);
    setVal('kpiSupport', counts.activeSupport);

    const lowPct = counts.total ? (counts.low / counts.total) * 100 : 0;
    const medPct = counts.total ? (counts.medium / counts.total) * 100 : 0;
    const highPct = counts.total ? (counts.high / counts.total) * 100 : 0;

    const segLow = document.getElementById('barLow');
    const segMed = document.getElementById('barMedium');
    const segHigh = document.getElementById('barHigh');
    if (segLow) segLow.style.width = lowPct.toFixed(1) + '%';
    if (segMed) segMed.style.width = medPct.toFixed(1) + '%';
    if (segHigh) segHigh.style.width = highPct.toFixed(1) + '%';

    // Priority Students Table
    const dashBody = document.getElementById('dashPriorityBody');
    if (dashBody) {
      const priorityStudents = state.students.filter(function (s) {
        return s.risk === 'high' || s.risk === 'medium';
      }).slice(0, 6);

      dashBody.innerHTML = priorityStudents.map(function (s) {
        return (
          '<tr>' +
          '<td><strong>' + escapeHtml(s.name) + '</strong><br><span style="font-size:12px;color:var(--slate-500);">' + escapeHtml(s.program) + '</span></td>' +
          '<td>' + s.attendance + '%</td>' +
          '<td>' + s.performanceScore + '%</td>' +
          '<td>' + riskBadgeHtml(s.risk) + '</td>' +
          '<td><span class="status-pill">' + escapeHtml(s.supportStatus) + '</span></td>' +
          '<td><button type="button" class="btn-outline js-open-student" data-id="' + s.id + '">Review</button></td>' +
          '</tr>'
        );
      }).join('');
    }

    // Dashboard Recent Notifications
    const dashAlerts = document.getElementById('dashAlertsFeed');
    if (dashAlerts) {
      dashAlerts.innerHTML = state.alerts.slice(0, 4).map(function (a) {
        return (
          '<div class="alert-card ' + a.severity + (a.reviewed ? ' reviewed' : '') + '" style="padding:12px 14px;">' +
          '<div style="flex:1;min-width:180px;">' +
          '<div style="display:flex;align-items:center;gap:8px;margin-bottom:4px;">' +
          '<strong>' + escapeHtml(a.studentName) + '</strong>' +
          riskBadgeHtml(a.severity) +
          '</div>' +
          '<div style="font-size:12.5px;color:var(--slate-600);">' + escapeHtml(a.summary) + '</div>' +
          '<div style="font-size:11px;color:var(--slate-400);margin-top:4px;">' + escapeHtml(a.timestamp) + '</div>' +
          '</div>' +
          '<button type="button" class="btn-outline js-open-student" data-id="' + a.studentId + '">Details</button>' +
          '</div>'
        );
      }).join('');
    }
  }

  // 2. Student Records Render
  function renderRecords() {
    const tbody = document.getElementById('recordsTableBody');
    const countLabel = document.getElementById('recordsResultCount');
    if (!tbody) return;

    const q = recordsSearch.trim().toLowerCase();
    const filtered = state.students.filter(function (s) {
      const riskMatch = recordsRiskFilter === 'all' || s.risk === recordsRiskFilter;
      const queryMatch =
        !q ||
        s.name.toLowerCase().includes(q) ||
        s.id.toLowerCase().includes(q) ||
        s.program.toLowerCase().includes(q);
      return riskMatch && queryMatch;
    });

    if (countLabel) {
      countLabel.textContent = 'Showing ' + filtered.length + ' of ' + state.students.length + ' fictional sample students';
    }

    if (filtered.length === 0) {
      tbody.innerHTML =
        '<tr><td colspan="7" style="text-align:center;padding:28px;color:var(--slate-500);">No students match the current search or risk filter.</td></tr>';
      return;
    }

    tbody.innerHTML = filtered.map(function (s) {
      return (
        '<tr>' +
        '<td><strong>' + escapeHtml(s.name) + '</strong><br><span style="font-size:12px;color:var(--slate-500);">' + escapeHtml(s.id) + ' • ' + escapeHtml(s.program) + '</span></td>' +
        '<td><strong>' + s.attendance + '%</strong></td>' +
        '<td>' + s.performanceScore + '% <span style="color:var(--slate-500);font-size:12px;">(GPA ' + s.gpa + ')</span></td>' +
        '<td>' + escapeHtml(s.assignmentStatus) + '</td>' +
        '<td>' + riskBadgeHtml(s.risk) + '</td>' +
        '<td><span class="status-pill">' + escapeHtml(s.supportStatus) + '</span></td>' +
        '<td><button type="button" class="btn-primary js-open-student" data-id="' + s.id + '" style="padding:7px 12px;font-size:12px;">View Details</button></td>' +
        '</tr>'
      );
    }).join('');
  }

  // Build SVG Sparkline for Attendance / Performance Trend
  function buildSparklineSvg(values, color) {
    if (!values || !values.length) return '';
    const w = 220;
    const h = 54;
    const min = Math.min.apply(null, values) - 6;
    const max = Math.max.apply(null, values) + 6;
    const pts = values.map(function (v, idx) {
      const x = (idx / Math.max(1, values.length - 1)) * (w - 16) + 8;
      const y = h - 8 - ((v - min) / Math.max(1, max - min)) * (h - 16);
      return x.toFixed(1) + ',' + y.toFixed(1);
    }).join(' ');
    return (
      '<svg viewBox="0 0 ' + w + ' ' + h + '" width="100%" height="54" fill="none">' +
      '<polyline points="' + pts + '" stroke="' + color + '" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"/>' +
      '</svg>'
    );
  }

  // 3. Student Details Render
  function renderDetails() {
    const selector = document.getElementById('detailStudentSelect');
    if (selector) {
      selector.innerHTML = state.students.map(function (s) {
        return (
          '<option value="' + s.id + '"' + (s.id === selectedStudentId ? ' selected' : '') + '>' +
          escapeHtml(s.name) + ' (' + s.id + ' • ' + s.risk.toUpperCase() + ')' +
          '</option>'
        );
      }).join('');
    }

    const student = state.students.find(function (s) { return s.id === selectedStudentId; }) || state.students[0];
    if (!student) return;
    selectedStudentId = student.id;

    const setTxt = function (id, val) {
      const el = document.getElementById(id);
      if (el) el.textContent = val;
    };

    setTxt('detName', student.name);
    setTxt('detMeta', student.id + ' • ' + student.program + ' • ' + student.semester + ' • Advisor: ' + student.advisor);
    setTxt('detSupportReq', student.supportRequestNote || 'None');
    setTxt('detLastUpdated', 'Last updated: ' + student.lastUpdated);

    const riskWrap = document.getElementById('detRiskWrap');
    if (riskWrap) riskWrap.innerHTML = riskBadgeHtml(student.risk) + ' <span class="status-pill" style="margin-left:6px;">' + escapeHtml(student.supportStatus) + '</span>';

    setTxt('detAttVal', student.attendance + '%');
    setTxt('detPerfVal', student.performanceScore + '% (GPA ' + student.gpa + ')');
    setTxt('detAssignVal', student.assignmentsSubmitted + ' / ' + student.assignmentsTotal + ' (' + student.assignmentStatus + ')');
    setTxt('detEngVal', student.engagementLevel + ' (' + student.engagementScore + '%)');

    const fill = function (id, pct) {
      const el = document.getElementById(id);
      if (el) el.style.width = Math.max(5, Math.min(100, pct)) + '%';
    };
    fill('detAttBar', student.attendance);
    fill('detPerfBar', student.performanceScore);
    fill('detAssignBar', (student.assignmentsSubmitted / Math.max(1, student.assignmentsTotal)) * 100);
    fill('detEngBar', student.engagementScore);

    const attSpark = document.getElementById('detAttSpark');
    const perfSpark = document.getElementById('detPerfSpark');
    if (attSpark) attSpark.innerHTML = buildSparklineSvg(student.attendanceTrend, '#0EA5E9');
    if (perfSpark) perfSpark.innerHTML = buildSparklineSvg(student.performanceTrend, '#F97316');

    const reasonsList = document.getElementById('detWarningReasons');
    if (reasonsList) {
      reasonsList.innerHTML = student.warningReasons.map(function (r) {
        return '<li style="margin-bottom:6px;line-height:1.45;">' + escapeHtml(r) + '</li>';
      }).join('');
    }

    const statusSelect = document.getElementById('detStatusSelect');
    if (statusSelect) {
      statusSelect.innerHTML = window.EduCareData.STATUS_OPTIONS.map(function (opt) {
        return '<option value="' + opt + '"' + (opt === student.supportStatus ? ' selected' : '') + '>' + opt + '</option>';
      }).join('');
    }

    const notesList = document.getElementById('detNotesList');
    if (notesList) {
      if (!student.notes || student.notes.length === 0) {
        notesList.innerHTML = '<div style="font-size:13px;color:var(--slate-500);">No advisor notes recorded yet.</div>';
      } else {
        notesList.innerHTML = student.notes.map(function (n) {
          return (
            '<div style="padding:10px 12px;border-radius:10px;background:var(--slate-50);border:1px solid var(--slate-200);font-size:13px;">' +
            '<div style="display:flex;justify-content:space-between;font-size:11.5px;color:var(--slate-500);margin-bottom:4px;">' +
            '<strong>' + escapeHtml(n.author) + '</strong><span>' + escapeHtml(n.date) + '</span>' +
            '</div>' +
            '<div>' + escapeHtml(n.text) + '</div>' +
            '</div>'
          );
        }).join('');
      }
    }
  }

  // 4. Warning Alerts Render
  function renderAlerts() {
    const container = document.getElementById('alertsListContainer');
    if (!container) return;

    const filtered = state.alerts.filter(function (a) {
      if (alertsFilter === 'unread') return !a.reviewed;
      if (alertsFilter === 'high') return a.severity === 'high';
      if (alertsFilter === 'medium') return a.severity === 'medium';
      return true;
    });

    if (filtered.length === 0) {
      container.innerHTML = '<div class="panel-card" style="text-align:center;color:var(--slate-500);">No warning notifications match this filter.</div>';
      return;
    }

    container.innerHTML = filtered.map(function (a) {
      return (
        '<div class="alert-card ' + a.severity + (a.reviewed ? ' reviewed' : '') + '">' +
        '<div style="flex:1;min-width:240px;">' +
        '<div style="display:flex;align-items:center;gap:10px;flex-wrap:wrap;margin-bottom:6px;">' +
        '<strong style="font-size:16px;color:var(--navy-900);">' + escapeHtml(a.studentName) + '</strong>' +
        riskBadgeHtml(a.severity) +
        (a.reviewed
          ? '<span class="status-pill" style="background:#ECFDF5;border-color:#A7F3D0;color:#047857;">Reviewed</span>'
          : '<span class="status-pill" style="background:#FFF7ED;border-color:#FDBA74;color:#C2410C;">Needs Human Review</span>') +
        '</div>' +
        '<div style="font-weight:700;font-size:14px;color:var(--navy-800);margin-bottom:3px;">' + escapeHtml(a.title) + '</div>' +
        '<div style="font-size:13.5px;color:var(--slate-600);line-height:1.45;">' + escapeHtml(a.summary) + '</div>' +
        '<div style="font-size:12px;color:var(--slate-400);margin-top:6px;">Triggered: ' + escapeHtml(a.timestamp) + '</div>' +
        '</div>' +
        '<div style="display:flex;gap:8px;align-items:center;flex-wrap:wrap;">' +
        '<button type="button" class="btn-outline js-toggle-alert" data-alert-id="' + a.id + '">' +
        (a.reviewed ? 'Mark Unreviewed' : 'Mark Reviewed') +
        '</button>' +
        '<button type="button" class="btn-primary js-open-student" data-id="' + a.studentId + '">Open Student Details</button>' +
        '</div>' +
        '</div>'
      );
    }).join('');
  }

  // 5. Support & Follow-up Render
  function renderFollowup() {
    const colPending = document.getElementById('colPending');
    const colActive = document.getElementById('colActive');
    const colResolved = document.getElementById('colResolved');
    if (!colPending || !colActive || !colResolved) return;

    const makeCard = function (s) {
      return (
        '<div class="followup-card">' +
        '<div style="display:flex;justify-content:space-between;align-items:center;gap:8px;margin-bottom:6px;">' +
        '<strong style="color:var(--navy-900);">' + escapeHtml(s.name) + '</strong>' +
        riskBadgeHtml(s.risk) +
        '</div>' +
        '<div style="font-size:12px;color:var(--slate-500);margin-bottom:8px;">' + escapeHtml(s.program) + ' • Advisor: ' + escapeHtml(s.advisor) + '</div>' +
        '<div style="display:flex;justify-content:space-between;align-items:center;gap:8px;">' +
        '<span class="status-pill">' + escapeHtml(s.supportStatus) + '</span>' +
        '<button type="button" class="btn-outline js-open-student" data-id="' + s.id + '" style="padding:5px 10px;font-size:12px;">Update</button>' +
        '</div>' +
        '</div>'
      );
    };

    const pending = state.students.filter(function (s) {
      return s.supportStatus === 'Pending Review' || s.supportStatus === 'Outreach Sent';
    });
    const active = state.students.filter(function (s) {
      return s.supportStatus === 'Guidance Active' || s.supportStatus === 'Support Plan Ongoing';
    });
    const resolved = state.students.filter(function (s) {
      return s.supportStatus === 'Resolved';
    });

    colPending.innerHTML = pending.length ? pending.map(makeCard).join('') : '<div style="font-size:13px;color:var(--slate-500);">No students in this stage.</div>';
    colActive.innerHTML = active.length ? active.map(makeCard).join('') : '<div style="font-size:13px;color:var(--slate-500);">No students in this stage.</div>';
    colResolved.innerHTML = resolved.length ? resolved.map(makeCard).join('') : '<div style="font-size:13px;color:var(--slate-500);">No resolved cases yet.</div>';
  }

  function renderAll() {
    updateSidebarAlertBadge();
    renderDashboard();
    renderRecords();
    renderDetails();
    renderAlerts();
    renderFollowup();
  }

  // Event Wiring
  navButtons.forEach(function (btn) {
    btn.addEventListener('click', function () {
      switchView(btn.getAttribute('data-view'));
    });
  });

  if (mobileMenuBtn && sidebar) {
    mobileMenuBtn.addEventListener('click', function () {
      sidebar.classList.toggle('open');
    });
  }

  document.addEventListener('click', function (e) {
    const openBtn = e.target.closest('.js-open-student');
    if (openBtn) {
      const id = openBtn.getAttribute('data-id');
      switchView('details', id);
      return;
    }

    const alertToggle = e.target.closest('.js-toggle-alert');
    if (alertToggle) {
      const alertId = alertToggle.getAttribute('data-alert-id');
      const alertObj = state.alerts.find(function (a) { return a.id === alertId; });
      if (alertObj) {
        alertObj.reviewed = !alertObj.reviewed;
        window.EduCareData.saveState(state);
        renderAll();
        showToast(alertObj.reviewed ? 'Notification marked as reviewed.' : 'Notification marked for review.');
      }
    }
  });

  // Records search & risk pills
  const searchEl = document.getElementById('recordsSearchInput');
  if (searchEl) {
    searchEl.addEventListener('input', function () {
      recordsSearch = searchEl.value;
      renderRecords();
    });
  }

  document.querySelectorAll('.js-risk-filter').forEach(function (btn) {
    btn.addEventListener('click', function () {
      recordsRiskFilter = btn.getAttribute('data-risk') || 'all';
      document.querySelectorAll('.js-risk-filter').forEach(function (b) {
        b.classList.toggle('active', b === btn);
      });
      renderRecords();
    });
  });

  // Alert filter pills
  document.querySelectorAll('.js-alert-filter').forEach(function (btn) {
    btn.addEventListener('click', function () {
      alertsFilter = btn.getAttribute('data-filter') || 'all';
      document.querySelectorAll('.js-alert-filter').forEach(function (b) {
        b.classList.toggle('active', b === btn);
      });
      renderAlerts();
    });
  });

  // Student Details selector
  const detailSelect = document.getElementById('detailStudentSelect');
  if (detailSelect) {
    detailSelect.addEventListener('change', function () {
      selectedStudentId = detailSelect.value;
      renderDetails();
    });
  }

  // Update Support Status Form
  const updateForm = document.getElementById('updateSupportForm');
  if (updateForm) {
    updateForm.addEventListener('submit', function (e) {
      e.preventDefault();
      const student = state.students.find(function (s) { return s.id === selectedStudentId; });
      if (!student) return;

      const newStatus = document.getElementById('detStatusSelect').value;
      const noteInput = document.getElementById('detNewNote');
      const noteText = noteInput ? noteInput.value.trim() : '';

      student.supportStatus = newStatus;
      student.lastUpdated = 'Just now';

      if (noteText) {
        student.notes.unshift({
          date: 'Just now',
          author: 'Faculty Advisor (Demo)',
          text: noteText
        });
        noteInput.value = '';
      } else {
        student.notes.unshift({
          date: 'Just now',
          author: 'Faculty Advisor (Demo)',
          text: 'Updated support status to "' + newStatus + '".'
        });
      }

      // Auto-mark related alert reviewed when advisor moves beyond Pending Review
      if (newStatus !== 'Pending Review') {
        state.alerts.forEach(function (a) {
          if (a.studentId === student.id) a.reviewed = true;
        });
      }

      window.EduCareData.saveState(state);
      renderAll();
      showToast('Support status updated for ' + student.name + ' (' + newStatus + ').');
    });
  }

  // Reset Demo Data button
  const resetBtn = document.getElementById('btnResetDemo');
  if (resetBtn) {
    resetBtn.addEventListener('click', function () {
      state = window.EduCareData.resetState();
      selectedStudentId = state.students[0] ? state.students[0].id : null;
      renderAll();
      showToast('Demonstration dataset restored to initial values.');
    });
  }

  renderAll();
})();
