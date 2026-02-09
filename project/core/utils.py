import json
import os
from django.conf import settings

DATA_DIR = os.path.join(settings.BASE_DIR, 'data')

# Ensure data directory exists
if not os.path.exists(DATA_DIR):
    os.makedirs(DATA_DIR)

FILES = {
    'users': os.path.join(DATA_DIR, 'users.json'),
    'liked': os.path.join(DATA_DIR, 'liked_songs.json'),
    'history': os.path.join(DATA_DIR, 'history.json'),
}

def init_files():
    for key, path in FILES.items():
        if not os.path.exists(path):
            with open(path, 'w') as f:
                json.dump([], f)

init_files()

def read_json(file_key):
    try:
        with open(FILES[file_key], 'r') as f:
            return json.load(f)
    except:
        return []

def write_json(file_key, data):
    with open(FILES[file_key], 'w') as f:
        json.dump(data, f, indent=4)

def add_to_list_unique(file_key, item, unique_key='id'):
    data = read_json(file_key)
    # Remove existing if present (to move to top or update)
    data = [x for x in data if x.get(unique_key) != item.get(unique_key)]
    data.insert(0, item) # Add to top
    write_json(file_key, data)

def remove_from_list(file_key, item_id, unique_key='id'):
    data = read_json(file_key)
    data = [x for x in data if x.get(unique_key) != item_id]
    write_json(file_key, data)