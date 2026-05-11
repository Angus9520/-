// ==UserScript==
// @name         平板制动原始记录自动填充
// @namespace    http://tampermonkey.net/
// @version      1.0
// @description  自动填充平板制动检验台检定原始记录数据，支持根据额定载荷动态调整取值范围
// @author       You
// @match        https://jxgzjcym.scboris.com:10443/api.php/Global/templethtml*templet_id=100203*
// @icon         https://www.google.com/s2/favicons?sz=64&domain=scboris.com
// @grant        none
// @run-at       document-end
// ==/UserScript==

(function() {
    'use strict';

    console.log('平板制动原始记录自动填充脚本已加载');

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

    // 自动填充数据
    function autoFillData(isMotorcycle = false) {
        console.log('开始自动填充平板制动原始记录数据...', isMotorcycle ? '摩托车模式' : '普通模式');

        // 获取输入值
        const maxWheelForce = parseFloat(document.getElementById('maxWheelForceInput').value || '0');

        if (maxWheelForce <= 0) {
            alert('请先输入最大轮制动力！');
            return;
        }

        console.log(`获取到的最大轮制动力: ${maxWheelForce} daN`);

        // 计算不同百分比的值
        const force10Percent = Math.round(maxWheelForce * 0.1);
        const force50Percent = Math.round(maxWheelForce * 0.5);
        const force100Percent = maxWheelForce;

        console.log(`10%最大轮制动力: ${force10Percent} daN`);
        console.log(`50%最大轮制动力: ${force50Percent} daN`);
        console.log(`100%最大轮制动力: ${force100Percent} daN`);

        // 按照用户选择的顺序填充：前四个10%，中间四个50%，最后四个100%
        // 10%最大轮制动力（用户选择的前四个单元格）
        const cells10Percent = ['E10', 'K10', 'Q10', 'W10'];
        cells10Percent.forEach(cellId => {
            const targetInput = document.getElementById(cellId);
            if (targetInput) {
                targetInput.value = force10Percent;
                triggerElementEvents(targetInput);
                console.log(`填充单元格 ${cellId}，值: ${force10Percent}`);
            } else {
                console.error(`未找到单元格 ${cellId}`);
            }
        });

        // 50%最大轮制动力（用户选择的中间四个单元格）
        const cells50Percent = ['G10', 'M10', 'S10', 'Y10'];
        cells50Percent.forEach(cellId => {
            const targetInput = document.getElementById(cellId);
            if (targetInput) {
                targetInput.value = force50Percent;
                triggerElementEvents(targetInput);
                console.log(`填充单元格 ${cellId}，值: ${force50Percent}`);
            } else {
                console.error(`未找到单元格 ${cellId}`);
            }
        });

        // 100%最大轮制动力（用户选择的最后四个单元格）
        const cells100Percent = ['I10', 'O10', 'U10', 'AA10'];
        cells100Percent.forEach(cellId => {
            const targetInput = document.getElementById(cellId);
            if (targetInput) {
                targetInput.value = force100Percent;
                triggerElementEvents(targetInput);
                console.log(`填充单元格 ${cellId}，值: ${force100Percent}`);
            } else {
                console.error(`未找到单元格 ${cellId}`);
            }
        });

        // 填充三组四行三列的单元格
        console.log('填充三组四行三列的单元格...');

        // 生成全局统一的误差符号（所有平板使用相同的误差符号）
        const globalErrorSign = Math.random() > 0.5 ? 1 : -1;

        // 为每个制动平板设置相同的误差符号（左前、右前、左后、右后）
        const brakePlates = [
            { name: '左前', errorSign: globalErrorSign },
            { name: '右前', errorSign: globalErrorSign },
            { name: '左后', errorSign: globalErrorSign },
            { name: '右后', errorSign: globalErrorSign }
        ];

        console.log('全局统一误差符号:', globalErrorSign);
        console.log('制动平板误差符号:', brakePlates);

        // 左侧单元格配置
        const leftGroups = [
            { rows: [16, 17, 18, 19], columns: ['E', 'G', 'I'], value: force10Percent }, // 第一组：10% FS
            { rows: [20, 21, 22, 23], columns: ['E', 'G', 'I'], value: force50Percent }, // 第二组：50% FS
            { rows: [24, 25, 26, 27], columns: ['E', 'G', 'I'], value: force100Percent } // 第三组：100% FS
        ];

        // 右侧单元格配置（对应左侧，误差控制在±1%以内，同一平板误差符号一致）
        const rightGroups = [
            { rows: [16, 17, 18, 19], columns: ['M', 'O', 'Q'] }, // 第一组：10% FS
            { rows: [20, 21, 22, 23], columns: ['M', 'O', 'Q'] }, // 第二组：50% FS
            { rows: [24, 25, 26, 27], columns: ['M', 'O', 'Q'] } // 第三组：100% FS
        ];

        // 填充左侧单元格
        leftGroups.forEach((group, groupIndex) => {
            group.rows.forEach((row, rowIndex) => {
                group.columns.forEach(col => {
                    const cellId = `${col}${row}`;
                    const targetInput = document.getElementById(cellId);
                    if (targetInput) {
                        targetInput.value = group.value;
                        triggerElementEvents(targetInput);
                        console.log(`填充左侧单元格 ${cellId}，值: ${group.value}`);
                    } else {
                        console.error(`未找到左侧单元格 ${cellId}`);
                    }
                });
            });
        });

        // 填充右侧单元格，误差控制在±1%以内，同一平板误差符号一致
        console.log('填充右侧单元格，误差控制在±1%以内...');

        rightGroups.forEach((group, groupIndex) => {
            group.rows.forEach((row, rowIndex) => {
                // 获取当前行对应的制动平板
                const plate = brakePlates[rowIndex];

                group.columns.forEach(col => {
                    // 获取对应左侧单元格的值
                    const leftCol = ['E', 'G', 'I'][group.columns.indexOf(col)];
                    const leftCellId = `${leftCol}${row}`;
                    const leftValue = parseInt(document.getElementById(leftCellId).value) || 0;

                    // 生成±1%范围内的随机误差，符号与制动平板一致
                    const errorPercent = plate.errorSign * (Math.random() * 1); // 0%到1%之间，扩大差异范围
                    const rightValue = Math.round(leftValue * (1 + errorPercent / 100));

                    const cellId = `${col}${row}`;
                    const targetInput = document.getElementById(cellId);
                    if (targetInput) {
                        targetInput.value = rightValue;
                        triggerElementEvents(targetInput);
                        console.log(`填充右侧单元格 ${cellId}，左侧值: ${leftValue}，误差: ${errorPercent.toFixed(2)}%，右侧值: ${rightValue}`);
                    } else {
                        console.error(`未找到右侧单元格 ${cellId}`);
                    }
                });
            });
        });

        // 填充J30-V32和J35-V35的16个单元格为0或1随机值
        console.log('填充J30-V32和J35-V35的16个单元格为0或1随机值...');

        // 定义要填充的行和列
        const random01Rows = [30, 31, 32, 35];
        const random01Columns = ['J', 'N', 'R', 'V'];

        random01Rows.forEach(row => {
            random01Columns.forEach(col => {
                const cellId = `${col}${row}`;
                const targetInput = document.getElementById(cellId);
                if (targetInput) {
                    const randomValue = Math.round(Math.random()); // 生成0或1的随机整数
                    targetInput.value = randomValue;
                    triggerElementEvents(targetInput);
                    console.log(`填充单元格 ${cellId}，值: ${randomValue}`);
                } else {
                    console.error(`未找到单元格 ${cellId}`);
                }
            });
        });

        // 填充轮重最大称量相关的单元格
        console.log('填充轮重最大称量相关的单元格...');

        // 获取轮重最大称量值
        const maxWheelWeight = parseFloat(document.getElementById('maxWheelWeightInput').value || '1500');
        console.log(`获取到的轮重最大称量: ${maxWheelWeight} kg`);

        // 计算不同百分比的值
        const weight10Percent = Math.round(maxWheelWeight * 0.1);
        const weight50Percent = Math.round(maxWheelWeight * 0.5);
        const weight100Percent = maxWheelWeight;

        console.log(`10%轮重最大称量: ${weight10Percent} kg`);
        console.log(`50%轮重最大称量: ${weight50Percent} kg`);
        console.log(`100%轮重最大称量: ${weight100Percent} kg`);



        // 左侧轮重单元格配置
        const leftWeightGroups = [
            { rows: [38, 39, 40, 41], columns: ['F', 'H', 'J'], value: weight10Percent }, // 10% FS
            { rows: [42, 43, 44, 45], columns: ['F', 'H', 'J'], value: weight50Percent }, // 50% FS
            { rows: [46, 47, 48, 49], columns: ['F', 'H', 'J'], value: weight100Percent } // 100% FS
        ];

        // 右侧轮重单元格配置（对应左侧，误差控制在±1%以内，同一平板误差符号一致）
        const rightWeightGroups = [
            { rows: [38, 39, 40, 41], columns: ['N', 'P', 'R'] }, // 10% FS
            { rows: [42, 43, 44, 45], columns: ['N', 'P', 'R'] }, // 50% FS
            { rows: [46, 47, 48, 49], columns: ['N', 'P', 'R'] } // 100% FS
        ];

        // 填充左侧轮重单元格
        leftWeightGroups.forEach((group, groupIndex) => {
            group.rows.forEach((row, rowIndex) => {
                group.columns.forEach(col => {
                    const cellId = `${col}${row}`;
                    const targetInput = document.getElementById(cellId);
                    if (targetInput) {
                        targetInput.value = group.value;
                        triggerElementEvents(targetInput);
                        console.log(`填充左侧轮重单元格 ${cellId}，值: ${group.value}`);
                    } else {
                        console.error(`未找到左侧轮重单元格 ${cellId}`);
                    }
                });
            });
        });

        // 填充右侧轮重单元格，误差控制在±1%以内，同一平板误差符号一致
        console.log('填充右侧轮重单元格，误差控制在±1%以内...');

        rightWeightGroups.forEach((group, groupIndex) => {
            group.rows.forEach((row, rowIndex) => {
                // 获取当前行对应的制动平板（复用之前生成的误差符号）
                const plate = brakePlates[rowIndex];

                group.columns.forEach(col => {
                    // 获取对应左侧单元格的值
                    const leftCol = ['F', 'H', 'J'][group.columns.indexOf(col)];
                    const leftCellId = `${leftCol}${row}`;
                    const leftValue = parseInt(document.getElementById(leftCellId).value) || 0;

                    // 生成±1%范围内的随机误差，符号与制动平板一致
                    const errorPercent = plate.errorSign * (Math.random() * 1); // 0%到1%之间
                    const rightValue = Math.round(leftValue * (1 + errorPercent / 100));

                    const cellId = `${col}${row}`;
                    const targetInput = document.getElementById(cellId);
                    if (targetInput) {
                        targetInput.value = rightValue;
                        triggerElementEvents(targetInput);
                        console.log(`填充右侧轮重单元格 ${cellId}，左侧值: ${leftValue}，误差: ${errorPercent.toFixed(2)}%，右侧值: ${rightValue}`);
                    } else {
                        console.error(`未找到右侧轮重单元格 ${cellId}`);
                    }
                });
            });
        });

        // 填充J53-N56为E16的三倍，J57-N60为E10的七倍
        console.log('填充J53-N56为E16的三倍，J57-N60为E10的七倍...');

        // 获取E16的值，用于计算三倍值
        const e16Value = parseFloat(document.getElementById('E16').value || '0');
        const tripleValue = Math.round(e16Value * 3);
        console.log(`E16的值: ${e16Value}，三倍值: ${tripleValue}`);

        // 获取E10的值，用于计算七倍值
        const e10Value = parseFloat(document.getElementById('E10').value || '0');
        const sevenValue = Math.round(e10Value * 7);
        console.log(`E10的值: ${e10Value}，七倍值: ${sevenValue}`);

        // 左侧加载轮重检制动力单元格配置
        const leftLoadGroups = [
            { rows: [53, 54, 55, 56], columns: ['J', 'L', 'N'], value: tripleValue }, // 30% FS
            { rows: [57, 58, 59, 60], columns: ['J', 'L', 'N'], value: sevenValue } // 70% FS
        ];

        // 右侧加载轮重检制动力单元格配置（对应左侧，误差控制在±2%以内，同一平板误差符号一致）
        const rightLoadGroups = [
            { rows: [53, 54, 55, 56], columns: ['R', 'T', 'V'] }, // 30% FS
            { rows: [57, 58, 59, 60], columns: ['R', 'T', 'V'] } // 70% FS
        ];

        // 填充左侧加载轮重检制动力单元格
        leftLoadGroups.forEach((group, groupIndex) => {
            group.rows.forEach((row, rowIndex) => {
                group.columns.forEach(col => {
                    const cellId = `${col}${row}`;
                    const targetInput = document.getElementById(cellId);
                    if (targetInput) {
                        targetInput.value = group.value;
                        triggerElementEvents(targetInput);
                        console.log(`填充左侧加载轮重检制动力单元格 ${cellId}，值: ${group.value}`);
                    } else {
                        console.error(`未找到左侧加载轮重检制动力单元格 ${cellId}`);
                    }
                });
            });
        });

        // 填充右侧加载轮重检制动力单元格，误差控制在±2%以内，同一平板误差符号一致
        console.log('填充右侧加载轮重检制动力单元格，误差控制在±2%以内...');

        rightLoadGroups.forEach((group, groupIndex) => {
            group.rows.forEach((row, rowIndex) => {
                // 获取当前行对应的制动平板（复用之前生成的误差符号）
                const plate = brakePlates[rowIndex];

                group.columns.forEach(col => {
                    // 获取对应左侧单元格的值
                    const leftCol = ['J', 'L', 'N'][group.columns.indexOf(col)];
                    const leftCellId = `${leftCol}${row}`;
                    const leftValue = parseInt(document.getElementById(leftCellId).value) || 0;

                    // 生成±2%范围内的随机误差，符号与制动平板一致
                    const errorPercent = plate.errorSign * (Math.random() * 2); // 0%到2%之间，扩大误差范围到±2%
                    const rightValue = Math.round(leftValue * (1 + errorPercent / 100));

                    const cellId = `${col}${row}`;
                    const targetInput = document.getElementById(cellId);
                    if (targetInput) {
                        targetInput.value = rightValue;
                        triggerElementEvents(targetInput);
                        console.log(`填充右侧加载轮重检制动力单元格 ${cellId}，左侧值: ${leftValue}，误差: ${errorPercent.toFixed(2)}%，右侧值: ${rightValue}`);
                    } else {
                        console.error(`未找到右侧加载轮重检制动力单元格 ${cellId}`);
                    }
                });
            });
        });

        // 填充D73-Z73和D74-X74为950±3范围内的值，最大最小值差不超过3
        console.log('填充D73-Z73和D74-X74为950±3范围内的值...');

        // 生成950±3范围内的随机值，且最大最小值差不超过3
        const cells950 = [
            'D73', 'F73', 'H73', 'J73', 'L73', 'N73', 'P73', 'R73', 'T73', 'V73', 'X73', 'Z73',
            'D74', 'F74', 'J74', 'L74', 'P74', 'R74', 'V74', 'X74'
        ];

        // 生成基础随机值，然后确保所有值在基础值±1.5范围内，这样最大最小值差就不会超过3
        const base950 = Math.round(950 - 3 + Math.random() * 6);
        console.log(`950组基础值: ${base950}`);

        cells950.forEach(cellId => {
            const randomValue = Math.round(base950 - 1.5 + Math.random() * 3); // 在基础值±1.5范围内
            const targetInput = document.getElementById(cellId);
            if (targetInput) {
                targetInput.value = randomValue;
                triggerElementEvents(targetInput);
                console.log(`填充单元格 ${cellId}，值: ${randomValue}`);
            } else {
                console.error(`未找到单元格 ${cellId}`);
            }
        });

        // 填充D76-J76和P76-V76为0.95±0.02范围内的值，最大最小值差不超过0.03，保留两位小数
        console.log('填充D76-J76和P76-V76为0.95±0.02范围内的值...');

        const cells095 = ['D76', 'J76', 'P76', 'V76'];

        // 生成基础随机值，然后确保所有值在基础值±0.015范围内，这样最大最小值差就不会超过0.03
        const base095 = Number((0.93 + Math.random() * 0.04).toFixed(3)); // 0.93-0.97范围内的三位小数
        console.log(`0.95组基础值: ${base095}`);

        cells095.forEach(cellId => {
            const randomValue = (base095 - 0.015 + Math.random() * 0.03).toFixed(2); // 直接使用字符串结果，确保两位小数
            const targetInput = document.getElementById(cellId);
            if (targetInput) {
                targetInput.value = randomValue;
                triggerElementEvents(targetInput);
                console.log(`填充单元格 ${cellId}，值: ${randomValue}`);
            } else {
                console.error(`未找到单元格 ${cellId}`);
            }
        });

        // 填充D79-J79和P79-V79为0.8±0.02范围内的值，保留两位小数
        console.log('填充D79-J79和P79-V79为0.8±0.02范围内的值...');

        const cells08 = ['D79', 'J79', 'P79', 'V79'];

        cells08.forEach(cellId => {
            // 生成0.78-0.82范围内的随机值，保留两位小数
            const randomValue = (0.78 + Math.random() * 0.04).toFixed(2); // 直接使用字符串结果，确保两位小数
            const targetInput = document.getElementById(cellId);
            if (targetInput) {
                targetInput.value = randomValue;
                triggerElementEvents(targetInput);
                console.log(`填充单元格 ${cellId}，值: ${randomValue}`);
            } else {
                console.error(`未找到单元格 ${cellId}`);
            }
        });

        // 摩托车模式处理：清除指定的input元素数据
        if (isMotorcycle) {
            console.log('摩托车模式：清除指定的input元素数据...');

            // 需要清除的input元素ID列表
            const inputIdsToClear = [
                'E17', 'G17', 'I17', 'M17', 'O17', 'Q17',
                'E19', 'G19', 'I19', 'M19', 'O19', 'Q19',
                'E21', 'G21', 'I21', 'M21', 'O21', 'Q21',
                'E23', 'G23', 'I23', 'M23', 'O23', 'Q23',
                'E25', 'G25', 'I25', 'M25', 'O25', 'Q25',
                'E27', 'G27', 'I27', 'M27', 'O27', 'Q27',
                'F39', 'H39', 'J39', 'N39', 'P39', 'R39',
                'F41', 'H41', 'J41', 'N41', 'P41', 'R41',
                'F43', 'H43', 'J43', 'N43', 'P43', 'R43',
                'F45', 'H45', 'J45', 'N45', 'P45', 'R45',
                'F47', 'H47', 'J47', 'N47', 'P47', 'R47',
                'F49', 'H49', 'J49', 'N49', 'P49', 'R49',
                'J54', 'L54', 'N54', 'R54', 'T54', 'V54',
                'J56', 'L56', 'N56', 'R56', 'T56', 'V56',
                'J58', 'L58', 'N58', 'R58', 'T58', 'V58',
                'J60', 'L60', 'N60', 'R60', 'T60', 'V60',
                'J73', 'L73', 'N73', 'V73', 'X73', 'Z73',
                'J74', 'L74', 'V74', 'X74',
                // 额外需要清除的input元素
                'K8', 'K9', 'K10', 'K11', 'W8', 'W9',
                'W10', 'W11', 'M10', 'O10', 'Y10', 'AA10'
            ];

            // 清除每个input元素的数据
            inputIdsToClear.forEach(cellId => {
                const targetInput = document.getElementById(cellId);
                if (targetInput) {
                    targetInput.value = '';
                    triggerElementEvents(targetInput);
                    console.log(`清除单元格 ${cellId} 的数据`);
                } else {
                    console.error(`未找到单元格 ${cellId}`);
                }
            });

            console.log('摩托车模式数据清除完成');
        }

        console.log('自动填充完成');
        alert('自动填充完成');
    }

    // 创建自动填充控制面板
    function createControlPanel() {
        console.log('创建自动填充控制面板');

        // 检查是否已存在控制面板
        if (document.getElementById('brakeControlPanel')) {
            console.log('控制面板已存在，不重复创建');
            return;
        }

        // 创建容器元素
        const container = document.createElement('div');
        container.id = 'brakeControlPanel';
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
        title.textContent = '平板制动原始记录 - 自动填充';
        title.style.cssText = 'margin: 0; font-size: 16px; font-weight: bold; color: #333;';
        container.appendChild(title);

        // 添加最大轮制动力输入框
        const maxWheelForceContainer = document.createElement('div');
        maxWheelForceContainer.style.cssText = 'display: flex; flex-direction: column; gap: 5px;';

        const maxWheelForceLabel = document.createElement('label');
        maxWheelForceLabel.textContent = '最大轮制动力 (daN)：';
        maxWheelForceLabel.style.cssText = 'font-size: 14px; color: #666;';

        const maxWheelForceInput = document.createElement('input');
        maxWheelForceInput.type = 'number';
        maxWheelForceInput.placeholder = '例如：10000';
        maxWheelForceInput.step = '1';
        maxWheelForceInput.id = 'maxWheelForceInput';
        maxWheelForceInput.style.cssText = 'padding: 8px; border: 1px solid #ddd; border-radius: 3px; font-size: 14px;';
        // 从localStorage获取保存的值
        const savedMaxWheelForce = localStorage.getItem('brakeMaxWheelForce');
        if (savedMaxWheelForce) {
            maxWheelForceInput.value = savedMaxWheelForce;
        }
        // 保存值到localStorage
        maxWheelForceInput.addEventListener('input', function() {
            localStorage.setItem('brakeMaxWheelForce', this.value);
        });

        maxWheelForceContainer.appendChild(maxWheelForceLabel);
        maxWheelForceContainer.appendChild(maxWheelForceInput);
        container.appendChild(maxWheelForceContainer);

        // 添加轮重最大称量输入框
        const maxWheelWeightContainer = document.createElement('div');
        maxWheelWeightContainer.style.cssText = 'display: flex; flex-direction: column; gap: 5px;';

        const maxWheelWeightLabel = document.createElement('label');
        maxWheelWeightLabel.textContent = '轮重最大称量 (kg)：';
        maxWheelWeightLabel.style.cssText = 'font-size: 14px; color: #666;';

        const maxWheelWeightInput = document.createElement('input');
        maxWheelWeightInput.type = 'number';
        maxWheelWeightInput.placeholder = '例如：1500';
        maxWheelWeightInput.step = '1';
        maxWheelWeightInput.id = 'maxWheelWeightInput';
        maxWheelWeightInput.style.cssText = 'padding: 8px; border: 1px solid #ddd; border-radius: 3px; font-size: 14px;';
        // 从localStorage获取保存的值，默认1500
        const savedMaxWheelWeight = localStorage.getItem('brakeMaxWheelWeight') || '1500';
        maxWheelWeightInput.value = savedMaxWheelWeight;
        // 保存值到localStorage
        maxWheelWeightInput.addEventListener('input', function() {
            localStorage.setItem('brakeMaxWheelWeight', this.value);
        });

        maxWheelWeightContainer.appendChild(maxWheelWeightLabel);
        maxWheelWeightContainer.appendChild(maxWheelWeightInput);
        container.appendChild(maxWheelWeightContainer);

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
        autoFillButton.addEventListener('click', () => autoFillData(false));
        container.appendChild(autoFillButton);

        // 创建摩托车平板数据填充按钮
        const motorcycleFillButton = document.createElement('button');
        motorcycleFillButton.textContent = '填充摩托车平板数据';
        motorcycleFillButton.style.cssText = `
            padding: 10px 20px;
            background-color: #2196F3;
            color: white;
            border: none;
            border-radius: 5px;
            cursor: pointer;
            font-size: 16px;
            transition: background-color 0.3s ease;
        `;
        motorcycleFillButton.addEventListener('click', () => autoFillData(true));
        container.appendChild(motorcycleFillButton);

        // 将容器添加到页面
        document.body.appendChild(container);
        console.log('平板制动原始记录自动填充控制面板已添加到页面');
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
        console.log('初始化平板制动脚本');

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