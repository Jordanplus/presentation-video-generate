/* Episode 2 of the tutorial: eight loads of eight cold cache lines, twice.
 *   chain: every load is followed by the add that uses it (in-order issue: one miss at a time)
 *   batch: the eight loads first, then the eight adds (the misses can be outstanding together) */
#include "bsp.h"
#define LINES 8
static uint64_t a[8 * LINES] __attribute__((aligned(4096))) = { [0] = 1 };
static uint64_t b[8 * LINES] __attribute__((aligned(4096))) = { [0] = 1 };
__attribute__((noinline)) uint64_t chain(const uint64_t *p)
{
  uint64_t s = 0, x;
  __asm__ volatile(".balign 64\n.set o,0\n.rept 8\nld %1, o(%2)\nadd %0, %0, %1\n.set o,o+64\n.endr"
                   : "+r"(s), "=&r"(x) : "r"(p) : "memory");
  return s;
}
__attribute__((noinline)) uint64_t batch(const uint64_t *p)
{
  uint64_t s = 0;
  __asm__ volatile(".balign 64\nld t0,0(%1)\nld t1,64(%1)\nld t2,128(%1)\nld t3,192(%1)\nld t4,256(%1)\nld t5,320(%1)\nld t6,384(%1)\nld a6,448(%1)\n"
                   "add %0,%0,t0\nadd %0,%0,t1\nadd %0,%0,t2\nadd %0,%0,t3\nadd %0,%0,t4\nadd %0,%0,t5\nadd %0,%0,t6\nadd %0,%0,a6\n"
                   : "+r"(s) : "r"(p) : "memory", "t0", "t1", "t2", "t3", "t4", "t5", "t6", "a6");
  return s;
}
int main(void)
{
  static uint64_t warm[8 * LINES] __attribute__((aligned(4096)));
  uart_init();
  /* the first round only loads the code into the I-cache */
  uint64_t s = chain(warm) + batch(warm);
  uint64_t t0 = csr_read(mcycle);
  s += chain(a);
  uint64_t t1 = csr_read(mcycle);
  s += batch(b);
  uint64_t t2 = csr_read(mcycle);
  printf_("RESULT chain %lu\nRESULT batch %lu\n", t1 - t0, t2 - t1);
  CHECK(s == 2);
  puts_("PASS\n");
  return 0;
}
