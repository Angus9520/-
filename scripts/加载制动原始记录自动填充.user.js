// ==UserScript==
// @name         加载制动原始记录自动填充
// @namespace    http://tampermonkey.net/
// @version      4.0
// @description  自动填充加载制动原始记录数据，支持砝码检定法和测力计检定法
// @author       You
// @match        https://jxgzjcym.scboris.com:10443/api.php/Global/templethtml*templet_id=100207*
// @icon         https://www.google.com/s2/favicons?sz=64&domain=scboris.com
// @grant        none
// @run-at       document-end
// ==/UserScript==

(function() {
    'use strict';

    console.log('加载制动原始记录自动填充脚本已加载');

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

    // 计算最接近的砝码加载力值
    function calculateClosestForce(targetForce, isMaxPoint = false, leverageRatio = 10) {
        // 单个25kg砝码的力值（daN）：质量(kg) × 重力加速度(9.8) × 杠杆比 ÷ 10（转换为daN）
        // 因为 1 daN = 10 N，所以需要将N转换为daN
        const FORCE_25KG = 25 * 9.8 * leverageRatio / 10;
        console.log(`单个25kg砝码的力值: ${FORCE_25KG} daN`);

        let n25;
        if (isMaxPoint) {
            // 100%点需要向下取整
            n25 = Math.floor(targetForce / FORCE_25KG);
        } else {
            // 其他点可以取近似值（四舍五入）
            n25 = Math.round(targetForce / FORCE_25KG);
        }

        console.log(`使用 ${n25} 个25kg砝码`);
        return Math.round(n25 * FORCE_25KG);
    }

    // 生成指定范围内的随机整数（不保留小数点）
    function generateRandomValue(baseValue, percentage = 0.6, errorSign = 1) {
        // 计算误差范围
        const minError = baseValue * (1 - percentage / 100);
        const maxError = baseValue * (1 + percentage / 100);

        if (errorSign > 0) {
            // 正误差：生成baseValue到maxError之间的值
            const value = baseValue + Math.random() * (maxError - baseValue);
            return Math.round(value);
        } else {
            // 负误差：生成minError到baseValue之间的值
            const value = minError + Math.random() * (baseValue - minError);
            return Math.round(value);
        }
    }

    // 自动填充数据
    function autoFillData(method) {
        console.log(`开始自动填充加载制动原始记录数据，方法: ${method}...`);

        // 获取输入值
        const leverageRatio = parseFloat(document.getElementById('leverageRatioInput').value || '10');
        const maxWheelForce = parseFloat(document.getElementById('maxWheelForceInput').value || '0');

        if (maxWheelForce <= 0) {
            alert('请先输入最大轮制动力值！');
            return;
        }

        // 生成全局统一的误差符号（1表示正误差，-1表示负误差）
        const globalErrorSign = Math.random() > 0.5 ? 1 : -1;
        console.log(`生成的全局统一误差符号: ${globalErrorSign > 0 ? '正' : '负'}`);

        console.log(`获取到的最大轮制动力: ${maxWheelForce} daN, 杠杆比: ${leverageRatio}`);

        // 检测点对应的单元格ID映射
        const cellIdMap = {
            20: 'D21', // 20%点对应的单元格ID
            40: 'D23', // 40%点对应的单元格ID
            50: 'D25', // 50%点对应的单元格ID
            80: 'D27', // 80%点对应的单元格ID
            100: 'D29' // 100%点对应的单元格ID
        };

        // 检测点与相关单元格的映射关系
        const relatedCellsMap = {
            'D21': ['J21', 'J22', 'M21', 'M22', 'P21', 'P22'],
            'D23': ['J23', 'J24', 'M23', 'M24', 'P23', 'P24'],
            'D25': ['J25', 'J26', 'M25', 'M26', 'P25', 'P26'],
            'D27': ['J27', 'J28', 'M27', 'M28', 'P27', 'P28'],
            'D29': ['J29', 'J30', 'M29', 'M30', 'P29', 'P30']
        };

        // 计算5个检测点的目标力值
        const testPoints = [
            { percentage: 20, targetForce: maxWheelForce * 0.2, isMaxPoint: false },
            { percentage: 40, targetForce: maxWheelForce * 0.4, isMaxPoint: false },
            { percentage: 50, targetForce: maxWheelForce * 0.5, isMaxPoint: false },
            { percentage: 80, targetForce: maxWheelForce * 0.8, isMaxPoint: false },
            { percentage: 100, targetForce: maxWheelForce * 1.0, isMaxPoint: true }
        ];

        let filledCount = 0;
        let missingCount = 0;

        // 存储主检测点的实际值，用于后续填充相关单元格
        const actualForces = {};

        // 填充主检测点数据
        testPoints.forEach(point => {
            let actualForce;
            if (method === 'weight') {
                // 砝码检定法
                actualForce = calculateClosestForce(point.targetForce, point.isMaxPoint, leverageRatio);
            } else {
                // 测力计检定法
                actualForce = Math.round(point.targetForce);
            }

            const cellId = cellIdMap[point.percentage];
            const targetInput = document.getElementById(cellId);

            if (targetInput) {
                console.log(`填充单元格 ${cellId}，值: ${actualForce}`);
                // 设置新值
                targetInput.value = actualForce;
                // 触发事件
                triggerElementEvents(targetInput);
                filledCount++;
                // 存储实际值，用于后续填充相关单元格
                actualForces[cellId] = actualForce;
            } else {
                console.error(`未找到单元格 ${cellId}`);
                missingCount++;
            }
        });

        // 填充相关单元格数据
        console.log('填充相关单元格数据...');
        Object.entries(relatedCellsMap).forEach(([baseCellId, relatedCellIds]) => {
            const baseValue = actualForces[baseCellId];
            if (baseValue > 0) {
                console.log(`为 ${baseCellId} (值: ${baseValue}) 生成相关单元格数据`);
                relatedCellIds.forEach(cellId => {
                    const randomValue = generateRandomValue(baseValue, 0.6, globalErrorSign);
                    const targetInput = document.getElementById(cellId);
                    if (targetInput) {
                        console.log(`填充单元格 ${cellId}，值: ${randomValue}`);
                        // 设置新值
                        targetInput.value = randomValue;
                        // 触发事件
                        triggerElementEvents(targetInput);
                        filledCount++;
                    } else {
                        console.error(`未找到单元格 ${cellId}`);
                        missingCount++;
                    }
                });
            } else {
                console.warn(`基础单元格 ${baseCellId} 的值为0或未找到，跳过相关单元格填充`);
            }
        });

        // 填充F11、K11、P11：44的正负3以内的随机整数
        const cells44 = ['F11', 'K11', 'P11'];
        cells44.forEach(cellId => {
            let randomValue;
            if (globalErrorSign > 0) {
                // 正误差：生成44-47之间的随机整数
                randomValue = Math.round(44 + Math.random() * 3);
            } else {
                // 负误差：生成41-44之间的随机整数
                randomValue = Math.round(41 + Math.random() * 3);
            }
            const targetInput = document.getElementById(cellId);
            if (targetInput) {
                console.log(`填充单元格 ${cellId}，值: ${randomValue}`);
                targetInput.value = randomValue;
                triggerElementEvents(targetInput);
                filledCount++;
            } else {
                console.error(`未找到单元格 ${cellId}`);
                missingCount++;
            }
        });

        // 填充K13、S13、Y13：K13的正负3以内的随机整数
        const baseCellK13 = document.getElementById('K13');
        if (baseCellK13) {
            // 先获取或设置K13的基准值
            let k13BaseValue = parseFloat(baseCellK13.value || '0');
            if (k13BaseValue <= 0) {
                // 如果K13没有值，设置一个默认值
                k13BaseValue = 44; // 假设默认值为44
                baseCellK13.value = k13BaseValue;
                triggerElementEvents(baseCellK13);
                filledCount++;
            }

            // 填充S13和Y13
            const cellsK13 = ['S13', 'Y13'];
            cellsK13.forEach(cellId => {
                let randomValue;
                if (globalErrorSign > 0) {
                    // 正误差：生成k13BaseValue到k13BaseValue+3之间的随机整数
                    randomValue = Math.round(k13BaseValue + Math.random() * 3);
                } else {
                    // 负误差：生成k13BaseValue-3到k13BaseValue之间的随机整数
                    randomValue = Math.round(k13BaseValue - 3 + Math.random() * 3);
                }
                const targetInput = document.getElementById(cellId);
                if (targetInput) {
                    console.log(`填充单元格 ${cellId}，值: ${randomValue}`);
                    targetInput.value = randomValue;
                    triggerElementEvents(targetInput);
                    filledCount++;
                } else {
                    console.error(`未找到单元格 ${cellId}`);
                    missingCount++;
                }
            });
        } else {
            console.error(`未找到单元格 K13`);
            missingCount++;
        }

        // 填充T14、AB14：3以内的整数（0-3）
        const cells3 = ['T14', 'AB14'];
        cells3.forEach(cellId => {
            const randomValue = Math.round(Math.random() * 3); // 生成0-3之间的随机整数
            const targetInput = document.getElementById(cellId);
            if (targetInput) {
                console.log(`填充单元格 ${cellId}，值: ${randomValue}`);
                targetInput.value = randomValue;
                triggerElementEvents(targetInput);
                filledCount++;
            } else {
                console.error(`未找到单元格 ${cellId}`);
                missingCount++;
            }
        });

        // 填充G35, M35, S35, G36, M36, S36：0.8正负0.05以内的随机数，保留两位小数
        const cells08 = ['G35', 'M35', 'S35', 'G36', 'M36', 'S36'];
        cells08.forEach(cellId => {
            let randomValue;
            if (globalErrorSign > 0) {
                // 正误差：生成0.80-0.85之间的随机数
                randomValue = (0.8 + Math.random() * 0.05).toFixed(2);
            } else {
                // 负误差：生成0.75-0.80之间的随机数
                randomValue = (0.75 + Math.random() * 0.05).toFixed(2);
            }
            const targetInput = document.getElementById(cellId);
            if (targetInput) {
                console.log(`填充单元格 ${cellId}，值: ${randomValue}`);
                targetInput.value = randomValue;
                triggerElementEvents(targetInput);
                filledCount++;
            } else {
                console.error(`未找到单元格 ${cellId}`);
                missingCount++;
            }
        });

        // 填充G38, M38, S38, G39, M39, S39：30正负3的随机数，不保留小数
        const cells30 = ['G38', 'M38', 'S38', 'G39', 'M39', 'S39'];
        cells30.forEach(cellId => {
            let randomValue;
            if (globalErrorSign > 0) {
                // 正误差：生成30-33之间的随机整数
                randomValue = Math.round(30 + Math.random() * 3);
            } else {
                // 负误差：生成27-30之间的随机整数
                randomValue = Math.round(27 + Math.random() * 3);
            }
            const targetInput = document.getElementById(cellId);
            if (targetInput) {
                console.log(`填充单元格 ${cellId}，值: ${randomValue}`);
                targetInput.value = randomValue;
                triggerElementEvents(targetInput);
                filledCount++;
            } else {
                console.error(`未找到单元格 ${cellId}`);
                missingCount++;
            }
        });

        // 获取额定承载质量值并填充到H42
        const ratedLoad = parseFloat(document.getElementById('ratedLoadInput').value || '0');
        const h42Input = document.getElementById('H42');
        if (h42Input) {
            console.log(`填充单元格 H42，值: ${ratedLoad}`);
            h42Input.value = ratedLoad;
            triggerElementEvents(h42Input);
            filledCount++;
        } else {
            console.error(`未找到单元格 H42`);
            missingCount++;
        }

        // 填充K44-K47、O44-O47、S44-S47、W44-W47为0或1随机
        const random01Cells = [
            'K44', 'K45', 'K46', 'K47',
            'O44', 'O45', 'O46', 'O47',
            'S44', 'S45', 'S46', 'S47',
            'W44', 'W45', 'W46', 'W47'
        ];
        random01Cells.forEach(cellId => {
            const randomValue = Math.round(Math.random()); // 生成0或1的随机整数
            const targetInput = document.getElementById(cellId);
            if (targetInput) {
                console.log(`填充单元格 ${cellId}，值: ${randomValue}`);
                targetInput.value = randomValue;
                triggerElementEvents(targetInput);
                filledCount++;
            } else {
                console.error(`未找到单元格 ${cellId}`);
                missingCount++;
            }
        });

        // 实现D50、D52、D54相关的计算逻辑
        // 1. K50是D50的正负0.5%误差内的数，不保留小数点
        // 2. K51是D50的一半
        // 3. K52是D52的正负0.5%误差内的数，不保留小数点
        // 4. K53是D52的一半
        // 5. K54是D54的正负0.5%误差内的数，不保留小数点
        // 6. K55是D54的1/10

        // 处理D50相关
        const d50Input = document.getElementById('D50');
        if (d50Input) {
            const d50Value = parseFloat(d50Input.value || '0');
            if (d50Value > 0) {
                // K50: D50的±0.5%误差内的数，不保留小数点
                let k50Value;
                if (globalErrorSign > 0) {
                    // 正误差：生成d50Value到d50Value*1.005之间的值
                    k50Value = Math.round(d50Value + Math.random() * (d50Value * 0.005));
                } else {
                    // 负误差：生成d50Value*0.995到d50Value之间的值
                    k50Value = Math.round(d50Value * 0.995 + Math.random() * (d50Value * 0.005));
                }
                const k50Input = document.getElementById('K50');
                if (k50Input) {
                    console.log(`填充单元格 K50，值: ${k50Value}`);
                    k50Input.value = k50Value;
                    triggerElementEvents(k50Input);
                    filledCount++;
                } else {
                    console.error(`未找到单元格 K50`);
                    missingCount++;
                }

                // K51: D50的±0.5%误差内的数，不保留小数点
                let k51Value;
                if (globalErrorSign > 0) {
                    // 正误差：生成d50Value到d50Value*1.005之间的值
                    k51Value = Math.round(d50Value + Math.random() * (d50Value * 0.005));
                } else {
                    // 负误差：生成d50Value*0.995到d50Value之间的值
                    k51Value = Math.round(d50Value * 0.995 + Math.random() * (d50Value * 0.005));
                }
                const k51Input = document.getElementById('K51');
                if (k51Input) {
                    console.log(`填充单元格 K51，值: ${k51Value}`);
                    k51Input.value = k51Value;
                    triggerElementEvents(k51Input);
                    filledCount++;
                } else {
                    console.error(`未找到单元格 K51`);
                    missingCount++;
                }
            }
        } else {
            console.error(`未找到单元格 D50`);
            missingCount++;
        }

        // 处理D52相关
        const d52Input = document.getElementById('D52');
        if (d52Input) {
            const d52Value = parseFloat(d52Input.value || '0');
            if (d52Value > 0) {
                // K52: D52的±0.5%误差内的数，不保留小数点
                let k52Value;
                if (globalErrorSign > 0) {
                    // 正误差：生成d52Value到d52Value*1.005之间的值
                    k52Value = Math.round(d52Value + Math.random() * (d52Value * 0.005));
                } else {
                    // 负误差：生成d52Value*0.995到d52Value之间的值
                    k52Value = Math.round(d52Value * 0.995 + Math.random() * (d52Value * 0.005));
                }
                const k52Input = document.getElementById('K52');
                if (k52Input) {
                    console.log(`填充单元格 K52，值: ${k52Value}`);
                    k52Input.value = k52Value;
                    triggerElementEvents(k52Input);
                    filledCount++;
                } else {
                    console.error(`未找到单元格 K52`);
                    missingCount++;
                }

                // K53: D52的±0.5%误差内的数，不保留小数点
                let k53Value;
                if (globalErrorSign > 0) {
                    // 正误差：生成d52Value到d52Value*1.005之间的值
                    k53Value = Math.round(d52Value + Math.random() * (d52Value * 0.005));
                } else {
                    // 负误差：生成d52Value*0.995到d52Value之间的值
                    k53Value = Math.round(d52Value * 0.995 + Math.random() * (d52Value * 0.005));
                }
                const k53Input = document.getElementById('K53');
                if (k53Input) {
                    console.log(`填充单元格 K53，值: ${k53Value}`);
                    k53Input.value = k53Value;
                    triggerElementEvents(k53Input);
                    filledCount++;
                } else {
                    console.error(`未找到单元格 K53`);
                    missingCount++;
                }
            }
        } else {
            console.error(`未找到单元格 D52`);
            missingCount++;
        }

        // 处理D54相关
        const d54Input = document.getElementById('D54');
        if (d54Input) {
            const d54Value = parseFloat(d54Input.value || '0');
            if (d54Value > 0) {
                // K54: D54的±0.5%误差内的数，不保留小数点
                let k54Value;
                if (globalErrorSign > 0) {
                    // 正误差：生成d54Value到d54Value*1.005之间的值
                    k54Value = Math.round(d54Value + Math.random() * (d54Value * 0.005));
                } else {
                    // 负误差：生成d54Value*0.995到d54Value之间的值
                    k54Value = Math.round(d54Value * 0.995 + Math.random() * (d54Value * 0.005));
                }
                const k54Input = document.getElementById('K54');
                if (k54Input) {
                    console.log(`填充单元格 K54，值: ${k54Value}`);
                    k54Input.value = k54Value;
                    triggerElementEvents(k54Input);
                    filledCount++;
                } else {
                    console.error(`未找到单元格 K54`);
                    missingCount++;
                }

                // K55: D54的±0.5%误差内的数，不保留小数点
                let k55Value;
                if (globalErrorSign > 0) {
                    // 正误差：生成d54Value到d54Value*1.005之间的值
                    k55Value = Math.round(d54Value + Math.random() * (d54Value * 0.005));
                } else {
                    // 负误差：生成d54Value*0.995到d54Value之间的值
                    k55Value = Math.round(d54Value * 0.995 + Math.random() * (d54Value * 0.005));
                }
                const k55Input = document.getElementById('K55');
                if (k55Input) {
                    console.log(`填充单元格 K55，值: ${k55Value}`);
                    k55Input.value = k55Value;
                    triggerElementEvents(k55Input);
                    filledCount++;
                } else {
                    console.error(`未找到单元格 K55`);
                    missingCount++;
                }
            }
        } else {
            console.error(`未找到单元格 D54`);
            missingCount++;
        }

        // 处理H57、H58：H42的1/10
        const h42Value = parseFloat(document.getElementById('H42').value || '0');
        if (h42Value > 0) {
            const h42Tenth = Math.round(h42Value / 10);

            // 填充H57和H58
            const h57Input = document.getElementById('H57');
            if (h57Input) {
                console.log(`填充单元格 H57，值: ${h42Tenth}`);
                h57Input.value = h42Tenth;
                triggerElementEvents(h57Input);
                filledCount++;
            } else {
                console.error(`未找到单元格 H57`);
                missingCount++;
            }

            const h58Input = document.getElementById('H58');
            if (h58Input) {
                console.log(`填充单元格 H58，值: ${h42Tenth}`);
                h58Input.value = h42Tenth;
                triggerElementEvents(h58Input);
                filledCount++;
            } else {
                console.error(`未找到单元格 H58`);
                missingCount++;
            }

            // 处理O57, S57, W57, O58, S58, W58：H57的正负0.08%以内的值，不保留小数点
            const errorRange = 0.08 / 100; // 0.08%
            const cellsH57Error = ['O57', 'S57', 'W57', 'O58', 'S58', 'W58'];
            cellsH57Error.forEach(cellId => {
                let randomValue;
                if (globalErrorSign > 0) {
                    // 正误差：生成h42Tenth到h42Tenth*(1+errorRange)之间的值
                    randomValue = Math.round(h42Tenth + Math.random() * (h42Tenth * errorRange));
                } else {
                    // 负误差：生成h42Tenth*(1-errorRange)到h42Tenth之间的值
                    randomValue = Math.round(h42Tenth * (1 - errorRange) + Math.random() * (h42Tenth * errorRange));
                }
                const targetInput = document.getElementById(cellId);
                if (targetInput) {
                    console.log(`填充单元格 ${cellId}，值: ${randomValue}`);
                    targetInput.value = randomValue;
                    triggerElementEvents(targetInput);
                    filledCount++;
                } else {
                    console.error(`未找到单元格 ${cellId}`);
                    missingCount++;
                }
            });
        }

        // 处理O60, O61, S60, S61, W60, W61：100或101的随机数
        const cells100101 = ['O60', 'O61', 'S60', 'S61', 'W60', 'W61'];
        cells100101.forEach(cellId => {
            const randomValue = Math.random() > 0.5 ? 100 : 101; // 生成100或101的随机数
            const targetInput = document.getElementById(cellId);
            if (targetInput) {
                console.log(`填充单元格 ${cellId}，值: ${randomValue}`);
                targetInput.value = randomValue;
                triggerElementEvents(targetInput);
                filledCount++;
            } else {
                console.error(`未找到单元格 ${cellId}`);
                missingCount++;
            }
        });

        console.log(`自动填充完成，共填充了${filledCount}个项目，未找到${missingCount}个项目。`);
        alert(`自动填充完成，共填充了${filledCount}个项目，未找到${missingCount}个项目。`);
    }

    // 创建自动填充控制面板
    function createControlPanel() {
        console.log('创建自动填充控制面板');

        // 检查是否已存在控制面板
        if (document.getElementById('loadingBrakeControlPanel')) {
            console.log('控制面板已存在，不重复创建');
            return;
        }

        // 创建容器元素
        const container = document.createElement('div');
        container.id = 'loadingBrakeControlPanel';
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
        title.textContent = '加载制动原始记录 - 自动填充';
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

        // 添加额定承载质量输入框
        const ratedLoadContainer = document.createElement('div');
        ratedLoadContainer.style.cssText = 'display: flex; flex-direction: column; gap: 5px;';

        const ratedLoadLabel = document.createElement('label');
        ratedLoadLabel.textContent = '额定承载质量：';
        ratedLoadLabel.style.cssText = 'font-size: 14px; color: #666;';

        const ratedLoadInput = document.createElement('input');
        ratedLoadInput.type = 'number';
        ratedLoadInput.placeholder = '例如：1000';
        ratedLoadInput.step = '1';
        ratedLoadInput.id = 'ratedLoadInput';
        ratedLoadInput.style.cssText = 'padding: 8px; border: 1px solid #ddd; border-radius: 3px; font-size: 14px;';
        // 从localStorage获取保存的值
        const savedRatedLoad = localStorage.getItem('ratedLoad');
        if (savedRatedLoad) {
            ratedLoadInput.value = savedRatedLoad;
        }
        // 保存值到localStorage
        ratedLoadInput.addEventListener('input', function() {
            localStorage.setItem('ratedLoad', this.value);
        });

        ratedLoadContainer.appendChild(ratedLoadLabel);
        ratedLoadContainer.appendChild(ratedLoadInput);
        container.appendChild(ratedLoadContainer);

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

        // 将容器添加到页面
        document.body.appendChild(container);
        console.log('加载制动原始记录自动填充控制面板已添加到页面');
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
        console.log('初始化脚本');

        // 检查是否为目标页面
        if (!window.location.href.includes('templet_id=100207')) {
            console.log('当前页面不是目标模板，不执行自动填充脚本');
            return;
        }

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

        // 测试DOM操作
        console.log('测试DOM操作...');
        const testElement = document.createElement('div');
        testElement.textContent = '测试DOM操作';
        testElement.id = 'testElement';
        testElement.style.cssText = 'display: none;';
        document.body.appendChild(testElement);
        console.log('测试DOM操作完成');
    }

    // 立即执行初始化
    init();
})();
