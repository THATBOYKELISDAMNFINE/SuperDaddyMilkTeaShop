'use client'

import { FormEvent, useMemo, useState } from 'react'
import type { Page, Product } from './super-daddy-app'

export type StockRequest = {
  id: string
  productId: string
  product: string
  supplies: { name: string; quantity: number }[]
  supplier: string
  date: string
  status: 'Pending' | 'Delivered' | 'No Available Stock'
}

type Props = {
  page: Page
  setPage: (page: Page) => void
  products: Product[]
  setProducts: (products: Product[]) => void
  requests: StockRequest[]
  setRequests: (requests: StockRequest[]) => void
  showToast: (message: string) => void
  toast: string
}

const drinkCategories = ['Milk Tea', 'Fruit Tea', 'Cheesecake Frappes', 'Premium Milk Tea', 'Ice Brewed Coffee', 'Coffee Frappe']
const foodCategories = ['10" Pizza', 'Korean Corndog', 'Korean Samyang', 'Spamcit Canton', 'The Best Seller', 'Waffle Midnight', 'All Day Breakfast', 'Chicken Pop Rice', 'Snacks for Sharing', 'Krispy Fries', 'Classic Fries', 'Sandwich', 'Churros', 'Cookies', 'Dubai Chewy Cookie']
const milkSupplies = ['Tea leaves', 'Milk / creamer', 'Tapioca pearls', 'Syrup / flavor powder', 'Cups & lids', 'Straws']
const pizzaSupplies = ['Dough', 'Cheese', 'Sauce', 'Toppings', 'Pizza box']
const waffleSupplies = ['Waffle mix', 'Cream', 'Sauces', 'Toppings']
const foodSupplies = ['Main ingredients', 'Seasoning', 'Sauce', 'Packaging']

function Logo() {
  return <div className="employee-logo"><span>SD</span><div><b>SUPER DADDY</b><small>INVENTORY</small></div></div>
}

function statusFor(product: Product) {
  if (product.stockStatus === 'no-available-stock') return 'No Available Stock'
  if ((product.quantity ?? 0) === 0) return 'Out of Stock'
  if ((product.quantity ?? 0) <= 10) return 'Low Stock'
  return 'In Stock'
}

function statusClass(status: string) {
  return `stock-badge ${status.toLowerCase().replaceAll(' ', '-')}`
}

function EmployeeHeader({ page, setPage }: { page: Page; setPage: (page: Page) => void }) {
  const [account, setAccount] = useState(false)
  return <header className="employee-header"><button className="plain" onClick={() => setPage('dashboard')}><Logo/></button>
    <nav>
      <button className={page === 'dashboard' ? 'active' : ''} onClick={() => setPage('dashboard')}>Dashboard</button>
      <button className={page === 'inventory' ? 'active' : ''} onClick={() => setPage('inventory')}>Inventory</button>
      <button className={page === 'requests' ? 'active' : ''} onClick={() => setPage('requests')}>Stock Requests</button>
    </nav>
    <div className="employee-actions"><button className="view-store" onClick={() => setPage('drinks')}>View Store ↗</button><div className="account"><button className="employee-avatar" onClick={() => setAccount(!account)}>JD</button>{account && <div className="account-menu"><button onClick={() => setAccount(false)}>Profile</button><button onClick={async () => { await fetch('/api/app-auth', { method: 'DELETE' }); setPage('login') }}>Log Out</button></div>}</div></div>
  </header>
}

function SummaryCard({ label, value, tone }: { label: string; value: number; tone?: string }) {
  return <article className={`summary-card ${tone ?? ''}`}><span>{label}</span><b>{value}</b><small>View details →</small></article>
}

