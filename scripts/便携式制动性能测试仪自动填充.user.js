// ==UserScript==
// @name         便携式制动性能测试仪自动填充
// @namespace    http://tampermonkey.net/
// @version      1.0
// @description  便携式制动性能测试仪校准记录自动填充脚本
// @author       You
// @match        https://jxgzjcym.scboris.com:10443/api.php/Global/templethtml?*templet_id=100049*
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
            title.textContent = '便携式制动性能测试仪 - 自动填充';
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
                fillAllData();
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
    function generateValue(base, errorSign) {
        let value;
        if (base < 5) {
            // 标准值小于5时，误差在0.06以内
            const randomOffset = Math.random() * 0.06;
            if (errorSign > 0) {
                value = base + randomOffset;
            } else {
                value = base - randomOffset;
            }
        } else {
            // 标准值大于等于5时，误差在正负0.8%以内
            const maxError = base * 0.008;
            const randomOffset = Math.random() * maxError;
            if (errorSign > 0) {
                value = base + randomOffset;
            } else {
                value = base - randomOffset;
            }
        }

        // 严格保留两位小数
        return parseFloat(value.toFixed(2));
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
            // 触发Angular事件
            triggerEvent(input, 'focus');
            triggerEvent(input, 'input');
            triggerEvent(input, 'change');
            triggerEvent(input, 'blur');
            triggerEvent(input, 'keyup');
        }
    }

    // 自动填充所有数据
    function fillAllData() {
        console.log('开始自动填充数据');

        // 生成全局统一的误差符号
        const errorSign = Math.random() > 0.5 ? 1 : -1;
        console.log('误差符号:', errorSign);

        // 标准值数组
        const standardValues = [2.04, 3.99, 5.90, 7.83, 9.80];

        // 行号数组 - 五行三列，到第10行为止
        const rows = ['6', '7', '8', '9', '10'];

        // 遍历所有行
        for (let i = 0; i < standardValues.length; i++) {
            const row = rows[i];
            const standardValue = standardValues[i];

            console.log(`填充第${row}行，标准值: ${standardValue}`);

            // 填充三列测量值
            const columns = ['F', 'H', 'J'];
            columns.forEach(col => {
                const inputId = col + row;
                const measuredValue = generateValue(standardValue, errorSign);
                fillInput(inputId, measuredValue);
            });
        }

        console.log('自动填充完成');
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
