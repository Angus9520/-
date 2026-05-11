// ==UserScript==
// @name         数字转速表检定脚本
// @namespace    http://tampermonkey.net/
// @version      0.1
// @description  自动填充数字转速表检定原始记录数据
// @author       You
// @match        https://jxgzjcym.scboris.com:10443/api.php/Global/templethtml*templet_id=100204*
// @icon         https://www.google.com/s2/favicons?sz=64&domain=scboris.com
// @grant        none
// ==/UserScript==

(function() {
    'use strict';

    // 等待页面加载完成
    function waitForPageLoad() {
        console.log('数字转速表检定脚本已加载，等待页面完全初始化...');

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
        title.textContent = '数字转速表检定 - 自动填充';
        title.style.cssText = `
            margin: 0;
            font-size: 16px;
            font-weight: bold;
            color: #333;
        `;
        container.appendChild(title);

        // 创建描述
        const description = document.createElement('p');
        description.textContent = '自动填充转速表示值，生成100±0.1%范围内的随机数，变动性不超过0.1%';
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
    function generateRPMValues(targetValue) {
        const errorRange = targetValue * 0.001; // ±0.1%
        const minValue = targetValue - errorRange;
        const maxValue = targetValue + errorRange;

        let values = [];
        let attempts = 0;
        const maxAttempts = 1000;

        do {
            // 先生成一个基础值（在误差范围内）
            const baseValue = minValue + Math.random() * (maxValue - minValue);
            
            // 围绕基础值生成其他值，确保它们与基础值的差异不超过0.05%（这样变动性不会超过0.1%）
            const maxVariation = targetValue * 0.0005;
            
            values = [];
            for (let i = 0; i < 10; i++) {
                // 生成与基础值的微小差异
                const variation = (Math.random() - 0.5) * 2 * maxVariation;
                let randomValue = baseValue + variation;
                
                // 确保值在误差范围内
                randomValue = Math.max(minValue, Math.min(maxValue, randomValue));
                
                values.push(randomValue);
            }

            // 计算平均值
            const average = values.reduce((sum, val) => sum + val, 0) / values.length;

            // 计算变动性
            const deviations = values.map(val => Math.abs(val - average));
            const maxDeviation = Math.max(...deviations);
            const variability = (maxDeviation / average) * 100;

            attempts++;

            // 检查变动性是否符合要求（与误差范围一致，±0.1%）
            if (variability <= 0.1 || attempts >= maxAttempts) {
                console.log(`生成的转速值变动性: ${variability.toFixed(4)}%`);
                break;
            }
        } while (attempts < maxAttempts);

        // 保留五位有效数字
        return values.map(val => {
            if (val >= 10000) {
                // 10000及以上值，保留五位有效数字（整数形式）
                return Math.round(val).toString();
            } else if (val >= 1000) {
                // 1000-9999值，保留五位有效数字（一位小数）
                return val.toFixed(1);
            } else if (val >= 100) {
                // 100-999值，保留五位有效数字（两位小数）
                return val.toFixed(2);
            } else {
                // 100以下值，保留五位有效数字（三位小数）
                return val.toFixed(3);
            }
        });
    }

    // 自动填充转速表示值
    function autoFillRPMValues() {
        console.log('开始填充转速表示值...');

        // 生成符合要求的转速值（100标准值）
        const rpmValues100 = generateRPMValues(100);
        console.log(`生成的100标准值转速值: ${rpmValues100.join(', ')}`);

        // 生成符合要求的转速值（1000标准值）
        const rpmValues1000 = generateRPMValues(1000);
        console.log(`生成的1000标准值转速值: ${rpmValues1000.join(', ')}`);

        // 生成符合要求的转速值（10000标准值）
        const rpmValues10000 = generateRPMValues(10000);
        console.log(`生成的10000标准值转速值: ${rpmValues10000.join(', ')}`);

        // 填充10个input元素（100标准值）
        const inputIds100 = ['D8', 'G8', 'J8', 'M8', 'P8', 'D9', 'G9', 'J9', 'M9', 'P9'];

        // 填充10个input元素（1000标准值）
        const inputIds1000 = ['D14', 'G14', 'J14', 'M14', 'P14', 'D15', 'G15', 'J15', 'M15', 'P15'];

        // 填充10个input元素（10000标准值）
        const inputIds10000 = ['D22', 'G22', 'J22', 'M22', 'P22', 'D23', 'G23', 'J23', 'M23', 'P23'];

        let filledCount = 0;
        let missingCount = 0;

        // 填充100标准值元素
        inputIds100.forEach((id, index) => {
            const targetInput = document.getElementById(id);
            if (targetInput) {
                targetInput.value = rpmValues100[index];
                triggerElementEvents(targetInput);
                console.log(`已填充元素 ${id}: ${rpmValues100[index]}`);
                filledCount++;
            } else {
                console.log(`未找到元素 ${id}`);
                missingCount++;
            }
        });

        // 填充1000标准值元素
        inputIds1000.forEach((id, index) => {
            const targetInput = document.getElementById(id);
            if (targetInput) {
                targetInput.value = rpmValues1000[index];
                triggerElementEvents(targetInput);
                console.log(`已填充元素 ${id}: ${rpmValues1000[index]}`);
                filledCount++;
            } else {
                console.log(`未找到元素 ${id}`);
                missingCount++;
            }
        });

        // 填充10000标准值元素
        inputIds10000.forEach((id, index) => {
            const targetInput = document.getElementById(id);
            if (targetInput) {
                targetInput.value = rpmValues10000[index];
                triggerElementEvents(targetInput);
                console.log(`已填充元素 ${id}: ${rpmValues10000[index]}`);
                filledCount++;
            } else {
                console.log(`未找到元素 ${id}`);
                missingCount++;
            }
        });

        console.log(`填充完成！已填充 ${filledCount} 个元素，未找到 ${missingCount} 个元素`);
        alert(`填充完成！已填充 ${filledCount} 个元素，未找到 ${missingCount} 个元素。`);
    }

    // 初始调用
    window.addEventListener('load', waitForPageLoad);
})();