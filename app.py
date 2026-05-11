import sys
import os

# 添加应用路径到系统路径
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))

from flask import Flask, request, jsonify, send_file, render_template
from flask_cors import CORS
import sqlite3
import pandas as pd
from io import BytesIO
import shutil
import xlrd
import xlwt
import openpyxl

app = Flask(__name__)
CORS(app)

# 设备类型与质控周期映射
DEVICE_TYPE_CYCLE = {
    '压力表': 6,
    '压力校验仪': 6,
    '轮胎压力表': 6,
    '压力传感器': 6,
    '测功机': 12,
    '制动检验台': 12,
    '侧滑检验台': 12,
    '前照灯检测仪': 12,
    '轮重仪': 12,
}

def get_default_cycle(device_type):
    """根据设备类型获取默认质控周期（月）"""
    if not device_type:
        return 12
    
    for key in DEVICE_TYPE_CYCLE:
        if key in device_type or device_type in key:
            return DEVICE_TYPE_CYCLE[key]
    
    return 12

def calculate_next_check_date(last_check_date, quality_cycle):
    """根据上次检查日期和质控周期计算下次检查日期（到期前一天）"""
    if not last_check_date:
        return None
    
    try:
        from datetime import datetime, timedelta
        
        date = datetime.strptime(last_check_date, '%Y-%m-%d')
        
        years = quality_cycle // 12
        months = quality_cycle % 12
        
        new_year = date.year + years
        new_month = date.month + months
        
        if new_month > 12:
            new_year += new_month // 12
            new_month = new_month % 12
        
        day = date.day
        
        try:
            next_date = datetime(new_year, new_month, day)
        except ValueError:
            next_date = datetime(new_year, new_month, 1) - timedelta(days=1)
        
        next_date = next_date - timedelta(days=1)
        
        return next_date.strftime('%Y-%m-%d')
    except Exception as e:
        print(f"Date calculation error: {e}")
        return None

def is_overdue(next_check_date):
    """判断设备是否已超期"""
    if not next_check_date:
        return False
    try:
        from datetime import datetime
        next_date = datetime.strptime(next_check_date, '%Y-%m-%d')
        today = datetime.now()
        return next_date < today
    except:
        return False

def init_db():
    conn = get_db_connection()
    cursor = conn.cursor()
    
    try:
        # 检查 custom_params 列是否存在
        cursor.execute("PRAGMA table_info(device_history)")
        columns = [row[1] for row in cursor.fetchall()]
        
        if 'custom_params' not in columns:
            cursor.execute("ALTER TABLE device_history ADD COLUMN custom_params TEXT")
            conn.commit()
            print("Added custom_params column to device_history table")
        
        if 'status' not in columns:
            cursor.execute("ALTER TABLE device_history ADD COLUMN status TEXT DEFAULT 'active'")
            conn.commit()
            print("Added status column to device_history table")
        
        if 'last_check_date' not in columns:
            cursor.execute("ALTER TABLE device_history ADD COLUMN last_check_date TEXT")
            conn.commit()
            print("Added last_check_date column to device_history table")
        
        if 'next_check_date' not in columns:
            cursor.execute("ALTER TABLE device_history ADD COLUMN next_check_date TEXT")
            conn.commit()
            print("Added next_check_date column to device_history table")
        
        if 'deleted' not in columns:
            cursor.execute("ALTER TABLE device_history ADD COLUMN deleted INTEGER DEFAULT 0")
            conn.commit()
            print("Added deleted column to device_history table")
        
        if 'deleted_at' not in columns:
            cursor.execute("ALTER TABLE device_history ADD COLUMN deleted_at TEXT")
            conn.commit()
            print("Added deleted_at column to device_history table")
    except Exception as e:
        print(f"Database initialization error: {e}")
    finally:
        conn.close()

def get_db_connection():
    # 获取当前文件所在目录的绝对路径
    current_dir = os.path.dirname(os.path.abspath(__file__))
    # 构建数据库文件的绝对路径
    db_path = os.path.join(current_dir, 'devices.db')
    conn = sqlite3.connect(db_path)
    conn.row_factory = sqlite3.Row
    return conn

@app.route('/')
def index():
    return render_template('index.html')

