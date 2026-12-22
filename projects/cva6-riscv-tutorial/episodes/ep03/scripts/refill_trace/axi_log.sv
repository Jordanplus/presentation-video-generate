// Print every AXI handshake at the core complex's memory port (cva6_cc.mem_req_o / mem_resp_i).
module axi_log (
  input logic clk_i,
  input logic rst_ni,
  input cva6_cc_axi_pkg::mem_req_t  req_i,
  input cva6_cc_axi_pkg::mem_resp_t resp_i,
  input logic core_ar_v,
  input logic core_ar_r,
  input logic [63:0] core_ar_addr,
  input logic core_r_v,
  input logic core_r_r,
  input logic core_r_last
);
  int unsigned cyc = 0;
  always_ff @(posedge clk_i) begin
    cyc <= cyc + 1;
    if (rst_ni) begin
      if (core_ar_v && core_ar_r) $display("AXI %0d core AR addr=%h", cyc, core_ar_addr);
      if (core_r_v && core_r_r) $display("AXI %0d core R last=%0d", cyc, core_r_last);
      if (req_i.ar_valid && !resp_i.ar_ready) $display("AXI %0d mem ARWAIT", cyc);
      if (req_i.ar_valid && resp_i.ar_ready)
        $display("AXI %0d mem AR id=%h addr=%h len=%0d size=%0d burst=%0d cache=%h", cyc, req_i.ar.id, req_i.ar.addr, req_i.ar.len, req_i.ar.size, req_i.ar.burst, req_i.ar.cache);
      if (resp_i.r_valid && req_i.r_ready)
        $display("AXI %0d mem R id=%h data=%h resp=%0d last=%0d", cyc, resp_i.r.id, resp_i.r.data, resp_i.r.resp, resp_i.r.last);
      if (req_i.aw_valid && resp_i.aw_ready) $display("AXI %0d mem AW id=%h addr=%h len=%0d", cyc, req_i.aw.id, req_i.aw.addr, req_i.aw.len);
      if (req_i.w_valid && resp_i.w_ready) $display("AXI %0d mem W data=%h strb=%h last=%0d", cyc, req_i.w.data, req_i.w.strb, req_i.w.last);
      if (resp_i.b_valid && req_i.b_ready) $display("AXI %0d mem B id=%h resp=%0d", cyc, resp_i.b.id, resp_i.b.resp);
    end
  end
endmodule
bind cva6_cc axi_log i_axi_log (.clk_i, .rst_ni, .req_i(mem_req_o), .resp_i(mem_resp_i),
  .core_ar_v(core_req.ar_valid), .core_ar_r(core_resp.ar_ready), .core_ar_addr(core_req.ar.addr),
  .core_r_v(core_resp.r_valid), .core_r_r(core_req.r_ready), .core_r_last(core_resp.r.last));
module commit_log (input logic clk_i, input logic rst_ni, input logic [1:0] ack, input logic [63:0] pc0, input logic [63:0] pc1);
  int unsigned cyc = 0;
  always_ff @(posedge clk_i) begin
    cyc <= cyc + 1;
    if (rst_ni && ack[0]) $display("AXI %0d commit pc=%h", cyc, pc0);
    if (rst_ni && ack[1]) $display("AXI %0d commit pc=%h", cyc, pc1);
  end
endmodule
bind cva6 commit_log i_commit_log (.clk_i, .rst_ni, .ack(commit_ack), .pc0(commit_instr_id_commit[0].pc), .pc1(commit_instr_id_commit[1].pc));
