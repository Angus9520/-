// ==UserScript==
// @name         流量分析仪脚本
// @namespace    http://tampermonkey.net/
// @version      0.1
// @description  自动填充流量分析仪检定记录数据
// @author       You
// @match        https://jxgzjcym.scboris.com:10443/api.php/Global/templethtml*templet_id=100228*
// @icon         https://www.google.com/s2/favicons?sz=64&domain=scboris.com
// @grant        none
// ==/UserScript==

(function() {
    'use strict';

    // 项目配置系统
    const projects = {
        // 项目1: 流量分析仪检定记录 (templet_id=100228)
        '100228': {
            name: '流量分析仪检定记录',
            description: '自动填充流量分析仪检定记录',
            config: {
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

        // 创建按钮容器
        const buttonsContainer = document.createElement('div');
        buttonsContainer.style.cssText = `
            display: flex;
            flex-direction: column;
            gap: 8px;
            margin-top: 5px;
        `;

        // 根据项目配置创建填充按钮
        project.config.buttonConfig.forEach(config => {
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

        let filledCount = 0;
        let missingCount = 0;

        // 随机决定误差方向（正或负）
        const errorDirection = Math.random() > 0.5 ? 1 : -1;
        console.log(`决定误差方向: ${errorDirection > 0 ? '正误差' : '负误差'}`);

        // 填充基础元素：E4, J4, O4, T4
        console.log('\n填充基础元素:');
        const baseElements = ['E4', 'J4', 'O4', 'T4'];
        const baseValues = [114, 115, 116];

        baseElements.forEach((elementId, index) => {
            const targetInput = document.getElementById(elementId);
            if (targetInput) {
                // 随机选择baseValues中的一个值
                const randomIndex = Math.floor(Math.random() * baseValues.length);
                const baseValue = baseValues[randomIndex];
                const valueStr = baseValue.toString();

                targetInput.value = valueStr;
                triggerElementEvents(targetInput);
                console.log(`已填充元素 ${elementId}: ${valueStr}`);
                filledCount++;
            } else {
                console.log(`未找到元素 ${elementId}`);
                missingCount++;
            }
        });

        // 填充误差元素：J6-T11的六行三列
        console.log('\n填充误差元素:');

        // 定义需要填充的误差元素，按行组织
        const errorRows = [
            ['J6', 'O6', 'T6'],     // 第一行误差
            ['J7', 'O7', 'T7'],     // 第二行误差
            ['J8', 'O8', 'T8'],     // 第三行误差
            ['J9', 'O9', 'T9'],     // 第四行误差
            ['J10', 'O10', 'T10'],   // 第五行误差
            ['J11', 'O11', 'T11']    // 第六行误差
        ];

        // 定义对应的校准点值
        const calibrationPoints = [95, 120, 135, 150, 165, 180];

        // 处理每一行误差元素
        errorRows.forEach((rowElements, rowIndex) => {
            console.log(`处理误差行 ${rowIndex + 1}`);
            const calibrationPoint = calibrationPoints[rowIndex];

            rowElements.forEach((elementId, colIndex) => {
                const targetInput = document.getElementById(elementId);
                if (targetInput) {
                    // 生成±6%误差范围内的随机值，保持统一误差方向
                    const errorRange = calibrationPoint * 0.06;
                    const randomError = Math.random() * errorRange * errorDirection;
                    const value = calibrationPoint + randomError;
                    // 保留整数
                    const valueStr = Math.round(value).toString();

                    targetInput.value = valueStr;
                    triggerElementEvents(targetInput);
                    console.log(`已填充元素 ${elementId}: ${valueStr} (基于校准点 ${calibrationPoint})`);
                    filledCount++;
                } else {
                    console.log(`未找到元素 ${elementId}`);
                    missingCount++;
                }
            });
        });

        // 填充E13, H13, I13, K13, N13, Q13：120±6%误差范围内的随机数，与上面误差符号一致，重复性≤1%
        console.log('\n填充E13, H13, I13, K13, N13, Q13:');

        const newElements = ['E13', 'H13', 'I13', 'K13', 'N13', 'Q13'];
        const baseValue = 120;
        const errorRange = baseValue * 0.06; // ±6%
        const repeatabilityLimit = baseValue * 0.01; // 1%

        let generatedValues = [];
        let maxAttempts = 1000;
        let attempts = 0;
        let valid = false;

        // 生成符合条件的随机数
        while (!valid && attempts < maxAttempts) {
            generatedValues = [];

            for (let i = 0; i < newElements.length; i++) {
                // 生成±6%范围内的随机值，保持统一误差方向
                const randomError = Math.random() * errorRange * errorDirection;
                const value = baseValue + randomError;
                // 保留整数
                const roundedValue = Math.round(value);
                generatedValues.push(roundedValue);
            }

            // 检查重复性：最大值与最小值之差不超过1%
            const maxValue = Math.max(...generatedValues);
            const minValue = Math.min(...generatedValues);
            const range = maxValue - minValue;

            if (range <= repeatabilityLimit) {
                valid = true;
                console.log(`生成的数值: ${generatedValues.join(', ')}`);
                console.log(`最大值: ${maxValue}, 最小值: ${minValue}, 范围: ${range}, 限制: ${repeatabilityLimit}`);
            }

            attempts++;
        }

        if (valid) {
            // 填充新单元格
            newElements.forEach((elementId, index) => {
                const targetInput = document.getElementById(elementId);
                if (targetInput) {
                    const valueStr = generatedValues[index].toString();
                    targetInput.value = valueStr;
                    triggerElementEvents(targetInput);
                    console.log(`已填充元素 ${elementId}: ${valueStr}`);
                    filledCount++;
                } else {
                    console.log(`未找到元素 ${elementId}`);
                    missingCount++;
                }
            });
        } else {
            console.log('无法生成符合重复性要求的数值，尝试次数已达上限');
        }

        // 填充标准气体对应的测试值
        console.log('\n填充标准气体对应的测试值:');

        // 定义标准气体行和对应的测试值列
        const gasRows = [
            { standardId: 'E15', testIds: ['H15', 'I15', 'K15', 'N15'] },   // 第一行标准气体
            { standardId: 'E16', testIds: ['H16', 'I16', 'K16', 'N16'] },   // 第二行标准气体
            { standardId: 'E17', testIds: ['H17', 'I17', 'K17', 'N17'] },   // 第三行标准气体
            { standardId: 'E18', testIds: ['H18', 'I18', 'K18', 'N18'] }    // 第四行标准气体
        ];

        gasRows.forEach((row, rowIndex) => {
            const standardElement = document.getElementById(row.standardId);
            if (standardElement) {
                const standardValue = parseFloat(standardElement.value);
                if (!isNaN(standardValue)) {
                    console.log(`处理标准气体 ${row.standardId}: ${standardValue}`);

                    // 生成三个测试值，在允许的误差范围内
                    const testValues = [];

                    for (let i = 0; i < row.testIds.length; i++) {
                        // 计算误差范围：绝对误差 ≤ 0.07，相对误差 ≤ ±0.8%
                        const absoluteErrorLimit = 0.07; // 绝对误差控制在0.07以内
                        const relativeErrorLimit = standardValue * 0.008;    // 相对误差控制在0.8%以内
                        const errorLimit = Math.min(absoluteErrorLimit, relativeErrorLimit);

                        // 生成误差范围内的随机值，保持统一误差方向
                        const randomError = Math.random() * errorLimit * errorDirection;
                        const testValue = standardValue + randomError;
                        // 保留两位小数
                        const roundedValue = parseFloat(testValue.toFixed(2));
                        testValues.push(roundedValue);
                    }

                    // 填充测试值
                    row.testIds.forEach((testId, index) => {
                        const targetInput = document.getElementById(testId);
                        if (targetInput) {
                            const valueStr = testValues[index].toFixed(2);
                            targetInput.value = valueStr;
                            triggerElementEvents(targetInput);
                            console.log(`已填充元素 ${testId}: ${valueStr}`);
                            filledCount++;
                        } else {
                            console.log(`未找到元素 ${testId}`);
                            missingCount++;
                        }
                    });
                } else {
                    console.log(`元素 ${row.standardId} 的值不是有效数字`);
                }
            } else {
                console.log(`未找到元素 ${row.standardId}`);
            }
        });

        // 填充E20, H20, I20, K20, N20, Q20, T20：E20的0.8%以内，重复性在0.5%以内
        console.log('\n填充E20, H20, I20, K20, N20, Q20, T20:');

        const e20Element = document.getElementById('E20');
        if (e20Element) {
            const e20Value = parseFloat(e20Element.value);
            if (!isNaN(e20Value)) {
                console.log(`处理E20值: ${e20Value}`);

                const newElements = ['H20', 'I20', 'K20', 'N20', 'Q20', 'T20'];
                const errorRange = e20Value * 0.008; // 0.8%
                const repeatabilityLimit = e20Value * 0.005; // 0.5%

                let generatedValues = [];
                let maxAttempts = 1000;
                let attempts = 0;
                let valid = false;

                // 生成符合条件的随机数
                while (!valid && attempts < maxAttempts) {
                    generatedValues = [];

                    for (let i = 0; i < newElements.length; i++) {
                        // 生成0.8%范围内的随机值，保持统一误差方向
                        const randomError = Math.random() * errorRange * errorDirection;
                        const value = e20Value + randomError;
                        // 保留两位小数
                        const roundedValue = parseFloat(value.toFixed(2));
                        generatedValues.push(roundedValue);
                    }

                    // 检查重复性：最大值与最小值之差不超过0.5%
                    const maxValue = Math.max(...generatedValues);
                    const minValue = Math.min(...generatedValues);
                    const range = maxValue - minValue;

                    if (range <= repeatabilityLimit) {
                        valid = true;
                        console.log(`生成的数值: ${generatedValues.join(', ')}`);
                        console.log(`最大值: ${maxValue}, 最小值: ${minValue}, 范围: ${range}, 限制: ${repeatabilityLimit}`);
                    }

                    attempts++;
                }

                if (valid) {
                    // 填充新单元格
                    newElements.forEach((elementId, index) => {
                        const targetInput = document.getElementById(elementId);
                        if (targetInput) {
                            const valueStr = generatedValues[index].toFixed(2);
                            targetInput.value = valueStr;
                            triggerElementEvents(targetInput);
                            console.log(`已填充元素 ${elementId}: ${valueStr}`);
                            filledCount++;
                        } else {
                            console.log(`未找到元素 ${elementId}`);
                            missingCount++;
                        }
                    });
                } else {
                    console.log('无法生成符合重复性要求的数值，尝试次数已达上限');
                }
            } else {
                console.log(`元素 E20 的值不是有效数字`);
            }
        } else {
            console.log(`未找到元素 E20`);
        }

        // 填充K21：3.38~3.48之间的随机数
        console.log('\n填充K21:');

        const k21Element = document.getElementById('K21');
        if (k21Element) {
            // 生成3.38~3.48之间的随机数
            const minValue = 3.38;
            const maxValue = 3.48;
            const randomValue = minValue + Math.random() * (maxValue - minValue);
            // 保留两位小数
            const valueStr = randomValue.toFixed(2);

            k21Element.value = valueStr;
            triggerElementEvents(k21Element);
            console.log(`已填充元素 K21: ${valueStr}`);
            filledCount++;
        } else {
            console.log(`未找到元素 K21`);
            missingCount++;
        }

        console.log(`\n数据填充完成！`);
        console.log(`已填充: ${filledCount} 个单元格, 未找到: ${missingCount} 个单元格`);

        // 显示完成提示
        alert(`数据填充完成！已填充 ${filledCount} 个单元格。`);
    }
})();