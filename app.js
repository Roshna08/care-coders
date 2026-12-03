(function () {
  var STORAGE_KEY = 'caresync';

  // Reset hook: clear saved data when ?reset=1 is present, before reading storage.
  var params = new URLSearchParams(location.search);
  var didReset = params.get('reset') === '1';
  if (didReset) {
    localStorage.removeItem(STORAGE_KEY);
    history.replaceState(null, '', location.pathname);
  }

  function toDateInputValue(date) {
    var year = date.getFullYear();
    var month = String(date.getMonth() + 1).padStart(2, '0');
    var day = String(date.getDate()).padStart(2, '0');
    return year + '-' + month + '-' + day;
  }

  function toDateTimeInputValue(date) {
    var hours = String(date.getHours()).padStart(2, '0');
    var minutes = String(date.getMinutes()).padStart(2, '0');
    return toDateInputValue(date) + 'T' + hours + ':' + minutes;
  }

  function addDays(dateStr, days) {
    var parts = dateStr.split('-');
    var date = new Date(Number(parts[0]), Number(parts[1]) - 1, Number(parts[2]));
    date.setDate(date.getDate() + days);
    return toDateInputValue(date);
  }

  function buildSampleState() {
    var todayIso = toDateInputValue(new Date());
    var nextDate = addDays(todayIso, 30);

    return {
      setupDone: true,
      profile: {
        name: 'Cadence',
        age: '19',
        arthritisType: 'Arthritis',
        injectionName: 'Adalimumab',
        injectionDose: '250 mg',
        injectionFrequencyDays: 30,
        medicineNames: 'Etoricoxib'
      },
      painEntries: [
        {
          id: 'sample-2',
          level: 8,
          bodyPart: 'shoulder',
          activity: 'jumping',
          time: todayIso + 'T20:00'
        },
        {
          id: 'sample-1',
          level: 6,
          bodyPart: 'glutes',
          activity: 'jumping',
          time: todayIso + 'T18:30'
        }
      ],
      medicineLogs: [
        {
          id: 'sample-med-1',
          kind: 'injection',
          name: 'Adalimumab',
          dose: '250 mg',
          takenAt: todayIso + 'T09:00',
          nextDueDate: nextDate
        },
        {
          id: 'sample-med-2',
          kind: 'painkiller',
          name: 'Etoricoxib',
          dose: '1 tablet',
          takenAt: todayIso + 'T19:00'
        }
      ]
    };
  }

  function buildEmptyState() {
    return {
      setupDone: false,
      profile: {
        name: '',
        age: '',
        arthritisType: '',
        injectionName: '',
        injectionDose: '',
        injectionFrequencyDays: '',
        medicineNames: ''
      },
      painEntries: [],
      medicineLogs: []
    };
  }

  function loadState() {
    if (didReset) {
      return buildEmptyState();
    }
    var raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) {
      var sample = buildSampleState();
      localStorage.setItem(STORAGE_KEY, JSON.stringify(sample));
      return sample;
    }
    try {
      return JSON.parse(raw);
    } catch (err) {
      return buildEmptyState();
    }
  }

  function saveState() {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
  }

  var state = loadState();
  var editingSetup = !state.setupDone;

  var setupSection = document.getElementById('setup-section');
  var dashboardSection = document.getElementById('dashboard-section');
  var setupForm = document.getElementById('setup-form');
  var setupMessage = document.getElementById('setup-message');
  var editSetupBtn = document.getElementById('edit-setup-btn');
  var cancelSetupBtn = document.getElementById('cancel-setup-btn');
  var greetingEl = document.getElementById('greeting');
  var profileSummaryEl = document.getElementById('profile-summary');
  var injectionSummaryEl = document.getElementById('injection-summary');
  var painkillerSummaryEl = document.getElementById('painkiller-summary');
  var painListEl = document.getElementById('pain-list');

  var painForm = document.getElementById('pain-form');
  var painMessage = document.getElementById('pain-message');
  var painLevelInput = document.getElementById('pain-level');
  var painTimeInput = document.getElementById('pain-time');
  var painPartInput = document.getElementById('pain-part');
  var painActivityInput = document.getElementById('pain-activity');

  var weeklyAvgEl = document.getElementById('weekly-avg');
  var weeklyHighestEl = document.getElementById('weekly-highest');
  var weeklyTriggersEl = document.getElementById('weekly-triggers');
  var weeklyChartEl = document.getElementById('weekly-chart');

  function showMessage(el, text, isError) {
    el.textContent = text;
    el.className = 'status-message ' + (isError ? 'status-error' : 'status-good');
    el.hidden = false;
  }

  function fillSetupForm() {
    var p = state.profile;
    document.getElementById('setup-name').value = p.name || '';
    document.getElementById('setup-age').value = p.age || '';
    document.getElementById('setup-arthritis').value = p.arthritisType || '';
    document.getElementById('setup-inj-name').value = p.injectionName || '';
    document.getElementById('setup-inj-dose').value = p.injectionDose || '';
    document.getElementById('setup-inj-days').value = p.injectionFrequencyDays ? String(p.injectionFrequencyDays) : '';
    document.getElementById('setup-meds').value = p.medicineNames || '';
  }

  function addSummaryItem(container, label, value) {
    var wrapper = document.createElement('div');
    wrapper.className = 'summary-item';
    var dt = document.createElement('dt');
    dt.textContent = label;
    var dd = document.createElement('dd');
    dd.textContent = value || 'Not set';
    wrapper.appendChild(dt);
    wrapper.appendChild(dd);
    container.appendChild(wrapper);
  }

  function formatNumber(num) {
    return Number.isInteger(num) ? String(num) : String(Number(num.toFixed(1)));
  }

  function getLast7Days() {
    var days = [];
    var today = new Date();
    var dayNames = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
    for (var i = 6; i >= 0; i--) {
      var d = new Date(today.getFullYear(), today.getMonth(), today.getDate() - i);
      days.push({
        iso: toDateInputValue(d),
        shortName: dayNames[d.getDay()]
      });
    }
    return days;
  }

  function renderWeeklySummary() {
    var days = getLast7Days();
    var dayMap = {};
    days.forEach(function (d) {
      dayMap[d.iso] = [];
    });

    var weekEntries = state.painEntries.filter(function (entry) {
      var datePart = (entry.time || '').slice(0, 10);
      if (dayMap[datePart]) {
        dayMap[datePart].push(entry);
        return true;
      }
      return false;
    });

    if (weekEntries.length === 0) {
      weeklyAvgEl.textContent = '-';
      weeklyHighestEl.textContent = 'No entries yet';
      weeklyTriggersEl.textContent = 'No entries this week yet.';
    } else {
      var total = weekEntries.reduce(function (sum, entry) {
        return sum + entry.level;
      }, 0);
      var avg = total / weekEntries.length;
      weeklyAvgEl.textContent = formatNumber(avg);

      var maxDayPain = -1;
      var dayTotals = days.map(function (d) {
        var list = dayMap[d.iso];
        if (list.length === 0) {
          return { iso: d.iso, shortName: d.shortName, avg: null, max: null };
        }
        var sum = 0;
        var max = -1;
        list.forEach(function (item) {
          sum += item.level;
          if (item.level > max) {
            max = item.level;
          }
        });
        if (max > maxDayPain) {
          maxDayPain = max;
        }
        return { iso: d.iso, shortName: d.shortName, avg: sum / list.length, max: max };
      });

      var highestDays = dayTotals
        .filter(function (d) {
          return d.max === maxDayPain;
        })
        .map(function (d) {
          return d.shortName + ' (' + d.iso.slice(5) + '): ' + d.max;
        });
      weeklyHighestEl.textContent = highestDays.join(', ');

      var activityMap = {};
      weekEntries.forEach(function (entry) {
        var label = (entry.activity || '').trim();
        if (!label) {
          return;
        }
        var key = label.toLowerCase();
        if (!activityMap[key]) {
          activityMap[key] = { name: label, count: 0, totalPain: 0 };
        }
        activityMap[key].count += 1;
        activityMap[key].totalPain += entry.level;
      });

      var triggers = Object.keys(activityMap)
        .map(function (key) {
          var item = activityMap[key];
          return {
            name: item.name,
            count: item.count,
            avg: item.totalPain / item.count
          };
        })
        .sort(function (a, b) {
          if (b.count !== a.count) {
            return b.count - a.count;
          }
          return b.avg - a.avg;
        })
        .slice(0, 3)
        .map(function (item) {
          return item.name + ' (' + item.count + 'x, avg ' + formatNumber(item.avg) + ')';
        });

      weeklyTriggersEl.textContent = triggers.length > 0 ? triggers.join(', ') : 'None recorded';
    }

    weeklyChartEl.innerHTML = '';
    days.forEach(function (d) {
      var list = dayMap[d.iso];
      var dayAvg = null;
      if (list.length > 0) {
        var sum = list.reduce(function (acc, item) {
          return acc + item.level;
        }, 0);
        dayAvg = sum / list.length;
      }

      var col = document.createElement('div');
      col.className = 'chart-col';

      var val = document.createElement('div');
      val.className = 'chart-val';
      val.textContent = dayAvg === null ? '-' : formatNumber(dayAvg);

      var track = document.createElement('div');
      track.className = 'chart-track';

      var bar = document.createElement('div');
      bar.className = 'chart-bar' + (dayAvg !== null && dayAvg >= 7 ? ' chart-bar-high' : '');
      var pct = dayAvg === null ? 0 : Math.max(8, Math.round((dayAvg / 10) * 100));
      bar.style.height = (dayAvg === null ? 0 : pct) + '%';
      track.appendChild(bar);

      var dayLabel = document.createElement('div');
      dayLabel.className = 'chart-day';
      dayLabel.textContent = d.shortName;

      col.appendChild(val);
      col.appendChild(track);
      col.appendChild(dayLabel);
      weeklyChartEl.appendChild(col);
    });
  }

  function renderDashboard() {
    var p = state.profile;
    greetingEl.textContent = p.name ? 'Welcome, ' + p.name : 'Arthritis care diary';

    if (!painTimeInput.value) {
      painTimeInput.value = toDateTimeInputValue(new Date());
    }

    renderWeeklySummary();

    profileSummaryEl.innerHTML = '';
    addSummaryItem(profileSummaryEl, 'Name', p.name);
    addSummaryItem(profileSummaryEl, 'Age', p.age);
    addSummaryItem(profileSummaryEl, 'Type of arthritis', p.arthritisType);
    addSummaryItem(profileSummaryEl, 'Painkiller / medicines', p.medicineNames);

    injectionSummaryEl.innerHTML = '';
    var injLine = document.createElement('p');
    injLine.textContent = 'Injection: ' + (p.injectionName || 'Not set') + ' (' + (p.injectionDose || 'No dose') + ')';
    var freqLine = document.createElement('p');
    freqLine.textContent = 'Frequency: every ' + (p.injectionFrequencyDays || '-') + ' days';
    injectionSummaryEl.appendChild(injLine);
    injectionSummaryEl.appendChild(freqLine);

    var latestInj = state.medicineLogs.find(function (log) {
      return log.kind === 'injection';
    });
    if (latestInj && latestInj.nextDueDate) {
      var nextLine = document.createElement('p');
      nextLine.textContent = 'Next due date: ' + latestInj.nextDueDate;
      injectionSummaryEl.appendChild(nextLine);
    }

    painkillerSummaryEl.innerHTML = '';
    var medNamesLine = document.createElement('p');
    medNamesLine.textContent = 'Saved medicines: ' + (p.medicineNames || 'None');
    var painkillerLogs = state.medicineLogs.filter(function (log) {
      return log.kind === 'painkiller';
    });
    var countLine = document.createElement('p');
    countLine.textContent = 'Painkillers recorded: ' + painkillerLogs.length;
    painkillerSummaryEl.appendChild(medNamesLine);
    painkillerSummaryEl.appendChild(countLine);

    painListEl.innerHTML = '';
    if (state.painEntries.length === 0) {
      var emptyItem = document.createElement('li');
      emptyItem.className = 'entry-item';
      emptyItem.textContent = 'No pain entries yet.';
      painListEl.appendChild(emptyItem);
    } else {
      state.painEntries.forEach(function (entry) {
        var li = document.createElement('li');
        li.className = 'entry-item';

        var top = document.createElement('div');
        top.className = 'entry-top';
        var levelSpan = document.createElement('span');
        levelSpan.textContent = 'Pain level: ' + entry.level + ' / 10';
        var partSpan = document.createElement('span');
        partSpan.textContent = entry.bodyPart;
        top.appendChild(levelSpan);
        top.appendChild(partSpan);

        var meta = document.createElement('div');
        meta.className = 'entry-meta';
        meta.textContent = 'Activity: ' + entry.activity + ' | Time: ' + (entry.time || '').replace('T', ' ');

        li.appendChild(top);
        li.appendChild(meta);
        painListEl.appendChild(li);
      });
    }
  }

  function render() {
    if (editingSetup) {
      fillSetupForm();
      setupSection.hidden = false;
      dashboardSection.hidden = true;
      editSetupBtn.hidden = true;
      cancelSetupBtn.hidden = !state.setupDone;
    } else {
      setupMessage.hidden = true;
      setupSection.hidden = true;
      dashboardSection.hidden = false;
      editSetupBtn.hidden = false;
      renderDashboard();
    }
  }

  editSetupBtn.addEventListener('click', function () {
    editingSetup = true;
    render();
  });

  cancelSetupBtn.addEventListener('click', function () {
    editingSetup = false;
    render();
  });

  setupForm.addEventListener('submit', function (event) {
    event.preventDefault();
    var name = document.getElementById('setup-name').value.trim();
    var age = document.getElementById('setup-age').value.trim();
    var arthritisType = document.getElementById('setup-arthritis').value.trim();
    var injectionName = document.getElementById('setup-inj-name').value.trim();
    var injectionDose = document.getElementById('setup-inj-dose').value.trim();
    var freqRaw = document.getElementById('setup-inj-days').value.trim();
    var medicineNames = document.getElementById('setup-meds').value.trim();

    if (!name || !age || !arthritisType || !injectionName || !injectionDose || !freqRaw || !medicineNames) {
      showMessage(setupMessage, 'Please fill in all setup boxes.', true);
      return;
    }

    var freqNum = Number(freqRaw);
    if (!Number.isFinite(freqNum) || freqNum <= 0) {
      showMessage(setupMessage, 'Please enter a valid number of days between injections.', true);
      return;
    }

    state.setupDone = true;
    state.profile = {
      name: name,
      age: age,
      arthritisType: arthritisType,
      injectionName: injectionName,
      injectionDose: injectionDose,
      injectionFrequencyDays: freqNum,
      medicineNames: medicineNames
    };
    saveState();
    editingSetup = false;
    render();
  });

  painForm.addEventListener('submit', function (event) {
    event.preventDefault();
    var levelRaw = painLevelInput.value.trim();
    var time = painTimeInput.value.trim();
    var bodyPart = painPartInput.value.trim();
    var activity = painActivityInput.value.trim();

    if (!levelRaw || !time || !bodyPart || !activity) {
      showMessage(painMessage, 'Please fill in pain level, time, body part, and activity.', true);
      return;
    }

    var level = Number(levelRaw);
    if (!Number.isFinite(level) || level < 1 || level > 10) {
      showMessage(painMessage, 'Please enter a pain level from 1 to 10.', true);
      return;
    }

    state.painEntries.unshift({
      id: 'pain-' + Date.now(),
      level: level,
      bodyPart: bodyPart,
      activity: activity,
      time: time
    });
    saveState();

    painLevelInput.value = '';
    painPartInput.value = '';
    painActivityInput.value = '';
    painTimeInput.value = toDateTimeInputValue(new Date());

    showMessage(painMessage, 'Pain entry saved.', false);
    renderDashboard();
  });

  render();
})();
