// Freelance Project Tracker
class FreelanceTracker {
    constructor() {
        this.currentView = 'dashboard';
        this.projects = [];
        this.clients = [];
        this.timeEntries = [];
        this.invoices = [];
        this.currentFilter = 'all';
        this.editingProjectId = null;
        this.editingClientId = null;
        this.editingInvoiceId = null;
        this.init();
    }

    init() {
        this.loadData();
        this.setupEventListeners();
        this.updateDate();
        this.renderDashboard();
        this.renderProjects();
        this.renderClients();
        this.renderTimeEntries();
        this.renderInvoices();
        this.updateStats();
    }

    loadData() {
        // Load from localStorage
        const savedProjects = localStorage.getItem('tracker-projects');
        const savedClients = localStorage.getItem('tracker-clients');
        const savedTimeEntries = localStorage.getItem('tracker-time-entries');
        const savedInvoices = localStorage.getItem('tracker-invoices');

        if (savedProjects) {
            this.projects = JSON.parse(savedProjects);
        } else {
            // Demo projects
            this.projects = [
                {
                    id: 1,
                    name: 'Website Redesign',
                    clientId: 1,
                    startDate: this.formatDateForInput(new Date()),
                    deadline: this.formatDateForInput(new Date(Date.now() + 30 * 24 * 60 * 60 * 1000)),
                    budget: 5000,
                    status: 'active',
                    description: 'Complete redesign of company website'
                },
                {
                    id: 2,
                    name: 'Mobile App Development',
                    clientId: 2,
                    startDate: this.formatDateForInput(new Date(Date.now() - 15 * 24 * 60 * 60 * 1000)),
                    deadline: this.formatDateForInput(new Date(Date.now() + 45 * 24 * 60 * 60 * 1000)),
                    budget: 12000,
                    status: 'active',
                    description: 'iOS and Android app development'
                }
            ];
        }

        if (savedClients) {
            this.clients = JSON.parse(savedClients);
        } else {
            // Demo clients
            this.clients = [
                {
                    id: 1,
                    name: 'Tech Corp',
                    email: 'contact@techcorp.com',
                    phone: '+1 (555) 123-4567',
                    company: 'Tech Corp Inc.',
                    address: '123 Tech Street, San Francisco, CA'
                },
                {
                    id: 2,
                    name: 'StartupXYZ',
                    email: 'hello@startupxyz.com',
                    phone: '+1 (555) 987-6543',
                    company: 'StartupXYZ',
                    address: '456 Innovation Ave, New York, NY'
                }
            ];
        }

        if (savedTimeEntries) {
            this.timeEntries = JSON.parse(savedTimeEntries);
        } else {
            // Demo time entries
            this.timeEntries = [
                {
                    id: 1,
                    projectId: 1,
                    date: this.formatDateForInput(new Date()),
                    hours: 4.5,
                    rate: 75,
                    description: 'Design mockups and wireframes'
                },
                {
                    id: 2,
                    projectId: 2,
                    date: this.formatDateForInput(new Date(Date.now() - 1 * 24 * 60 * 60 * 1000)),
                    hours: 6,
                    rate: 100,
                    description: 'API integration and testing'
                }
            ];
        }

        if (savedInvoices) {
            this.invoices = JSON.parse(savedInvoices);
        } else {
            // Demo invoices
            this.invoices = [
                {
                    id: 1,
                    projectId: 1,
                    invoiceNumber: 'INV-001',
                    date: this.formatDateForInput(new Date(Date.now() - 7 * 24 * 60 * 60 * 1000)),
                    dueDate: this.formatDateForInput(new Date(Date.now() + 23 * 24 * 60 * 60 * 1000)),
                    amount: 2500,
                    status: 'sent',
                    notes: 'First milestone payment'
                }
            ];
        }

        this.saveData();
    }

    saveData() {
        localStorage.setItem('tracker-projects', JSON.stringify(this.projects));
        localStorage.setItem('tracker-clients', JSON.stringify(this.clients));
        localStorage.setItem('tracker-time-entries', JSON.stringify(this.timeEntries));
        localStorage.setItem('tracker-invoices', JSON.stringify(this.invoices));
    }

