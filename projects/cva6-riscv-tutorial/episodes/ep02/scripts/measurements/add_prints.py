#!/usr/bin/env python3
"""add_prints.py <copy of the RTL tree>: add $display lines (prefix @<cycle>) to a COPY of the RTL. They only read signals."""
import sys
from pathlib import Path
T = Path(sys.argv[1])
def ins(f, s):
    p = T / f; t = p.read_text(); i = t.rindex("endmodule"); p.write_text(t[:i] + s + "\n" + t[i:])
C = "build/cva6/core/"
ins(C + "load_unit.sv", '''
  always_ff @(posedge clk_i) if (rst_ni) begin
    if (ldbuf_w) $display("@%0d LU req+gnt va=%h", $time/2, lsu_ctrl_i.vaddr);
    if (req_port_o.tag_valid) $display("@%0d LU tag paddr=%h kill=%b", $time/2, paddr_i, req_port_o.kill_req);
    if (valid_o) $display("@%0d LU result va=%h ex=%b", $time/2, ldbuf_rdata.vaddr, ex_o.valid);
  end''')
ins(C + "cache_subsystem/hpdcache/rtl/src/hpdcache_miss_handler.sv", '''
  always_ff @(posedge clk_i) if (rst_ni) begin
    if (mshr_alloc_i && mshr_alloc_ready_o) $display("@%0d MH mshr_alloc nline=%h", $time/2, mshr_alloc_nline_i);
    if (mem_req_valid_o && mem_req_ready_i) $display("@%0d MH mem_req addr=%h len=%0d", $time/2, mem_req_o.mem_req_addr, mem_req_o.mem_req_len);
    if (mem_resp_valid_i && mem_resp_ready_o) $display("@%0d MH beat last=%b", $time/2, mem_resp_i.mem_resp_r_last);
    if (refill_write_data_o) $display("@%0d MH refill_write word=%0d dir=%b", $time/2, refill_cnt_q, refill_write_dir_o);
  end''')
ins(C + "commit_stage.sv", '''
  always_ff @(posedge clk_i) if (rst_ni) for (int i = 0; i < CVA6Cfg.NrCommitPorts; i++)
    if (commit_ack_o[i]) $display("@%0d COMMIT pc=%h", $time/2, commit_instr_i[i].pc);''')
ins(C + "cva6_mmu/cva6_ptw.sv", '''
  always_ff @(posedge clk_i) if (rst_ni) begin
    if (shared_tlb_miss_o) $display("@%0d PTW start va=%h instr=%b", $time/2, shared_tlb_vaddr_i, itlb_req_i);
    if (req_port_o.data_req && req_port_i.data_gnt) $display("@%0d PTW read lvl=%0d addr=%h", $time/2, ptw_lvl_q[0], ptw_pptr_q);
    if (state_q == PTE_LOOKUP && data_rvalid_q) $display("@%0d PTW pte lvl=%0d pte=%h", $time/2, ptw_lvl_q[0], pte);
    if (shared_tlb_update_valid) $display("@%0d PTW update", $time/2);
  end''')
ins("rtl/tb/cva6_soc_tb.sv", '''
  always_ff @(posedge clk_i) if (rst_ni) begin
    if (dram_req.ar_valid && dram_resp.ar_ready) $display("@%0d DRAM AR addr=%h len=%0d", $time/2, dram_req.ar.addr, dram_req.ar.len);
    if (dram_resp.r_valid && dram_req.r_ready) $display("@%0d DRAM R last=%b", $time/2, dram_resp.r.last);
  end''')
