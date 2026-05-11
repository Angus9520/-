// ==UserScript==
// @name         排放气体测试仪自动填充
// @namespace    http://tampermonkey.net/
// @version      1.0
// @description  自动填充排放气体测试仪的测量值，根据输入的系数生成±3%误差范围内的随机数
// @author       You
// @match        https://jxgzjcym.scboris.com:10443/api.php/Global/templethtml?*templet_id=100105*
// @icon         https://www.google.com/s2/favicons?sz=64&domain=scboris.com
// @grant        none
// @run-at       document-end
// ==/UserScript==

console.log('排放气体测试仪自动填充脚本已加载');

// 等待页面完全加载
window.addEventListener('load', function() {
    console.log('页面加载完成，开始创建控制面板');
    createControlPanel();
});

// 同时监听DOMContentLoaded事件
document.addEventListener('DOMContentLoaded', function() {
    console.log('DOM加载完成，开始创建控制面板');
    createControlPanel();
});

// 创建控制面板函数
function createControlPanel() {
    console.log('创建控制面板');

    // 检查是否已存在控制面板
    if (document.getElementById('emissionControlPanel')) {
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
        container.id = 'emissionControlPanel';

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
        title.textContent = '排放气体测试仪 - 自动填充';
        title.style.cssText = 'margin: 0; font-size: 16px; font-weight: bold; color: #333;';
        container.appendChild(title);

        // 添加PEF输入框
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

    // 生成全局统一的误差符号，确保所有行的误差方向一致
    const globalErrorSign = Math.random() > 0.5 ? 1 : -1;
    console.log('全局误差符号:', globalErrorSign);

    // 获取控制面板上的PEF输入值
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
    
    // 将PEF值填入到页面的PEF输入框中
    const pagePefInput = document.getElementById('PEF');
    if (pagePefInput) {
        pagePefInput.value = pefValue;
        // 触发事件，确保Angular能感知到值的变化
        pagePefInput.dispatchEvent(new Event('input', { bubbles: true }));
        pagePefInput.dispatchEvent(new Event('change', { bubbles: true }));
        pagePefInput.dispatchEvent(new Event('focus', { bubbles: true }));
        pagePefInput.dispatchEvent(new Event('blur', { bubbles: true }));
        console.log(`已将PEF值 ${pefValue} 填入到页面的PEF输入框`);
    } else {
        console.error('未找到页面上的PEF输入框');
    }

    // 处理HC气体的四行三列数据
    // 根据用户选择的元素，我们可以看到以下输入框：C5, G5, I5, K5, PEF, K8
    
    // 定义HC气体的四行
    const hcRows = ['5', '6', '7', '8'];
    
    // 填充HC气体的数据
    hcRows.forEach(row => {
        // 使用全局统一的误差符号，确保所有行的误差方向一致
        console.log(`第${row}行使用误差符号:`, globalErrorSign);

        // 获取系数值（假设系数在C列）
        const coefficientInput = document.getElementById('C' + row);
        if (!coefficientInput) {
            console.error(`未找到系数元素 C${row}`);
            return;
        }

        const coefficientValue = parseFloat(coefficientInput.value);
        if (isNaN(coefficientValue)) {
            console.error(`系数值 C${row} 不是有效的数字:`, coefficientInput.value);
            return;
        }

        // 计算基础值：系数 × PEF值
        const baseValue = coefficientValue * pefValue;
        console.log(`填充第${row}行，系数值: ${coefficientValue}, PEF值: ${pefValue}, 基础值: ${baseValue}`);

        // 填充三列测量值（G, I, K列）
        const hcColumns = ['G', 'I', 'K'];
        const measuredValues = [];
        
        hcColumns.forEach(col => {
            const measuredValue = generateValue(baseValue, globalErrorSign);
            measuredValues.push(measuredValue);
            setValue(col + row, measuredValue);
        });
        
        // 计算平均值并验证误差范围
        const averageValue = measuredValues.reduce((sum, val) => sum + val, 0) / measuredValues.length;
        const errorPercentage = ((averageValue - baseValue) / baseValue) * 100;
        console.log(`第${row}行平均值: ${averageValue}, 误差百分比: ${errorPercentage.toFixed(2)}%`);
        
        // 确保平均值误差在±3%以内
        if (Math.abs(errorPercentage) > 3) {
            console.warn(`第${row}行平均值误差超出范围: ${errorPercentage.toFixed(2)}%`);
            // 重新生成数据直到误差在范围内
            let retryCount = 0;
            const maxRetries = 5;
            let currentErrorPercentage = errorPercentage;
            
            while (Math.abs(currentErrorPercentage) > 3 && retryCount < maxRetries) {
                retryCount++;
                console.log(`第${retryCount}次重试...`);
                
                // 重新生成并填充数据
                const newMeasuredValues = [];
                hcColumns.forEach((col, index) => {
                    const newMeasuredValue = generateValue(baseValue, globalErrorSign);
                    newMeasuredValues.push(newMeasuredValue);
                    setValue(col + row, newMeasuredValue);
                });
                
                // 重新计算平均值和误差
                const newAverageValue = newMeasuredValues.reduce((sum, val) => sum + val, 0) / newMeasuredValues.length;
                currentErrorPercentage = ((newAverageValue - baseValue) / baseValue) * 100;
                
                if (Math.abs(currentErrorPercentage) <= 3) {
                    console.log(`重试成功！第${row}行新平均值: ${newAverageValue}, 误差百分比: ${currentErrorPercentage.toFixed(2)}%`);
                    break;
                }
            }
            
            if (retryCount >= maxRetries) {
                console.warn(`达到最大重试次数，第${row}行平均值误差可能仍超出范围`);
            }
        }
    });

    console.log('HC气体数据自动填充完成');
    
    // 处理CO气体的四行三列数据
    console.log('开始填充CO气体数据');
    const coRows = ['9', '10', '11', '12'];
    
    coRows.forEach(row => {
        // 获取标准值（C列）
        const standardInput = document.getElementById('C' + row);
        if (!standardInput) {
            console.error(`未找到CO标准值元素 C${row}`);
            return;
        }

        const standardValue = parseFloat(standardInput.value);
        if (isNaN(standardValue)) {
            console.error(`CO标准值 C${row} 不是有效的数字:`, standardInput.value);
            return;
        }

        console.log(`填充CO气体第${row}行，标准值: ${standardValue}`);

        // 填充三列测量值（G, I, K列）
        const coColumns = ['G', 'I', 'K'];
        const coMeasuredValues = [];
        
        coColumns.forEach(col => {
            const measuredValue = generateCoValue(standardValue, globalErrorSign);
            coMeasuredValues.push(measuredValue);
            setValue(col + row, measuredValue);
        });
        
        // 计算平均值并验证误差范围
        const coAverageValue = coMeasuredValues.reduce((sum, val) => sum + val, 0) / coMeasuredValues.length;
        const coErrorPercentage = ((coAverageValue - standardValue) / standardValue) * 100;
        console.log(`CO气体第${row}行平均值: ${coAverageValue}, 误差百分比: ${coErrorPercentage.toFixed(2)}%`);
        
        // 确保平均值误差在±3%以内
        if (Math.abs(coErrorPercentage) > 3) {
            console.warn(`CO气体第${row}行平均值误差超出范围: ${coErrorPercentage.toFixed(2)}%`);
            // 重新生成数据直到误差在范围内
            let retryCount = 0;
            const maxRetries = 5;
            let currentErrorPercentage = coErrorPercentage;
            
            while (Math.abs(currentErrorPercentage) > 3 && retryCount < maxRetries) {
                retryCount++;
                console.log(`CO气体第${retryCount}次重试...`);
                
                // 重新生成并填充数据
                const newCoMeasuredValues = [];
                coColumns.forEach((col, index) => {
                    const newMeasuredValue = generateCoValue(standardValue, globalErrorSign);
                    newCoMeasuredValues.push(newMeasuredValue);
                    setValue(col + row, newMeasuredValue);
                });
                
                // 重新计算平均值和误差
                const newCoAverageValue = newCoMeasuredValues.reduce((sum, val) => sum + val, 0) / newCoMeasuredValues.length;
                currentErrorPercentage = ((newCoAverageValue - standardValue) / standardValue) * 100;
                
                if (Math.abs(currentErrorPercentage) <= 3) {
                    console.log(`CO气体重试成功！第${row}行新平均值: ${newCoAverageValue}, 误差百分比: ${currentErrorPercentage.toFixed(2)}%`);
                    break;
                }
            }
            
            if (retryCount >= maxRetries) {
                console.warn(`CO气体达到最大重试次数，第${row}行平均值误差可能仍超出范围`);
            }
        }
    });
    
    console.log('CO气体数据自动填充完成');
    
    // 处理CO₂气体的四行三列数据
    console.log('开始填充CO₂气体数据');
    const co2Rows = ['13', '14', '15', '16'];
    
    co2Rows.forEach(row => {
        // 获取标准值（C列）
        const standardInput = document.getElementById('C' + row);
        if (!standardInput) {
            console.error(`未找到CO₂标准值元素 C${row}`);
            return;
        }

        const standardValue = parseFloat(standardInput.value);
        if (isNaN(standardValue)) {
            console.error(`CO₂标准值 C${row} 不是有效的数字:`, standardInput.value);
            return;
        }

        console.log(`填充CO₂气体第${row}行，标准值: ${standardValue}`);

        // 填充三列测量值（G, I, K列）
        const co2Columns = ['G', 'I', 'K'];
        const co2MeasuredValues = [];
        
        co2Columns.forEach(col => {
            const measuredValue = generateCoValue(standardValue, globalErrorSign);
            co2MeasuredValues.push(measuredValue);
            setValue(col + row, measuredValue);
        });
        
        // 计算平均值并验证误差范围
        const co2AverageValue = co2MeasuredValues.reduce((sum, val) => sum + val, 0) / co2MeasuredValues.length;
        const co2ErrorPercentage = ((co2AverageValue - standardValue) / standardValue) * 100;
        console.log(`CO₂气体第${row}行平均值: ${co2AverageValue}, 误差百分比: ${co2ErrorPercentage.toFixed(2)}%`);
        
        // 确保平均值误差在±3%以内
        if (Math.abs(co2ErrorPercentage) > 3) {
            console.warn(`CO₂气体第${row}行平均值误差超出范围: ${co2ErrorPercentage.toFixed(2)}%`);
            // 重新生成数据直到误差在范围内
            let retryCount = 0;
            const maxRetries = 5;
            let currentErrorPercentage = co2ErrorPercentage;
            
            while (Math.abs(currentErrorPercentage) > 3 && retryCount < maxRetries) {
                retryCount++;
                console.log(`CO₂气体第${retryCount}次重试...`);
                
                // 重新生成并填充数据
                const newCo2MeasuredValues = [];
                co2Columns.forEach((col, index) => {
                    const newMeasuredValue = generateCoValue(standardValue, globalErrorSign);
                    newCo2MeasuredValues.push(newMeasuredValue);
                    setValue(col + row, newMeasuredValue);
                });
                
                // 重新计算平均值和误差
                const newCo2AverageValue = newCo2MeasuredValues.reduce((sum, val) => sum + val, 0) / newCo2MeasuredValues.length;
                currentErrorPercentage = ((newCo2AverageValue - standardValue) / standardValue) * 100;
                
                if (Math.abs(currentErrorPercentage) <= 3) {
                    console.log(`CO₂气体重试成功！第${row}行新平均值: ${newCo2AverageValue}, 误差百分比: ${currentErrorPercentage.toFixed(2)}%`);
                    break;
                }
            }
            
            if (retryCount >= maxRetries) {
                console.warn(`CO₂气体达到最大重试次数，第${row}行平均值误差可能仍超出范围`);
            }
        }
    });
    
    console.log('CO₂气体数据自动填充完成');
    
    // 处理O₂的四行三列数据
    console.log('开始填充O₂数据');
    const o2Rows = ['17', '18', '19', '20'];
    
    o2Rows.forEach(row => {
        // 获取标准值（C列）
        const standardInput = document.getElementById('C' + row);
        if (!standardInput) {
            console.error(`未找到O₂标准值元素 C${row}`);
            return;
        }

        const standardValue = parseFloat(standardInput.value);
        if (isNaN(standardValue)) {
            console.error(`O₂标准值 C${row} 不是有效的数字:`, standardInput.value);
            return;
        }

        console.log(`填充O₂第${row}行，标准值: ${standardValue}`);

        // 填充三列测量值（G, I, K列）
        const o2Columns = ['G', 'I', 'K'];
        const o2MeasuredValues = [];
        
        o2Columns.forEach(col => {
            const measuredValue = generateO2Value(standardValue, globalErrorSign);
            o2MeasuredValues.push(measuredValue);
            setValue(col + row, measuredValue);
        });
        
        // 计算平均值并验证误差范围
        const o2AverageValue = o2MeasuredValues.reduce((sum, val) => sum + val, 0) / o2MeasuredValues.length;
        const o2ErrorPercentage = ((o2AverageValue - standardValue) / standardValue) * 100;
        console.log(`O₂第${row}行平均值: ${o2AverageValue}, 误差百分比: ${o2ErrorPercentage.toFixed(2)}%`);
        
        // 确保平均值误差在±5%以内
        if (Math.abs(o2ErrorPercentage) > 5) {
            console.warn(`O₂第${row}行平均值误差超出范围: ${o2ErrorPercentage.toFixed(2)}%`);
            // 重新生成数据直到误差在范围内
            let retryCount = 0;
            const maxRetries = 5;
            let currentErrorPercentage = o2ErrorPercentage;
            
            while (Math.abs(currentErrorPercentage) > 5 && retryCount < maxRetries) {
                retryCount++;
                console.log(`O₂第${retryCount}次重试...`);
                
                // 重新生成并填充数据
                const newO2MeasuredValues = [];
                o2Columns.forEach((col, index) => {
                    const newMeasuredValue = generateO2Value(standardValue, globalErrorSign);
                    newO2MeasuredValues.push(newMeasuredValue);
                    setValue(col + row, newMeasuredValue);
                });
                
                // 重新计算平均值和误差
                const newO2AverageValue = newO2MeasuredValues.reduce((sum, val) => sum + val, 0) / newO2MeasuredValues.length;
                currentErrorPercentage = ((newO2AverageValue - standardValue) / standardValue) * 100;
                
                if (Math.abs(currentErrorPercentage) <= 5) {
                    console.log(`O₂重试成功！第${row}行新平均值: ${newO2AverageValue}, 误差百分比: ${currentErrorPercentage.toFixed(2)}%`);
                    break;
                }
            }
            
            if (retryCount >= maxRetries) {
                console.warn(`O₂达到最大重试次数，第${row}行平均值误差可能仍超出范围`);
            }
        }
    });
    
    console.log('O₂数据自动填充完成');
    
    // 处理NO气体的四行三列数据
    console.log('开始填充NO气体数据');
    const noRows = ['21', '22', '23', '24'];
    
    noRows.forEach(row => {
        // 获取标准值（C列）
        const standardInput = document.getElementById('C' + row);
        if (!standardInput) {
            console.error(`未找到NO标准值元素 C${row}`);
            return;
        }

        const standardValue = parseFloat(standardInput.value);
        if (isNaN(standardValue)) {
            console.error(`NO标准值 C${row} 不是有效的数字:`, standardInput.value);
            return;
        }

        console.log(`填充NO气体第${row}行，标准值: ${standardValue}`);

        // 填充三列测量值（G, I, K列）
        const noColumns = ['G', 'I', 'K'];
        const noMeasuredValues = [];
        
        noColumns.forEach(col => {
            const measuredValue = generateNOValue(standardValue, globalErrorSign);
            noMeasuredValues.push(measuredValue);
            setValue(col + row, measuredValue);
        });
        
        // 计算平均值并验证误差范围
        const noAverageValue = noMeasuredValues.reduce((sum, val) => sum + val, 0) / noMeasuredValues.length;
        const noErrorPercentage = ((noAverageValue - standardValue) / standardValue) * 100;
        console.log(`NO气体第${row}行平均值: ${noAverageValue}, 误差百分比: ${noErrorPercentage.toFixed(2)}%`);
        
        // 确保平均值误差在±4%以内
        if (Math.abs(noErrorPercentage) > 4) {
            console.warn(`NO气体第${row}行平均值误差超出范围: ${noErrorPercentage.toFixed(2)}%`);
            // 重新生成数据直到误差在范围内
            let retryCount = 0;
            const maxRetries = 5;
            let currentErrorPercentage = noErrorPercentage;
            
            while (Math.abs(currentErrorPercentage) > 4 && retryCount < maxRetries) {
                retryCount++;
                console.log(`NO气体第${retryCount}次重试...`);
                
                // 重新生成并填充数据
                const newNoMeasuredValues = [];
                noColumns.forEach((col, index) => {
                    const newMeasuredValue = generateNOValue(standardValue, globalErrorSign);
                    newNoMeasuredValues.push(newMeasuredValue);
                    setValue(col + row, newMeasuredValue);
                });
                
                // 重新计算平均值和误差
                const newNoAverageValue = newNoMeasuredValues.reduce((sum, val) => sum + val, 0) / newNoMeasuredValues.length;
                currentErrorPercentage = ((newNoAverageValue - standardValue) / standardValue) * 100;
                
                if (Math.abs(currentErrorPercentage) <= 4) {
                    console.log(`NO气体重试成功！第${row}行新平均值: ${newNoAverageValue}, 误差百分比: ${currentErrorPercentage.toFixed(2)}%`);
                    break;
                }
            }
            
            if (retryCount >= maxRetries) {
                console.warn(`NO气体达到最大重试次数，第${row}行平均值误差可能仍超出范围`);
            }
        }
    });
    
    console.log('NO气体数据自动填充完成');
    
    // 处理HC气体的重复性数据
    console.log('开始填充HC气体重复性数据');
    
    // 获取HC气体的标准值（G5）
    const hcRepeatStandardInput = document.getElementById('G5');
    if (!hcRepeatStandardInput) {
        console.error('未找到HC重复性标准值元素 G5');
        return;
    }

    const hcRepeatStandardValue = parseFloat(hcRepeatStandardInput.value);
    if (isNaN(hcRepeatStandardValue)) {
        console.error('HC重复性标准值 G5 不是有效的数字:', hcRepeatStandardInput.value);
        return;
    }

    console.log(`HC气体重复性标准值: ${hcRepeatStandardValue}`);

    // 定义HC重复性数据的输入框
    const hcRepeatInputs = ['H28', 'J28', 'L28', 'N28', 'P28', 'R28'];
    const hcRepeatMeasuredValues = [];
    
    hcRepeatInputs.forEach(inputId => {
        const measuredValue = generateHCRepeatValue(hcRepeatStandardValue, globalErrorSign);
        hcRepeatMeasuredValues.push(measuredValue);
        setValue(inputId, measuredValue);
    });
    
    // 计算平均值并验证误差范围
    const hcRepeatAverageValue = hcRepeatMeasuredValues.reduce((sum, val) => sum + val, 0) / hcRepeatMeasuredValues.length;
    const hcRepeatErrorPercentage = ((hcRepeatAverageValue - hcRepeatStandardValue) / hcRepeatStandardValue) * 100;
    console.log(`HC气体重复性平均值: ${hcRepeatAverageValue}, 误差百分比: ${hcRepeatErrorPercentage.toFixed(2)}%`);
    
    // 确保平均值误差在±1%以内
    if (Math.abs(hcRepeatErrorPercentage) > 1) {
        console.warn(`HC气体重复性平均值误差超出范围: ${hcRepeatErrorPercentage.toFixed(2)}%`);
        // 重新生成数据直到误差在范围内
        let retryCount = 0;
        const maxRetries = 5;
        let currentErrorPercentage = hcRepeatErrorPercentage;
        
        while (Math.abs(currentErrorPercentage) > 1 && retryCount < maxRetries) {
            retryCount++;
            console.log(`HC气体重复性第${retryCount}次重试...`);
            
            // 重新生成并填充数据
            const newHcRepeatMeasuredValues = [];
            hcRepeatInputs.forEach(inputId => {
                const newMeasuredValue = generateHCRepeatValue(hcRepeatStandardValue, globalErrorSign);
                newHcRepeatMeasuredValues.push(newMeasuredValue);
                setValue(inputId, newMeasuredValue);
            });
            
            // 重新计算平均值和误差
            const newHcRepeatAverageValue = newHcRepeatMeasuredValues.reduce((sum, val) => sum + val, 0) / newHcRepeatMeasuredValues.length;
            currentErrorPercentage = ((newHcRepeatAverageValue - hcRepeatStandardValue) / hcRepeatStandardValue) * 100;
            
            if (Math.abs(currentErrorPercentage) <= 1) {
                console.log(`HC气体重复性重试成功！新平均值: ${newHcRepeatAverageValue}, 误差百分比: ${currentErrorPercentage.toFixed(2)}%`);
                break;
            }
        }
        
        if (retryCount >= maxRetries) {
            console.warn(`HC气体重复性达到最大重试次数，平均值误差可能仍超出范围`);
        }
    }
    
    console.log('HC气体重复性数据自动填充完成');
    
    // 处理CO气体的重复性数据
    console.log('开始填充CO气体重复性数据');
    
    // 获取CO气体的标准值（G9）
    const coRepeatStandardInput = document.getElementById('G9');
    if (!coRepeatStandardInput) {
        console.error('未找到CO重复性标准值元素 G9');
        return;
    }

    const coRepeatStandardValue = parseFloat(coRepeatStandardInput.value);
    if (isNaN(coRepeatStandardValue)) {
        console.error('CO重复性标准值 G9 不是有效的数字:', coRepeatStandardInput.value);
        return;
    }

    console.log(`CO气体重复性标准值: ${coRepeatStandardValue}`);

    // 定义CO重复性数据的输入框
    const coRepeatInputs = ['H29', 'J29', 'L29', 'N29', 'P29', 'R29'];
    const coRepeatMeasuredValues = [];
    
    coRepeatInputs.forEach(inputId => {
        const measuredValue = generateCORepeatValue(coRepeatStandardValue, globalErrorSign);
        coRepeatMeasuredValues.push(measuredValue);
        setValue(inputId, measuredValue);
    });
    
    // 计算平均值并验证误差范围
    const coRepeatAverageValue = coRepeatMeasuredValues.reduce((sum, val) => sum + parseFloat(val), 0) / coRepeatMeasuredValues.length;
    const coRepeatErrorPercentage = ((coRepeatAverageValue - coRepeatStandardValue) / coRepeatStandardValue) * 100;
    console.log(`CO气体重复性平均值: ${coRepeatAverageValue}, 误差百分比: ${coRepeatErrorPercentage.toFixed(2)}%`);
    
    // 确保平均值误差在±1%以内
    if (Math.abs(coRepeatErrorPercentage) > 1) {
        console.warn(`CO气体重复性平均值误差超出范围: ${coRepeatErrorPercentage.toFixed(2)}%`);
        // 重新生成数据直到误差在范围内
        let retryCount = 0;
        const maxRetries = 5;
        let currentErrorPercentage = coRepeatErrorPercentage;
        
        while (Math.abs(currentErrorPercentage) > 1 && retryCount < maxRetries) {
            retryCount++;
            console.log(`CO气体重复性第${retryCount}次重试...`);
            
            // 重新生成并填充数据
            const newCoRepeatMeasuredValues = [];
            coRepeatInputs.forEach(inputId => {
                const newMeasuredValue = generateCORepeatValue(coRepeatStandardValue, globalErrorSign);
                newCoRepeatMeasuredValues.push(newMeasuredValue);
                setValue(inputId, newMeasuredValue);
            });
            
            // 重新计算平均值和误差
            const newCoRepeatAverageValue = newCoRepeatMeasuredValues.reduce((sum, val) => sum + parseFloat(val), 0) / newCoRepeatMeasuredValues.length;
            currentErrorPercentage = ((newCoRepeatAverageValue - coRepeatStandardValue) / coRepeatStandardValue) * 100;
            
            if (Math.abs(currentErrorPercentage) <= 1) {
                console.log(`CO气体重复性重试成功！新平均值: ${newCoRepeatAverageValue}, 误差百分比: ${currentErrorPercentage.toFixed(2)}%`);
                break;
            }
        }
        
        if (retryCount >= maxRetries) {
            console.warn(`CO气体重复性达到最大重试次数，平均值误差可能仍超出范围`);
        }
    }
    
    console.log('CO气体重复性数据自动填充完成');
    
    // 处理CO₂气体的重复性数据
    console.log('开始填充CO₂气体重复性数据');
    
    // 获取CO₂气体的标准值（G13）
    const co2RepeatStandardInput = document.getElementById('G13');
    if (!co2RepeatStandardInput) {
        console.error('未找到CO₂重复性标准值元素 G13');
        return;
    }

    const co2RepeatStandardValue = parseFloat(co2RepeatStandardInput.value);
    if (isNaN(co2RepeatStandardValue)) {
        console.error('CO₂重复性标准值 G13 不是有效的数字:', co2RepeatStandardInput.value);
        return;
    }

    console.log(`CO₂气体重复性标准值: ${co2RepeatStandardValue}`);

    // 定义CO₂重复性数据的输入框
    const co2RepeatInputs = ['H30', 'J30', 'L30', 'N30', 'P30', 'R30'];
    const co2RepeatMeasuredValues = [];
    
    co2RepeatInputs.forEach(inputId => {
        const measuredValue = generateCO2RepeatValue(co2RepeatStandardValue, globalErrorSign);
        co2RepeatMeasuredValues.push(measuredValue);
        setValue(inputId, measuredValue);
    });
    
    // 计算平均值并验证误差范围
    const co2RepeatAverageValue = co2RepeatMeasuredValues.reduce((sum, val) => sum + parseFloat(val), 0) / co2RepeatMeasuredValues.length;
    const co2RepeatErrorPercentage = ((co2RepeatAverageValue - co2RepeatStandardValue) / co2RepeatStandardValue) * 100;
    console.log(`CO₂气体重复性平均值: ${co2RepeatAverageValue}, 误差百分比: ${co2RepeatErrorPercentage.toFixed(2)}%`);
    
    // 确保平均值误差在±1%以内
    if (Math.abs(co2RepeatErrorPercentage) > 1) {
        console.warn(`CO₂气体重复性平均值误差超出范围: ${co2RepeatErrorPercentage.toFixed(2)}%`);
        // 重新生成数据直到误差在范围内
        let retryCount = 0;
        const maxRetries = 5;
        let currentErrorPercentage = co2RepeatErrorPercentage;
        
        while (Math.abs(currentErrorPercentage) > 1 && retryCount < maxRetries) {
            retryCount++;
            console.log(`CO₂气体重复性第${retryCount}次重试...`);
            
            // 重新生成并填充数据
            const newCo2RepeatMeasuredValues = [];
            co2RepeatInputs.forEach(inputId => {
                const newMeasuredValue = generateCO2RepeatValue(co2RepeatStandardValue, globalErrorSign);
                newCo2RepeatMeasuredValues.push(newMeasuredValue);
                setValue(inputId, newMeasuredValue);
            });
            
            // 重新计算平均值和误差
            const newCo2RepeatAverageValue = newCo2RepeatMeasuredValues.reduce((sum, val) => sum + parseFloat(val), 0) / newCo2RepeatMeasuredValues.length;
            currentErrorPercentage = ((newCo2RepeatAverageValue - co2RepeatStandardValue) / co2RepeatStandardValue) * 100;
            
            if (Math.abs(currentErrorPercentage) <= 1) {
                console.log(`CO₂气体重复性重试成功！新平均值: ${newCo2RepeatAverageValue}, 误差百分比: ${currentErrorPercentage.toFixed(2)}%`);
                break;
            }
        }
        
        if (retryCount >= maxRetries) {
            console.warn(`CO₂气体重复性达到最大重试次数，平均值误差可能仍超出范围`);
        }
    }
    
    console.log('CO₂气体重复性数据自动填充完成');
    
    // 处理O₂气体的重复性数据
    console.log('开始填充O₂气体重复性数据');
    
    // 获取O₂气体的标准值（G17）
    const o2RepeatStandardInput = document.getElementById('G17');
    if (!o2RepeatStandardInput) {
        console.error('未找到O₂重复性标准值元素 G17');
        return;
    }

    const o2RepeatStandardValue = parseFloat(o2RepeatStandardInput.value);
    if (isNaN(o2RepeatStandardValue)) {
        console.error('O₂重复性标准值 G17 不是有效的数字:', o2RepeatStandardInput.value);
        return;
    }

    console.log(`O₂气体重复性标准值: ${o2RepeatStandardValue}`);

    // 定义O₂重复性数据的输入框
    const o2RepeatInputs = ['H31', 'J31', 'L31', 'N31', 'P31', 'R31'];
    const o2RepeatMeasuredValues = [];
    
    o2RepeatInputs.forEach(inputId => {
        const measuredValue = generateO2RepeatValue(o2RepeatStandardValue, globalErrorSign);
        o2RepeatMeasuredValues.push(measuredValue);
        setValue(inputId, measuredValue);
    });
    
    // 计算平均值并验证误差范围
    const o2RepeatAverageValue = o2RepeatMeasuredValues.reduce((sum, val) => sum + parseFloat(val), 0) / o2RepeatMeasuredValues.length;
    const o2RepeatErrorPercentage = ((o2RepeatAverageValue - o2RepeatStandardValue) / o2RepeatStandardValue) * 100;
    console.log(`O₂气体重复性平均值: ${o2RepeatAverageValue}, 误差百分比: ${o2RepeatErrorPercentage.toFixed(2)}%`);
    
    // 确保平均值误差在±1.7%以内
    if (Math.abs(o2RepeatErrorPercentage) > 1.7) {
        console.warn(`O₂气体重复性平均值误差超出范围: ${o2RepeatErrorPercentage.toFixed(2)}%`);
        // 重新生成数据直到误差在范围内
        let retryCount = 0;
        const maxRetries = 5;
        let currentErrorPercentage = o2RepeatErrorPercentage;
        
        while (Math.abs(currentErrorPercentage) > 1.7 && retryCount < maxRetries) {
            retryCount++;
            console.log(`O₂气体重复性第${retryCount}次重试...`);
            
            // 重新生成并填充数据
            const newO2RepeatMeasuredValues = [];
            o2RepeatInputs.forEach(inputId => {
                const newMeasuredValue = generateO2RepeatValue(o2RepeatStandardValue, globalErrorSign);
                newO2RepeatMeasuredValues.push(newMeasuredValue);
                setValue(inputId, newMeasuredValue);
            });
            
            // 重新计算平均值和误差
            const newO2RepeatAverageValue = newO2RepeatMeasuredValues.reduce((sum, val) => sum + parseFloat(val), 0) / newO2RepeatMeasuredValues.length;
            currentErrorPercentage = ((newO2RepeatAverageValue - o2RepeatStandardValue) / o2RepeatStandardValue) * 100;
            
            if (Math.abs(currentErrorPercentage) <= 1.7) {
                console.log(`O₂气体重复性重试成功！新平均值: ${newO2RepeatAverageValue}, 误差百分比: ${currentErrorPercentage.toFixed(2)}%`);
                break;
            }
        }
        
        if (retryCount >= maxRetries) {
            console.warn(`O₂气体重复性达到最大重试次数，平均值误差可能仍超出范围`);
        }
    }
    
    console.log('O₂气体重复性数据自动填充完成');
    
    // 处理NO气体的重复性数据
    console.log('开始填充NO气体重复性数据');
    
    // 获取NO气体的标准值（G21）
    const noRepeatStandardInput = document.getElementById('G21');
    if (!noRepeatStandardInput) {
        console.error('未找到NO重复性标准值元素 G21');
        return;
    }

    const noRepeatStandardValue = parseFloat(noRepeatStandardInput.value);
    if (isNaN(noRepeatStandardValue)) {
        console.error('NO重复性标准值 G21 不是有效的数字:', noRepeatStandardInput.value);
        return;
    }

    console.log(`NO气体重复性标准值: ${noRepeatStandardValue}`);

    // 定义NO重复性数据的输入框
    const noRepeatInputs = ['H32', 'J32', 'L32', 'N32', 'P32', 'R32'];
    const noRepeatMeasuredValues = [];
    
    noRepeatInputs.forEach(inputId => {
        const measuredValue = generateNORepeatValue(noRepeatStandardValue, globalErrorSign);
        noRepeatMeasuredValues.push(measuredValue);
        setValue(inputId, measuredValue);
    });
    
    // 计算平均值并验证误差范围
    const noRepeatAverageValue = noRepeatMeasuredValues.reduce((sum, val) => sum + val, 0) / noRepeatMeasuredValues.length;
    const noRepeatErrorPercentage = ((noRepeatAverageValue - noRepeatStandardValue) / noRepeatStandardValue) * 100;
    console.log(`NO气体重复性平均值: ${noRepeatAverageValue}, 误差百分比: ${noRepeatErrorPercentage.toFixed(2)}%`);
    
    // 确保平均值误差在±1.3%以内
    if (Math.abs(noRepeatErrorPercentage) > 1.3) {
        console.warn(`NO气体重复性平均值误差超出范围: ${noRepeatErrorPercentage.toFixed(2)}%`);
        // 重新生成数据直到误差在范围内
        let retryCount = 0;
        const maxRetries = 5;
        let currentErrorPercentage = noRepeatErrorPercentage;
        
        while (Math.abs(currentErrorPercentage) > 1.3 && retryCount < maxRetries) {
            retryCount++;
            console.log(`NO气体重复性第${retryCount}次重试...`);
            
            // 重新生成并填充数据
            const newNoRepeatMeasuredValues = [];
            noRepeatInputs.forEach(inputId => {
                const newMeasuredValue = generateNORepeatValue(noRepeatStandardValue, globalErrorSign);
                newNoRepeatMeasuredValues.push(newMeasuredValue);
                setValue(inputId, newMeasuredValue);
            });
            
            // 重新计算平均值和误差
            const newNoRepeatAverageValue = newNoRepeatMeasuredValues.reduce((sum, val) => sum + val, 0) / newNoRepeatMeasuredValues.length;
            currentErrorPercentage = ((newNoRepeatAverageValue - noRepeatStandardValue) / noRepeatStandardValue) * 100;
            
            if (Math.abs(currentErrorPercentage) <= 1.3) {
                console.log(`NO气体重复性重试成功！新平均值: ${newNoRepeatAverageValue}, 误差百分比: ${currentErrorPercentage.toFixed(2)}%`);
                break;
            }
        }
        
        if (retryCount >= maxRetries) {
            console.warn(`NO气体重复性达到最大重试次数，平均值误差可能仍超出范围`);
        }
    }
    
    console.log('NO气体重复性数据自动填充完成');
    
    // 处理各气体的稳定性数据
    console.log('开始填充各气体稳定性数据');
    
    // 计算HC稳定性标准值（C7 * PEF）
    const hcStabilityStandardInput = document.getElementById('C7');
    if (hcStabilityStandardInput) {
        const hcStabilityStandardValue = parseFloat(hcStabilityStandardInput.value) * pefValue;
        const hcStabilityInput = document.getElementById('D35');
        if (hcStabilityInput) {
            hcStabilityInput.value = Math.round(hcStabilityStandardValue);
            // 触发事件
            hcStabilityInput.dispatchEvent(new Event('input', { bubbles: true }));
            hcStabilityInput.dispatchEvent(new Event('change', { bubbles: true }));
            console.log(`HC稳定性标准值: ${Math.round(hcStabilityStandardValue)}`);
        }
    }
    
    // CO稳定性标准值（C11）
    const coStabilityStandardInput = document.getElementById('C11');
    if (coStabilityStandardInput) {
        const coStabilityStandardValue = parseFloat(coStabilityStandardInput.value);
        const coStabilityInput = document.getElementById('D36');
        if (coStabilityInput) {
            coStabilityInput.value = coStabilityStandardValue.toFixed(2);
            // 触发事件
            coStabilityInput.dispatchEvent(new Event('input', { bubbles: true }));
            coStabilityInput.dispatchEvent(new Event('change', { bubbles: true }));
            console.log(`CO稳定性标准值: ${coStabilityStandardValue.toFixed(2)}`);
        }
    }
    
    // CO₂稳定性标准值（C15）
    const co2StabilityStandardInput = document.getElementById('C15');
    if (co2StabilityStandardInput) {
        const co2StabilityStandardValue = parseFloat(co2StabilityStandardInput.value);
        const co2StabilityInput = document.getElementById('D37');
        if (co2StabilityInput) {
            co2StabilityInput.value = co2StabilityStandardValue.toFixed(2);
            // 触发事件
            co2StabilityInput.dispatchEvent(new Event('input', { bubbles: true }));
            co2StabilityInput.dispatchEvent(new Event('change', { bubbles: true }));
            console.log(`CO₂稳定性标准值: ${co2StabilityStandardValue.toFixed(2)}`);
        }
    }
    
    // O₂稳定性标准值（C19）
    const o2StabilityStandardInput = document.getElementById('C19');
    if (o2StabilityStandardInput) {
        const o2StabilityStandardValue = parseFloat(o2StabilityStandardInput.value);
        const o2StabilityInput = document.getElementById('D38');
        if (o2StabilityInput) {
            o2StabilityInput.value = o2StabilityStandardValue.toFixed(2);
            // 触发事件
            o2StabilityInput.dispatchEvent(new Event('input', { bubbles: true }));
            o2StabilityInput.dispatchEvent(new Event('change', { bubbles: true }));
            console.log(`O₂稳定性标准值: ${o2StabilityStandardValue.toFixed(2)}`);
        }
    }
    
    // NO稳定性标准值（C23）
    const noStabilityStandardInput = document.getElementById('C23');
    if (noStabilityStandardInput) {
        const noStabilityStandardValue = parseFloat(noStabilityStandardInput.value);
        const noStabilityInput = document.getElementById('D39');
        if (noStabilityInput) {
            noStabilityInput.value = Math.round(noStabilityStandardValue);
            // 触发事件
            noStabilityInput.dispatchEvent(new Event('input', { bubbles: true }));
            noStabilityInput.dispatchEvent(new Event('change', { bubbles: true }));
            console.log(`NO稳定性标准值: ${Math.round(noStabilityStandardValue)}`);
        }
    }
    
    console.log('各气体稳定性标准值填充完成');
    
    // 处理各气体稳定性测量值
    console.log('开始填充各气体稳定性测量值');
    
    // 生成稳定性测量值的误差符号（与前面保持一致）
    console.log('使用全局误差符号:', globalErrorSign);
    
    // HC稳定性测量值（H35, J35, L35）
    const hcStabilityInput = document.getElementById('D35');
    if (hcStabilityInput) {
        const hcStabilityValue = parseFloat(hcStabilityInput.value);
        if (!isNaN(hcStabilityValue)) {
            const hcStabilityMeasurements = ['H35', 'J35', 'L35'];
            hcStabilityMeasurements.forEach(inputId => {
                const measuredValue = generateValue(hcStabilityValue, globalErrorSign);
                setValue(inputId, measuredValue);
            });
            console.log(`HC稳定性测量值已填充，标准值: ${hcStabilityValue}`);
        }
    }
    
    // CO稳定性测量值（H36, J36, L36）
    const coStabilityInput = document.getElementById('D36');
    if (coStabilityInput) {
        const coStabilityValue = parseFloat(coStabilityInput.value);
        if (!isNaN(coStabilityValue)) {
            const coStabilityMeasurements = ['H36', 'J36', 'L36'];
            coStabilityMeasurements.forEach(inputId => {
                const measuredValue = generateCoValue(coStabilityValue, globalErrorSign);
                setValue(inputId, measuredValue);
            });
            console.log(`CO稳定性测量值已填充，标准值: ${coStabilityValue}`);
        }
    }
    
    // CO₂稳定性测量值（H37, J37, L37）
    const co2StabilityInput = document.getElementById('D37');
    if (co2StabilityInput) {
        const co2StabilityValue = parseFloat(co2StabilityInput.value);
        if (!isNaN(co2StabilityValue)) {
            const co2StabilityMeasurements = ['H37', 'J37', 'L37'];
            co2StabilityMeasurements.forEach(inputId => {
                const measuredValue = generateCoValue(co2StabilityValue, globalErrorSign);
                setValue(inputId, measuredValue);
            });
            console.log(`CO₂稳定性测量值已填充，标准值: ${co2StabilityValue}`);
        }
    }
    
    // O₂稳定性测量值（H38, J38, L38）
    const o2StabilityInput = document.getElementById('D38');
    if (o2StabilityInput) {
        const o2StabilityValue = parseFloat(o2StabilityInput.value);
        if (!isNaN(o2StabilityValue)) {
            const o2StabilityMeasurements = ['H38', 'J38', 'L38'];
            o2StabilityMeasurements.forEach(inputId => {
                const measuredValue = generateO2Value(o2StabilityValue, globalErrorSign);
                setValue(inputId, measuredValue);
            });
            console.log(`O₂稳定性测量值已填充，标准值: ${o2StabilityValue}`);
        }
    }
    
    // NO稳定性测量值（H39, J39, L39）
    const noStabilityInput = document.getElementById('D39');
    if (noStabilityInput) {
        const noStabilityValue = parseFloat(noStabilityInput.value);
        if (!isNaN(noStabilityValue)) {
            const noStabilityMeasurements = ['H39', 'J39', 'L39'];
            noStabilityMeasurements.forEach(inputId => {
                const measuredValue = generateNOValue(noStabilityValue, globalErrorSign);
                setValue(inputId, measuredValue);
            });
            console.log(`NO稳定性测量值已填充，标准值: ${noStabilityValue}`);
        }
    }
    
    console.log('各气体稳定性测量值自动填充完成');
    
    // 处理其他数据（4.5±0.5和8.0±0.5）
    console.log('开始填充其他数据');
    
    // 填充4.5±0.5的数（H43-L45）
    const range45Inputs = ['H43', 'J43', 'L43', 'H44', 'J44', 'L44', 'H45', 'J45', 'L45'];
    range45Inputs.forEach(inputId => {
        const measuredValue = generateRange45Value();
        setValue(inputId, measuredValue);
    });
    console.log('4.5±0.5数据已填充');
    
    // 填充8.0±0.5的数（H46-L46）
    const range80Inputs2 = ['H46', 'J46', 'L46'];
    range80Inputs2.forEach(inputId => {
        const measuredValue = generateRange80Value();
        setValue(inputId, measuredValue);
    });
    console.log('H46-L46数据已填充');
    
    // 填充4.5±0.5的数（H47-L47）
    const range45Inputs3 = ['H47', 'J47', 'L47'];
    range45Inputs3.forEach(inputId => {
        const measuredValue = generateRange45Value();
        setValue(inputId, measuredValue);
    });
    console.log('H47-L47数据已填充');
    
    console.log('其他数据自动填充完成');
    alert('HC、CO、CO₂、O₂、NO气体数据、所有气体的重复性数据、稳定性数据和其他数据自动填充完成！');
}

// 生成随机值（±3%以内的整数）
function generateValue(base, errorSign) {
    // 计算最大误差值（3%）
    const maxError = base * 0.03;
    
    // 生成0到maxError之间的随机数
    const randomOffset = Math.random() * maxError;
    
    // 根据误差符号计算最终值
    let value;
    if (errorSign > 0) {
        value = base + randomOffset;
    } else {
        value = base - randomOffset;
    }
    
    // 确保值在±3%误差范围内
    const minValue = base * 0.97;
    const maxValue = base * 1.03;
    value = Math.max(minValue, Math.min(maxValue, value));
    
    // 确保返回整数
    return Math.round(value);
}

// 生成CO气体的随机值（±3%以内，保留两位小数）
function generateCoValue(base, errorSign) {
    // 计算最大误差值（3%）
    const maxError = base * 0.03;
    
    // 生成0到maxError之间的随机数
    const randomOffset = Math.random() * maxError;
    
    // 根据误差符号计算最终值
    let value;
    if (errorSign > 0) {
        value = base + randomOffset;
    } else {
        value = base - randomOffset;
    }
    
    // 确保值在±3%误差范围内
    const minValue = base * 0.97;
    const maxValue = base * 1.03;
    value = Math.max(minValue, Math.min(maxValue, value));
    
    // 保留两位小数
    return value.toFixed(2);
}

// 生成氧气的随机值（±5%以内，保留两位小数）
function generateO2Value(base, errorSign) {
    // 计算最大误差值（5%）
    const maxError = base * 0.05;
    
    // 生成0到maxError之间的随机数
    const randomOffset = Math.random() * maxError;
    
    // 根据误差符号计算最终值
    let value;
    if (errorSign > 0) {
        value = base + randomOffset;
    } else {
        value = base - randomOffset;
    }
    
    // 确保值在±5%误差范围内
    const minValue = base * 0.95;
    const maxValue = base * 1.05;
    value = Math.max(minValue, Math.min(maxValue, value));
    
    // 保留两位小数
    return value.toFixed(2);
}

// 生成NO气体的随机值（±4%以内，不保留小数点）
function generateNOValue(base, errorSign) {
    // 计算最大误差值（4%）
    const maxError = base * 0.04;
    
    // 生成0到maxError之间的随机数
    const randomOffset = Math.random() * maxError;
    
    // 根据误差符号计算最终值
    let value;
    if (errorSign > 0) {
        value = base + randomOffset;
    } else {
        value = base - randomOffset;
    }
    
    // 确保值在±4%误差范围内
    const minValue = base * 0.96;
    const maxValue = base * 1.04;
    value = Math.max(minValue, Math.min(maxValue, value));
    
    // 确保返回整数
    return Math.round(value);
}

// 生成HC气体重复性的随机值（±1%以内，不保留小数点）
function generateHCRepeatValue(base, errorSign) {
    // 计算最大误差值（1%）
    const maxError = base * 0.01;
    
    // 生成0到maxError之间的随机数
    const randomOffset = Math.random() * maxError;
    
    // 根据误差符号计算最终值
    let value;
    if (errorSign > 0) {
        value = base + randomOffset;
    } else {
        value = base - randomOffset;
    }
    
    // 确保值在±1%误差范围内
    const minValue = base * 0.99;
    const maxValue = base * 1.01;
    value = Math.max(minValue, Math.min(maxValue, value));
    
    // 确保返回整数
    return Math.round(value);
}

// 生成CO气体重复性的随机值（±1%以内，保留两位小数）
function generateCORepeatValue(base, errorSign) {
    // 计算最大误差值（1%）
    const maxError = base * 0.01;
    
    // 生成0到maxError之间的随机数
    const randomOffset = Math.random() * maxError;
    
    // 根据误差符号计算最终值
    let value;
    if (errorSign > 0) {
        value = base + randomOffset;
    } else {
        value = base - randomOffset;
    }
    
    // 确保值在±1%误差范围内
    const minValue = base * 0.99;
    const maxValue = base * 1.01;
    value = Math.max(minValue, Math.min(maxValue, value));
    
    // 保留两位小数
    return value.toFixed(2);
}

// 生成CO₂气体重复性的随机值（±1%以内，保留两位小数）
function generateCO2RepeatValue(base, errorSign) {
    // 计算最大误差值（1%）
    const maxError = base * 0.01;
    
    // 生成0到maxError之间的随机数
    const randomOffset = Math.random() * maxError;
    
    // 根据误差符号计算最终值
    let value;
    if (errorSign > 0) {
        value = base + randomOffset;
    } else {
        value = base - randomOffset;
    }
    
    // 确保值在±1%误差范围内
    const minValue = base * 0.99;
    const maxValue = base * 1.01;
    value = Math.max(minValue, Math.min(maxValue, value));
    
    // 保留两位小数
    return value.toFixed(2);
}

// 生成O₂气体重复性的随机值（±1.7%以内，保留两位小数）
function generateO2RepeatValue(base, errorSign) {
    // 计算最大误差值（1.7%）
    const maxError = base * 0.017;
    
    // 生成0到maxError之间的随机数
    const randomOffset = Math.random() * maxError;
    
    // 根据误差符号计算最终值
    let value;
    if (errorSign > 0) {
        value = base + randomOffset;
    } else {
        value = base - randomOffset;
    }
    
    // 确保值在±1.7%误差范围内
    const minValue = base * 0.983;
    const maxValue = base * 1.017;
    value = Math.max(minValue, Math.min(maxValue, value));
    
    // 保留两位小数
    return value.toFixed(2);
}

// 生成NO气体重复性的随机值（±1.3%以内，不保留小数点）
function generateNORepeatValue(base, errorSign) {
    // 计算最大误差值（1.3%）
    const maxError = base * 0.013;
    
    // 生成0到maxError之间的随机数
    const randomOffset = Math.random() * maxError;
    
    // 根据误差符号计算最终值
    let value;
    if (errorSign > 0) {
        value = base + randomOffset;
    } else {
        value = base - randomOffset;
    }
    
    // 确保值在±1.3%误差范围内
    const minValue = base * 0.987;
    const maxValue = base * 1.013;
    value = Math.max(minValue, Math.min(maxValue, value));
    
    // 确保返回整数
    return Math.round(value);
}

// 生成4.5±0.5的随机数，保留一位小数
function generateRange45Value() {
    // 生成4.0到5.0之间的随机数
    const value = 4.0 + Math.random() * 1.0;
    // 保留一位小数
    return value.toFixed(1);
}

// 生成8.0±0.5的随机数，保留一位小数
function generateRange80Value() {
    // 生成7.5到8.5之间的随机数
    const value = 7.5 + Math.random() * 1.0;
    // 保留一位小数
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
        input.dispatchEvent(new Event('focus', { bubbles: true }));
        input.dispatchEvent(new Event('blur', { bubbles: true }));
        console.log(`设置 ${id} = ${value}`);
    } else {
        console.error(`未找到元素 ${id}`);
    }
}