@app.route('/api/companies', methods=['GET'])
def get_companies():
    conn = get_db_connection()
    cursor = conn.cursor()
    cursor.execute('SELECT id, name FROM company')
    companies = [dict(row) for row in cursor.fetchall()]
    conn.close()
    return jsonify(companies)

@app.route('/api/company_history', methods=['GET'])
def get_company_history():
    company_id = request.args.get('company_id')
    if not company_id:
        return jsonify([])
    
    conn = get_db_connection()
    cursor = conn.cursor()
    cursor.execute('''
    SELECT id, device_type, spec_model, device_sn, manufacturer, quality_cycle, nameplate_name, custom_params, status, last_check_date, next_check_date, deleted
    FROM device_history 
    WHERE company_id = ?
    ''', (company_id,))
    
    devices = [dict(row) for row in cursor.fetchall()]
    for device in devices:
        device['is_overdue'] = is_overdue(device.get('next_check_date'))
    conn.close()
    return jsonify(devices)

@app.route('/api/autofill', methods=['GET'])
def get_autofill():
    nameplate = request.args.get('nameplate')
    if not nameplate:
        return jsonify({})
    
    conn = get_db_connection()
    cursor = conn.cursor()
    
    # 获取设备类型
    cursor.execute('SELECT device_type FROM nameplate_mapping WHERE nameplate_name = ?', (nameplate,))
    device_type = cursor.fetchone()
    device_type = device_type[0] if device_type else ''
    
    # 获取选项
    options = {
        'spec_model': [],
        'device_sn': [],
        'manufacturer': []
    }
    
    for field in options:
        cursor.execute('''
        SELECT value FROM optional_values 
        WHERE nameplate_name = ? AND field_name = ? 
        ORDER BY frequency DESC
        ''', (nameplate, field))
        values = [row[0] for row in cursor.fetchall()]
        options[field] = values
    
    conn.close()
    
    default_cycle = get_default_cycle(device_type)
    
    return jsonify({
        'device_type': device_type,
        'options': options,
        'default_quality_cycle': default_cycle
    })

@app.route('/api/nameplate_suggest', methods=['GET'])
def get_nameplate_suggest():
    conn = get_db_connection()
    cursor = conn.cursor()
    cursor.execute('SELECT DISTINCT nameplate_name FROM nameplate_mapping')
    nameplates = [row[0] for row in cursor.fetchall()]
    conn.close()
    return jsonify(nameplates)

@app.route('/api/save_device', methods=['POST'])
def save_device():
    data = request.get_json()
    company_id = data.get('company_id')
    device_type = data.get('device_type')
    spec_model = data.get('spec_model')
    device_sn = data.get('device_sn')
    manufacturer = data.get('manufacturer')
    quality_cycle = int(data.get('quality_cycle', 0)) or get_default_cycle(device_type)
    nameplate_name = data.get('nameplate_name')
    custom_params = data.get('custom_params', '{}')
    status = data.get('status', 'active')
    last_check_date = data.get('last_check_date', '')
    
    # 计算下次检查日期
    next_check_date = calculate_next_check_date(last_check_date, quality_cycle)
    
    if not company_id or not nameplate_name:
        return jsonify({'success': False, 'error': '缺少必要参数'})
    
    conn = get_db_connection()
    cursor = conn.cursor()
    
    try:
        # 保存设备记录
        cursor.execute('''
        INSERT INTO device_history (company_id, device_type, spec_model, device_sn, manufacturer, quality_cycle, nameplate_name, custom_params, status, last_check_date, next_check_date)
        VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
        ''', (company_id, device_type, spec_model, device_sn, manufacturer, quality_cycle, nameplate_name, custom_params, status, last_check_date, next_check_date))
        
        # 更新铭牌映射
        cursor.execute('''
        INSERT OR IGNORE INTO nameplate_mapping (nameplate_name, device_type)
        VALUES (?, ?)
        ''', (nameplate_name, device_type))
        
        # 更新选项值频率
        fields = [
            ('spec_model', spec_model),
            ('device_sn', device_sn),
            ('manufacturer', manufacturer)
        ]
        
        for field_name, value in fields:
            if value:
                cursor.execute('''
                INSERT OR REPLACE INTO optional_values (nameplate_name, field_name, value, frequency)
                VALUES (?, ?, ?, COALESCE((SELECT frequency FROM optional_values WHERE nameplate_name = ? AND field_name = ? AND value = ?), 0) + 1)
                ''', (nameplate_name, field_name, value, nameplate_name, field_name, value))
        
        conn.commit()
        
        # 写入Excel文件
        write_to_excel(company_id, nameplate_name, device_type, spec_model, device_sn, manufacturer, quality_cycle)
        
        return jsonify({'success': True})
    except Exception as e:
        conn.rollback()
        return jsonify({'success': False, 'error': str(e)})
    finally:
        conn.close()

