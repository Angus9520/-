// ==UserScript==
// @name         透射式烟度计检定脚本
// @namespace    http://tampermonkey.net/
// @version      0.2
// @description  自动填充透射式烟度计检定记录数据
// @author       You
// @match        https://jxgzjcym.scboris.com:10443/api.php/Global/templethtml*templet_id=100465*
// @icon         https://www.google.com/s2/favicons?sz=64&domain=scboris.com
// @grant        none
// ==/UserScript==

(function() {
    'use strict';

    // 等待页面加载完成
    function waitForPageLoad() {
        console.log('透射式烟度计检定脚本已加载，等待页面完全初始化...');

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
        title.textContent = '透射式烟度计检定 - 自动填充';
        title.style.cssText = `
            margin: 0;
            font-size: 16px;
            font-weight: bold;
            color: #333;
        `;
        container.appendChild(title);

        // 创建描述
        const description = document.createElement('p');
        description.textContent = '自动填充透射式烟度计检定记录数据';
        description.style.cssText = `
            margin: 0;
            font-size: 12px;
            color: #666;
            line-height: 1.4;
        `;
        container.appendChild(description);

        // 创建输入框容器
        const inputsContainer = document.createElement('div');
        inputsContainer.style.cssText = `
            display: flex;
            flex-direction: column;
            gap: 5px;
            margin-top: 5px;
        `;

        // 创建输入框标题
        const inputsTitle = document.createElement('p');
        inputsTitle.textContent = '标准值输入:';
        inputsTitle.style.cssText = `
            margin: 0;
            font-size: 12px;
            font-weight: bold;
            color: #333;
        `;
        inputsContainer.appendChild(inputsTitle);

        // 创建三个输入框
        const input1 = document.createElement('input');
        input1.type = 'number';
        input1.id = 'inputValue1';
        input1.value = '51.0';
        input1.step = '0.1';
        input1.style.cssText = `
            padding: 5px;
            border: 1px solid #ddd;
            border-radius: 3px;
            font-size: 14px;
        `;
        inputsContainer.appendChild(input1);

        const input2 = document.createElement('input');
        input2.type = 'number';
        input2.id = 'inputValue2';
        input2.value = '78.1';
        input2.step = '0.1';
        input2.style.cssText = `
            padding: 5px;
            border: 1px solid #ddd;
            border-radius: 3px;
            font-size: 14px;
        `;
        inputsContainer.appendChild(input2);

        const input3 = document.createElement('input');
        input3.type = 'number';
        input3.id = 'inputValue3';
        input3.value = '86.5';
        input3.step = '0.1';
        input3.style.cssText = `
            padding: 5px;
            border: 1px solid #ddd;
            border-radius: 3px;
            font-size: 14px;
        `;
        inputsContainer.appendChild(input3);

        container.appendChild(inputsContainer);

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
        fillButton.textContent = '填充检定数据';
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
            if (confirm('确定要自动填充检定数据吗？这将覆盖指定单元格的内容。')) {
                autoFillData();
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

    // 生成39正负1%的数据，每个数据之间的差值不超过0.5%，保留两位小数
    function generate39Values() {
        const targetValue = 39;
        const errorRange = targetValue * 0.01; // ±1%
        const minValue = targetValue - errorRange;
        const maxValue = targetValue + errorRange;
        
        // 生成基础值
        const baseValue = minValue + Math.random() * (maxValue - minValue);
        
        // 生成4个值，每个值与基础值的差异不超过0.5%
        const maxVariation = targetValue * 0.005;
        const values = [];
        
        for (let i = 0; i < 4; i++) {
            // 生成与基础值的微小差异
            const variation = (Math.random() - 0.5) * 2 * maxVariation;
            let value = baseValue + variation;
            
            // 确保值在误差范围内
            value = Math.max(minValue, Math.min(maxValue, value));
            
            // 保留两位小数
            values.push(value.toFixed(2));
        }
        
        return values;
    }

    // 自动填充检定数据
    function autoFillData() {
        console.log('开始填充检定数据...');

        let filledCount = 0;
        let missingCount = 0;

        // 定义所有要填充的元素ID和它们的填充类型
        const fillConfig = {
            // 1. 填入合格
            'Y3': { type: 'qualified' },
            'Y4': { type: 'qualified' },
            'Y5': { type: 'qualified' },
            'Y6': { type: 'qualified' },
            // 2. 填入0.01~99.90和0.01
            'K7': { type: 'range1' },
            'K8': { type: 'fixed001' },
            // 3. 填入0.01~15.08和0.01
            'Y7': { type: 'range2' },
            'Y8': { type: 'fixed001' },
            // 4. 填入39正负1%的数据
            'I10': { type: 'value39' },
            'M10': { type: 'value39' },
            'Q10': { type: 'value39' },
            'U10': { type: 'value39' },
            // 5. 填入输入框的值（透射比）
            'E13': { type: 'inputValue1' },
            'E14': { type: 'inputValue2' },
            'E15': { type: 'inputValue3' },
            // 6. 填入不透光度标准值
            'I13': { type: 'opacityValue1' },
            'I14': { type: 'opacityValue2' },
            'I15': { type: 'opacityValue3' },
            // 7. 填入不透光度示值（基于标准值生成）
            'M13': { type: 'opacityReading', baseValueId: 'I13' },
            'P13': { type: 'opacityReading', baseValueId: 'I13' },
            'S13': { type: 'opacityReading', baseValueId: 'I13' },
            'M14': { type: 'opacityReading', baseValueId: 'I14' },
            'P14': { type: 'opacityReading', baseValueId: 'I14' },
            'S14': { type: 'opacityReading', baseValueId: 'I14' },
            'M15': { type: 'opacityReading', baseValueId: 'I15' },
            'P15': { type: 'opacityReading', baseValueId: 'I15' },
            'S15': { type: 'opacityReading', baseValueId: 'I15' },
            // 8. 填入与M13、M14、M15要求相同的元素
            'K17': { type: 'opacityReading', baseValueId: 'I13' },
            'K18': { type: 'opacityReading', baseValueId: 'I14' },
            'K19': { type: 'opacityReading', baseValueId: 'I15' },
            // 9. 填入与M14要求相同的元素
            'E21': { type: 'opacityReading', baseValueId: 'I14' },
            'I21': { type: 'opacityReading', baseValueId: 'I14' },
            'M21': { type: 'opacityReading', baseValueId: 'I14' },
            'Q21': { type: 'opacityReading', baseValueId: 'I14' },
            'U21': { type: 'opacityReading', baseValueId: 'I14' },
            'Y21': { type: 'opacityReading', baseValueId: 'I14' },
            // 10. 填入光吸收系数k
            'E17': { type: 'absorptionCoefficient', transmittanceId: 'E13' },
            'E18': { type: 'absorptionCoefficient', transmittanceId: 'E14' },
            'E19': { type: 'absorptionCoefficient', transmittanceId: 'E15' },
            // 11. 填入最大值与最小值的差值
            'Y10': { type: 'maxMinDiff' }
        };

        // 显示所有带有ng-model属性的元素，用于调试
        console.log('查找所有可编辑元素...');
        const editableElements = document.querySelectorAll('[ng-model]');
        console.log(`找到 ${editableElements.length} 个可编辑元素`);
        editableElements.forEach((elem, index) => {
            if (index < 50) { // 只显示前50个元素
                console.log(`  元素 ${index + 1}: id="${elem.id}", name="${elem.name}", ng-model="${elem.getAttribute('ng-model')}"`);
            }
        });

        // 生成39相关值
        const values39 = generate39Values();
        let value39Index = 0;

        // 获取输入框的值
        const inputValue1 = document.getElementById('inputValue1').value;
        const inputValue2 = document.getElementById('inputValue2').value;
        const inputValue3 = document.getElementById('inputValue3').value;
        console.log(`输入框值: ${inputValue1}, ${inputValue2}, ${inputValue3}`);

        // 存储39值，用于计算最大值与最小值的差值
        const storedValues39 = [];

        // 先计算所有需要的值
        console.log('计算所有需要的值...');
        
        // 计算不透光度标准值
        const L = 0.215;
        const Ls = 0.430;
        
        let opacityValue1 = '';
        let opacityValue2 = '';
        let opacityValue3 = '';
        
        try {
            const transmittance1 = parseFloat(inputValue1) / 100;
            const N1 = 1 - transmittance1;
            const Ns1 = (1 - Math.exp( (Ls/L) * Math.log(1 - N1) )) * 100;
            opacityValue1 = Ns1.toFixed(1);
            console.log(`计算的opacityValue1: ${opacityValue1}`);
        } catch (error) {
            console.error(`计算opacityValue1时出错: ${error}`);
        }
        
        try {
            const transmittance2 = parseFloat(inputValue2) / 100;
            const N2 = 1 - transmittance2;
            const Ns2 = (1 - Math.exp( (Ls/L) * Math.log(1 - N2) )) * 100;
            opacityValue2 = Ns2.toFixed(1);
            console.log(`计算的opacityValue2: ${opacityValue2}`);
        } catch (error) {
            console.error(`计算opacityValue2时出错: ${error}`);
        }
        
        try {
            const transmittance3 = parseFloat(inputValue3) / 100;
            const N3 = 1 - transmittance3;
            const Ns3 = (1 - Math.exp( (Ls/L) * Math.log(1 - N3) )) * 100;
            opacityValue3 = Ns3.toFixed(1);
            console.log(`计算的opacityValue3: ${opacityValue3}`);
        } catch (error) {
            console.error(`计算opacityValue3时出错: ${error}`);
        }
        
        // 为每个不透光度标准值生成对应的示值
        const opacityReadings = {};
        
        // 生成不透光度示值的函数
        function generateOpacityReadings(baseValue) {
            const baseNum = parseFloat(baseValue);
            if (isNaN(baseNum)) return [];
            
            // 生成误差方向（1为正误差，-1为负误差）
            const errorDirection = Math.random() > 0.5 ? 1 : -1;
            console.log(`误差方向: ${errorDirection > 0 ? '正误差' : '负误差'}`);
            
            // 误差范围：±1%
            const errorRange = baseNum * 0.01;
            console.log(`误差范围: ±${errorRange.toFixed(2)}`);
            
            // 生成基础误差值（在误差范围内）
            const baseError = Math.random() * errorRange;
            console.log(`基础误差值: ${baseError.toFixed(2)}`);
            
            // 生成三个值，差值不超过0.5%
            const maxVariation = baseNum * 0.005;
            console.log(`最大差值范围: ${maxVariation.toFixed(2)}`);
            const readings = [];
            
            for (let i = 0; i < 3; i++) {
                // 生成微小差异（围绕基础误差值）
                const variation = (Math.random() - 0.5) * 2 * maxVariation;
                // 确保所有值都在同一误差方向
                const reading = baseNum + errorDirection * (baseError + variation);
                // 确保值为正数
                const finalReading = Math.max(0, reading);
                readings.push(finalReading.toFixed(1));
                console.log(`生成的值 ${i+1}: ${finalReading.toFixed(1)}`);
            }
            
            return readings;
        }
        
        // 生成各标准值对应的示值
        opacityReadings['I13'] = generateOpacityReadings(opacityValue1);
        opacityReadings['I14'] = generateOpacityReadings(opacityValue2);
        opacityReadings['I15'] = generateOpacityReadings(opacityValue3);
        
        console.log(`生成的I13示值: ${opacityReadings['I13']}`);
        console.log(`生成的I14示值: ${opacityReadings['I14']}`);
        console.log(`生成的I15示值: ${opacityReadings['I15']}`);
        
        // 处理每个元素
        for (const [id, config] of Object.entries(fillConfig)) {
            const targetInput = document.getElementById(id);
            if (targetInput) {
                let value;
                
                switch (config.type) {
                    case 'qualified':
                        value = '合格';
                        break;
                    case 'range1':
                        // 直接填充文本 0.01~99.90
                        value = '0.01~99.90';
                        break;
                    case 'fixed001':
                        // 固定值0.01
                        value = '0.01';
                        break;
                    case 'range2':
                        // 直接填充文本 0.01~16.08
                        value = '0.01~16.08';
                        break;
                    case 'value39':
                        // 39正负1%的数据
                        value = values39[value39Index];
                        storedValues39.push(parseFloat(value));
                        value39Index++;
                        break;
                    case 'inputValue1':
                        // 填入第一个输入框的值（透射比）
                        value = inputValue1;
                        break;
                    case 'inputValue2':
                        // 填入第二个输入框的值（透射比）
                        value = inputValue2;
                        break;
                    case 'inputValue3':
                        // 填入第三个输入框的值（透射比）
                        value = inputValue3;
                        break;
                    case 'opacityValue1':
                        // 填入第一个不透光度标准值
                        value = opacityValue1;
                        break;
                    case 'opacityValue2':
                        // 填入第二个不透光度标准值
                        value = opacityValue2;
                        break;
                    case 'opacityValue3':
                        // 填入第三个不透光度标准值
                        value = opacityValue3;
                        break;
                    case 'maxMinDiff':
                        // 计算四个39值的最大值与最小值的差值
                        if (storedValues39.length === 4) {
                            const max = Math.max(...storedValues39);
                            const min = Math.min(...storedValues39);
                            value = (max - min).toFixed(2);
                        } else {
                            value = '';
                        }
                        break;
                    case 'opacityReading':
                        // 填入不透光度示值
                        const baseValueId = config.baseValueId;
                        const readings = opacityReadings[baseValueId];
                        if (readings && readings.length > 0) {
                            // 根据元素ID确定使用第几个值
                            let index = 0;
                            if (id.includes('M13') || id.includes('M14') || id.includes('M15') || 
                                id.includes('K17') || id.includes('K18') || id.includes('K19')) {
                                // 为这些元素分配索引0
                                index = 0;
                            } else if (id.includes('P13') || id.includes('P14') || id.includes('P15') ||
                                       id.includes('E21') || id.includes('I21') || id.includes('M21') ||
                                       id.includes('Q21') || id.includes('U21') || id.includes('Y21')) {
                                // 这些元素都引用索引1，与P14对应
                                index = 1;
                            } else if (id.includes('S13') || id.includes('S14') || id.includes('S15')) {
                                index = 2;
                            }
                            value = readings[index] || '';
                        } else {
                            value = '';
                        }
                        break;
                    case 'absorptionCoefficient':
                        // 填入光吸收系数k
                        const transmittanceId = config.transmittanceId;
                        let transmittanceValue = '';
                        if (transmittanceId === 'E13') {
                            transmittanceValue = inputValue1;
                        } else if (transmittanceId === 'E14') {
                            transmittanceValue = inputValue2;
                        } else if (transmittanceId === 'E15') {
                            transmittanceValue = inputValue3;
                        }
                        
                        try {
                            const tau = parseFloat(transmittanceValue) / 100;
                            if (tau > 0) {
                                // 光吸收系数k = -1/L * lnτ，L固定为0.215
                                const L = 0.215;
                                const k = -Math.log(tau) / L;
                                // 生成误差范围内的随机数（±1%）
                                const error = k * 0.01 * (Math.random() * 2 - 1);
                                const finalK = k + error;
                                value = finalK.toFixed(3);
                                console.log(`计算的光吸收系数k: ${value} (基于透射比: ${transmittanceValue}%, τ: ${tau})`);
                            } else {
                                value = '';
                            }
                        } catch (error) {
                            console.error(`计算光吸收系数k时出错: ${error}`);
                            value = '';
                        }
                        break;
                    default:
                        value = '';
                }
                
                // 直接设置值并触发事件
                console.log(`填充元素 ${id}，值: ${value}`);
                targetInput.value = value;
                
                // 触发input事件
                const inputEvent = new Event('input', {
                    bubbles: true,
                    cancelable: true
                });
                targetInput.dispatchEvent(inputEvent);
                
                // 触发change事件
                const changeEvent = new Event('change', {
                    bubbles: true,
                    cancelable: true
                });
                targetInput.dispatchEvent(changeEvent);
                
                // 触发blur事件
                const blurEvent = new Event('blur', {
                    bubbles: true,
                    cancelable: true
                });
                targetInput.dispatchEvent(blurEvent);
                
                console.log(`已填充元素 ${id}: ${value}`);
                filledCount++;
            } else {
                console.log(`未找到元素 ${id}`);
                missingCount++;
            }
        }
        
        // 再次检查并填充Y10、I14、I15、E14、E15元素，确保它们被正确填充
        console.log('\n再次检查关键元素...');
        
        // 检查storedValues39数组
        console.log(`storedValues39数组长度: ${storedValues39.length}`);
        console.log(`storedValues39数组内容: ${storedValues39}`);
        
        // 检查输入框的值
        console.log(`inputValue1: ${inputValue1}`);
        console.log(`inputValue2: ${inputValue2}`);
        console.log(`inputValue3: ${inputValue3}`);
        
        // 检查Y10元素
        const y10Element = document.getElementById('Y10');
        console.log(`Y10元素是否存在: ${!!y10Element}`);
        if (y10Element) {
            console.log(`Y10元素当前值: ${y10Element.value}`);
            if (storedValues39.length === 4) {
                const max = Math.max(...storedValues39);
                const min = Math.min(...storedValues39);
                const diff = (max - min).toFixed(2);
                console.log(`计算的Y10值: ${diff}`);
                y10Element.value = diff;
                triggerElementEvents(y10Element);
                console.log(`已填充元素 Y10: ${diff}`);
            } else {
                console.log('storedValues39数组长度不足4，无法计算Y10值');
            }
        } else {
            console.log('未找到Y10元素');
        }
        
        // 检查I14元素
        const i14Element = document.getElementById('I14');
        console.log(`I14元素是否存在: ${!!i14Element}`);
        if (i14Element) {
            console.log(`I14元素当前值: ${i14Element.value}`);
            try {
                const transmittance2 = parseFloat(inputValue2) / 100;
                console.log(`计算的transmittance2: ${transmittance2}`);
                const N2 = 1 - transmittance2;
                console.log(`计算的N2: ${N2}`);
                const L = 0.215;
                const Ls = 0.430;
                const Ns2 = (1 - Math.exp( (Ls/L) * Math.log(1 - N2) )) * 100;
                console.log(`计算的Ns2: ${Ns2}`);
                const opacityValue2 = Ns2.toFixed(1);
                console.log(`计算的opacityValue2: ${opacityValue2}`);
                i14Element.value = opacityValue2;
                triggerElementEvents(i14Element);
                console.log(`已填充元素 I14: ${opacityValue2}`);
            } catch (error) {
                console.error(`计算I14值时出错: ${error}`);
            }
        } else {
            console.log('未找到I14元素');
        }
        
        // 检查I15元素
        const i15Element = document.getElementById('I15');
        console.log(`I15元素是否存在: ${!!i15Element}`);
        if (i15Element) {
            console.log(`I15元素当前值: ${i15Element.value}`);
            try {
                const transmittance3 = parseFloat(inputValue3) / 100;
                console.log(`计算的transmittance3: ${transmittance3}`);
                const N3 = 1 - transmittance3;
                console.log(`计算的N3: ${N3}`);
                const L = 0.215;
                const Ls = 0.430;
                const Ns3 = (1 - Math.exp( (Ls/L) * Math.log(1 - N3) )) * 100;
                console.log(`计算的Ns3: ${Ns3}`);
                const opacityValue3 = Ns3.toFixed(1);
                console.log(`计算的opacityValue3: ${opacityValue3}`);
                i15Element.value = opacityValue3;
                triggerElementEvents(i15Element);
                console.log(`已填充元素 I15: ${opacityValue3}`);
            } catch (error) {
                console.error(`计算I15值时出错: ${error}`);
            }
        } else {
            console.log('未找到I15元素');
        }
        
        // 检查E14元素
        const e14Element = document.getElementById('E14');
        console.log(`E14元素是否存在: ${!!e14Element}`);
        if (e14Element) {
            console.log(`E14元素当前值: ${e14Element.value}`);
            e14Element.value = inputValue2;
            triggerElementEvents(e14Element);
            console.log(`已填充元素 E14: ${inputValue2}`);
        } else {
            console.log('未找到E14元素');
        }
        
        // 检查E15元素
        const e15Element = document.getElementById('E15');
        console.log(`E15元素是否存在: ${!!e15Element}`);
        if (e15Element) {
            console.log(`E15元素当前值: ${e15Element.value}`);
            e15Element.value = inputValue3;
            triggerElementEvents(e15Element);
            console.log(`已填充元素 E15: ${inputValue3}`);
        } else {
            console.log('未找到E15元素');
        }
        
        // 直接使用querySelector查找元素，确保元素被找到
        console.log('\n使用querySelector查找元素...');
        const y10ElementQS = document.querySelector('[id="Y10"]');
        console.log(`使用querySelector找到Y10元素: ${!!y10ElementQS}`);
        if (y10ElementQS && storedValues39.length === 4) {
            const max = Math.max(...storedValues39);
            const min = Math.min(...storedValues39);
            const diff = (max - min).toFixed(2);
            y10ElementQS.value = diff;
            triggerElementEvents(y10ElementQS);
            console.log(`使用querySelector填充Y10元素: ${diff}`);
        }
        
        const i14ElementQS = document.querySelector('[id="I14"]');
        console.log(`使用querySelector找到I14元素: ${!!i14ElementQS}`);
        if (i14ElementQS) {
            try {
                const transmittance2 = parseFloat(inputValue2) / 100;
                const N2 = 1 - transmittance2;
                const L = 0.215;
                const Ls = 0.430;
                const Ns2 = (1 - Math.exp( (Ls/L) * Math.log(1 - N2) )) * 100;
                const opacityValue2 = Ns2.toFixed(1);
                i14ElementQS.value = opacityValue2;
                triggerElementEvents(i14ElementQS);
                console.log(`使用querySelector填充I14元素: ${opacityValue2}`);
            } catch (error) {
                console.error(`使用querySelector计算I14值时出错: ${error}`);
            }
        }
        
        const i15ElementQS = document.querySelector('[id="I15"]');
        console.log(`使用querySelector找到I15元素: ${!!i15ElementQS}`);
        if (i15ElementQS) {
            try {
                const transmittance3 = parseFloat(inputValue3) / 100;
                const N3 = 1 - transmittance3;
                const L = 0.215;
                const Ls = 0.430;
                const Ns3 = (1 - Math.exp( (Ls/L) * Math.log(1 - N3) )) * 100;
                const opacityValue3 = Ns3.toFixed(1);
                i15ElementQS.value = opacityValue3;
                triggerElementEvents(i15ElementQS);
                console.log(`使用querySelector填充I15元素: ${opacityValue3}`);
            } catch (error) {
                console.error(`使用querySelector计算I15值时出错: ${error}`);
            }
        }

        console.log(`\n填充完成！已填充 ${filledCount} 个元素，未找到 ${missingCount} 个元素`);
        alert(`填充完成！已填充 ${filledCount} 个元素，未找到 ${missingCount} 个元素。`);
    }

    // 初始调用
    window.addEventListener('load', waitForPageLoad);
})();