let globalExpenses = [];
let monthlyBudget = 50000;
let expenseChart = null;

document.addEventListener('DOMContentLoaded', () => {
    // Set default dates
    document.getElementById('date').valueAsDate = new Date();
    
    fetchBudget();
    fetchExpenses();

    // Event Listeners
    document.getElementById('expense-form').addEventListener('submit', handleAddExpense);
    document.getElementById('edit-expense-form').addEventListener('submit', handleEditExpense);
    
    // Filter Event Listeners
    document.getElementById('search-input').addEventListener('input', renderUI);
    document.getElementById('filter-category').addEventListener('change', renderUI);
    document.getElementById('sort-by').addEventListener('change', renderUI);
    
    // Export CSV
    document.getElementById('export-csv').addEventListener('click', exportCSV);

    // Budget Editor
    document.getElementById('btn-edit-budget').addEventListener('click', () => {
        document.getElementById('budget-display').classList.add('d-none');
        document.getElementById('budget-editor').classList.remove('d-none');
    });
    document.getElementById('btn-save-budget').addEventListener('click', saveBudget);
});

// --- BUDGET LOGIC ---
async function fetchBudget() {
    try {
        const response = await fetch('/api/budget');
        const data = await response.json();
        if (response.ok) {
            monthlyBudget = data.budget;
            document.getElementById('budget-input').value = monthlyBudget;
        }
    } catch (error) {
        console.error('Error fetching budget:', error);
    }
}

async function saveBudget() {
    const newBudget = document.getElementById('budget-input').value;
    if (!newBudget || newBudget <= 0) return;

    try {
        const response = await fetch('/api/budget', {
            method: 'PUT',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ budget_limit: parseFloat(newBudget) })
        });
        if (response.ok) {
            monthlyBudget = parseFloat(newBudget);
            document.getElementById('budget-display').classList.remove('d-none');
            document.getElementById('budget-editor').classList.add('d-none');
            renderUI(); // Re-render to update the progress bar
        }
    } catch (error) {
        console.error('Error saving budget:', error);
    }
}

// --- EXPENSE LOGIC ---
async function fetchExpenses() {
    try {
        const response = await fetch('/api/expenses');
        const data = await response.json();
        if (response.ok) {
            globalExpenses = data.expenses;
            renderUI();
        }
    } catch (error) {
        console.error('Error fetching expenses:', error);
    }
}

async function handleAddExpense(e) {
    e.preventDefault();
    const btn = e.target.querySelector('button[type="submit"]');
    btn.disabled = true;

    const data = {
        title: document.getElementById('title').value,
        amount: document.getElementById('amount').value,
        category: document.getElementById('category').value,
        date: document.getElementById('date').value
    };

    try {
        const response = await fetch('/api/expenses', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(data)
        });
        if (response.ok) {
            document.getElementById('expense-form').reset();
            document.getElementById('date').valueAsDate = new Date();
            fetchExpenses();
        }
    } catch (error) {
        console.error('Error:', error);
    } finally {
        btn.disabled = false;
    }
}

async function handleEditExpense(e) {
    e.preventDefault();
    const id = document.getElementById('edit-id').value;
    const data = {
        title: document.getElementById('edit-title').value,
        amount: document.getElementById('edit-amount').value,
        category: document.getElementById('edit-category').value,
        date: document.getElementById('edit-date').value
    };

    try {
        const response = await fetch(`/api/expenses/${id}`, {
            method: 'PUT',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(data)
        });
        if (response.ok) {
            const modalEl = document.getElementById('editExpenseModal');
            const modal = bootstrap.Modal.getInstance(modalEl);
            modal.hide();
            fetchExpenses();
        }
    } catch (error) {
        console.error('Error updating expense:', error);
    }
}

async function deleteExpense(id) {
    if (!confirm('Are you sure you want to delete this expense?')) return;
    try {
        const response = await fetch(`/api/expenses/${id}`, { method: 'DELETE' });
        if (response.ok) fetchExpenses();
    } catch (error) {
        console.error('Error:', error);
    }
}

window.openEditModal = function(id) {
    const expense = globalExpenses.find(e => e.id == id);
    if (!expense) return;

    document.getElementById('edit-id').value = expense.id;
    document.getElementById('edit-title').value = expense.title;
    document.getElementById('edit-amount').value = expense.amount;
    document.getElementById('edit-category').value = expense.category;
    
    // Format date for date input
    const dateObj = new Date(expense.date);
    const dateString = dateObj.toISOString().split('T')[0];
    document.getElementById('edit-date').value = dateString;

    const modal = new bootstrap.Modal(document.getElementById('editExpenseModal'));
    modal.show();
}