@app.route('/api/update_device', methods=['POST'])
def update_device():
    data = request.get_json()
    device_id = data.get('id')
    device_type = data.get('device_type')
    spec_model = data.get('spec_model')
    device_sn = data.get('device_sn')
    manufacturer = data.get('manufacturer')
    quality_cycle = int(data.get('quality_cycle', 0)) or get_default_cycle(device_type)
    nameplate_name = data.get('nameplate_name')
    custom_params = data.get('custom_params', '{}')
    status = data.get('status', 'active')
    last_check_date = data.get('last_check_date', '')
    
    # 计算下次检查日期
    next_check_date = calculate_next_check_date(last_check_date, quality_cycle)

    if not device_id:
        return jsonify({'success': False, 'error': '缺少设备ID'})

    conn = get_db_connection()
    cursor = conn.cursor()

    try:
        cursor.execute('''
        UPDATE device_history
        SET device_type = ?, spec_model = ?, device_sn = ?, manufacturer = ?, quality_cycle = ?, nameplate_name = ?, custom_params = ?, status = ?, last_check_date = ?, next_check_date = ?
        WHERE id = ?
        ''', (device_type, spec_model, device_sn, manufacturer, quality_cycle, nameplate_name, custom_params, status, last_check_date, next_check_date, device_id))

        conn.commit()
        return jsonify({'success': True})
    except Exception as e:
        conn.rollback()
        return jsonify({'success': False, 'error': str(e)})
    finally:
        conn.close()

@app.route('/api/toggle_device_status', methods=['POST'])
def toggle_device_status():
    data = request.get_json()
    device_id = data.get('id')
    
    if not device_id:
        return jsonify({'success': False, 'error': '缺少设备ID'})
    
    conn = get_db_connection()
    cursor = conn.cursor()
    
    try:
        # 获取当前状态
        cursor.execute('SELECT status FROM device_history WHERE id = ?', (device_id,))
        result = cursor.fetchone()
        if not result:
            return jsonify({'success': False, 'error': '设备不存在'})
        
        current_status = result[0]
        new_status = 'disabled' if current_status == 'active' else 'active'
        
        cursor.execute('UPDATE device_history SET status = ? WHERE id = ?', (new_status, device_id))
        conn.commit()
        
        return jsonify({'success': True, 'status': new_status})
    except Exception as e:
        conn.rollback()
        return jsonify({'success': False, 'error': str(e)})
    finally:
        conn.close()

@app.route('/api/batch_update', methods=['POST'])
def batch_update_devices():
    data = request.get_json()
    device_ids = data.get('device_ids', [])
    updates = data.get('updates', {})
    
    if not device_ids or len(device_ids) == 0:
        return jsonify({'success': False, 'error': '请选择要更新的设备'})
    
    conn = get_db_connection()
    cursor = conn.cursor()
    
    try:
        update_fields = []
        update_values = []
        
        if 'last_check_date' in updates:
            update_fields.append('last_check_date = ?')
            update_values.append(updates['last_check_date'])
            
            quality_cycle = updates.get('quality_cycle', 12)
            if updates['last_check_date']:
                next_check_date = calculate_next_check_date(updates['last_check_date'], quality_cycle)
                update_fields.append('next_check_date = ?')
                update_values.append(next_check_date)
        
        if not update_fields:
            return jsonify({'success': False, 'error': '没有要更新的字段'})
        
        placeholders = ','.join('?' for _ in device_ids)
        update_values.extend(device_ids)
        
        query = f"UPDATE device_history SET {', '.join(update_fields)} WHERE id IN ({placeholders})"
        cursor.execute(query, update_values)
        conn.commit()
        
        return jsonify({'success': True, 'updated_count': cursor.rowcount})
    except Exception as e:
        conn.rollback()
        return jsonify({'success': False, 'error': str(e)})
    finally:
        conn.close()

