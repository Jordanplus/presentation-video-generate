/* The running example of the tutorial: add up 64 eight-byte integers (512 bytes = 8 cache lines of 64 bytes).
 * sum_a: the load is followed at once by the add that needs its result (load-use).
 * sum_b: the same four instructions, with the pointer increment moved between the load and the add.
 * Each runs over its own array twice: the first pass finds the D-cache cold, the second finds it warm. */
#include "bsp.h"

#define N 64
#ifndef EVENT
#define EVENT 2   /* mhpmevent: 2 = L1 D-cache misses, 10 = mispredicted branches; only an immediate changes */
#endif
#define ROW(b) b + 1, b + 2, b + 3, b + 4, b + 5, b + 6, b + 7, b + 8
#define TABLE { ROW(0), ROW(8), ROW(16), ROW(24), ROW(32), ROW(40), ROW(48), ROW(56) }

static uint64_t array_a[N] __attribute__((aligned(4096))) = TABLE;
static uint64_t array_b[N] __attribute__((aligned(4096))) = TABLE;

__attribute__((noinline)) uint64_t sum_a(const uint64_t *p, const uint64_t *end)
{
  uint64_t sum = 0, x;
  __asm__ volatile(".balign 64\n"
                   "1: ld   %2, 0(%0)\n"
                   "   add  %1, %1, %2\n"
                   "   addi %0, %0, 8\n"
                   "   bne  %0, %3, 1b\n" : "+r"(p), "+r"(sum), "=&r"(x) : "r"(end) : "memory");
  return sum;
}

__attribute__((noinline)) uint64_t sum_b(const uint64_t *p, const uint64_t *end)
{
  uint64_t sum = 0, x;
  __asm__ volatile(".balign 64\n"
                   "1: ld   %2, 0(%0)\n"
                   "   addi %0, %0, 8\n"
                   "   add  %1, %1, %2\n"
                   "   bne  %0, %3, 1b\n" : "+r"(p), "+r"(sum), "=&r"(x) : "r"(end) : "memory");
  return sum;
}

typedef uint64_t (*sum_fn)(const uint64_t *, const uint64_t *);

static uint64_t run(sum_fn f, const uint64_t *a, uint64_t *cycles, uint64_t *events)
{
  uint64_t m0 = csr_read(mhpmcounter3), t0 = csr_read(mcycle);
  uint64_t s = f(a, a + N);
  *cycles = csr_read(mcycle) - t0;
  *events = csr_read(mhpmcounter3) - m0;
  return s;
}

#ifdef QUIET
#define uart_init()
#define printf_(...)
#define puts_(s)
#endif

int main(void)
{
  uint64_t c, m, s;
  uart_init();
  csr_write(mhpmevent3, EVENT);
  csr_write(mcountinhibit, 0);
  for (int pass = 0; pass < 2; pass++) {
    s = run(sum_a, array_a, &c, &m);
    CHECK(s == 2080);
    printf_("RESULT a_pass%d_cycles %lu\n", pass + 1, c);
    printf_("RESULT a_pass%d_events %lu\n", pass + 1, m);
    s = run(sum_b, array_b, &c, &m);
    CHECK(s == 2080);
    printf_("RESULT b_pass%d_cycles %lu\n", pass + 1, c);
    printf_("RESULT b_pass%d_events %lu\n", pass + 1, m);
  }
  puts_("PASS\n");
  return 0;
}
