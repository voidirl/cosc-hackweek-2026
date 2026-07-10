#!/usr/bin/env python3
"""
NanoLang - A Tiny Programming Language
Supports: variables, arithmetic/comparison/logical ops, if/else, while, for, print.

Usage: python3 interpreter.py <script.nano>
"""

import sys

# ---------------------------------------------------------------------------
# 1. LEXER
# ---------------------------------------------------------------------------

KEYWORDS = {"let", "print", "if", "else", "while", "for", "true", "false"}

class Token:
    def __init__(self, kind, value, line):
        self.kind = kind
        self.value = value
        self.line = line

    def __repr__(self):
        return f"Token({self.kind}, {self.value!r})"


class Lexer:
    def __init__(self, source):
        self.src = source
        self.pos = 0
        self.line = 1
        self.tokens = []

    def peek(self, offset=0):
        i = self.pos + offset
        return self.src[i] if i < len(self.src) else ""

    def advance(self):
        ch = self.src[self.pos]
        self.pos += 1
        if ch == "\n":
            self.line += 1
        return ch

    def tokenize(self):
        while self.pos < len(self.src):
            ch = self.peek()

            if ch in " \t\r\n":
                self.advance()
                continue

            if ch == "#":  # comment till end of line
                while self.pos < len(self.src) and self.peek() != "\n":
                    self.advance()
                continue

            if ch.isdigit():
                self._number()
                continue

            if ch.isalpha() or ch == "_":
                self._identifier()
                continue

            if ch == '"':
                self._string()
                continue

            # two-char operators
            two = ch + self.peek(1)
            if two in ("==", "!=", "<=", ">=", "&&", "||"):
                self.tokens.append(Token(two, two, self.line))
                self.advance(); self.advance()
                continue

            if ch in "+-*/%()=<>{};,!":
                self.tokens.append(Token(ch, ch, self.line))
                self.advance()
                continue

            raise SyntaxError(f"Unexpected character {ch!r} on line {self.line}")

        self.tokens.append(Token("EOF", None, self.line))
        return self.tokens

    def _number(self):
        start = self.pos
        while self.peek().isdigit():
            self.advance()
        if self.peek() == "." and self.peek(1).isdigit():
            self.advance()
            while self.peek().isdigit():
                self.advance()
            self.tokens.append(Token("NUMBER", float(self.src[start:self.pos]), self.line))
        else:
            self.tokens.append(Token("NUMBER", int(self.src[start:self.pos]), self.line))

    def _identifier(self):
        start = self.pos
        while self.peek().isalnum() or self.peek() == "_":
            self.advance()
        word = self.src[start:self.pos]
        if word in KEYWORDS:
            self.tokens.append(Token(word, word, self.line))
        else:
            self.tokens.append(Token("IDENT", word, self.line))

    def _string(self):
        self.advance()  # opening quote
        start = self.pos
        while self.peek() != '"':
            if self.pos >= len(self.src):
                raise SyntaxError(f"Unterminated string on line {self.line}")
            self.advance()
        s = self.src[start:self.pos]
        self.advance()  # closing quote
        self.tokens.append(Token("STRING", s, self.line))


# ---------------------------------------------------------------------------
# 2. AST NODES
# ---------------------------------------------------------------------------

class Num:
    def __init__(self, value): self.value = value

class Str:
    def __init__(self, value): self.value = value

class Bool:
    def __init__(self, value): self.value = value

class Var:
    def __init__(self, name): self.name = name

class BinOp:
    def __init__(self, op, left, right):
        self.op, self.left, self.right = op, left, right

class UnaryOp:
    def __init__(self, op, operand):
        self.op, self.operand = op, operand

class LetStmt:
    def __init__(self, name, expr):
        self.name, self.expr = name, expr

class AssignStmt:
    def __init__(self, name, expr):
        self.name, self.expr = name, expr

class PrintStmt:
    def __init__(self, expr):
        self.expr = expr

class IfStmt:
    def __init__(self, cond, then_block, else_block):
        self.cond, self.then_block, self.else_block = cond, then_block, else_block

class WhileStmt:
    def __init__(self, cond, body):
        self.cond, self.body = cond, body

class ForStmt:
    def __init__(self, init, cond, update, body):
        self.init, self.cond, self.update, self.body = init, cond, update, body

class Block:
    def __init__(self, statements):
        self.statements = statements


# ---------------------------------------------------------------------------
# 3. PARSER (recursive descent)
# ---------------------------------------------------------------------------

