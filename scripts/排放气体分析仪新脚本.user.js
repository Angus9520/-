// ==UserScript==
// @name         排放气体分析仪自动填充
// @namespace    http://tampermonkey.net/
// @version      1.0
// @description  自动填充排放气体分析仪的测量值
// @author       You
// @match        https://jxgzjcym.scboris.com:10443/api.php/Global/templethtml?*templet_id=100476*
// @icon         https://www.google.com/s2/favicons?sz=64&domain=scboris.com
// @grant        none
// @run-at       document-end
// ==/UserScript==

console.log('排放气体分析仪自动填充脚本已加载');

window.addEventListener('load', function() {
    console.log('页面加载完成，开始创建控制面板');
    createControlPanel();
});

document.addEventListener('DOMContentLoaded', function() {
    console.log('DOM加载完成，开始创建控制面板');
    createControlPanel();
});

function createControlPanel() {
    if (document.getElementById('emissionControlPanel')) {
        console.log('控制面板已存在');
        return;
    }

    if (!document.body) {
        console.error('document.body不存在，1秒后重试');
        setTimeout(createControlPanel, 1000);
        return;
    }

    try {
        const container = document.createElement('div');
        container.id = 'emissionControlPanel';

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

        const title = document.createElement('h3');
        title.textContent = '排放气体分析仪 - 自动填充';
        title.style.cssText = 'margin: 0; font-size: 16px; font-weight: bold; color: #333;';
        container.appendChild(title);

        const pefContainer = document.createElement('div');
        pefContainer.style.display = 'flex';
        pefContainer.style.alignItems = 'center';
        pefContainer.style.gap = '10px';

        const pefLabel = document.createElement('label');
        pefLabel.textContent = 'PEF值:';
        pefLabel.style.fontSize = '14px';

        const pefInput = document.createElement('input');
        pefInput.type = 'number';
        pefInput.id = 'pefInput';
        pefInput.style.padding = '5px';
        pefInput.style.border = '1px solid #ddd';
        pefInput.style.borderRadius = '3px';
        pefInput.style.fontSize = '14px';
        pefInput.min = '0';
        pefInput.step = '0.01';

        pefContainer.appendChild(pefLabel);
        pefContainer.appendChild(pefInput);
        container.appendChild(pefContainer);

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

        button.addEventListener('click', function() {
            console.log('自动填充按钮被点击');
            autoFillData();
        });

        container.appendChild(button);
        document.body.appendChild(container);
        console.log('控制面板已成功添加到页面');

    } catch (error) {
        console.error('创建控制面板时发生错误:', error);
    }
}

