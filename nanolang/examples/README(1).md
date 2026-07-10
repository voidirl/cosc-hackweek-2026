# NanoLang — A Tiny Programming Language

NanoLang is a minimal interpreted programming language built from scratch in Python.
It supports variables, arithmetic/comparison/logical operators, `if`/`else`,
`while` loops, `for` loops, and `print` statements — enough to write real
programs like FizzBuzz.

## Architecture

The interpreter has three classic stages:

1. **Lexer** (`Lexer` class) — converts raw source text into a stream of tokens
   (numbers, strings, identifiers, keywords, operators).
2. **Parser** (`Parser` class) — a recursive-descent parser that turns the token
   stream into an Abstract Syntax Tree (AST), using standard operator precedence
   climbing for expressions (`||` → `&&` → equality → comparison → `+ -` → `* / %` → unary).
3. **Interpreter** (`Interpreter` class) — a tree-walking evaluator that executes
   the AST directly, maintaining variable state in an environment dictionary.

## Language Reference

```
let x = 10;              # variable declaration
x = x + 1;                # reassignment (must be declared first)

print(x);                 # print a value
print("hello");           # print a string

if (x > 5) {               # if / else
    print("big");
} else {
    print("small");
}

while (x > 0) {            # while loop
    x = x - 1;
}

for (let i = 0; i < 10; i = i + 1) {   # for loop
    print(i);
}
```

Supported operators: `+ - * / %`, `== != < > <= >=`, `&& || !`
Data types: integers, floats, strings, booleans (`true` / `false`)
Comments: `#` to end of line

## Running a program

```bash
python3 interpreter.py examples/fizzbuzz.nano
```

## Example Programs (in `examples/`)

| File | Demonstrates |
|---|---|
| `fizzbuzz.nano` | `for` loop, nested `if/else`, modulo operator |
| `factorial.nano` | nested `while` loops, variable reassignment |
| `primes.nano` | `for` + `while` loops, boolean flags, nested conditions |

## Design Choices

- Tree-walking interpreter (not bytecode) for simplicity and readability within
  the time constraints — trades runtime performance for clarity.
- Single-file implementation (`interpreter.py`) so the whole pipeline
  (lex → parse → interpret) is easy to review end-to-end.
- Error handling: syntax errors and runtime errors (undefined variables,
  division by zero) raise clear messages instead of Python tracebacks.