class Parser:
    def __init__(self, tokens):
        self.tokens = tokens
        self.pos = 0

    def peek(self):
        return self.tokens[self.pos]

    def check(self, kind):
        return self.peek().kind == kind

    def advance(self):
        tok = self.tokens[self.pos]
        self.pos += 1
        return tok

    def expect(self, kind):
        if not self.check(kind):
            tok = self.peek()
            raise SyntaxError(f"Expected {kind} but got {tok.kind} ({tok.value}) on line {tok.line}")
        return self.advance()

    def parse(self):
        statements = []
        while not self.check("EOF"):
            statements.append(self.statement())
        return Block(statements)

    # ---- statements ----
    def statement(self):
        if self.check("let"):
            return self.let_stmt()
        if self.check("print"):
            return self.print_stmt()
        if self.check("if"):
            return self.if_stmt()
        if self.check("while"):
            return self.while_stmt()
        if self.check("for"):
            return self.for_stmt()
        if self.check("{"):
            return self.block()
        if self.check("IDENT"):
            return self.assign_stmt()
        raise SyntaxError(f"Unexpected token {self.peek().kind} on line {self.peek().line}")

    def let_stmt(self):
        self.expect("let")
        name = self.expect("IDENT").value
        self.expect("=")
        expr = self.expr()
        self.expect(";")
        return LetStmt(name, expr)

    def assign_stmt(self):
        name = self.expect("IDENT").value
        self.expect("=")
        expr = self.expr()
        self.expect(";")
        return AssignStmt(name, expr)

    def print_stmt(self):
        self.expect("print")
        self.expect("(")
        expr = self.expr()
        self.expect(")")
        self.expect(";")
        return PrintStmt(expr)

    def if_stmt(self):
        self.expect("if")
        self.expect("(")
        cond = self.expr()
        self.expect(")")
        then_block = self.block()
        else_block = None
        if self.check("else"):
            self.advance()
            else_block = self.block()
        return IfStmt(cond, then_block, else_block)

    def while_stmt(self):
        self.expect("while")
        self.expect("(")
        cond = self.expr()
        self.expect(")")
        body = self.block()
        return WhileStmt(cond, body)

    def for_stmt(self):
        self.expect("for")
        self.expect("(")
        init = self.let_stmt() if self.check("let") else self.assign_stmt()
        cond = self.expr()
        self.expect(";")
        # update clause, no trailing semicolon before ')'
        name = self.expect("IDENT").value
        self.expect("=")
        update_expr = self.expr()
        update = AssignStmt(name, update_expr)
        self.expect(")")
        body = self.block()
        return ForStmt(init, cond, update, body)

    def block(self):
        self.expect("{")
        statements = []
        while not self.check("}"):
            statements.append(self.statement())
        self.expect("}")
        return Block(statements)

    # ---- expressions (precedence climbing) ----
    def expr(self):
        return self.logical_or()

    def logical_or(self):
        left = self.logical_and()
        while self.check("||"):
            self.advance()
            right = self.logical_and()
            left = BinOp("||", left, right)
        return left

    def logical_and(self):
        left = self.equality()
        while self.check("&&"):
            self.advance()
            right = self.equality()
            left = BinOp("&&", left, right)
        return left

    def equality(self):
        left = self.comparison()
        while self.peek().kind in ("==", "!="):
            op = self.advance().kind
            right = self.comparison()
            left = BinOp(op, left, right)
        return left

    def comparison(self):
        left = self.term()
        while self.peek().kind in ("<", ">", "<=", ">="):
            op = self.advance().kind
            right = self.term()
            left = BinOp(op, left, right)
        return left

    def term(self):
        left = self.factor()
        while self.peek().kind in ("+", "-"):
            op = self.advance().kind
            right = self.factor()
            left = BinOp(op, left, right)
        return left

    def factor(self):
        left = self.unary()
        while self.peek().kind in ("*", "/", "%"):
            op = self.advance().kind
            right = self.unary()
            left = BinOp(op, left, right)
        return left

    def unary(self):
        if self.peek().kind in ("-", "!"):
            op = self.advance().kind
            operand = self.unary()
            return UnaryOp(op, operand)
        return self.primary()

    def primary(self):
        tok = self.peek()
        if tok.kind == "NUMBER":
            self.advance()
            return Num(tok.value)
        if tok.kind == "STRING":
            self.advance()
            return Str(tok.value)
        if tok.kind == "true":
            self.advance()
            return Bool(True)
        if tok.kind == "false":
            self.advance()
            return Bool(False)
        if tok.kind == "IDENT":
            self.advance()
            return Var(tok.value)
        if tok.kind == "(":
            self.advance()
            e = self.expr()
            self.expect(")")
            return e
        raise SyntaxError(f"Unexpected token {tok.kind} on line {tok.line}")


