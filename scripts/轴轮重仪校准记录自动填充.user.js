// ==UserScript==
// @name         轴轮重仪校准记录自动填充
// @namespace    http://tampermonkey.net/
// @version      0.1
// @description  自动填充轴轮重仪校准记录数据
// @author       You
// @match        https://jxgzjcym.scboris.com:10443/api.php/Global/templethtml*templet_id=100050*
// @icon         https://www.google.com/s2/favicons?sz=64&domain=scboris.com
// @grant        none
// ==/UserScript==

(function() {
    'use strict';

    // 项目配置系统
    const projects = {
        // 项目: 轴轮重仪校准记录 (templet_id=100050)
        '100050': {
            name: '轴轮重仪校准记录',
            description: '自动填充轴轮重仪校准记录',
            config: {
                // 轴轮重仪的具体配置
                hasRollerDiameter: false,
                hasInertiaNominal: false,
                hasLeverageRatio: false,
                hasWeightUsed: false,
                hasMeasurementRange: false,
                hasSideSlipInput: false,
                buttonConfig: [
                    { text: '填充轴轮重仪数据', color: '#4CAF50', groups: 1 }
                ],
                hasLoadTimeButton: false,
                // 轴轮重仪的特殊配置
                axleWheelWeightConfig: {
                    // 值为0或1的单元格配置
                    zeroOneCells: {
                        // 需要填充0或1的单元格ID列表
                        cells: ['L4', 'L5', 'L6', 'L7', 'O4', 'O5', 'O6', 'O7', 'R4', 'R5', 'R6', 'R7', 'U4', 'U5', 'U6', 'U7'],
                        // 可能的值：0或1
                        possibleValues: [0, 1]
                    },
                    // 通用技术要求配置
                    generalTechConfig: {
                        // 通用技术要求单元格ID
                        cellId: 'YOUR_CELL_ID_FOR_GENERAL_TECH',
                        // 可能的值：正常/不正常
                        possibleValues: ['正常', '不正常']
                    },
                    // 计量标准状态配置
                    standardStateConfig: {
                        // 使用前状态单元格ID
                        beforeUseCellId: 'YOUR_CELL_ID_FOR_BEFORE_USE',
                        // 使用后状态单元格ID
                        afterUseCellId: 'YOUR_CELL_ID_FOR_AFTER_USE',
                        // 可能的值：正常/不正常
                        possibleValues: ['正常', '不正常']
                    },
                    // 结论配置
                    conclusionConfig: {
                        // 结论单元格ID
                        cellId: 'YOUR_CELL_ID_FOR_CONCLUSION',
                        // 可能的值：合格/不合格
                        possibleValues: ['合格', '不合格']
                    },
                    // 空载变动性和零点漂移配置
                    noLoadConfig: {
                        // 左承载器空载变动性单元格组
                        leftNoLoadCells: ['YOUR_CELL_IDS_FOR_LEFT_NO_LOAD'],
                        // 右承载器空载变动性单元格组
                        rightNoLoadCells: ['YOUR_CELL_IDS_FOR_RIGHT_NO_LOAD'],
                        // 左承载器零点漂移单元格组
                        leftZeroDriftCells: ['YOUR_CELL_IDS_FOR_LEFT_ZERO_DRIFT'],
                        // 右承载器零点漂移单元格组
                        rightZeroDriftCells: ['YOUR_CELL_IDS_FOR_RIGHT_ZERO_DRIFT'],
                        // 最大偏离零点的示值单元格ID
                        maxDeviationCellId: 'YOUR_CELL_ID_FOR_MAX_DEVIATION',
                        // 随机值范围
                        randomRange: {
                            min: 0,
                            max: 1
                        }
                    },
                    // 分度值配置
                    divisionValueConfig: {
                        // 分度值单元格ID
                        cellId: 'YOUR_CELL_ID_FOR_DIVISION_VALUE',
                        // 可能的值：符合要求/不符合要求
                        possibleValues: ['符合要求', '不符合要求']
                    },
                    // 示值误差与左右承载器示值间的差值配置
                    indicationErrorConfig: {
                        // 示值误差单元格组
                        errorCells: ['YOUR_CELL_IDS_FOR_INDICATION_ERROR'],
                        // 左右承载器示值间的差值单元格组
                        differenceCells: ['YOUR_CELL_IDS_FOR_DIFFERENCE'],
                        // 随机值范围
                        randomRange: {
                            min: 0,
                            max: 0.5,
                            decimalPlaces: 2
                        }
                    },
                    // 重复性配置
                    repeatabilityConfig: {
                        // 左承载器重复性单元格组
                        leftRepeatabilityCells: ['YOUR_CELL_IDS_FOR_LEFT_REPEATABILITY'],
                        // 右承载器重复性单元格组
                        rightRepeatabilityCells: ['YOUR_CELL_IDS_FOR_RIGHT_REPEATABILITY'],
                        // 随机值范围
                        randomRange: {
                            min: 0,
                            max: 0.5,
                            decimalPlaces: 2
                        }
                    },
                    // 偏载配置
                    partialLoadConfig: {
                        // 左承载器偏载单元格组
                        leftPartialLoadCells: ['YOUR_CELL_IDS_FOR_LEFT_PARTIAL_LOAD'],
                        // 右承载器偏载单元格组
                        rightPartialLoadCells: ['YOUR_CELL_IDS_FOR_RIGHT_PARTIAL_LOAD'],
                        // 随机值范围
                        randomRange: {
                            min: 0,
                            max: 1
                        }
                    }
                }
            }
        }
    };

    // 获取当前项目配置
    function getCurrentProject() {
        const currentUrl = window.location.href;
        console.log('当前URL:', currentUrl);
        // 添加i标志，使正则表达式大小写不敏感
        const templetIdMatch = currentUrl.match(/templet_id=([0-9]+)/i);
        console.log('templetIdMatch:', templetIdMatch);
        if (templetIdMatch) {
            const templetId = templetIdMatch[1];
            console.log('匹配到的templet_id:', templetId);
            const project = projects[templetId] || null;
            console.log('获取到的项目配置:', project);
            return project;
        }
        console.log('未匹配到templet_id参数');
        return null;
    }

    // 等待页面加载完成，并确保Angular应用已初始化
    function waitForAngularAndLoad() {
        console.log('自动填充脚本已加载，等待页面完全初始化...');

        // 检查当前URL，如果是查看模式（edit=0），则不显示自动填充控制面板
        const currentUrl = window.location.href;
        console.log('当前URL:', currentUrl);
        // 优化查看模式检测逻辑，确保edit参数的检测更准确，添加i标志使其大小写不敏感
        const editParamMatch = currentUrl.match(/[?&]edit=([01])[&]?/i);
        console.log('editParamMatch:', editParamMatch);
        const isViewMode = editParamMatch && editParamMatch[1] === '0';
        console.log('isViewMode:', isViewMode);

        if (isViewMode) {
            console.log('当前处于查看模式，不显示自动填充控制面板');
            return;
        }

        // 获取当前项目配置
        const currentProject = getCurrentProject();
        console.log('currentProject:', currentProject);
        if (!currentProject) {
            console.log('当前页面的templet_id未配置，不显示自动填充控制面板');
            return;
        }

        // 优化Angular检测逻辑，添加详细日志
        console.log('开始检测Angular初始化状态...');

        // 检查是否存在带有ng-model属性的元素
        const ngModelElements = document.querySelectorAll('[ng-model]');
        console.log(`找到 ${ngModelElements.length} 个带有ng-model属性的元素`);

        // 专门查找用户提到的那些单元格ID
        const targetCells = ['L4', 'L5', 'L6', 'L7', 'O4', 'O5', 'O6', 'O7', 'R4', 'R5', 'R6', 'R7', 'U4', 'U5', 'U6', 'U7'];
        targetCells.forEach(cellId => {
            const cell = document.getElementById(cellId);
            if (cell) {
                console.log(`找到目标单元格 ${cellId}:`, cell.outerHTML);
            } else {
                console.log(`未找到目标单元格 ${cellId}`);
            }
        });

        // 直接执行添加按钮的逻辑，不再等待Angular完全初始化
        // 因为我们已经检测到了带有ng-model的元素，说明页面已经加载了基本结构
        console.log(`执行${currentProject.name}的自动填充脚本`);
        // 分析页面结构
        analyzePageStructure(currentProject);
        // 添加自动填充按钮
        addAutoFillButton(currentProject);

        // 即使Angular可能尚未完全初始化，按钮也已经添加
        // 后续填充数据时会再次检查元素是否存在
    }

    // 初始调用
    window.addEventListener('load', waitForAngularAndLoad);

    // 分析页面结构
    function analyzePageStructure(project) {
        console.log(`开始分析${project.name}的页面结构...`);

        // 获取所有表格
        const tables = document.querySelectorAll('table');
        console.log(`找到 ${tables.length} 个表格`);

        tables.forEach((table, tableIndex) => {
            console.log(`\n表格 ${tableIndex + 1}:`);
            console.log(`- 行数: ${table.rows.length}`);
            // 显示每行的单元格数量
            for (let i = 0; i < Math.min(5, table.rows.length); i++) {
                const row = table.rows[i];
                console.log(`  行 ${i + 1}: ${row.cells.length} 个单元格`);
            }
            if (table.rows.length > 5) {
                console.log(`  ... 还有 ${table.rows.length - 5} 行`);
            }
        });

        // 查找所有带有ng-model属性的元素，这些是可编辑元素
        const editableElements = document.querySelectorAll('[ng-model]');
        console.log(`\n找到 ${editableElements.length} 个带有ng-model属性的可编辑元素`);

        // 创建一个容器来保存元素信息，便于筛选
        const elementInfo = [];
        editableElements.forEach((elem, index) => {
            elementInfo.push({
                id: elem.id,
                name: elem.name,
                ngModel: elem.getAttribute('ng-model'),
                tagName: elem.tagName,
                className: elem.className
            });
        });

        // 按ID排序并显示所有元素
        elementInfo.sort((a, b) => a.id.localeCompare(b.id));
        console.log(`\n所有可编辑元素（按ID排序）:`);
        elementInfo.forEach((elem, index) => {
            console.log(`  元素 ${index + 1}: id="${elem.id}", name="${elem.name}", ng-model="${elem.ngModel}", tag="${elem.tagName}", class="${elem.className}"`);
        });

        // 专门查找用户提到的那些单元格
        const targetCells = ['L4', 'L5', 'L6', 'L7', 'O4', 'O5', 'O6', 'O7', 'R4', 'R5', 'R6', 'R7', 'U4', 'U5', 'U6', 'U7'];
        const foundTargetCells = elementInfo.filter(elem => targetCells.includes(elem.id));
        console.log(`\n找到 ${foundTargetCells.length} 个目标单元格:`);
        foundTargetCells.forEach((elem, index) => {
            console.log(`  目标单元格 ${index + 1}: id="${elem.id}", ng-model="${elem.ngModel}"`);
        });

        console.log('\n页面结构分析完成');
    }

    // 添加自动填充按钮
    function addAutoFillButton(project) {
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
            box-shadow: 0 4px 15px rgba(0, 0, 0, 0.3);
            display: flex;
            flex-direction: column;
            gap: 12px;
            width: 320px;
            overflow: visible;
            border: 1px solid #e0e0e0;
        `;

        // 创建标题
        const title = document.createElement('h3');
        title.textContent = `${project.name} - 自动填充设置`;
        title.style.cssText = `
            margin: 0;
            font-size: 16px;
            font-weight: bold;
            color: #333;
        `;
        container.appendChild(title);

        // 创建描述
        const description = document.createElement('p');
        description.textContent = project.description;
        description.style.cssText = `
            margin: 0;
            font-size: 12px;
            color: #666;
            line-height: 1.4;
        `;
        container.appendChild(description);

        // 从localStorage读取保存的数据
        const savedData = JSON.parse(localStorage.getItem('calibrationAutoFillData') || '{}');

        // 获取当前项目配置
        const config = project.config;

        // 添加额定载荷输入框
        const ratedLoadContainer = document.createElement('div');
        ratedLoadContainer.style.cssText = `
            display: flex;
            flex-direction: column;
            gap: 8px;
            min-height: 60px;
        `;

        const ratedLoadLabel = document.createElement('label');
        ratedLoadLabel.textContent = '额定载荷 (kg)：';
        ratedLoadLabel.style.cssText = `
            font-size: 14px;
            color: #555;
            font-weight: 500;
            display: block;
        `;

        const ratedLoadInput = document.createElement('input');
        ratedLoadInput.type = 'number';
        ratedLoadInput.placeholder = '例如：10000';
        ratedLoadInput.step = '1';
        ratedLoadInput.id = 'ratedLoadInput';
        // 从localStorage填充数据
        ratedLoadInput.value = savedData.ratedLoad || '';
        ratedLoadInput.style.cssText = `
            padding: 10px 12px;
            border: 2px solid #e0e0e0;
            border-radius: 4px;
            font-size: 14px;
            width: 100%;
            box-sizing: border-box;
            transition: all 0.3s ease;
            outline: none;
        `;
        // 添加焦点样式
        ratedLoadInput.addEventListener('focus', function() {
            this.style.borderColor = '#4CAF50';
            this.style.boxShadow = '0 0 0 2px rgba(76, 175, 80, 0.2)';
        });
        ratedLoadInput.addEventListener('blur', function() {
            this.style.borderColor = '#e0e0e0';
            this.style.boxShadow = 'none';
        });
        // 添加change事件监听器，实时保存数据
        ratedLoadInput.addEventListener('change', function() {
            savedData.ratedLoad = parseFloat(this.value) || '';
            localStorage.setItem('calibrationAutoFillData', JSON.stringify(savedData));
        });

        ratedLoadContainer.appendChild(ratedLoadLabel);
        ratedLoadContainer.appendChild(ratedLoadInput);
        container.appendChild(ratedLoadContainer);

        // 创建按钮容器
        const buttonsContainer = document.createElement('div');
        buttonsContainer.style.cssText = `
            display: flex;
            flex-direction: column;
            gap: 8px;
            margin-top: 5px;
        `;

        // 根据项目配置创建填充按钮
        config.buttonConfig.forEach(config => {
            const button = document.createElement('button');
            button.textContent = config.text;
            button.style.cssText = `
                padding: 10px 20px;
                background-color: ${config.color};
                color: white;
                border: none;
                border-radius: 5px;
                cursor: pointer;
                font-size: 16px;
                transition: background-color 0.3s ease;
            `;

            // 添加点击事件监听器
            button.addEventListener('click', function() {
                // 显示确认对话框
                if (confirm(`确定要自动填充${config.groups}组校准数据吗？这将覆盖指定单元格的内容。`)) {
                    autoFillData(config.groups);
                }
            });

            // 添加悬停效果
            button.addEventListener('mouseover', function() {
                // 暗色效果
                button.style.backgroundColor = config.color + '80';
            });

            button.addEventListener('mouseout', function() {
                button.style.backgroundColor = config.color;
            });

            buttonsContainer.appendChild(button);
        });

        container.appendChild(buttonsContainer);

        // 将容器添加到页面
        document.body.appendChild(container);
        console.log('自动填充控制面板已添加到页面');
    }

    // 触发元素事件，确保Angular能感知到值的变化
    function triggerElementEvents(element) {
        // 触发input事件
        const inputEvent = new Event('input', { bubbles: true, cancelable: true });
        element.dispatchEvent(inputEvent);

        // 触发change事件
        const changeEvent = new Event('change', { bubbles: true, cancelable: true });
        element.dispatchEvent(changeEvent);

        // 触发blur事件
        const blurEvent = new Event('blur', { bubbles: true, cancelable: true });
        element.dispatchEvent(blurEvent);

        // 触发keyup事件
        element.dispatchEvent(new KeyboardEvent('keyup', {
            bubbles: true,
            cancelable: true,
            key: 'Enter'
        }));
    }

    // 自动填充数据
    function autoFillData(groups = 1) {
        // 获取当前项目配置
        const currentProject = getCurrentProject();

        // 轴轮重仪特殊处理
        if (currentProject && currentProject.config.axleWheelWeightConfig) {
            console.log(`开始自动填充轴轮重仪数据...`);

            const axleWheelWeightConfig = currentProject.config.axleWheelWeightConfig;
            let filledCount = 0;
            let missingCount = 0;

            // 生成全局统一的误差符号（1表示正误差，-1表示负误差）
            const globalErrorSign = Math.random() > 0.5 ? 1 : -1;
            console.log(`生成的全局统一误差符号: ${globalErrorSign > 0 ? '正' : '负'}`);

            // 1. 处理额定载荷相关单元格
            console.log(`\n1. 处理额定载荷相关单元格:`);

            // 获取额定载荷输入值
            const savedData = JSON.parse(localStorage.getItem('calibrationAutoFillData') || '{}');
            const ratedLoad = parseFloat(document.getElementById('ratedLoadInput')?.value || savedData.ratedLoad || '0');
            console.log(`获取到的额定载荷: ${ratedLoad} kg`);

            // 初始化变量，确保在所有作用域都可用
            let f9IntValue = 0;
            let f11IntValue = 0;
            let f13IntValue = 0;

            if (ratedLoad > 0) {
                // 计算各个单元格的值
                const f13Value = ratedLoad / 2;  // 额定载荷的一半
                const f11Value = f13Value / 2;   // F13的一半
                const f9Value = f13Value / 10;   // F13的1/10

                // 转换为整数
                f13IntValue = Math.round(f13Value);
                f11IntValue = Math.round(f11Value);
                f9IntValue = Math.round(f9Value);

                console.log(`计算结果: F13=${f13IntValue} kg, F11=${f11IntValue} kg, F9=${f9IntValue} kg`);

                // 填充各个单元格
                const loadCells = [
                    { id: 'F13', value: f13IntValue, description: '额定载荷的一半' },
                    { id: 'F11', value: f11IntValue, description: 'F13的一半' },
                    { id: 'F9', value: f9IntValue, description: 'F13的1/10' }
                ];

                loadCells.forEach(({ id, value, description }) => {
                    const targetInput = document.getElementById(id);
                    if (targetInput) {
                        // 填充值，不保留小数
                        targetInput.value = value;
                        triggerElementEvents(targetInput);

                        console.log(`已填充${description}单元格 ${id}: ${value} kg`);
                        filledCount++;
                    } else {
                        console.log(`未找到${description}单元格 ${id}`);
                        missingCount++;
                    }
                });
            } else {
                console.log(`未输入额定载荷，跳过相关单元格填充`);
            }

            // 2. 处理值为0或1的单元格
            console.log(`\n2. 处理值为0或1的单元格:`);
            const { cells, possibleValues } = axleWheelWeightConfig.zeroOneCells;

            cells.forEach(cellId => {
                const targetInput = document.getElementById(cellId);
                if (targetInput) {
                    // 随机选择0或1
                    const randomValue = possibleValues[Math.floor(Math.random() * possibleValues.length)];

                    // 填充值
                    targetInput.value = randomValue;
                    triggerElementEvents(targetInput);

                    console.log(`已填充单元格 ${cellId}: ${randomValue}`);
                    filledCount++;
                } else {
                    console.log(`未找到单元格 ${cellId}`);
                    missingCount++;
                }
            });

            // 3. 处理百分比误差相关单元格
            console.log(`\n3. 处理百分比误差相关单元格:`);

            // 获取基准值 - 直接使用之前计算的整数值
            const f9Value = f9IntValue;
            const f11Value = f11IntValue;
            const f13Value = f13IntValue;

            // 定义百分比误差相关的单元格组
            const percentErrorGroups = [
                { baseCell: 'F9', baseValue: f9Value, targetCells: ['I9', 'I10'], description: 'F9' },
                { baseCell: 'F11', baseValue: f11Value, targetCells: ['I11', 'I12'], description: 'F11' },
                { baseCell: 'F13', baseValue: f13Value, targetCells: ['I13', 'I14'], description: 'F13' }
            ];

            percentErrorGroups.forEach(({ baseValue, targetCells, description }) => {
                if (baseValue > 0) {
                    // 计算允许的误差范围（±0.5%）
                    const minError = baseValue * 0.995; // -0.5%
                    const maxError = baseValue * 1.005; // +0.5%

                    console.log(`为${description}（值: ${baseValue} kg）生成${targetCells.length}个±0.5%范围内的值，范围: ${minError.toFixed(4)} - ${maxError.toFixed(4)} kg，误差符号: ${globalErrorSign > 0 ? '正' : '负'}`);

                    targetCells.forEach(cellId => {
                        const targetInput = document.getElementById(cellId);
                        if (targetInput) {
                            // 根据误差符号生成随机值
                            let randomValue;
                            if (globalErrorSign > 0) {
                                // 正误差：生成baseValue到maxError之间的值
                                randomValue = baseValue + Math.random() * (maxError - baseValue);
                            } else {
                                // 负误差：生成minError到baseValue之间的值
                                randomValue = minError + Math.random() * (baseValue - minError);
                            }
                            // 转换为整数
                            const intRandomValue = Math.round(randomValue);

                            // 填充值，不保留小数
                            targetInput.value = intRandomValue;
                            triggerElementEvents(targetInput);

                            console.log(`已填充${description}±0.5%范围内的单元格 ${cellId}: ${intRandomValue} kg`);
                            filledCount++;
                        } else {
                            console.log(`未找到${description}±0.5%范围内的单元格 ${cellId}`);
                            missingCount++;
                        }
                    });
                } else {
                    console.log(`基准值${description}为0，跳过相关单元格填充`);
                }
            });

            // 4. 处理新增的单元格关系
            console.log(`\n4. 处理新增的单元格关系:`);

            // 确保f9IntValue有值，如果没有则从DOM获取
            let finalF9Value = f9IntValue;
            if (finalF9Value === 0) {
                finalF9Value = parseFloat(document.getElementById('F9')?.value || '0');
            }

            if (finalF9Value > 0) {
                // 计算I16和I17的值：F9的两倍，不保留小数
                const i16Value = Math.round(finalF9Value * 2);
                const i17Value = Math.round(finalF9Value * 2);

                console.log(`计算结果: I16=${i16Value} kg (F9的两倍), I17=${i17Value} kg (F9的两倍)`);

                // 填充I16和I17
                const doubleCells = [
                    { id: 'I16', value: i16Value, description: 'F9的两倍' },
                    { id: 'I17', value: i17Value, description: 'F9的两倍' }
                ];

                doubleCells.forEach(({ id, value, description }) => {
                    const targetInput = document.getElementById(id);
                    if (targetInput) {
                        targetInput.value = value;
                        triggerElementEvents(targetInput);
                        console.log(`已填充${description}单元格 ${id}: ${value} kg`);
                        filledCount++;
                    } else {
                        console.log(`未找到${description}单元格 ${id}`);
                        missingCount++;
                    }
                });

                // 计算0.3%误差范围内的单元格：N16、Q16、T16、N17、Q17、T17
                // 注意：这些是I16/I17的0.3%以内的值，而不是F9的

                // 为N16、Q16、T16使用I16的值作为基准
                const min03ErrorI16 = i16Value * 0.997; // -0.3%
                const max03ErrorI16 = i16Value * 1.003; // +0.3%

                // 为N17、Q17、T17使用I17的值作为基准
                const min03ErrorI17 = i17Value * 0.997; // -0.3%
                const max03ErrorI17 = i17Value * 1.003; // +0.3%

                console.log(`为I16（值: ${i16Value} kg）生成3个±0.3%范围内的值，范围: ${min03ErrorI16.toFixed(4)} - ${max03ErrorI16.toFixed(4)} kg`);
                console.log(`为I17（值: ${i17Value} kg）生成3个±0.3%范围内的值，范围: ${min03ErrorI17.toFixed(4)} - ${max03ErrorI17.toFixed(4)} kg`);

                // 定义单元格组及其对应的基准值
                const zeroThreeCellGroups = [
                    { cells: ['N16', 'Q16', 'T16'], min: min03ErrorI16, max: max03ErrorI16, baseValue: i16Value, description: 'I16' },
                    { cells: ['N17', 'Q17', 'T17'], min: min03ErrorI17, max: max03ErrorI17, baseValue: i17Value, description: 'I17' }
                ];

                zeroThreeCellGroups.forEach(({ cells, min, max, baseValue, description }) => {
                    cells.forEach(cellId => {
                        const targetInput = document.getElementById(cellId);
                        if (targetInput) {
                            // 根据误差符号生成随机值
                            let randomValue;
                            if (globalErrorSign > 0) {
                                // 正误差：生成baseValue到max之间的值
                                randomValue = baseValue + Math.random() * (max - baseValue);
                            } else {
                                // 负误差：生成min到baseValue之间的值
                                randomValue = min + Math.random() * (baseValue - min);
                            }
                            // 转换为整数
                            const intRandomValue = Math.round(randomValue);

                            // 填充值，不保留小数
                            targetInput.value = intRandomValue;
                            triggerElementEvents(targetInput);

                            // 验证生成的值是否在允许范围内
                            const actualError = Math.abs((intRandomValue - baseValue) / baseValue * 100);
                            if (actualError > 0.3) {
                                console.warn(`警告：单元格 ${cellId} 的值 ${intRandomValue} kg 超出了${description}±0.3%的误差范围，实际误差为 ${actualError.toFixed(4)}%`);
                            }

                            console.log(`已填充${description}±0.3%范围内的单元格 ${cellId}: ${intRandomValue} kg，实际误差: ${actualError.toFixed(4)}%`);
                            filledCount++;
                        } else {
                            console.log(`未找到${description}±0.3%范围内的单元格 ${cellId}`);
                            missingCount++;
                        }
                    });
                });
            } else {
                console.log(`F9值为0，跳过相关单元格填充`);
            }

            // 5. 处理I19、I20及相关单元格
            console.log(`\n5. 处理I19、I20及相关单元格:`);

            // 根据额定载荷确定基准值
            let baseValueForI19I20 = 0;
            let possibleValuesForRelatedCells = [];

            if (ratedLoad <= 20000) {
                baseValueForI19I20 = 100;
                possibleValuesForRelatedCells = [100, 101];
                console.log(`额定载荷${ratedLoad} kg <= 20000 kg，I19/I20使用基准值100，相关单元格使用随机值100或101`);
            } else {
                baseValueForI19I20 = 200;
                possibleValuesForRelatedCells = [200, 201, 202];
                console.log(`额定载荷${ratedLoad} kg > 20000 kg，I19/I20使用基准值200，相关单元格使用随机值200、201或202`);
            }

            // 填充I19和I20
            const i19i20Cells = [
                { id: 'I19', value: baseValueForI19I20, description: '基准值' },
                { id: 'I20', value: baseValueForI19I20, description: '基准值' }
            ];

            i19i20Cells.forEach(({ id, value, description }) => {
                const targetInput = document.getElementById(id);
                if (targetInput) {
                    targetInput.value = value;
                    triggerElementEvents(targetInput);
                    console.log(`已填充${description}单元格 ${id}: ${value}`);
                    filledCount++;
                } else {
                    console.log(`未找到${description}单元格 ${id}`);
                    missingCount++;
                }
            });

            // 填充N19、Q19、T19、N20、Q20、T20
            const relatedCells = ['N19', 'Q19', 'T19', 'N20', 'Q20', 'T20'];

            relatedCells.forEach(cellId => {
                const targetInput = document.getElementById(cellId);
                if (targetInput) {
                    // 从可能的值中随机选择一个
                    const randomIndex = Math.floor(Math.random() * possibleValuesForRelatedCells.length);
                    const randomValue = possibleValuesForRelatedCells[randomIndex];

                    targetInput.value = randomValue;
                    triggerElementEvents(targetInput);

                    console.log(`已填充随机值单元格 ${cellId}: ${randomValue}`);
                    filledCount++;
                } else {
                    console.log(`未找到随机值单元格 ${cellId}`);
                    missingCount++;
                }
            });

            // 输出详细统计信息
            console.log(`\n=== 自动填充统计信息 ===`);
            console.log(`项目总数: ${filledCount + missingCount}`);
            console.log(`成功填充的项目数: ${filledCount}`);
            console.log(`未找到的项目数: ${missingCount}`);
            console.log(`=== 自动填充完成 ===`);

            alert(`自动填充完成，共填充了${filledCount}个项目，未找到${missingCount}个项目。`);
        }
    }
})();