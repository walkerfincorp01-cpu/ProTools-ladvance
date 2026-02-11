
import React, { useState, useMemo, useRef, useEffect } from 'react';
import { 
  Trash2, 
  Printer, 
  Plus, 
  History, 
  X, 
  ReceiptText,
  Building2,
  MapPin,
  Truck,
  Landmark
} from 'lucide-react';
import html2canvas from 'html2canvas';
import { jsPDF } from 'jspdf';

interface InvoiceItem {
  id: string;
  description: string;
  hsn: string;
  qty: number;
  rate: number;
  gst: number;
}

interface SavedInvoice {
  id: string;
  timestamp: number;
  invoiceNo: string;
  partyName: string;
  total: number;
  design: InvoiceDesign;
  data: {
    partyName: string;
    partyGST: string;
    partyPermAddr: string;
    partyShipAddr: string;
    items: InvoiceItem[];
    invoiceDate: string;
    paymentMode: string;
    lateInterest: number;
  };
}

type InvoiceDesign = 'premium' | 'classic_bw';

const InvoiceGenerator: React.FC<{ user: any; onLoginRequest: () => void }> = ({ user, onLoginRequest }) => {
  const [design, setDesign] = useState<InvoiceDesign>('premium');
  
  // Seller Data (Synced with Settings)
  const [bizProfile, setBizProfile] = useState({
    name: 'PROTOOLS SOLUTIONS',
    addr: '123 Industrial Area, Bangalore, Karnataka',
    gst: '29AAAAA0000A1Z5',
    mobile: '+91 9876543210',
    bankName: '',
    accountNo: '',
    ifsc: '',
    branch: '',
    logo: '',
    signature: ''
  });

  // Current Invoice State (Buyer Data)
  const [partyName, setPartyName] = useState('RETAIL CLIENT PRIVATE LTD');
  const [partyGST, setPartyGST] = useState('27BBBBB1111B2Z2');
  const [partyPermAddr, setPartyPermAddr] = useState('123 INDUSTRIAL AREA, BANGALORE, KARNATAKA');
  const [partyShipAddr, setPartyShipAddr] = useState('WAREHOUSE DEPT, SECTOR 5, INDUSTRIAL ESTATE, BANGALORE');
  const [invoiceNo, setInvoiceNo] = useState('INV-2022435');
  const [invoiceDate, setInvoiceDate] = useState(new Date().toISOString().split('T')[0]);
  const [paymentMode, setPaymentMode] = useState('UPI / BANK TRANSFER');
  const [lateInterest, setLateInterest] = useState(24);
  const [items, setItems] = useState<InvoiceItem[]>([
    { id: '1', description: 'Web Development Services', hsn: '9983', qty: 1, rate: 25000, gst: 18 },
  ]);

  const [history, setHistory] = useState<SavedInvoice[]>([]);
  const [isHistoryOpen, setIsHistoryOpen] = useState(false);
  const [isProcessing, setIsProcessing] = useState(false);
  const [scale, setScale] = useState(1);

  const previewRef = useRef<HTMLDivElement>(null);
  const containerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const savedProfile = localStorage.getItem('protools_biz_profile');
    if (savedProfile) {
      setBizProfile(JSON.parse(savedProfile));
    }

    const savedHistory = localStorage.getItem('invoice_history');
    if (savedHistory) setHistory(JSON.parse(savedHistory));

    const handleResize = () => {
      if (containerRef.current) {
        const containerWidth = containerRef.current.offsetWidth;
        const a4WidthPx = 794; 
        const newScale = Math.min(1, (containerWidth - 40) / a4WidthPx);
        setScale(newScale);
      }
    };
    handleResize();
    window.addEventListener('resize', handleResize);
    return () => window.removeEventListener('resize', handleResize);
  }, []);

  const totals = useMemo(() => {
    let subtotal = 0;
    let totalGst = 0;
    items.forEach(item => {
      const lineTotal = item.qty * item.rate;
      subtotal += lineTotal;
      totalGst += (lineTotal * item.gst) / 100;
    });
    return { subtotal, totalGst, grandTotal: subtotal + totalGst };
  }, [items]);

  const captureAndDownload = async () => {
    setIsProcessing(true);
    if (!previewRef.current) return;
    const element = previewRef.current;
    const originalTransform = element.style.transform;
    element.style.transform = 'none';
    const canvas = await html2canvas(element, { scale: 3, useCORS: true, backgroundColor: '#ffffff', width: 794, height: 1123 });
    element.style.transform = originalTransform;
    const imgData = canvas.toDataURL('image/jpeg', 1.0);
    const pdf = new jsPDF('p', 'mm', 'a4');
    pdf.addImage(imgData, 'JPEG', 0, 0, 210, 297);
    pdf.save(`${invoiceNo}.pdf`);
    setIsProcessing(false);

    const newRecord: SavedInvoice = {
      id: Date.now().toString(),
      timestamp: Date.now(),
      invoiceNo,
      partyName,
      total: totals.grandTotal,
      design,
      data: { partyName, partyGST, partyPermAddr, partyShipAddr, items, invoiceDate, paymentMode, lateInterest }
    };
    const updatedHistory = [newRecord, ...history.slice(0, 19)];
    setHistory(updatedHistory);
    localStorage.setItem('invoice_history', JSON.stringify(updatedHistory));
  };

  const updateItem = (id: string, field: keyof InvoiceItem, value: any) => {
    setItems(items.map(i => i.id === id ? { ...i, [field]: value } : i));
  };

  return (
    <div className="flex flex-col lg:flex-row gap-8 pb-20 relative font-sans">
      <div className="flex-grow space-y-6">
        <div className="flex justify-between items-center print:hidden">
          <button onClick={() => setIsHistoryOpen(true)} className="flex items-center gap-2 px-6 py-3 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl text-[10px] font-black uppercase tracking-widest shadow-sm hover:shadow-md transition-all">
            <History className="w-4 h-4 text-indigo-500" /> Records
          </button>
          <div className="flex gap-2">
            <div className="flex items-center gap-2 px-6 py-3 bg-blue-50 dark:bg-slate-800 border border-blue-100 dark:border-slate-700 rounded-2xl text-[10px] font-black uppercase tracking-widest text-blue-600">
               <Building2 className="w-4 h-4" /> Seller Sync Active
            </div>
            <button onClick={() => { setPartyName(''); setPartyPermAddr(''); setPartyShipAddr(''); setInvoiceNo('INV-' + Math.floor(Math.random()*900000)); setItems([{ id: Date.now().toString(), description: '', hsn: '', qty: 1, rate: 0, gst: 18 }]); }} className="flex items-center gap-2 px-6 py-3 bg-indigo-600 text-white rounded-2xl text-[10px] font-black uppercase tracking-widest shadow-xl">
              <Plus className="w-4 h-4" /> New
            </button>
          </div>
        </div>

        <div className="bg-white dark:bg-slate-900 p-8 rounded-[3rem] shadow-2xl border border-slate-100 dark:border-slate-800 print:hidden space-y-8 animate-in fade-in duration-500">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
            <div className="space-y-4">
              <label className="text-[10px] font-black uppercase tracking-[0.2em] text-indigo-500">Bill To (Buyer / Client)</label>
              <input placeholder="Client Name" value={partyName} onChange={e => setPartyName(e.target.value)} className="w-full p-4 bg-slate-50 dark:bg-slate-800 rounded-2xl border-none font-bold text-sm focus:ring-2 focus:ring-indigo-500" />
              <input placeholder="Buyer GSTIN" value={partyGST} onChange={e => setPartyGST(e.target.value)} className="w-full p-4 bg-slate-50 dark:bg-slate-800 rounded-2xl border-none text-sm" />
              
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="space-y-1">
                  <span className="text-[8px] font-black uppercase ml-1 flex items-center gap-1 opacity-50"><MapPin className="w-2.5 h-2.5" /> Billing Address</span>
                  <textarea placeholder="Buyer Permanent Address" value={partyPermAddr} onChange={e => setPartyPermAddr(e.target.value)} className="w-full p-4 bg-slate-50 dark:bg-slate-800 rounded-2xl border-none h-24 resize-none text-xs" />
                </div>
                <div className="space-y-1">
                  <span className="text-[8px] font-black uppercase ml-1 flex items-center gap-1 opacity-50"><Truck className="w-2.5 h-2.5" /> Shipping Address</span>
                  <textarea placeholder="Buyer Shipping Address" value={partyShipAddr} onChange={e => setPartyShipAddr(e.target.value)} className="w-full p-4 bg-slate-50 dark:bg-slate-800 rounded-2xl border-none h-24 resize-none text-xs" />
                </div>
              </div>
            </div>

            <div className="space-y-4">
              <label className="text-[10px] font-black uppercase tracking-[0.2em] text-indigo-500">Invoice Info</label>
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-1">
                  <span className="text-[8px] font-black uppercase ml-1 opacity-40">Inv No</span>
                  <input value={invoiceNo} onChange={e => setInvoiceNo(e.target.value)} className="w-full p-3 bg-slate-50 dark:bg-slate-800 rounded-xl border-none font-black text-sm" />
                </div>
                <div className="space-y-1">
                  <span className="text-[8px] font-black uppercase ml-1 opacity-40">Date</span>
                  <input type="date" value={invoiceDate} onChange={e => setInvoiceDate(e.target.value)} className="w-full p-3 bg-slate-50 dark:bg-slate-800 rounded-xl border-none text-sm" />
                </div>
                <div className="space-y-1">
                  <span className="text-[8px] font-black uppercase ml-1 opacity-40">Payment</span>
                  <input value={paymentMode} onChange={e => setPaymentMode(e.target.value)} className="w-full p-3 bg-slate-50 dark:bg-slate-800 rounded-xl border-none text-sm font-bold" />
                </div>
                <div className="space-y-1">
                  <span className="text-[8px] font-black uppercase ml-1 opacity-40">Late Fee%</span>
                  <input type="number" value={lateInterest} onChange={e => setLateInterest(Number(e.target.value))} className="w-full p-3 bg-slate-50 dark:bg-slate-800 rounded-xl border-none font-bold text-rose-500 text-sm" />
                </div>
              </div>
            </div>
          </div>

          <div className="pt-6 border-t border-slate-100 dark:border-slate-800">
             <div className="flex justify-between items-center mb-6">
               <h4 className="text-[10px] font-black uppercase tracking-[0.2em] text-slate-400">Items</h4>
               <button onClick={() => setItems([...items, { id: Date.now().toString(), description: '', hsn: '', qty: 1, rate: 0, gst: 18 }])} className="px-5 py-2.5 bg-slate-900 text-white rounded-xl text-[10px] font-black uppercase tracking-widest hover:bg-indigo-600 transition-all">+ Add Item</button>
             </div>
             
             <div className="space-y-3">
               {items.map(item => (
                 <div key={item.id} className="grid grid-cols-12 gap-3 items-center bg-slate-50 dark:bg-slate-900/40 p-2 rounded-2xl border dark:border-slate-800">
                   <div className="col-span-4">
                      <input placeholder="Item Desc" value={item.description} onChange={e => updateItem(item.id, 'description', e.target.value)} className="w-full p-3 bg-white dark:bg-slate-800 rounded-xl text-xs font-bold border-none" />
                   </div>
                   <div className="col-span-1">
                     <input placeholder="HSN" value={item.hsn} onChange={e => updateItem(item.id, 'hsn', e.target.value)} className="w-full p-3 bg-white dark:bg-slate-800 rounded-xl text-[10px] text-center border-none font-bold" />
                   </div>
                   <div className="col-span-1">
                     <input type="number" value={item.qty} onChange={e => updateItem(item.id, 'qty', Number(e.target.value))} className="w-full p-3 bg-white dark:bg-slate-800 rounded-xl text-xs text-center border-none font-bold" />
                   </div>
                   <div className="col-span-2">
                     <input type="number" value={item.rate} onChange={e => updateItem(item.id, 'rate', Number(e.target.value))} className="w-full p-3 bg-white dark:bg-slate-800 rounded-xl text-xs font-black text-right border-none" />
                   </div>
                   <div className="col-span-1">
                     <select value={item.gst} onChange={e => updateItem(item.id, 'gst', Number(e.target.value))} className="w-full p-3 bg-white dark:bg-slate-800 rounded-xl text-[10px] font-black border-none">
                       {[0, 5, 12, 18, 28].map(g => <option key={g} value={g}>{g}%</option>)}
                     </select>
                   </div>
                   <div className="col-span-2 text-right">
                     <p className="text-xs font-black px-2">₹{Math.round((item.qty * item.rate) * (1 + item.gst/100)).toLocaleString()}</p>
                   </div>
                   <button onClick={() => setItems(items.filter(i => i.id !== item.id))} className="col-span-1 text-rose-500 flex justify-center"><Trash2 className="w-4 h-4" /></button>
                 </div>
               ))}
             </div>
          </div>

          <div className="pt-8 border-t border-slate-100 dark:border-slate-800 flex flex-col md:flex-row justify-between items-center gap-6">
             <div className="flex gap-4">
               <div className="text-center">
                 <p className="text-[8px] font-black uppercase text-slate-400 mb-1">Subtotal</p>
                 <p className="text-sm font-black">₹{totals.subtotal.toLocaleString()}</p>
               </div>
               <div className="text-center">
                 <p className="text-[8px] font-black uppercase text-indigo-400 mb-1">Tax Total</p>
                 <p className="text-sm font-black text-indigo-600">₹{totals.totalGst.toLocaleString()}</p>
               </div>
             </div>
             <div className="flex gap-3 w-full md:w-auto">
               <button onClick={captureAndDownload} disabled={isProcessing} className="flex-1 px-8 py-4 bg-indigo-600 text-white rounded-2xl font-black text-[10px] uppercase tracking-widest shadow-xl shadow-indigo-600/20">
                 {isProcessing ? 'Processing...' : 'Download PDF'}
               </button>
               <button onClick={() => window.print()} className="px-8 py-4 bg-slate-900 text-white rounded-2xl font-black text-[10px] uppercase tracking-widest shadow-xl flex items-center gap-2">
                 <Printer className="w-4 h-4" /> Print
               </button>
             </div>
          </div>
        </div>
      </div>

      <div className="flex flex-col items-center">
        <div className="flex gap-2 mb-8 print:hidden">
          {['premium', 'classic_bw'].map(d => (
            <button key={d} onClick={() => setDesign(d as any)} className={`px-8 py-3 rounded-2xl text-[11px] font-black uppercase tracking-widest transition-all ${design === d ? 'bg-indigo-600 text-white shadow-lg' : 'bg-white dark:bg-slate-900 text-slate-400 border border-slate-100 dark:border-slate-800'}`}>
              {d === 'classic_bw' ? 'Classic' : 'Premium'}
            </button>
          ))}
        </div>

        <div ref={containerRef} className="w-full flex justify-center print:block">
          <div style={{ width: `${794 * scale}px`, height: `${1123 * scale}px`, overflow: 'hidden', position: 'relative' }} className="print:w-full print:h-auto shadow-2xl rounded-2xl bg-white">
            <div 
              ref={previewRef}
              className="bg-white text-slate-900 origin-top-left print:transform-none"
              style={{ width: '794px', height: '1123px', transform: `scale(${scale})`, padding: '60px 70px', display: 'flex', flexDirection: 'column', boxSizing: 'border-box', position: 'absolute', top: 0, left: 0 }}
            >
              {design === 'premium' ? (
                <>
                  <div className="flex justify-between items-start mb-10">
                    <div className="flex-1">
                      <div className="flex items-center gap-3 mb-4">
                        {bizProfile.logo ? (
                          <img src={bizProfile.logo} className="h-14 object-contain" />
                        ) : (
                          <div className="w-12 h-12 bg-amber-500 rounded-2xl flex items-center justify-center text-white shadow-lg shadow-amber-500/30">
                            <ReceiptText className="w-7 h-7" />
                          </div>
                        )}
                        <div>
                          <h1 className="text-2xl font-black text-[#1E293B] leading-none uppercase">{bizProfile.name}</h1>
                          <p className="text-[10px] font-black uppercase text-amber-500 mt-1 tracking-widest italic">Seller Identity</p>
                        </div>
                      </div>
                      <div className="space-y-1 text-[11px] font-bold text-slate-500 uppercase leading-relaxed max-w-[320px]">
                        <p>{bizProfile.addr}</p>
                        <p className="text-slate-900">GSTIN: {bizProfile.gst}</p>
                        <p>MOB: {bizProfile.mobile}</p>
                      </div>
                    </div>
                    <div className="text-right flex-1">
                      <h1 className="text-6xl font-black text-[#1E293B] leading-none mb-1">Invoice</h1>
                      <p className="text-[10px] font-black text-slate-400 uppercase tracking-[0.5em] mb-6">Tax Statement</p>
                      <div className="space-y-1 text-[11px] font-black uppercase">
                        <div className="flex justify-end gap-10"><span className="text-slate-400">Date</span>{new Date(invoiceDate).toLocaleDateString('en-GB')}</div>
                        <div className="flex justify-end gap-10"><span className="text-slate-400">Ref ID</span>{invoiceNo}</div>
                      </div>
                    </div>
                  </div>

                  <div className="grid grid-cols-12 gap-8 mb-10">
                    <div className="col-span-8 grid grid-cols-2 gap-4">
                      <div className="bg-slate-50 p-5 rounded-[2rem] border border-slate-100 h-full">
                        <p className="text-[9px] font-black uppercase text-indigo-500 tracking-widest mb-2 flex items-center gap-1"><MapPin className="w-2.5 h-2.5" /> Bill To:</p>
                        <p className="text-lg font-black text-[#1E293B] uppercase mb-1 leading-tight">{partyName || 'CASH CLIENT'}</p>
                        <p className="text-[10px] font-bold text-slate-500 uppercase leading-relaxed">{partyPermAddr}</p>
                        {partyGST && <p className="text-[10px] font-black text-slate-900 mt-2">GSTIN: {partyGST}</p>}
                      </div>
                      <div className="bg-slate-50 p-5 rounded-[2rem] border border-slate-100 h-full">
                        <p className="text-[9px] font-black uppercase text-amber-600 tracking-widest mb-2 flex items-center gap-1"><Truck className="w-2.5 h-2.5" /> Ship To:</p>
                        <p className="text-[10px] font-bold text-slate-500 uppercase leading-relaxed">{partyShipAddr || partyPermAddr || 'SAME AS BILLING'}</p>
                      </div>
                    </div>
                    <div className="col-span-4 flex flex-col justify-end">
                       <div className="bg-[#0F172A] p-6 text-white rounded-[2rem] text-right shadow-xl">
                         <p className="text-[9px] font-black uppercase opacity-60 mb-1">Net Payable</p>
                         <p className="text-3xl font-black uppercase">₹{Math.round(totals.grandTotal).toLocaleString()}</p>
                       </div>
                    </div>
                  </div>
                </>
              ) : (
                <>
                  <div className="border-b-4 border-slate-900 pb-8 mb-10 flex justify-between items-end">
                    <div className="flex items-center gap-5">
                      {bizProfile.logo && <img src={bizProfile.logo} className="h-20 object-contain grayscale" />}
                      <div>
                        <h1 className="text-5xl font-black uppercase tracking-tighter">INVOICE</h1>
                        <p className="text-xs font-bold uppercase tracking-widest text-slate-500">Official Payment Request</p>
                      </div>
                    </div>
                    <div className="text-right">
                      <p className="text-sm font-black uppercase">{invoiceNo}</p>
                      <p className="text-xs font-bold text-slate-500">{new Date(invoiceDate).toLocaleDateString('en-GB')}</p>
                    </div>
                  </div>

                  <div className="grid grid-cols-3 gap-10 mb-12">
                    <div className="space-y-4">
                      <p className="text-[10px] font-black uppercase border-b-2 border-slate-900 pb-1 tracking-widest">FROM (SELLER):</p>
                      <div>
                        <p className="text-base font-black uppercase leading-tight mb-1">{bizProfile.name}</p>
                        <p className="text-[10px] font-bold uppercase leading-relaxed text-slate-600">{bizProfile.addr}</p>
                        <p className="text-[10px] font-black mt-2">GSTIN: {bizProfile.gst}</p>
                        <p className="text-[10px] font-black">PH: {bizProfile.mobile}</p>
                      </div>
                    </div>
                    <div className="space-y-4">
                      <p className="text-[10px] font-black uppercase border-b-2 border-slate-900 pb-1 tracking-widest">BILL TO:</p>
                      <div>
                        <p className="text-base font-black uppercase leading-tight mb-1">{partyName || 'CASH SALE'}</p>
                        <p className="text-[10px] font-bold uppercase leading-relaxed text-slate-600">{partyPermAddr}</p>
                        <p className="text-[10px] font-black mt-2">GSTIN: {partyGST || 'N/A'}</p>
                      </div>
                    </div>
                    <div className="space-y-4">
                      <p className="text-[10px] font-black uppercase border-b-2 border-slate-900 pb-1 tracking-widest">SHIP TO:</p>
                      <div>
                        <p className="text-[10px] font-bold uppercase leading-relaxed text-slate-600">{partyShipAddr || partyPermAddr || 'AS ABOVE'}</p>
                      </div>
                    </div>
                  </div>
                </>
              )}

              <div className="flex-grow">
                <table className="w-full border-collapse">
                  <thead>
                    <tr className={`${design === 'premium' ? 'bg-[#1E293B] text-white' : 'bg-slate-100 text-slate-900 border-y-2 border-slate-900'} text-[10px] font-black uppercase tracking-widest`}>
                      <th className="p-4 w-12 text-center">SN</th>
                      <th className="p-4 text-left">Item Description</th>
                      <th className="p-4 w-16 text-center">HSN</th>
                      <th className="p-4 w-16 text-center">QTY</th>
                      <th className="p-4 w-24 text-right">Rate</th>
                      <th className="p-4 w-16 text-center">GST</th>
                      <th className="p-4 w-28 text-right">Total</th>
                    </tr>
                  </thead>
                  <tbody className={`divide-y ${design === 'premium' ? 'divide-slate-100' : 'divide-slate-200'}`}>
                    {items.map((item, idx) => (
                      <tr key={item.id} className="text-[11px] font-bold">
                        <td className="p-4 text-center text-slate-400">{idx + 1}</td>
                        <td className="p-4 text-slate-900 font-black uppercase leading-tight">{item.description}</td>
                        <td className="p-4 text-center text-slate-500">{item.hsn}</td>
                        <td className="p-4 text-center">{item.qty}</td>
                        <td className="p-4 text-right">₹{item.rate.toLocaleString()}</td>
                        <td className="p-4 text-center text-indigo-500 font-black">{item.gst}%</td>
                        <td className="p-4 text-right font-black">₹{Math.round((item.qty * item.rate) * (1 + item.gst/100)).toLocaleString()}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>

              <div className="mt-10 grid grid-cols-12 gap-10">
                <div className="col-span-7 space-y-6">
                  {bizProfile.bankName && (
                    <div className={`${design === 'premium' ? 'bg-slate-50 p-6 rounded-3xl border border-slate-100' : 'p-2 border-2 border-slate-900 rounded-lg'}`}>
                      <p className="text-[10px] font-black uppercase text-slate-400 mb-3 flex items-center gap-2">
                        <Landmark className="w-3 h-3" /> Settlement Details:
                      </p>
                      <div className="grid grid-cols-2 gap-y-2 text-[10px] font-bold uppercase">
                        <div className="text-slate-400">Bank Name</div><div className="text-slate-900">{bizProfile.bankName}</div>
                        <div className="text-slate-400">Acc No</div><div className="text-slate-900 font-black">{bizProfile.accountNo}</div>
                        <div className="text-slate-400">IFSC</div><div className="text-slate-900">{bizProfile.ifsc}</div>
                        <div className="text-slate-400">Branch</div><div className="text-slate-900">{bizProfile.branch}</div>
                      </div>
                    </div>
                  )}
                  <div>
                    <p className="text-[10px] font-black uppercase text-slate-400 mb-1">Notes / Terms:</p>
                    <p className="text-[9px] font-bold leading-relaxed text-slate-500 uppercase">1. E.&O.E. Goods once sold will not be taken back. 2. Subject to local jurisdiction. 3. Interest @{lateInterest}% will be charged if not paid on time.</p>
                  </div>
                </div>

                <div className="col-span-5 space-y-4">
                  <div className="space-y-3">
                    <div className="flex justify-between text-[11px] font-black uppercase">
                      <span className="text-slate-400">Taxable Val</span>
                      <span>₹{totals.subtotal.toLocaleString()}</span>
                    </div>
                    <div className="flex justify-between text-[11px] font-black uppercase text-indigo-600">
                      <span className="text-slate-400">GST Amt</span>
                      <span>₹{totals.totalGst.toLocaleString()}</span>
                    </div>
                    <div className={`flex justify-between items-center p-4 ${design === 'premium' ? 'bg-[#FBBF24] text-white rounded-2xl' : 'bg-slate-900 text-white rounded-lg'} transform scale-105 shadow-xl mt-4`}>
                      <span className="text-[10px] font-black uppercase opacity-70">Total</span>
                      <span className="text-2xl font-black">₹{Math.round(totals.grandTotal).toLocaleString()}</span>
                    </div>
                  </div>
                </div>
              </div>

              <div className="mt-auto flex justify-between items-end border-t border-slate-100 pt-8">
                <div className="text-center opacity-30">
                  <div className="w-24 h-24 border border-dashed border-slate-400 rounded-lg flex items-center justify-center mb-2">
                    <span className="text-[8px] font-black uppercase text-center leading-tight">Receiver's<br/>Stamp</span>
                  </div>
                </div>
                <div className="text-center">
                  <div className="relative h-20 flex flex-col items-center justify-end">
                    {bizProfile.signature && (
                      <img src={bizProfile.signature} className="absolute bottom-6 h-16 object-contain mix-blend-multiply" />
                    )}
                    <p className="text-[10px] font-black uppercase mb-4">For {bizProfile.name}</p>
                    <div className="w-40 border-t-2 border-slate-900 mx-auto"></div>
                    <p className="text-[9px] font-black uppercase mt-2 tracking-widest">Authorized Signatory</p>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      {isHistoryOpen && (
        <div className="fixed inset-0 z-[60] bg-slate-900/60 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-white dark:bg-slate-900 w-full max-w-2xl rounded-[2.5rem] shadow-2xl overflow-hidden animate-in zoom-in-95">
            <div className="p-8 border-b border-slate-100 dark:border-slate-800 flex justify-between items-center">
              <h3 className="text-lg font-black uppercase tracking-widest text-slate-800 dark:text-white">Past Records</h3>
              <button onClick={() => setIsHistoryOpen(false)} className="p-2 bg-slate-100 dark:bg-slate-800 rounded-xl hover:text-rose-500 transition-colors">
                <X className="w-5 h-5" />
              </button>
            </div>
            <div className="p-8 max-h-[60vh] overflow-y-auto custom-scrollbar space-y-4">
              {history.length === 0 ? (
                <div className="text-center py-20 text-slate-400 uppercase font-black tracking-widest">No Invoices Found</div>
              ) : (
                history.map(record => (
                  <div key={record.id} className="flex items-center justify-between p-4 bg-slate-50 dark:bg-slate-800 rounded-2xl border dark:border-slate-700 hover:border-indigo-500 transition-all">
                    <div className="flex items-center gap-4">
                       <div className="w-10 h-10 bg-indigo-50 dark:bg-indigo-900/40 rounded-xl flex items-center justify-center text-indigo-600"><ReceiptText className="w-5 h-5" /></div>
                       <div>
                         <p className="text-xs font-black uppercase">{record.invoiceNo}</p>
                         <p className="text-[9px] font-bold text-slate-400 uppercase">{record.partyName}</p>
                       </div>
                    </div>
                    <div className="flex items-center gap-4">
                       <p className="text-sm font-black">₹{Math.round(record.total).toLocaleString()}</p>
                    </div>
                  </div>
                ))
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default InvoiceGenerator;