# ---------------------------------------------------------------------------
# 4. INTERPRETER (tree-walking evaluator)
# ---------------------------------------------------------------------------

class NanoRuntimeError(Exception):
    pass


class Interpreter:
    def __init__(self):
        self.env = {}

    def run(self, program: Block):
        self.exec_block(program)

    def exec_block(self, block: Block):
        for stmt in block.statements:
            self.exec_stmt(stmt)

    def exec_stmt(self, stmt):
        if isinstance(stmt, LetStmt):
            self.env[stmt.name] = self.eval_expr(stmt.expr)
        elif isinstance(stmt, AssignStmt):
            if stmt.name not in self.env:
                raise NanoRuntimeError(f"Undefined variable '{stmt.name}'")
            self.env[stmt.name] = self.eval_expr(stmt.expr)
        elif isinstance(stmt, PrintStmt):
            print(self.stringify(self.eval_expr(stmt.expr)))
        elif isinstance(stmt, IfStmt):
            if self.truthy(self.eval_expr(stmt.cond)):
                self.exec_block(stmt.then_block)
            elif stmt.else_block is not None:
                self.exec_block(stmt.else_block)
        elif isinstance(stmt, WhileStmt):
            while self.truthy(self.eval_expr(stmt.cond)):
                self.exec_block(stmt.body)
        elif isinstance(stmt, ForStmt):
            self.exec_stmt(stmt.init)
            while self.truthy(self.eval_expr(stmt.cond)):
                self.exec_block(stmt.body)
                self.exec_stmt(stmt.update)
        elif isinstance(stmt, Block):
            self.exec_block(stmt)
        else:
            raise NanoRuntimeError(f"Unknown statement {stmt}")

    def eval_expr(self, node):
        if isinstance(node, Num):
            return node.value
        if isinstance(node, Str):
            return node.value
        if isinstance(node, Bool):
            return node.value
        if isinstance(node, Var):
            if node.name not in self.env:
                raise NanoRuntimeError(f"Undefined variable '{node.name}'")
            return self.env[node.name]
        if isinstance(node, UnaryOp):
            val = self.eval_expr(node.operand)
            if node.op == "-":
                return -val
            if node.op == "!":
                return not self.truthy(val)
        if isinstance(node, BinOp):
            if node.op == "&&":
                return self.truthy(self.eval_expr(node.left)) and self.truthy(self.eval_expr(node.right))
            if node.op == "||":
                return self.truthy(self.eval_expr(node.left)) or self.truthy(self.eval_expr(node.right))
            left = self.eval_expr(node.left)
            right = self.eval_expr(node.right)
            return self.apply_binop(node.op, left, right)
        raise NanoRuntimeError(f"Unknown expression node {node}")

    def apply_binop(self, op, left, right):
        if op == "+":
            return left + right
        if op == "-":
            return left - right
        if op == "*":
            return left * right
        if op == "/":
            if right == 0:
                raise NanoRuntimeError("Division by zero")
            result = left / right
            return int(result) if isinstance(left, int) and isinstance(right, int) and left % right == 0 else result
        if op == "%":
            return left % right
        if op == "==":
            return left == right
        if op == "!=":
            return left != right
        if op == "<":
            return left < right
        if op == ">":
            return left > right
        if op == "<=":
            return left <= right
        if op == ">=":
            return left >= right
        raise NanoRuntimeError(f"Unknown operator {op}")

    @staticmethod
    def truthy(value):
        if isinstance(value, bool):
            return value
        if isinstance(value, (int, float)):
            return value != 0
        if isinstance(value, str):
            return len(value) > 0
        return bool(value)

    @staticmethod
    def stringify(value):
        if isinstance(value, bool):
            return "true" if value else "false"
        return str(value)


# ---------------------------------------------------------------------------
# 5. ENTRY POINT
# ---------------------------------------------------------------------------

def run_file(path):
    with open(path, "r") as f:
        source = f.read()
    tokens = Lexer(source).tokenize()
    program = Parser(tokens).parse()
    Interpreter().run(program)


if __name__ == "__main__":
    if len(sys.argv) != 2:
        print("Usage: python3 interpreter.py <script.nano>")
        sys.exit(1)
    try:
        run_file(sys.argv[1])
    except (SyntaxError, NanoRuntimeError) as e:
        print(f"NanoLang Error: {e}")
        sys.exit(1)
