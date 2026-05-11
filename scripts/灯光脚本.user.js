// ==UserScript==
// @name         灯光脚本
// @namespace    http://tampermonkey.net/
// @version      1.0
// @description  自动填充前照灯检测仪校准记录数据（支持PC和移动端）
// @author       You
// @match        https://jxgzjcym.scboris.com:10443/api.php/Global/templethtml*templet_id=100115*
// @icon         https://www.google.com/s2/favicons?sz=64&domain=scboris.com
// @grant        none
// @run-at       document-end
// ==/UserScript==

(function() {
    'use strict';

    var DEBUG_MODE = true;

    function log(msg) {
        if (DEBUG_MODE) {
            console.log('[灯光脚本] ' + msg);
        }
    }

    function waitForElement(selector, callback, timeout, interval) {
        timeout = timeout || 60000;
        interval = interval || 500;
        var startTime = Date.now();

        function check() {
            var element = document.querySelector(selector);
            if (element) {
                callback(element);
            } else if (Date.now() - startTime < timeout) {
                setTimeout(check, interval);
            } else {
                log('等待元素超时: ' + selector);
            }
        }
        check();
    }

    function setValueAndTrigger(element, value) {
        if (!element) return false;
        element.value = value;
        element.dispatchEvent(new Event('input', { bubbles: true }));
        element.dispatchEvent(new Event('change', { bubbles: true }));
        element.dispatchEvent(new Event('blur', { bubbles: true }));
        return true;
    }

    function generateRandomValue(baseValue, errorRange, decimalPlaces) {
        var maxError = baseValue * errorRange;
        var minError = baseValue * 0.02;
        var randomError = minError + Math.random() * (maxError - minError);
        var errorSign = Math.random() > 0.5 ? 1 : -1;
        var actualValue = baseValue + randomError * errorSign;
        return actualValue.toFixed(decimalPlaces);
    }

    function generateRandomValueWithSign(baseValue, errorRange, decimalPlaces, sign) {
        var maxError = baseValue * errorRange;
        var minError = baseValue * 0.02;
        var randomError = minError + Math.random() * (maxError - minError);
        var actualValue = baseValue + randomError * sign;
        return actualValue.toFixed(decimalPlaces);
    }

    function generateAbsoluteRandomValue(baseValue, errorRange, decimalPlaces, sign) {
        var randomError = (Math.random() * 2 - 1) * errorRange;
        var actualValue = baseValue + randomError * sign;
        return actualValue.toFixed(decimalPlaces);
    }

    function autoFill() {
        log('开始自动填充...');
        
        var globalSign = Math.random() > 0.5 ? 1 : -1;
        log('全局误差符号: ' + (globalSign > 0 ? '正' : '负'));

        var filledCount = 0;
        var missingCount = 0;

        var fixedCells = [
            { id: 'C5', value: '8' },
            { id: 'C6', value: '15' },
            { id: 'C7', value: '20' },
            { id: 'C8', value: '30' },
            { id: 'C9', value: '40' },
            { id: 'C10', value: '60' }
        ];

        log('填充固定值...');
        fixedCells.forEach(function(item) {
            var elem = document.getElementById(item.id);
            if (setValueAndTrigger(elem, item.value)) {
                filledCount++;
            } else {
                missingCount++;
            }
        });

        var standardValues = [8, 15, 20, 30, 40, 60];
        var errorRange = 0.06;

        var cellPatterns = ['E', 'J', 'O'];
        for (var i = 0; i < standardValues.length; i++) {
            var stdVal = standardValues[i];
            cellPatterns.forEach(function(pattern) {
                var id = pattern + (i + 5);
                var elem = document.getElementById(id);
                if (elem) {
                    var val = generateRandomValueWithSign(stdVal, errorRange, 1, globalSign);
                    setValueAndTrigger(elem, val);
                    filledCount++;
                } else {
                    missingCount++;
                }
            });
        }

        var additionalCells1 = ['G15', 'K15', 'O15', 'G16', 'K16', 'O16', 'G17', 'K17', 'O17', 'G18', 'K18', 'O18'];
        log('填充附加组1...');
        additionalCells1.forEach(function(id) {
            var elem = document.getElementById(id);
            if (elem) {
                var val = generateRandomValueWithSign(20, errorRange, 1, globalSign);
                setValueAndTrigger(elem, val);
                filledCount++;
            } else {
                missingCount++;
            }
        });

        var additionalCells2 = ['J21', 'Q21', 'J22', 'Q22', 'J23', 'Q23', 'J24', 'Q24', 'J25', 'Q25', 'J26', 'Q26', 'J27', 'Q27', 'J28', 'Q28'];
        log('填充附加组2...');
        additionalCells2.forEach(function(id) {
            var elem = document.getElementById(id);
            if (elem) {
                var val = generateRandomValueWithSign(20, errorRange, 1, globalSign);
                setValueAndTrigger(elem, val);
                filledCount++;
            } else {
                missingCount++;
            }
        });

        var std17p5Groups = [
            ['G21', 'U21', 'J21', 'M21', 'Q21'],
            ['G23', 'U23', 'J23', 'M23', 'Q23'],
            ['G32', 'I32', 'K32', 'M32', 'O32'],
            ['G34', 'I34', 'K34', 'M34', 'O34'],
            ['G35', 'I35', 'K35', 'M35', 'O35'],
            ['G36', 'I36', 'K36', 'M36', 'O36'],
            ['G37', 'I37', 'K37', 'M37', 'O37'],
            ['G38', 'I38', 'K38', 'M38', 'O38']
        ];
        log('填充标准值17.5组...');
        std17p5Groups.forEach(function(group) {
            group.forEach(function(id) {
                var elem = document.getElementById(id);
                if (elem) {
                    var val = generateAbsoluteRandomValue(17.5, 3.0, 1, globalSign);
                    setValueAndTrigger(elem, val);
                    filledCount++;
                } else {
                    missingCount++;
                }
            });
        });

        var std35Groups = [
            ['G22', 'U22', 'J22', 'M22', 'Q22'],
            ['G24', 'U24', 'J24', 'M24', 'Q24'],
            ['G25', 'U25', 'J25', 'M25', 'Q25'],
            ['G26', 'U26', 'J26', 'M26', 'Q26'],
            ['G27', 'U27', 'J27', 'M27', 'Q27'],
            ['G28', 'U28', 'J28', 'M28', 'Q28']
        ];
        log('填充标准值35组...');
        std35Groups.forEach(function(group) {
            group.forEach(function(id) {
                var elem = document.getElementById(id);
                if (elem) {
                    var val = generateAbsoluteRandomValue(35, 3.0, 1, globalSign);
                    setValueAndTrigger(elem, val);
                    filledCount++;
                } else {
                    missingCount++;
                }
            });
        });

        var std8p7Groups = [
            ['G31', 'I31', 'K31', 'M31', 'O31'],
            ['G33', 'I33', 'K33', 'M33', 'O33']
        ];
        log('填充标准值8.7组...');
        std8p7Groups.forEach(function(group) {
            group.forEach(function(id) {
                var elem = document.getElementById(id);
                if (elem) {
                    var val = generateAbsoluteRandomValue(8.7, 3.0, 1, globalSign);
                    setValueAndTrigger(elem, val);
                    filledCount++;
                } else {
                    missingCount++;
                }
            });
        });

        var under0p9Cells = ['G50', 'I50', 'K50', 'M50', 'O50', 'Q50', 'G51', 'I51', 'K51', 'M51', 'O51', 'Q51'];
        log('填充0.9以内数值...');
        under0p9Cells.forEach(function(id) {
            var elem = document.getElementById(id);
            if (elem) {
                var val = (Math.random() * 0.9).toFixed(1);
                setValueAndTrigger(elem, val);
                filledCount++;
            } else {
                missingCount++;
            }
        });

        var g40Cell = document.getElementById('G40');
        if (g40Cell) {
            var g40Val;
            do {
                g40Val = (85.8 + Math.random() * 0.6).toFixed(1);
            } while (g40Val === '86.0');
            setValueAndTrigger(g40Cell, g40Val);
            filledCount++;
        } else {
            missingCount++;
        }

        log('填充完成: ' + filledCount + ' 成功, ' + missingCount + ' 失败');
        
        if (filledCount > 0) {
            alert('自动填充完成！\n成功填充: ' + filledCount + ' 个单元格\n未找到: ' + missingCount + ' 个单元格');
        } else {
            alert('未找到任何可填充的单元格！');
        }
    }

    function createControlPanel() {
        if (document.getElementById('headlight-control-panel')) {
            return;
        }

        var panel = document.createElement('div');
        panel.id = 'headlight-control-panel';
        
        panel.style.cssText = '\
            position: fixed; \
            bottom: 100px; \
            right: 10px; \
            z-index: 9999; \
            background: rgba(255,255,255,0.95); \
            border-radius: 12px; \
            box-shadow: 0 4px 20px rgba(0,0,0,0.3); \
            padding: 15px; \
            min-width: 260px; \
            max-width: 90vw; \
            border: 1px solid #ddd; \
            font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif; \
        ';

        var title = document.createElement('h3');
        title.textContent = '前照灯检测仪';
        title.style.cssText = '\
            margin: 0 0 10px 0; \
            font-size: 16px; \
            font-weight: bold; \
            color: #333; \
            text-align: center; \
        ';
        panel.appendChild(title);

        var desc = document.createElement('p');
        desc.textContent = '自动填充校准数据';
        desc.style.cssText = '\
            margin: 0 0 15px 0; \
            font-size: 12px; \
            color: #666; \
            text-align: center; \
        ';
        panel.appendChild(desc);

        var btn = document.createElement('button');
        btn.textContent = '开始填充';
        btn.style.cssText = '\
            width: 100%; \
            padding: 14px 24px; \
            background: linear-gradient(135deg, #4CAF50, #45a049); \
            color: white; \
            border: none; \
            border-radius: 8px; \
            font-size: 16px; \
            font-weight: bold; \
            cursor: pointer; \
            transition: all 0.3s ease; \
            box-shadow: 0 2px 8px rgba(76, 175, 80, 0.3); \
            -webkit-appearance: none; \
        ';
        
        btn.addEventListener('click', function() {
            if (confirm('确定要自动填充校准数据吗？')) {
                autoFill();
            }
        });

        btn.addEventListener('touchstart', function() {
            btn.style.transform = 'scale(0.97)';
        });

        btn.addEventListener('touchend', function() {
            btn.style.transform = 'scale(1)';
        });

        panel.appendChild(btn);

        var info = document.createElement('p');
        info.textContent = '版本 1.0';
        info.style.cssText = '\
            margin: 10px 0 0 0; \
            font-size: 11px; \
            color: #999; \
            text-align: center; \
        ';
        panel.appendChild(info);

        document.body.appendChild(panel);
        log('控制面板已创建');
    }

    function init() {
        log('初始化脚本...');

        if (window.location.href.indexOf('edit=0') !== -1) {
            log('当前处于查看模式，不显示控制面板');
            return;
        }

        function checkReady() {
            var hasNgModel = document.querySelectorAll('[ng-model]').length > 10;
            var hasTable = document.querySelectorAll('table').length > 0;
            
            if (hasNgModel || hasTable) {
                log('页面已准备好');
                createControlPanel();
            } else {
                log('等待页面加载...');
                setTimeout(checkReady, 500);
            }
        }

        if (document.readyState === 'complete') {
            checkReady();
        } else {
            window.addEventListener('load', checkReady);
        }
    }

    init();

})();