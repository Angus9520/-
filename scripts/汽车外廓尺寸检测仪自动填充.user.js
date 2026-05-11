// ==UserScript==
// @name         汽车外廓尺寸检测仪自动填充
// @namespace    http://tampermonkey.net/
// @version      1.0
// @description  自动填充汽车外廓尺寸检测仪的测量值，根据标准值生成正负10以内的随机数，误差符号一致
// @author       You
// @match        https://jxgzjcym.scboris.com:10443/api.php/Global/templethtml*templet_id=100157*
// @icon         https://www.google.com/s2/favicons?sz=64&domain=scboris.com
// @grant        none
// @run-at       document-end
// ==/UserScript==

console.log('新记录自动填充脚本已加载');

// 等待页面完全加载
window.addEventListener('load', function() {
    console.log('页面加载完成，开始创建控制面板');

    // 创建控制面板
    createControlPanel();
});

// 同时监听DOMContentLoaded事件
document.addEventListener('DOMContentLoaded', function() {
    console.log('DOM加载完成，开始创建控制面板');

    // 创建控制面板
    createControlPanel();
});

// 创建控制面板函数
function createControlPanel() {
    console.log('创建控制面板');

    // 检查是否已存在控制面板
    if (document.getElementById('newRecordControlPanel')) {
        console.log('控制面板已存在');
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
        container.id = 'newRecordControlPanel';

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
        title.textContent = '汽车外廓尺寸检测仪 - 自动填充';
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

// 自动填充数据函数
function autoFillData() {
    console.log('开始自动填充数据');

    // 生成全局统一的误差符号
    const errorSign = Math.random() > 0.5 ? 1 : -1;
    console.log('误差符号:', errorSign);

    // 定义需要填充的行号范围
    // 从用户选择的元素来看，可能是从第6行到第14行
    const startRow = 6;
    const endRow = 14;

    // 填充每一行
    for (let row = startRow; row <= endRow; row++) {
        // 获取标准值
        const standardInput = document.getElementById('D' + row);
        if (!standardInput) {
            console.error(`未找到标准值元素 D${row}`);
            continue;
        }

        const standardValue = parseFloat(standardInput.value);
        if (isNaN(standardValue)) {
            console.error(`标准值 D${row} 不是有效的数字:`, standardInput.value);
            continue;
        }

        console.log(`填充第${row}行，标准值: ${standardValue}`);

        // 生成三个测量值（正负10以内的随机数，整数）
        const m1 = generateValue(standardValue, errorSign);
        const m2 = generateValue(standardValue, errorSign);
        const m3 = generateValue(standardValue, errorSign);

        console.log(`测量值: ${m1}, ${m2}, ${m3}`);

        // 填充到对应的单元格
        // G列、K列、O列是测量值
        setValue('G' + row, m1);
        setValue('K' + row, m2);
        setValue('O' + row, m3);
    }

    console.log('自动填充完成');
    alert('自动填充完成！');
}

// 生成随机值（正负10以内的整数）
function generateValue(base, errorSign) {
    // 生成0-10之间的随机数
    const randomOffset = Math.floor(Math.random() * 11);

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

// 设置输入值
function setValue(id, value) {
    const input = document.getElementById(id);
    if (input) {
        input.value = value;
        // 触发事件
        input.dispatchEvent(new Event('input', { bubbles: true }));
        input.dispatchEvent(new Event('change', { bubbles: true }));
        console.log(`设置 ${id} = ${value}`);
    } else {
        console.error(`未找到元素 ${id}`);
    }
}
