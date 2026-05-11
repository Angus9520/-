// ==UserScript==
// @name         透光率计自动填充
// @namespace    http://tampermonkey.net/
// @version      1.0
// @description  自动填充透光率计校准记录数据，支持基于其他输入值生成随机误差，保持误差符号一致
// @author       You
// @match        https://jxgzjcym.scboris.com:10443/api.php/Global/templethtml?*templet_id=100117*
// @icon         https://www.google.com/s2/favicons?sz=64&domain=scboris.com
// @grant        none
// @run-at       document-end
// ==/UserScript==

(function() {
    'use strict';

    console.log('透光率计自动填充脚本已加载');

    // 触发元素事件，确保Angular能感知到值的变化
    function triggerElementEvents(element) {
        console.log(`触发元素 ${element.id} 的事件`);
        element.focus();
        element.value = element.value; // 确保值已设置
        element.dispatchEvent(new Event('input', { bubbles: true, cancelable: true }));
        element.dispatchEvent(new Event('change', { bubbles: true, cancelable: true }));
        element.dispatchEvent(new Event('blur', { bubbles: true, cancelable: true }));
        element.dispatchEvent(new KeyboardEvent('keyup', {
            bubbles: true,
            cancelable: true,
            key: 'Enter'
        }));
    }

    // 生成指定范围内的随机数，保留一位小数
    function generateRandomValue(baseValue, minPercent, maxPercent, errorSign) {
        const minValue = baseValue * (1 + minPercent / 100);
        const maxValue = baseValue * (1 + maxPercent / 100);

        // 根据误差符号调整范围
        let randomValue;
        if (errorSign > 0) {
            // 正误差
            randomValue = minValue + Math.random() * (maxValue - minValue);
        } else {
            // 负误差
            randomValue = minValue - Math.random() * (minValue - (baseValue * (1 - Math.abs(minPercent) / 100)));
        }

        return randomValue.toFixed(1);
    }

    // 生成重复性小于0.5%的随机数，保留一位小数
    function generateRepeatabilityValue(baseValue, maxPercent, errorSign) {
        const minValue = baseValue * (1 - maxPercent / 100);
        const maxValue = baseValue * (1 + maxPercent / 100);

        // 根据误差符号调整范围
        let randomValue;
        if (errorSign > 0) {
            // 正误差
            randomValue = baseValue + Math.random() * (maxValue - baseValue);
        } else {
            // 负误差
            randomValue = minValue + Math.random() * (baseValue - minValue);
        }

        return randomValue.toFixed(1);
    }

    // 自动填充数据
    function autoFillData() {
        console.log('开始自动填充透光率计数据...');

        // 生成全局统一的误差符号
        const globalErrorSign = Math.random() > 0.5 ? 1 : -1;
        console.log('全局统一误差符号:', globalErrorSign);

        // 获取各基准值
        const h7Value = parseFloat(document.getElementById('H7').value || '0');
        const h8Value = parseFloat(document.getElementById('H8').value || '0');
        const h9Value = parseFloat(document.getElementById('H9').value || '0');
        const h10Value = parseFloat(document.getElementById('H10').value || '0');
        const h11Value = parseFloat(document.getElementById('H11').value || '0');
        const h12Value = parseFloat(document.getElementById('H12').value || '0');

        console.log('获取到的基准值:');
        console.log(`H7: ${h7Value}`);
        console.log(`H8: ${h8Value}`);
        console.log(`H9: ${h9Value}`);
        console.log(`H10: ${h10Value}`);
        console.log(`H11: ${h11Value}`);
        console.log(`H12: ${h12Value}`);

        // 填充基于H7的±1%以内的随机数
        if (h7Value > 0) {
            const k7Value = generateRandomValue(h7Value, -1, 1, globalErrorSign);
            const n7Value = generateRandomValue(h7Value, -1, 1, globalErrorSign);
            const q7Value = generateRandomValue(h7Value, -1, 1, globalErrorSign);

            setInputValue('K7', k7Value);
            setInputValue('N7', n7Value);
            setInputValue('Q7', q7Value);

            console.log(`填充H7相关值: K7=${k7Value}, N7=${n7Value}, Q7=${q7Value}`);
        }

        // 填充基于H8的±1%以内的随机数
        if (h8Value > 0) {
            const k8Value = generateRandomValue(h8Value, -1, 1, globalErrorSign);
            const n8Value = generateRandomValue(h8Value, -1, 1, globalErrorSign);
            const q8Value = generateRandomValue(h8Value, -1, 1, globalErrorSign);

            setInputValue('K8', k8Value);
            setInputValue('N8', n8Value);
            setInputValue('Q8', q8Value);

            console.log(`填充H8相关值: K8=${k8Value}, N8=${n8Value}, Q8=${q8Value}`);
        }

        // 填充基于H9的±1%以内的随机数
        if (h9Value > 0) {
            const k9Value = generateRandomValue(h9Value, -1, 1, globalErrorSign);
            const n9Value = generateRandomValue(h9Value, -1, 1, globalErrorSign);
            const q9Value = generateRandomValue(h9Value, -1, 1, globalErrorSign);

            setInputValue('K9', k9Value);
            setInputValue('N9', n9Value);
            setInputValue('Q9', q9Value);

            console.log(`填充H9相关值: K9=${k9Value}, N9=${n9Value}, Q9=${q9Value}`);
        }

        // 填充基于H10的±1%以内的随机数
        if (h10Value > 0) {
            const k10Value = generateRandomValue(h10Value, -1, 1, globalErrorSign);
            const n10Value = generateRandomValue(h10Value, -1, 1, globalErrorSign);
            const q10Value = generateRandomValue(h10Value, -1, 1, globalErrorSign);

            setInputValue('K10', k10Value);
            setInputValue('N10', n10Value);
            setInputValue('Q10', q10Value);

            console.log(`填充H10相关值: K10=${k10Value}, N10=${n10Value}, Q10=${q10Value}`);
        }

        // 填充基于H11的±1%以内的随机数
        if (h11Value > 0) {
            const k11Value = generateRandomValue(h11Value, -1, 1, globalErrorSign);
            const n11Value = generateRandomValue(h11Value, -1, 1, globalErrorSign);
            const q11Value = generateRandomValue(h11Value, -1, 1, globalErrorSign);

            setInputValue('K11', k11Value);
            setInputValue('N11', n11Value);
            setInputValue('Q11', q11Value);

            console.log(`填充H11相关值: K11=${k11Value}, N11=${n11Value}, Q11=${q11Value}`);
        }

        // 填充基于H12的±1%以内的随机数
        if (h12Value > 0) {
            const k12Value = generateRandomValue(h12Value, -1, 1, globalErrorSign);
            const n12Value = generateRandomValue(h12Value, -1, 1, globalErrorSign);
            const q12Value = generateRandomValue(h12Value, -1, 1, globalErrorSign);

            setInputValue('K12', k12Value);
            setInputValue('N12', n12Value);
            setInputValue('Q12', q12Value);

            console.log(`填充H12相关值: K12=${k12Value}, N12=${n12Value}, Q12=${q12Value}`);
        }

        // 填充重复性小于0.5%的随机数
        // 这里使用H14作为基准值，如果不存在则使用默认值
        const h14Value = parseFloat(document.getElementById('H14').value || '80');
        console.log(`重复性基准值: ${h14Value}`);

        const e14Value = generateRepeatabilityValue(h14Value, 0.5, globalErrorSign);
        const k14Value = generateRepeatabilityValue(h14Value, 0.5, globalErrorSign);
        const n14Value = generateRepeatabilityValue(h14Value, 0.5, globalErrorSign);
        const q14Value = generateRepeatabilityValue(h14Value, 0.5, globalErrorSign);
        const t14Value = generateRepeatabilityValue(h14Value, 0.5, globalErrorSign);

        setInputValue('E14', e14Value);
        setInputValue('K14', k14Value);
        setInputValue('N14', n14Value);
        setInputValue('Q14', q14Value);
        setInputValue('T14', t14Value);

        console.log(`填充重复性值: E14=${e14Value}, K14=${k14Value}, N14=${n14Value}, Q14=${q14Value}, T14=${t14Value}`);

        console.log('自动填充完成');
        alert('自动填充完成');
    }

    // 设置输入值并触发事件
    function setInputValue(elementId, value) {
        const element = document.getElementById(elementId);
        if (element) {
            element.value = value;
            triggerElementEvents(element);
            console.log(`填充元素 ${elementId}，值: ${value}`);
        } else {
            console.error(`未找到元素 ${elementId}`);
        }
    }

    // 创建自动填充控制面板
    function createControlPanel() {
        console.log('创建自动填充控制面板');

        // 检查是否已存在控制面板
        if (document.getElementById('transmittanceControlPanel')) {
            console.log('控制面板已存在，不重复创建');
            return;
        }

        // 创建容器元素
        const container = document.createElement('div');
        container.id = 'transmittanceControlPanel';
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
            font-family: Arial, sans-serif;
        `;

        // 创建标题
        const title = document.createElement('h3');
        title.textContent = '透光率计 - 自动填充';
        title.style.cssText = 'margin: 0; font-size: 16px; font-weight: bold; color: #333;';
        container.appendChild(title);

        // 创建自动填充按钮
        const autoFillButton = document.createElement('button');
        autoFillButton.textContent = '自动填充';
        autoFillButton.style.cssText = `
            padding: 10px 20px;
            background-color: #4CAF50;
            color: white;
            border: none;
            border-radius: 5px;
            cursor: pointer;
            font-size: 16px;
            transition: background-color 0.3s ease;
        `;
        autoFillButton.addEventListener('click', autoFillData);
        container.appendChild(autoFillButton);

        // 将容器添加到页面
        document.body.appendChild(container);
        console.log('透光率计自动填充控制面板已添加到页面');
    }

    // 检查元素是否存在
    function elementExists(selector) {
        return document.querySelector(selector) !== null;
    }

    // 等待元素出现
    function waitForElement(selector, timeout = 5000) {
        return new Promise((resolve, reject) => {
            const startTime = Date.now();
            const checkElement = () => {
                const element = document.querySelector(selector);
                if (element) {
                    resolve(element);
                } else if (Date.now() - startTime > timeout) {
                    reject(new Error(`元素 ${selector} 未找到`));
                } else {
                    setTimeout(checkElement, 500);
                }
            };
            checkElement();
        });
    }

    // 初始化脚本
    async function init() {
        console.log('初始化透光率计脚本');

        // 检查是否为查看模式
        if (window.location.href.includes('edit=0')) {
            console.log('当前处于查看模式，不显示自动填充控制面板');
            return;
        }

        try {
            // 等待至少一个带有ng-model的元素出现，确保Angular应用已初始化
            await waitForElement('[ng-model]', 10000);
            console.log('Angular应用已初始化');
        } catch (error) {
            console.error('等待Angular元素超时，但仍将创建控制面板', error);
        }

        // 创建自动填充控制面板
        createControlPanel();
    }

    // 立即执行初始化
    init();
})();
