# Personal Expense Tracker

A full-stack web application designed to help users efficiently manage their personal finances. Built with a sleek, responsive frontend and a robust Python backend, this tool allows users to track daily expenses, monitor spending habits, and stick to their monthly budget goals.

## 🚀 Key Features

*   **Expense Management (CRUD)**: Easily add new expenses, edit them if you made a mistake, and delete older entries.
*   **Visual Data Analytics**: Interactive, color-coded doughnut charts generated via Chart.js to visually break down exactly how your spending is distributed across categories.
*   **Monthly Budget Goal Setting**: Set a personal budget limit! The app tracks your spending against this limit using a real-time progress bar that changes color (green -> yellow -> red) as you approach your spending threshold.
*   **Advanced Filtering & Sorting**: A dynamic search bar lets you instantly search through transaction titles. You can also filter transactions exclusively by Category, and sort them seamlessly by Date or Amount.
*   **CSV Exports**: One-click "Export CSV" functionality to automatically download your financial history to a `.csv` spreadsheet, perfect for opening in Excel or Google Sheets.
*   **Aesthetic User Interface**: Uses a gorgeous glassmorphic design and gradients, localized with Indian Rupee (₹) formatting out-of-the-box.

## 🛠️ Technology Stack
*   **Frontend**: HTML5, CSS3 (Custom Styling & Glassmorphism), JavaScript (Vanilla), Chart.js
*   **Backend**: Python, Flask (Web Framework)
*   **Database**: MySQL (using `pymysql`)

## 💻 Setup Instructions

1. **Database Setup**
   * Make sure you have MySQL installed and running.
   * Run the queries in `database.sql` to create your database and necessary tables.
2. **Environment Setup**
   * Make sure Python is installed.
   * Verify your Python Virtual Environment (`venv`) is activated.
   * Install the necessary packages: `pip install flask pymysql`
3. **Configure Settings**
   * Edit `app.py` line 10 to ensure the `DB_PASSWORD` matches your local MySQL password.
4. **Run the App**
   * Run `python app.py`. 
   * Navigate to `http://127.0.0.1:5000` to start saving!
