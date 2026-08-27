// Elementos do DOM
const taskInput = document.getElementById('taskInput');
const addBtn = document.getElementById('addBtn');
const taskList = document.getElementById('taskList');
const taskCount = document.getElementById('taskCount');
const clearBtn = document.getElementById('clearBtn');
const filterBtns = document.querySelectorAll('.filter-btn');

// Estado da aplicação
let tasks = [];
let currentFilter = 'all';
const STORAGE_KEY = 'todoList';

// Inicializar
load();
render();

// Event Listeners
addBtn.addEventListener('click', addTask);
taskInput.addEventListener('keypress', (e) => e.key === 'Enter' && addTask());
filterBtns.forEach(btn => {
    btn.addEventListener('click', () => {
        filterBtns.forEach(b => b.classList.remove('active'));
        btn.classList.add('active');
        currentFilter = btn.dataset.filter;
        render();
    });
});
clearBtn.addEventListener('click', clearCompleted);

// Adicionar tarefa
function addTask() {
    const text = taskInput.value.trim();
    
    if (!text) {
        alert('Por favor, digite uma tarefa!');
        return;
    }

    const task = {
        id: Date.now(),
        text: text,
        completed: false,
        createdAt: new Date().toLocaleString('pt-BR')
    };

    tasks.push(task);
    taskInput.value = '';
    taskInput.focus();
    save();
    render();
}

// Alternar conclusão
function toggleTask(id) {
    const task = tasks.find(t => t.id === id);
    if (task) {
        task.completed = !task.completed;
        save();
        render();
    }
}

// Deletar tarefa
function deleteTask(id) {
    tasks = tasks.filter(t => t.id !== id);
    save();
    render();
}

// Limpar concluídas
function clearCompleted() {
    if (confirm('Deseja remover todas as tarefas concluídas?')) {
        tasks = tasks.filter(t => !t.completed);
        save();
        render();
    }
}

// Filtrar tarefas
function getFilteredTasks() {
    switch (currentFilter) {
        case 'active':
            return tasks.filter(t => !t.completed);
        case 'completed':
            return tasks.filter(t => t.completed);
        default:
            return tasks;
    }
}

// Renderizar lista
function render() {
    const filteredTasks = getFilteredTasks();
    
    taskList.innerHTML = '';

    if (filteredTasks.length === 0) {
        taskList.innerHTML = '<div class="empty-state">Nenhuma tarefa encontrada 📭</div>';
    } else {
        filteredTasks.forEach(task => {
            const li = document.createElement('li');
            li.className = `task-item ${task.completed ? 'completed' : ''}`;
            li.innerHTML = `
                <input 
                    type="checkbox" 
                    class="task-checkbox" 
                    ${task.completed ? 'checked' : ''}
                    onchange="toggleTask(${task.id})"
                >
                <span class="task-text" title="${task.text}">${task.text}</span>
                <button class="delete-btn" onclick="deleteTask(${task.id})">Deletar</button>
            `;
            taskList.appendChild(li);
        });
    }

    updateStats();
}

// Atualizar estatísticas
function updateStats() {
    const totalTasks = tasks.length;
    const completedTasks = tasks.filter(t => t.completed).length;
    taskCount.textContent = `Tarefas: ${totalTasks} | Concluídas: ${completedTasks}`;
}

// Local Storage
function save() {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(tasks));
}

function load() {
    const saved = localStorage.getItem(STORAGE_KEY);
    if (saved) {
        try {
            tasks = JSON.parse(saved);
        } catch (e) {
            console.error('Erro ao carregar tarefas:', e);
            tasks = [];
        }
    }
}