@app.route('/api/delete_device', methods=['POST'])
def delete_device():
    data = request.get_json()
    device_id = data.get('id')
    
    if not device_id:
        return jsonify({'success': False, 'error': '缺少设备ID'})
    
    conn = get_db_connection()
    cursor = conn.cursor()
    
    try:
        from datetime import datetime
        now = datetime.now().strftime('%Y-%m-%d %H:%M:%S')
        cursor.execute('UPDATE device_history SET deleted = 1, deleted_at = ? WHERE id = ?', (now, device_id))
        conn.commit()
        
        if cursor.rowcount == 0:
            return jsonify({'success': False, 'error': '设备不存在'})
        
        return jsonify({'success': True})
    except Exception as e:
        conn.rollback()
        return jsonify({'success': False, 'error': str(e)})
    finally:
        conn.close()

@app.route('/api/batch_delete', methods=['POST'])
def batch_delete_devices():
    data = request.get_json()
    device_ids = data.get('device_ids', [])
    
    if not device_ids or not isinstance(device_ids, list):
        return jsonify({'success': False, 'error': '缺少设备ID列表'})
    
    conn = get_db_connection()
    cursor = conn.cursor()
    
    try:
        from datetime import datetime
        now = datetime.now().strftime('%Y-%m-%d %H:%M:%S')
        placeholders = ','.join('?' * len(device_ids))
        cursor.execute(f'UPDATE device_history SET deleted = 1, deleted_at = ? WHERE id IN ({placeholders})', (now,) + tuple(device_ids))
        conn.commit()
        
        return jsonify({'success': True, 'deleted_count': cursor.rowcount})
    except Exception as e:
        conn.rollback()
        return jsonify({'success': False, 'error': str(e)})
    finally:
        conn.close()

@app.route('/api/undo_delete', methods=['POST'])
def undo_delete():
    data = request.get_json()
    device_ids = data.get('device_ids', [])
    
    if not device_ids or not isinstance(device_ids, list):
        return jsonify({'success': False, 'error': '缺少设备ID列表'})
    
    conn = get_db_connection()
    cursor = conn.cursor()
    
    try:
        placeholders = ','.join('?' * len(device_ids))
        cursor.execute(f'UPDATE device_history SET deleted = 0, deleted_at = NULL WHERE id IN ({placeholders})', tuple(device_ids))
        conn.commit()
        
        return jsonify({'success': True, 'undone_count': cursor.rowcount})
    except Exception as e:
        conn.rollback()
        return jsonify({'success': False, 'error': str(e)})
    finally:
        conn.close()

@app.route('/api/permanent_delete', methods=['POST'])
def permanent_delete():
    data = request.get_json()
    device_ids = data.get('device_ids', [])
    
    if not device_ids or not isinstance(device_ids, list):
        return jsonify({'success': False, 'error': '缺少设备ID列表'})
    
    conn = get_db_connection()
    cursor = conn.cursor()
    
    try:
        placeholders = ','.join('?' * len(device_ids))
        cursor.execute(f'DELETE FROM device_history WHERE id IN ({placeholders})', tuple(device_ids))
        conn.commit()
        
        return jsonify({'success': True, 'deleted_count': cursor.rowcount})
    except Exception as e:
        conn.rollback()
        return jsonify({'success': False, 'error': str(e)})
    finally:
        conn.close()

@app.route('/api/create_company', methods=['POST'])
def create_company():
    data = request.get_json()
    name = data.get('name')
    
    if not name:
        return jsonify({'success': False, 'error': '企业名称不能为空'})
    
    conn = get_db_connection()
    cursor = conn.cursor()
    
    try:
        # 检查企业是否已存在
        cursor.execute('SELECT id FROM company WHERE name = ?', (name,))
        existing = cursor.fetchone()
        if existing:
            return jsonify({'success': False, 'error': '企业已存在'})
        
        # 创建新企业
        cursor.execute('INSERT INTO company (name) VALUES (?)', (name,))
        company_id = cursor.lastrowid
        conn.commit()
        
        return jsonify({'success': True, 'company_id': company_id, 'company_name': name})
    except Exception as e:
        conn.rollback()
        return jsonify({'success': False, 'error': str(e)})
    finally:
        conn.close()

