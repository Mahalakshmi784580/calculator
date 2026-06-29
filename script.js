document.addEventListener('DOMContentLoaded', () => {
    // DOM Element References
    const historyDisplay = document.getElementById('history-display');
    const currentDisplay = document.getElementById('current-display');
    const buttons = document.querySelectorAll('.calc-btn');

    // Calculator State variables
    let currentValue = '0';
    let previousValue = '';
    let operator = null;
    let shouldResetScreen = false;

    // Initialize display
    updateDisplay();

    // Event listener setup for screen button clicks
    buttons.forEach(button => {
        button.addEventListener('click', () => {
            const num = button.getAttribute('data-number');
            const op = button.getAttribute('data-operator');
            const action = button.getAttribute('data-action');

            if (num !== null) {
                appendNumber(num);
            } else if (op !== null) {
                chooseOperator(op);
            } else if (action !== null) {
                handleAction(action);
            }
            updateDisplay();
        });
    });

    // Handle button action clicks (Clear, Delete, Percent, Decimal, Equals)
    function handleAction(action) {
        switch (action) {
            case 'clear':
                clearAll();
                break;
            case 'delete':
                deleteDigit();
                break;
            case 'percent':
                applyPercent();
                break;
            case 'decimal':
                appendDecimal();
                break;
            case 'calculate':
                evaluate();
                break;
        }
    }

    // Append a number to the display
    function appendNumber(num) {
        if (currentValue === '0' || shouldResetScreen) {
            currentValue = num;
            shouldResetScreen = false;
        } else {
            // Prevent length from exceeding display capacity
            if (currentValue.length >= 15) return;
            currentValue += num;
        }
    }

    // Append decimal point
    function appendDecimal() {
        if (shouldResetScreen) {
            currentValue = '0.';
            shouldResetScreen = false;
            return;
        }
        if (!currentValue.includes('.')) {
            currentValue += '.';
        }
    }

    // Reset Calculator State
    function clearAll() {
        currentValue = '0';
        previousValue = '';
        operator = null;
        shouldResetScreen = false;
    }

    // Delete single digit
    function deleteDigit() {
        if (shouldResetScreen) {
            clearAll();
            return;
        }
        if (currentValue === 'Error' || currentValue === 'Infinity') {
            clearAll();
            return;
        }
        if (currentValue.length > 1) {
            currentValue = currentValue.slice(0, -1);
        } else {
            currentValue = '0';
        }
    }

    // Apply percentage modifier to the active input value
    function applyPercent() {
        if (currentValue === 'Error' || currentValue === 'Infinity') return;
        
        const num = parseFloat(currentValue);
        if (isNaN(num)) return;
        
        // Float precision adjustment
        currentValue = (num / 100).toString();
        shouldResetScreen = true;
    }

    // Set active math operator
    function chooseOperator(op) {
        if (currentValue === 'Error') return;

        // If an operator is already set and user inputs a new operator, calculate intermediate result
        if (operator !== null && !shouldResetScreen) {
            evaluate();
        }

        previousValue = currentValue;
        operator = op;
        shouldResetScreen = true;
    }

    // Solve math equation securely
    function evaluate() {
        if (operator === null || shouldResetScreen) return;
        if (currentValue === 'Error' || previousValue === 'Error') return;

        const prev = parseFloat(previousValue);
        const current = parseFloat(currentValue);

        if (isNaN(prev) || isNaN(current)) return;

        let result = 0;
        switch (operator) {
            case '+':
                result = prev + current;
                break;
            case '-':
                result = prev - current;
                break;
            case '*':
                result = prev * current;
                break;
            case '/':
                if (current === 0) {
                    currentValue = 'Error';
                    previousValue = '';
                    operator = null;
                    shouldResetScreen = true;
                    return;
                }
                result = prev / current;
                break;
            default:
                return;
        }

        // Float accuracy correction (prevents values like 0.30000000000000004)
        result = Math.round(result * 1e12) / 1e12;

        // Format history display
        historyDisplay.textContent = `${formatDisplayNumber(previousValue)} ${getOperatorSymbol(operator)} ${formatDisplayNumber(currentValue)} =`;
        
        currentValue = result.toString();
        operator = null;
        shouldResetScreen = true;
    }

    // Helper: Map standard operator characters to UI symbols
    function getOperatorSymbol(op) {
        switch (op) {
            case '/': return '÷';
            case '*': return '×';
            case '-': return '−';
            case '+': return '+';
            default: return '';
        }
    }

    // Format numbers on display for readability (commas, overflow limits)
    function formatDisplayNumber(numStr) {
        if (numStr === 'Error' || numStr === 'Infinity' || numStr === '-Infinity') {
            return numStr;
        }
        
        const parts = numStr.split('.');
        const integerPart = parts[0];
        const decimalPart = parts[1];

        // Format integer part with thousand separators
        let formattedInt = '';
        if (integerPart !== '' && !isNaN(parseFloat(integerPart))) {
            formattedInt = parseFloat(integerPart).toLocaleString('en-US', {
                maximumFractionDigits: 0
            });
        } else {
            formattedInt = integerPart;
        }

        // Rejoin with decimal part
        if (decimalPart !== undefined) {
            return `${formattedInt}.${decimalPart}`;
        }
        return formattedInt;
    }

    // Update screen display values
    function updateDisplay() {
        // Handle main display text
        currentDisplay.textContent = formatDisplayNumber(currentValue);

        // Adjust font size dynamically for large numbers to prevent layout breaking
        if (currentValue.length > 9) {
            currentDisplay.style.fontSize = '1.8rem';
        } else if (currentValue.length > 7) {
            currentDisplay.style.fontSize = '2.2rem';
        } else {
            currentDisplay.style.fontSize = '2.5rem';
        }

        // Handle history/sequence display text when operator is chosen but not evaluated
        if (operator !== null && !historyDisplay.textContent.includes('=')) {
            historyDisplay.textContent = `${formatDisplayNumber(previousValue)} ${getOperatorSymbol(operator)}`;
        } else if (operator === null && !historyDisplay.textContent.includes('=')) {
            historyDisplay.textContent = '';
        }
    }

    // Listen for physical keyboard events
    window.addEventListener('keydown', (e) => {
        let key = e.key;
        let buttonId = null;

        // Prevent spacebar scrolling page or standard keys default browser shortcuts
        if (key === ' ' || key === 'Enter') {
            e.preventDefault();
        }

        // Map keyboard keys to calculator actions
        if (key >= '0' && key <= '9') {
            appendNumber(key);
            buttonId = `btn-${key}`;
        } else if (key === '.') {
            appendDecimal();
            buttonId = 'btn-decimal';
        } else if (key === '+') {
            chooseOperator('+');
            buttonId = 'btn-add';
        } else if (key === '-') {
            chooseOperator('-');
            buttonId = 'btn-subtract';
        } else if (key === '*' || key.toLowerCase() === 'x') {
            chooseOperator('*');
            buttonId = 'btn-multiply';
        } else if (key === '/') {
            chooseOperator('/');
            buttonId = 'btn-divide';
        } else if (key === 'Enter' || key === '=') {
            evaluate();
            buttonId = 'btn-equals';
        } else if (key === 'Backspace') {
            deleteDigit();
            buttonId = 'btn-delete';
        } else if (key === 'Escape') {
            clearAll();
            buttonId = 'btn-clear';
        } else if (key === '%') {
            applyPercent();
            buttonId = 'btn-percent';
        }

        updateDisplay();

        // Trigger active visual animation state on corresponding button if mapped
        if (buttonId) {
            const targetBtn = document.getElementById(buttonId);
            if (targetBtn) {
                targetBtn.classList.add('active');
                setTimeout(() => {
                    targetBtn.classList.remove('active');
                }, 100);
            }
        }
    });
});
