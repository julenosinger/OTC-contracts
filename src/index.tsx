import { Hono } from 'hono'
import { serveStatic } from 'hono/cloudflare-workers'

const app = new Hono()

app.use('/static/*', serveStatic({ root: './' }))

app.get('/', (c) => {
  return c.html(`<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0, maximum-scale=5.0, viewport-fit=cover">
  <title>Conttracts — Smart Contracts & OTC Deals on Arc Network</title>

  <meta name="description" content="Create and manage smart contracts and OTC deals on Arc Testnet. Escrow, milestone-based payments, and over-the-counter token deals.">
  <meta name="theme-color" content="#1e1b4b">
  <meta name="application-name" content="Conttracts">
  <meta name="dapp-name" content="Conttracts Platform">
  <meta name="dapp-category" content="smart-contracts">
  <meta name="dapp-chain" content="arc-testnet-5042002">

  <link rel="icon" type="image/svg+xml" href="data:image/svg+xml,<svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 100 100'><rect width='100' height='100' rx='20' fill='%231565c0'/><text y='72' x='50' text-anchor='middle' font-size='58' font-family='sans-serif'>📄</text></svg>">

  <script src="https://cdn.tailwindcss.com"></script>
  <script src="/static/security.js"></script>
  <link href="https://cdn.jsdelivr.net/npm/@fortawesome/fontawesome-free@6.4.0/css/all.min.css" rel="stylesheet">
  <script src="https://cdn.jsdelivr.net/npm/axios@1.6.0/dist/axios.min.js"></script>
  <script src="/static/axios-shim.js"></script>
  <script src="https://cdn.jsdelivr.net/npm/jspdf@2.5.2/dist/jspdf.umd.min.js"></script>
  <script src="/static/ethers.umd.patched.js"></script>
  <link href="/static/styles.css" rel="stylesheet">
  <script src="/static/i18n.js"></script>

  <style>
    :root { --topbar-h: 60px; }
    body { background: #030712; }

    /* ── Tab nav ── */
    .ctt-tab-nav {
      display: flex;
      gap: 6px;
      background: rgba(8,11,24,0.95);
      border-bottom: 1px solid rgba(55,138,221,0.15);
      padding: 8px 16px;
      position: sticky;
      top: 0;
      z-index: 50;
      backdrop-filter: blur(12px);
    }
    .ctt-tab-btn {
      display: flex;
      align-items: center;
      gap: 6px;
      padding: 8px 18px;
      border-radius: 10px;
      font-size: 13px;
      font-weight: 700;
      cursor: pointer;
      border: 1px solid transparent;
      transition: all 0.2s;
      color: #8aaac8;
      background: transparent;
    }
    .ctt-tab-btn:hover { color: #d0e4f8; background: rgba(55,138,221,0.08); }
    .ctt-tab-btn.active {
      background: rgba(55,138,221,0.15);
      border-color: rgba(55,138,221,0.35);
      color: #60b4ff;
    }
    .ctt-tab-btn.active-otc {
      background: rgba(99,102,241,0.15);
      border-color: rgba(99,102,241,0.35);
      color: #a5b4fc;
    }
    .ctt-panel { display: none !important; }
    .ctt-panel.ctt-active { display: block !important; }

    /* ── Contracts styles (from main app) ── */
    .cf-panel { background:rgba(10,12,24,0.98); border:1px solid rgba(55,138,221,0.18); border-radius:18px; position:relative; overflow:hidden; }
    .cf-panel::after { content:''; position:absolute; top:0; left:0; right:0; height:1px; pointer-events:none; background:linear-gradient(90deg,transparent,rgba(55,138,221,0.6) 40%,rgba(29,158,117,0.5) 60%,transparent); }
    .cf-input { background:rgba(255,255,255,0.06) !important; border:1px solid rgba(55,138,221,0.32) !important; border-radius:12px !important; color:#e8edf8 !important; transition:all 0.2s; outline:none !important; }
    .cf-input::placeholder { color:#6a85aa !important; }
    .cf-input:hover { border-color:rgba(55,138,221,0.55) !important; background:rgba(255,255,255,0.07) !important; }
    .cf-input:focus { border-color:rgba(55,138,221,0.75) !important; box-shadow:0 0 0 3px rgba(55,138,221,0.16) !important; background:rgba(55,138,221,0.07) !important; color:#f0f4ff !important; }
    .cf-label { font-size:10px; font-weight:700; letter-spacing:0.09em; text-transform:uppercase; color:#a8c4e0; display:flex; align-items:center; gap:6px; margin-bottom:6px; }
    .ct-step-idle  .ct-step-icon { background:rgba(255,255,255,0.05); border:1px solid rgba(255,255,255,0.2); color:#7a90a8; }
    .ct-step-active .ct-step-icon { background:rgba(55,138,221,0.2); border:1px solid rgba(55,138,221,0.5); color:#60b4ff; box-shadow:0 0 12px rgba(55,138,221,0.3); animation:cfStepPulse 1.5s infinite; }
    .ct-step-done  .ct-step-icon { background:rgba(29,158,117,0.2); border:1px solid rgba(29,158,117,0.5); color:#34d399; }
    .ct-step-error .ct-step-icon { background:rgba(239,68,68,0.15); border:1px solid rgba(239,68,68,0.4); color:#f87171; }
    .ct-step-idle  span { color:#8aaac8; }
    .ct-step-active span { color:#d0e4f8; font-weight:600; }
    .ct-step-done  span { color:#7a9cc0; text-decoration:line-through; }
    .ct-step-error span { color:#f87171; }
    @keyframes cfStepPulse { 0%,100%{box-shadow:0 0 10px rgba(55,138,221,0.3)} 50%{box-shadow:0 0 20px rgba(55,138,221,0.6)} }
    .cf-proof-drop { border:2px dashed rgba(55,138,221,0.25); border-radius:14px; transition:all 0.2s; background:rgba(55,138,221,0.03); }
    .cf-proof-drop.drag-over { border-color:rgba(55,138,221,0.6); background:rgba(55,138,221,0.08); }
    .cf-badge-pending   { background:rgba(245,158,11,0.12); border:1px solid rgba(245,158,11,0.3); color:#fbbf24; }
    .cf-badge-funded    { background:rgba(96,165,250,0.12); border:1px solid rgba(96,165,250,0.3); color:#93c5fd; }
    .cf-badge-active    { background:rgba(34,211,238,0.12); border:1px solid rgba(34,211,238,0.3); color:#67e8f9; }
    .cf-badge-completed { background:rgba(52,211,153,0.12); border:1px solid rgba(52,211,153,0.3); color:#6ee7b7; }
    .cf-badge-cancelled { background:rgba(248,113,113,0.12); border:1px solid rgba(248,113,113,0.3); color:#fca5a5; }
    .cf-badge-dispute   { background:rgba(239,68,68,0.15); border:1px solid rgba(239,68,68,0.4); color:#f87171; }
    .cf-badge-closed    { background:rgba(74,85,104,0.15); border:1px solid rgba(74,85,104,0.35); color:#9ca3af; }
    .cf-card { background:rgba(8,11,24,0.95); border:1px solid rgba(55,138,221,0.14); border-radius:16px; transition:border-color 0.2s; }
    .cf-card:hover { border-color:rgba(55,138,221,0.3); }
    .cf-action-btn { display:inline-flex;align-items:center;justify-content:center;font-size:11px;font-weight:700;padding:6px 12px;border-radius:8px;cursor:pointer;border:1px solid transparent;transition:all 0.2s;white-space:nowrap; }
    .cf-btn-deposit  { background:rgba(167,139,250,0.12);border-color:rgba(167,139,250,0.3);color:#c4b5fd; }
    .cf-btn-deposit:hover { background:rgba(167,139,250,0.22); }
    .cf-btn-sign     { background:rgba(34,211,238,0.1);border-color:rgba(34,211,238,0.3);color:#67e8f9; }
    .cf-btn-sign:hover { background:rgba(34,211,238,0.18); }
    .cf-btn-proof    { background:rgba(167,139,250,0.08);border-color:rgba(167,139,250,0.2);color:#a78bfa; }
    .cf-btn-proof:hover { background:rgba(167,139,250,0.16); }
    .cf-btn-receive  { background:rgba(52,211,153,0.1);border-color:rgba(52,211,153,0.3);color:#34d399; }
    .cf-btn-receive:hover { background:rgba(52,211,153,0.18); }
    .cf-btn-complete { background:rgba(52,211,153,0.12);border-color:rgba(52,211,153,0.4);color:#6ee7b7;box-shadow:0 0 12px rgba(52,211,153,0.15); }
    .cf-btn-complete:hover { background:rgba(52,211,153,0.22);box-shadow:0 0 20px rgba(52,211,153,0.25); }
    .cf-btn-disabled { background:rgba(255,255,255,0.04);border-color:rgba(255,255,255,0.14);color:#7a90a8;cursor:not-allowed; }
    .cf-btn-cancel   { background:rgba(239,68,68,0.08);border-color:rgba(239,68,68,0.2);color:#f87171; }
    .cf-btn-cancel:hover { background:rgba(239,68,68,0.15); }
    .cf-btn-receipt  { background:rgba(59,130,246,0.1);border-color:rgba(59,130,246,0.3);color:#93c5fd; }
    .cf-btn-receipt:hover { background:rgba(59,130,246,0.18); }

    /* ── Topbar ── */
    .ctt-topbar {
      background: rgba(8,11,24,0.98);
      border-bottom: 1px solid rgba(55,138,221,0.1);
      padding: 0 16px;
      height: 60px;
      display: flex;
      align-items: center;
      justify-content: space-between;
      position: sticky;
      top: 0;
      z-index: 100;
      backdrop-filter: blur(12px);
    }
  </style>
</head>
<body class="bg-gray-950 text-gray-100 min-h-screen">

<!-- ══════════════ TOPBAR ══════════════ -->
<header class="ctt-topbar">
  <div class="flex items-center gap-3">
    <div style="width:36px;height:36px;border-radius:10px;background:linear-gradient(135deg,#1565c0,#006064);display:flex;align-items:center;justify-content:center;">
      <i class="fas fa-file-signature text-white text-sm"></i>
    </div>
    <div>
      <p style="color:#dde2f0;font-size:15px;font-weight:800;margin:0;letter-spacing:0.02em;">Conttracts</p>
      <p style="color:#6a90b8;font-size:10px;margin:0;">Smart Contracts &amp; OTC · Arc Testnet</p>
    </div>
  </div>

  <!-- Wallet connect button (rendered by wallet.js) -->
  <div id="wallet-info" class="hidden items-center gap-2 bg-gray-800/80 border border-gray-700/50 rounded-xl px-3 py-2 cursor-pointer hover:border-purple-600/50 transition-all" onclick="openWalletModal()">
    <div class="w-2 h-2 rounded-full bg-green-400" style="box-shadow:0 0 6px #4ade80;"></div>
    <span id="wallet-address-display" class="text-sm font-mono text-gray-200"></span>
    <i class="fas fa-chevron-down text-gray-400 text-xs"></i>
  </div>
  <button id="wallet-connect-btn" onclick="openWalletModal()"
    class="wallet-connect-pulse flex items-center gap-2 bg-purple-600 hover:bg-purple-700 text-white rounded-xl px-4 py-2 text-sm font-semibold transition-all shadow-lg shadow-purple-900/30">
    <i class="fas fa-wallet"></i>
    <span data-i18n="wallet.connect">Connect Wallet</span>
  </button>
</header>

<!-- ══════════════ TAB NAV ══════════════ -->
<nav class="ctt-tab-nav" style="top:60px;">
  <button id="tab-btn-contracts" class="ctt-tab-btn active" onclick="cttSwitchTab('contracts')">
    <i class="fas fa-file-signature" style="font-size:12px;"></i>
    <span>Contracts</span>
  </button>
  <button id="tab-btn-otc" class="ctt-tab-btn" onclick="cttSwitchTab('otc')">
    <i class="fas fa-handshake" style="font-size:12px;"></i>
    <span>OTC Contracts</span>
    <span class="text-[9px] bg-indigo-600 text-white px-1.5 py-0.5 rounded-full font-bold">NEW</span>
  </button>
</nav>

<!-- ══════════════ MAIN CONTENT ══════════════ -->
<main class="p-4 max-w-7xl mx-auto">

  <!-- ══════════════════════ CONTRACTS PANEL ══════════════════════ -->
  <section id="ctt-panel-contracts" class="ctt-panel ctt-active">

    <!-- Network warning banner (shown on wrong chain) -->
    <div id="cf-network-banner" style="display:none;background:rgba(245,158,11,0.08);border:1px solid rgba(245,158,11,0.25);border-radius:12px;padding:10px 14px;margin-bottom:12px;flex-direction:row;align-items:center;gap:8px;"></div>

    <!-- Factory info bar -->
    <div class="mb-5 flex flex-wrap items-center gap-3 text-xs" style="background:rgba(8,11,24,0.8);border:1px solid rgba(55,138,221,0.12);border-radius:14px;padding:10px 16px;">
      <div class="flex items-center gap-2">
        <div class="w-2 h-2 rounded-full bg-green-400" style="animation:pulse 2s infinite;box-shadow:0 0 6px #4ade80;"></div>
        <span style="color:#90bce0;font-weight:700;">ContractFactory</span>
      </div>
      <span style="font-family:monospace;color:#8aaac8;">0xbbC9d9d6Dd1eA066c922897e4952b4639BBbaF2A</span>
      <a href="https://testnet.arcscan.app/address/0xbbC9d9d6Dd1eA066c922897e4952b4639BBbaF2A" target="_blank" rel="noopener" style="color:#378ADD;">
        <i class="fas fa-external-link-alt mr-1"></i>ArcScan
      </a>
      <span class="ml-auto" style="color:#6a90b8;">Arc Testnet · Chain 5042002 · 0.2% Platform Fee</span>
    </div>

    <div class="grid grid-cols-1 xl:grid-cols-5 gap-5">

      <!-- ══ LEFT: Create Contract Form ══ -->
      <div class="xl:col-span-2">
        <div class="cf-panel">
          <div style="height:2px;background:linear-gradient(90deg,transparent,#378ADD 40%,#1D9E75 60%,transparent);"></div>
          <div class="p-5">

            <div class="flex items-center gap-2.5 mb-5">
              <div style="width:32px;height:32px;border-radius:10px;background:rgba(55,138,221,0.12);border:1px solid rgba(55,138,221,0.25);display:flex;align-items:center;justify-content:center;">
                <i class="fas fa-file-signature" style="color:#60b4ff;font-size:13px;"></i>
              </div>
              <div>
                <p style="color:#dde2f0;font-size:14px;font-weight:800;margin:0;">New Contract</p>
                <p style="color:#8aaac8;font-size:10px;margin:0;">Escrow · USDC · Arc Testnet</p>
              </div>
            </div>

            <!-- Contract Mode Selector -->
            <div style="margin-bottom:14px;">
              <label style="font-size:10px;color:#3a4870;text-transform:uppercase;letter-spacing:0.08em;font-weight:700;display:block;margin-bottom:6px;"><i class="fas fa-layer-group" style="color:#a78bfa;margin-right:4px;"></i>CONTRACT MODE</label>
              <div style="display:grid;grid-template-columns:1fr 1fr 1fr;gap:6px;" id="cf-mode-btns">
                <label style="cursor:pointer;">
                  <input type="radio" name="cf-mode-radio" value="onchain" checked style="display:none;" onchange="cfUpdateModeUI('onchain')">
                  <div class="cf-mode-opt cf-mode-active" data-mode="onchain"
                    onclick="document.querySelector('[name=cf-mode-radio][value=onchain]').checked=true;cfUpdateModeUI('onchain')"
                    style="padding:8px 6px;border-radius:10px;border:1px solid rgba(55,138,221,0.35);background:rgba(55,138,221,0.12);text-align:center;transition:all 0.2s;">
                    <i class="fas fa-link" style="color:#60b4ff;font-size:12px;display:block;margin-bottom:3px;"></i>
                    <span style="font-size:10px;font-weight:700;color:#60b4ff;">On-Chain</span>
                    <div style="font-size:9px;color:#3a4870;margin-top:2px;">USDC Escrow</div>
                  </div>
                </label>
                <label style="cursor:pointer;">
                  <input type="radio" name="cf-mode-radio" value="offchain" style="display:none;" onchange="cfUpdateModeUI('offchain')">
                  <div class="cf-mode-opt" data-mode="offchain"
                    onclick="document.querySelector('[name=cf-mode-radio][value=offchain]').checked=true;cfUpdateModeUI('offchain')"
                    style="padding:8px 6px;border-radius:10px;border:1px solid rgba(251,191,36,0.2);background:rgba(251,191,36,0.06);text-align:center;transition:all 0.2s;">
                    <i class="fas fa-money-bill-wave" style="color:#fbbf24;font-size:12px;display:block;margin-bottom:3px;"></i>
                    <span style="font-size:10px;font-weight:700;color:#fbbf24;">Off-Chain</span>
                    <div style="font-size:9px;color:#3a4870;margin-top:2px;">Payment Note</div>
                  </div>
                </label>
                <label style="cursor:pointer;">
                  <input type="radio" name="cf-mode-radio" value="custodial" style="display:none;" onchange="cfUpdateModeUI('custodial')">
                  <div class="cf-mode-opt" data-mode="custodial"
                    onclick="document.querySelector('[name=cf-mode-radio][value=custodial]').checked=true;cfUpdateModeUI('custodial')"
                    style="padding:8px 6px;border-radius:10px;border:1px solid rgba(167,139,250,0.2);background:rgba(167,139,250,0.06);text-align:center;transition:all 0.2s;">
                    <i class="fas fa-shield-alt" style="color:#a78bfa;font-size:12px;display:block;margin-bottom:3px;"></i>
                    <span style="font-size:10px;font-weight:700;color:#a78bfa;">Custodial</span>
                    <div style="font-size:9px;color:#3a4870;margin-top:2px;">3rd-party Escrow</div>
                  </div>
                </label>
              </div>
              <!-- Hidden select synced with radio buttons -->
              <select id="cf-contract-mode" style="display:none;">
                <option value="onchain">On-Chain Escrow</option>
                <option value="offchain">Off-Chain Payment</option>
                <option value="custodial">Custodial Escrow</option>
              </select>
              <!-- Mode description banner -->
              <div id="cf-mode-desc" style="margin-top:8px;padding:8px 10px;border-radius:8px;font-size:11px;background:rgba(55,138,221,0.06);border:1px solid rgba(55,138,221,0.15);color:#60b4ff;">
                <i class="fas fa-info-circle mr-1"></i>
                <strong>On-Chain Escrow:</strong> USDC locked in smart contract. Funds released via milestone approval.
              </div>
            </div>

            <!-- Anti-phishing -->
            <div class="mb-4" style="background:rgba(239,68,68,0.06);border:1px solid rgba(239,68,68,0.18);border-radius:10px;padding:10px 12px;display:flex;align-items:flex-start;gap:8px;">
              <i class="fas fa-shield-alt" style="color:#f87171;font-size:11px;flex-shrink:0;margin-top:1px;"></i>
              <p style="color:#fca5a5;font-size:11px;margin:0;">Never enter private key or seed phrase. All interactions use wallet approval only.</p>
            </div>

            <!-- Smart Autofill Profile Bar (Contracts) -->
            <div id="cf-form-top"></div>

            <div class="space-y-3">
              <!-- Title -->
              <div>
                <label class="cf-label"><i class="fas fa-heading" style="color:#378ADD;"></i>CONTRACT TITLE</label>
                <input type="text" id="cf-title" placeholder="e.g. DeFi dApp Development"
                  class="cf-input w-full px-3 py-2.5 text-sm" />
              </div>

              <!-- Contractor wallet -->
              <div>
                <label class="cf-label"><i class="fas fa-hard-hat" style="color:#1D9E75;"></i>CONTRACTOR WALLET (0x…)</label>
                <input type="text" id="cf-contractor" placeholder="0x..."
                  class="cf-input w-full px-3 py-2.5 text-sm font-mono" />
              </div>

              <!-- Email fields hidden (kept for JS compatibility) -->
              <div style="display:none;">
                <input type="email" id="cf-client-email" />
                <input type="email" id="cf-contractor-email" />
              </div>

              <!-- Total USDC -->
              <div>
                <label class="cf-label"><i class="fas fa-coins" style="color:#1D9E75;"></i>TOTAL USDC (escrow amount)</label>
                <div style="position:relative;">
                  <input type="number" id="cf-value" placeholder="0.00" step="0.01" min="0.01"
                    oninput="cfUpdateMilestoneSum();cfUpdateFeePreview()"
                    class="cf-input w-full px-3 py-2.5 text-sm pr-24" />
                  <span style="position:absolute;right:12px;top:50%;transform:translateY(-50%);font-size:11px;font-weight:700;color:#378ADD;background:rgba(55,138,221,0.12);padding:2px 8px;border-radius:8px;border:1px solid rgba(55,138,221,0.25);">USDC</span>
                </div>
                <div id="cf-fee-preview" style="font-size:11px;color:#8aaac8;margin-top:4px;"></div>
              </div>

              <!-- Custodian Address (shown only in Custodial mode) -->
              <div id="cf-custodian-wrap" style="display:none;background:rgba(167,139,250,0.05);border:1px solid rgba(167,139,250,0.2);border-radius:12px;padding:10px 14px;">
                <label class="cf-label"><i class="fas fa-shield-alt" style="color:#a78bfa;"></i>CUSTODIAN ADDRESS OR CONTRACT <span style="color:#f87171;">*</span></label>
                <input type="text" id="cf-custodian-addr"
                  placeholder="Enter custodian wallet address or contract address"
                  class="cf-input w-full px-3 py-2 text-sm"
                  style="font-family:monospace;" />
                <div style="font-size:10px;color:#6b7280;margin-top:4px;"><i class="fas fa-info-circle mr-1"></i>Accepts wallet address (0x…) or smart contract address</div>
              </div>

              <!-- Milestones -->
              <div>
                <div class="flex items-center justify-between mb-2">
                  <label class="cf-label" style="margin-bottom:0;"><i class="fas fa-list-check" style="color:#60b4ff;"></i>MILESTONES (max 10)</label>
                  <button type="button" onclick="cfAddMilestone()"
                    style="font-size:10px;color:#60b4ff;background:rgba(55,138,221,0.08);border:1px solid rgba(55,138,221,0.2);padding:3px 10px;border-radius:8px;cursor:pointer;transition:all 0.2s;"
                    onmouseover="this.style.background='rgba(55,138,221,0.18)'" onmouseout="this.style.background='rgba(55,138,221,0.08)'">
                    <i class="fas fa-plus" style="font-size:9px;"></i> Add
                  </button>
                </div>
                <div id="cf-milestones-container" class="space-y-2">
                  <div class="cf-milestone-row flex items-center gap-2">
                    <input type="text" placeholder="Milestone description" class="cf-ms-desc flex-1 cf-input px-3 py-2 text-sm" oninput="cfUpdateMilestoneSum()" />
                    <input type="number" placeholder="USDC" step="0.01" min="0.01" class="cf-ms-amt w-24 cf-input px-3 py-2 text-sm" oninput="cfUpdateMilestoneSum()" />
                    <button onclick="this.closest('.cf-milestone-row').remove(); cfUpdateMilestoneSum()"
                      style="width:28px;height:28px;border-radius:8px;background:rgba(239,68,68,0.08);border:1px solid rgba(239,68,68,0.2);color:#f87171;cursor:pointer;flex-shrink:0;display:flex;align-items:center;justify-content:center;font-size:11px;">
                      <i class="fas fa-times"></i>
                    </button>
                  </div>
                </div>
                <div id="cf-ms-sum" style="font-size:11px;color:#8aaac8;margin-top:6px;">Milestones sum: $0.00 USDC</div>
              </div>

              <!-- Notes -->
              <div>
                <label class="cf-label"><i class="fas fa-sticky-note" style="color:#a78bfa;"></i>NOTES (optional)</label>
                <textarea id="cf-notes" rows="3" placeholder="Additional terms, payment instructions, context…"
                  class="cf-input w-full px-3 py-2.5 text-sm"
                  style="resize:vertical;min-height:72px;line-height:1.5;"></textarea>
              </div>

              <!-- Submit button -->
              <button type="button" id="cf-submit-btn" onclick="cfCreateContract()"
                style="width:100%;background:linear-gradient(135deg,#1565c0,#006064);color:#fff;border:none;border-radius:14px;padding:13px;font-size:13px;font-weight:800;cursor:pointer;transition:all 0.3s;box-shadow:0 0 20px rgba(55,138,221,0.3);letter-spacing:0.04em;display:flex;align-items:center;justify-content:center;gap:8px;"
                onmouseover="this.style.boxShadow='0 0 30px rgba(55,138,221,0.5)'" onmouseout="this.style.boxShadow='0 0 20px rgba(55,138,221,0.3)'">
                <i class="fas fa-file-signature" id="cf-submit-icon"></i><span id="cf-submit-label">Create Contract On-Chain</span>
              </button>
            </div>

            <!-- Tx steps panel -->
            <div id="cf-steps-panel" class="hidden mt-4 space-y-1.5" style="background:rgba(255,255,255,0.02);border:1px solid rgba(55,138,221,0.1);border-radius:12px;padding:14px;">
              <p style="font-size:10px;color:#8aaac8;text-transform:uppercase;letter-spacing:0.1em;font-weight:700;margin-bottom:10px;">TRANSACTION PIPELINE</p>
              <div id="cf-step-0" class="ct-step ct-step-idle flex items-center gap-2.5">
                <div class="ct-step-icon w-6 h-6 rounded-lg flex items-center justify-center text-xs flex-shrink-0"><i class="fas fa-network-wired"></i></div>
                <span class="text-xs">Verify Arc Testnet network</span>
              </div>
              <div id="cf-step-1" class="ct-step ct-step-idle flex items-center gap-2.5">
                <div class="ct-step-icon w-6 h-6 rounded-lg flex items-center justify-center text-xs flex-shrink-0"><i class="fas fa-coins"></i></div>
                <span class="text-xs">Check USDC balance</span>
              </div>
              <div id="cf-step-2" class="ct-step ct-step-idle flex items-center gap-2.5">
                <div class="ct-step-icon w-6 h-6 rounded-lg flex items-center justify-center text-xs flex-shrink-0"><i class="fas fa-check-double"></i></div>
                <span class="text-xs">Approve USDC for ContractFactory</span>
              </div>
              <div id="cf-step-3" class="ct-step ct-step-idle flex items-center gap-2.5">
                <div class="ct-step-icon w-6 h-6 rounded-lg flex items-center justify-center text-xs flex-shrink-0"><i class="fas fa-paper-plane"></i></div>
                <span class="text-xs">Send createContract (sign in wallet)</span>
              </div>
              <div id="cf-step-4" class="ct-step ct-step-idle flex items-center gap-2.5">
                <div class="ct-step-icon w-6 h-6 rounded-lg flex items-center justify-center text-xs flex-shrink-0"><i class="fas fa-hourglass-half"></i></div>
                <span class="text-xs">Awaiting on-chain confirmation</span>
              </div>
              <div id="cf-step-5" class="ct-step ct-step-idle flex items-center gap-2.5">
                <div class="ct-step-icon w-6 h-6 rounded-lg flex items-center justify-center text-xs flex-shrink-0"><i class="fas fa-database"></i></div>
                <span class="text-xs">Save metadata (emails, OTC)</span>
              </div>
              <div id="cf-step-6" class="ct-step ct-step-idle flex items-center gap-2.5">
                <div class="ct-step-icon w-6 h-6 rounded-lg flex items-center justify-center text-xs flex-shrink-0"><i class="fas fa-list-check"></i></div>
                <span class="text-xs">Reload contracts list</span>
              </div>
            </div>

          </div>
        </div>
      </div>

      <!-- ══ RIGHT: Contracts list ══ -->
      <div class="xl:col-span-3">
        <!-- Summary stats -->
        <div id="cf-summary" class="mb-4"></div>

        <!-- View Mode Tabs -->
        <div style="display:flex;gap:6px;margin-bottom:14px;background:rgba(8,11,24,0.7);border:1px solid rgba(55,138,221,0.12);border-radius:14px;padding:6px;" id="cf-view-mode-tabs">
          <button id="cf-view-tab-onchain" onclick="cfSetViewMode('onchain')"
            style="flex:1;padding:8px 10px;border-radius:10px;border:1px solid rgba(55,138,221,0.4);background:rgba(55,138,221,0.15);color:#60b4ff;font-size:11px;font-weight:700;cursor:pointer;transition:all 0.2s;display:flex;align-items:center;justify-content:center;gap:5px;">
            <i class="fas fa-link" style="font-size:10px;"></i>On-Chain Escrow
          </button>
          <button id="cf-view-tab-offchain" onclick="cfSetViewMode('offchain')"
            style="flex:1;padding:8px 10px;border-radius:10px;border:1px solid rgba(251,191,36,0.15);background:rgba(251,191,36,0.04);color:#8aaac8;font-size:11px;font-weight:700;cursor:pointer;transition:all 0.2s;display:flex;align-items:center;justify-content:center;gap:5px;">
            <i class="fas fa-money-bill-wave" style="font-size:10px;"></i>Off-Chain
          </button>
          <button id="cf-view-tab-custodial" onclick="cfSetViewMode('custodial')"
            style="flex:1;padding:8px 10px;border-radius:10px;border:1px solid rgba(167,139,250,0.15);background:rgba(167,139,250,0.04);color:#8aaac8;font-size:11px;font-weight:700;cursor:pointer;transition:all 0.2s;display:flex;align-items:center;justify-content:center;gap:5px;">
            <i class="fas fa-shield-alt" style="font-size:10px;"></i>Custodial
          </button>
        </div>

        <!-- Header -->
        <div class="flex items-center justify-between mb-3">
          <div class="flex items-center gap-2">
            <i id="cf-list-header-icon" class="fas fa-link" style="color:#60b4ff;font-size:14px;"></i>
            <span id="cf-list-header-title" style="color:#dde2f0;font-size:14px;font-weight:700;">On-Chain Contracts</span>
          </div>
          <div class="flex items-center gap-2">
            <button onclick="typeof arcShowHiddenContracts==='function'&&arcShowHiddenContracts()"
              style="font-size:11px;color:#8aaac8;background:rgba(55,138,221,0.06);border:1px solid rgba(55,138,221,0.18);padding:5px 12px;border-radius:8px;cursor:pointer;display:flex;align-items:center;gap:5px;transition:all 0.2s;"
              title="Show hidden contracts"
              onmouseover="this.style.background='rgba(55,138,221,0.14)'" onmouseout="this.style.background='rgba(55,138,221,0.06)'">
              <i class="fas fa-eye" style="font-size:10px;"></i>Show Hidden
            </button>
            <button onclick="typeof arcHideAllContracts==='function'&&arcHideAllContracts()"
              style="font-size:11px;color:#9ca3af;background:rgba(120,50,50,0.06);border:1px solid rgba(160,60,60,0.22);padding:5px 12px;border-radius:8px;cursor:pointer;display:flex;align-items:center;gap:5px;transition:all 0.2s;"
              title="Hide all contracts from view"
              onmouseover="this.style.background='rgba(120,30,30,0.16)'" onmouseout="this.style.background='rgba(120,50,50,0.06)'">
              <i class="fas fa-eye-slash" style="font-size:10px;"></i>Hide All
            </button>
            <button onclick="cfLoadContracts()"
              style="font-size:11px;color:#60b4ff;background:rgba(55,138,221,0.08);border:1px solid rgba(55,138,221,0.2);padding:5px 12px;border-radius:8px;cursor:pointer;display:flex;align-items:center;gap:5px;transition:all 0.2s;"
              onmouseover="this.style.background='rgba(55,138,221,0.18)'" onmouseout="this.style.background='rgba(55,138,221,0.08)'">
              <i class="fas fa-rotate" style="font-size:10px;"></i>Refresh
            </button>
          </div>
        </div>

        <!-- Contracts list container -->
        <div id="cf-contracts-list">
          <div style="display:flex;flex-direction:column;align-items:center;gap:12px;padding:48px 0;text-align:center;">
            <div style="width:56px;height:56px;border-radius:16px;background:rgba(55,138,221,0.06);border:1px solid rgba(55,138,221,0.12);display:flex;align-items:center;justify-content:center;">
              <i class="fas fa-wallet" style="color:#7a9ab8;font-size:22px;"></i>
            </div>
            <p style="color:#8aaac8;font-size:13px;">Connect your wallet to load on-chain contracts.</p>
          </div>
        </div>
      </div>
    </div>
  </section>

  <!-- ══════════════════════ OTC CONTRACTS PANEL ══════════════════════ -->
  <section id="ctt-panel-otc" class="ctt-panel" style="display:none!important;">
    <div class="max-w-5xl mx-auto">

      <!-- Header -->
      <div class="flex items-center justify-between mb-6">
        <div>
          <h2 class="text-2xl font-bold text-white flex items-center gap-3">
            <div class="w-10 h-10 rounded-xl bg-gradient-to-br from-indigo-600 to-purple-600 flex items-center justify-center">
              <i class="fas fa-handshake text-white text-base"></i>
            </div>
            OTC Contracts
            <span class="text-xs bg-indigo-600 text-white px-2 py-0.5 rounded-full font-semibold">NEW</span>
          </h2>
          <p class="text-gray-400 text-sm mt-1">Create, sign and execute Over-The-Counter deals with on-chain verification</p>
        </div>
        <div class="flex items-center gap-2 bg-amber-900/20 border border-amber-700/30 rounded-xl px-3 py-2">
          <i class="fas fa-flask text-amber-400 text-xs"></i>
          <span class="text-xs text-amber-400 font-medium">Arc Testnet</span>
        </div>
      </div>

      <!-- Sub-tab nav -->
      <div class="flex items-center gap-2 mb-6 p-1 bg-gray-900/60 border border-gray-800/60 rounded-2xl w-fit">
        <button id="otc-sub-create" onclick="otcSwitchSub('create')"
          class="otc-sub-btn px-5 py-2.5 rounded-xl text-sm font-semibold transition-all bg-indigo-600 text-white shadow-md">
          <i class="fas fa-plus mr-2"></i>Create Deal
        </button>
        <button id="otc-sub-my" onclick="otcSwitchSub('my')"
          class="otc-sub-btn px-5 py-2.5 rounded-xl text-sm font-medium transition-all text-gray-400 hover:text-white hover:bg-gray-800/60">
          <i class="fas fa-list-alt mr-2"></i>My Contracts
        </button>
        <button id="otc-sub-market" onclick="otcSwitchSub('market')"
          class="otc-sub-btn px-5 py-2.5 rounded-xl text-sm font-medium transition-all text-gray-400 hover:text-white hover:bg-gray-800/60">
          <i class="fas fa-store mr-2"></i>Marketplace
        </button>
      </div>

      <!-- ═══ CREATE DEAL PANEL ═══ -->
      <div id="otc-panel-create">

        <!-- Wallet gate -->
        <div id="otc-wallet-gate" class="mb-5 bg-gray-900/60 border border-indigo-700/30 rounded-2xl p-6 text-center hidden">
          <i class="fas fa-wallet text-indigo-400 text-3xl mb-3 block"></i>
          <h3 class="text-white font-semibold mb-1">Connect Wallet</h3>
          <p class="text-gray-500 text-sm mb-4">Connect to auto-fill your address and sign contracts</p>
          <button onclick="openWalletModal()"
            class="inline-flex items-center gap-2 bg-indigo-600 hover:bg-indigo-500 text-white font-semibold rounded-xl px-5 py-2.5 transition-all">
            <i class="fas fa-plug"></i>Connect Wallet
          </button>
        </div>

        <div class="grid grid-cols-1 lg:grid-cols-5 gap-6">

          <!-- Form -->
          <div class="lg:col-span-3 bg-gray-900/70 border border-gray-700/50 rounded-2xl overflow-hidden">
            <div class="flex items-center gap-3 px-5 py-4 border-b border-gray-800/60">
              <div class="w-8 h-8 rounded-lg bg-indigo-900/40 border border-indigo-700/30 flex items-center justify-center">
                <i class="fas fa-plus text-indigo-400 text-sm"></i>
              </div>
              <div>
                <h3 class="text-white font-bold text-sm">New OTC Deal</h3>
                <p class="text-gray-600 text-xs">Both parties must agree on the same TGE schedule</p>
              </div>
            </div>

            <div class="p-5 space-y-4">
              <!-- Buyer / Seller -->
              <div class="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label class="block text-xs text-gray-400 font-medium mb-1.5">
                    <i class="fas fa-user-circle mr-1 text-indigo-400"></i>Buyer Wallet
                  </label>
                  <input id="otc-buyer" type="text" placeholder="0x… (auto-filled if connected)"
                    class="w-full bg-gray-800/60 border border-gray-700/60 hover:border-indigo-600/50 focus:border-indigo-500 rounded-xl px-3.5 py-2.5 text-sm text-white font-mono placeholder-gray-600 outline-none transition">
                </div>
                <div>
                  <label class="block text-xs text-gray-400 font-medium mb-1.5">
                    <i class="fas fa-store mr-1 text-purple-400"></i>Seller Wallet
                  </label>
                  <input id="otc-seller" type="text" placeholder="0x… (counterparty address)"
                    class="w-full bg-gray-800/60 border border-gray-700/60 hover:border-indigo-600/50 focus:border-indigo-500 rounded-xl px-3.5 py-2.5 text-sm text-white font-mono placeholder-gray-600 outline-none transition">
                </div>
              </div>

              <!-- Asset + Amount -->
              <div class="grid grid-cols-2 gap-4">
                <div>
                  <label class="block text-xs text-gray-400 font-medium mb-1.5">
                    <i class="fas fa-coins mr-1 text-yellow-400"></i>Token / Asset
                  </label>
                  <select id="otc-asset"
                    class="w-full bg-gray-800/60 border border-gray-700/60 hover:border-indigo-600/50 focus:border-indigo-500 rounded-xl px-3.5 py-2.5 text-sm text-white outline-none transition">
                    <option value="">Select token…</option>
                    <option value="USDC">USDC</option>
                    <option value="EURC">EURC</option>
                    <option value="ETH">ETH (native)</option>
                    <option value="TOKEN">Custom Token</option>
                  </select>
                </div>
                <div>
                  <label class="block text-xs text-gray-400 font-medium mb-1.5">
                    <i class="fas fa-dollar-sign mr-1 text-green-400"></i>Amount
                  </label>
                  <input id="otc-amount" type="number" min="0" step="any" placeholder="0.00"
                    class="w-full bg-gray-800/60 border border-gray-700/60 hover:border-indigo-600/50 focus:border-indigo-500 rounded-xl px-3.5 py-2.5 text-sm text-white placeholder-gray-600 outline-none transition">
                </div>
              </div>

              <!-- TGE Date / Time / Timezone (UTC) -->
              <div>
                <label class="block text-xs text-gray-400 font-medium mb-1.5">
                  <i class="fas fa-calendar-alt mr-1 text-cyan-400"></i>TGE / Event Schedule <span class="text-gray-500 font-normal">(optional)</span>
                  <span class="ml-2 text-yellow-500 text-[10px]">⚠ Both parties must agree on same date &amp; time (UTC)</span>
                </label>
                <div class="grid grid-cols-3 gap-3">
                  <div class="flex flex-col gap-1">
                    <input id="otc-tge-date" type="date"
                      class="bg-gray-800/60 border border-gray-700/60 hover:border-indigo-600/50 focus:border-indigo-500 rounded-xl px-3 py-2.5 text-sm text-white outline-none transition">
                    <span class="text-[10px] text-gray-600">MM/DD/YYYY</span>
                  </div>
                  <div class="flex flex-col gap-1">
                    <input id="otc-tge-time" type="time"
                      placeholder="Optional"
                      class="bg-gray-800/60 border border-gray-700/60 hover:border-indigo-600/50 focus:border-indigo-500 rounded-xl px-3 py-2.5 text-sm text-white outline-none transition">
                    <span class="text-[10px] text-gray-600">TGE Time (UTC) — optional</span>
                  </div>
                  <div class="flex flex-col gap-1">
                    <input id="otc-tge-tz" type="text" value="UTC"
                      class="bg-gray-800/60 border border-gray-700/40 rounded-xl px-3 py-2.5 text-xs text-cyan-400 font-bold outline-none" readonly>
                    <span class="text-[10px] text-gray-600">Fixed: UTC</span>
                  </div>
                </div>
                <p class="text-[10px] text-gray-600 mt-1.5 flex items-center gap-1">
                  <i class="fas fa-info-circle text-cyan-700"></i>
                  All times are in UTC (Coordinated Universal Time). Stored as ISO 8601: e.g. 2026-03-25T18:00:00Z
                </p>
              </div>

              <!-- Description -->
              <div>
                <label class="block text-xs text-gray-400 font-medium mb-1.5">
                  <i class="fas fa-align-left mr-1 text-gray-400"></i>Description (optional)
                </label>
                <textarea id="otc-description" rows="2" placeholder="e.g. 1000 tokens from XYZ TGE vesting allocation…"
                  class="w-full bg-gray-800/60 border border-gray-700/60 hover:border-indigo-600/50 focus:border-indigo-500 rounded-xl px-3.5 py-2.5 text-sm text-white placeholder-gray-600 outline-none transition resize-none"></textarea>
              </div>

              <!-- Error -->
              <div id="otc-form-error" class="hidden bg-red-900/30 border border-red-700/50 rounded-xl p-3 text-xs text-red-400 flex items-start gap-2">
                <i class="fas fa-exclamation-triangle mt-0.5 flex-shrink-0"></i>
                <span></span>
              </div>

              <!-- Submit -->
              <button id="otc-create-btn" onclick="otcCreateDeal()"
                class="w-full flex items-center justify-center gap-2 px-5 py-3 rounded-xl text-sm font-bold transition-all bg-gradient-to-r from-indigo-600 to-purple-600 hover:from-indigo-500 hover:to-purple-500 text-white shadow-lg shadow-indigo-900/30">
                <i class="fas fa-handshake mr-1"></i>Create OTC Deal
              </button>
            </div>
          </div>

          <!-- Info sidebar -->
          <div class="lg:col-span-2 space-y-4">

            <!-- How it works -->
            <div class="bg-gray-900/60 border border-gray-800/60 rounded-2xl p-5">
              <h4 class="text-white font-semibold text-sm mb-4 flex items-center gap-2">
                <i class="fas fa-route text-indigo-400"></i>How It Works
              </h4>
              <div class="space-y-3" id="otc-how-it-works">
                <!-- Rendered by JS below -->
              </div>
            </div>

            <!-- Security rules -->
            <div class="bg-gray-900/60 border border-gray-800/60 rounded-2xl p-5">
              <h4 class="text-white font-semibold text-sm mb-3 flex items-center gap-2">
                <i class="fas fa-shield-alt text-green-400"></i>Security Rules
              </h4>
              <ul class="space-y-2 text-xs text-gray-500">
                <li class="flex items-start gap-2"><i class="fas fa-lock text-green-400 mt-0.5 flex-shrink-0"></i>ReentrancyGuard on all state-changing functions</li>
                <li class="flex items-start gap-2"><i class="fas fa-coins text-teal-400 mt-0.5 flex-shrink-0"></i>SafeERC20 for all token transfers</li>
                <li class="flex items-start gap-2"><i class="fas fa-user-shield text-blue-400 mt-0.5 flex-shrink-0"></i>Dual on-chain signatures before funding allowed</li>
                <li class="flex items-start gap-2"><i class="fas fa-calendar-check text-yellow-400 mt-0.5 flex-shrink-0"></i>Release only after block.timestamp ≥ tgeTimestamp</li>
                <li class="flex items-start gap-2"><i class="fas fa-handshake text-purple-400 mt-0.5 flex-shrink-0"></i>Funded deals require dual-consent cancel</li>
                <li class="flex items-start gap-2"><i class="fas fa-ban text-red-400 mt-0.5 flex-shrink-0"></i>No double-fund or double-release possible</li>
                <li class="flex items-start gap-2"><i class="fas fa-link text-violet-400 mt-0.5 flex-shrink-0"></i>Contract hash anchors deal to on-chain escrow</li>
              </ul>
            </div>
          </div>
        </div>
      </div>

      <!-- ═══ MY CONTRACTS PANEL ═══ -->
      <div id="otc-panel-my" class="hidden">
        <div class="flex items-center justify-between mb-4">
          <h3 class="text-white font-semibold flex items-center gap-2">
            <i class="fas fa-list-alt text-indigo-400"></i>My OTC Contracts
          </h3>
          <button onclick="(function(btn){btn.disabled=true;var w=window.walletState?.address?.toLowerCase();if(w&&typeof otcSyncFromChain==='function'){otcSyncFromChain(w).finally(function(){btn.disabled=false});}else{otcRenderMyContracts();btn.disabled=false;}})(this)"
            class="flex items-center gap-1.5 text-xs px-3 py-1.5 bg-gray-800 hover:bg-gray-700 border border-gray-700 text-gray-400 hover:text-white rounded-xl transition">
            <i class="fas fa-sync text-[10px]"></i>Refresh
          </button>
        </div>
        <div id="otc-my-list">
          <div class="flex flex-col items-center gap-3 py-16 text-center text-gray-600">
            <i class="fas fa-handshake text-3xl"></i>
            <p class="text-gray-500 text-sm">No contracts yet. Create your first deal!</p>
          </div>
        </div>
      </div>

      <!-- ═══ MARKETPLACE PANEL ═══ -->
      <div id="otc-panel-market" class="hidden">
        <div class="grid grid-cols-1 lg:grid-cols-3 gap-6">

          <!-- Create Listing -->
          <div class="bg-gray-900/70 border border-gray-700/50 rounded-2xl overflow-hidden">
            <div class="flex items-center gap-3 px-5 py-4 border-b border-gray-800/60">
              <div class="w-8 h-8 rounded-lg bg-purple-900/40 border border-purple-700/30 flex items-center justify-center">
                <i class="fas fa-tag text-purple-400 text-sm"></i>
              </div>
              <div>
                <h3 class="text-white font-bold text-sm">Create Listing</h3>
                <p class="text-gray-600 text-xs">List your future token rights</p>
              </div>
            </div>
            <div class="p-4 space-y-3">
              <div>
                <label class="block text-xs text-gray-500 mb-1">Description</label>
                <textarea id="mkt-description" rows="2" placeholder="e.g. 1000 XYZ tokens from TGE vesting…"
                  class="w-full bg-gray-800/60 border border-gray-700/60 focus:border-purple-500 rounded-xl px-3 py-2 text-sm text-white placeholder-gray-600 outline-none transition resize-none"></textarea>
              </div>
              <div class="grid grid-cols-2 gap-3">
                <div>
                  <label class="block text-xs text-gray-500 mb-1">Token</label>
                  <select id="mkt-token"
                    class="w-full bg-gray-800/60 border border-gray-700/60 focus:border-purple-500 rounded-xl px-3 py-2 text-sm text-white outline-none">
                    <option value="USDC">USDC</option>
                    <option value="EURC">EURC</option>
                    <option value="ETH">ETH</option>
                    <option value="POINTS">Points/Rewards</option>
                    <option value="OTHER">Other</option>
                  </select>
                </div>
                <div>
                  <label class="block text-xs text-gray-500 mb-1">Amount</label>
                  <input id="mkt-amount" type="number" step="any" placeholder="0"
                    class="w-full bg-gray-800/60 border border-gray-700/60 focus:border-purple-500 rounded-xl px-3 py-2 text-sm text-white placeholder-gray-600 outline-none transition">
                </div>
              </div>
              <div class="grid grid-cols-2 gap-3">
                <div>
                  <label class="block text-xs text-gray-500 mb-1">Asking Price ($)</label>
                  <input id="mkt-price" type="number" step="any" placeholder="0.00"
                    class="w-full bg-gray-800/60 border border-gray-700/60 focus:border-purple-500 rounded-xl px-3 py-2 text-sm text-white placeholder-gray-600 outline-none transition">
                </div>
                <div>
                  <label class="block text-xs text-gray-500 mb-1">TGE Date <span class="text-cyan-600">(UTC)</span></label>
                  <input id="mkt-tge-date" type="date"
                    class="w-full bg-gray-800/60 border border-gray-700/60 focus:border-purple-500 rounded-xl px-3 py-2 text-sm text-white outline-none transition">
                  <span class="text-[10px] text-gray-600">Stored as UTC midnight (ISO 8601)</span>
                </div>
              </div>
              <button onclick="otcCreateListing()"
                class="w-full flex items-center justify-center gap-2 py-2.5 rounded-xl text-sm font-bold bg-gradient-to-r from-purple-600 to-indigo-600 hover:from-purple-500 hover:to-indigo-500 text-white transition shadow-md">
                <i class="fas fa-plus"></i>Create Listing
              </button>
            </div>
          </div>

          <!-- Active Listings -->
          <div class="lg:col-span-2">
            <div class="flex items-center justify-between mb-3">
              <h3 class="text-white font-semibold flex items-center gap-2">
                <i class="fas fa-store text-purple-400"></i>Active Listings
              </h3>
              <button onclick="otcRenderMarketplace()"
                class="flex items-center gap-1.5 text-xs px-3 py-1.5 bg-gray-800 hover:bg-gray-700 border border-gray-700 text-gray-400 hover:text-white rounded-xl transition">
                <i class="fas fa-sync text-[10px]"></i>Refresh
              </button>
            </div>
            <div id="otc-mkt-list">
              <div class="flex flex-col items-center gap-3 py-12 text-center text-gray-600">
                <i class="fas fa-store text-3xl"></i>
                <p class="text-gray-500 text-sm">No active listings yet.</p>
              </div>
            </div>
          </div>
        </div>
      </div>

    </div>
  </section>

</main>

<!-- OTC On-Chain Event Feed (floating) -->
<div id="otc-events-panel" class="hidden fixed bottom-4 right-4 w-80 z-40 bg-gray-900/95 border border-indigo-700/30 rounded-2xl shadow-2xl overflow-hidden">
  <div class="flex items-center justify-between px-4 py-3 border-b border-gray-800/60">
    <div class="flex items-center gap-2">
      <i class="fas fa-satellite-dish text-indigo-400 text-sm"></i>
      <span class="text-white text-xs font-semibold">On-Chain Events</span>
    </div>
    <button onclick="document.getElementById('otc-events-panel').classList.add('hidden')"
      class="text-gray-600 hover:text-gray-400 text-xs transition"><i class="fas fa-times"></i></button>
  </div>
  <div id="otc-event-feed" class="px-4 py-3 max-h-64 overflow-y-auto text-xs">
    <p class="text-gray-600 text-xs text-center py-4">No on-chain events yet.</p>
  </div>
</div>

<!-- ══════════════ SCRIPTS ══════════════ -->
<script src="/static/app.js"></script>
<script src="/static/wallet.js"></script>
<script src="/static/wallet-create.js"></script>
<script src="/static/persistence.11b9066e.js"></script>
<script src="/static/smart-autofill.js"></script>
<script src="/static/contracts.js"></script>
<script src="/static/verified-contracts.js"></script>

<!--
  OTC Scripts
  otc-escrow-abi.72e5bfc4.js  ← OTC_ESCROW_ADDRESS + getOTCEscrowContract()
  otc.f5e54315.js              ← OTC v20260410g
-->
<script src="/static/otc-escrow-abi.72e5bfc4.js"></script>
<script src="/static/otc.f5e54315.js"></script>

<script>
  // ── Tab switching ──────────────────────────────────────────────────────────
  function cttSwitchTab(tab) {
    // Update buttons
    document.querySelectorAll('.ctt-tab-btn').forEach(b => {
      b.classList.remove('active', 'active-otc');
    });
    // Hide all panels via inline style (beats any CSS specificity)
    document.querySelectorAll('.ctt-panel').forEach(p => {
      p.classList.remove('ctt-active');
      p.style.setProperty('display', 'none', 'important');
    });

    if (tab === 'contracts') {
      document.getElementById('tab-btn-contracts').classList.add('active');
      var panel = document.getElementById('ctt-panel-contracts');
      panel.classList.add('ctt-active');
      panel.style.setProperty('display', 'block', 'important');
    } else if (tab === 'otc') {
      document.getElementById('tab-btn-otc').classList.add('active-otc');
      var panel = document.getElementById('ctt-panel-otc');
      panel.classList.add('ctt-active');
      panel.style.setProperty('display', 'block', 'important');
      if (typeof otcRenderMyContracts === 'function') {
        otcRenderMyContracts();
      }
    }
  }

  // ── Render OTC How It Works ────────────────────────────────────────────────
  (function renderHowItWorks() {
    const steps = [
      ['1','Create Deal','Fill form → Contract ID + hash generated','indigo'],
      ['2','Agree Schedule','Seller confirms same TGE date & time (UTC)','yellow'],
      ['3','Sign Off-Chain','Both parties sign via EIP-191 wallet signature','purple'],
      ['4','Register On-Chain','Buyer calls createDeal() on OTCEscrow contract','violet'],
      ['5','Sign On-Chain','Buyer & seller each call signDeal() on-chain','violet'],
      ['6','Fund Escrow','Buyer approves ERC-20 + calls fundDeal() → tokens locked','teal'],
      ['7','TGE Arrives','At TGE timestamp, release becomes available on-chain','cyan'],
      ['8','Release','Anyone calls release() → tokens sent to seller','emerald'],
    ];
    const container = document.getElementById('otc-how-it-works');
    if (!container) return;
    container.innerHTML = steps.map(([n,title,desc,color]) => \`
      <div class="flex items-start gap-3">
        <div class="w-6 h-6 rounded-full bg-\${color}-900/40 border border-\${color}-700/40 flex items-center justify-center text-\${color}-400 text-[10px] font-bold flex-shrink-0 mt-0.5">\${n}</div>
        <div>
          <div class="text-white text-xs font-semibold">\${title}</div>
          <div class="text-gray-600 text-[10px]">\${desc}</div>
        </div>
      </div>
    \`).join('');
  })();

  // ── Wallet state sync (minimal shim for wallet.js compatibility) ───────────
  window.walletState = window.walletState || {
    connected: false,
    address: null,
    provider: null,
    signer: null,
    chainId: null
  };

  // ── After wallet connect: auto-fill OTC buyer field ───────────────────────
  document.addEventListener('walletConnected', function(e) {
    const addr = e.detail?.address || window.walletState?.address;
    if (!addr) return;
    const buyerInput = document.getElementById('otc-buyer');
    if (buyerInput && !buyerInput.value) buyerInput.value = addr;
    // Hide OTC wallet gate
    const gate = document.getElementById('otc-wallet-gate');
    if (gate) gate.classList.add('hidden');
    // Load contracts if on contracts tab
    if (typeof cfLoadContracts === 'function') cfLoadContracts();
  });

  // ── Wallet disconnect ──────────────────────────────────────────────────────
  document.addEventListener('walletDisconnected', function() {
    const buyerInput = document.getElementById('otc-buyer');
    if (buyerInput) buyerInput.value = '';
  });

  // ── Contract Mode UI updater ───────────────────────────────────────────────
  function cfUpdateModeUI(mode) {
    var sel = document.getElementById('cf-contract-mode');
    if (sel) sel.value = mode;

    document.querySelectorAll('.cf-mode-opt').forEach(function(el) {
      var m = el.getAttribute('data-mode');
      if (m === mode) {
        if (m === 'onchain')   { el.style.border = '1px solid rgba(55,138,221,0.5)';  el.style.background = 'rgba(55,138,221,0.18)'; }
        if (m === 'offchain')  { el.style.border = '1px solid rgba(251,191,36,0.5)';  el.style.background = 'rgba(251,191,36,0.15)'; }
        if (m === 'custodial') { el.style.border = '1px solid rgba(167,139,250,0.5)'; el.style.background = 'rgba(167,139,250,0.15)'; }
      } else {
        if (m === 'onchain')   { el.style.border = '1px solid rgba(55,138,221,0.2)';  el.style.background = 'rgba(55,138,221,0.06)'; }
        if (m === 'offchain')  { el.style.border = '1px solid rgba(251,191,36,0.2)';  el.style.background = 'rgba(251,191,36,0.06)'; }
        if (m === 'custodial') { el.style.border = '1px solid rgba(167,139,250,0.2)'; el.style.background = 'rgba(167,139,250,0.06)'; }
      }
    });

    var custodianWrap  = document.getElementById('cf-custodian-wrap');
    var custodianInput = document.getElementById('cf-custodian-addr');
    if (custodianWrap) custodianWrap.style.display = (mode === 'custodial') ? '' : 'none';
    if (mode !== 'custodial' && custodianInput) custodianInput.value = '';

    var desc = document.getElementById('cf-mode-desc');
    var btn  = document.getElementById('cf-submit-btn');
    var lbl  = document.getElementById('cf-submit-label');
    var ico  = document.getElementById('cf-submit-icon');

    if (mode === 'onchain') {
      if (desc) { desc.style.background = 'rgba(55,138,221,0.06)'; desc.style.borderColor = 'rgba(55,138,221,0.2)'; desc.style.color = '#60b4ff'; desc.innerHTML = '<i class="fas fa-info-circle mr-1"></i><strong>On-Chain Escrow:</strong> USDC locked in smart contract. Funds released via milestone approval.'; }
      if (btn)  btn.style.background = 'linear-gradient(135deg,#1565c0,#006064)';
      if (lbl)  lbl.textContent = 'Create Contract On-Chain';
      if (ico)  ico.className = 'fas fa-file-signature';
    } else if (mode === 'offchain') {
      if (desc) { desc.style.background = 'rgba(251,191,36,0.06)'; desc.style.borderColor = 'rgba(251,191,36,0.2)'; desc.style.color = '#fbbf24'; desc.innerHTML = '<i class="fas fa-info-circle mr-1"></i><strong>Off-Chain Payment:</strong> Contract record without on-chain escrow. External payment (wire, crypto). Serves as a legal record.'; }
      if (btn)  btn.style.background = 'linear-gradient(135deg,#92400e,#b45309)';
      if (lbl)  lbl.textContent = 'Create Off-Chain Contract';
      if (ico)  ico.className = 'fas fa-money-bill-wave';
    } else if (mode === 'custodial') {
      if (desc) { desc.style.background = 'rgba(167,139,250,0.06)'; desc.style.borderColor = 'rgba(167,139,250,0.2)'; desc.style.color = '#a78bfa'; desc.innerHTML = '<i class="fas fa-info-circle mr-1"></i><strong>Custodial Escrow:</strong> Funds managed by a third party. Custody reference recorded.'; }
      if (btn)  btn.style.background = 'linear-gradient(135deg,#4c1d95,#5b21b6)';
      if (lbl)  lbl.textContent = 'Create Custodial Contract';
      if (ico)  ico.className = 'fas fa-shield-alt';
    }
  }

  // ── View Mode Selector (lista direita) ────────────────────────────────────
  window._cfViewMode = 'onchain';

  function cfSetViewMode(mode) {
    window._cfViewMode = mode;

    var tabs = {
      onchain:   { el: document.getElementById('cf-view-tab-onchain'),   color: '#60b4ff', borderA: 'rgba(55,138,221,0.5)',   bgA: 'rgba(55,138,221,0.15)',   borderI: 'rgba(55,138,221,0.12)',  bgI: 'rgba(55,138,221,0.03)' },
      offchain:  { el: document.getElementById('cf-view-tab-offchain'),  color: '#fbbf24', borderA: 'rgba(251,191,36,0.5)',   bgA: 'rgba(251,191,36,0.12)',   borderI: 'rgba(251,191,36,0.12)',  bgI: 'rgba(251,191,36,0.03)' },
      custodial: { el: document.getElementById('cf-view-tab-custodial'), color: '#a78bfa', borderA: 'rgba(167,139,250,0.5)', bgA: 'rgba(167,139,250,0.12)', borderI: 'rgba(167,139,250,0.12)', bgI: 'rgba(167,139,250,0.03)' },
    };

    Object.keys(tabs).forEach(function(k) {
      var t = tabs[k];
      if (!t.el) return;
      if (k === mode) {
        t.el.style.border     = '1px solid ' + t.borderA;
        t.el.style.background = t.bgA;
        t.el.style.color      = t.color;
      } else {
        t.el.style.border     = '1px solid ' + t.borderI;
        t.el.style.background = t.bgI;
        t.el.style.color      = '#8aaac8';
      }
    });

    var iconEl  = document.getElementById('cf-list-header-icon');
    var titleEl = document.getElementById('cf-list-header-title');
    if (mode === 'onchain') {
      if (iconEl)  { iconEl.className = 'fas fa-link'; iconEl.style.color = '#60b4ff'; }
      if (titleEl) titleEl.textContent = 'On-Chain Contracts';
    } else if (mode === 'offchain') {
      if (iconEl)  { iconEl.className = 'fas fa-money-bill-wave'; iconEl.style.color = '#fbbf24'; }
      if (titleEl) titleEl.textContent = 'Off-Chain Contracts';
    } else if (mode === 'custodial') {
      if (iconEl)  { iconEl.className = 'fas fa-shield-alt'; iconEl.style.color = '#a78bfa'; }
      if (titleEl) titleEl.textContent = 'Custodial Contracts';
    }

    if (mode === 'offchain' || mode === 'custodial') {
      if (typeof cfRenderContractsByViewMode === 'function') {
        if (typeof cfLoadOffchainContracts === 'function' && typeof cfState !== 'undefined') {
          var fresh = cfLoadOffchainContracts();
          var cached = (cfState._allContracts || cfState.contracts || []).filter(function(c){ return !c._isOffchain; });
          cfState._allContracts = cached.concat(fresh);
        }
        cfRenderContractsByViewMode();
      }
      return;
    }

    if (typeof cfRenderContractsByViewMode === 'function') cfRenderContractsByViewMode();
    if (typeof cfLoadContracts === 'function') {
      var lastRefresh = (typeof cfState !== 'undefined') ? (cfState.lastRefresh || 0) : 0;
      if ((Date.now() - lastRefresh) > 30000 || lastRefresh === 0) cfLoadContracts();
    }
  }

  // ── Init ──────────────────────────────────────────────────────────────────
  document.addEventListener('DOMContentLoaded', function() {
    cfUpdateModeUI('onchain');
    cfSetViewMode('onchain');
  });
</script>
</body>
</html>`)
})

export default app
