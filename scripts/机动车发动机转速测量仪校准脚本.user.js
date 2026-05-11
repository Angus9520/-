// ==UserScript==
// @name         机动车发动机转速测量仪校准脚本
// @namespace    http://tampermonkey.net/
// @version      0.1
// @description  自动填充机动车发动机转速测量仪校准原始记录数据
// @author       You
// @match        https://jxgzjcym.scboris.com:10443/api.php/Global/templethtml*templet_id=100291*
// @icon         https://www.google.com/s2/favicons?sz=64&domain=scboris.com
// @grant        none
// ==/UserScript==

(function() {
    'use strict';

    // 等待页面加载完成
    function waitForPageLoad() {
        console.log('机动车发动机转速测量仪校准脚本已加载，等待页面完全初始化...');

        // 检查是否存在可编辑元素
        if (document.querySelector('.layui-input')) {
            console.log('检测到页面已初始化，开始执行自动填充脚本');
            // 添加自动填充按钮
            addAutoFillButton();
        } else {
            console.log('页面尚未完全初始化，500ms后重试...');
            // 500ms后重试
            setTimeout(waitForPageLoad, 500);
        }
    }

    // 添加自动填充按钮
    function addAutoFillButton() {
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
        title.textContent = '机动车发动机转速测量仪校准 - 自动填充';
        title.style.cssText = `
            margin: 0;
            font-size: 16px;
            font-weight: bold;
            color: #333;
        `;
        container.appendChild(title);

        // 创建描述
        const description = document.createElement('p');
        description.textContent = '自动填充转速表示值，根据标准值生成符合要求的随机数';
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

        // 创建填充按钮
        const fillButton = document.createElement('button');
        fillButton.textContent = '填充转速表示值';
        fillButton.style.cssText = `
            padding: 10px 20px;
            background-color: #4CAF50;
            color: white;
            border: none;
            border-radius: 5px;
            cursor: pointer;
            font-size: 16px;
            transition: background-color 0.3s ease;
        `;

        // 添加点击事件监听器
        fillButton.addEventListener('click', function() {
            // 显示确认对话框
            if (confirm('确定要自动填充转速表示值吗？这将覆盖指定单元格的内容。')) {
                autoFillRPMValues();
            }
        });

        // 添加悬停效果
        fillButton.addEventListener('mouseover', function() {
            // 暗色效果
            fillButton.style.backgroundColor = '#4CAF5080';
        });

        fillButton.addEventListener('mouseout', function() {
            fillButton.style.backgroundColor = '#4CAF50';
        });

        buttonsContainer.appendChild(fillButton);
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

    // 生成符合要求的转速表示值
    function generateRPMValues(targetValue, isReturn = false, processValues = null) {
        let errorRange;
        let baseValue = targetValue;

        // 确定误差范围
        if (targetValue <= 1000) {
            errorRange = 5;
        } else {
            errorRange = targetValue * 0.01; // ±1%
        }

        // 生成随机误差方向（1为正误差，-1为负误差）
        const errorDirection = Math.random() > 0.5 ? 1 : -1;

        // 生成3个测量值，误差方向一致
        let values = [];
        for (let i = 0; i < 3; i++) {
            // 生成随机误差值
            const randomError = errorDirection * (Math.random() * errorRange);
            let value = targetValue + randomError;
            
            // 对于回程数据，如果有进程数据，确保回程数据比进程高一点点
            if (isReturn && processValues) {
                // 找到进程对应位置的最大值
                const maxProcessValue = Math.max(...processValues);
                // 确保回程数据比进程高0.1-1
                const minReturnValue = maxProcessValue + 0.1;
                if (value < minReturnValue) {
                    value = minReturnValue + Math.random() * 0.9;
                }
            }
            
            // 四舍五入到整数
            values.push(Math.round(value));
        }

        return values;
    }

    // 生成稳定时间值
    function generateStableTime() {
        // 生成3正负0.9以内的随机数
        const minValue = 3 - 0.9;
        const maxValue = 3 + 0.9;
        const randomValue = minValue + Math.random() * (maxValue - minValue);
        // 保留两位小数
        return randomValue.toFixed(2);
    }

    // 自动填充转速表示值
    function autoFillRPMValues() {
        console.log('开始填充转速表示值...');

        // 标准值列表（进程）
        const processStandardValues = [600, 1000, 2000, 3000, 4000, 5000];
        // 标准值列表（回程）
        const returnStandardValues = [4000, 3000, 2000, 1000, 600];

        // 输入元素ID列表（11行3列）
        const inputIds = [
            ['G6', 'K6', 'O6'],   // 第1行（进程600）
            ['G7', 'K7', 'O7'],   // 第2行（进程1000）
            ['G8', 'K8', 'O8'],   // 第3行（进程2000）
            ['G9', 'K9', 'O9'],   // 第4行（进程3000）
            ['G10', 'K10', 'O10'], // 第5行（进程4000）
            ['GA10', 'KA10', 'OA10'], // 第6行（进程5000）
            ['G16', 'K16', 'O16'], // 第7行（回程4000）
            ['G17', 'K17', 'O17'], // 第8行（回程3000）
            ['G18', 'K18', 'O18'], // 第9行（回程2000）
            ['G19', 'K19', 'O19'], // 第10行（回程1000）
            ['G20', 'K20', 'O20']  // 第11行（回程600）
        ];

        // 稳定时间输入元素ID列表（11行）
        const stableTimeInputIds = [
            'AC6',   // 第1行（进程600）
            'AC7',   // 第2行（进程1000）
            'AC8',   // 第3行（进程2000）
            'AC9',   // 第4行（进程3000）
            'AC10',  // 第5行（进程4000）
            'AAC10', // 第6行（进程5000）
            'AC16',  // 第7行（回程4000）
            'AC17',  // 第8行（回程3000）
            'AC18',  // 第9行（回程2000）
            'AC19',  // 第10行（回程1000）
            'AC20'   // 第11行（回程600）
        ];

        let filledCount = 0;
        let missingCount = 0;
        let processValuesMap = {};

        // 所有标准值列表（11行）
        const allStandardValues = [
            600,  // 第1行（进程）
            1000, // 第2行（进程）
            2000, // 第3行（进程）
            3000, // 第4行（进程）
            4000, // 第5行（进程）
            5000, // 第6行（进程）
            4000, // 第7行（回程）
            3000, // 第8行（回程）
            2000, // 第9行（回程）
            1000, // 第10行（回程）
            600   // 第11行（回程）
        ];

        // 填充所有数据
        console.log('填充所有转速表示值...');
        allStandardValues.forEach((standardValue, index) => {
            // 确定是否为回程数据
            const isReturn = index >= 6; // 第7行及以后为回程
            
            // 生成测量值
            let values;
            if (isReturn) {
                // 对于回程数据，确保比进程高一点点
                const processValues = processValuesMap[standardValue];
                values = generateRPMValues(standardValue, true, processValues);
            } else {
                // 对于进程数据
                values = generateRPMValues(standardValue);
                processValuesMap[standardValue] = values;
            }
            
            // 填充对应输入元素
            const rowInputIds = inputIds[index];
            rowInputIds.forEach((id, valueIndex) => {
                const targetInput = document.getElementById(id);
                if (targetInput) {
                    targetInput.value = values[valueIndex];
                    triggerElementEvents(targetInput);
                    const type = isReturn ? '回程' : '进程';
                    console.log(`已填充${type}元素 ${id}: ${values[valueIndex]}`);
                    filledCount++;
                } else {
                    console.log(`未找到元素 ${id}`);
                    missingCount++;
                }
            });
        });

        // 填充稳定时间
        console.log('填充稳定时间...');
        stableTimeInputIds.forEach((id, index) => {
            const targetInput = document.getElementById(id);
            if (targetInput) {
                const stableTime = generateStableTime();
                targetInput.value = stableTime;
                triggerElementEvents(targetInput);
                console.log(`已填充稳定时间元素 ${id}: ${stableTime}`);
                filledCount++;
            } else {
                console.log(`未找到稳定时间元素 ${id}`);
                missingCount++;
            }
        });

        console.log(`填充完成！已填充 ${filledCount} 个元素，未找到 ${missingCount} 个元素`);
        alert(`填充完成！已填充 ${filledCount} 个元素，未找到 ${missingCount} 个元素。`);
    }

    // 初始调用
    window.addEventListener('load', waitForPageLoad);
})();