@app.route('/api/export_devices', methods=['POST'])
def export_devices():
    data = request.get_json()
    devices = data.get('devices', [])
    
    if not devices:
        return jsonify({'success': False, 'error': '请选择要导出的设备'})
    
    try:
        # 获取当前文件所在目录的绝对路径
        current_dir = os.path.dirname(os.path.abspath(__file__))
        
        # 源文件路径
        source_file = os.path.join(current_dir, 'deviceJxgzjcy2.xls')
        if not os.path.exists(source_file):
            return jsonify({'success': False, 'error': 'deviceJxgzjcy2.xls文件不存在'})
        
        # 获取企业名称作为新文件名
        company_name = request.args.get('company_name', '设备导出')
        new_file_name = f'{company_name}_{pd.Timestamp.now().strftime("%Y%m%d")}.xls'
        new_file_path = os.path.join(current_dir, new_file_name)
        
        # 复制源文件到新文件
        shutil.copy2(source_file, new_file_path)
        print(f"复制源文件到: {new_file_path}")
        
        # 使用xlrd读取源文件
        workbook = xlrd.open_workbook(new_file_path)
        
        # 创建新的workbook
        new_workbook = xlwt.Workbook()
        
        # 处理Worksheet工作表
        if 'Worksheet' in workbook.sheet_names():
            worksheet = workbook.sheet_by_name('Worksheet')
            # 创建新的Worksheet
            new_worksheet = new_workbook.add_sheet('Worksheet')
            
            # 复制表头
            headers = worksheet.row_values(0)
            for col_idx, header in enumerate(headers):
                new_worksheet.write(0, col_idx, header)
            
            # 写入设备数据
            row_idx = 1
            for device in devices:
                print(f"处理设备: {device}")
                
                # 构建数据行
                row_data = [''] * len(headers)
                for col_idx, header in enumerate(headers):
                    header_str = str(header) if header is not None else ''
                    if '设备类型' in header_str:
                        row_data[col_idx] = device.get('device_type', '')
                    elif '规格型号' in header_str:
                        row_data[col_idx] = device.get('spec_model', '')
                    elif '设备编号' in header_str:
                        row_data[col_idx] = device.get('device_sn', '')
                    elif '生产厂家' in header_str:
                        row_data[col_idx] = device.get('manufacturer', '')
                    elif '质控周期' in header_str:
                        quality_cycle = device.get('quality_cycle', 12)
                        if isinstance(quality_cycle, str):
                            try:
                                quality_cycle = int(quality_cycle)
                            except:
                                quality_cycle = 12
                        row_data[col_idx] = quality_cycle
                    elif '铭牌名' in header_str:
                        row_data[col_idx] = device.get('nameplate_name', '')
                
                # 写入数据行
                for col_idx, value in enumerate(row_data):
                    new_worksheet.write(row_idx, col_idx, value)
                row_idx += 1
        
        # 处理Sheet1工作表
        if 'Sheet1' in workbook.sheet_names():
            sheet1 = workbook.sheet_by_name('Sheet1')
            # 创建新的Sheet1
            new_sheet1 = new_workbook.add_sheet('Sheet1')
            
            # 复制所有数据
            for row_idx in range(sheet1.nrows):
                row_data = sheet1.row_values(row_idx)
                for col_idx, value in enumerate(row_data):
                    new_sheet1.write(row_idx, col_idx, value)
        
        # 保存新文件
        new_workbook.save(new_file_path)
        print(f"保存新文件: {new_file_path}")
        
        # 读取文件内容并返回
        with open(new_file_path, 'rb') as f:
            file_content = f.read()
        
        output = BytesIO(file_content)
        output.seek(0)
        
        return send_file(
            output, 
            as_attachment=True, 
            download_name=new_file_name
        )
    except Exception as e:
        print(f"导出错误: {e}")
        return jsonify({'success': False, 'error': str(e)})

