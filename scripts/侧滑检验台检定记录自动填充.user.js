// ==UserScript==
// @name         侧滑检验台检定记录自动填充
// @namespace    http://tampermonkey.net/
// @version      0.1
// @description  自动填充侧滑检验台检定记录数据
// @author       You
// @match        https://jxgzjcym.scboris.com:10443/api.php/Global/templethtml*templet_id=100136*
// @icon         https://www.google.com/s2/favicons?sz=64&domain=scboris.com
// @grant        none
// ==/UserScript==

(function() {
    'use strict';

    // 项目配置系统
    const projects = {
        // 项目: 侧滑检验台检定记录 (templet_id=100136)
        '100136': {
            name: '侧滑检验台检定记录',
            description: '自动填充侧滑检验台检定记录',
            config: {
                // 侧滑检验台的具体配置
                hasRollerDiameter: false,
                hasInertiaNominal: false,
                hasLeverageRatio: false,
                hasWeightUsed: false,
                hasMeasurementRange: false,
                hasSideSlipInput: true,
                buttonConfig: [
                    { text: '填充侧滑检验台数据', color: '#4CAF50', groups: 1 }
                ],
                hasLoadTimeButton: false,
                // 侧滑检验台的特殊配置
                sideSlipConfig: {
                    // 漂移值配置：五行三列，0.04以内的数值，保留2位小数
                    driftValues: {
                        // 漂移值单元格组：I3-N3-S3, I4-N4-S4, I5-N5-S5, I6-N6-S6, I7-N7-S7，共15个单元格
                        cellGroups: [
                            ['I3', 'N3', 'S3'],   // 第一行漂移值
                            ['I4', 'N4', 'S4'],   // 第二行漂移值
                            ['I5', 'N5', 'S5'],   // 第三行漂移值
                            ['I6', 'N6', 'S6'],   // 第四行漂移值
                            ['I7', 'N7', 'S7']    // 第五行漂移值
                        ],
                        // 最大值：0.04
                        maxValue: 0.04,
                        // 保留小数位数：2位
                        decimalPlaces: 2
                    },
                    // 正负号输入配置：在用户输入数值前添加正负号，保留两位小数
                    signInputConfig: {
                        // 需要处理的单元格ID
                        cellId: 'A1'
                    },
                    // 位移测量装置数据配置：3×3分组，标准值分别为3、5、7，误差和重复性要求0.06以内
                    displacementConfig: {
                        // 向内移动组：3x3单元格组，使用正确的列ID（I, L, O）
                        inwardGroups: [
                            {
                                cellGroups: [
                                    ['I11', 'L11', 'O11'],   // 第一行：标准值3
                                    ['I12', 'L12', 'O12'],   // 第二行：标准值5
                                    ['I13', 'L13', 'O13']    // 第三行：标准值7
                                ],
                                standardValues: [3, 5, 7],
                                maxError: 0.06
                            },
                            {
                                cellGroups: [
                                    ['I17', 'L17', 'O17'],   // 第一行：标准值3
                                    ['I18', 'L18', 'O18'],   // 第二行：标准值5
                                    ['I19', 'L19', 'O19']    // 第三行：标准值7
                                ],
                                standardValues: [3, 5, 7],
                                maxError: 0.06
                            }
                        ],
                        // 向外移动组：3x3单元格组，使用正确的列ID（I, L, O）
                        outwardGroups: [
                            {
                                cellGroups: [
                                    ['I14', 'L14', 'O14'],   // 第一行：标准值3
                                    ['I15', 'L15', 'O15'],   // 第二行：标准值5
                                    ['I16', 'L16', 'O16']    // 第三行：标准值7
                                ],
                                standardValues: [3, 5, 7],
                                maxError: 0.06
                            },
                            {
                                cellGroups: [
                                    ['I20', 'L20', 'O20'],   // 第一行：标准值3
                                    ['I21', 'L21', 'O21'],   // 第二行：标准值5
                                    ['I22', 'L22', 'O22']    // 第三行：标准值7
                                ],
                                standardValues: [3, 5, 7],
                                maxError: 0.06
                            }
                        ],
                        // 保留小数位数：2位
                        decimalPlaces: 2
                    },
                    // 额外单元格配置：G26-G31，标准值5.00，误差范围±0.06
                    additionalCellsConfig: {
                        // 向内移动单元格（G26-G28）
                        inwardCells: ['G26', 'G27', 'G28'],
                        // 向外移动单元格（G29-G31）
                        outwardCells: ['G29', 'G30', 'G31'],
                        // 标准值：5.00
                        standardValue: 5.00,
                        // 最大误差：0.06
                        maxError: 0.06,
                        // 保留小数位数：2位
                        decimalPlaces: 2
                    },
                    // 滑板高度差配置：上下高度差最大不超过5mm，标准值10
                    skateboardHeightConfig: {
                        // 上行单元格（J33, M33, P33, S33, V33）
                        leftCells: ['J33', 'M33', 'P33', 'S33', 'V33'],
                        // 下行单元格（J34, M34, P34, S34, V34）
                        rightCells: ['J34', 'M34', 'P34', 'S34', 'V34'],
                        // 标准值：10
                        standardValue: 10,
                        // 上下高度差最大值：5mm
                        maxDifference: 5,
                        // 随机波动范围：±5mm
                        fluctuationRange: 5,
                        // 不保留小数位数
                        decimalPlaces: 0
                    },
                    // 成对差值配置：J36-U36和J37-U37，差值不超过0.06，标准值5.00
                    pairedDifferenceConfig: {
                        // 成对单元格配置
                        pairs: [
                            {
                                // J36和U36，差值不超过0.06
                                cells: ['J36', 'U36'],
                                standardValue: 5.00,
                                maxDifference: 0.06,
                                decimalPlaces: 2
                            },
                            {
                                // J37和U37，差值不超过0.06
                                cells: ['J37', 'U37'],
                                standardValue: 5.00,
                                maxDifference: 0.06,
                                decimalPlaces: 2
                            }
                        ]
                    },
                    // 范围值配置：M39-M42在40-45之间，Y39-Y42在90-95之间，均保留一位小数
                    rangeValuesConfig: {
                        // M列单元格配置：40-45，保留一位小数
                        mColumnConfig: {
                            cells: ['M39', 'M40', 'M41', 'M42'],
                            minValue: 40,
                            maxValue: 45,
                            decimalPlaces: 1
                        },
                        // Y列单元格配置：90-95，保留一位小数
                        yColumnConfig: {
                            cells: ['Y39', 'Y40', 'Y41', 'Y42'],
                            minValue: 90,
                            maxValue: 95,
                            decimalPlaces: 1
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

        // 专门查找以I, L, O, G, J, M, P, S, V, Y开头的元素（这些是我们需要填充的元素）
        const targetElements = elementInfo.filter(elem =>
            ['I', 'L', 'O', 'G', 'J', 'M', 'P', 'S', 'V', 'Y'].includes(elem.id.charAt(0))
        );
        console.log(`\n找到 ${targetElements.length} 个目标元素（I, L, O, G, J, M, P, S, V, Y开头）:`);
        targetElements.forEach((elem, index) => {
            console.log(`  目标元素 ${index + 1}: id="${elem.id}", ng-model="${elem.ngModel}"`);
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
            box-shadow: 0 2px 10px rgba(0, 0, 0, 0.2);
            display: flex;
            flex-direction: column;
            gap: 10px;
            min-width: 300px;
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

        // 根据配置创建侧滑检验台输入框
        if (config.hasSideSlipInput) {
            const sideSlipInputContainer = document.createElement('div');
            sideSlipInputContainer.style.cssText = `
                display: flex;
                flex-direction: column;
                gap: 5px;
            `;

            const sideSlipInputLabel = document.createElement('label');
            sideSlipInputLabel.textContent = '请输入测量范围：';
            sideSlipInputLabel.style.cssText = `
                font-size: 14px;
                color: #666;
            `;

            const sideSlipInput = document.createElement('input');
            sideSlipInput.type = 'number';
            sideSlipInput.placeholder = '例如：0.15';
            sideSlipInput.step = '0.01';
            sideSlipInput.id = 'sideSlipValueInput';
            // 从localStorage填充数据
            sideSlipInput.value = savedData.sideSlipValue || '';
            sideSlipInput.style.cssText = `
                padding: 8px;
                border: 1px solid #ddd;
                border-radius: 3px;
                font-size: 14px;
            `;
            // 添加change事件监听器，实时保存数据
            sideSlipInput.addEventListener('change', function() {
                savedData.sideSlipValue = parseFloat(this.value) || '';
                localStorage.setItem('calibrationAutoFillData', JSON.stringify(savedData));
            });

            sideSlipInputContainer.appendChild(sideSlipInputLabel);
            sideSlipInputContainer.appendChild(sideSlipInput);
            container.appendChild(sideSlipInputContainer);
        }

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

    // 自动填充数据
    function autoFillData(groups = 1) {
        // 获取当前项目配置
        const currentProject = getCurrentProject();

        // 侧滑检验台特殊处理
        if (currentProject && currentProject.config.sideSlipConfig) {
            console.log(`开始自动填充侧滑检验台数据...`);

            // 从localStorage获取保存的数据
            const savedData = JSON.parse(localStorage.getItem('calibrationAutoFillData') || '{}');

            // 获取用户输入的值
            const sideSlipValue = parseFloat(document.getElementById('sideSlipValueInput')?.value || savedData.sideSlipValue || '0');
            console.log(`获取到的侧滑值: ${sideSlipValue}`);

            const sideSlipConfig = currentProject.config.sideSlipConfig;
            let filledCount = 0;
            let missingCount = 0;

            // 1. 处理A1单元格（用户输入值加±号）
            if (sideSlipConfig.signInputConfig) {
                console.log(`\n1. 处理A1单元格:`);
                const { cellId } = sideSlipConfig.signInputConfig;

                const targetInput = document.getElementById(cellId);
                if (targetInput) {
                    // 在数值前添加±符号，保留两位小数
                    const formattedValue = '±' + sideSlipValue.toFixed(2);
                    targetInput.value = formattedValue;
                    triggerElementEvents(targetInput);

                    console.log(`已填充${cellId}单元格: ${formattedValue}`);
                    filledCount++;
                } else {
                    console.log(`未找到${cellId}单元格`);
                    missingCount++;
                }
            }

            // 2. 处理漂移值单元格
            if (sideSlipConfig.driftValues) {
                console.log(`\n2. 处理漂移值单元格:`);
                const { cellGroups, maxValue, decimalPlaces } = sideSlipConfig.driftValues;

                // 处理每行数据
                for (let rowIndex = 0; rowIndex < cellGroups.length; rowIndex++) {
                    const rowCells = cellGroups[rowIndex];

                    console.log(`\n处理第${rowIndex + 1}行漂移值:`);

                    // 为该行的单元格生成数值
                    rowCells.forEach(cellId => {
                        const targetInput = document.getElementById(cellId);
                        if (targetInput) {
                            // 生成0到0.04之间的随机值
                            const randomValue = Math.random() * maxValue;
                            // 保留两位小数
                            const formattedValue = randomValue.toFixed(decimalPlaces);

                            // 填充值
                            targetInput.value = formattedValue;
                            triggerElementEvents(targetInput);

                            console.log(`已填充漂移值单元格 ${cellId}: ${formattedValue}`);
                            filledCount++;
                        } else {
                            console.log(`未找到漂移值单元格 ${cellId}`);
                            missingCount++;
                        }
                    });
                }
            }

            // 3. 处理位移测量装置数据（3×3分组）
            if (sideSlipConfig.displacementConfig) {
                console.log(`\n3. 处理位移测量装置数据:`);
                const { inwardGroups, outwardGroups, decimalPlaces } = sideSlipConfig.displacementConfig;

                // 处理向内移动组
                inwardGroups.forEach((group, groupIndex) => {
                    console.log(`\n处理向内移动组 ${groupIndex + 1}:`);
                    const { cellGroups, standardValues, maxError } = group;

                    // 为每组生成统一的误差符号（-1表示负误差，适合向内移动）
                    const errorSign = -1;

                    // 处理每行数据
                    for (let rowIndex = 0; rowIndex < cellGroups.length; rowIndex++) {
                        const rowCells = cellGroups[rowIndex];
                        const standardValue = standardValues[rowIndex];

                        console.log(`\n处理第${rowIndex + 1}行，标准值: ${standardValue}`);

                        // 生成该行的基准误差，在0到maxError之间
                        const baseError = Math.random() * maxError;

                        // 为该行的三个单元格生成接近的数值，确保重复性符合要求
                        rowCells.forEach((cellId, cellIndex) => {
                            const targetInput = document.getElementById(cellId);
                            if (targetInput) {
                                // 生成微小的波动值，确保重复性在0.06以内
                                const variation = (Math.random() - 0.5) * 0.02;
                                // 计算实际值：标准值 + 误差符号 * 基准误差 + 微小波动
                                const actualValue = standardValue + (errorSign * baseError) + variation;
                                // 保留两位小数
                                const formattedValue = actualValue.toFixed(decimalPlaces);

                                // 填充值
                                targetInput.value = formattedValue;
                                triggerElementEvents(targetInput);

                                console.log(`已填充向内移动单元格 ${cellId}: ${formattedValue}`);
                                filledCount++;
                            } else {
                                console.log(`未找到向内移动单元格 ${cellId}`);
                                missingCount++;
                            }
                        });
                    }
                });

                // 处理向外移动组
                outwardGroups.forEach((group, groupIndex) => {
                    console.log(`\n处理向外移动组 ${groupIndex + 1}:`);
                    const { cellGroups, standardValues, maxError } = group;

                    // 为每组生成统一的误差符号（1表示正误差，适合向外移动）
                    const errorSign = 1;

                    // 处理每行数据
                    for (let rowIndex = 0; rowIndex < cellGroups.length; rowIndex++) {
                        const rowCells = cellGroups[rowIndex];
                        const standardValue = standardValues[rowIndex];

                        console.log(`\n处理第${rowIndex + 1}行，标准值: ${standardValue}`);

                        // 生成该行的基准误差，在0到maxError之间
                        const baseError = Math.random() * maxError;

                        // 为该行的三个单元格生成接近的数值，确保重复性符合要求
                        rowCells.forEach((cellId, cellIndex) => {
                            const targetInput = document.getElementById(cellId);
                            if (targetInput) {
                                // 生成微小的波动值，确保重复性在0.06以内
                                const variation = (Math.random() - 0.5) * 0.02;
                                // 计算实际值：标准值 + 误差符号 * 基准误差 + 微小波动
                                const actualValue = standardValue + (errorSign * baseError) + variation;
                                // 保留两位小数
                                const formattedValue = actualValue.toFixed(decimalPlaces);

                                // 填充值
                                targetInput.value = formattedValue;
                                triggerElementEvents(targetInput);

                                console.log(`已填充向外移动单元格 ${cellId}: ${formattedValue}`);
                                filledCount++;
                            } else {
                                console.log(`未找到向外移动单元格 ${cellId}`);
                                missingCount++;
                            }
                        });
                    }
                });
            }

            // 4. 处理额外单元格（G26-G31）
            if (sideSlipConfig.additionalCellsConfig) {
                console.log(`\n4. 处理额外单元格（G26-G31）:`);
                const { inwardCells, outwardCells, standardValue, maxError, decimalPlaces } = sideSlipConfig.additionalCellsConfig;

                // 处理向内移动的额外单元格
                console.log(`\n处理向内移动的额外单元格:`);
                inwardCells.forEach((cellId, index) => {
                    const targetInput = document.getElementById(cellId);
                    if (targetInput) {
                        // 为向内移动生成负误差
                        const errorSign = -1;
                        // 生成0到maxError之间的随机误差
                        const randomError = Math.random() * maxError * errorSign;
                        // 计算实际值：标准值 + 随机误差
                        const actualValue = standardValue + randomError;
                        // 保留两位小数
                        const formattedValue = actualValue.toFixed(decimalPlaces);

                        // 填充值
                        targetInput.value = formattedValue;
                        triggerElementEvents(targetInput);

                        console.log(`已填充向内移动额外单元格 ${cellId}: ${formattedValue}（标准值: ${standardValue}）`);
                        filledCount++;
                    } else {
                        console.log(`未找到向内移动额外单元格 ${cellId}`);
                        missingCount++;
                    }
                });

                // 处理向外移动的额外单元格
                console.log(`\n处理向外移动的额外单元格:`);
                outwardCells.forEach((cellId, index) => {
                    const targetInput = document.getElementById(cellId);
                    if (targetInput) {
                        // 为向外移动生成正误差
                        const errorSign = 1;
                        // 生成0到maxError之间的随机误差
                        const randomError = Math.random() * maxError * errorSign;
                        // 计算实际值：标准值 + 随机误差
                        const actualValue = standardValue + randomError;
                        // 保留两位小数
                        const formattedValue = actualValue.toFixed(decimalPlaces);

                        // 填充值
                        targetInput.value = formattedValue;
                        triggerElementEvents(targetInput);

                        console.log(`已填充向外移动额外单元格 ${cellId}: ${formattedValue}（标准值: ${standardValue}）`);
                        filledCount++;
                    } else {
                        console.log(`未找到向外移动额外单元格 ${cellId}`);
                        missingCount++;
                    }
                });
            }

            // 5. 处理滑板高度差（J33-V34）
            if (sideSlipConfig.skateboardHeightConfig) {
                console.log(`\n5. 处理滑板高度差:`);
                const { leftCells, rightCells, standardValue, fluctuationRange, decimalPlaces } = sideSlipConfig.skateboardHeightConfig;

                // 确定基准值：7-13之间的随机整数（确保所有值在5-15范围内）
                const baseValue = Math.floor(Math.random() * 7) + 7;
                // 所有值在基准值±2.5mm范围内，确保整个区域的最大值与最小值差值不超过5mm
                const minValue = baseValue - 2;
                const maxValue = baseValue + 2;
                console.log(`所有点基准值: ${baseValue}mm，生成范围: ${minValue}mm - ${maxValue}mm`);

                // 生成所有单元格的值，确保在minValue-maxValue范围内
                const allCells = [...leftCells, ...rightCells];
                const allValues = [];

                console.log(`\n处理所有滑板高度差单元格:`);
                allCells.forEach((cellId, index) => {
                    const targetInput = document.getElementById(cellId);
                    if (targetInput) {
                        // 生成在minValue-maxValue范围内的随机整数
                        const randomValue = Math.floor(Math.random() * (maxValue - minValue + 1)) + minValue;
                        // 不保留小数位数
                        const formattedValue = randomValue.toFixed(decimalPlaces);

                        // 填充值
                        targetInput.value = formattedValue;
                        triggerElementEvents(targetInput);

                        console.log(`已填充滑板高度差单元格 ${cellId}: ${formattedValue}（基准值: ${baseValue}mm）`);
                        filledCount++;

                        // 保存值用于验证
                        allValues.push(randomValue);
                    } else {
                        console.log(`未找到滑板高度差单元格 ${cellId}`);
                        missingCount++;
                        // 使用基准值作为默认值
                        allValues.push(baseValue);
                    }
                });

                // 验证结果
                const globalMax = Math.max(...allValues);
                const globalMin = Math.min(...allValues);
                const globalDiff = globalMax - globalMin;
                console.log(`所有点最大值: ${globalMax}mm，最小值: ${globalMin}mm，差值: ${globalDiff}mm`);
            }

            // 6. 处理成对差值单元格（J36-U36, J37-U37）
            if (sideSlipConfig.pairedDifferenceConfig) {
                console.log(`\n6. 处理成对差值单元格:`);
                const { pairs } = sideSlipConfig.pairedDifferenceConfig;

                pairs.forEach((pair, pairIndex) => {
                    const { cells, standardValue, maxDifference, decimalPlaces } = pair;
                    console.log(`\n处理第${pairIndex + 1}对单元格: ${cells.join(', ')}`);

                    // 生成第一个单元格的值
                    const firstCellId = cells[0];
                    const firstCell = document.getElementById(firstCellId);
                    if (firstCell) {
                        // 固定为5.00，不需要随机生成
                        const firstFormattedValue = '5.00';

                        // 填充值
                        firstCell.value = firstFormattedValue;
                        triggerElementEvents(firstCell);

                        console.log(`已填充第一个单元格 ${firstCellId}: ${firstFormattedValue}（固定值）`);
                        filledCount++;

                        // 生成第二个单元格的值，确保与第一个单元格的差值不超过0.06
                        const secondCellId = cells[1];
                        const secondCell = document.getElementById(secondCellId);
                        if (secondCell) {
                            // 生成与第一个值差值在±0.06范围内的随机值
                            // 确定第二个值的范围
                            const firstValue = 5.00;
                            const minSecondValue = firstValue - maxDifference;
                            const maxSecondValue = firstValue + maxDifference;

                            // 生成在范围内的随机值
                            const secondRandomError = (Math.random() * 2 - 1) * maxDifference;
                            let secondValue = firstValue + secondRandomError;
                            // 确保在范围内
                            secondValue = Math.max(minSecondValue, Math.min(maxSecondValue, secondValue));
                            // 确保与第一个值的差值不超过0.06
                            secondValue = Math.max(firstValue - maxDifference, Math.min(firstValue + maxDifference, secondValue));

                            const secondFormattedValue = secondValue.toFixed(decimalPlaces);

                            // 填充值
                            secondCell.value = secondFormattedValue;
                            triggerElementEvents(secondCell);

                            // 计算差值用于验证
                            const actualDifference = Math.abs(secondValue - firstValue);
                            console.log(`已填充第二个单元格 ${secondCellId}: ${secondFormattedValue}（与第一个值差值: ${actualDifference.toFixed(decimalPlaces)}mm）`);
                            filledCount++;
                        } else {
                            console.log(`未找到第二个单元格 ${secondCellId}`);
                            missingCount++;
                        }
                    } else {
                        console.log(`未找到第一个单元格 ${firstCellId}`);
                        missingCount++;
                    }
                });
            }

            // 7. 处理范围值单元格（M39-M42, Y39-Y42）
            if (sideSlipConfig.rangeValuesConfig) {
                console.log(`\n7. 处理范围值单元格:`);
                const { mColumnConfig, yColumnConfig } = sideSlipConfig.rangeValuesConfig;

                // 处理M列单元格：40-45，保留一位小数
                console.log(`\n处理M列单元格（40-45mm，保留一位小数）:`);
                mColumnConfig.cells.forEach((cellId, index) => {
                    const targetInput = document.getElementById(cellId);
                    if (targetInput) {
                        // 生成40-45之间的随机值，保留一位小数
                        const randomValue = Math.random() * (mColumnConfig.maxValue - mColumnConfig.minValue) + mColumnConfig.minValue;
                        const formattedValue = randomValue.toFixed(mColumnConfig.decimalPlaces);

                        // 填充值
                        targetInput.value = formattedValue;
                        triggerElementEvents(targetInput);

                        console.log(`已填充M列单元格 ${cellId}: ${formattedValue}mm`);
                        filledCount++;
                    } else {
                        console.log(`未找到M列单元格 ${cellId}`);
                        missingCount++;
                    }
                });

                // 处理Y列单元格：90-95，保留一位小数
                console.log(`\n处理Y列单元格（90-95mm，保留一位小数）:`);
                yColumnConfig.cells.forEach((cellId, index) => {
                    const targetInput = document.getElementById(cellId);
                    if (targetInput) {
                        // 生成90-95之间的随机值，保留一位小数
                        const randomValue = Math.random() * (yColumnConfig.maxValue - yColumnConfig.minValue) + yColumnConfig.minValue;
                        const formattedValue = randomValue.toFixed(yColumnConfig.decimalPlaces);

                        // 填充值
                        targetInput.value = formattedValue;
                        triggerElementEvents(targetInput);

                        console.log(`已填充Y列单元格 ${cellId}: ${formattedValue}mm`);
                        filledCount++;
                    } else {
                        console.log(`未找到Y列单元格 ${cellId}`);
                        missingCount++;
                    }
                });
            }

            // 输出详细统计信息
            console.log(`\n=== 自动填充统计信息 ===`);
            console.log(`项目总数: ${filledCount + missingCount}`);
            console.log(`成功填充的项目数: ${filledCount}`);
            console.log(`未找到的项目数: ${missingCount}`);
            console.log(`=== 自动填充完成 ===`);

            alert(`自动填充完成，共填充了${filledCount}个项目，未找到${missingCount}个项目。`);
        }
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
    }
})();
