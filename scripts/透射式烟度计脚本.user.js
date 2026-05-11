// ==UserScript==
// @name         透射式烟度计脚本
// @namespace    http://tampermonkey.net/
// @version      0.1
// @description  自动填充透射式烟度计检定记录数据
// @author       You
// @match        https://jxgzjcym.scboris.com:10443/api.php/Global/templethtml*templet_id=100053*
// @icon         https://www.google.com/s2/favicons?sz=64&domain=scboris.com
// @grant        none
// ==/UserScript==

(function() {
    'use strict';

    // 项目配置系统
    const projects = {
        // 项目1: 透射式烟度计检定记录 (templet_id=100053)
        '100053': {
            name: '透射式烟度计检定记录',
            description: '自动填充透射式烟度计检定记录',
            config: {
                hasStandardValues: true,
                buttonConfig: [
                    { text: '填充数据', color: '#4CAF50', groups: 1 }
                ]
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

        // 显示前10个可编辑元素的信息
        editableElements.forEach((elem, index) => {
            if (index < 10) {
                console.log(`  元素 ${index + 1}: id="${elem.id}", name="${elem.name}", ng-model="${elem.getAttribute('ng-model')}"`);
            }
        });

        if (editableElements.length > 10) {
            console.log(`  ... 还有 ${editableElements.length - 10} 个元素`);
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
        const savedData = JSON.parse(localStorage.getItem('smokeMeterAutoFillData') || '{}');

        // 获取当前项目配置
        const config = project.config;

        // 根据配置创建标准值输入框
        if (config.hasStandardValues) {
            // 第一个标准值输入框
            const standardValue1Container = document.createElement('div');
            standardValue1Container.style.cssText = `
                display: flex;
                flex-direction: column;
                gap: 5px;
            `;

            const standardValue1Label = document.createElement('label');
            standardValue1Label.textContent = '吸收比标准值 1 (%)：';
            standardValue1Label.style.cssText = `
                font-size: 14px;
                color: #666;
            `;

            const standardValue1Input = document.createElement('input');
            standardValue1Input.type = 'number';
            standardValue1Input.placeholder = '例如：74.0';
            standardValue1Input.step = '0.1';
            standardValue1Input.id = 'standardValue1Input';
            // 从localStorage填充数据
            standardValue1Input.value = savedData.standardValue1 || '74.0';
            standardValue1Input.style.cssText = `
                padding: 8px;
                border: 1px solid #ddd;
                border-radius: 3px;
                font-size: 14px;
            `;
            // 添加change事件监听器，实时保存数据
            standardValue1Input.addEventListener('change', function() {
                savedData.standardValue1 = parseFloat(this.value) || 74.0;
                localStorage.setItem('smokeMeterAutoFillData', JSON.stringify(savedData));
            });

            standardValue1Container.appendChild(standardValue1Label);
            standardValue1Container.appendChild(standardValue1Input);
            container.appendChild(standardValue1Container);

            // 第二个标准值输入框
            const standardValue2Container = document.createElement('div');
            standardValue2Container.style.cssText = `
                display: flex;
                flex-direction: column;
                gap: 5px;
            `;

            const standardValue2Label = document.createElement('label');
            standardValue2Label.textContent = '吸收比标准值 2 (%)：';
            standardValue2Label.style.cssText = `
                font-size: 14px;
                color: #666;
            `;

            const standardValue2Input = document.createElement('input');
            standardValue2Input.type = 'number';
            standardValue2Input.placeholder = '例如：39.2';
            standardValue2Input.step = '0.1';
            standardValue2Input.id = 'standardValue2Input';
            // 从localStorage填充数据
            standardValue2Input.value = savedData.standardValue2 || '39.2';
            standardValue2Input.style.cssText = `
                padding: 8px;
                border: 1px solid #ddd;
                border-radius: 3px;
                font-size: 14px;
            `;
            // 添加change事件监听器，实时保存数据
            standardValue2Input.addEventListener('change', function() {
                savedData.standardValue2 = parseFloat(this.value) || 39.2;
                localStorage.setItem('smokeMeterAutoFillData', JSON.stringify(savedData));
            });

            standardValue2Container.appendChild(standardValue2Label);
            standardValue2Container.appendChild(standardValue2Input);
            container.appendChild(standardValue2Container);

            // 第三个标准值输入框
            const standardValue3Container = document.createElement('div');
            standardValue3Container.style.cssText = `
                display: flex;
                flex-direction: column;
                gap: 5px;
            `;

            const standardValue3Label = document.createElement('label');
            standardValue3Label.textContent = '吸收比标准值 3 (%)：';
            standardValue3Label.style.cssText = `
                font-size: 14px;
                color: #666;
            `;

            const standardValue3Input = document.createElement('input');
            standardValue3Input.type = 'number';
            standardValue3Input.placeholder = '例如：25.5';
            standardValue3Input.step = '0.1';
            standardValue3Input.id = 'standardValue3Input';
            // 从localStorage填充数据
            standardValue3Input.value = savedData.standardValue3 || '25.5';
            standardValue3Input.style.cssText = `
                padding: 8px;
                border: 1px solid #ddd;
                border-radius: 3px;
                font-size: 14px;
            `;
            // 添加change事件监听器，实时保存数据
            standardValue3Input.addEventListener('change', function() {
                savedData.standardValue3 = parseFloat(this.value) || 25.5;
                localStorage.setItem('smokeMeterAutoFillData', JSON.stringify(savedData));
            });

            standardValue3Container.appendChild(standardValue3Label);
            standardValue3Container.appendChild(standardValue3Input);
            container.appendChild(standardValue3Container);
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
                if (confirm(`确定要自动填充检定数据吗？这将覆盖指定单元格的内容。`)) {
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

        container.appendChild(buttonsContainer);

        // 将容器添加到页面
        document.body.appendChild(container);
        console.log('自动填充控制面板已添加到页面');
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
    function autoFillData(groups = 1) {
        console.log(`开始自动填充数据... 填充组数: ${groups}`);

        // 获取用户输入的标准值
        const standardValue1Input = document.getElementById('standardValue1Input');
        const standardValue2Input = document.getElementById('standardValue2Input');
        const standardValue3Input = document.getElementById('standardValue3Input');

        const standardValue1 = standardValue1Input ? parseFloat(standardValue1Input.value) || 74.0 : 74.0;
        const standardValue2 = standardValue2Input ? parseFloat(standardValue2Input.value) || 39.2 : 39.2;
        const standardValue3 = standardValue3Input ? parseFloat(standardValue3Input.value) || 25.5 : 25.5;

        console.log(`用户输入的标准值1: ${standardValue1}%`);
        console.log(`用户输入的标准值2: ${standardValue2}%`);
        console.log(`用户输入的标准值3: ${standardValue3}%`);

        let filledCount = 0;
        let missingCount = 0;

        // 定义要填充的元素ID和它们的填充类型
        const fillConfig = {
            // 标准值输入框
            'C5': { type: 'standard', value: standardValue1 },
            'C6': { type: 'standard', value: standardValue2 },
            'C7': { type: 'standard', value: standardValue3 },
            // 示值输入框 - 第一行
            'E5': { type: 'reading', standard: standardValue1 },
            'H5': { type: 'reading', standard: standardValue1 },
            'K5': { type: 'reading', standard: standardValue1 },
            // 示值输入框 - 第二行
            'E6': { type: 'reading', standard: standardValue2 },
            'H6': { type: 'reading', standard: standardValue2 },
            'K6': { type: 'reading', standard: standardValue2 },
            // 示值输入框 - 第三行
            'E7': { type: 'reading', standard: standardValue3 },
            'H7': { type: 'reading', standard: standardValue3 },
            'K7': { type: 'reading', standard: standardValue3 },
            // 示值重复性输入框（使用标准值2）
            'E9': { type: 'reading', standard: standardValue2 },
            'H9': { type: 'reading', standard: standardValue2 },
            'K9': { type: 'reading', standard: standardValue2 },
            'M9': { type: 'reading', standard: standardValue2 },
            'O9': { type: 'reading', standard: standardValue2 },
            'R9': { type: 'reading', standard: standardValue2 }
        };

        // 列出所有要填充的元素ID
        const allTargetIds = Object.keys(fillConfig);

        // 检查所有目标元素是否存在
        console.log('\n检查目标元素是否存在:');
        allTargetIds.forEach(id => {
            const element = document.getElementById(id);
            console.log(`元素 ${id}: ${element ? '存在' : '不存在'}`);
        });

        // 随机决定误差方向（正或负）
        const errorDirection = Math.random() > 0.5 ? 1 : -1;
        console.log(`决定误差方向: ${errorDirection > 0 ? '正误差' : '负误差'}`);

        // 填充数据
        console.log('\n填充数据:');
        for (const [id, config] of Object.entries(fillConfig)) {
            const targetInput = document.getElementById(id);
            if (targetInput) {
                let value;
                let valueStr;
                if (config.type === 'standard') {
                    // 填充标准值，严格保留一位小数
                    valueStr = config.value.toFixed(1);
                } else if (config.type === 'reading') {
                    // 生成示值：标准值 ± 0.8% 范围内的随机值，保持统一误差方向
                    const errorRange = config.standard * 0.008;
                    const randomError = Math.random() * errorRange * errorDirection;
                    const value = config.standard + randomError;
                    // 严格保留一位小数
                    valueStr = value.toFixed(1);
                }

                targetInput.value = valueStr;
                triggerElementEvents(targetInput);
                console.log(`已填充元素 ${id}: ${valueStr}`);
                filledCount++;
            } else {
                console.log(`未找到元素 ${id}`);
                missingCount++;
            }
        }

        console.log(`\n数据填充完成！`);
        console.log(`已填充: ${filledCount} 个单元格, 未找到: ${missingCount} 个单元格`);

        // 显示完成提示
        alert(`数据填充完成！已填充 ${filledCount} 个单元格。`);
    }
})();