function Dashboard({ products, requests, setPage, selectProduct }: { products: Product[]; requests: StockRequest[]; setPage: (p: Page) => void; selectProduct: (p: Product) => void }) {
  const counts = {
    inStock: products.filter(p => statusFor(p) === 'In Stock').length,
    low: products.filter(p => statusFor(p) === 'Low Stock').length,
    out: products.filter(p => ['Out of Stock', 'No Available Stock'].includes(statusFor(p))).length,
  }
  const attention = products.filter(p => statusFor(p) !== 'In Stock')
  return <main className="employee-main"><div className="employee-title"><div><p className="eyebrow">OVERVIEW</p><h1>Good morning, Jamie.</h1><p>Here’s what’s happening with your store inventory today.</p></div><button className="btn" onClick={() => setPage('inventory')}>Manage Inventory</button></div>
    <section className="summary-grid"><SummaryCard label="Total Products" value={products.length}/><SummaryCard label="In Stock" value={counts.inStock}/><SummaryCard label="Low Stock" value={counts.low} tone="warning"/><SummaryCard label="Out of Stock" value={counts.out} tone="dark"/><SummaryCard label="Pending Requests" value={requests.filter(r => r.status === 'Pending').length}/></section>
    <section className="attention-card"><div className="panel-title"><div><p className="eyebrow">ACTION NEEDED</p><h2>Needs Attention</h2></div><button onClick={() => setPage('inventory')}>View all inventory →</button></div>
      <div className="attention-list">{attention.length ? attention.map(product => <button key={product.id} onClick={() => { setPage('inventory'); selectProduct(product) }}><span className="thumb">SD</span><span><b>{product.name}</b><small>{product.category}</small></span><strong>{product.quantity ?? 0} left</strong><em className={statusClass(statusFor(product))}>{statusFor(product)}</em><i>→</i></button>) : <p className="empty-state">Everything is fully stocked.</p>}</div>
    </section>
  </main>
}

function EditModal({ product, onClose, onSave }: { product: Product; onClose: () => void; onSave: (quantity: number, reason: string, note: string) => void }) {
  const [quantity, setQuantity] = useState(product.quantity ?? 0)
  const [reason, setReason] = useState('Restock')
  const [note, setNote] = useState('')
  return <div className="modal-backdrop"><form className="inventory-modal" onSubmit={e => { e.preventDefault(); onSave(quantity, reason, note) }}><button type="button" className="panel-close" onClick={onClose}>×</button><p className="eyebrow">UPDATE INVENTORY</p><h2>Edit Stock</h2><p className="muted">{product.name}</p>
    <label>Quantity<input type="number" min="0" value={quantity} onChange={e => setQuantity(Math.max(0, Number(e.target.value)))}/></label>
    <label>Reason<select value={reason} onChange={e => setReason(e.target.value)}><option>Restock</option><option>Sold</option><option>Spoiled</option><option>Correction</option></select></label>
    <label>Note<textarea value={note} onChange={e => setNote(e.target.value)} placeholder="Add an optional note"/></label>
    <div className="modal-actions"><button type="button" className="btn outline" onClick={onClose}>Cancel</button><button className="btn" type="submit">Save Changes</button></div>
  </form></div>
}

function RequestModal({ product, onClose, onSend }: { product: Product; onClose: () => void; onSend: (request: StockRequest) => void }) {
  const names = product.category.includes('Milk') || product.category.includes('Tea') ? milkSupplies : product.category.includes('Pizza') ? pizzaSupplies : product.category.includes('Waffle') ? waffleSupplies : foodSupplies
  const [selected, setSelected] = useState<Record<string, boolean>>(Object.fromEntries(names.map(n => [n, true])))
  const [quantities, setQuantities] = useState<Record<string, number>>(Object.fromEntries(names.map(n => [n, 10])))
  const [supplier, setSupplier] = useState('Daddy’s Main Supplier')
  const [note, setNote] = useState('')
  const submit = (e: FormEvent) => {
    e.preventDefault()
    onSend({ id: `REQ-${String(Date.now()).slice(-5)}`, productId: product.id, product: product.name, supplies: names.filter(n => selected[n]).map(name => ({ name, quantity: quantities[name] })), supplier, date: new Date().toLocaleDateString('en-PH', { month: 'short', day: 'numeric', year: 'numeric' }), status: 'Pending' })
  }
  return <div className="modal-backdrop"><form className="request-modal" onSubmit={submit}><button type="button" className="panel-close" onClick={onClose}>×</button><p className="eyebrow">STOCK REQUEST</p><h2>Request Stocks – {product.name}</h2><p className="muted">Select the supplies and quantities needed for this product.</p>
    <div className="supply-list">{names.map(name => <label key={name}><input type="checkbox" checked={selected[name]} onChange={() => setSelected({ ...selected, [name]: !selected[name] })}/><span><b>{name}</b><small>Current stock: {Math.max(0, Math.floor((product.quantity ?? 0) / 2))}</small></span><input aria-label={`Request quantity for ${name}`} type="number" min="1" value={quantities[name]} onChange={e => setQuantities({ ...quantities, [name]: Number(e.target.value) })}/></label>)}</div>
    <label>Supplier<select value={supplier} onChange={e => setSupplier(e.target.value)}><option>Daddy’s Main Supplier</option><option>Metro Food Supply</option><option>QC Fresh Goods</option></select></label>
    <label>Note<textarea value={note} onChange={e => setNote(e.target.value)} placeholder="Delivery instructions or notes"/></label>
    <div className="modal-actions"><button type="button" className="btn outline" onClick={onClose}>Cancel</button><button className="btn" type="submit">Send Request</button></div>
  </form></div>
}

