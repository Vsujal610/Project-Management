/**
 * Chart.js configurations and bindings
 */

// Keep references to chart instances to prevent overlapping redraw bugs
const chartInstances = {};

export function renderDashboardCharts(stats) {
  if (!stats) return;

  const isDark = document.documentElement.getAttribute('data-theme') === 'dark';
  const textColor = isDark ? '#94a3b8' : '#475569';
  const gridColor = isDark ? 'rgba(255, 255, 255, 0.05)' : 'rgba(0, 0, 0, 0.05)';

  const chartOptions = {
    responsive: true,
    maintainAspectRatio: false,
    plugins: {
      legend: {
        labels: { color: textColor, font: { family: 'Outfit, sans-serif' } }
      }
    },
    scales: {
      x: {
        grid: { color: gridColor },
        ticks: { color: textColor, font: { family: 'Outfit, sans-serif' } }
      },
      y: {
        grid: { color: gridColor },
        ticks: { color: textColor, font: { family: 'Outfit, sans-serif' } }
      }
    }
  };

  // 1. Line Chart: Monthly Project Progress
  destroyChart('lineChartProjectProgress');
  const lineCtx = document.getElementById('lineChartProjectProgress');
  if (lineCtx) {
    chartInstances['lineChartProjectProgress'] = new Chart(lineCtx, {
      type: 'line',
      data: {
        labels: stats.monthlyProjectProgress.map(d => d.month),
        datasets: [{
          label: 'Completed Projects',
          data: stats.monthlyProjectProgress.map(d => d.completed),
          borderColor: '#6366f1',
          backgroundColor: 'rgba(99, 102, 241, 0.1)',
          fill: true,
          tension: 0.4
        }]
      },
      options: chartOptions
    });
  }

  // 2. Pie Chart: Tasks by Status
  destroyChart('pieChartTaskStatus');
  const pieCtx = document.getElementById('pieChartTaskStatus');
  if (pieCtx) {
    chartInstances['pieChartTaskStatus'] = new Chart(pieCtx, {
      type: 'pie',
      data: {
        labels: ['To Do', 'In Progress', 'Review', 'Completed'],
        datasets: [{
          data: [
            stats.tasksByStatus.todo,
            stats.tasksByStatus.inprogress,
            stats.tasksByStatus.review,
            stats.tasksByStatus.completed
          ],
          backgroundColor: ['#64748b', '#3b82f6', '#f59e0b', '#10b981'],
          borderWidth: isDark ? 2 : 1,
          borderColor: isDark ? '#111827' : '#ffffff'
        }]
      },
      options: {
        responsive: true,
        maintainAspectRatio: false,
        plugins: {
          legend: {
            position: 'bottom',
            labels: { color: textColor, font: { family: 'Outfit, sans-serif' } }
          }
        }
      }
    });
  }

  // 3. Bar Chart: Projects by Status
  destroyChart('barChartProjectStatus');
  const barCtx = document.getElementById('barChartProjectStatus');
  if (barCtx) {
    chartInstances['barChartProjectStatus'] = new Chart(barCtx, {
      type: 'bar',
      data: {
        labels: ['Planning', 'In Progress', 'Testing', 'Completed', 'On Hold'],
        datasets: [{
          label: 'Projects',
          data: [
            stats.projectsByStatus.planning,
            stats.projectsByStatus.inprogress,
            stats.projectsByStatus.testing,
            stats.projectsByStatus.completed,
            stats.projectsByStatus.onhold
          ],
          backgroundColor: ['#6366f1', '#3b82f6', '#f59e0b', '#10b981', '#f43f5e'],
          borderRadius: 6
        }]
      },
      options: chartOptions
    });
  }

  // 4. Doughnut Chart: Task Priority Distribution
  destroyChart('donutChartTaskPriority');
  const donutCtx = document.getElementById('donutChartTaskPriority');
  if (donutCtx) {
    chartInstances['donutChartTaskPriority'] = new Chart(donutCtx, {
      type: 'doughnut',
      data: {
        labels: ['Low', 'Medium', 'High', 'Critical'],
        datasets: [{
          data: [
            stats.tasksByPriority.low,
            stats.tasksByPriority.medium,
            stats.tasksByPriority.high,
            stats.tasksByPriority.critical
          ],
          backgroundColor: ['#10b981', '#3b82f6', '#f59e0b', '#f43f5e'],
          borderWidth: isDark ? 2 : 1,
          borderColor: isDark ? '#111827' : '#ffffff'
        }]
      },
      options: {
        responsive: true,
        maintainAspectRatio: false,
        plugins: {
          legend: {
            position: 'bottom',
            labels: { color: textColor, font: { family: 'Outfit, sans-serif' } }
          }
        }
      }
    });
  }

  // 5. Horizontal Bar Chart: User Productivity
  destroyChart('barChartProductivity');
  const prodCtx = document.getElementById('barChartProductivity');
  if (prodCtx) {
    chartInstances['barChartProductivity'] = new Chart(prodCtx, {
      type: 'bar',
      data: {
        labels: stats.userProductivity.map(u => u.name),
        datasets: [
          {
            label: 'Completed Tasks',
            data: stats.userProductivity.map(u => u.completed),
            backgroundColor: '#10b981',
            borderRadius: 6
          },
          {
            label: 'Total Assigned',
            data: stats.userProductivity.map(u => u.total),
            backgroundColor: '#3b82f6',
            borderRadius: 6
          }
        ]
      },
      options: {
        indexAxis: 'y',
        responsive: true,
        maintainAspectRatio: false,
        plugins: {
          legend: {
            labels: { color: textColor, font: { family: 'Outfit, sans-serif' } }
          }
        },
        scales: {
          x: {
            grid: { color: gridColor },
            ticks: { color: textColor, font: { family: 'Outfit, sans-serif' } }
          },
          y: {
            grid: { color: gridColor },
            ticks: { color: textColor, font: { family: 'Outfit, sans-serif' } }
          }
        }
      }
    });
  }

  // 6. Area Chart: Weekly Completed Tasks
  destroyChart('areaChartWeeklyTrend');
  const areaCtx = document.getElementById('areaChartWeeklyTrend');
  if (areaCtx) {
    chartInstances['areaChartWeeklyTrend'] = new Chart(areaCtx, {
      type: 'line',
      data: {
        labels: stats.weeklyCompletedTrend.map(d => d.day),
        datasets: [{
          label: 'Completed Tasks',
          data: stats.weeklyCompletedTrend.map(d => d.count),
          borderColor: '#10b981',
          backgroundColor: 'rgba(16, 185, 129, 0.1)',
          fill: true,
          tension: 0.4
        }]
      },
      options: chartOptions
    });
  }
}

function destroyChart(id) {
  if (chartInstances[id]) {
    chartInstances[id].destroy();
    delete chartInstances[id];
  }
}

// Download Chart Helper
export function downloadChartAsImage(canvasId, filename = 'chart.png') {
  const canvas = document.getElementById(canvasId);
  if (!canvas) return;
  const imageURI = canvas.toDataURL('image/png');
  const link = document.createElement('a');
  link.download = filename;
  link.href = imageURI;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
}
