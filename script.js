// School Management System JavaScript

class SchoolApp {
  constructor() {
      this.students = JSON.parse(localStorage.getItem('students')) || [];
      this.teachers = JSON.parse(localStorage.getItem('teachers')) || [];
      this.classes = JSON.parse(localStorage.getItem('classes')) || [];
      this.grades = JSON.parse(localStorage.getItem('grades')) || [];
      this.activities = JSON.parse(localStorage.getItem('activities')) || [];
      
      this.init();
  }

  init() {
      this.setupEventListeners();
      this.loadDashboard();
      this.renderStudents();
      this.renderTeachers();
      this.renderClasses();
      this.renderGrades();
      this.updateDropdowns();
  }

  setupEventListeners() {
      // Tab navigation
      document.querySelectorAll('.nav-btn').forEach(btn => {
          btn.addEventListener('click', (e) => {
              this.switchTab(e.target.dataset.tab);
          });
      });

      // Form submissions
      document.getElementById('student-form').addEventListener('submit', (e) => {
          e.preventDefault();
          this.addStudent();
      });

      document.getElementById('teacher-form').addEventListener('submit', (e) => {
          e.preventDefault();
          this.addTeacher();
      });

      document.getElementById('class-form').addEventListener('submit', (e) => {
          e.preventDefault();
          this.addClass();
      });

      document.getElementById('grade-form').addEventListener('submit', (e) => {
          e.preventDefault();
          this.addGrade();
      });

      // Search functionality
      document.getElementById('student-search').addEventListener('input', (e) => {
          this.searchStudents(e.target.value);
      });

      document.getElementById('teacher-search').addEventListener('input', (e) => {
          this.searchTeachers(e.target.value);
      });
  }

  switchTab(tabName) {
      // Remove active class from all tabs and buttons
      document.querySelectorAll('.tab-content').forEach(tab => {
          tab.classList.remove('active');
      });
      document.querySelectorAll('.nav-btn').forEach(btn => {
          btn.classList.remove('active');
      });

      // Add active class to selected tab and button
      document.getElementById(tabName).classList.add('active');
      document.querySelector(`[data-tab="${tabName}"]`).classList.add('active');

      // Load specific tab data
      if (tabName === 'dashboard') {
          this.loadDashboard();
      }
  }

  // Dashboard Methods
  loadDashboard() {
      document.getElementById('total-students').textContent = this.students.length;
      document.getElementById('total-teachers').textContent = this.teachers.length;
      document.getElementById('total-classes').textContent = this.classes.length;
      
      const avgGrade = this.calculateAverageGrade();
      document.getElementById('average-grade').textContent = avgGrade;

      this.renderActivities();
  }

  calculateAverageGrade() {
      if (this.grades.length === 0) return '0';
      const total = this.grades.reduce((sum, grade) => sum + grade.score, 0);
      return (total / this.grades.length).toFixed(1);
  }

  renderActivities() {
      const activityList = document.getElementById('activity-list');
      activityList.innerHTML = '';
      
      if (this.activities.length === 0) {
          activityList.innerHTML = '<li>No recent activities</li>';
          return;
      }

      this.activities.slice(-5).reverse().forEach(activity => {
          const li = document.createElement('li');
          li.textContent = activity;
          activityList.appendChild(li);
      });
  }

  addActivity(activity) {
      const timestamp = new Date().toLocaleString();
      this.activities.push(`${timestamp}: ${activity}`);
      this.saveData();
  }

  // Student Methods
  addStudent() {
      const name = document.getElementById('student-name').value;
      const age = parseInt(document.getElementById('student-age').value);
      const className = document.getElementById('student-class').value;
      const email = document.getElementById('student-email').value;

      const student = {
          id: Date.now(),
          name,
          age,
          class: className,
          email
      };

      this.students.push(student);
      this.saveData();
      this.renderStudents();
      this.updateDropdowns();
      this.addActivity(`Added new student: ${name}`);
      this.closeModal('student-modal');
      this.resetForm('student-form');
  }

  renderStudents() {
      const tbody = document.getElementById('students-tbody');
      tbody.innerHTML = '';

      this.students.forEach(student => {
          const row = document.createElement('tr');
          row.innerHTML = `
              <td>${student.id}</td>
              <td>${student.name}</td>
              <td>${student.age}</td>
              <td>${student.class}</td>
              <td>${student.email}</td>
              <td>
                  <button class="btn btn-edit" onclick="app.editStudent(${student.id})">
                      <i class="fas fa-edit"></i>
                  </button>
                  <button class="btn btn-danger" onclick="app.deleteStudent(${student.id})">
                      <i class="fas fa-trash"></i>
                  </button>
              </td>
          `;
          tbody.appendChild(row);
      });
  }

  searchStudents(query) {
      const tbody = document.getElementById('students-tbody');
      const filteredStudents = this.students.filter(student =>
          student.name.toLowerCase().includes(query.toLowerCase()) ||
          student.email.toLowerCase().includes(query.toLowerCase()) ||
          student.class.toLowerCase().includes(query.toLowerCase())
      );

      tbody.innerHTML = '';
      filteredStudents.forEach(student => {
          const row = document.createElement('tr');
          row.innerHTML = `
              <td>${student.id}</td>
              <td>${student.name}</td>
              <td>${student.age}</td>
              <td>${student.class}</td>
              <td>${student.email}</td>
              <td>
                  <button class="btn btn-edit" onclick="app.editStudent(${student.id})">
                      <i class="fas fa-edit"></i>
                  </button>
                  <button class="btn btn-danger" onclick="app.deleteStudent(${student.id})">
                      <i class="fas fa-trash"></i>
                  </button>
              </td>
          `;
          tbody.appendChild(row);
      });
  }

  deleteStudent(id) {
      if (confirm('Are you sure you want to delete this student?')) {
          const student = this.students.find(s => s.id === id);
          this.students = this.students.filter(s => s.id !== id);
          this.grades = this.grades.filter(g => g.studentId !== id);
          this.saveData();
          this.renderStudents();
          this.renderGrades();
          this.updateDropdowns();
          this.addActivity(`Deleted student: ${student.name}`);
      }
  }

  // Teacher Methods
  addTeacher() {
      const name = document.getElementById('teacher-name').value;
      const subject = document.getElementById('teacher-subject').value;
      const email = document.getElementById('teacher-email').value;
      const phone = document.getElementById('teacher-phone').value;

      const teacher = {
          id: Date.now(),
          name,
          subject,
          email,
          phone
      