def write_to_excel(company_id, nameplate_name, device_type, spec_model, device_sn, manufacturer, quality_cycle):
    # 获取当前文件所在目录的绝对路径
    current_dir = os.path.dirname(os.path.abspath(__file__))
    # 构建Excel文件的绝对路径
    file_path = os.path.join(current_dir, 'data.xlsx')
    if os.path.exists(file_path):
        try:
            # 读取所有工作表
            with pd.ExcelFile(file_path) as xls:
                sheets = {}
                for sheet_name in xls.sheet_names:
                    sheets[sheet_name] = pd.read_excel(xls, sheet_name, header=None)
        except Exception as e:
            print(f"读取Excel文件失败: {e}")
            sheets = {}
    else:
        sheets = {}
    
    # 确保Worksheet工作表存在
    if 'Worksheet' not in sheets:
        # 创建Worksheet工作表，添加表头
        headers = ['企业', '设备类型', '规格型号', '设备编号', '生产厂家', '质控周期', '铭牌名']
        sheets['Worksheet'] = pd.DataFrame([headers])
    
    # 获取企业名称
    conn = get_db_connection()
    cursor = conn.cursor()
    cursor.execute('SELECT name FROM company WHERE id = ?', (company_id,))
    company = cursor.fetchone()
    company_name = company[0] if company else '未知企业'
    conn.close()
    
    # 添加新设备记录
    new_row = [company_name, device_type, spec_model, device_sn, manufacturer, quality_cycle, nameplate_name]
    sheets['Worksheet'] = pd.concat([sheets['Worksheet'], pd.DataFrame([new_row])], ignore_index=True)
    
    # 写入记录工作表
    if '记录' in sheets:
        # 找到公司行
        company_rows = []
        for i, row in sheets['记录'].iterrows():
            if len(row) > 0 and str(row[0]).strip() == company_name:
                company_rows.append(i)
        
        if company_rows:
            # 在公司行后添加设备记录
            insert_row = max(company_rows) + 1
        else:
            # 如果没有找到公司行，添加到文件末尾
            insert_row = len(sheets['记录'])
        
        # 构建设备记录行
        device_row = [''] * len(sheets['记录'].columns)
        device_row[0] = device_type
        if len(device_row) > 1:
            device_row[1] = spec_model
        if len(device_row) > 2:
            device_row[2] = device_sn
        if len(device_row) > 5:
            device_row[5] = manufacturer
        if len(device_row) > 8:
            device_row[8] = quality_cycle
        if len(device_row) > 12:
            device_row[12] = nameplate_name
        
        # 插入设备记录
        sheets['记录'] = pd.concat([
            sheets['记录'].iloc[:insert_row],
            pd.DataFrame([device_row]),
            sheets['记录'].iloc[insert_row:]
        ], ignore_index=True)
    
    # 保存Excel文件
    try:
        with pd.ExcelWriter(file_path, engine='openpyxl') as writer:
            for sheet_name, df in sheets.items():
                df.to_excel(writer, sheet_name=sheet_name, index=False, header=False)
        print(f"设备信息已写入Excel文件: {file_path}")
    except Exception as e:
        print(f"写入Excel文件失败: {e}")

@app.route('/api/scripts', methods=['GET'])
def get_scripts():
    import glob
    scripts_dir = os.path.join(os.path.dirname(os.path.abspath(__file__)), 'scripts')
    scripts = glob.glob(os.path.join(scripts_dir, '*.user.js'))
    script_names = [os.path.basename(s) for s in scripts]
    script_names.sort()
    return jsonify({'scripts': script_names})

@app.route('/api/download_script', methods=['GET'])
def download_script():
    filename = request.args.get('filename')
    if not filename:
        return jsonify({'success': False, 'error': '文件名不能为空'})
    
    if not filename.endswith('.user.js'):
        return jsonify({'success': False, 'error': '无效的文件类型'})
    
    scripts_dir = os.path.join(os.path.dirname(os.path.abspath(__file__)), 'scripts')
    file_path = os.path.join(scripts_dir, filename)
    
    if not os.path.exists(file_path):
        return jsonify({'success': False, 'error': '文件不存在'})
    
    return send_file(file_path, as_attachment=True)

if __name__ == '__main__':
    init_db()
    app.run(debug=True, host='0.0.0.0', port=5001)