from flask import Flask, jsonify, request
from flask_cors import CORS
from database import connect_db

app = Flask(__name__)
CORS(app)

@app.route('/')
def home():
    return 'API esta rodando!'

@app.route('/tasks', methods=['GET'])
def get_tasks():
    conn = connect_db()
    cursor = conn.cursor()
    cursor.execute('SELECT id, title, description FROM tasks')
    tasks = cursor.fetchall()
    conn.close()

    tasks_list = [
        {'id': task[0], 'title': task[1], 'description': task[2]}
        for task in tasks
    ]

    return jsonify(tasks_list)

@app.route('/tasks/<int:task_id>', methods=['GET'])
def get_task(task_id):
    conn = connect_db()
    cursor = conn.cursor()
    cursor.execute(
        'SELECT id, title, description FROM tasks WHERE id = ?',
        (task_id,)
    )
    task = cursor.fetchone()
    conn.close()

    if task is None:
        return jsonify({'error': 'Task not found'}), 404

    return jsonify({
        'id': task[0],
        'title': task[1],
        'description': task[2]
    })

@app.route('/tasks', methods=['POST'])
def create_task():
    data = request.get_json()

    if not data:
        return jsonify({'error': 'Dados JSON não enviados'}), 400

    title = data.get('title')
    description = data.get('description')

    if not title:
        return jsonify({'error': 'Title is required'}), 400

    conn = connect_db()
    cursor = conn.cursor()
    cursor.execute(
        'INSERT INTO tasks (title, description) VALUES (?, ?)',
        (title, description)
    )
    conn.commit()
    task_id = cursor.lastrowid
    conn.close()

    return jsonify({
        'id': task_id,
        'title': title,
        'description': description
    }), 201

@app.route('/tasks/<int:task_id>', methods=['PUT'])
def update_task(task_id):
    data = request.get_json()

    if not data:
        return jsonify({'error': 'Dados JSON não enviados'}), 400

    title = data.get('title')
    description = data.get('description')

    if not title:
        return jsonify({'error': 'Title is required'}), 400

    conn = connect_db()
    cursor = conn.cursor()

    cursor.execute('SELECT id FROM tasks WHERE id = ?', (task_id,))
    task = cursor.fetchone()

    if task is None:
        conn.close()
        return jsonify({'error': 'Task not found'}), 404

    cursor.execute(
        'UPDATE tasks SET title = ?, description = ? WHERE id = ?',
        (title, description, task_id)
    )
    conn.commit()
    conn.close()

    return jsonify({
        'id': task_id,
        'title': title,
        'description': description
    }), 200

@app.route('/tasks/<int:task_id>', methods=['DELETE'])
def delete_task(task_id):
    conn = connect_db()
    cursor = conn.cursor()
    cursor.execute('DELETE FROM tasks WHERE id = ?', (task_id,))
    conn.commit()
    conn.close()

    return jsonify({'message': 'Task deleted successfully'}), 200

if __name__ == '__main__':
    app.run(debug=True)