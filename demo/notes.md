# Binary numbers and logic gates

Short revision notes, written for this demo. Conventions: a small ₂ marks a binary
number and ₁₆ a hexadecimal one. A · B means A AND B, A + B means A OR B,
A ⊕ B means A XOR B, and ¬A means NOT A.

## Topic 1. Binary numbers

- A bit is one binary digit, 0 or 1. Four bits are a nibble and eight bits are a byte.
- Each place is worth twice the place to its right: … 16, 8, 4, 2, 1.
- The leftmost bit is worth the most (most significant bit, MSB). The rightmost bit is
  worth 1 (least significant bit, LSB). A number is odd exactly when its LSB is 1.
- Binary to decimal: add the place values that have a 1 under them.
- Decimal to binary: divide by 2 again and again, note each remainder, stop when the
  quotient is 0, then read the remainders from last to first.
- n bits can hold 2^n different values. Without a sign that is 0 up to 2^n − 1.
- One hexadecimal digit stands for exactly four bits. A to F stand for 10 to 15.
- Adding: 1 + 1 = 10₂, so write 0 and carry 1. If the answer needs more bits than there
  is room for, that is overflow.

Worked example: 13 ÷ 2 = 6 r 1, 6 ÷ 2 = 3 r 0, 3 ÷ 2 = 1 r 1, 1 ÷ 2 = 0 r 1.
Read upwards: 1101₂. Check: 8 + 4 + 1 = 13.

## Topic 2. Logic gates

- A gate takes bits in and gives one bit out. A truth table lists the output for every
  possible input. With n inputs it has 2^n rows.
- NOT flips its one input.
- AND gives 1 only when both inputs are 1.
- OR gives 1 when at least one input is 1.
- XOR gives 1 when the two inputs are different.
- NAND is AND followed by NOT. NOR is OR followed by NOT.
- NAND can build every other gate, so it is called universal. NOR can too.

## Topic 3. Putting gates together

- A Boolean expression describes a circuit. Two expressions are equal when their truth
  tables match on every row.
- De Morgan's laws: ¬(A · B) = ¬A + ¬B, and ¬(A + B) = ¬A · ¬B.
- A half adder adds two bits. Sum = A ⊕ B and carry = A · B.
- A full adder adds three bits: A, B and the carry in. Its sum is 1 when an odd number of
  them are 1. Its carry out is 1 when at least two of them are 1.
- A chain of full adders, each passing its carry to the next, adds longer numbers. This is
  a ripple-carry adder.

## Practice questions

1. Write 10110₂ in decimal.
2. Write 45 in binary.
3. Add 1011₂ and 0110₂. Does the answer fit in four bits?
4. Complete the truth tables of AND, OR, XOR, NAND and NOR for two inputs.
5. Use a truth table to show that ¬(A · B) = ¬A + ¬B.
6. Which gates make the sum and the carry of a half adder, and why?