function Inventory({ products, setProducts, showToast, initialSelected, requestStock }: { products: Product[]; setProducts: (p: Product[]) => void; showToast: (m: string) => void; initialSelected: Product | null; requestStock: (p: Product) => void }) {
  const [tab, setTab] = useState<'drinks' | 'foods'>('drinks')
  const categories = tab === 'drinks' ? drinkCategories : foodCategories
  const [category, setCategory] = useState(categories[0])
  const [search, setSearch] = useState('')
  const [status, setStatus] = useState('All')
  const [editing, setEditing] = useState<Product | null>(null)
  const [detail, setDetail] = useState<Product | null>(initialSelected)
  const update = (product: Product, quantity: number, extras: Partial<Product> = {}) => {
    const stockStatus: Product['stockStatus'] = quantity === 0 ? 'out-of-stock' : quantity <= 10 ? 'low-stock' : 'in-stock'
    setProducts(products.map(p => p.id === product.id ? { ...p, quantity, stockStatus, updatedAt: 'Just now', ...extras } : p))
    void fetch('/api/inventory', { method: 'PATCH', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ productId: product.id, quantity, stockStatus, availableOnMenu: extras.availableOnMenu ?? product.availableOnMenu }) })
  }
  const filtered = products.filter(p => (tab === 'drinks' ? !p.food : p.food) && p.category === category && p.name.toLowerCase().includes(search.toLowerCase()) && (status === 'All' || statusFor(p) === status))
  return <main className="employee-main"><div className="employee-title"><div><p className="eyebrow">STOCK CONTROL</p><h1>Inventory</h1><p>Track quantities, menu availability and supplier stock.</p></div></div>
    <div className="inventory-tabs"><button className={tab === 'drinks' ? 'selected' : ''} onClick={() => { setTab('drinks'); setCategory(drinkCategories[0]) }}>Drinks</button><button className={tab === 'foods' ? 'selected' : ''} onClick={() => { setTab('foods'); setCategory(foodCategories[0]) }}>Foods</button></div>
    <div className="inventory-tools"><select value={category} onChange={e => setCategory(e.target.value)}>{categories.map(c => <option key={c}>{c}</option>)}</select><input value={search} onChange={e => setSearch(e.target.value)} placeholder="Search products…"/><select value={status} onChange={e => setStatus(e.target.value)}><option>All</option><option>In Stock</option><option>Low Stock</option><option>Out of Stock</option><option>No Available Stock</option></select></div>
    <section className="inventory-table"><div className="inventory-head"><span>Product</span><span>Stock quantity</span><span>Status</span><span>Available on Menu</span><span>Actions</span></div>
      {filtered.map(product => <div className="inventory-row" key={product.id}><button className="inventory-product" onClick={() => ['Out of Stock', 'No Available Stock'].includes(statusFor(product)) && setDetail(product)}><span className="thumb">SD</span><span><b>{product.name}</b><small>{product.category}</small></span></button>
        <div className="inline-quantity"><button onClick={() => update(product, Math.max(0, (product.quantity ?? 0) - 1))}>−</button><input type="number" min="0" value={product.quantity ?? 0} onChange={e => update(product, Math.max(0, Number(e.target.value)))}/><button onClick={() => update(product, (product.quantity ?? 0) + 1)}>+</button></div>
        <span><em className={statusClass(statusFor(product))}>{statusFor(product)}</em></span>
        <label className="switch"><input type="checkbox" checked={product.availableOnMenu !== false} onChange={() => { update(product, product.quantity ?? 0, { availableOnMenu: product.availableOnMenu === false }); showToast('Inventory updated') }}/><i/></label>
        <button className="edit-link" onClick={() => setEditing(product)}>Edit</button></div>)}
      {!filtered.length && <p className="empty-state">No products match these filters.</p>}
    </section>
    {editing && <EditModal product={editing} onClose={() => setEditing(null)} onSave={(quantity, _reason, _note) => { update(editing, quantity); setEditing(null); showToast('Inventory updated') }}/>}
    {detail && <div className="side-backdrop" onMouseDown={() => setDetail(null)}><aside className="stock-panel" onMouseDown={e => e.stopPropagation()}><button className="panel-close" onClick={() => setDetail(null)}>×</button><div className="panel-image">SD<br/><small>PRODUCT IMAGE</small></div><p className="eyebrow">{detail.category}</p><h2>{detail.name}</h2><div className="stock-zero"><span>Current stock</span><b>{detail.quantity ?? 0}</b></div><p className="last-updated">Last updated: {detail.updatedAt}</p><button className="btn wide" onClick={() => { setDetail(null); requestStock(detail) }}>Request Stocks</button></aside></div>}
  </main>
}

