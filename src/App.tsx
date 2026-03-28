import { useState } from 'react'
import './App.css'

function App() {
  const [display, setDisplay] = useState('0')
  const [previousValue, setPreviousValue] = useState<string | null>(null)
  const [operator, setOperator] = useState<string | null>(null)
  const [waitingForOperand, setWaitingForOperand] = useState(false)
  const [history, setHistory] = useState('')
  const [showScientific, setShowScientific] = useState(false)

  const inputDigit = (digit: string) => {
    if (waitingForOperand) {
      setDisplay(digit)
      setWaitingForOperand(false)
    } else {
      setDisplay(display === '0' ? digit : display + digit)
    }
  }

  const inputDecimal = () => {
    if (waitingForOperand) {
      setDisplay('0.')
      setWaitingForOperand(false)
      return
    }
    if (!display.includes('.')) {
      setDisplay(display + '.')
    }
  }

  const clearAll = () => {
    setDisplay('0')
    setPreviousValue(null)
    setOperator(null)
    setWaitingForOperand(false)
    setHistory('')
  }

  const toggleSign = () => {
    const value = parseFloat(display)
    setDisplay(String(value * -1))
  }

  const inputPercent = () => {
    const value = parseFloat(display)
    setDisplay(String(value / 100))
  }

  const factorial = (n: number): number => {
    if (n < 0) return NaN
    if (n === 0 || n === 1) return 1
    if (n > 170) return Infinity
    let result = 1
    for (let i = 2; i <= n; i++) result *= i
    return result
  }

  const applyUnaryOperation = (op: string) => {
    const value = parseFloat(display)
    let result: number

    switch (op) {
      case '√':
        result = Math.sqrt(value)
        setHistory(`√(${value})`)
        break
      case 'x²':
        result = value * value
        setHistory(`(${value})²`)
        break
      case 'x³':
        result = value * value * value
        setHistory(`(${value})³`)
        break
      case '1/x':
        result = value === 0 ? NaN : 1 / value
        setHistory(`1/(${value})`)
        break
      case 'n!':
        result = factorial(Math.floor(value))
        setHistory(`${Math.floor(value)}!`)
        break
      case 'log':
        result = Math.log10(value)
        setHistory(`log(${value})`)
        break
      case 'ln':
        result = Math.log(value)
        setHistory(`ln(${value})`)
        break
      case 'sin':
        result = Math.sin(value * Math.PI / 180)
        setHistory(`sin(${value}°)`)
        break
      case 'cos':
        result = Math.cos(value * Math.PI / 180)
        setHistory(`cos(${value}°)`)
        break
      case 'tan':
        result = Math.tan(value * Math.PI / 180)
        setHistory(`tan(${value}°)`)
        break
      case '|x|':
        result = Math.abs(value)
        setHistory(`|${value}|`)
        break
      case '10ˣ':
        result = Math.pow(10, value)
        setHistory(`10^${value}`)
        break
      case 'eˣ':
        result = Math.exp(value)
        setHistory(`e^${value}`)
        break
      default:
        result = value
    }

    setDisplay(String(result))
    setWaitingForOperand(true)
  }

  const insertConstant = (constant: string) => {
    switch (constant) {
      case 'π':
        setDisplay(String(Math.PI))
        setHistory('π')
        break
      case 'e':
        setDisplay(String(Math.E))
        setHistory('e')
        break
    }
    setWaitingForOperand(true)
  }

  const performOperation = (nextOperator: string) => {
    const inputValue = parseFloat(display)

    if (previousValue === null) {
      setPreviousValue(String(inputValue))
      setHistory(`${inputValue} ${nextOperator}`)
    } else if (operator) {
      const prev = parseFloat(previousValue)
      let result: number

      switch (operator) {
        case '+':
          result = prev + inputValue
          break
        case '-':
          result = prev - inputValue
          break
        case '×':
          result = prev * inputValue
          break
        case '÷':
          result = inputValue === 0 ? NaN : prev / inputValue
          break
        case 'mod':
          result = prev % inputValue
          break
        case 'xʸ':
          result = Math.pow(prev, inputValue)
          break
        case 'ʸ√x':
          result = Math.pow(prev, 1 / inputValue)
          break
        default:
          result = inputValue
      }

      if (nextOperator === '=') {
        setHistory(`${prev} ${operator} ${inputValue} =`)
        setPreviousValue(null)
        setOperator(null)
      } else {
        setHistory(`${result} ${nextOperator}`)
        setPreviousValue(String(result))
        setOperator(nextOperator)
      }

      setDisplay(String(result))
    }

    if (nextOperator !== '=') {
      setOperator(nextOperator)
      if (previousValue === null) {
        setPreviousValue(String(inputValue))
      }
    }

    setWaitingForOperand(true)
  }

  const formatDisplay = (value: string) => {
    if (value === 'NaN') return 'Error'
    if (value === 'Infinity') return '∞'
    if (value === '-Infinity') return '-∞'
    const num = parseFloat(value)
    if (isNaN(num)) return value
    if (value.endsWith('.')) return value
    if (value.includes('.') && value.endsWith('0')) return value
    if (Math.abs(num) < 1e16) {
      return num.toLocaleString('en-US', { maximumFractionDigits: 10 })
    }
    return num.toExponential(5)
  }

  const displayFontSize = () => {
    const formatted = formatDisplay(display)
    const len = formatted.length
    if (len > 14) return 'text-xl'
    if (len > 12) return 'text-2xl'
    if (len > 9) return 'text-3xl'
    if (len > 6) return 'text-4xl'
    return 'text-5xl'
  }

  const scientificButtons = [
    { label: '√', type: 'scientific' as const, action: () => applyUnaryOperation('√') },
    { label: 'x²', type: 'scientific' as const, action: () => applyUnaryOperation('x²') },
    { label: 'x³', type: 'scientific' as const, action: () => applyUnaryOperation('x³') },
    { label: 'xʸ', type: 'scientific' as const, action: () => performOperation('xʸ') },
    { label: 'ʸ√x', type: 'scientific' as const, action: () => performOperation('ʸ√x') },
    { label: 'n!', type: 'scientific' as const, action: () => applyUnaryOperation('n!') },
    { label: 'log', type: 'scientific' as const, action: () => applyUnaryOperation('log') },
    { label: 'ln', type: 'scientific' as const, action: () => applyUnaryOperation('ln') },
    { label: '10ˣ', type: 'scientific' as const, action: () => applyUnaryOperation('10ˣ') },
    { label: 'eˣ', type: 'scientific' as const, action: () => applyUnaryOperation('eˣ') },
    { label: 'sin', type: 'scientific' as const, action: () => applyUnaryOperation('sin') },
    { label: 'cos', type: 'scientific' as const, action: () => applyUnaryOperation('cos') },
    { label: 'tan', type: 'scientific' as const, action: () => applyUnaryOperation('tan') },
    { label: '|x|', type: 'scientific' as const, action: () => applyUnaryOperation('|x|') },
    { label: 'π', type: 'scientific' as const, action: () => insertConstant('π') },
    { label: 'e', type: 'scientific' as const, action: () => insertConstant('e') },
    { label: 'mod', type: 'scientific' as const, action: () => performOperation('mod') },
    { label: '1/x', type: 'scientific' as const, action: () => applyUnaryOperation('1/x') },
  ]

  const mainButtons = [
    { label: 'AC', type: 'function' as const, action: clearAll },
    { label: '+/-', type: 'function' as const, action: toggleSign },
    { label: '%', type: 'function' as const, action: inputPercent },
    { label: '÷', type: 'operator' as const, action: () => performOperation('÷') },
    { label: '7', type: 'number' as const, action: () => inputDigit('7') },
    { label: '8', type: 'number' as const, action: () => inputDigit('8') },
    { label: '9', type: 'number' as const, action: () => inputDigit('9') },
    { label: '×', type: 'operator' as const, action: () => performOperation('×') },
    { label: '4', type: 'number' as const, action: () => inputDigit('4') },
    { label: '5', type: 'number' as const, action: () => inputDigit('5') },
    { label: '6', type: 'number' as const, action: () => inputDigit('6') },
    { label: '-', type: 'operator' as const, action: () => performOperation('-') },
    { label: '1', type: 'number' as const, action: () => inputDigit('1') },
    { label: '2', type: 'number' as const, action: () => inputDigit('2') },
    { label: '3', type: 'number' as const, action: () => inputDigit('3') },
    { label: '+', type: 'operator' as const, action: () => performOperation('+') },
    { label: '0', type: 'zero' as const, action: () => inputDigit('0') },
    { label: '.', type: 'number' as const, action: inputDecimal },
    { label: '=', type: 'operator' as const, action: () => performOperation('=') },
  ]

  const getButtonStyle = (type: string, label: string) => {
    const base = 'flex items-center justify-center rounded-2xl font-medium transition-all duration-150 active:scale-95 select-none cursor-pointer'

    if (type === 'function') {
      return `${base} bg-gray-300 hover:bg-gray-200 text-gray-800 text-xl`
    }
    if (type === 'operator') {
      const isActive = operator === label && waitingForOperand && label !== '='
      if (isActive) {
        return `${base} bg-white text-orange-500 text-2xl font-bold ring-2 ring-orange-400`
      }
      return `${base} bg-orange-500 hover:bg-orange-400 text-white text-2xl`
    }
    if (type === 'scientific') {
      return `${base} bg-gray-600 hover:bg-gray-500 text-emerald-400 text-sm h-11`
    }
    return `${base} bg-gray-700 hover:bg-gray-600 text-white text-xl`
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-900 via-gray-800 to-gray-900 flex items-center justify-center p-4">
      <div className={`w-full ${showScientific ? 'max-w-md' : 'max-w-sm'} transition-all duration-300`}>
        {/* Calculator body */}
        <div className="bg-gray-900 rounded-3xl shadow-2xl overflow-hidden border border-gray-700/50">
          {/* Display */}
          <div className="p-6 pb-4">
            {/* Mode toggle */}
            <div className="flex justify-between items-center mb-2">
              <button
                onClick={() => setShowScientific(!showScientific)}
                className="text-xs text-gray-500 hover:text-gray-300 transition-colors px-2 py-1 rounded-lg hover:bg-gray-800 cursor-pointer"
              >
                {showScientific ? '← Standard' : 'Scientific →'}
              </button>
              <span className="text-gray-600 text-xs">
                {showScientific ? 'SCI' : 'STD'}
              </span>
            </div>
            {/* History */}
            <div className="h-6 text-right">
              <span className="text-gray-500 text-sm font-light tracking-wide">
                {history}
              </span>
            </div>
            {/* Main display */}
            <div className="text-right mt-2 min-h-16 flex items-end justify-end">
              <span className={`text-white font-light tracking-tight ${displayFontSize()}`}>
                {formatDisplay(display)}
              </span>
            </div>
          </div>

          {/* Scientific Buttons */}
          {showScientific && (
            <div className="px-4 pb-3">
              <div className="grid grid-cols-6 gap-2">
                {scientificButtons.map((btn) => (
                  <button
                    key={btn.label}
                    onClick={btn.action}
                    className={getButtonStyle(btn.type, btn.label)}
                  >
                    {btn.label}
                  </button>
                ))}
              </div>
            </div>
          )}

          {/* Main Buttons */}
          <div className="px-4 pb-6">
            <div className="grid grid-cols-4 gap-3">
              {mainButtons.map((btn) => (
                <button
                  key={btn.label}
                  onClick={btn.action}
                  className={`${getButtonStyle(btn.type, btn.label)} ${
                    btn.type === 'zero' ? 'col-span-2 justify-start pl-7' : ''
                  } h-16`}
                >
                  {btn.label}
                </button>
              ))}
            </div>
          </div>
        </div>

        {/* Branding */}
        <p className="text-center text-gray-600 text-xs mt-4 tracking-widest uppercase">
          Calculator
        </p>
      </div>
    </div>
  )
}

export default App
