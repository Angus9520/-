// ==UserScript==
// @name         汽车转向参数测试仪自动填充
// @namespace    http://tampermonkey.net/
// @version      1.0
// @description  汽车转向参数测试仪校准记录自动填充脚本
// @author       You
// @match        https://jxgzjcym.scboris.com:10443/api.php/Global/templethtml?*templet_id=100054*
// @grant        none
// ==/UserScript==

(function() {
    'use strict';

    // 初始化函数
    function init() {
        // 创建控制面板
        createControlPanel();
    }

    // 创建控制面板
    function createControlPanel() {
        // 检查是否已存在控制面板
        if (document.getElementById('calibration-control-panel')) {
            return;
        }

        // 检查document.body是否存在
        if (!document.body) {
            console.error('document.body不存在，1秒后重试');
            setTimeout(createControlPanel, 1000);
            return;
        }

        try {
            // 创建容器元素
            const container = document.createElement('div');
            container.id = 'calibration-control-panel';

            // 使用与其他脚本一致的样式
            container.style.position = 'fixed';
            container.style.bottom = '20px';
            container.style.right = '20px';
            container.style.zIndex = '9999';
            container.style.backgroundColor = 'white';
            container.style.padding = '15px';
            container.style.border = '1px solid #ddd';
            container.style.borderRadius = '5px';
            container.style.fontSize = '16px';
            container.style.fontWeight = 'normal';
            container.style.boxShadow = '0 2px 10px rgba(0, 0, 0, 0.2)';
            container.style.display = 'flex';
            container.style.flexDirection = 'column';
            container.style.gap = '10px';
            container.style.minWidth = '300px';
            container.style.fontFamily = 'Arial, sans-serif';

            // 添加标题
            const title = document.createElement('h3');
            title.textContent = '汽车转向参数测试仪 - 自动填充';
            title.style.cssText = 'margin: 0; font-size: 16px; font-weight: bold; color: #333;';
            container.appendChild(title);

            // 添加自动填充按钮
            const button = document.createElement('button');
            button.textContent = '自动填充';
            button.style.cssText = `
                padding: 10px 20px;
                background-color: #4CAF50;
                color: white;
                border: none;
                border-radius: 5px;
                cursor: pointer;
                font-size: 16px;
                transition: background-color 0.3s ease;
            `;

            // 绑定点击事件
            button.addEventListener('click', function() {
                console.log('自动填充按钮被点击');
                autoFillData();
            });

            container.appendChild(button);

            // 添加到页面
            document.body.appendChild(container);
            console.log('控制面板已成功添加到页面');

        } catch (error) {
            console.error('创建控制面板时发生错误:', error);
        }
    }

    // 生成随机值
    function generateValue(base, errorSign, maxErrorPercent, decimalPlaces) {
        // 计算最大误差值
        const maxError = base * (maxErrorPercent / 100);

        // 生成0到maxError之间的随机数
        const randomOffset = Math.random() * maxError;

        // 根据误差符号计算最终值
        let value;
        if (errorSign > 0) {
            value = base + randomOffset;
        } else {
            value = base - randomOffset;
        }

        // 严格保留指定小数位数
        const formattedValue = value.toFixed(decimalPlaces);
        console.log(`生成值: ${value}, 格式化后: ${formattedValue}, 小数位数: ${decimalPlaces}`);
        return formattedValue; // 直接返回格式化后的字符串，确保小数位数正确
    }

    // 触发Angular事件
    function triggerEvent(element, eventName) {
        const event = new Event(eventName, {
            bubbles: true,
            cancelable: true
        });
        element.dispatchEvent(event);
    }

    // 填充单个输入框
    function fillInput(inputId, value) {
        const input = document.getElementById(inputId);
        if (input) {
            input.value = value;
            console.log(`填充${inputId}: ${value}`);
            // 触发Angular事件
            triggerEvent(input, 'focus');
            triggerEvent(input, 'input');
            triggerEvent(input, 'change');
            triggerEvent(input, 'blur');
            triggerEvent(input, 'keyup');
        }
    }

    // 自动填充所有数据
    function autoFillData() {
        console.log('开始自动填充数据');

        // 生成顺时针和逆时针的误差符号，确保符号不同
        const clockwiseErrorSign = Math.random() > 0.5 ? 1 : -1;
        const counterclockwiseErrorSign = -clockwiseErrorSign;
        console.log('顺时针误差符号:', clockwiseErrorSign);
        console.log('逆时针误差符号:', counterclockwiseErrorSign);

        // 转向力标准值数组
        const forceStandardValues = [20, 40, 60, 80, 100];
        // 转向角标准值数组
        const angleStandardValues = [10, 30, 50];

        // 顺时针转向力示值（G10-M14，五行三列）
        console.log('\n填充顺时针转向力示值:');
        // 按行组织的顺时针转向力示值输入框ID
        const clockwiseForceRows = [
            ['G10', 'J10', 'M10'], // 第一行：标准值20
            ['G11', 'J11', 'M11'], // 第二行：标准值40
            ['G12', 'J12', 'M12'], // 第三行：标准值60
            ['G13', 'J13', 'M13'], // 第四行：标准值80
            ['G14', 'J14', 'M14']  // 第五行：标准值100
        ];
        clockwiseForceRows.forEach((rowCells, rowIndex) => {
            if (rowIndex < forceStandardValues.length) {
                const standardValue = forceStandardValues[rowIndex];
                console.log(`填充顺时针转向力第${rowIndex + 1}行，标准值: ${standardValue}`);
                rowCells.forEach(cellId => {
                    const measuredValue = generateValue(standardValue, clockwiseErrorSign, 0.8, 1);
                    fillInput(cellId, measuredValue);
                });
            }
        });

        // 顺时针转向角示值（G26-M28，三行三列）
        console.log('\n填充顺时针转向角示值:');
        // 按行组织的顺时针转向角示值输入框ID
        const clockwiseAngleRows = [
            ['G26', 'J26', 'M26'], // 第一行：标准值10
            ['G27', 'J27', 'M27'], // 第二行：标准值30
            ['G28', 'J28', 'M28']  // 第三行：标准值50
        ];
        clockwiseAngleRows.forEach((rowCells, rowIndex) => {
            if (rowIndex < angleStandardValues.length) {
                const standardValue = angleStandardValues[rowIndex];
                console.log(`填充顺时针转向角第${rowIndex + 1}行，标准值: ${standardValue}`);
                rowCells.forEach(cellId => {
                    const measuredValue = generateValue(standardValue, clockwiseErrorSign, 0.8, 2);
                    fillInput(cellId, measuredValue);
                });
            }
        });

        // 逆时针转向力示值（G18-M22，五行三列）
        console.log('\n填充逆时针转向力示值:');
        // 按行组织的逆时针转向力示值输入框ID
        const counterclockwiseForceRows = [
            ['G18', 'J18', 'M18'], // 第一行：标准值20
            ['G19', 'J19', 'M19'], // 第二行：标准值40
            ['G20', 'J20', 'M20'], // 第三行：标准值60
            ['G21', 'J21', 'M21'], // 第四行：标准值80
            ['G22', 'J22', 'M22']  // 第五行：标准值100
        ];
        counterclockwiseForceRows.forEach((rowCells, rowIndex) => {
            if (rowIndex < forceStandardValues.length) {
                const standardValue = forceStandardValues[rowIndex];
                console.log(`填充逆时针转向力第${rowIndex + 1}行，标准值: ${standardValue}`);
                rowCells.forEach(cellId => {
                    const measuredValue = generateValue(standardValue, counterclockwiseErrorSign, 0.8, 1);
                    fillInput(cellId, measuredValue);
                });
            }
        });

        // 逆时针转向角示值（G32-M34，三行三列）
        console.log('\n填充逆时针转向角示值:');
        // 按行组织的逆时针转向角示值输入框ID
        const counterclockwiseAngleRows = [
            ['G32', 'J32', 'M32'], // 第一行：标准值10
            ['G33', 'J33', 'M33'], // 第二行：标准值30
            ['G34', 'J34', 'M34']  // 第三行：标准值50
        ];
        counterclockwiseAngleRows.forEach((rowCells, rowIndex) => {
            if (rowIndex < angleStandardValues.length) {
                const standardValue = angleStandardValues[rowIndex];
                console.log(`填充逆时针转向角第${rowIndex + 1}行，标准值: ${standardValue}`);
                rowCells.forEach(cellId => {
                    const measuredValue = generateValue(standardValue, counterclockwiseErrorSign, 0.8, 2);
                    fillInput(cellId, measuredValue);
                });
            }
        });

        console.log('\n自动填充完成');
        alert('自动填充完成！');
    }

    // 页面加载完成后初始化
    window.addEventListener('load', function() {
        console.log('页面加载完成，开始创建控制面板');
        createControlPanel();
    });

    // 同时监听DOMContentLoaded事件
    document.addEventListener('DOMContentLoaded', function() {
        console.log('DOM加载完成，开始创建控制面板');
        createControlPanel();
    });
})();
