"use client";

import { useState, useEffect } from "react";
import { useTheme } from "../core/ThemeContext";

interface CalculatorProps {
  windowId?: string;
  onClose?: () => void;
}

export function Calculator({ windowId, onClose }: CalculatorProps) {
  const { theme } = useTheme();
  const [display, setDisplay] = useState("0");
  const [firstOperand, setFirstOperand] = useState<number | null>(null);
  const [operator, setOperator] = useState<string | null>(null);
  const [waitingForOperand, setWaitingForOperand] = useState(false);
  const [history, setHistory] = useState<string[]>([]);

  const inputDigit = (digit: string) => {
    if (waitingForOperand) {
      setDisplay(digit);
      setWaitingForOperand(false);
    } else {
      setDisplay(display === "0" ? digit : display + digit);
    }
  };

  const inputDecimal = () => {
    if (waitingForOperand) {
      setDisplay("0.");
      setWaitingForOperand(false);
    } else if (!display.includes(".")) {
      setDisplay(display + ".");
    }
  };

  const clear = () => {
    setDisplay("0");
    setFirstOperand(null);
    setOperator(null);
    setWaitingForOperand(false);
  };

  const toggleSign = () => {
    setDisplay(String(-parseFloat(display)));
  };

  const percentage = () => {
    setDisplay(String(parseFloat(display) / 100));
  };

  const performOperation = (nextOperator: string) => {
    const inputValue = parseFloat(display);

    if (firstOperand === null) {
      setFirstOperand(inputValue);
    } else if (operator && !waitingForOperand) {
      const result = calculate(firstOperand, inputValue, operator);
      setDisplay(String(result));
      setFirstOperand(result);
      setHistory((prev) => [...prev, `${firstOperand} ${operator} ${inputValue} = ${result}`]);
    }

    setWaitingForOperand(true);
    setOperator(nextOperator);
  };

  const calculate = (a: number, b: number, op: string): number => {
    switch (op) {
      case "+":
        return a + b;
      case "-":
        return a - b;
      case "×":
        return a * b;
      case "÷":
        return a / b;
      default:
        return b;
    }
  };

  const equals = () => {
    if (!operator || firstOperand === null) return;

    const inputValue = parseFloat(display);
    const result = calculate(firstOperand, inputValue, operator);
    setDisplay(String(result));
    setHistory((prev) => [
      ...prev,
      `${firstOperand} ${operator} ${inputValue} = ${result}`,
    ]);
    setFirstOperand(null);
    setOperator(null);
    setWaitingForOperand(true);
  };

  const backspace = () => {
    if (display.length === 1 || (display.length === 2 && display.startsWith("-"))) {
      setDisplay("0");
    } else {
      setDisplay(display.slice(0, -1));
    }
  };

  const buttons = [
    ["AC", "±", "%", "÷"],
    ["7", "8", "9", "×"],
    ["4", "5", "6", "-"],
    ["1", "2", "3", "+"],
    ["0", ".", "="],
  ];

  return (
    <div className="flex flex-col h-full p-4" style={{ background: "var(--surface)" }}>
      <div className="flex-1 flex items-end justify-end p-4 text-right text-3xl font-mono overflow-hidden">
        {display}
      </div>

      <div className="grid grid-cols-4 gap-2">
        {buttons.flat().map((btn) => {
          const isOperator = ["÷", "×", "-", "+", "="].includes(btn);
          const isZero = btn === "0";

          return (
            <button
              key={btn}
              className={`p-4 rounded text-xl font-medium ${
                isOperator
                  ? "bg-[var(--accent)] text-white"
                  : "bg-[var(--surface-hover)]"
              } ${isZero ? "col-span-2" : ""}`}
              onClick={() => {
                if (btn === "AC") clear();
                else if (btn === "±") toggleSign();
                else if (btn === "%") percentage();
                else if (btn === "÷") performOperation("÷");
                else if (btn === "×") performOperation("×");
                else if (btn === "-") performOperation("-");
                else if (btn === "+") performOperation("+");
                else if (btn === "=") equals();
                else if (btn === ".") inputDecimal();
                else inputDigit(btn);
              }}
            >
              {btn}
            </button>
          );
        })}
      </div>
    </div>
  );
}