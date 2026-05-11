// ==UserScript==
// @name         滚筒反力制动自动填充
// @namespace    http://tampermonkey.net/
// @version      1.0
// @description  滚筒反力制动校准记录自动填充脚本
// @author       You
// @match        https://jxgzjcym.scboris.com:10443/api.php/Global/templethtml?*templet_id=100051*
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
            title.textContent = '滚筒反力制动 - 自动填充';
            title.style.cssText = 'margin: 0; font-size: 16px; font-weight: bold; color: #333;';
            container.appendChild(title);

            // 添加杠杆比输入框
            const leverageRatioContainer = document.createElement('div');
            leverageRatioContainer.style.cssText = 'display: flex; flex-direction: column; gap: 5px;';

            const leverageRatioLabel = document.createElement('label');
            leverageRatioLabel.textContent = '杠杆比：';
            leverageRatioLabel.style.cssText = 'font-size: 14px; color: #666;';

            const leverageRatioInput = document.createElement('input');
            leverageRatioInput.type = 'number';
            leverageRatioInput.placeholder = '例如：10';
            leverageRatioInput.step = '1';
            leverageRatioInput.id = 'leverageRatioInput';
            leverageRatioInput.value = '10';
            leverageRatioInput.style.cssText = 'padding: 8px; border: 1px solid #ddd; border-radius: 3px; font-size: 14px;';

            leverageRatioContainer.appendChild(leverageRatioLabel);
            leverageRatioContainer.appendChild(leverageRatioInput);
            container.appendChild(leverageRatioContainer);

            // 添加砝码质量输入框
            const weightMassContainer = document.createElement('div');
            weightMassContainer.style.cssText = 'display: flex; flex-direction: column; gap: 5px;';

            const weightMassLabel = document.createElement('label');
            weightMassLabel.textContent = '砝码质量 (kg)：';
            weightMassLabel.style.cssText = 'font-size: 14px; color: #666;';

            const weightMassInput = document.createElement('input');
            weightMassInput.type = 'number';
            weightMassInput.placeholder = '例如：25';
            weightMassInput.step = '1';
            weightMassInput.id = 'weightMassInput';
            weightMassInput.value = '25';
            weightMassInput.style.cssText = 'padding: 8px; border: 1px solid #ddd; border-radius: 3px; font-size: 14px;';

            weightMassContainer.appendChild(weightMassLabel);
            weightMassContainer.appendChild(weightMassInput);
            container.appendChild(weightMassContainer);

            // 添加最大轮制动力输入框
            const maxWheelForceContainer = document.createElement('div');
            maxWheelForceContainer.style.cssText = 'display: flex; flex-direction: column; gap: 5px;';

            const maxWheelForceLabel = document.createElement('label');
            maxWheelForceLabel.textContent = '最大轮制动力 (daN)：';
            maxWheelForceLabel.style.cssText = 'font-size: 14px; color: #666;';

            const maxWheelForceInput = document.createElement('input');
            maxWheelForceInput.type = 'number';
            maxWheelForceInput.placeholder = '例如：4000';
            maxWheelForceInput.step = '1';
            maxWheelForceInput.id = 'maxWheelForceInput';
            maxWheelForceInput.style.cssText = 'padding: 8px; border: 1px solid #ddd; border-radius: 3px; font-size: 14px;';

            maxWheelForceContainer.appendChild(maxWheelForceLabel);
            maxWheelForceContainer.appendChild(maxWheelForceInput);
            container.appendChild(maxWheelForceContainer);

            // 创建按钮容器
            const buttonsContainer = document.createElement('div');
            buttonsContainer.style.cssText = 'display: flex; flex-direction: column; gap: 8px; margin-top: 5px;';

            // 创建砝码检定法按钮
            const weightButton = document.createElement('button');
            weightButton.textContent = '砝码检定法';
            weightButton.style.cssText = `
                padding: 10px 20px;
                background-color: #4CAF50;
                color: white;
                border: none;
                border-radius: 5px;
                cursor: pointer;
                font-size: 16px;
                transition: background-color 0.3s ease;
            `;
            weightButton.addEventListener('click', function() {
                autoFillData('weight');
            });
            buttonsContainer.appendChild(weightButton);

            // 创建测力计检定法按钮
            const dynamometerButton = document.createElement('button');
            dynamometerButton.textContent = '测力计检定法';
            dynamometerButton.style.cssText = `
                padding: 10px 20px;
                background-color: #2196F3;
                color: white;
                border: none;
                border-radius: 5px;
                cursor: pointer;
                font-size: 16px;
                transition: background-color 0.3s ease;
            `;
            dynamometerButton.addEventListener('click', function() {
                autoFillData('dynamometer');
            });
            buttonsContainer.appendChild(dynamometerButton);

            container.appendChild(buttonsContainer);

            // 添加到页面
            document.body.appendChild(container);
            console.log('控制面板已成功添加到页面');

        } catch (error) {
            console.error('创建控制面板时发生错误:', error);
        }
    }

    // 计算最接近的砝码加载力值
    function calculateClosestForce(targetForce, isMaxPoint = false, leverageRatio = 10, weightMass = 25) {
        // 单个砝码的力值（daN）：质量(kg) × 重力加速度(9.8) × 杠杆比 ÷ 10（转换为daN）
        // 因为 1 daN = 10 N，所以需要将N转换为daN
        const FORCE_PER_WEIGHT = weightMass * 9.8 * leverageRatio / 10;
        console.log(`单个${weightMass}kg砝码的力值: ${FORCE_PER_WEIGHT} daN`);

        let weightCount;
        if (isMaxPoint) {
            // 100%点需要向下取整
            weightCount = Math.floor(targetForce / FORCE_PER_WEIGHT);
        } else {
            // 其他点可以取近似值（四舍五入）
            weightCount = Math.round(targetForce / FORCE_PER_WEIGHT);
        }

        console.log(`使用 ${weightCount} 个${weightMass}kg砝码`);
        return Math.round(weightCount * FORCE_PER_WEIGHT);
    }

    // 生成随机值（标准值误差范围内的随机数）
    function generateValue(base, errorSign, maxErrorPercent = 0.6) {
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

        // 确保是整数
        return Math.round(value);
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
    function autoFillData(method = 'dynamometer') {
        console.log(`开始自动填充数据，方法: ${method}`);

        // 获取杠杆比
        const leverageRatioInput = document.getElementById('leverageRatioInput');
        const leverageRatio = parseFloat(leverageRatioInput.value || '10');

        // 获取砝码质量
        const weightMassInput = document.getElementById('weightMassInput');
        const weightMass = parseFloat(weightMassInput.value || '25');
        if (isNaN(weightMass) || weightMass <= 0) {
            alert('请输入有效的砝码质量值！');
            return;
        }

        // 获取最大轮制动力
        const maxWheelForceInput = document.getElementById('maxWheelForceInput');
        if (!maxWheelForceInput || !maxWheelForceInput.value) {
            alert('请先输入最大轮制动力值！');
            return;
        }

        const maxWheelForce = parseInt(maxWheelForceInput.value);
        if (isNaN(maxWheelForce) || maxWheelForce <= 0) {
            alert('请输入有效的最大轮制动力值！');
            return;
        }

        // 生成全局统一的误差符号
        const errorSign = Math.random() > 0.5 ? 1 : -1;
        console.log('误差符号:', errorSign);

        // 计算标准值
        const standardValues = [
            { percentage: 20, targetForce: maxWheelForce * 0.2, isMaxPoint: false },
            { percentage: 40, targetForce: maxWheelForce * 0.4, isMaxPoint: false },
            { percentage: 50, targetForce: maxWheelForce * 0.5, isMaxPoint: false },
            { percentage: 80, targetForce: maxWheelForce * 0.8, isMaxPoint: false },
            { percentage: 100, targetForce: maxWheelForce * 1.0, isMaxPoint: true }
        ];

        // 标准值单元格ID
        const standardValueCells = ['H7', 'H9', 'H11', 'H13', 'H15'];

        // 填充标准值
        console.log('\n填充标准值:');
        standardValueCells.forEach((cellId, index) => {
            if (index < standardValues.length) {
                const point = standardValues[index];
                let standardValue;
                if (method === 'weight') {
                    // 砝码检定法
                    standardValue = calculateClosestForce(point.targetForce, point.isMaxPoint, leverageRatio, weightMass);
                } else {
                    // 测力计检定法
                    standardValue = Math.round(point.targetForce);
                }
                console.log(`填充标准值单元格 ${cellId}: ${standardValue}`);
                fillInput(cellId, standardValue);
                // 更新standardValues中的实际值
                standardValues[index].actualValue = standardValue;
            }
        });

        // 示值单元格ID（十行五列）
        const measuredValueCells = [
            // 第一组：对应H7的标准值
            ['K7', 'M7', 'N7', 'O7', 'Q7'],  // 左
            ['K8', 'M8', 'N8', 'O8', 'Q8'],  // 右
            // 第二组：对应H9的标准值
            ['K9', 'M9', 'N9', 'O9', 'Q9'],  // 左
            ['K10', 'M10', 'N10', 'O10', 'Q10'],  // 右
            // 第三组：对应H11的标准值
            ['K11', 'M11', 'N11', 'O11', 'Q11'],  // 左
            ['K12', 'M12', 'N12', 'O12', 'Q12'],  // 右
            // 第四组：对应H13的标准值
            ['K13', 'M13', 'N13', 'O13', 'Q13'],  // 左
            ['K14', 'M14', 'N14', 'O14', 'Q14'],  // 右
            // 第五组：对应H15的标准值
            ['K15', 'M15', 'N15', 'O15', 'Q15'],  // 左
            ['K16', 'M16', 'N16', 'O16', 'Q16']   // 右
        ];

        // 填充示值
        console.log('\n填充示值:');
        measuredValueCells.forEach((rowCells, rowIndex) => {
            const standardIndex = Math.floor(rowIndex / 2); // 每两行对应一个标准值
            if (standardIndex < standardValues.length) {
                const standardValue = standardValues[standardIndex].actualValue;
                console.log(`填充第${rowIndex + 1}行，标准值: ${standardValue}`);
                rowCells.forEach(cellId => {
                    const measuredValue = generateValue(standardValue, errorSign);
                    fillInput(cellId, measuredValue);
                });
            }
        });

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
