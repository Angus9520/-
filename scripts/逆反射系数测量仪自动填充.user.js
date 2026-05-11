// ==UserScript==
// @name         逆反射系数测量仪自动填充
// @namespace    http://tampermonkey.net/
// @version      1.0
// @description  自动填充逆反射系数测量仪校准记录数据，根据标准值和允许误差范围生成测量值
// @author       You
// @match        https://jxgzjcym.scboris.com:10443/api.php/Global/templethtml*templet_id=100085*
// @icon         https://www.google.com/s2/favicons?sz=64&domain=scboris.com
// @grant        none
// @run-at       document-end
// ==/UserScript==

// 简化版本：直接在页面加载后创建控制面板
console.log('逆反射系数测量仪自动填充脚本已加载');

// 等待页面完全加载
window.addEventListener('load', function() {
    console.log('页面加载完成，开始创建控制面板');

    // 创建控制面板
    createSimpleControlPanel();
});

// 同时监听DOMContentLoaded事件
document.addEventListener('DOMContentLoaded', function() {
    console.log('DOM加载完成，开始创建控制面板');

    // 创建控制面板
    createSimpleControlPanel();
});

// 简单的控制面板创建函数
function createSimpleControlPanel() {
    console.log('创建简单控制面板');

    // 检查是否已存在控制面板
    if (document.getElementById('reflectometerControlPanel')) {
        console.log('控制面板已存在');
        return;
    }

    // 检查document.body是否存在
    if (!document.body) {
        console.error('document.body不存在，1秒后重试');
        setTimeout(createSimpleControlPanel, 1000);
        return;
    }

    try {
        // 创建一个非常简单的控制面板
        const panel = document.createElement('div');
        panel.id = 'reflectometerControlPanel';

        // 使用与其他脚本一致的样式
        panel.style.position = 'fixed';
        panel.style.bottom = '20px'; // 放在右下角，与其他脚本一致
        panel.style.right = '20px';
        panel.style.zIndex = '9999';
        panel.style.backgroundColor = 'white';
        panel.style.color = 'black';
        panel.style.padding = '15px';
        panel.style.border = '1px solid #ddd';
        panel.style.borderRadius = '5px';
        panel.style.fontSize = '16px';
        panel.style.fontWeight = 'normal';
        panel.style.boxShadow = '0 2px 10px rgba(0, 0, 0, 0.2)';
        panel.style.display = 'flex';
        panel.style.flexDirection = 'column';
        panel.style.gap = '10px';
        panel.style.minWidth = '300px';
        panel.style.fontFamily = 'Arial, sans-serif';

        // 添加标题
        const title = document.createElement('h3');
        title.textContent = '逆反射系数测量仪 - 自动填充';
        title.style.cssText = 'margin: 0; font-size: 16px; font-weight: bold; color: #333;';
        panel.appendChild(title);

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

        panel.appendChild(button);

        // 添加到页面
        document.body.appendChild(panel);
        console.log('控制面板已成功添加到页面');

        // 移除过于明显的alert提示，与其他脚本保持一致

    } catch (error) {
        console.error('创建控制面板时发生错误:', error);
        // 移除过于明显的alert提示，与其他脚本保持一致
    }
}

// 自动填充数据函数
function autoFillData() {
    console.log('开始自动填充数据');

    // 生成全局统一的误差符号
    const errorSign = Math.random() > 0.5 ? 1 : -1;
    console.log('误差符号:', errorSign);

    // 定义需要填充的行号
    const rows = [5, 6, 7, 8, 9, 10, 11, 12, 13, 14, 15, 16, 17, 18, 19];

    // 填充每一行
    rows.forEach(row => {
        // 获取标准值
        const standardInput = document.getElementById('D' + row);
        if (!standardInput) {
            console.error(`未找到标准值元素 D${row}`);
            return;
        }

        const standardValue = parseFloat(standardInput.value);
        if (isNaN(standardValue)) {
            console.error(`标准值 D${row} 不是有效的数字:`, standardInput.value);
            return;
        }

        console.log(`填充第${row}行，标准值: ${standardValue}`);

        // 生成三个测量值
        const m1 = generateValue(standardValue, errorSign);
        const m2 = generateValue(standardValue, errorSign);
        const m3 = generateValue(standardValue, errorSign);

        console.log(`测量值: ${m1}, ${m2}, ${m3}`);

        // 填充到对应的单元格
        // G列、J列、M列是测量值
        setValue('G' + row, m1);
        setValue('J' + row, m2);
        setValue('M' + row, m3);
    });

    console.log('自动填充完成');
    alert('自动填充完成！');
}

// 生成随机值
function generateValue(base, errorSign) {
    let value;

    if (base > 30) {
        // 当标准值 > 30 时，测量值是标准值正负 3% 的随机数
        const min = base * (1 - 3 / 100);
        const max = base * (1 + 3 / 100);

        if (errorSign > 0) {
            // 正误差
            value = base + Math.random() * (max - base);
        } else {
            // 负误差
            value = min + Math.random() * (base - min);
        }
    } else {
        // 当标准值 ≤ 30 时，测量值是正负 1 以内的随机数
        if (errorSign > 0) {
            // 正误差
            value = base + Math.random() * 1;
        } else {
            // 负误差
            value = base - Math.random() * 1;
        }
    }

    // 严格保留一位小数
    return value.toFixed(1);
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
