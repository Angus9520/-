// ==UserScript==
// @name         底盘测功机脚本
// @namespace    http://tampermonkey.net/
// @version      0.5
// @description  自动填充底盘测功机校准记录数据
// @author       You
// @match        https://jxgzjcym.scboris.com:10443/api.php/Global/templethtml*templet_id=100211*
// @icon         https://www.google.com/s2/favicons?sz=64&domain=scboris.com
// @grant        none
// ==/UserScript==

(function() {
    'use strict';

    // 项目配置系统
    const projects = {
        // 项目1: 底盘测功机校准记录 (templet_id=100211)
        '100211': {
            name: '底盘测功机校准记录',
            description: '自动填充底盘测功机校准记录',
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

        // 显示前5个可编辑元素的信息
        editableElements.forEach((elem, index) => {
            if (index < 5) {
                console.log(`  元素 ${index + 1}: id="${elem.id}", name="${elem.name}", ng-model="${elem.getAttribute('ng-model')}"`);
            }
        });

        if (editableElements.length > 5) {
            console.log(`  ... 还有 ${editableElements.length - 5} 个元素`);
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

        // 创建杠杆比输入框
        if (config.hasLeverageRatio) {
            const leverageContainer = document.createElement('div');
            leverageContainer.style.cssText = `
                display: flex;
                flex-direction: column;
                gap: 5px;
            `;

            const leverageLabel = document.createElement('label');
            leverageLabel.textContent = '杠杆比：';
            leverageLabel.style.cssText = `
                font-size: 14px;
                color: #666;
            `;

            const leverageInput = document.createElement('input');
            leverageInput.type = 'number';
            leverageInput.placeholder = '例如：1';
            leverageInput.step = '0.1';
            leverageInput.id = 'leverageRatioInput';
            // 从localStorage填充数据
            leverageInput.value = savedData.leverageRatio || '';
            leverageInput.style.cssText = `
                padding: 8px;
                border: 1px solid #ddd;
                border-radius: 3px;
                font-size: 14px;
            `;
            // 添加change事件监听器，实时保存数据
            leverageInput.addEventListener('change', function() {
                savedData.leverageRatio = parseFloat(this.value) || '';
                localStorage.setItem('calibrationAutoFillData', JSON.stringify(savedData));
            });

            leverageContainer.appendChild(leverageLabel);
            leverageContainer.appendChild(leverageInput);
            container.appendChild(leverageContainer);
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

        // 创建速度示值误差扩展不确定度输入框
        const speedUncertaintyContainer = document.createElement('div');
        speedUncertaintyContainer.style.cssText = `
            display: flex;
            flex-direction: column;
            gap: 5px;
        `;

        const speedUncertaintyLabel = document.createElement('label');
        speedUncertaintyLabel.textContent = '速度示值误差扩展不确定度 (km/h)：';
        speedUncertaintyLabel.style.cssText = `
            font-size: 14px;
            color: #666;
        `;

        const speedUncertaintyInput = document.createElement('input');
        speedUncertaintyInput.type = 'number';
        speedUncertaintyInput.placeholder = '例如：0.1';
        speedUncertaintyInput.step = '0.01';
        speedUncertaintyInput.id = 'speedUncertaintyInput';
        // 从localStorage填充数据
        speedUncertaintyInput.value = savedData.speedUncertainty || '0.1';
        speedUncertaintyInput.style.cssText = `
            padding: 8px;
            border: 1px solid #ddd;
            border-radius: 3px;
            font-size: 14px;
        `;
        // 添加change事件监听器，实时保存数据
        speedUncertaintyInput.addEventListener('change', function() {
            savedData.speedUncertainty = parseFloat(this.value) || 0.1;
            localStorage.setItem('calibrationAutoFillData', JSON.stringify(savedData));
        });

        speedUncertaintyContainer.appendChild(speedUncertaintyLabel);
        speedUncertaintyContainer.appendChild(speedUncertaintyInput);
        container.appendChild(speedUncertaintyContainer);

        // 创建扭力示值误差扩展不确定度输入框
        const torqueUncertaintyContainer = document.createElement('div');
        torqueUncertaintyContainer.style.cssText = `
            display: flex;
            flex-direction: column;
            gap: 5px;
        `;

        const torqueUncertaintyLabel = document.createElement('label');
        torqueUncertaintyLabel.textContent = '扭力示值误差扩展不确定度 (%)：';
        torqueUncertaintyLabel.style.cssText = `
            font-size: 14px;
            color: #666;
        `;

        const torqueUncertaintyInput = document.createElement('input');
        torqueUncertaintyInput.type = 'number';
        torqueUncertaintyInput.placeholder = '例如：0.9';
        torqueUncertaintyInput.step = '0.1';
        torqueUncertaintyInput.id = 'torqueUncertaintyInput';
        // 从localStorage填充数据
        torqueUncertaintyInput.value = savedData.torqueUncertainty || '0.9';
        torqueUncertaintyInput.style.cssText = `
            padding: 8px;
            border: 1px solid #ddd;
            border-radius: 3px;
            font-size: 14px;
        `;
        // 添加change事件监听器，实时保存数据
        torqueUncertaintyInput.addEventListener('change', function() {
            savedData.torqueUncertainty = parseFloat(this.value) || 0.9;
            localStorage.setItem('calibrationAutoFillData', JSON.stringify(savedData));
        });

        torqueUncertaintyContainer.appendChild(torqueUncertaintyLabel);
        torqueUncertaintyContainer.appendChild(torqueUncertaintyInput);
        container.appendChild(torqueUncertaintyContainer);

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
            loadTimeButton.textContent = '填充加载滑行时间误差';
            loadTimeButton.id = 'manualFillUElementsButton';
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
                    // 执行延迟填充U元素的逻辑
                    delayedFillUElements();
                    alert('填充加载滑行时间误差完成！');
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

        // 定义延迟填充U元素的函数
        function delayedFillUElements() {
            console.log('执行延迟填充U元素...');

            // 检查已填充的数据组数
            let filledGroups = 1;

            // 检查第二组是否有数据（通过检查E43是否有值）
            const group2Indicator = document.getElementById('E43');
            if (group2Indicator && group2Indicator.value.trim() !== '') {
                filledGroups = 2;

                // 检查第三组是否有数据（通过检查E48是否有值）
                const group3Indicator = document.getElementById('E48');
                if (group3Indicator && group3Indicator.value.trim() !== '') {
                    filledGroups = 3;
                }
            }

            console.log(`检测到已填充 ${filledGroups} 组数据`);

            // 读取当前最新的P值（确保计算已完成）
            const pValues = {};
            const pIds = ['P57', 'P58', 'P59', 'P60', 'P63'];

            pIds.forEach(pId => {
                const pElement = document.querySelector(`[ng-bind-html="field.${pId}"]`);
                if (pElement) {
                    pValues[pId] = parseFloat(pElement.textContent);
                    console.log(`读取到${pId}的值: ${pValues[pId]}`);
                } else {
                    console.log(`未找到${pId}元素`);
                }
            });

            // 随机决定所有U57-U60的统一误差符号：1表示正误差，-1表示负误差
            const uErrorSign = Math.random() > 0.5 ? 1 : -1;
            console.log(`决定U57-U63的统一误差符号: ${uErrorSign > 0 ? '正误差' : '负误差'}`);

            // 需要填充的U元素列表
            const uElements = [
                { id: 'U57', pId: 'P57', alwaysFill: true },
                { id: 'U58', pId: 'P58', alwaysFill: true },
                { id: 'U59', pId: 'P59', alwaysFill: false },
                { id: 'U60', pId: 'P60', alwaysFill: false },
                { id: 'U63', pId: 'P63', alwaysFill: false }
            ];

            // 执行填充
            let filledCount = 0;
            let clearedCount = 0;
            let missingCount = 0;

            uElements.forEach(({ id, pId, alwaysFill }) => {
                const targetInput = document.getElementById(id);
                if (targetInput) {
                    // 根据填充的组数决定是否填充当前元素
                    let shouldFill = false;

                    if (filledGroups === 1) {
                        // 只填充两组数据，清除三组数据
                        shouldFill = (id === 'U57' || id === 'U58');
                    } else {
                        // 填充所有五组数据
                        shouldFill = true;
                    }

                    if (shouldFill) {
                        let calculatedValue;

                        if (pValues[pId]) {
                            // 计算误差范围：±1.0%
                            const pValue = pValues[pId];
                            const errorRange = pValue * 0.01;
                            // 生成在误差范围内的随机数，保持统一符号
                            const randomError = Math.random() * errorRange * uErrorSign;
                            calculatedValue = pValue + randomError;
                        } else {
                            // 如果没有对应的P值，使用合理范围内的随机数
                            calculatedValue = Math.random() * 100;
                        }

                        // 格式化数值：保留三位小数
                        const formattedValue = calculatedValue.toFixed(3);

                        // 填充值
                        targetInput.value = formattedValue;
                        triggerElementEvents(targetInput);
                        console.log(`已填充元素 ${id}: ${formattedValue}`);
                        filledCount++;
                    } else {
                        // 清除值
                        targetInput.value = '';
                        triggerElementEvents(targetInput);
                        console.log(`已清除元素 ${id}`);
                        clearedCount++;
                    }
                } else {
                    console.log(`未找到元素 ${id}`);
                    missingCount++;
                }
            });

            console.log(`填充加载滑行时间误差完成！已填充 ${filledCount} 个元素，已清除 ${clearedCount} 个元素`);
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

        // 获取用户输入的滚筒直径、基本惯量标称值、杠杆比和使用砝码
        const rollerDiameterInput = document.getElementById('rollerDiameterInput');
        const inertiaNominalInput = document.getElementById('inertiaNominalInput');
        const leverageRatioInput = document.getElementById('leverageRatioInput');
        const weightUsedInput = document.getElementById('weightUsedInput');

        const userRollerDiameter = rollerDiameterInput ? parseFloat(rollerDiameterInput.value) : 373; // 默认值373mm
        const userInertiaNominal = inertiaNominalInput ? parseFloat(inertiaNominalInput.value) : 1462; // 默认值1462kg
        const userLeverageRatio = leverageRatioInput ? parseFloat(leverageRatioInput.value) : 1; // 默认值1
        const userWeightUsed = weightUsedInput ? parseFloat(weightUsedInput.value) : 50; // 默认值50kg

        console.log(`用户输入的滚筒直径: ${userRollerDiameter}mm`);
        console.log(`用户输入的基本惯量标称值: ${userInertiaNominal}kg`);
        console.log(`用户输入的杠杆比: ${userLeverageRatio}`);
        console.log(`用户输入的使用砝码: ${userWeightUsed}kg`);

        let filledCount = 0;
        let missingCount = 0;

        // 定义所有要填充的元素ID和它们的填充类型
        const fillConfig = {
            'M4': { type: 'diameter', value: userRollerDiameter },
            'M53': { type: 'nominal', value: userInertiaNominal },
            'I7': { type: 'diameter_error' },
            'M7': { type: 'diameter_error' },
            'Q7': { type: 'diameter_error' },
            'I8': { type: 'diameter_error' },
            'M8': { type: 'diameter_error' },
            'Q8': { type: 'diameter_error' },
            'I12': { type: 'radial_jump' },
            'M12': { type: 'radial_jump' },
            'Q12': { type: 'radial_jump' },
            'I13': { type: 'radial_jump' },
            'M13': { type: 'radial_jump' },
            'Q13': { type: 'radial_jump' },
            // 校准点相关元素
            'Q23': { type: 'calibration' },
            'S23': { type: 'calibration' },
            'U23': { type: 'calibration' },
            'Q24': { type: 'calibration' },
            'S24': { type: 'calibration' },
            'U24': { type: 'calibration' },
            'Q25': { type: 'calibration' },
            'S25': { type: 'calibration' },
            'U25': { type: 'calibration' },
            'Q26': { type: 'calibration' },
            'S26': { type: 'calibration' },
            'U26': { type: 'calibration' },
            'Q27': { type: 'calibration' },
            'S27': { type: 'calibration' },
            'U27': { type: 'calibration' },
            'Q28': { type: 'calibration' },
            'S28': { type: 'calibration' },
            'U28': { type: 'calibration' },
            // 只能为0或1的元素
            'A32': { type: 'binary' },
            'H32': { type: 'binary' },
            'O32': { type: 'binary' },
            // M53的正负2.0%以内的元素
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

        // 第一组元素：E38-M42（20个）和Q38-U41（12个）→ 共32个
        // 列：E, I, K, M 行：38-42 → 4×5=20个
        // 列：Q, S, U 行：38-41 → 3×4=12个
        const group1Elements = [
            // E, I, K, M列，行38-42
            'E38', 'I38', 'K38', 'M38',
            'E39', 'I39', 'K39', 'M39',
            'E40', 'I40', 'K40', 'M40',
            'E41', 'I41', 'K41', 'M41',
            'E42', 'I42', 'K42', 'M42',
            // Q, S, U列，行38-41
            'Q38', 'S38', 'U38',
            'Q39', 'S39', 'U39',
            'Q40', 'S40', 'U40',
            'Q41', 'S41', 'U41'
        ];

        // 第二组元素：E43-M47（20个）和Q43-U46（12个）→ 共32个
        const group2Elements = [
            // E, I, K, M列，行43-47
            'E43', 'I43', 'K43', 'M43',
            'E44', 'I44', 'K44', 'M44',
            'E45', 'I45', 'K45', 'M45',
            'E46', 'I46', 'K46', 'M46',
            'E47', 'I47', 'K47', 'M47',
            // Q, S, U列，行43-46
            'Q43', 'S43', 'U43',
            'Q44', 'S44', 'U44',
            'Q45', 'S45', 'U45',
            'Q46', 'S46', 'U46'
        ];

        // 第三组元素：E48-M52（20个）和Q48-U51（12个）→ 共32个
        const group3Elements = [
            // E, I, K, M列，行48-52
            'E48', 'I48', 'K48', 'M48',
            'E49', 'I49', 'K49', 'M49',
            'E50', 'I50', 'K50', 'M50',
            'E51', 'I51', 'K51', 'M51',
            'E52', 'I52', 'K52', 'M52',
            // Q, S, U列，行48-51
            'Q48', 'S48', 'U48',
            'Q49', 'S49', 'U49',
            'Q50', 'S50', 'U50',
            'Q51', 'S51', 'U51'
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

        // 为特定元素设置新的填充类型：砝码质量×杠杆比×9.8的倍数
        // 第一组：E38-E42
        // 第二组：E43-E47
        // 第三组：E48-E52
        const weightMultipleElements = {
            // 第一组
            'E38': { type: 'weight_multiple', multiple: 1 },
            'E39': { type: 'weight_multiple', multiple: 2 },
            'E40': { type: 'weight_multiple', multiple: 3 },
            'E41': { type: 'weight_multiple', multiple: 4 },
            'E42': { type: 'weight_multiple', multiple: 5 },
            // 第二组
            'E43': { type: 'weight_multiple', multiple: 1 },
            'E44': { type: 'weight_multiple', multiple: 2 },
            'E45': { type: 'weight_multiple', multiple: 3 },
            'E46': { type: 'weight_multiple', multiple: 4 },
            'E47': { type: 'weight_multiple', multiple: 5 },
            // 第三组
            'E48': { type: 'weight_multiple', multiple: 1 },
            'E49': { type: 'weight_multiple', multiple: 2 },
            'E50': { type: 'weight_multiple', multiple: 3 },
            'E51': { type: 'weight_multiple', multiple: 4 },
            'E52': { type: 'weight_multiple', multiple: 5 }
        };

        // 将这些特定元素的配置合并到fillConfig中
        Object.assign(fillConfig, weightMultipleElements);

        // 为E38相关元素设置特殊类型：E38的正负0.3%到正负0.6%之间的随机数
        // 第一组：E38-E42, I38-M42, Q38-U42
        // 第二组：E43-E47, I43-M47, Q43-U47
        // 第三组：E48-E52, I48-M52, Q48-U52
        const e38RelatedElements = {
            // 第一组 - E38行
            'I38': { type: 'e38_related', group: 1, row: 'E38', subGroup: 'top' },
            'K38': { type: 'e38_related', group: 1, row: 'E38', subGroup: 'top' },
            'M38': { type: 'e38_related', group: 1, row: 'E38', subGroup: 'top' },
            'Q38': { type: 'e38_related', group: 1, row: 'E38', subGroup: 'bottom' },
            'S38': { type: 'e38_related', group: 1, row: 'E38', subGroup: 'bottom' },
            'U38': { type: 'e38_related', group: 1, row: 'E38', subGroup: 'bottom' },
            // 第一组 - E39行
            'I39': { type: 'e38_related', group: 1, row: 'E39', subGroup: 'top' },
            'K39': { type: 'e38_related', group: 1, row: 'E39', subGroup: 'top' },
            'M39': { type: 'e38_related', group: 1, row: 'E39', subGroup: 'top' },
            'Q39': { type: 'e38_related', group: 1, row: 'E39', subGroup: 'bottom' },
            'S39': { type: 'e38_related', group: 1, row: 'E39', subGroup: 'bottom' },
            'U39': { type: 'e38_related', group: 1, row: 'E39', subGroup: 'bottom' },
            // 第一组 - E40行
            'I40': { type: 'e38_related', group: 1, row: 'E40', subGroup: 'top' },
            'K40': { type: 'e38_related', group: 1, row: 'E40', subGroup: 'top' },
            'M40': { type: 'e38_related', group: 1, row: 'E40', subGroup: 'top' },
            'Q40': { type: 'e38_related', group: 1, row: 'E40', subGroup: 'bottom' },
            'S40': { type: 'e38_related', group: 1, row: 'E40', subGroup: 'bottom' },
            'U40': { type: 'e38_related', group: 1, row: 'E40', subGroup: 'bottom' },
            // 第一组 - E41行
            'I41': { type: 'e38_related', group: 1, row: 'E41', subGroup: 'top' },
            'K41': { type: 'e38_related', group: 1, row: 'E41', subGroup: 'top' },
            'M41': { type: 'e38_related', group: 1, row: 'E41', subGroup: 'top' },
            'Q41': { type: 'e38_related', group: 1, row: 'E41', subGroup: 'bottom' },
            'S41': { type: 'e38_related', group: 1, row: 'E41', subGroup: 'bottom' },
            'U41': { type: 'e38_related', group: 1, row: 'E41', subGroup: 'bottom' },
            // 第一组 - E42行
            'I42': { type: 'e38_related', group: 1, row: 'E42', subGroup: 'top' },
            'K42': { type: 'e38_related', group: 1, row: 'E42', subGroup: 'top' },
            'M42': { type: 'e38_related', group: 1, row: 'E42', subGroup: 'top' },
            // 第二组 - E43行
            'I43': { type: 'e38_related', group: 2, row: 'E43', subGroup: 'top' },
            'K43': { type: 'e38_related', group: 2, row: 'E43', subGroup: 'top' },
            'M43': { type: 'e38_related', group: 2, row: 'E43', subGroup: 'top' },
            'Q43': { type: 'e38_related', group: 2, row: 'E43', subGroup: 'bottom' },
            'S43': { type: 'e38_related', group: 2, row: 'E43', subGroup: 'bottom' },
            'U43': { type: 'e38_related', group: 2, row: 'E43', subGroup: 'bottom' },
            // 第二组 - E44行
            'I44': { type: 'e38_related', group: 2, row: 'E44', subGroup: 'top' },
            'K44': { type: 'e38_related', group: 2, row: 'E44', subGroup: 'top' },
            'M44': { type: 'e38_related', group: 2, row: 'E44', subGroup: 'top' },
            'Q44': { type: 'e38_related', group: 2, row: 'E44', subGroup: 'bottom' },
            'S44': { type: 'e38_related', group: 2, row: 'E44', subGroup: 'bottom' },
            'U44': { type: 'e38_related', group: 2, row: 'E44', subGroup: 'bottom' },
            // 第二组 - E45行
            'I45': { type: 'e38_related', group: 2, row: 'E45', subGroup: 'top' },
            'K45': { type: 'e38_related', group: 2, row: 'E45', subGroup: 'top' },
            'M45': { type: 'e38_related', group: 2, row: 'E45', subGroup: 'top' },
            'Q45': { type: 'e38_related', group: 2, row: 'E45', subGroup: 'bottom' },
            'S45': { type: 'e38_related', group: 2, row: 'E45', subGroup: 'bottom' },
            'U45': { type: 'e38_related', group: 2, row: 'E45', subGroup: 'bottom' },
            // 第二组 - E46行
            'I46': { type: 'e38_related', group: 2, row: 'E46', subGroup: 'top' },
            'K46': { type: 'e38_related', group: 2, row: 'E46', subGroup: 'top' },
            'M46': { type: 'e38_related', group: 2, row: 'E46', subGroup: 'top' },
            'Q46': { type: 'e38_related', group: 2, row: 'E46', subGroup: 'bottom' },
            'S46': { type: 'e38_related', group: 2, row: 'E46', subGroup: 'bottom' },
            'U46': { type: 'e38_related', group: 2, row: 'E46', subGroup: 'bottom' },
            // 第二组 - E47行
            'I47': { type: 'e38_related', group: 2, row: 'E47', subGroup: 'top' },
            'K47': { type: 'e38_related', group: 2, row: 'E47', subGroup: 'top' },
            'M47': { type: 'e38_related', group: 2, row: 'E47', subGroup: 'top' },
            // 第三组 - E48行
            'I48': { type: 'e38_related', group: 3, row: 'E48', subGroup: 'top' },
            'K48': { type: 'e38_related', group: 3, row: 'E48', subGroup: 'top' },
            'M48': { type: 'e38_related', group: 3, row: 'E48', subGroup: 'top' },
            'Q48': { type: 'e38_related', group: 3, row: 'E48', subGroup: 'bottom' },
            'S48': { type: 'e38_related', group: 3, row: 'E48', subGroup: 'bottom' },
            'U48': { type: 'e38_related', group: 3, row: 'E48', subGroup: 'bottom' },
            // 第三组 - E49行
            'I49': { type: 'e38_related', group: 3, row: 'E49', subGroup: 'top' },
            'K49': { type: 'e38_related', group: 3, row: 'E49', subGroup: 'top' },
            'M49': { type: 'e38_related', group: 3, row: 'E49', subGroup: 'top' },
            'Q49': { type: 'e38_related', group: 3, row: 'E49', subGroup: 'bottom' },
            'S49': { type: 'e38_related', group: 3, row: 'E49', subGroup: 'bottom' },
            'U49': { type: 'e38_related', group: 3, row: 'E49', subGroup: 'bottom' },
            // 第三组 - E50行
            'I50': { type: 'e38_related', group: 3, row: 'E50', subGroup: 'top' },
            'K50': { type: 'e38_related', group: 3, row: 'E50', subGroup: 'top' },
            'M50': { type: 'e38_related', group: 3, row: 'E50', subGroup: 'top' },
            'Q50': { type: 'e38_related', group: 3, row: 'E50', subGroup: 'bottom' },
            'S50': { type: 'e38_related', group: 3, row: 'E50', subGroup: 'bottom' },
            'U50': { type: 'e38_related', group: 3, row: 'E50', subGroup: 'bottom' },
            // 第三组 - E51行
            'I51': { type: 'e38_related', group: 3, row: 'E51', subGroup: 'top' },
            'K51': { type: 'e38_related', group: 3, row: 'E51', subGroup: 'top' },
            'M51': { type: 'e38_related', group: 3, row: 'E51', subGroup: 'top' },
            'Q51': { type: 'e38_related', group: 3, row: 'E51', subGroup: 'bottom' },
            'S51': { type: 'e38_related', group: 3, row: 'E51', subGroup: 'bottom' },
            'U51': { type: 'e38_related', group: 3, row: 'E51', subGroup: 'bottom' },
            // 第三组 - E52行
            'I52': { type: 'e38_related', group: 3, row: 'E52', subGroup: 'top' },
            'K52': { type: 'e38_related', group: 3, row: 'E52', subGroup: 'top' },
            'M52': { type: 'e38_related', group: 3, row: 'E52', subGroup: 'top' }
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
        const fullGroup2Elements = [
            // 第二组元素：E43-M47（20个）和Q43-U46（12个）→ 共32个
            // E, I, K, M列，行43-47
            'E43', 'I43', 'K43', 'M43',
            'E44', 'I44', 'K44', 'M44',
            'E45', 'I45', 'K45', 'M45',
            'E46', 'I46', 'K46', 'M46',
            'E47', 'I47', 'K47', 'M47',
            // Q, S, U列，行43-46
            'Q43', 'S43', 'U43',
            'Q44', 'S44', 'U44',
            'Q45', 'S45', 'U45',
            'Q46', 'S46', 'U46'
        ];

        const fullGroup3Elements = [
            // 第三组元素：E48-M52（20个）和Q48-U51（12个）→ 共32个
            // E, I, K, M列，行48-52
            'E48', 'I48', 'K48', 'M48',
            'E49', 'I49', 'K49', 'M49',
            'E50', 'I50', 'K50', 'M50',
            'E51', 'I51', 'K51', 'M51',
            'E52', 'I52', 'K52', 'M52',
            // Q, S, U列，行48-51
            'Q48', 'S48', 'U48',
            'Q49', 'S49', 'U49',
            'Q50', 'S50', 'U50',
            'Q51', 'S51', 'U51'
        ];

        // 清空逻辑：根据groups参数清空不需要的组
        if (groups < 3) {
            // 清空第3组数据
            fullGroup3Elements.forEach(id => {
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
            fullGroup2Elements.forEach(id => {
                const targetInput = document.getElementById(id);
                if (targetInput) {
                    targetInput.value = '';
                    triggerElementEvents(targetInput);
                    console.log(`已清空元素 ${id}`);
                }
            });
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

        // 获取M4的实际值（可能是用户输入的，也可能是默认值）
        const m4Element = document.getElementById('M4');
        const m4Value = m4Element ? parseFloat(m4Element.value) : userRollerDiameter;
        console.log(`使用M4值: ${m4Value}mm 生成误差范围内的数值`);

        // 计算误差范围
        const errorRange = m4Value * 0.005; // ±0.5%
        const minValue = m4Value - errorRange;
        const maxValue = m4Value + errorRange;
        console.log(`误差范围: ±${errorRange.toFixed(4)}mm (${minValue.toFixed(4)} - ${maxValue.toFixed(4)})`);

        // 生成并填充每个目标元素
        for (const [id, config] of Object.entries(fillConfig)) {
            if (config.type === 'diameter_error') {
                const targetInput = document.getElementById(id);
                if (targetInput) {
                    // 生成在误差范围内的随机数
                    let randomValue = minValue + Math.random() * (maxValue - minValue);

                    // 转换为0.02的倍数（分度值为0.02）
                    randomValue = Math.round(randomValue / 0.02) * 0.02;

                    // 保留两位小数
                    const finalValue = randomValue.toFixed(2);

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

        // 6. 填充M53相关元素：M53的正负2.0%以内的随机数
        console.log('\n6. 填充M53相关元素:');

        // 获取M53的实际值（可能是用户输入的，也可能是默认值）
        const m53Element = document.getElementById('M53');
        const m53Value = m53Element ? parseFloat(m53Element.value) : userInertiaNominal;
        console.log(`使用M53值: ${m53Value} 生成±2.0%范围内的数值`);

        // 计算误差范围
        const m53ErrorRange = m53Value * 0.02; // ±2.0%
        const m53MinValue = m53Value - m53ErrorRange;
        const m53MaxValue = m53Value + m53ErrorRange;
        console.log(`误差范围: ±${m53ErrorRange.toFixed(2)} (${m53MinValue.toFixed(2)} - ${m53MaxValue.toFixed(2)})`);

        // 为每个m53_related类型的元素生成数值
        for (const [id, config] of Object.entries(fillConfig)) {
            if (config.type === 'm53_related') {
                const targetInput = document.getElementById(id);
                if (targetInput) {
                    // 生成在误差范围内的随机数
                    const randomValue = m53MinValue + Math.random() * (m53MaxValue - m53MinValue);

                    // 不保留小数，直接取整
                    const finalValue = Math.round(randomValue);

                    // 填充值
                    targetInput.value = finalValue;
                    triggerElementEvents(targetInput);
                    console.log(`已填充元素 ${id}: ${finalValue}`);
                    filledCount++;
                } else {
                    console.log(`未找到元素 ${id}`);
                    missingCount++;
                }
            }
        }

        // 7. U57-U63元素填充：现在通过控制面板中的独立按钮处理
        console.log('\n7. U57-U63元素填充：');
        console.log('请使用控制面板中的"填充加载滑行时间误差"按钮手动填充这些元素');
        console.log('请确保已保存并重新进入编辑模式，否则可能无法正确填充数据');
        console.log('填充将根据最新计算的P值进行，保持统一误差符号');

        // 8. 填充砝码质量×杠杆比×9.8倍数的元素
        console.log('\n8. 填充砝码质量×杠杆比×9.8倍数的元素:');

        // 计算基础值：砝码质量×杠杆比×9.8
        const baseWeightValue = userWeightUsed * userLeverageRatio * 9.8;
        console.log(`基础值计算: 砝码质量(${userWeightUsed}kg) × 杠杆比(${userLeverageRatio}) × 9.8 = ${baseWeightValue.toFixed(2)}N`);

        // 为每个weight_multiple类型的元素生成数值
        for (const [id, config] of Object.entries(fillConfig)) {
            if (config.type === 'weight_multiple') {
                // 根据元素ID判断它属于哪一组
                let elementGroup = 0;
                if (id.startsWith('E38') || id.startsWith('E39') || id.startsWith('E40') || id.startsWith('E41') || id.startsWith('E42')) {
                    elementGroup = 1;
                } else if (id.startsWith('E43') || id.startsWith('E44') || id.startsWith('E45') || id.startsWith('E46') || id.startsWith('E47')) {
                    elementGroup = 2;
                } else if (id.startsWith('E48') || id.startsWith('E49') || id.startsWith('E50') || id.startsWith('E51') || id.startsWith('E52')) {
                    elementGroup = 3;
                }

                // 根据groups参数决定是否填充
                if (elementGroup <= groups) {
                    const targetInput = document.getElementById(id);
                    if (targetInput) {
                        // 计算元素值：基础值×倍数
                        const elementValue = baseWeightValue * config.multiple;

                        // 不保留小数，直接取整
                        const finalValue = Math.round(elementValue);

                        // 填充值
                        targetInput.value = finalValue;
                        triggerElementEvents(targetInput);
                        console.log(`已填充元素 ${id}: ${finalValue}N (倍数: ${config.multiple}, 组: ${elementGroup})`);
                        filledCount++;
                    } else {
                        console.log(`未找到元素 ${id}`);
                        missingCount++;
                    }
                } else {
                    console.log(`跳过元素 ${id}: weight_multiple (组: ${elementGroup}，不在填充范围内，填充组数: ${groups})`);
                }
            }
        }

        // 9. 填充E38相关元素：E38的正负0.3%到正负0.6%之间的随机数
        console.log('\n9. 填充E38相关元素:');

        // 随机决定所有被填充行的统一示值误差符号：1表示正误差，-1表示负误差
        // 这个符号将用于所有被填充数据的行
        const globalErrorSign = Math.random() > 0.5 ? 1 : -1;
        console.log(`决定全局示值误差符号: ${globalErrorSign > 0 ? '正误差' : '负误差'}`);

        // 处理每个组的E38相关元素
        for (let currentGroup = 1; currentGroup <= 3; currentGroup++) {
            // 如果当前组不在填充范围内，跳过
            if (currentGroup > groups) {
                continue;
            }

            // 获取当前组的所有行ID
            const groupRowIds = currentGroup === 1 ?
                               ['E38', 'E39', 'E40', 'E41', 'E42'] :
                               currentGroup === 2 ?
                               ['E43', 'E44', 'E45', 'E46', 'E47'] :
                               ['E48', 'E49', 'E50', 'E51', 'E52'];

            console.log(`\n处理组${currentGroup}的E38相关元素，包含行: ${groupRowIds.join(', ')}`);

            // 存储每行的主元素值和平均值信息
            const rowInfo = [];

            // 首先获取所有主元素的值
            for (const rowId of groupRowIds) {
                const rowElement = document.getElementById(rowId);
                if (!rowElement) {
                    console.log(`未找到元素 ${rowId}，跳过当前行的E38相关元素填充`);
                    continue;
                }

                const rowValue = parseFloat(rowElement.value);
                if (isNaN(rowValue)) {
                    console.log(`元素 ${rowId} 的值不是有效数字，跳过当前行的E38相关元素填充`);
                    continue;
                }

                rowInfo.push({ rowId, rowValue });
            }

            // 处理每行的E38相关元素
            for (const { rowId, rowValue } of rowInfo) {
                console.log(`\n处理行${rowId}的E38相关元素，主元素值: ${rowValue}`);

                // 计算误差范围
                const minErrorPercent = -0.6; // 负0.6%
                const maxErrorPercent = 0.6;  // 正0.6%
                const minValue = rowValue * (1 + minErrorPercent / 100);
                const maxValue = rowValue * (1 + maxErrorPercent / 100);
                console.log(`误差范围: ${minErrorPercent}% 到 ${maxErrorPercent}%`);
                console.log(`数值范围: ${minValue.toFixed(4)} 到 ${maxValue.toFixed(4)}`);

                // 获取当前行的所有E38相关元素
                const currentRowElements = [];
                for (const [id, config] of Object.entries(fillConfig)) {
                    if (config.type === 'e38_related' && config.group === currentGroup && config.row === rowId) {
                        currentRowElements.push({ id, config });
                    }
                }

                // 将元素分为上下两个子组
                const topElements = currentRowElements.filter(item => item.config.subGroup === 'top');
                const bottomElements = currentRowElements.filter(item => item.config.subGroup === 'bottom');

                // 生成符合条件的随机数
                let topValues = [];
                let bottomValues = [];
                let maxMinDiffRatio = Infinity;
                let topAvg = 0;
                let bottomAvg = 0;
                let avgDiffPercent = Infinity;
                let success = false;

                // 随机决定所有被填充行的统一示值误差符号：1表示正误差，-1表示负误差
                // 这个符号将用于所有被填充数据的行
                const globalErrorSign = Math.random() > 0.5 ? 1 : -1;
                console.log(`决定全局示值误差符号: ${globalErrorSign > 0 ? '正误差' : '负误差'}`);

                // 优化：使用更严格的随机数生成策略，确保示值重复性≤0.5%且所有误差同号
                // 最多尝试200次生成符合条件的数值
                for (let attempt = 0; attempt < 200; attempt++) {
                    // 生成一个基准误差百分比，在-0.45%到0.45%之间，但保持统一符号
                    let baseErrorPercent;
                    if (globalErrorSign > 0) {
                        // 正误差：0.3%到0.5%之间
                        baseErrorPercent = Math.random() * 0.2 + 0.3;
                    } else {
                        // 负误差：-0.5%到-0.3%之间
                        baseErrorPercent = -(Math.random() * 0.2 + 0.3);
                    }

                    // 生成top组的随机数 - 围绕基准误差百分比波动±0.05%，保持同号
                    topValues = topElements.map(() => {
                        const errorPercent = baseErrorPercent + (Math.random() * 0.1 - 0.05);
                        // 确保误差同号且在±0.6%范围内
                        const clampedError = globalErrorSign > 0 ?
                                           Math.max(0.3, Math.min(0.6, errorPercent)) :
                                           Math.max(-0.6, Math.min(-0.3, errorPercent));
                        return rowValue * (1 + clampedError / 100);
                    });

                    // 生成bottom组的随机数 - 围绕基准误差百分比波动±0.05%，保持同号，但整体偏低
                    bottomValues = bottomElements.map(() => {
                        // 生成比top组稍低的误差百分比，确保bottom平均值更低，但保持同号
                        const errorPercent = baseErrorPercent + (Math.random() * 0.08 - 0.07);
                        // 确保误差同号且在±0.6%范围内
                        const clampedError = globalErrorSign > 0 ?
                                           Math.max(0.3, Math.min(0.6, errorPercent)) :
                                           Math.max(-0.6, Math.min(-0.3, errorPercent));
                        return rowValue * (1 + clampedError / 100);
                    });

                    // 计算所有六个数的最大值和最小值
                    const allValues = [...topValues, ...bottomValues];
                    const maxAll = Math.max(...allValues);
                    const minAll = Math.min(...allValues);
                    maxMinDiffRatio = (maxAll - minAll) / rowValue * 100;

                    // 计算top组和bottom组的平均值
                    topAvg = topValues.reduce((sum, val) => sum + val, 0) / topValues.length;
                    bottomAvg = bottomValues.reduce((sum, val) => sum + val, 0) / bottomValues.length;

                    // 计算top平均值与bottom平均值的差值百分比
                    avgDiffPercent = (topAvg - bottomAvg) / rowValue * 100;

                    // 计算示值误差：平均值减去主元素值再除主元素值
                    const topErrorPercent = ((topAvg - rowValue) / rowValue) * 100;
                    const bottomErrorPercent = ((bottomAvg - rowValue) / rowValue) * 100;

                    // 检查示值误差符号是否统一
                    const topSign = Math.sign(topErrorPercent);
                    const bottomSign = Math.sign(bottomErrorPercent);
                    const signsUnified = (topSign === globalErrorSign || (topSign === 0 && globalErrorSign > 0)) &&
                                       (bottomSign === globalErrorSign || (bottomSign === 0 && globalErrorSign < 0));

                    // 检查是否满足所有条件，重点确保示值重复性≤0.5%且误差同号
                    if (
                        maxMinDiffRatio <= 0.5 && // 严格控制示值重复性在0.5%以内
                        avgDiffPercent > 0 &&      // top平均值大于bottom平均值
                        avgDiffPercent <= 0.6 &&     // top平均值与bottom平均值的差值不超过0.6%
                        signsUnified                // 所有示值误差符号统一
                    ) {
                        console.log(`尝试${attempt+1}成功生成符合条件的数值`);
                        console.log(`最大值与最小值的差值百分比: ${maxMinDiffRatio.toFixed(4)}%`);
                        console.log(`top组平均值: ${topAvg.toFixed(4)}, bottom组平均值: ${bottomAvg.toFixed(4)}`);
                        console.log(`平均值差值百分比: ${avgDiffPercent.toFixed(4)}%`);
                        console.log(`top示值误差: ${topErrorPercent.toFixed(4)}%, bottom示值误差: ${bottomErrorPercent.toFixed(4)}%`);
                        success = true;
                        break;
                    }
                }

                // 如果经过多次尝试仍未生成符合条件的数值，使用更保守的策略，确保误差同号
                if (!success) {
                    console.log(`经过200次尝试仍未生成完全符合条件的数值，使用保守策略`);

                    // 保守策略：生成非常集中的随机数，确保示值重复性≤0.5%且所有误差同号
                    let baseErrorPercent;
                    if (globalErrorSign > 0) {
                        // 正误差：0.3%到0.4%之间
                        baseErrorPercent = Math.random() * 0.1 + 0.3;
                    } else {
                        // 负误差：-0.4%到-0.3%之间
                        baseErrorPercent = -(Math.random() * 0.1 + 0.3);
                    }

                    // 生成top组的随机数 - 非常集中的波动，保持同号
                    topValues = topElements.map(() => {
                        const errorPercent = baseErrorPercent + (Math.random() * 0.06 - 0.03);
                        // 确保误差同号
                        const clampedError = globalErrorSign > 0 ?
                                           Math.max(0.3, Math.min(0.6, errorPercent)) :
                                           Math.max(-0.6, Math.min(-0.3, errorPercent));
                        return rowValue * (1 + clampedError / 100);
                    });

                    // 生成bottom组的随机数 - 非常集中的波动，保持同号，但整体偏低
                    bottomValues = bottomElements.map(() => {
                        const errorPercent = baseErrorPercent + (Math.random() * 0.06 - 0.05);
                        // 确保误差同号
                        const clampedError = globalErrorSign > 0 ?
                                           Math.max(0.3, Math.min(0.6, errorPercent)) :
                                           Math.max(-0.6, Math.min(-0.3, errorPercent));
                        return rowValue * (1 + clampedError / 100);
                    });

                    // 重新计算统计值
                    const allValues = [...topValues, ...bottomValues];
                    const maxAll = Math.max(...allValues);
                    const minAll = Math.min(...allValues);
                    maxMinDiffRatio = (maxAll - minAll) / rowValue * 100;

                    topAvg = topValues.reduce((sum, val) => sum + val, 0) / topValues.length;
                    bottomAvg = bottomValues.reduce((sum, val) => sum + val, 0) / bottomValues.length;
                    avgDiffPercent = (topAvg - bottomAvg) / rowValue * 100;

                    // 计算示值误差
                    const topErrorPercent = ((topAvg - rowValue) / rowValue) * 100;
                    const bottomErrorPercent = ((bottomAvg - rowValue) / rowValue) * 100;

                    console.log(`保守策略生成的数值：`);
                    console.log(`最大值与最小值的差值百分比: ${maxMinDiffRatio.toFixed(4)}%`);
                    console.log(`top组平均值: ${topAvg.toFixed(4)}, bottom组平均值: ${bottomAvg.toFixed(4)}`);
                    console.log(`平均值差值百分比: ${avgDiffPercent.toFixed(4)}%`);
                    console.log(`top示值误差: ${topErrorPercent.toFixed(4)}%, bottom示值误差: ${bottomErrorPercent.toFixed(4)}%`);
                }

                // 更新行信息，存储当前行的平均值
                const rowIndex = rowInfo.findIndex(item => item.rowId === rowId);
                if (rowIndex !== -1) {
                    rowInfo[rowIndex].topAvg = topAvg;
                    rowInfo[rowIndex].bottomAvg = bottomAvg;
                    rowInfo[rowIndex].topValues = topValues;
                    rowInfo[rowIndex].bottomValues = bottomValues;
                    rowInfo[rowIndex].topElements = topElements;
                    rowInfo[rowIndex].bottomElements = bottomElements;
                }
            }

            // 填充所有行的元素值
            for (const rowData of rowInfo) {
                const { rowId, topValues, bottomValues, topElements, bottomElements } = rowData;

                // 填充top组元素
                if (topElements && topValues) {
                    topElements.forEach((element, index) => {
                        const targetInput = document.getElementById(element.id);
                        if (targetInput) {
                            // 不保留小数，直接取整
                            const finalValue = Math.round(topValues[index]);
                            targetInput.value = finalValue;
                            triggerElementEvents(targetInput);
                            console.log(`已填充元素 ${element.id}: ${finalValue} (行${rowId} top)`);
                            filledCount++;
                        } else {
                            console.log(`未找到元素 ${element.id}`);
                            missingCount++;
                        }
                    });
                }

                // 填充bottom组元素
                if (bottomElements && bottomValues) {
                    bottomElements.forEach((element, index) => {
                        const targetInput = document.getElementById(element.id);
                        if (targetInput) {
                            // 不保留小数，直接取整
                            const finalValue = Math.round(bottomValues[index]);
                            targetInput.value = finalValue;
                            triggerElementEvents(targetInput);
                            console.log(`已填充元素 ${element.id}: ${finalValue} (行${rowId} bottom)`);
                            filledCount++;
                        } else {
                            console.log(`未找到元素 ${element.id}`);
                            missingCount++;
                        }
                    });
                }
            }
        }

        // 10. 填充K64单元格：速度和扭力示值误差的扩展不确定度
        console.log('\n10. 填充K64单元格：速度和扭力示值误差的扩展不确定度');

        // 获取用户输入的扩展不确定度值
        const speedUncertaintyInput = document.getElementById('speedUncertaintyInput');
        const torqueUncertaintyInput = document.getElementById('torqueUncertaintyInput');

        const speedUncertainty = speedUncertaintyInput ? parseFloat(speedUncertaintyInput.value) || 0.1 : 0.1;
        const torqueUncertainty = torqueUncertaintyInput ? parseFloat(torqueUncertaintyInput.value) || 0.9 : 0.9;

        console.log(`速度示值误差扩展不确定度: ${speedUncertainty} km/h`);
        console.log(`扭力示值误差扩展不确定度: ${torqueUncertainty}%`);

        // 构建K64单元格的内容
        const k64Content = `①速度示值误差校准结果的扩展不确定度为：<i>U</i>=${speedUncertainty}km/h,<i>k</i>=2;<br>②扭力示值误差校准结果的扩展不确定度为：<i>U</i><sub>rel</sub>=${torqueUncertainty}%,<i>k</i>=2`;

        // 填充K64单元格
        const k64Element = document.getElementById('K64');
        if (k64Element) {
            k64Element.value = k64Content;
            triggerElementEvents(k64Element);
            console.log('已填充K64单元格');
            filledCount++;
        } else {
            console.log('未找到K64元素');
            missingCount++;
        }

        console.log(`\n数据填充完成！`);
        console.log(`已填充: ${filledCount} 个单元格, 未找到: ${missingCount} 个单元格`);

        // 显示完成提示
        alert(`数据填充完成！已填充 ${filledCount} 个单元格。`);
    }
})();