function autoFillData() {
    console.log('开始自动填充数据');

    const globalErrorSign = Math.random() > 0.5 ? 1 : -1;
    console.log('全局误差符号:', globalErrorSign);

    const pefInput = document.getElementById('pefInput');
    if (!pefInput) {
        console.error('未找到控制面板上的PEF输入框');
        return;
    }

    const pefValue = parseFloat(pefInput.value);
    if (isNaN(pefValue)) {
        console.error(`PEF值不是有效的数字:`, pefInput.value);
        alert('请在控制面板上输入有效的PEF值');
        return;
    }

    console.log('PEF值:', pefValue);

    // PEF值填入单元格
    const pefCells = [
        'E15', 'E16', 'E17', 'E18',
        'E19', 'E20', 'E21', 'E22',
        'E23', 'E24', 'E25', 'E26',
        'E27', 'E28', 'E29', 'E30',
        'E31', 'E32', 'E33', 'E34',
        'I77', 'I78'
    ];

    pefCells.forEach(cellId => {
        setValue(cellId, pefValue.toFixed(2));
    });
    console.log('PEF值已填充到所有指定单元格');

    // HC气体：系数值H15-H38，测量值H42-H47
    console.log('开始填充HC气体数据');
    const hcCoefficientCells = ['H15', 'H16', 'H17', 'H18', 'H19', 'H20', 'H21', 'H22',
                               'H23', 'H24', 'H25', 'H26', 'H27', 'H28', 'H29', 'H30',
                               'H31', 'H32', 'H33', 'H34', 'H35', 'H36', 'H37', 'H38'];
    const hcMeasurementCells = ['H42', 'H43', 'H44', 'H45', 'H46', 'H47'];

    hcCoefficientCells.forEach((cellId, index) => {
        const coefficientInput = document.getElementById(cellId);
        if (coefficientInput && coefficientInput.value) {
            const coefficientValue = parseFloat(coefficientInput.value);
            if (!isNaN(coefficientValue)) {
                const baseValue = coefficientValue * pefValue;
                const measurementCell = hcMeasurementCells[index % hcMeasurementCells.length];
                const measuredValue = generateValue(baseValue, globalErrorSign);
                setValue(measurementCell, measuredValue);
                console.log(`HC气体: 系数值${coefficientValue}, 基础值${baseValue}, 测量值${measuredValue}填入${measurementCell}`);
            }
        }
    });
    console.log('HC气体数据自动填充完成');

    // CO气体：标准值H51-H56，测量值H60-H65
    console.log('开始填充CO气体数据');
    const coStandardCells = ['H51', 'H52', 'H53', 'H54', 'H55', 'H56'];
    const coMeasurementCells = ['H60', 'H61', 'H62', 'H63', 'H64', 'H65'];

    coStandardCells.forEach((cellId, index) => {
        const standardInput = document.getElementById(cellId);
        if (standardInput && standardInput.value) {
            const standardValue = parseFloat(standardInput.value);
            if (!isNaN(standardValue)) {
                const measuredValue = generateCoValue(standardValue, globalErrorSign);
                setValue(coMeasurementCells[index], measuredValue);
                console.log(`CO气体: 标准值${standardValue}, 测量值${measuredValue}填入${coMeasurementCells[index]}`);
            }
        }
    });
    console.log('CO气体数据自动填充完成');

    // CO₂气体：标准值H69-H74，测量值K15-K19
    console.log('开始填充CO₂气体数据');
    const co2StandardCells = ['H69', 'H70', 'H71', 'H72', 'H73', 'H74'];
    const co2MeasurementCells = ['K15', 'K16', 'K17', 'K18', 'K19'];

    co2StandardCells.forEach((cellId, index) => {
        const standardInput = document.getElementById(cellId);
        if (standardInput && standardInput.value) {
            const standardValue = parseFloat(standardInput.value);
            if (!isNaN(standardValue) && index < co2MeasurementCells.length) {
                const measuredValue = generateCoValue(standardValue, globalErrorSign);
                setValue(co2MeasurementCells[index], measuredValue);
                console.log(`CO₂气体: 标准值${standardValue}, 测量值${measuredValue}填入${co2MeasurementCells[index]}`);
            }
        }
    });
    console.log('CO₂气体数据自动填充完成');

    // O₂气体：标准值K23-K27，测量值K31-K34
    console.log('开始填充O₂气体数据');
    const o2StandardCells = ['K23', 'K24', 'K25', 'K26', 'K27'];
    const o2MeasurementCells = ['K31', 'K32', 'K33', 'K34'];

    o2StandardCells.forEach((cellId, index) => {
        const standardInput = document.getElementById(cellId);
        if (standardInput && standardInput.value) {
            const standardValue = parseFloat(standardInput.value);
            if (!isNaN(standardValue) && index < o2MeasurementCells.length) {
                const measuredValue = generateO2Value(standardValue, globalErrorSign);
                setValue(o2MeasurementCells[index], measuredValue);
                console.log(`O₂气体: 标准值${standardValue}, 测量值${measuredValue}填入${o2MeasurementCells[index]}`);
            }
        }
    });
    console.log('O₂气体数据自动填充完成');

    // NO气体：标准值Q18-Q22，测量值Q26-Q30
    console.log('开始填充NO气体数据');
    const noStandardCells = ['Q18', 'Q19', 'Q20', 'Q21', 'Q22'];
    const noMeasurementCells = ['Q26', 'Q27', 'Q28', 'Q29', 'Q30'];

    noStandardCells.forEach((cellId, index) => {
        const standardInput = document.getElementById(cellId);
        if (standardInput && standardInput.value) {
            const standardValue = parseFloat(standardInput.value);
            if (!isNaN(standardValue) && index < noMeasurementCells.length) {
                const measuredValue = generateNOValue(standardValue, globalErrorSign);
                setValue(noMeasurementCells[index], measuredValue);
                console.log(`NO气体: 标准值${standardValue}, 测量值${measuredValue}填入${noMeasurementCells[index]}`);
            }
        }
    });
    console.log('NO气体数据自动填充完成');

    console.log('排放气体分析仪数据自动填充完成！');
    alert('排放气体分析仪数据自动填充完成！');
}

function setValue(elementId, value) {
    const element = document.getElementById(elementId);
    if (element) {
        element.value = value;
        element.dispatchEvent(new Event('input', { bubbles: true }));
        element.dispatchEvent(new Event('change', { bubbles: true }));
        element.dispatchEvent(new Event('focus', { bubbles: true }));
        element.dispatchEvent(new Event('blur', { bubbles: true }));
        console.log(`已将值 ${value} 填入元素 ${elementId}`);
    } else {
        console.warn(`未找到元素 ${elementId}`);
    }
}

function generateValue(base, errorSign) {
    const maxError = base * 0.03;
    const randomOffset = Math.random() * maxError;
    let value;
    if (errorSign > 0) {
        value = base + randomOffset;
    } else {
        value = base - randomOffset;
    }
    const minValue = base * 0.97;
    const maxValue = base * 1.03;
    value = Math.max(minValue, Math.min(maxValue, value));
    return Math.round(value);
}

function generateCoValue(base, errorSign) {
    const maxError = base * 0.03;
    const randomOffset = Math.random() * maxError;
    let value;
    if (errorSign > 0) {
        value = base + randomOffset;
    } else {
        value = base - randomOffset;
    }
    const minValue = base * 0.97;
    const maxValue = base * 1.03;
    value = Math.max(minValue, Math.min(maxValue, value));
    return value.toFixed(2);
}

function generateO2Value(base, errorSign) {
    const maxError = base * 0.05;
    const randomOffset = Math.random() * maxError;
    let value;
    if (errorSign > 0) {
        value = base + randomOffset;
    } else {
        value = base - randomOffset;
    }
    const minValue = base * 0.95;
    const maxValue = base * 1.05;
    value = Math.max(minValue, Math.min(maxValue, value));
    return value.toFixed(2);
}

function generateNOValue(base, errorSign) {
    const maxError = base * 0.04;
    const randomOffset = Math.random() * maxError;
    let value;
    if (errorSign > 0) {
        value = base + randomOffset;
    } else {
        value = base - randomOffset;
    }
    const minValue = base * 0.96;
    const maxValue = base * 1.04;
    value = Math.max(minValue, Math.min(maxValue, value));
    return Math.round(value);
}