    setupEventListeners() {
        // Navigation
        document.querySelectorAll('.nav-item').forEach(item => {
            item.addEventListener('click', (e) => {
                e.preventDefault();
                const view = item.getAttribute('data-view');
                this.showView(view);
            });
        });

        // Project modal
        document.getElementById('add-project-btn').addEventListener('click', () => {
            this.openProjectModal();
        });

        document.getElementById('close-project-modal').addEventListener('click', () => {
            this.closeProjectModal();
        });

        document.getElementById('cancel-project-btn').addEventListener('click', () => {
            this.closeProjectModal();
        });

        document.getElementById('save-project-btn').addEventListener('click', () => {
            this.saveProject();
        });

        // Client modal
        document.getElementById('add-client-btn').addEventListener('click', () => {
            this.openClientModal();
        });

        document.getElementById('close-client-modal').addEventListener('click', () => {
            this.closeClientModal();
        });

        document.getElementById('cancel-client-btn').addEventListener('click', () => {
            this.closeClientModal();
        });

        document.getElementById('save-client-btn').addEventListener('click', () => {
            this.saveClient();
        });

        // Invoice modal
        document.getElementById('create-invoice-btn').addEventListener('click', () => {
            this.openInvoiceModal();
        });

        document.getElementById('close-invoice-modal').addEventListener('click', () => {
            this.closeInvoiceModal();
        });

        document.getElementById('cancel-invoice-btn').addEventListener('click', () => {
            this.closeInvoiceModal();
        });

        document.getElementById('save-invoice-btn').addEventListener('click', () => {
            this.saveInvoice();
        });

        // Time entry form
        document.getElementById('time-entry-form').addEventListener('submit', (e) => {
            e.preventDefault();
            this.saveTimeEntry();
        });

        // Filters
        document.querySelectorAll('.filter-btn').forEach(btn => {
            btn.addEventListener('click', () => {
                const container = btn.closest('.view-header, .view-title');
                container.querySelectorAll('.filter-btn').forEach(b => b.classList.remove('active'));
                btn.classList.add('active');
                this.currentFilter = btn.getAttribute('data-filter');
                
                if (btn.closest('#projects-view')) {
                    this.renderProjects();
                } else if (btn.closest('#invoices-view')) {
                    this.renderInvoices();
                }
            });
        });

        // Time filters
        document.getElementById('time-filter-project').addEventListener('change', () => {
            this.renderTimeEntries();
        });

        document.getElementById('time-filter-period').addEventListener('change', () => {
            this.renderTimeEntries();
        });

        // Quick add
        document.getElementById('quick-add-btn').addEventListener('click', () => {
            this.openProjectModal();
        });
    }

