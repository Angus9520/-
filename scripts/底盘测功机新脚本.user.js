// ==UserScript==
// @name         底盘测功机新脚本
// @namespace    http://tampermonkey.net/
// @version      0.1
// @description  自动填充底盘测功机校准记录数据（新规程）
// @author       You
// @match        https://jxgzjcym.scboris.com:10443/api.php/Global/templethtml*templet_id=100474*
// @icon         https://www.google.com/s2/favicons?sz=64&domain=scboris.com
// @grant        none
// ==/UserScript==

(function() {
    'use strict';

    // 项目配置系统
    const projects = {
        // 项目1: 底盘测功机校准记录 (templet_id=100474)
        '100474': {
            name: '底盘测功机校准记录（新规程）',
            description: '自动填充底盘测功机校准记录（新规程）',
            config: {
                // 项目1的具体配置
                hasRollerDiameter: true,
                hasInertiaNominal: true,
                hasLeverageRatio: true,
                hasWeightUsed: true,
                buttonConfig: [
                    { text: '填充1组数据', color: '#4CAF50', groups: 1 },
                    { text: '填充2组数据', color: '#2196F3', groups: 2 },
                    { text: '填充3组数据', color: '#FF9800', groups: 3 }
                ],
                hasLoadTimeButton: true
            }
        }
    };

    // 获取当前项目配置
    function getCurrentProject() {
        const currentUrl = window.location.href;
        const templetIdMatch = currentUrl.match(/templet_id=([0-9]+)/);
        if (templetIdMatch) {
            const templetId = templetIdMatch[1];
            return projects[templetId] || null;
        }
        return null;
    }

    // 等待页面加载完成，并确保Angular应用已初始化
    function waitForAngularAndLoad() {
        console.log('自动填充脚本已加载，等待页面完全初始化...');

        // 检查当前URL，如果是查看模式（edit=0），则不显示自动填充控制面板
        const currentUrl = window.location.href;
        const isViewMode = currentUrl.includes('edit=0');

        if (isViewMode) {
            console.log('当前处于查看模式，不显示自动填充控制面板');
            return;
        }

        // 获取当前项目配置
        const currentProject = getCurrentProject();
        if (!currentProject) {
            console.log('当前页面的templet_id未配置，不显示自动填充控制面板');
            return;
        }

        // 检查Angular是否已初始化（通过检查是否存在ng-scope类或ng-model属性）
        if (document.querySelector('.ng-scope') || document.querySelector('[ng-model]')) {
            console.log(`检测到Angular应用已初始化，开始执行${currentProject.name}的自动填充脚本`);
            // 分析页面结构
            analyzePageStructure(currentProject);
            // 添加自动填充按钮
            addAutoFillButton(currentProject);
        } else {
            console.log('Angular应用尚未初始化，500ms后重试...');
            // 500ms后重试
            setTimeout(waitForAngularAndLoad, 500);
        }
    }

    // 初始调用
    window.addEventListener('load', waitForAngularAndLoad);

    // 分析页面结构
    function analyzePageStructure(project) {
        console.log(`开始分析${project.name}的页面结构...`);

        // 获取所有表格
        const tables = document.querySelectorAll('table');
        console.log(`找到 ${tables.length} 个表格`);

        tables.forEach((table, tableIndex) => {
            console.log(`\n表格 ${tableIndex + 1}:`);
            console.log(`- 行数: ${table.rows.length}`);
        });

        // 查找所有带有ng-model属性的元素，这些是可编辑元素
        const editableElements = document.querySelectorAll('[ng-model]');
        console.log(`\n找到 ${editableElements.length} 个带有ng-model属性的可编辑元素`);

        // 显示前20个可编辑元素的信息
        editableElements.forEach((elem, index) => {
            if (index < 20) {
                console.log(`  元素 ${index + 1}: id="${elem.id}", name="${elem.name}", ng-model="${elem.getAttribute('ng-model')}"`);
            }
        });

        if (editableElements.length > 20) {
            console.log(`  ... 还有 ${editableElements.length - 20} 个元素`);
        }

        console.log('\n页面结构分析完成');
    }

    // 添加自动填充按钮
    function addAutoFillButton(project) {
        // 创建容器元素
        const container = document.createElement('div');
        container.style.cssText = `
            position: fixed;
            bottom: 20px;
            right: 20px;
            z-index: 9999;
            background-color: white;
            padding: 15px;
            border-radius: 5px;
            box-shadow: 0 2px 10px rgba(0, 0, 0, 0.2);
            display: flex;
            flex-direction: column;
            gap: 10px;
            min-width: 300px;
        `;

        // 创建标题
        const title = document.createElement('h3');
        title.textContent = `${project.name} - 自动填充设置`;
        title.style.cssText = `
            margin: 0;
            font-size: 16px;
            font-weight: bold;
            color: #333;
        `;
        container.appendChild(title);

        // 创建描述
        const description = document.createElement('p');
        description.textContent = project.description;
        description.style.cssText = `
            margin: 0;
            font-size: 12px;
            color: #666;
            line-height: 1.4;
        `;
        container.appendChild(description);

        // 从localStorage读取保存的数据
        const savedData = JSON.parse(localStorage.getItem('calibrationAutoFillData') || '{}');

        // 获取当前项目配置
        const config = project.config;

        // 创建等效力臂长度输入框
        const leverArmContainer = document.createElement('div');
        leverArmContainer.style.cssText = `
            display: flex;
            flex-direction: column;
            gap: 5px;
        `;

        const leverArmLabel = document.createElement('label');
        leverArmLabel.textContent = '等效力臂长度 (mm)：';
        leverArmLabel.style.cssText = `
            font-size: 14px;
            color: #666;
        `;

        const leverArmInput = document.createElement('input');
        leverArmInput.type = 'number';
        leverArmInput.placeholder = '例如：1000';
        leverArmInput.step = '1';
        leverArmInput.id = 'leverArmInput';
        // 从localStorage填充数据
        leverArmInput.value = savedData.leverArm || '';
        leverArmInput.style.cssText = `
            padding: 8px;
            border: 1px solid #ddd;
            border-radius: 3px;
            font-size: 14px;
        `;
        // 添加change事件监听器，实时保存数据
        leverArmInput.addEventListener('change', function() {
            savedData.leverArm = parseFloat(this.value) || '';
            localStorage.setItem('calibrationAutoFillData', JSON.stringify(savedData));
        });

        leverArmContainer.appendChild(leverArmLabel);
        leverArmContainer.appendChild(leverArmInput);
        container.appendChild(leverArmContainer);

        // 根据配置创建滚筒直径输入框
        if (config.hasRollerDiameter) {
            const diameterContainer = document.createElement('div');
            diameterContainer.style.cssText = `
                display: flex;
                flex-direction: column;
                gap: 5px;
            `;

            const diameterLabel = document.createElement('label');
            diameterLabel.textContent = '滚筒直径 (mm)：';
            diameterLabel.style.cssText = `
                font-size: 14px;
                color: #666;
            `;

            const diameterInput = document.createElement('input');
            diameterInput.type = 'number';
            diameterInput.placeholder = '例如：373';
            diameterInput.step = '1';
            diameterInput.id = 'rollerDiameterInput';
            // 从localStorage填充数据
            diameterInput.value = savedData.rollerDiameter || '';
            diameterInput.style.cssText = `
                padding: 8px;
                border: 1px solid #ddd;
                border-radius: 3px;
                font-size: 14px;
            `;
            // 添加change事件监听器，实时保存数据
            diameterInput.addEventListener('change', function() {
                savedData.rollerDiameter = parseFloat(this.value) || '';
                localStorage.setItem('calibrationAutoFillData', JSON.stringify(savedData));
            });

            diameterContainer.appendChild(diameterLabel);
            diameterContainer.appendChild(diameterInput);
            container.appendChild(diameterContainer);
        }

        // 创建基本惯量标称值输入框
        if (config.hasInertiaNominal) {
            const inertiaContainer = document.createElement('div');
            inertiaContainer.style.cssText = `
                display: flex;
                flex-direction: column;
                gap: 5px;
            `;

            const inertiaLabel = document.createElement('label');
            inertiaLabel.textContent = '基本惯量标称值 (kg)：';
            inertiaLabel.style.cssText = `
                font-size: 14px;
                color: #666;
            `;

            const inertiaInput = document.createElement('input');
            inertiaInput.type = 'number';
            inertiaInput.placeholder = '例如：1462';
            inertiaInput.step = '1';
            inertiaInput.id = 'inertiaNominalInput';
            // 从localStorage填充数据
            inertiaInput.value = savedData.inertiaNominal || '';
            inertiaInput.style.cssText = `
                padding: 8px;
                border: 1px solid #ddd;
                border-radius: 3px;
                font-size: 14px;
            `;
            // 添加change事件监听器，实时保存数据
            inertiaInput.addEventListener('change', function() {
                savedData.inertiaNominal = parseFloat(this.value) || '';
                localStorage.setItem('calibrationAutoFillData', JSON.stringify(savedData));
            });

            inertiaContainer.appendChild(inertiaLabel);
            inertiaContainer.appendChild(inertiaInput);
            container.appendChild(inertiaContainer);
        }

        // 创建使用砝码输入框
        if (config.hasWeightUsed) {
            const weightContainer = document.createElement('div');
            weightContainer.style.cssText = `
                display: flex;
                flex-direction: column;
                gap: 5px;
            `;

            const weightLabel = document.createElement('label');
            weightLabel.textContent = '使用砝码 (kg)：';
            weightLabel.style.cssText = `
                font-size: 14px;
                color: #666;
            `;

            const weightInput = document.createElement('input');
            weightInput.type = 'number';
            weightInput.placeholder = '例如：50';
            weightInput.step = '0.1';
            weightInput.id = 'weightUsedInput';
            // 从localStorage填充数据
            weightInput.value = savedData.weightUsed || '';
            weightInput.style.cssText = `
                padding: 8px;
                border: 1px solid #ddd;
                border-radius: 3px;
                font-size: 14px;
            `;
            // 添加change事件监听器，实时保存数据
            weightInput.addEventListener('change', function() {
                savedData.weightUsed = parseFloat(this.value) || '';
                localStorage.setItem('calibrationAutoFillData', JSON.stringify(savedData));
            });

            weightContainer.appendChild(weightLabel);
            weightContainer.appendChild(weightInput);
            container.appendChild(weightContainer);
        }

        // 创建按钮容器
        const buttonsContainer = document.createElement('div');
        buttonsContainer.style.cssText = `
            display: flex;
            flex-direction: column;
            gap: 8px;
            margin-top: 5px;
        `;

        // 根据项目配置创建填充按钮
        config.buttonConfig.forEach(config => {
            const button = document.createElement('button');
            button.textContent = config.text;
            button.style.cssText = `
                padding: 10px 20px;
                background-color: ${config.color};
                color: white;
                border: none;
                border-radius: 5px;
                cursor: pointer;
                font-size: 16px;
                transition: background-color 0.3s ease;
            `;

            // 添加点击事件监听器
            button.addEventListener('click', function() {
                // 显示确认对话框
                if (confirm(`确定要自动填充${config.groups}组校准数据吗？这将覆盖指定单元格的内容。`)) {
                    autoFillData(config.groups);
                }
            });

            // 添加悬停效果
            button.addEventListener('mouseover', function() {
                // 暗色效果
                button.style.backgroundColor = config.color + '80';
            });

            button.addEventListener('mouseout', function() {
                button.style.backgroundColor = config.color;
            });

            buttonsContainer.appendChild(button);
        });

        // 根据配置创建加载滑行时间误差填充按钮
        if (config.hasLoadTimeButton) {
            const loadTimeButton = document.createElement('button');
            loadTimeButton.textContent = '填充实际滑行时间';
            loadTimeButton.id = 'fillActualSlideTimesButton';
            loadTimeButton.style.cssText = `
                padding: 10px 20px;
                background-color: #f44336;
                color: white;
                border: none;
                border-radius: 5px;
                cursor: pointer;
                font-size: 16px;
                transition: background-color 0.3s ease;
            `;

            // 添加点击事件监听器
            loadTimeButton.addEventListener('click', function() {
                // 显示提示信息
                if (confirm('请确保已保存并重新进入编辑模式，否则可能无法正确填充数据。确定要继续吗？')) {
                    // 执行填充实际滑行时间的逻辑
                    fillActualSlideTimes();
                    alert('填充实际滑行时间完成！');
                }
            });

            // 添加悬停效果
            loadTimeButton.addEventListener('mouseover', function() {
                // 暗色效果
                loadTimeButton.style.backgroundColor = '#f4433680';
            });

            loadTimeButton.addEventListener('mouseout', function() {
                loadTimeButton.style.backgroundColor = '#f44336';
            });

            buttonsContainer.appendChild(loadTimeButton);
        }

        container.appendChild(buttonsContainer);

        // 将容器添加到页面
        document.body.appendChild(container);
        console.log('自动填充控制面板已添加到页面');

        // 定义填充实际滑行时间的函数
        function fillActualSlideTimes() {
            console.log('执行填充实际滑行时间...');

            // 读取理论滑行时间（L43, L44, L45, L46）
            const theoreticalTimes = {};
            const theoreticalIds = ['L43', 'L44', 'L45', 'L46'];

            theoreticalIds.forEach(id => {
                const element = document.querySelector(`[ng-bind-html="field.${id}"]`);
                if (element) {
                    theoreticalTimes[id] = parseFloat(element.textContent);
                    console.log(`读取到${id}的理论滑行时间: ${theoreticalTimes[id]}`);
                } else {
                    console.log(`未找到${id}元素`);
                }
            });

            // 读取理论滑行时间（Q48, G51, G52, G53）
            const theoreticalTimes2 = {};
            const theoreticalIds2 = ['Q48', 'G51', 'G52', 'G53'];

            theoreticalIds2.forEach(id => {
                const element = document.querySelector(`[ng-bind-html="field.${id}"]`);
                if (element) {
                    theoreticalTimes2[id] = parseFloat(element.textContent);
                    console.log(`读取到${id}的理论滑行时间: ${theoreticalTimes2[id]}`);
                } else {
                    console.log(`未找到${id}元素`);
                }
            });

            // 随机决定统一误差符号：1表示正误差，-1表示负误差
            const errorSign = Math.random() > 0.5 ? 1 : -1;
            console.log(`决定误差符号: ${errorSign > 0 ? '正误差' : '负误差'}`);

            // 需要填充的实际滑行时间元素列表
            const actualTimeElements = [
                { id: 'R43', theoreticalId: 'L43' },
                { id: 'R44', theoreticalId: 'L44' },
                { id: 'R45', theoreticalId: 'L45' },
                { id: 'R46', theoreticalId: 'L46' },
                { id: 'V48', theoreticalId: 'Q48' },
                { id: 'O51', theoreticalId: 'G51' },
                { id: 'O52', theoreticalId: 'G52' },
                { id: 'O53', theoreticalId: 'G53' }
            ];

            // 执行填充
            let filledCount = 0;
            let missingCount = 0;

            actualTimeElements.forEach(({ id, theoreticalId }) => {
                const targetInput = document.getElementById(id);
                if (targetInput) {
                    let theoreticalTime;
                    if (theoreticalIds.includes(theoreticalId)) {
                        theoreticalTime = theoreticalTimes[theoreticalId];
                    } else if (theoreticalIds2.includes(theoreticalId)) {
                        theoreticalTime = theoreticalTimes2[theoreticalId];
                    }

                    if (theoreticalTime) {
                        // 计算误差范围：±1.0%
                        const errorRange = theoreticalTime * 0.01;
                        // 生成在误差范围内的随机数，保持统一符号
                        const randomError = Math.random() * errorRange * errorSign;
                        const actualTime = theoreticalTime + randomError;

                        // 格式化数值：保留3位小数
                        const formattedValue = actualTime.toFixed(3);

                        // 填充值
                        targetInput.value = formattedValue;
                        triggerElementEvents(targetInput);
                        console.log(`已填充元素 ${id}: ${formattedValue} (理论值: ${theoreticalTime}, 误差: ${randomError.toFixed(4)})`);
                        filledCount++;
                    } else {
                        console.log(`未找到${theoreticalId}的理论滑行时间`);
                    }
                } else {
                    console.log(`未找到元素 ${id}`);
                    missingCount++;
                }
            });

            // 填充额外元素
            // 1. W55：0.5至1.5的随机数，保留两位小数
            const w55Element = document.getElementById('W55');
            if (w55Element) {
                const w55Value = (0.5 + Math.random() * 1).toFixed(2);
                w55Element.value = w55Value;
                triggerElementEvents(w55Element);
                console.log(`已填充元素 W55: ${w55Value}`);
                filledCount++;
            }

            // 2. H55：0.061728乘U37再除W55的值
            const h55Element = document.getElementById('H55');
            const u37Element = document.querySelector('[ng-bind-html="field.U37"]');
            if (h55Element && u37Element && w55Element) {
                const u37Value = parseFloat(u37Element.textContent);
                const w55Value = parseFloat(w55Element.value);
                if (!isNaN(u37Value) && !isNaN(w55Value) && w55Value > 0) {
                    const h55Value = (0.061728 * u37Value / w55Value).toFixed(3);
                    h55Element.value = h55Value;
                    triggerElementEvents(h55Element);
                    console.log(`已填充元素 H55: ${h55Value} (0.061728 * ${u37Value} / ${w55Value})`);
                    filledCount++;
                }
            }

            // 3. H57：250至280的随机数
            const h57Element = document.getElementById('H57');
            if (h57Element) {
                const h57Value = Math.floor(Math.random() * 31) + 250;
                h57Element.value = h57Value;
                triggerElementEvents(h57Element);
                console.log(`已填充元素 H57: ${h57Value}`);
                filledCount++;
            }

            // 4. W57：400至550的随机数
            const w57Element = document.getElementById('W57');
            if (w57Element) {
                const w57Value = Math.floor(Math.random() * 151) + 400;
                w57Element.value = w57Value;
                triggerElementEvents(w57Element);
                console.log(`已填充元素 W57: ${w57Value}`);
                filledCount++;
            }

            console.log(`填充实际滑行时间完成！已填充 ${filledCount} 个元素`);
        }
    }

    // 触发元素的各种事件，确保数据被正确保存
    function triggerElementEvents(element) {
        // 触发input事件
        element.dispatchEvent(new Event('input', {
            bubbles: true,
            cancelable: true
        }));

        // 触发change事件
        element.dispatchEvent(new Event('change', {
            bubbles: true,
            cancelable: true
        }));

        // 触发blur事件
        element.dispatchEvent(new Event('blur', {
            bubbles: true,
            cancelable: true
        }));

        // 触发keyup事件
        element.dispatchEvent(new KeyboardEvent('keyup', {
            bubbles: true,
            cancelable: true,
            key: 'Enter'
        }));
    }

    // 根据校准项目和允许误差自动填充数据
    function autoFillData(groups = 3) {
        console.log(`开始自动填充数据... 填充组数: ${groups}`);

        // 获取用户输入的滚筒直径、基本惯量标称值、使用砝码和等效力臂长度
        const rollerDiameterInput = document.getElementById('rollerDiameterInput');
        const inertiaNominalInput = document.getElementById('inertiaNominalInput');
        const weightUsedInput = document.getElementById('weightUsedInput');
        const leverArmInput = document.getElementById('leverArmInput');

        const userRollerDiameter = rollerDiameterInput ? parseFloat(rollerDiameterInput.value) : 373; // 默认值373mm
        const userInertiaNominal = inertiaNominalInput ? parseFloat(inertiaNominalInput.value) : 1462; // 默认值1462kg
        const userWeightUsed = weightUsedInput ? parseFloat(weightUsedInput.value) : 50; // 默认值50kg
        const userLeverArm = leverArmInput ? parseFloat(leverArmInput.value) : 1000; // 默认值1000mm
        
        // 计算杠杆比：等效力臂长度 / 滚筒半径（滚筒半径 = 滚筒直径 / 2，单位都是mm）
        const rollerRadius = userRollerDiameter / 2; // 单位为mm
        const userLeverageRatio = userLeverArm / rollerRadius;

        console.log(`用户输入的滚筒直径: ${userRollerDiameter}mm`);
        console.log(`用户输入的基本惯量标称值: ${userInertiaNominal}kg`);
        console.log(`用户输入的使用砝码: ${userWeightUsed}kg`);
        console.log(`用户输入的等效力臂长度: ${userLeverArm}mm`);
        console.log(`计算出的杠杆比: ${userLeverageRatio.toFixed(2)}`);

        let filledCount = 0;
        let missingCount = 0;

        // 定义所有要填充的元素ID和它们的填充类型
        const fillConfig = {
            'E4': { type: 'diameter', value: userRollerDiameter },
            'X37': { type: 'nominal', value: userInertiaNominal },
            'E8': { type: 'diameter_error' },
            'G8': { type: 'diameter_error' },
            'I8': { type: 'diameter_error' },
            'K8': { type: 'diameter_error' },
            'M8': { type: 'diameter_error' },
            'O8': { type: 'diameter_error' },
            'Q8': { type: 'diameter_error' },
            'S8': { type: 'diameter_error' },
            'U8': { type: 'diameter_error' },
            'V8': { type: 'diameter_error' },
            'W8': { type: 'diameter_error' },
            'X8': { type: 'diameter_error' },
            'Y8': { type: 'diameter_error' },
            'Z8': { type: 'diameter_error' },
            'AA8': { type: 'diameter_error' },
            'AB8': { type: 'diameter_error' },
            'AC8': { type: 'diameter_error' },
            'AD8': { type: 'diameter_error' },
            'H12': { type: 'radial_jump' },
            'M12': { type: 'radial_jump' },
            'Q12': { type: 'radial_jump' },
            'U12': { type: 'radial_jump' },
            'Y12': { type: 'radial_jump' },
            'AC12': { type: 'radial_jump' },
            // 速度校准相关元素
            // 25km/h校准点
            'J15': { type: 'speed_calibration', standardValue: 25, row: 1, valueType: 'measurement' },
            'N15': { type: 'speed_calibration', standardValue: 25, row: 1, valueType: 'standard' },
            'R15': { type: 'speed_calibration', standardValue: 25, row: 1, valueType: 'measurement' },
            'J16': { type: 'speed_calibration', standardValue: 25, row: 2, valueType: 'measurement' },
            'N16': { type: 'speed_calibration', standardValue: 25, row: 2, valueType: 'standard' },
            'R16': { type: 'speed_calibration', standardValue: 25, row: 2, valueType: 'measurement' },
            // 40km/h校准点
            'J17': { type: 'speed_calibration', standardValue: 40, row: 1, valueType: 'measurement' },
            'N17': { type: 'speed_calibration', standardValue: 40, row: 1, valueType: 'standard' },
            'R17': { type: 'speed_calibration', standardValue: 40, row: 1, valueType: 'measurement' },
            'J18': { type: 'speed_calibration', standardValue: 40, row: 2, valueType: 'measurement' },
            'N18': { type: 'speed_calibration', standardValue: 40, row: 2, valueType: 'standard' },
            'R18': { type: 'speed_calibration', standardValue: 40, row: 2, valueType: 'measurement' },
            // 70km/h校准点
            'J19': { type: 'speed_calibration', standardValue: 70, row: 1, valueType: 'measurement' },
            'N19': { type: 'speed_calibration', standardValue: 70, row: 1, valueType: 'standard' },
            'R19': { type: 'speed_calibration', standardValue: 70, row: 1, valueType: 'measurement' },
            'J20': { type: 'speed_calibration', standardValue: 70, row: 2, valueType: 'measurement' },
            'N20': { type: 'speed_calibration', standardValue: 70, row: 2, valueType: 'standard' },
            'R20': { type: 'speed_calibration', standardValue: 70, row: 2, valueType: 'measurement' },
            // 80km/h校准点
            'J21': { type: 'speed_calibration', standardValue: 80, row: 1, valueType: 'measurement' },
            'N21': { type: 'speed_calibration', standardValue: 80, row: 1, valueType: 'standard' },
            'R21': { type: 'speed_calibration', standardValue: 80, row: 1, valueType: 'measurement' },
            'J22': { type: 'speed_calibration', standardValue: 80, row: 2, valueType: 'measurement' },
            'N22': { type: 'speed_calibration', standardValue: 80, row: 2, valueType: 'standard' },
            'R22': { type: 'speed_calibration', standardValue: 80, row: 2, valueType: 'measurement' },
            // 只能为0或1的元素
            'A32': { type: 'binary' },
            'H32': { type: 'binary' },
            'O32': { type: 'binary' },
            // 扭力校准的仪器漂移（0和1随机）
            'K25': { type: 'binary' },
            'P25': { type: 'binary' },
            'U25': { type: 'binary' },
            'Z25': { type: 'binary' },
            // 等效力臂长度
            'K26': { type: 'lever_arm' },
            'S26': { type: 'lever_arm_related' },
            // X37的正负2.0%以内的元素
            'A55': { type: 'm53_related' },
            'B55': { type: 'm53_related' },
            'C55': { type: 'm53_related' },
            // U57-U63元素：现在通过独立按钮处理
            'U57': { type: 'always_fill' },
            'U58': { type: 'always_fill' },
            'U59': { type: 'conditional_fill' },
            'U60': { type: 'conditional_fill' },
            'U63': { type: 'conditional_fill' }
        };

        // 第一组元素：标准值、进程、回程
        // 标准值：A30-A34（5个）
        // 进程：E30-E34, G30-G34, I30-I34（15个）
        // 回程：N30-N34, P30-P34, R30-R34（15个）
        const group1Elements = [
            // 标准值
            'A30', 'A31', 'A32', 'A33', 'A34',
            // 进程
            'E30', 'E31', 'E32', 'E33', 'E34',
            'G30', 'G31', 'G32', 'G33', 'G34',
            'I30', 'I31', 'I32', 'I33', 'I34',
            // 回程
            'N30', 'N31', 'N32', 'N33', 'N34',
            'P30', 'P31', 'P32', 'P33', 'P34',
            'R30', 'R31', 'R32', 'R33', 'R34'
        ];

        // 第二组元素：标准值、进程、回程
        // 标准值：AZ30-AZ34（5个）
        // 进程：EZ30-EZ34, GZ30-GZ34, IZ30-IZ34（15个）
        // 回程：NZ30-NZ34, PZ30-PZ34, RZ30-RZ34（15个）
        const group2Elements = [
            // 标准值
            'AZ30', 'AZ31', 'AZ32', 'AZ33', 'AZ34',
            // 进程
            'EZ30', 'EZ31', 'EZ32', 'EZ33', 'EZ34',
            'GZ30', 'GZ31', 'GZ32', 'GZ33', 'GZ34',
            'IZ30', 'IZ31', 'IZ32', 'IZ33', 'IZ34',
            // 回程
            'NZ30', 'NZ31', 'NZ32', 'NZ33', 'NZ34',
            'PZ30', 'PZ31', 'PZ32', 'PZ33', 'PZ34',
            'RZ30', 'RZ31', 'RZ32', 'RZ33', 'RZ34'
        ];

        // 第三组元素：标准值、进程、回程
        // 标准值：AF30-AF34（5个）
        // 进程：EF30-EF34, GF30-GF34, IF30-IF34（15个）
        // 回程：NF30-NF34, PF30-PF34, RF30-RF34（15个）
        const group3Elements = [
            // 标准值
            'AF30', 'AF31', 'AF32', 'AF33', 'AF34',
            // 进程
            'EF30', 'EF31', 'EF32', 'EF33', 'EF34',
            'GF30', 'GF31', 'GF32', 'GF33', 'GF34',
            'IF30', 'IF31', 'IF32', 'IF33', 'IF34',
            // 回程
            'NF30', 'NF31', 'NF32', 'NF33', 'NF34',
            'PF30', 'PF31', 'PF32', 'PF33', 'PF34',
            'RF30', 'RF31', 'RF32', 'RF33', 'RF34'
        ];

        // 将分组元素添加到fillConfig中
        group1Elements.forEach(id => {
            fillConfig[id] = { type: 'group1' };
        });

        group2Elements.forEach(id => {
            fillConfig[id] = { type: 'group2' };
        });

        group3Elements.forEach(id => {
            fillConfig[id] = { type: 'group3' };
        });

        // 为E30相关元素设置特殊类型：E30的正负0.3%到正负0.6%之间的随机数
        // 第一组：E30-E34, G30-I34, N30-R34
        // 第二组：EZ30-EZ34, GZ30-IZ34, NZ30-RZ34
        // 第三组：EF30-EF34, GF30-IF34, NF30-RF34
        const e38RelatedElements = {
            // 第一组 - E30行（进程：E30, G30, I30；回程：N30, P30, R30）
            'E30': { type: 'e38_related', group: 1, row: 'A30', subGroup: 'top' },
            'G30': { type: 'e38_related', group: 1, row: 'A30', subGroup: 'top' },
            'I30': { type: 'e38_related', group: 1, row: 'A30', subGroup: 'top' },
            'N30': { type: 'e38_related', group: 1, row: 'A30', subGroup: 'bottom' },
            'P30': { type: 'e38_related', group: 1, row: 'A30', subGroup: 'bottom' },
            'R30': { type: 'e38_related', group: 1, row: 'A30', subGroup: 'bottom' },
            // 第一组 - E31行（进程：E31, G31, I31；回程：N31, P31, R31）
            'E31': { type: 'e38_related', group: 1, row: 'A31', subGroup: 'top' },
            'G31': { type: 'e38_related', group: 1, row: 'A31', subGroup: 'top' },
            'I31': { type: 'e38_related', group: 1, row: 'A31', subGroup: 'top' },
            'N31': { type: 'e38_related', group: 1, row: 'A31', subGroup: 'bottom' },
            'P31': { type: 'e38_related', group: 1, row: 'A31', subGroup: 'bottom' },
            'R31': { type: 'e38_related', group: 1, row: 'A31', subGroup: 'bottom' },
            // 第一组 - E32行（进程：E32, G32, I32；回程：N32, P32, R32）
            'E32': { type: 'e38_related', group: 1, row: 'A32', subGroup: 'top' },
            'G32': { type: 'e38_related', group: 1, row: 'A32', subGroup: 'top' },
            'I32': { type: 'e38_related', group: 1, row: 'A32', subGroup: 'top' },
            'N32': { type: 'e38_related', group: 1, row: 'A32', subGroup: 'bottom' },
            'P32': { type: 'e38_related', group: 1, row: 'A32', subGroup: 'bottom' },
            'R32': { type: 'e38_related', group: 1, row: 'A32', subGroup: 'bottom' },
            // 第一组 - E33行（进程：E33, G33, I33；回程：N33, P33, R33）
            'E33': { type: 'e38_related', group: 1, row: 'A33', subGroup: 'top' },
            'G33': { type: 'e38_related', group: 1, row: 'A33', subGroup: 'top' },
            'I33': { type: 'e38_related', group: 1, row: 'A33', subGroup: 'top' },
            'N33': { type: 'e38_related', group: 1, row: 'A33', subGroup: 'bottom' },
            'P33': { type: 'e38_related', group: 1, row: 'A33', subGroup: 'bottom' },
            'R33': { type: 'e38_related', group: 1, row: 'A33', subGroup: 'bottom' },
            // 第一组 - E34行（进程：E34, G34, I34；回程：N34, P34, R34）
            'E34': { type: 'e38_related', group: 1, row: 'A34', subGroup: 'top' },
            'G34': { type: 'e38_related', group: 1, row: 'A34', subGroup: 'top' },
            'I34': { type: 'e38_related', group: 1, row: 'A34', subGroup: 'top' },
            'N34': { type: 'fixed_slash', group: 1 },
            'P34': { type: 'fixed_slash', group: 1 },
            'R34': { type: 'fixed_slash', group: 1 },
            // 第二组 - EZ30行
            'EZ30': { type: 'e38_related', group: 2, row: 'AZ30', subGroup: 'top' },
            'GZ30': { type: 'e38_related', group: 2, row: 'AZ30', subGroup: 'top' },
            'IZ30': { type: 'e38_related', group: 2, row: 'AZ30', subGroup: 'top' },
            'NZ30': { type: 'e38_related', group: 2, row: 'AZ30', subGroup: 'bottom' },
            'PZ30': { type: 'e38_related', group: 2, row: 'AZ30', subGroup: 'bottom' },
            'RZ30': { type: 'e38_related', group: 2, row: 'AZ30', subGroup: 'bottom' },
            // 第二组 - EZ31行
            'EZ31': { type: 'e38_related', group: 2, row: 'AZ31', subGroup: 'top' },
            'GZ31': { type: 'e38_related', group: 2, row: 'AZ31', subGroup: 'top' },
            'IZ31': { type: 'e38_related', group: 2, row: 'AZ31', subGroup: 'top' },
            'NZ31': { type: 'e38_related', group: 2, row: 'AZ31', subGroup: 'bottom' },
            'PZ31': { type: 'e38_related', group: 2, row: 'AZ31', subGroup: 'bottom' },
            'RZ31': { type: 'e38_related', group: 2, row: 'AZ31', subGroup: 'bottom' },
            // 第二组 - EZ32行
            'EZ32': { type: 'e38_related', group: 2, row: 'AZ32', subGroup: 'top' },
            'GZ32': { type: 'e38_related', group: 2, row: 'AZ32', subGroup: 'top' },
            'IZ32': { type: 'e38_related', group: 2, row: 'AZ32', subGroup: 'top' },
            'NZ32': { type: 'e38_related', group: 2, row: 'AZ32', subGroup: 'bottom' },
            'PZ32': { type: 'e38_related', group: 2, row: 'AZ32', subGroup: 'bottom' },
            'RZ32': { type: 'e38_related', group: 2, row: 'AZ32', subGroup: 'bottom' },
            // 第二组 - EZ33行
            'EZ33': { type: 'e38_related', group: 2, row: 'AZ33', subGroup: 'top' },
            'GZ33': { type: 'e38_related', group: 2, row: 'AZ33', subGroup: 'top' },
            'IZ33': { type: 'e38_related', group: 2, row: 'AZ33', subGroup: 'top' },
            'NZ33': { type: 'e38_related', group: 2, row: 'AZ33', subGroup: 'bottom' },
            'PZ33': { type: 'e38_related', group: 2, row: 'AZ33', subGroup: 'bottom' },
            'RZ33': { type: 'e38_related', group: 2, row: 'AZ33', subGroup: 'bottom' },
            // 第二组 - EZ34行
            'EZ34': { type: 'e38_related', group: 2, row: 'AZ34', subGroup: 'top' },
            'GZ34': { type: 'e38_related', group: 2, row: 'AZ34', subGroup: 'top' },
            'IZ34': { type: 'e38_related', group: 2, row: 'AZ34', subGroup: 'top' },
            'NZ34': { type: 'fixed_slash', group: 2 },
            'PZ34': { type: 'fixed_slash', group: 2 },
            'RZ34': { type: 'fixed_slash', group: 2 },
            // 第三组 - EF30行
            'EF30': { type: 'e38_related', group: 3, row: 'AF30', subGroup: 'top' },
            'GF30': { type: 'e38_related', group: 3, row: 'AF30', subGroup: 'top' },
            'IF30': { type: 'e38_related', group: 3, row: 'AF30', subGroup: 'top' },
            'NF30': { type: 'e38_related', group: 3, row: 'AF30', subGroup: 'bottom' },
            'PF30': { type: 'e38_related', group: 3, row: 'AF30', subGroup: 'bottom' },
            'RF30': { type: 'e38_related', group: 3, row: 'AF30', subGroup: 'bottom' },
            // 第三组 - EF31行
            'EF31': { type: 'e38_related', group: 3, row: 'AF31', subGroup: 'top' },
            'GF31': { type: 'e38_related', group: 3, row: 'AF31', subGroup: 'top' },
            'IF31': { type: 'e38_related', group: 3, row: 'AF31', subGroup: 'top' },
            'NF31': { type: 'e38_related', group: 3, row: 'AF31', subGroup: 'bottom' },
            'PF31': { type: 'e38_related', group: 3, row: 'AF31', subGroup: 'bottom' },
            'RF31': { type: 'e38_related', group: 3, row: 'AF31', subGroup: 'bottom' },
            // 第三组 - EF32行
            'EF32': { type: 'e38_related', group: 3, row: 'AF32', subGroup: 'top' },
            'GF32': { type: 'e38_related', group: 3, row: 'AF32', subGroup: 'top' },
            'IF32': { type: 'e38_related', group: 3, row: 'AF32', subGroup: 'top' },
            'NF32': { type: 'e38_related', group: 3, row: 'AF32', subGroup: 'bottom' },
            'PF32': { type: 'e38_related', group: 3, row: 'AF32', subGroup: 'bottom' },
            'RF32': { type: 'e38_related', group: 3, row: 'AF32', subGroup: 'bottom' },
            // 第三组 - EF33行
            'EF33': { type: 'e38_related', group: 3, row: 'AF33', subGroup: 'top' },
            'GF33': { type: 'e38_related', group: 3, row: 'AF33', subGroup: 'top' },
            'IF33': { type: 'e38_related', group: 3, row: 'AF33', subGroup: 'top' },
            'NF33': { type: 'e38_related', group: 3, row: 'AF33', subGroup: 'bottom' },
            'PF33': { type: 'e38_related', group: 3, row: 'AF33', subGroup: 'bottom' },
            'RF33': { type: 'e38_related', group: 3, row: 'AF33', subGroup: 'bottom' },
            // 第三组 - EF34行
            'EF34': { type: 'e38_related', group: 3, row: 'AF34', subGroup: 'top' },
            'GF34': { type: 'e38_related', group: 3, row: 'AF34', subGroup: 'top' },
            'IF34': { type: 'e38_related', group: 3, row: 'AF34', subGroup: 'top' },
            'NF34': { type: 'fixed_slash', group: 3 },
            'PF34': { type: 'fixed_slash', group: 3 },
            'RF34': { type: 'fixed_slash', group: 3 }
        };

        // 将这些特定元素的配置合并到fillConfig中
        Object.assign(fillConfig, e38RelatedElements);

        // 列出所有要填充的元素ID
        const allTargetIds = Object.keys(fillConfig);

        // 检查所有目标元素是否存在
        console.log('\n检查目标元素是否存在:');
        allTargetIds.forEach(id => {
            const element = document.getElementById(id);
            console.log(`元素 ${id}: ${element ? '存在' : '不存在'}`);
        });

        // 先清空不需要的组的数据
        console.log('\n清空不需要的组的数据:');

        // 定义每组包含的所有元素ID
        const group1StandardValues = ['A30', 'A31', 'A32', 'A33', 'A34'];
        // 第一组进程元素：E30-E34, G30-G34, I30-I34（15个）
        const group1ProcessValues = [
            'E30', 'G30', 'I30',
            'E31', 'G31', 'I31',
            'E32', 'G32', 'I32',
            'E33', 'G33', 'I33',
            'E34', 'G34', 'I34'
        ];
        // 第一组回程元素：N30-N34, P30-P34, R30-R34（15个）
        const group1ReturnValues = [
            'N30', 'P30', 'R30',
            'N31', 'P31', 'R31',
            'N32', 'P32', 'R32',
            'N33', 'P33', 'R33',
            'N34', 'P34', 'R34'
        ];
        
        const group2StandardValues = ['AZ30', 'AZ31', 'AZ32', 'AZ33', 'AZ34'];
        const group2ProcessValues = ['EZ30', 'EZ31', 'EZ32', 'EZ33', 'EZ34', 'GZ30', 'GZ31', 'GZ32', 'GZ33', 'GZ34', 'IZ30', 'IZ31', 'IZ32', 'IZ33', 'IZ34'];
        const group2ReturnValues = ['NZ30', 'NZ31', 'NZ32', 'NZ33', 'NZ34', 'PZ30', 'PZ31', 'PZ32', 'PZ33', 'PZ34', 'RZ30', 'RZ31', 'RZ32', 'RZ33', 'RZ34'];
        
        const group3StandardValues = ['AF30', 'AF31', 'AF32', 'AF33', 'AF34'];
        const group3ProcessValues = ['EF30', 'EF31', 'EF32', 'EF33', 'EF34', 'GF30', 'GF31', 'GF32', 'GF33', 'GF34', 'IF30', 'IF31', 'IF32', 'IF33', 'IF34'];
        const group3ReturnValues = ['NF30', 'NF31', 'NF32', 'NF33', 'NF34', 'PF30', 'PF31', 'PF32', 'PF33', 'PF34', 'RF30', 'RF31', 'RF32', 'RF33', 'RF34'];

        // 清空逻辑：根据groups参数清空不需要的组
        if (groups < 3) {
            // 清空第3组数据
            [...group3StandardValues, ...group3ProcessValues, ...group3ReturnValues].forEach(id => {
                const targetInput = document.getElementById(id);
                if (targetInput) {
                    targetInput.value = '';
                    triggerElementEvents(targetInput);
                    console.log(`已清空元素 ${id}`);
                }
            });
        }

        if (groups < 2) {
            // 清空第2组数据
            [...group2StandardValues, ...group2ProcessValues, ...group2ReturnValues].forEach(id => {
                const targetInput = document.getElementById(id);
                if (targetInput) {
                    targetInput.value = '';
                    triggerElementEvents(targetInput);
                    console.log(`已清空元素 ${id}`);
                }
            });
        }

        // 确保第一组数据不会被清空
        if (groups >= 1) {
            console.log('保留第一组数据');
        }

        // 1. 填充直接值（滚筒直径和标称值）
        console.log('\n1. 填充直接值:');
        for (const [id, config] of Object.entries(fillConfig)) {
            if (config.type === 'diameter' || config.type === 'nominal') {
                const targetInput = document.getElementById(id);
                if (targetInput) {
                    targetInput.value = config.value;
                    triggerElementEvents(targetInput);
                    console.log(`已填充元素 ${id}: ${config.value}`);
                    filledCount++;
                } else {
                    console.log(`未找到元素 ${id}`);
                    missingCount++;
                }
            }
        }

        // 2. 生成并填充M4值±0.5%误差范围内的数值到指定单元格
        console.log('\n2. 填充滚筒直径误差值:');

        // 获取E4的实际值（可能是用户输入的，也可能是默认值）
        const e4Element = document.getElementById('E4');
        const e4Value = e4Element ? parseFloat(e4Element.value) : userRollerDiameter;
        console.log(`使用E4值: ${e4Value}mm 生成误差范围内的数值`);

        // 计算误差范围
        const errorRange = e4Value * 0.005; // ±0.5%
        const minValue = e4Value - errorRange;
        const maxValue = e4Value + errorRange;
        console.log(`误差范围: ±${errorRange.toFixed(4)}mm (${minValue.toFixed(4)} - ${maxValue.toFixed(4)})`);

        // 生成并填充每个目标元素
        for (const [id, config] of Object.entries(fillConfig)) {
            if (config.type === 'diameter_error') {
                const targetInput = document.getElementById(id);
                if (targetInput) {
                    // 生成在误差范围内的随机数
                    let randomValue = minValue + Math.random() * (maxValue - minValue);

                    // 转换为整数
                    const finalValue = Math.round(randomValue);

                    targetInput.value = finalValue;
                    triggerElementEvents(targetInput);
                    console.log(`已填充元素 ${id}: ${finalValue}mm`);
                    filledCount++;
                } else {
                    console.log(`未找到元素 ${id}`);
                    missingCount++;
                }
            }
        }

        // 3. 生成并填充0.2-0.3之间波动的径向圆跳动量值
        console.log('\n3. 填充径向圆跳动量值:');

        // 初始化基准值（0.2-0.3之间）
        let baseValue = 0.2 + Math.random() * 0.1;
        console.log(`使用基准值: ${baseValue.toFixed(4)} 生成I12-Q13的数值`);

        // 生成并填充每个目标元素，确保数据在0.2-0.3之间波动
        for (const [id, config] of Object.entries(fillConfig)) {
            if (config.type === 'radial_jump') {
                const targetInput = document.getElementById(id);
                if (targetInput) {
                    // 生成与前一个值差异不大的随机数（波动范围±0.03）
                    let randomValue = baseValue + (Math.random() - 0.5) * 0.06;

                    // 确保数值在0.20-0.30之间
                    randomValue = Math.max(0.20, Math.min(0.30, randomValue));

                    // 保留两位小数
                    const finalValue = randomValue.toFixed(2);

                    targetInput.value = finalValue;
                    triggerElementEvents(targetInput);
                    console.log(`已填充元素 ${id}: ${finalValue}`);
                    filledCount++;

                    // 更新基准值为当前值，确保下一个数值波动不大
                    baseValue = parseFloat(finalValue);
                } else {
                    console.log(`未找到元素 ${id}`);
                    missingCount++;
                }
            }
        }

        // 4. 填充校准点相关的输入框（Q23-U28）
        console.log('\n4. 填充校准点相关的输入框:');

        // 随机决定误差方向（正或负）
        const errorDirection = Math.random() > 0.5 ? 1 : -1;
        console.log(`决定误差方向: ${errorDirection > 0 ? '正误差' : '负误差'}`);

        // 定义校准点分组，每个分组包含对应的input元素和标准值
        const calibrationGroups = [
            { ids: ['Q23', 'S23', 'U23'], standardValue: 10 },  // 标准值10
            { ids: ['Q24', 'S24', 'U24'], standardValue: 25 },  // 标准值25
            { ids: ['Q25', 'S25', 'U25'], standardValue: 30 },  // 标准值30
            { ids: ['Q26', 'S26', 'U26'], standardValue: 40 },  // 标准值40
            { ids: ['Q27', 'S27', 'U27'], standardValue: 48 },  // 标准值48
            { ids: ['Q28', 'S28', 'U28'], standardValue: 70 }   // 标准值70
        ];

        // 定义最大允许误差为0.2
        const maxAllowedError = 0.2;
        console.log(`最大允许误差: ±${maxAllowedError}`);

        // 生成基础误差序列，确保误差随校准点线性增长且后面的误差≥前面的误差
        let previousError = 0;
        const groupErrors = [];

        // 先生成每个组的基础误差
        calibrationGroups.forEach((group, groupIndex) => {
            // 计算当前组的最大可能误差（0.2以内）
            // 确保误差随校准点线性增长
            const currentMaxError = maxAllowedError * (groupIndex + 1) / calibrationGroups.length;

            // 生成当前组的基础误差，必须≥前一组的误差绝对值
            // 误差范围：previousError 到 currentMaxError
            let groupError = Math.max(Math.abs(previousError), Math.random() * currentMaxError) * errorDirection;

            groupErrors.push(groupError);
            previousError = groupError;

            console.log(`组 ${groupIndex + 1} 基础误差: ${groupError.toFixed(3)}`);
        });

        // 为每个校准点分组生成数值
        calibrationGroups.forEach((group, groupIndex) => {
            const { ids, standardValue } = group;
            const groupError = groupErrors[groupIndex];

            console.log(`\n处理校准点分组 ${groupIndex + 1}`);
            console.log(`标准值: ${standardValue}, 组基础误差: ${groupError.toFixed(3)}`);

            // 为组内的每个元素生成数值
            ids.forEach(id => {
                const targetInput = document.getElementById(id);
                if (targetInput) {
                    // 生成在组基础误差附近的随机误差（±0.05以内，保持统一方向）
                    let elementError = groupError + (Math.random() * 0.1 - 0.05);

                    // 确保误差在标准值的±0.2范围内
                    elementError = Math.max(-maxAllowedError, Math.min(maxAllowedError, elementError));

                    // 确保误差方向与总体方向一致
                    if ((errorDirection > 0 && elementError < 0) || (errorDirection < 0 && elementError > 0)) {
                        elementError = Math.abs(elementError) * errorDirection;
                    }

                    // 根据标准值和误差生成实际值
                    let actualValue = standardValue + elementError;

                    // 强制保留一位小数
                    actualValue = parseFloat(actualValue.toFixed(1));

                    // 确保值为数字类型且格式正确
                    const finalValue = actualValue.toFixed(1);

                    targetInput.value = finalValue;
                    triggerElementEvents(targetInput);
                    console.log(`已填充元素 ${id}: ${actualValue} (标准值: ${standardValue}, 误差: ${elementError.toFixed(3)})`);
                    filledCount++;
                } else {
                    console.log(`未找到元素 ${id}`);
                    missingCount++;
                }
            });
        });

        // 5. 填充只能为0或1的元素（A32, H32, O32）
        console.log('\n5. 填充二进制元素（只能为0或1）:');

        // 为每个binary类型的元素生成数值
        for (const [id, config] of Object.entries(fillConfig)) {
            if (config.type === 'binary') {
                const targetInput = document.getElementById(id);
                if (targetInput) {
                    // 生成0或1的随机值
                    const binaryValue = Math.random() > 0.5 ? 1 : 0;

                    // 直接使用整数，不保留小数点
                    targetInput.value = binaryValue;
                    triggerElementEvents(targetInput);
                    console.log(`已填充元素 ${id}: ${binaryValue}`);
                    filledCount++;
                } else {
                    console.log(`未找到元素 ${id}`);
                    missingCount++;
                }
            }
        }

        // 6. 填充X37相关元素：X37的正负2.0%以内的随机数
        console.log('\n6. 填充X37相关元素:');

        // 获取X37的实际值（可能是用户输入的，也可能是默认值）
        const x37Element = document.getElementById('X37');
        const x37Value = x37Element ? parseFloat(x37Element.value) : userInertiaNominal;
        console.log(`使用X37值: ${x37Value}kg 生成误差范围内的数值`);

        // 计算误差范围
        const x37ErrorRange = x37Value * 0.02; // ±2.0%
        const x37MinValue = x37Value - x37ErrorRange;
        const x37MaxValue = x37Value + x37ErrorRange;
        console.log(`误差范围: ±${x37ErrorRange.toFixed(2)}kg (${x37MinValue.toFixed(2)} - ${x37MaxValue.toFixed(2)})`);

        // 生成并填充每个目标元素
        for (const [id, config] of Object.entries(fillConfig)) {
            if (config.type === 'm53_related') {
                const targetInput = document.getElementById(id);
                if (targetInput) {
                    // 生成在误差范围内的随机数
                    let randomValue = x37MinValue + Math.random() * (x37MaxValue - x37MinValue);

                    // 保留整数
                    const finalValue = Math.round(randomValue);

                    targetInput.value = finalValue;
                    triggerElementEvents(targetInput);
                    console.log(`已填充元素 ${id}: ${finalValue}kg`);
                    filledCount++;
                } else {
                    console.log(`未找到元素 ${id}`);
                    missingCount++;
                }
            }
        }

        // 7. 计算基础值（用于后续填充）
        console.log('\n7. 计算基础值:');
        const baseWeightValue = userWeightUsed * userLeverageRatio * 9.8;
        console.log(`基础值: ${baseWeightValue.toFixed(2)} N (砝码: ${userWeightUsed}kg × 杠杆比: ${userLeverageRatio} × 9.8)`);

        // 9. 填充速度校准相关元素
        console.log('\n9. 填充速度校准相关元素:');

        // 按标准值分组处理速度校准元素，确保每个速度点的误差方向一致
        const speedCalibrationByStandardValue = {};
        
        // 首先按标准值收集所有速度校准元素
        for (const [id, config] of Object.entries(fillConfig)) {
            if (config.type === 'speed_calibration') {
                const { standardValue } = config;
                if (!speedCalibrationByStandardValue[standardValue]) {
                    speedCalibrationByStandardValue[standardValue] = {
                        standardValue,
                        elements: []
                    };
                }
                speedCalibrationByStandardValue[standardValue].elements.push({ id, config });
            }
        }
        
        // 处理每个标准值分组
        for (const [standardValue, group] of Object.entries(speedCalibrationByStandardValue)) {
            const { elements } = group;
            const stdValue = parseFloat(standardValue);
            
            // 为每个速度点生成一个统一的误差方向（1表示正误差，-1表示负误差）
            const errorDirection = Math.random() > 0.5 ? 1 : -1;
            console.log(`速度点 ${stdValue}km/h 的误差方向: ${errorDirection > 0 ? '正误差' : '负误差'}`);
            
            // 为每个行生成标准器示值（接近标准值）
            const rowStandardValues = {};
            elements.forEach(({ config }) => {
                const { row } = config;
                if (!rowStandardValues[row]) {
                    // 标准器示值：标准值上下不超过0.1
                    rowStandardValues[row] = stdValue - 0.05 + Math.random() * 0.1;
                }
            });
            
            // 为该标准值的所有元素填充值
            elements.forEach(({ id, config }) => {
                const targetInput = document.getElementById(id);
                if (targetInput) {
                    const { row, valueType } = config;
                    const standardValue = rowStandardValues[row];
                    let actualValue;
                    
                    if (valueType === 'standard') {
                        // 标准器示值：接近标准值的值
                        actualValue = standardValue;
                    } else if (valueType === 'measurement') {
                        // 测量值：标准器示值加上误差（0到0.1之间，根据误差方向）
                        const errorMagnitude = Math.random() * 0.1;
                        const error = errorMagnitude * errorDirection;
                        actualValue = standardValue + error;
                    }
                    
                    // 保留两位小数
                    const finalValue = actualValue.toFixed(2);
                    
                    targetInput.value = finalValue;
                    triggerElementEvents(targetInput);
                    console.log(`已填充元素 ${id}: ${finalValue} (标准值: ${stdValue}, 类型: ${valueType})`);
                    filledCount++;
                } else {
                    console.log(`未找到元素 ${id}`);
                    missingCount++;
                }
            });
        }

        // 10. 填充等效力臂长度相关元素
        console.log('\n10. 填充等效力臂长度相关元素:');

        // 为每个lever_arm和lever_arm_related类型的元素生成数值
        for (const [id, config] of Object.entries(fillConfig)) {
            if (config.type === 'lever_arm') {
                const targetInput = document.getElementById(id);
                if (targetInput) {
                    // 填充等效力臂长度值
                    targetInput.value = userLeverArm;
                    triggerElementEvents(targetInput);
                    console.log(`已填充元素 ${id}: ${userLeverArm}mm`);
                    filledCount++;
                } else {
                    console.log(`未找到元素 ${id}`);
                    missingCount++;
                }
            } else if (config.type === 'lever_arm_related') {
                const targetInput = document.getElementById(id);
                if (targetInput) {
                    // 填充滚筒直径值
                    targetInput.value = userRollerDiameter;
                    triggerElementEvents(targetInput);
                    console.log(`已填充元素 ${id}: ${userRollerDiameter}mm`);
                    filledCount++;
                } else {
                    console.log(`未找到元素 ${id}`);
                    missingCount++;
                }
            }
        }

        // 11. 填充标准值
        console.log('\n11. 填充标准值:');
        
        // 计算标准值：砝码质量×杠杆比×9.8的倍数
        const standardValues = [];
        for (let i = 1; i <= 5; i++) {
            const value = baseWeightValue * i;
            standardValues.push(Math.round(value));
        }
        console.log(`计算出的标准值: ${standardValues.join(', ')}`);
        
        // 填充第一组标准值
        if (groups >= 1) {
            console.log('填充第一组标准值');
            group1StandardValues.forEach((id, index) => {
                const targetInput = document.getElementById(id);
                if (targetInput) {
                    targetInput.value = standardValues[index];
                    triggerElementEvents(targetInput);
                    console.log(`已填充元素 ${id}: ${standardValues[index]}`);
                    filledCount++;
                } else {
                    console.log(`未找到元素 ${id}`);
                    missingCount++;
                }
            });
        }
        
        // 填充第二组标准值
        if (groups >= 2) {
            console.log('填充第二组标准值');
            group2StandardValues.forEach((id, index) => {
                const targetInput = document.getElementById(id);
                if (targetInput) {
                    targetInput.value = standardValues[index];
                    triggerElementEvents(targetInput);
                    console.log(`已填充元素 ${id}: ${standardValues[index]}`);
                    filledCount++;
                } else {
                    console.log(`未找到元素 ${id}`);
                    missingCount++;
                }
            });
        }
        
        // 填充第三组标准值
        if (groups >= 3) {
            console.log('填充第三组标准值');
            group3StandardValues.forEach((id, index) => {
                const targetInput = document.getElementById(id);
                if (targetInput) {
                    targetInput.value = standardValues[index];
                    triggerElementEvents(targetInput);
                    console.log(`已填充元素 ${id}: ${standardValues[index]}`);
                    filledCount++;
                } else {
                    console.log(`未找到元素 ${id}`);
                    missingCount++;
                }
            });
        }

        // 12. 填充进程值和回程值（根据选择的组数）
        console.log('\n12. 填充进程值和回程值:');

        // 按组处理进程值和回程值
        const groupsToProcess = Math.min(groups, 3);
        for (let groupIndex = 1; groupIndex <= groupsToProcess; groupIndex++) {
            console.log(`处理第${groupIndex}组数据`);
            
            // 获取当前组的标准值元素
            const standardValueIds = groupIndex === 1 ? group1StandardValues : 
                                   groupIndex === 2 ? group2StandardValues : 
                                   group3StandardValues;
            
            // 获取当前组的进程元素
            const processValues = groupIndex === 1 ? group1ProcessValues : 
                               groupIndex === 2 ? group2ProcessValues : 
                               group3ProcessValues;
            
            // 获取当前组的回程元素
            const returnValues = groupIndex === 1 ? group1ReturnValues : 
                              groupIndex === 2 ? group2ReturnValues : 
                              group3ReturnValues;
            
            // 为每个标准值生成统一的误差方向和基础误差
            const standardValueErrors = {};
            standardValueIds.forEach(id => {
                const element = document.getElementById(id);
                if (element) {
                    const value = parseFloat(element.value);
                    if (!isNaN(value)) {
                        // 生成统一的误差方向
                        const errorDirection = Math.random() > 0.5 ? 1 : -1;
                        // 生成基础误差（0.3%到0.6%）
                        const minError = value * 0.003;
                        const maxError = value * 0.006;
                        const baseError = minError + Math.random() * (maxError - minError);
                        standardValueErrors[id] = { errorDirection, baseError, value };
                    }
                }
            });
            
            // 填充进程值
            console.log(`填充第${groupIndex}组进程值`);
            const processValuesByRow = {};
            
            // 首先按行分组进程值
            processValues.forEach(id => {
                const config = fillConfig[id];
                if (config && config.type === 'e38_related') {
                    const row = config.row;
                    if (!processValuesByRow[row]) {
                        processValuesByRow[row] = [];
                    }
                    processValuesByRow[row].push(id);
                }
            });
            
            // 为每行生成进程值，确保重复性不超过0.3%
            Object.entries(processValuesByRow).forEach(([row, ids]) => {
                const errorInfo = standardValueErrors[row];
                if (errorInfo) {
                    const { errorDirection, baseError, value } = errorInfo;
                    
                    // 生成基础值
                    const baseValue = value + baseError * errorDirection;
                    
                    // 为同一行的三个进程值生成微小差异（不超过0.3%）
                    const variationRange = value * 0.003;
                    
                    ids.forEach((id, index) => {
                        const targetInput = document.getElementById(id);
                        if (targetInput) {
                            // 生成微小差异
                            const variation = (Math.random() - 0.5) * variationRange;
                            const actualValue = baseValue + variation;
                            
                            // 保留整数
                            const finalValue = Math.round(actualValue);
                            
                            targetInput.value = finalValue;
                            triggerElementEvents(targetInput);
                            console.log(`已填充进程元素 ${id}: ${finalValue} (标准值: ${value})`);
                            filledCount++;
                        } else {
                            console.log(`未找到进程元素 ${id}`);
                            missingCount++;
                        }
                    });
                }
            });
            
            // 填充回程值
            console.log(`填充第${groupIndex}组回程值`);
            const returnValuesByRow = {};
            
            // 首先按行分组回程值
            returnValues.forEach(id => {
                const config = fillConfig[id];
                if (config) {
                    if (config.type === 'e38_related') {
                        const row = config.row;
                        if (!returnValuesByRow[row]) {
                            returnValuesByRow[row] = [];
                        }
                        returnValuesByRow[row].push(id);
                    } else if (config.type === 'fixed_slash') {
                        const targetInput = document.getElementById(id);
                        if (targetInput) {
                            targetInput.value = '/';
                            triggerElementEvents(targetInput);
                            console.log(`已填充元素 ${id}: /`);
                            filledCount++;
                        } else {
                            console.log(`未找到元素 ${id}`);
                            missingCount++;
                        }
                    }
                }
            });
            
            // 为每行生成回程值，确保回程差不超过0.6%
            Object.entries(returnValuesByRow).forEach(([row, ids]) => {
                const errorInfo = standardValueErrors[row];
                if (errorInfo) {
                    const { value } = errorInfo;
                    
                    // 获取对应的进程值
                    const processRowIds = processValuesByRow[row] || [];
                    const processValues = processRowIds.map(id => {
                        const element = document.getElementById(id);
                        return element ? parseFloat(element.value) : null;
                    }).filter(val => !isNaN(val));
                    
                    if (processValues.length > 0) {
                        // 计算进程值的平均值
                        const processAvg = processValues.reduce((sum, val) => sum + val, 0) / processValues.length;
                        
                        // 生成回程值，确保与进程值的差异不超过0.6%
                        const maxReturnDifference = value * 0.006;
                        
                        // 生成基础回程值
                        const returnBaseValue = processAvg + (Math.random() - 0.5) * maxReturnDifference;
                        
                        // 为同一行的三个回程值生成微小差异（不超过0.3%）
                        const variationRange = value * 0.003;
                        
                        ids.forEach((id, index) => {
                            const targetInput = document.getElementById(id);
                            if (targetInput) {
                                // 生成微小差异
                                const variation = (Math.random() - 0.5) * variationRange;
                                const actualValue = returnBaseValue + variation;
                                
                                // 保留整数
                                const finalValue = Math.round(actualValue);
                                
                                targetInput.value = finalValue;
                                triggerElementEvents(targetInput);
                                console.log(`已填充回程元素 ${id}: ${finalValue} (进程平均值: ${processAvg.toFixed(2)})`);
                                filledCount++;
                            } else {
                                console.log(`未找到回程元素 ${id}`);
                                missingCount++;
                            }
                        });
                    }
                }
            });
        }

        // 14. 填充基本惯量校准相关元素
        console.log('\n14. 填充基本惯量校准相关元素:');

        // 14.1 填充空载力值（I37, L37, O37）：6-9的随机整数
        const noLoadForces = [];
        for (let i = 0; i < 3; i++) {
            noLoadForces.push(Math.floor(Math.random() * 4) + 6); // 6-9的随机整数
        }
        const noLoadForceIds = ['I37', 'L37', 'O37'];
        noLoadForceIds.forEach((id, index) => {
            const targetInput = document.getElementById(id);
            if (targetInput) {
                targetInput.value = noLoadForces[index];
                triggerElementEvents(targetInput);
                console.log(`已填充元素 ${id}: ${noLoadForces[index]}`);
                filledCount++;
            } else {
                console.log(`未找到元素 ${id}`);
                missingCount++;
            }
        });

        // 14.2 填充加载力值（I39, L39, O39）：1170±10的随机整数
        const loadForces = [];
        for (let i = 0; i < 3; i++) {
            loadForces.push(Math.floor(Math.random() * 21) + 1160); // 1160-1180的随机整数
        }
        const loadForceIds = ['I39', 'L39', 'O39'];
        loadForceIds.forEach((id, index) => {
            const targetInput = document.getElementById(id);
            if (targetInput) {
                targetInput.value = loadForces[index];
                triggerElementEvents(targetInput);
                console.log(`已填充元素 ${id}: ${loadForces[index]}`);
                filledCount++;
            } else {
                console.log(`未找到元素 ${id}`);
                missingCount++;
            }
        });

        // 14.3 计算力的平均值
        const f1Avg = noLoadForces.reduce((sum, val) => sum + val, 0) / noLoadForces.length;
        const f2Avg = loadForces.reduce((sum, val) => sum + val, 0) / loadForces.length;
        console.log(`空载力平均值: ${f1Avg.toFixed(2)}N, 加载力平均值: ${f2Avg.toFixed(2)}N`);

        // 14.4 获取标称惯量值
        const inertiaNominalElement = document.getElementById('X37');
        const inertiaNominal = inertiaNominalElement ? parseFloat(inertiaNominalElement.value) : userInertiaNominal;
        console.log(`标称惯量: ${inertiaNominal}kg`);

        // 14.5 基于标称惯量反推计算时间值
        const k1 = 0.1125; // s/m

        // 固定空载时间平均值和加载时间平均值的比例关系
        const t1AvgBase = 120; // 空载时间平均值基准
        const t2AvgBase = 11.5; // 加载时间平均值基准

        // 计算时间比例
        const timeRatio = t1AvgBase / t2AvgBase;

        // 基于标称惯量反推计算时间值
        // 公式：diwA = k1 * ((f2Avg - f1Avg) * t1 * t2) / (t1 - t2)
        // 反推：t1 - t2 = k1 * ((f2Avg - f1Avg) * t1 * t2) / diwA
        // 代入 t1 = timeRatio * t2
        // 解得：t2 = diwA * (timeRatio - 1) / (k1 * (f2Avg - f1Avg) * timeRatio)
        //       t1 = timeRatio * t2

        const t2Avg = inertiaNominal * (timeRatio - 1) / (k1 * (f2Avg - f1Avg) * timeRatio);
        const t1Avg = timeRatio * t2Avg;

        console.log(`基于标称惯量反推计算的时间平均值: 空载时间=${t1Avg.toFixed(3)}s, 加载时间=${t2Avg.toFixed(3)}s`);

        // 生成空载时间（I38, L38, O38）：围绕t1Avg的随机值，保留3位小数
        const noLoadTimes = [];
        for (let i = 0; i < 3; i++) {
            const variation = (Math.random() - 0.5) * 2; // -1到1的随机变化
            const timeValue = t1Avg + variation;
            noLoadTimes.push(timeValue.toFixed(3));
        }

        // 生成加载时间（I40, L40, O40）：围绕t2Avg的随机值，保留3位小数
        const loadTimes = [];
        for (let i = 0; i < 3; i++) {
            const variation = (Math.random() - 0.5) * 0.5; // -0.25到0.25的随机变化
            const timeValue = t2Avg + variation;
            loadTimes.push(timeValue.toFixed(3));
        }

        // 填充空载时间
        const noLoadTimeIds = ['I38', 'L38', 'O38'];
        noLoadTimeIds.forEach((id, index) => {
            const targetInput = document.getElementById(id);
            if (targetInput) {
                targetInput.value = noLoadTimes[index];
                triggerElementEvents(targetInput);
                console.log(`已填充元素 ${id}: ${noLoadTimes[index]}s`);
                filledCount++;
            } else {
                console.log(`未找到元素 ${id}`);
                missingCount++;
            }
        });

        // 填充加载时间
        const loadTimeIds = ['I40', 'L40', 'O40'];
        loadTimeIds.forEach((id, index) => {
            const targetInput = document.getElementById(id);
            if (targetInput) {
                targetInput.value = loadTimes[index];
                triggerElementEvents(targetInput);
                console.log(`已填充元素 ${id}: ${loadTimes[index]}s`);
                filledCount++;
            } else {
                console.log(`未找到元素 ${id}`);
                missingCount++;
            }
        });

        // 验证计算结果
        const calculatedT1Avg = noLoadTimes.reduce((sum, val) => sum + parseFloat(val), 0) / noLoadTimes.length;
        const calculatedT2Avg = loadTimes.reduce((sum, val) => sum + parseFloat(val), 0) / loadTimes.length;
        const calculatedDiwA = k1 * ((f2Avg - f1Avg) * calculatedT1Avg * calculatedT2Avg) / (calculatedT1Avg - calculatedT2Avg);
        const calculatedError = Math.abs((calculatedDiwA - inertiaNominal) / inertiaNominal * 100);
        console.log(`计算出的基本惯量: ${calculatedDiwA.toFixed(3)}kg, 误差: ${calculatedError.toFixed(2)}%`);

        // 14.6 填充其他元素（如果需要）
        console.log('\n15. 填充其他元素:');
        for (const [id, config] of Object.entries(fillConfig)) {
            if (config.type === 'always_fill') {
                const targetInput = document.getElementById(id);
                if (targetInput) {
                    // 这里可以根据需要添加填充逻辑
                    // 例如：使用随机数或基于其他元素的值
                    console.log(`跳过元素 ${id} 的填充（需要手动填充）`);
                } else {
                    console.log(`未找到元素 ${id}`);
                    missingCount++;
                }
            }
        }

        console.log(`\n自动填充完成！`);
        console.log(`已填充 ${filledCount} 个元素`);
        console.log(`未找到 ${missingCount} 个元素`);
        
        // 显示完成提示
        alert(`自动填充完成！已填充 ${filledCount} 个元素，未找到 ${missingCount} 个元素。`);
    }
})();