// --- RENDERING & UI ---
function renderUI() {
    let filtered = [...globalExpenses];
    
    // 1. Apply Search
    const searchVal = document.getElementById('search-input').value.toLowerCase();
    if (searchVal) {
        filtered = filtered.filter(e => e.title.toLowerCase().includes(searchVal));
    }
    
    // 2. Apply Category filter
    const catVal = document.getElementById('filter-category').value;
    if (catVal && catVal !== 'all') {
        filtered = filtered.filter(e => e.category === catVal);
    }
    
    // 3. Apply Sorting
    const sortVal = document.getElementById('sort-by').value;
    filtered.sort((a, b) => {
        if (sortVal === 'date-desc') return new Date(b.date) - new Date(a.date);
        if (sortVal === 'date-asc') return new Date(a.date) - new Date(b.date);
        if (sortVal === 'amount-desc') return b.amount - a.amount;
        if (sortVal === 'amount-asc') return a.amount - b.amount;
    });

    // Render Table
    const tbody = document.getElementById('expense-list');
    const tableDiv = document.querySelector('.table-responsive');
    const emptyState = document.getElementById('empty-state');
    
    tbody.innerHTML = '';
    
    if (filtered.length === 0) {
        tableDiv.classList.add('d-none');
        emptyState.classList.remove('d-none');
    } else {
        tableDiv.classList.remove('d-none');
        emptyState.classList.add('d-none');
        
        filtered.forEach(exp => {
            const dateStr = new Date(exp.date).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' });
            const amountStr = new Intl.NumberFormat('en-IN', { style: 'currency', currency: 'INR' }).format(exp.amount);
            
            // Map badge color
            let badgeClass = 'badge-custom';
            const cLower = exp.category.toLowerCase();
            if (cLower.includes('food')) badgeClass = 'badge-food';
            else if (cLower.includes('transport')) badgeClass = 'badge-transport';
            else if (cLower.includes('housing')) badgeClass = 'badge-housing';
            else if (cLower.includes('utilities')) badgeClass = 'badge-utilities';
            else if (cLower.includes('entertainment')) badgeClass = 'badge-entertainment';

            const tr = document.createElement('tr');
            tr.innerHTML = `
                <td><span class="text-muted fw-medium">${dateStr}</span></td>
                <td><span class="fw-bold text-dark">${exp.title}</span></td>
                <td><span class="badge-category ${badgeClass}">${exp.category}</span></td>
                <td><span class="fw-bold">${amountStr}</span></td>
                <td class="text-end">
                    <button class="btn btn-sm btn-info-soft rounded-circle p-2 d-inline-flex justify-content-center align-items-center me-1" 
                            style="width: 35px; height: 35px;" onclick="openEditModal(${exp.id})" title="Edit">
                        <i class="fas fa-edit"></i>
                    </button>
                    <button class="btn btn-sm btn-danger-soft rounded-circle p-2 d-inline-flex justify-content-center align-items-center" 
                            style="width: 35px; height: 35px;" onclick="deleteExpense(${exp.id})" title="Delete">
                        <i class="fas fa-trash-alt"></i>
                    </button>
                </td>
            `;
            tbody.appendChild(tr);
        });
    }

    // Render Total global spending (not filtered)
    const totalRaw = globalExpenses.reduce((sum, item) => sum + parseFloat(item.amount), 0);
    document.getElementById('total-spending').textContent = new Intl.NumberFormat('en-IN', { style: 'currency', currency: 'INR' }).format(totalRaw);

    updateBudgetProgress(totalRaw);
    updateChart(filtered);
}

function updateBudgetProgress(totalSpent) {
    const limitFormatted = new Intl.NumberFormat('en-IN', { style: 'currency', currency: 'INR' }).format(monthlyBudget);
    const spentFormatted = new Intl.NumberFormat('en-IN', { style: 'currency', currency: 'INR' }).format(totalSpent);
    
    document.getElementById('budget-limit').textContent = limitFormatted;
    document.getElementById('budget-spent').textContent = spentFormatted;

    let percentage = (totalSpent / monthlyBudget) * 100;
    if (percentage > 100) percentage = 100;
    
    document.getElementById('budget-status-text').textContent = Math.round(percentage) + '%';
    
    const bar = document.getElementById('budget-progress');
    bar.style.width = percentage + '%';
    
    bar.className = 'progress-bar'; // reset
    if (percentage < 70) {
        bar.classList.add('progress-bar-safe');
    } else if (percentage < 90) {
        bar.classList.add('progress-bar-warning');
        bar.classList.add('bg-warning'); // Bootstrap backup
    } else {
        bar.classList.add('progress-bar-danger');
        bar.classList.add('bg-danger'); // Bootstrap backup
    }
}

function updateChart(filtered) {
    const ctx = document.getElementById('expenseChart');
    if (!ctx) return;

    // Aggregate filtered data
    const map = {};
    filtered.forEach(e => {
        if (!map[e.category]) map[e.category] = 0;
        map[e.category] += parseFloat(e.amount);
    });

    const labels = Object.keys(map);
    const data = Object.values(map);

    if (expenseChart) {
        expenseChart.destroy();
    }

    expenseChart = new Chart(ctx, {
        type: 'doughnut',
        data: {
            labels: labels,
            datasets: [{
                data: data,
                backgroundColor: [
                    '#ff6384', '#36a2eb', '#ffce56', '#4bc0c0', '#9966ff', '#ff9f40', '#ea80fc', '#8c9eff'
                ]
            }]
        },
        options: {
            responsive: true,
            maintainAspectRatio: false,
            plugins: {
                legend: { position: 'right' }
            }
        }
    });
}

function exportCSV() {
    if (globalExpenses.length === 0) return alert("No expenses to export!");
    
    let csvContent = "data:text/csv;charset=utf-8,";
    csvContent += "ID,Date,Title,Category,Amount\n";
    
    globalExpenses.forEach(exp => {
        const row = [exp.id, exp.date, exp.title, exp.category, exp.amount].join(",");
        csvContent += row + "\n";
    });

    const encodedUri = encodeURI(csvContent);
    const link = document.createElement("a");
    link.setAttribute("href", encodedUri);
    link.setAttribute("download", "expenses.csv");
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
}