function Requests({ requests, setRequests, products, setProducts, showToast, requestAgain }: { requests: StockRequest[]; setRequests: (r: StockRequest[]) => void; products: Product[]; setProducts: (p: Product[]) => void; showToast: (m: string) => void; requestAgain: (p: Product) => void }) {
  const [confirm, setConfirm] = useState<StockRequest | null>(null)
  const delivered = (request: StockRequest) => {
    const added = request.supplies.reduce((sum, s) => sum + s.quantity, 0)
    setRequests(requests.map(r => r.id === request.id ? { ...r, status: 'Delivered' } : r))
    setProducts(products.map(p => p.id === request.productId ? { ...p, quantity: Math.max(1, added), stockStatus: 'in-stock', updatedAt: 'Just now' } : p))
    showToast('Stock marked as delivered')
  }
  return <main className="employee-main"><div className="employee-title"><div><p className="eyebrow">SUPPLY ORDERS</p><h1>Stock Requests</h1><p>Follow up on pending and unavailable supplier requests.</p></div></div>
    <section className="requests-table"><div className="request-row request-head"><span>Request ID</span><span>Product</span><span>Supplies requested</span><span>Supplier / Date</span><span>Status</span><span>Actions</span></div>
      {requests.map(request => <div className="request-row" key={request.id}><b>{request.id}</b><span>{request.product}</span><span>{request.supplies.map(s => `${s.name} (${s.quantity})`).join(', ')}</span><span>{request.supplier}<small>{request.date}</small></span><em className={statusClass(request.status)}>{request.status}</em><div className="row-actions">{request.status === 'Pending' && <><button onClick={() => delivered(request)}>Mark Delivered</button><button onClick={() => setConfirm(request)}>No Available Stock</button></>}{request.status === 'No Available Stock' && <button onClick={() => { const p = products.find(x => x.id === request.productId); if (p) requestAgain(p) }}>Request Again</button>}</div></div>)}
      {!requests.length && <p className="empty-state">No stock requests yet. Open an out-of-stock product to create one.</p>}
    </section>
    {confirm && <div className="modal-backdrop"><div className="confirm-modal"><h2>Supplier has no stock for this item?</h2><p>This will update both the request and product status.</p><div className="modal-actions"><button className="btn outline" onClick={() => setConfirm(null)}>Cancel</button><button className="btn" onClick={() => { setRequests(requests.map(r => r.id === confirm.id ? { ...r, status: 'No Available Stock' } : r)); setProducts(products.map(p => p.id === confirm.productId ? { ...p, quantity: 0, stockStatus: 'no-available-stock' } : p)); setConfirm(null); showToast('Status updated') }}>Confirm</button></div></div></div>}
  </main>
}

export default function EmployeePortal(props: Props) {
  const [selected, setSelected] = useState<Product | null>(null)
  const [requesting, setRequesting] = useState<Product | null>(null)
  const pending = useMemo(() => props.requests.filter(r => r.status === 'Pending').length, [props.requests])
  return <div className="employee-shell"><EmployeeHeader page={props.page} setPage={props.setPage}/>
    {props.page === 'dashboard' && <Dashboard products={props.products} requests={props.requests} setPage={props.setPage} selectProduct={setSelected}/>}
    {props.page === 'inventory' && <Inventory products={props.products} setProducts={props.setProducts} showToast={props.showToast} initialSelected={selected} requestStock={setRequesting}/>}
    {props.page === 'requests' && <Requests requests={props.requests} setRequests={props.setRequests} products={props.products} setProducts={props.setProducts} showToast={props.showToast} requestAgain={setRequesting}/>}
    {requesting && <RequestModal product={requesting} onClose={() => setRequesting(null)} onSend={request => { props.setRequests([...props.requests, request]); void fetch('/api/stock-requests', { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ productId: request.productId, product: request.product, supplier: request.supplier, supplies: request.supplies }) }); setRequesting(null); props.showToast('Request sent'); props.setPage('requests') }}/>}
    {props.toast && <div className="toast">{props.toast}</div>}
    <span className="pending-pill" title="Pending stock requests">{pending}</span>
  </div>
}
