/* Episode 2 of the tutorial: the loop sum_a of demo/01_array_sum in S-mode with Sv39 on, over an array in one 4 KiB
 * page at virtual address 0x4000_0000 (three-level walk). Pass 1: D-cache and DTLB cold for the array. */
#include "bsp.h"
#define N 64
#define ROW(b) b + 1, b + 2, b + 3, b + 4, b + 5, b + 6, b + 7, b + 8
#define TABLE { ROW(0), ROW(8), ROW(16), ROW(24), ROW(32), ROW(40), ROW(48), ROW(56) }
#define V 1u
#define RW 6u
#define X 8u
#define AD 0xc0u
#define PTE(pa, f) (((uint64_t)(pa) >> 12) << 10 | (f))
#define VA_BASE 0x40000000ull
static uint64_t root[512] __attribute__((aligned(4096)));
static uint64_t l1[512] __attribute__((aligned(4096)));
static uint64_t l0[512] __attribute__((aligned(4096)));
static uint64_t array_a[N] __attribute__((aligned(4096))) = TABLE;
static uint64_t s_stack[512] __attribute__((aligned(16)));
static volatile uint64_t ev[4];
__attribute__((noinline)) uint64_t sum_a(const uint64_t *p, const uint64_t *end)
{
  uint64_t sum = 0, x;
  __asm__ volatile(".balign 64\n1: ld   %2, 0(%0)\n   add  %1, %1, %2\n   addi %0, %0, 8\n   bne  %0, %3, 1b\n"
                   : "+r"(p), "+r"(sum), "=&r"(x) : "r"(end) : "memory");
  return sum;
}
static long s_main(long arg __attribute__((unused)))
{
  const uint64_t *va = (const uint64_t *)VA_BASE;
  long bad = 0;
  for (int pass = 0; pass < 2; pass++) {
    uint64_t t0 = __extension__({ uint64_t v; __asm__ volatile("csrr %0, hpmcounter3" : "=r"(v)); v; });
    uint64_t d0 = __extension__({ uint64_t v; __asm__ volatile("csrr %0, hpmcounter4" : "=r"(v)); v; });
    if (sum_a(va, va + N) != 2080) bad = 1;
    uint64_t t1 = __extension__({ uint64_t v; __asm__ volatile("csrr %0, hpmcounter3" : "=r"(v)); v; });
    uint64_t d1 = __extension__({ uint64_t v; __asm__ volatile("csrr %0, hpmcounter4" : "=r"(v)); v; });
    ev[pass * 2] = t1 - t0; ev[pass * 2 + 1] = d1 - d0;
  }
  return bad;
}
int main(void)
{
  uart_init();
  pmp_allow_all();
  csr_write(mhpmevent3, 4);  /* DTLB misses */
  csr_write(mhpmevent4, 2);  /* L1 D-cache misses */
  csr_write(mcountinhibit, 0);
  csr_write(mcounteren, 0x1f);
  root[0] = PTE(0, V | RW | AD);
  root[PLATFORM_DRAM_BASE >> 30] = PTE(PLATFORM_DRAM_BASE, V | RW | X | AD);
  root[VA_BASE >> 30] = PTE(l1, V);
  l1[0] = PTE(l0, V);
  l0[0] = PTE(array_a, V | RW | AD);
  csr_write(satp, 8ull << 60 | (uintptr_t)root >> 12);
  __asm__ volatile("sfence.vma" ::: "memory");
  long bad = run_in_mode(PRV_S, s_main, 0, &s_stack[512]);
  csr_write(satp, 0);
  CHECK(!bad);
  for (int i = 0; i < 2; i++) printf_("RESULT pass%d dtlb_misses %lu dcache_misses %lu\n", i + 1, ev[i * 2], ev[i * 2 + 1]);
  puts_("PASS\n");
  return 0;
}
