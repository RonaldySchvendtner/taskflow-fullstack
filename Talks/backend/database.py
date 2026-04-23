import sqlite3
import os

BASE_DIR = os.path.dirname(os.path.abspath(__file__))
DB_PATH = os.path.join(BASE_DIR, 'tasks.db')
SCHEMA_PATH = os.path.join(BASE_DIR, 'schema.sql')

def connect_db():
    conn = sqlite3.connect(DB_PATH)
    return conn

def init_db():
    conn = connect_db()
    
    with open(SCHEMA_PATH, 'r', encoding = 'utf-8') as file:
        schema = file.read()
        
    conn.executescript(schema)
    conn.commit()
    conn.close()

if __name__ == '__main__':
    init_db()