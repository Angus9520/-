import pandas as pd
import sqlite3
import os
import re

def parse_record_sheet(file_path):
    df = pd.read_excel(file_path, sheet_name='记录', header=None, dtype=str)
    df = df.fillna('')
    companies = []
    records = []
    i = 0
    while i < len(df):
        row = df.iloc[i]
        first = str(row[0]).strip()
        if first and not str(row[1]).strip():
            other_cols_empty = all(str(row[j]).strip() == '' for j in range(2, len(row)))
            if other_cols_empty or '公司' in first or '检测' in first or '有限' in first:
                companies.append((first, i))
                i += 1
                continue
        i += 1
    for idx, (cname, start) in enumerate(companies):
        end = companies[idx+1][1] if idx+1 < len(companies) else len(df)
        for row_idx in range(start+1, end):
            row = df.iloc[row_idx]
            device_type = str(row[0]).strip()
            if not device_type or device_type == cname:
                continue
            spec_model = str(row[1]).strip()
            device_sn = str(row[2]).strip()
            manufacturer = str(row[5]).strip()
            if not (spec_model or device_sn or manufacturer):
                continue
            accuracy = str(row[3]).strip()
            measure_range = str(row[4]).strip()
            production_date = str(row[6]).strip()
            service_days = str(row[7]).strip()
            quality_cycle = str(row[8]).strip()
            department = str(row[9]).strip()
            disposal = str(row[10]).strip()
            instruction = str(row[11]).strip()
            nameplate_name = str(row[12]).strip()
            records.append({
                'company_name': cname,
                'device_type': device_type,
                'spec_model': spec_model,
                'device_sn': device_sn,
                'accuracy_level': accuracy,
                'measure_range': measure_range,
                'manufacturer': manufacturer,
                'production_date': production_date,
                'service_days': service_days if service_days.isdigit() else None,
                'quality_cycle': quality_cycle if quality_cycle.isdigit() else 12,
                'department': department,
                'disposal': disposal,
                'instruction': instruction,
                'nameplate_name': nameplate_name
            })
    return companies, records

def parse_small_devices_sheet(file_path):
    df = pd.read_excel(file_path, sheet_name='小设备', header=None, dtype=str)
    df = df.fillna('')
    records = []
    for i, row in df.iterrows():
        device_type = str(row[0]).strip()
        if not device_type:
            continue
        spec_model = str(row[1]).strip()
        device_sn = str(row[2]).strip()
        manufacturer = str(row[5]).strip()
        if not (spec_model or device_sn or manufacturer):
            continue
        accuracy = str(row[3]).strip()
        measure_range = str(row[4]).strip()
        production_date = str(row[6]).strip()
        service_days = str(row[7]).strip()
        quality_cycle = str(row[8]).strip()
        department = str(row[9]).strip()
        disposal = str(row[10]).strip()
        instruction = str(row[11]).strip()
        nameplate_name = str(row[12]).strip()
        records.append({
            'company_name': '安运',
            'device_type': device_type,
            'spec_model': spec_model,
            'device_sn': device_sn,
            'accuracy_level': accuracy,
            'measure_range': measure_range,
            'manufacturer': manufacturer,
            'production_date': production_date,
            'service_days': service_days if service_days.isdigit() else None,
            'quality_cycle': quality_cycle if quality_cycle.isdigit() else 12,
            'department': department,
            'disposal': disposal,
            'instruction': instruction,
            'nameplate_name': nameplate_name
        })
    return records

