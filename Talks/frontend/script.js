const tabLinks = document.querySelectorAll('.tab-link');
const tabContents = document.querySelectorAll('.tab-content');

tabLinks.forEach(link => {
  link.addEventListener('click', (event) => {
    event.preventDefault();

    tabLinks.forEach(item => item.classList.remove('active'));
    tabContents.forEach(content => content.classList.remove('active'));

    link.classList.add('active');

    const selectedTab = link.getAttribute('data-tab');
    const selectedContent = document.getElementById(selectedTab);

    if (selectedContent) {
      selectedContent.classList.add('active');
    }
  });
});

const apiUrl = 'http://127.0.0.1:5000/tasks';

const tasksContainer = document.getElementById('tasks-container');
const taskForm = document.getElementById('task-form');

const totalTasks = document.getElementById('total-tasks');
const pendingTasks = document.getElementById('pending-tasks');
const completedTasks = document.getElementById('completed-tasks');

const goToTasksButton = document.getElementById('go-to-tasks');

let tasksChartInstance = null;
let weeklyChartInstance = null;
let productivityChartInstance = null;
let priorityChartInstance = null;

if (goToTasksButton) {
  goToTasksButton.addEventListener('click', () => {
    tabLinks.forEach(item => item.classList.remove('active'));
    tabContents.forEach(content => content.classList.remove('active'));

    const tasksTabLink = document.querySelector('[data-tab="tasks"]');
    const tasksTabContent = document.getElementById('tasks');

    if (tasksTabLink) tasksTabLink.classList.add('active');
    if (tasksTabContent) tasksTabContent.classList.add('active');
  });
}

function renderCharts(total, pending, completed) {
  const tasksCanvas = document.getElementById('tasksChart');
  const weeklyCanvas = document.getElementById('weeklyChart');
  const productivityCanvas = document.getElementById('productivityChart');
  const priorityCanvas = document.getElementById('priorityChart');

  if (tasksChartInstance) tasksChartInstance.destroy();
  if (weeklyChartInstance) weeklyChartInstance.destroy();
  if (productivityChartInstance) productivityChartInstance.destroy();
  if (priorityChartInstance) priorityChartInstance.destroy();

  if (tasksCanvas) {
    tasksChartInstance = new Chart(tasksCanvas, {
      type: 'doughnut',
      data: {
        labels: ['Pendentes', 'Concluídas'],
        datasets: [{
          data: [pending, completed],
          borderWidth: 2
        }]
      },
      options: {
        responsive: true,
        plugins: {
          legend: {
            labels: {
              color: '#ffffff'
            }
          }
        }
      }
    });
  }

  if (weeklyCanvas) {
    weeklyChartInstance = new Chart(weeklyCanvas, {
      type: 'line',
      data: {
        labels: ['Seg', 'Ter', 'Qua', 'Qui', 'Sex', 'Sáb', 'Dom'],
        datasets: [{
          label: 'Tarefas no sistema',
          data: [0, 1, 2, 2, 3, total, total],
          tension: 0.3,
          fill: false
        }]
      },
      options: {
        responsive: true,
        plugins: {
          legend: {
            labels: {
              color: '#ffffff'
            }
          }
        },
        scales: {
          x: {
            ticks: { color: '#ffffff' }
          },
          y: {
            beginAtZero: true,
            ticks: { color: '#ffffff' }
          }
        }
      }
    });
  }

  if (productivityCanvas) {
    productivityChartInstance = new Chart(productivityCanvas, {
      type: 'bar',
      data: {
        labels: ['Criadas', 'Pendentes', 'Concluídas'],
        datasets: [{
          label: 'Resumo',
          data: [total, pending, completed],
          borderWidth: 1
        }]
      },
      options: {
        responsive: true,
        plugins: {
          legend: {
            labels: {
              color: '#ffffff'
            }
          }
        },
        scales: {
          x: {
            ticks: { color: '#ffffff' }
          },
          y: {
            beginAtZero: true,
            ticks: { color: '#ffffff' }
          }
        }
      }
    });
  }

  if (priorityCanvas) {
    priorityChartInstance = new Chart(priorityCanvas, {
      type: 'pie',
      data: {
        labels: ['Alta', 'Média', 'Baixa'],
        datasets: [{
          data: [1, 2, Math.max(total - 3, 0)]
        }]
      },
      options: {
        responsive: true,
        plugins: {
          legend: {
            labels: {
              color: '#ffffff'
            }
          }
        }
      }
    });
  }
}

async function loadTasks() {
  try {
    if (tasksContainer) {
      tasksContainer.innerHTML = '';
    }

    const response = await fetch(apiUrl);

    if (!response.ok) {
      throw new Error('Falha ao buscar tarefas na API.');
    }

    const tasks = await response.json();

    const total = tasks.length;
    const completed = 0;
    const pending = total - completed;

    if (totalTasks) totalTasks.textContent = `${total} tarefa(s) cadastrada(s)`;
    if (pendingTasks) pendingTasks.textContent = `${pending} pendente(s)`;
    if (completedTasks) completedTasks.textContent = `${completed} concluída(s)`;

    renderCharts(total, pending, completed);

    if (!tasksContainer) return;

    if (tasks.length === 0) {
      tasksContainer.innerHTML = `
        <div class="empty-state">
          <h3>Nenhuma tarefa ainda</h3>
          <p>Crie sua primeira tarefa para começar a usar o sistema.</p>
        </div>
      `;
      return;
    }

    tasks.forEach(task => {
      const card = document.createElement('div');
      card.classList.add('task-card');

      card.innerHTML = `
        <h3>${task.title}</h3>
        <p>${task.description ? task.description : 'Sem descrição cadastrada.'}</p>
        <div class="task-actions">
          <button class="delete-button" onclick="deleteTask(${task.id})">Excluir</button>
        </div>
      `;

      tasksContainer.appendChild(card);
    });
  } catch (error) {
    console.error('Erro ao carregar tarefas:', error);
    alert('Erro ao carregar tarefas.');
  }
}

if (taskForm) {
  taskForm.addEventListener('submit', async (event) => {
    event.preventDefault();

    const title = document.getElementById('title').value.trim();
    const description = document.getElementById('description').value.trim();

    try {
      const response = await fetch(apiUrl, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({ title, description })
      });

      const data = await response.json();

      if (!response.ok) {
        alert(data.error || 'Erro ao criar tarefa');
        return;
      }

      taskForm.reset();
      loadTasks();
    } catch (error) {
      console.error('Erro ao criar tarefa:', error);
      alert('Não foi possível conectar com a API.');
    }
  });
}

async function deleteTask(taskId) {
  try {
    const response = await fetch(`${apiUrl}/${taskId}`, {
      method: 'DELETE'
    });

    if (!response.ok) {
      alert('Erro ao excluir tarefa.');
      return;
    }

    loadTasks();
  } catch (error) {
    console.error('Erro ao excluir tarefa:', error);
    alert('Erro ao excluir tarefa.');
  }
}

window.deleteTask = deleteTask;

loadTasks();