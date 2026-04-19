from flask import Flask, render_template, request, jsonify
import pymysql
import os

app = Flask(__name__)

# Database connection settings
DB_HOST = 'localhost'
DB_USER = 'root'
DB_PASSWORD = 'Mysql@1.' # User should change this
DB_NAME = 'expense_tracker'

def get_db_connection():
    return pymysql.connect(
        host=DB_HOST,
        user=DB_USER,
        password=DB_PASSWORD,
        database=DB_NAME,
        cursorclass=pymysql.cursors.DictCursor
    )

@app.route('/')
def index():
    return render_template('index.html')

@app.route('/api/expenses', methods=['GET'])
def get_expenses():
    conn = None
    try:
        conn = get_db_connection()
        with conn.cursor() as cursor:
            cursor.execute("SELECT * FROM expenses ORDER BY date DESC")
            expenses = list(cursor.fetchall())
            
            # Convert date to string for JSON serialization
            for exp in expenses:
                if hasattr(exp['date'], 'isoformat'):
                    exp['date'] = exp['date'].isoformat()
            
            cursor.execute("SELECT SUM(amount) as total FROM expenses")
            total_result = cursor.fetchone()
            total = total_result['total'] if total_result and total_result['total'] else 0
            
        return jsonify({'expenses': expenses, 'total': float(total)})
    except Exception as e:
        return jsonify({'error': str(e)}), 500
    finally:
        if conn:
            conn.close()

@app.route('/api/expenses', methods=['POST'])
def add_expense():
    data = request.json
    title = data.get('title')
    amount = data.get('amount')
    category = data.get('category')
    date = data.get('date')
    
    if not all([title, amount, category, date]):
        return jsonify({'error': 'All fields are required'}), 400
        
    conn = None
    try:
        conn = get_db_connection()
        with conn.cursor() as cursor:
            sql = "INSERT INTO expenses (title, amount, category, date) VALUES (%s, %s, %s, %s)"
            cursor.execute(sql, (title, amount, category, date))
        conn.commit()
        return jsonify({'message': 'Expense added successfully'}), 201
    except Exception as e:
        return jsonify({'error': str(e)}), 500
    finally:
        if conn:
            conn.close()

@app.route('/api/expenses/<int:id>', methods=['DELETE'])
def delete_expense(id):
    conn = None
    try:
        conn = get_db_connection()
        with conn.cursor() as cursor:
            sql = "DELETE FROM expenses WHERE id = %s"
            cursor.execute(sql, (id,))
        conn.commit()
        return jsonify({'message': 'Expense deleted successfully'}), 200
    except Exception as e:
        return jsonify({'error': str(e)}), 500
    finally:
        if conn:
            conn.close()

@app.route('/api/expenses/<int:id>', methods=['PUT'])
def update_expense(id):
    data = request.json
    title = data.get('title')
    amount = data.get('amount')
    category = data.get('category')
    date = data.get('date')
    
    if not all([title, amount, category, date]):
        return jsonify({'error': 'All fields are required'}), 400
        
    conn = None
    try:
        conn = get_db_connection()
        with conn.cursor() as cursor:
            sql = "UPDATE expenses SET title=%s, amount=%s, category=%s, date=%s WHERE id=%s"
            cursor.execute(sql, (title, amount, category, date, id))
        conn.commit()
        return jsonify({'message': 'Expense updated successfully'}), 200
    except Exception as e:
        return jsonify({'error': str(e)}), 500
    finally:
        if conn:
            conn.close()

@app.route('/api/budget', methods=['GET', 'PUT'])
def handle_budget():
    conn = None
    try:
        conn = get_db_connection()
        with conn.cursor() as cursor:
            if request.method == 'GET':
                # Try to create settings table if it doesn't exist, to prevent errors for the user if they didn't run database.sql yet
                cursor.execute("CREATE TABLE IF NOT EXISTS settings (id INT PRIMARY KEY, budget_limit DECIMAL(10, 2) NOT NULL DEFAULT 50000.00)")
                cursor.execute("INSERT IGNORE INTO settings (id, budget_limit) VALUES (1, 50000.00)")
                conn.commit()
                
                cursor.execute("SELECT budget_limit FROM settings WHERE id = 1")
                result = cursor.fetchone()
                budget = result['budget_limit'] if result else 50000.00
                return jsonify({'budget': float(budget)})
            else:
                data = request.json
                budget = data.get('budget_limit')
                cursor.execute("CREATE TABLE IF NOT EXISTS settings (id INT PRIMARY KEY, budget_limit DECIMAL(10, 2) NOT NULL DEFAULT 50000.00)")
                cursor.execute("INSERT INTO settings (id, budget_limit) VALUES (1, %s) ON DUPLICATE KEY UPDATE budget_limit = %s", (budget, budget))
                conn.commit()
                return jsonify({'message': 'Budget updated successfully'})
    except Exception as e:
        return jsonify({'error': str(e)}), 500
    finally:
        if conn:
            conn.close()

if __name__ == '__main__':
    app.run(debug=True)