    updateDate() {
        const date = new Date();
        const options = { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' };
        document.getElementById('current-date').textContent = date.toLocaleDateString('en-US', options);
    }

    showView(view) {
        this.currentView = view;
        
        // Update navigation
        document.querySelectorAll('.nav-item').forEach(item => {
            item.classList.remove('active');
            if (item.getAttribute('data-view') === view) {
                item.classList.add('active');
            }
        });

        // Update views
        document.querySelectorAll('.view').forEach(v => {
            v.classList.remove('active');
        });
        document.getElementById(`${view}-view`).classList.add('active');

        // Update page title
        const titles = {
            dashboard: 'Dashboard',
            projects: 'Projects',
            clients: 'Clients',
            time: 'Time Tracker',
            invoices: 'Invoices',
            earnings: 'Earnings'
        };

        const subtitles = {
            dashboard: 'Track your freelance projects and earnings',
            projects: 'Manage all your projects',
            clients: 'Your client database',
            time: 'Track time spent on projects',
            invoices: 'Create and manage invoices',
            earnings: 'View your earnings and revenue'
        };

        document.getElementById('page-title').textContent = titles[view] || 'Dashboard';
        document.getElementById('page-subtitle').textContent = subtitles[view] || '';

        // Render specific views
        if (view === 'dashboard') {
            this.renderDashboard();
        } else if (view === 'time') {
            this.updateTimeProjectSelect();
            this.renderTimeEntries();
        } else if (view === 'earnings') {
            this.renderEarnings();
        }
    }

    // Projects
    renderProjects() {
        let filteredProjects = [...this.projects];

        if (this.currentFilter !== 'all') {
            filteredProjects = filteredProjects.filter(p => p.status === this.currentFilter);
        }

        const container = document.getElementById('projects-grid');
        if (filteredProjects.length === 0) {
            container.innerHTML = '<p style="text-align: center; color: var(--text-muted); padding: 2rem; grid-column: 1 / -1;">No projects found</p>';
            return;
        }

        container.innerHTML = filteredProjects.map(project => {
            const client = this.clients.find(c => c.id === project.clientId);
            const projectTimeEntries = this.timeEntries.filter(t => t.projectId === project.id);
            const totalHours = projectTimeEntries.reduce((sum, t) => sum + t.hours, 0);
            const totalEarnings = projectTimeEntries.reduce((sum, t) => sum + (t.hours * (t.rate || 0)), 0);

            return `
                <div class="project-card">
                    <div class="project-header">
                        <div>
                            <div class="project-name">${project.name}</div>
                            <div class="project-client">${client ? client.name : 'No client'}</div>
                        </div>
                        <span class="project-status status-${project.status}">${project.status}</span>
                    </div>
                    ${project.description ? `<p style="color: var(--text-secondary); font-size: 0.9rem; margin-bottom: 1rem;">${project.description}</p>` : ''}
                    <div class="project-info">
                        ${project.startDate ? `
                            <div class="project-info-item">
                                <i class="fas fa-calendar-alt"></i>
                                <span>Start: ${this.formatDate(project.startDate)}</span>
                            </div>
                        ` : ''}
                        ${project.deadline ? `
                            <div class="project-info-item">
                                <i class="fas fa-flag"></i>
                                <span>Deadline: ${this.formatDate(project.deadline)}</span>
                            </div>
                        ` : ''}
                        <div class="project-info-item">
                            <i class="fas fa-clock"></i>
                            <span>Hours: ${totalHours.toFixed(1)}h</span>
                        </div>
                    </div>
                    <div class="project-footer">
                        <div class="project-budget">$${project.budget ? project.budget.toLocaleString() : '0'}</div>
                        <div class="project-actions">
                            <button class="action-btn" onclick="tracker.editProject(${project.id})" title="Edit">
                                <i class="fas fa-edit"></i>
                            </button>
                            <button class="action-btn delete" onclick="tracker.deleteProject(${project.id})" title="Delete">
                                <i class="fas fa-trash"></i>
                            </button>
                        </div>
                    </div>
                </div>
            `;
        }).join('');

        // Update preview
        const recentProjects = this.projects.slice(0, 5);
        const previewContainer = document.getElementById('projects-preview');
        if (recentProjects.length === 0) {
            previewContainer.innerHTML = '<p style="text-align: center; color: var(--text-muted); padding: 1rem;">No projects yet</p>';
        } else {
            previewContainer.innerHTML = recentProjects.map(project => {
                const client = this.clients.find(c => c.id === project.clientId);
                return `
                    <div class="project-preview-item">
                        <div>
                            <div style="font-weight: 600; color: var(--text-primary); margin-bottom: 0.25rem;">${project.name}</div>
                            <div style="font-size: 0.85rem; color: var(--text-muted);">${client ? client.name : 'No client'}</div>
                        </div>
                        <span class="project-status status-${project.status}">${project.status}</span>
                    </div>
                `;
            }).join('');
        }
    }

    openProjectModal(projectId = null) {
        this.editingProjectId = projectId;
        const modal = document.getElementById('project-modal');
        const form = document.getElementById('project-form');
        
        // Update client select
        const clientSelect = document.getElementById('project-client');
        clientSelect.innerHTML = '<option value="">Select a client</option>' +
            this.clients.map(c => `<option value="${c.id}">${c.name}</option>`).join('');

        if (projectId) {
            const project = this.projects.find(p => p.id === projectId);
            document.getElementById('project-modal-title').textContent = 'Edit Project';
            document.getElementById('project-name').value = project.name;
            document.getElementById('project-client').value = project.clientId || '';
            document.getElementById('project-start').value = project.startDate || '';
            document.getElementById('project-deadline').value = project.deadline || '';
            document.getElementById('project-budget').value = project.budget || '';
            document.getElementById('project-status').value = project.status;
            document.getElementById('project-description').value = project.description || '';
        } else {
            document.getElementById('project-modal-title').textContent = 'New Project';
            form.reset();
            document.getElementById('project-status').value = 'active';
        }
        
        modal.classList.add('active');
    }

    closeProjectModal() {
        document.getElementById('project-modal').classList.remove('active');
        this.editingProjectId = null;
    }

    saveProject() {
        const form = document.getElementById('project-form');
        if (!form.checkValidity()) {
            form.reportValidity();
            return;
        }

        const project = {
            id: this.editingProjectId || Date.now(),
            name: document.getElementById('project-name').value.trim(),
            clientId: parseInt(document.getElementById('project-client').value) || null,
            startDate: document.getElementById('project-start').value || null,
            deadline: document.getElementById('project-deadline').value || null,
            budget: parseFloat(document.getElementById('project-budget').value) || 0,
            status: document.getElementById('project-status').value,
            description: document.getElementById('project-description').value.trim()
        };

        if (this.editingProjectId) {
            const index = this.projects.findIndex(p => p.id === this.editingProjectId);
            if (index !== -1) {
                this.projects[index] = project;
            }
        } else {
            this.projects.push(project);
        }

        this.saveData();
        this.renderProjects();
        this.updateStats();
        this.closeProjectModal();
    }

    editProject(id) {
        this.openProjectModal(id);
    }

    deleteProject(id) {
        if (confirm('Are you sure you want to delete this project?')) {
            this.projects = this.projects.filter(p => p.id !== id);
            this.timeEntries = this.timeEntries.filter(t => t.projectId !== id);
            this.invoices = this.invoices.filter(i => i.projectId !== id);
            this.saveData();
            this.renderProjects();
            this.renderTimeEntries();
            this.renderInvoices();
            this.updateStats();
        }
    }

    // Clients
    renderClients() {
        const container = document.getElementById('clients-grid');
        if (this.clients.length === 0) {
            container.innerHTML = '<p style="text-align: center; color: var(--text-muted); padding: 2rem; grid-column: 1 / -1;">No clients yet</p>';
            return;
        }

        container.innerHTML = this.clients.map(client => {
            const clientProjects = this.projects.filter(p => p.clientId === client.id);
            const initials = client.name.split(' ').map(n => n[0]).join('').toUpperCase().substring(0, 2);

            return `
                <div class="client-card">
                    <div class="client-header">
                        <div class="client-avatar">${initials}</div>
                        <div class="client-info">
                            <h3>${client.name}</h3>
                            <p>${client.company || 'No company'}</p>
                        </div>
                    </div>
                    <div class="client-details">
                        ${client.email ? `
                            <div class="client-detail-item">
                                <i class="fas fa-envelope"></i>
                                <span>${client.email}</span>
                            </div>
                        ` : ''}
                        ${client.phone ? `
                            <div class="client-detail-item">
                                <i class="fas fa-phone"></i>
                                <span>${client.phone}</span>
                            </div>
                        ` : ''}
                    </div>
                    <div class="client-footer">
                        <div class="client-projects-count">${clientProjects.length} project${clientProjects.length !== 1 ? 's' : ''}</div>
                        <div class="project-actions">
                            <button class="action-btn" onclick="tracker.editClient(${client.id})" title="Edit">
                                <i class="fas fa-edit"></i>
                            </button>
                            <button class="action-btn delete" onclick="tracker.deleteClient(${client.id})" title="Delete">
                                <i class="fas fa-trash"></i>
                            </button>
                        </div>
                    </div>
                </div>
            `;
        }).join('');
    }

    openClientModal(clientId = null) {
        this.editingClientId = clientId;
        const modal = document.getElementById('client-modal');
        const form = document.getElementById('client-form');
        
        if (clientId) {
            const client = this.clients.find(c => c.id === clientId);
            document.getElementById('client-modal-title').textContent = 'Edit Client';
            document.getElementById('client-name').value = client.name;
            document.getElementById('client-email').value = client.email || '';
            document.getElementById('client-phone').value = client.phone || '';
            document.getElementById('client-company').value = client.company || '';
            document.getElementById('client-address').value = client.address || '';
        } else {
            document.getElementById('client-modal-title').textContent = 'Add Client';
            form.reset();
        }
        
        modal.classList.add('active');
    }

    closeClientModal() {
        document.getElementById('client-modal').classList.remove('active');
        this.editingClientId = null;
    }

    saveClient() {
        const form = document.getElementById('client-form');
        if (!form.checkValidity()) {
            form.reportValidity();
            return;
        }

        const client = {
            id: this.editingClientId || Date.now(),
            name: document.getElementById('client-name').value.trim(),
            email: document.getElementById('client-email').value.trim() || null,
            phone: document.getElementById('client-phone').value.trim() || null,
            company: document.getElementById('client-company').value.trim() || null,
            address: document.getElementById('client-address').value.trim() || null
        };

        if (this.editingClientId) {
            const index = this.clients.findIndex(c => c.id === this.editingClientId);
            if (index !== -1) {
                this.clients[index] = client;
            }
        } else {
            this.clients.push(client);
        }

        this.saveData();
        this.renderClients();
        this.closeClientModal();
    }

    editClient(id) {
        this.openClientModal(id);
    }

    deleteClient(id) {
        if (confirm('Are you sure you want to delete this client? This will also remove all associated projects.')) {
            this.clients = this.clients.filter(c => c.id !== id);
            this.projects = this.projects.filter(p => p.clientId !== id);
            this.saveData();
            this.renderClients();
            this.renderProjects();
            this.updateStats();
        }
    }

    // Time Entries
    updateTimeProjectSelect() {
        const select = document.getElementById('time-project');
        select.innerHTML = '<option value="">Select a project</option>' +
            this.projects.map(p => `<option value="${p.id}">${p.name}</option>`).join('');

        const filterSelect = document.getElementById('time-filter-project');
        filterSelect.innerHTML = '<option value="">All Projects</option>' +
            this.projects.map(p => `<option value="${p.id}">${p.name}</option>`).join('');
    }

    saveTimeEntry() {
        const form = document.getElementById('time-entry-form');
        if (!form.checkValidity()) {
            form.reportValidity();
            return;
        }

        const entry = {
            id: Date.now(),
            projectId: parseInt(document.getElementById('time-project').value),
            date: document.getElementById('time-date').value,
            hours: parseFloat(document.getElementById('time-hours').value),
            rate: parseFloat(document.getElementById('time-rate').value) || 0,
            description: document.getElementById('time-description').value.trim()
        };

        this.timeEntries.push(entry);
        this.saveData();
        this.renderTimeEntries();
        this.updateStats();
        form.reset();
        document.getElementById('time-date').value = this.formatDateForInput(new Date());
    }

    renderTimeEntries() {
        let filteredEntries = [...this.timeEntries];

        // Filter by project
        const projectFilter = document.getElementById('time-filter-project').value;
        if (projectFilter) {
            filteredEntries = filteredEntries.filter(t => t.projectId === parseInt(projectFilter));
        }

        // Filter by period
        const periodFilter = document.getElementById('time-filter-period').value;
        const now = new Date();
        if (periodFilter === 'week') {
            const weekAgo = new Date(now.getTime() - 7 * 24 * 60 * 60 * 1000);
            filteredEntries = filteredEntries.filter(t => new Date(t.date) >= weekAgo);
        } else if (periodFilter === 'month') {
            const monthAgo = new Date(now.getFullYear(), now.getMonth(), 1);
            filteredEntries = filteredEntries.filter(t => new Date(t.date) >= monthAgo);
        }

        const container = document.getElementById('time-entries-list');
        if (filteredEntries.length === 0) {
            container.innerHTML = '<p style="text-align: center; color: var(--text-muted); padding: 2rem;">No time entries found</p>';
            return;
        }

        container.innerHTML = filteredEntries
            .sort((a, b) => new Date(b.date) - new Date(a.date))
            .map(entry => {
                const project = this.projects.find(p => p.id === entry.projectId);
                const amount = entry.hours * entry.rate;

                return `
                    <div class="time-entry-item">
                        <div class="time-entry-info">
                            <div class="time-entry-project">${project ? project.name : 'Unknown Project'}</div>
                            <div class="time-entry-meta">
                                <span><i class="fas fa-calendar"></i> ${this.formatDate(entry.date)}</span>
                                <span><i class="fas fa-clock"></i> ${entry.hours}h</span>
                                ${entry.rate > 0 ? `<span><i class="fas fa-dollar-sign"></i> $${entry.rate}/hr</span>` : ''}
                            </div>
                            ${entry.description ? `<div style="color: var(--text-secondary); font-size: 0.85rem; margin-top: 0.5rem;">${entry.description}</div>` : ''}
                        </div>
                        ${amount > 0 ? `<div class="time-entry-amount">$${amount.toFixed(2)}</div>` : ''}
                    </div>
                `;
            }).join('');
    }

    // Invoices
    renderInvoices() {
        let filteredInvoices = [...this.invoices];

        if (this.currentFilter !== 'all') {
            filteredInvoices = filteredInvoices.filter(i => i.status === this.currentFilter);
        }

        const container = document.getElementById('invoices-list');
        if (filteredInvoices.length === 0) {
            container.innerHTML = '<p style="text-align: center; color: var(--text-muted); padding: 2rem;">No invoices found</p>';
            return;
        }

        container.innerHTML = filteredInvoices
            .sort((a, b) => new Date(b.date) - new Date(a.date))
            .map(invoice => {
                const project = this.projects.find(p => p.id === invoice.projectId);
                return `
                    <div class="invoice-item">
                        <div class="invoice-info">
                            <div class="invoice-number">${invoice.invoiceNumber}</div>
                            <div class="invoice-meta">
                                <span><i class="fas fa-folder"></i> ${project ? project.name : 'Unknown Project'}</span>
                                <span><i class="fas fa-calendar"></i> ${this.formatDate(invoice.date)}</span>
                                <span><i class="fas fa-flag"></i> Due: ${this.formatDate(invoice.dueDate)}</span>
                            </div>
                        </div>
                        <div style="display: flex; align-items: center; gap: 1rem;">
                            <div class="invoice-amount">$${invoice.amount.toLocaleString()}</div>
                            <span class="invoice-status status-${invoice.status}">${invoice.status}</span>
                        </div>
                    </div>
                `;
            }).join('');
    }

    openInvoiceModal(invoiceId = null) {
        this.editingInvoiceId = invoiceId;
        const modal = document.getElementById('invoice-modal');
        const form = document.getElementById('invoice-form');
        
        // Update project select
        const projectSelect = document.getElementById('invoice-project');
        projectSelect.innerHTML = '<option value="">Select a project</option>' +
            this.projects.map(p => `<option value="${p.id}">${p.name}</option>`).join('');

        if (invoiceId) {
            const invoice = this.invoices.find(i => i.id === invoiceId);
            document.getElementById('invoice-modal-title').textContent = 'Edit Invoice';
            document.getElementById('invoice-project').value = invoice.projectId || '';
            document.getElementById('invoice-date').value = invoice.date || '';
            document.getElementById('invoice-due').value = invoice.dueDate || '';
            document.getElementById('invoice-amount').value = invoice.amount || '';
            document.getElementById('invoice-status').value = invoice.status;
            document.getElementById('invoice-notes').value = invoice.notes || '';
        } else {
            document.getElementById('invoice-modal-title').textContent = 'Create Invoice';
            form.reset();
            document.getElementById('invoice-date').value = this.formatDateForInput(new Date());
            const dueDate = new Date();
            dueDate.setDate(dueDate.getDate() + 30);
            document.getElementById('invoice-due').value = this.formatDateForInput(dueDate);
            document.getElementById('invoice-status').value = 'draft';
        }
        
        modal.classList.add('active');
    }

    closeInvoiceModal() {
        document.getElementById('invoice-modal').classList.remove('active');
        this.editingInvoiceId = null;
    }

    saveInvoice() {
        const form = document.getElementById('invoice-form');
        if (!form.checkValidity()) {
            form.reportValidity();
            return;
        }

        const invoice = {
            id: this.editingInvoiceId || Date.now(),
            projectId: parseInt(document.getElementById('invoice-project').value) || null,
            invoiceNumber: this.editingInvoiceId ? 
                this.invoices.find(i => i.id === this.editingInvoiceId).invoiceNumber :
                `INV-${String(this.invoices.length + 1).padStart(3, '0')}`,
            date: document.getElementById('invoice-date').value,
            dueDate: document.getElementById('invoice-due').value,
            amount: parseFloat(document.getElementById('invoice-amount').value) || 0,
            status: document.getElementById('invoice-status').value,
            notes: document.getElementById('invoice-notes').value.trim()
        };

        if (this.editingInvoiceId) {
            const index = this.invoices.findIndex(i => i.id === this.editingInvoiceId);
            if (index !== -1) {
                this.invoices[index] = invoice;
            }
        } else {
            this.invoices.push(invoice);
        }

        this.saveData();
        this.renderInvoices();
        this.updateStats();
        this.closeInvoiceModal();
    }

    // Earnings
    renderEarnings() {
        const totalEarnings = this.invoices
            .filter(i => i.status === 'paid')
            .reduce((sum, i) => sum + i.amount, 0);

        const now = new Date();
        const monthStart = new Date(now.getFullYear(), now.getMonth(), 1);
        const yearStart = new Date(now.getFullYear(), 0, 1);

        const monthEarnings = this.invoices
            .filter(i => i.status === 'paid' && new Date(i.date) >= monthStart)
            .reduce((sum, i) => sum + i.amount, 0);

        const yearEarnings = this.invoices
            .filter(i => i.status === 'paid' && new Date(i.date) >= yearStart)
            .reduce((sum, i) => sum + i.amount, 0);

        const pendingEarnings = this.invoices
            .filter(i => i.status !== 'paid')
            .reduce((sum, i) => sum + i.amount, 0);

        document.getElementById('total-earnings').textContent = `$${totalEarnings.toLocaleString()}`;
        document.getElementById('month-earnings').textContent = `$${monthEarnings.toLocaleString()}`;
        document.getElementById('year-earnings').textContent = `$${yearEarnings.toLocaleString()}`;
        document.getElementById('pending-earnings').textContent = `$${pendingEarnings.toLocaleString()}`;

        // Earnings by project
        const projectEarnings = {};
        this.invoices
            .filter(i => i.status === 'paid')
            .forEach(invoice => {
                const projectId = invoice.projectId;
                if (!projectEarnings[projectId]) {
                    projectEarnings[projectId] = 0;
                }
                projectEarnings[projectId] += invoice.amount;
            });

        const container = document.getElementById('earnings-by-project');
        const entries = Object.entries(projectEarnings)
            .sort((a, b) => b[1] - a[1])
            .slice(0, 10);

        if (entries.length === 0) {
            container.innerHTML = '<p style="text-align: center; color: var(--text-muted); padding: 2rem;">No earnings data</p>';
            return;
        }

        container.innerHTML = entries.map(([projectId, amount]) => {
            const project = this.projects.find(p => p.id === parseInt(projectId));
            return `
                <div class="earnings-project-item">
                    <div class="earnings-project-name">${project ? project.name : 'Unknown Project'}</div>
                    <div class="earnings-project-amount">$${amount.toLocaleString()}</div>
                </div>
            `;
        }).join('');
    }

    // Dashboard
    renderDashboard() {
        this.renderProjects();
        this.renderDeadlines();
        this.renderEarningsChart();
        this.updateStats();
    }

    renderDeadlines() {
        const now = new Date();
        const upcomingDeadlines = this.projects
            .filter(p => p.deadline && p.status === 'active')
            .map(p => ({
                ...p,
                deadlineDate: new Date(p.deadline)
            }))
            .filter(p => p.deadlineDate >= now)
            .sort((a, b) => a.deadlineDate - b.deadlineDate)
            .slice(0, 5);

        const container = document.getElementById('deadlines-list');
        if (upcomingDeadlines.length === 0) {
            container.innerHTML = '<p style="text-align: center; color: var(--text-muted); padding: 1rem;">No upcoming deadlines</p>';
            return;
        }

        container.innerHTML = upcomingDeadlines.map(project => {
            const daysUntil = Math.ceil((project.deadlineDate - now) / (1000 * 60 * 60 * 24));
            const isUrgent = daysUntil <= 7;

            return `
                <div class="deadline-item">
                    <div class="deadline-info">
                        <div class="deadline-project">${project.name}</div>
                        <div class="deadline-date">Due: ${this.formatDate(project.deadline)}</div>
                    </div>
                    ${isUrgent ? '<span class="deadline-urgent">Urgent</span>' : ''}
                </div>
            `;
        }).join('');
    }

    renderEarningsChart() {
        const container = document.getElementById('earnings-chart');
        const months = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
        const now = new Date();
        const monthlyEarnings = new Array(12).fill(0);

        this.invoices
            .filter(i => i.status === 'paid')
            .forEach(invoice => {
                const invoiceDate = new Date(invoice.date);
                if (invoiceDate.getFullYear() === now.getFullYear()) {
                    monthlyEarnings[invoiceDate.getMonth()] += invoice.amount;
                }
            });

        const maxEarnings = Math.max(...monthlyEarnings, 1);
        
        container.innerHTML = monthlyEarnings.map((amount, index) => {
            const height = (amount / maxEarnings) * 100;
            return `
                <div style="display: flex; flex-direction: column; align-items: center; flex: 1;">
                    <div class="chart-bar" style="height: ${height}%"></div>
                    <div class="chart-label">${months[index]}</div>
                </div>
            `;
        }).join('');
    }

    updateStats() {
        const activeProjects = this.projects.filter(p => p.status === 'active').length;
        const completedProjects = this.projects.filter(p => p.status === 'completed').length;
        
        const totalHours = this.timeEntries.reduce((sum, t) => sum + t.hours, 0);
        const totalEarnings = this.invoices
            .filter(i => i.status === 'paid')
            .reduce((sum, i) => sum + i.amount, 0);

        document.getElementById('stat-active').textContent = activeProjects;
        document.getElementById('stat-completed').textContent = completedProjects;
        document.getElementById('stat-earnings').textContent = `$${totalEarnings.toLocaleString()}`;
        document.getElementById('stat-hours').textContent = `${Math.round(totalHours)}h`;
    }

    // Utility
    formatDate(dateString) {
        if (!dateString) return '';
        const date = new Date(dateString);
        return date.toLocaleDateString('en-US', {
            month: 'short',
            day: 'numeric',
            year: 'numeric'
        });
    }

    formatDateForInput(date) {
        const year = date.getFullYear();
        const month = String(date.getMonth() + 1).padStart(2, '0');
        const day = String(date.getDate()).padStart(2, '0');
        return `${year}-${month}-${day}`;
    }
}

// Initialize tracker
let tracker;
document.addEventListener('DOMContentLoaded', () => {
    tracker = new FreelanceTracker();
});

