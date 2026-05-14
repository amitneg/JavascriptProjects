(() => {
  const display = document.querySelector('input[name="Display"]');
  const buttons = document.querySelectorAll('input[type="button"]');

  let currentInput = '';
  let justEvaluated = false;

 
  function updateDisplay(value) {
    display.value = value;
  }

 
  function formatNumber(num) {
    const parts = num.toString().split('.');
    parts[0] = parts[0].replace(/\B(?=(\d{3})+(?!\d))/g, ',');
    return parts.join('.');
  }

 
  function handleInput(value) {
    ripple(event?.target);

    switch (value) {
     
      case 'AC':
        currentInput = '';
        updateDisplay('');
        justEvaluated = false;
        break;

     
      case 'DE':
        if (justEvaluated) {
          currentInput = '';
          updateDisplay('');
          justEvaluated = false;
        } else {
          currentInput = currentInput.slice(0, -1);
          updateDisplay(currentInput);
        }
        break;

    
      case '=':
        if (!currentInput) return;
        try {
        
          if (!/^[0-9+\-*/.() ]+$/.test(currentInput)) throw new Error('Invalid');
          
          const expr = currentInput.replace(/,/g, '');
         
          const result = Function('"use strict"; return (' + expr + ')')();
          if (!isFinite(result)) throw new Error('Math error');
          const formatted = parseFloat(result.toFixed(10)).toString();
          updateDisplay(formatted);
          currentInput = formatted;
          justEvaluated = true;
        } catch {
          updateDisplay('Error');
          currentInput = '';
          justEvaluated = true;
        }
        break;

      case '.': {
        if (justEvaluated) { currentInput = '0.'; justEvaluated = false; break; }
        
        const lastNum = currentInput.split(/[+\-*/]/).pop();
        if (lastNum.includes('.')) return; 
        if (lastNum === '') currentInput += '0'; 
        currentInput += '.';
        updateDisplay(currentInput);
        break;
      }

      
      case '+':
      case '-':
      case '*':
      case '/': {
        justEvaluated = false;
        if (!currentInput) {
         
          if (value === '-') { currentInput = '-'; updateDisplay(currentInput); }
          return;
        }
        
        const last = currentInput.slice(-1);
        if (['+','-','*','/'].includes(last)) {
          currentInput = currentInput.slice(0, -1);
        }
        currentInput += value;
        updateDisplay(currentInput);
        break;
      }

    
      default: {
        if (justEvaluated) { currentInput = ''; justEvaluated = false; }
        
        if (value === '0' || value === '00') {
          const lastNum = currentInput.split(/[+\-*/]/).pop();
          if (lastNum === '0') return;
        }
        currentInput += value;
        updateDisplay(currentInput);
        break;
      }
    }
  }

  
  function ripple(el) {
    if (!el) return;
    el.classList.remove('ripple');
    void el.offsetWidth; // reflow
    el.classList.add('ripple');
  }

  
  buttons.forEach(btn => {
    btn.addEventListener('click', (e) => handleInput(btn.value));
  });

  
  const keyMap = {
    'Enter'      : '=',
    'Escape'     : 'AC',
    'Backspace'  : 'DE',
    'Delete'     : 'AC',
  };

  document.addEventListener('keydown', (e) => {
    const key = keyMap[e.key] ?? e.key;
    const allowed = '0123456789+-*/.=';
    if (allowed.includes(key) || keyMap[e.key]) {
      e.preventDefault();
     
      const btn = [...buttons].find(b => b.value === key);
      if (btn) { btn.focus(); setTimeout(() => btn.blur(), 100); }
      handleInput(key);
    }
  });

  
  display.addEventListener('keydown', e => e.preventDefault());
})();