def create_database():
    # 获取当前文件所在目录的绝对路径
    current_dir = os.path.dirname(os.path.abspath(__file__))
    # 构建数据库文件的绝对路径
    db_path = os.path.join(current_dir, 'devices.db')
    conn = sqlite3.connect(db_path)
    cursor = conn.cursor()
    
    cursor.execute('''
    CREATE TABLE IF NOT EXISTS company (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        name TEXT UNIQUE
    )
    ''')
    
    cursor.execute('''
    CREATE TABLE IF NOT EXISTS device_history (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        company_id INTEGER,
        device_type TEXT,
        spec_model TEXT,
        device_sn TEXT,
        manufacturer TEXT,
        quality_cycle INTEGER,
        nameplate_name TEXT,
        FOREIGN KEY (company_id) REFERENCES company(id)
    )
    ''')
    
    cursor.execute('''
    CREATE TABLE IF NOT EXISTS nameplate_mapping (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        nameplate_name TEXT UNIQUE,
        device_type TEXT
    )
    ''')
    
    cursor.execute('''
    CREATE TABLE IF NOT EXISTS optional_values (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        nameplate_name TEXT,
        field_name TEXT,
        value TEXT,
        frequency INTEGER,
        UNIQUE(nameplate_name, field_name, value)
    )
    ''')
    
    conn.commit()
    return conn

def main():
    # 获取当前文件所在目录的绝对路径
    current_dir = os.path.dirname(os.path.abspath(__file__))
    # 构建Excel文件的绝对路径
    file_path = os.path.join(current_dir, 'data.xlsx')
    if not os.path.exists(file_path):
        print(f"文件 {file_path} 不存在")
        return
    
    conn = create_database()
    cursor = conn.cursor()
    
    companies, records = parse_record_sheet(file_path)
    small_device_records = parse_small_devices_sheet(file_path)
    all_records = records + small_device_records
    
    company_map = {}
    for company_name, _ in companies:
        cursor.execute('INSERT OR IGNORE INTO company (name) VALUES (?)', (company_name,))
    
    cursor.execute('INSERT OR IGNORE INTO company (name) VALUES (?)', ('安运',))
    conn.commit()
    
    cursor.execute('SELECT id, name FROM company')
    for row in cursor.fetchall():
        company_map[row[1]] = row[0]
    
    for record in all_records:
        company_name = record['company_name']
        company_id = company_map.get(company_name, 1)
        device_type = record['device_type']
        spec_model = record['spec_model']
        device_sn = record['device_sn']
        manufacturer = record['manufacturer']
        quality_cycle = record['quality_cycle']
        nameplate_name = record['nameplate_name']
        
        cursor.execute('''
        INSERT INTO device_history (company_id, device_type, spec_model, device_sn, manufacturer, quality_cycle, nameplate_name)
        VALUES (?, ?, ?, ?, ?, ?, ?)
        ''', (company_id, device_type, spec_model, device_sn, manufacturer, quality_cycle, nameplate_name))
    
    cursor.execute('''
    SELECT nameplate_name, device_type, COUNT(*) as count
    FROM device_history
    GROUP BY nameplate_name, device_type
    ORDER BY nameplate_name, count DESC
    ''')
    
    nameplate_mappings = {}
    for row in cursor.fetchall():
        nameplate_name, device_type, count = row
        if nameplate_name not in nameplate_mappings:
            nameplate_mappings[nameplate_name] = device_type
    
    for nameplate_name, device_type in nameplate_mappings.items():
        cursor.execute('INSERT OR IGNORE INTO nameplate_mapping (nameplate_name, device_type) VALUES (?, ?)',
                      (nameplate_name, device_type))
    
    fields = ['spec_model', 'device_sn', 'manufacturer']
    field_mappings = {
        'spec_model': '规格型号',
        'device_sn': '设备编号',
        'manufacturer': '生产厂家'
    }
    
    for field in fields:
        cursor.execute(f'''
        SELECT nameplate_name, {field}, COUNT(*) as frequency
        FROM device_history
        WHERE {field} != ''
        GROUP BY nameplate_name, {field}
        ORDER BY nameplate_name, frequency DESC
        ''')
        
        for row in cursor.fetchall():
            nameplate_name, value, frequency = row
            cursor.execute('''
            INSERT OR REPLACE INTO optional_values (nameplate_name, field_name, value, frequency)
            VALUES (?, ?, ?, ?)
            ''', (nameplate_name, field, value, frequency))
    
    conn.commit()
    conn.close()
    
    print('数据库初始化完成')

if __name__ == '__main__':
    main()