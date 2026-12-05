'use client'

import { FormEvent, ReactNode, useEffect, useMemo, useRef, useState } from 'react'
import EmployeePortal, { type StockRequest } from './employee-portal'

export type Page = 'login' | 'signup' | 'home' | 'drinks' | 'foods' | 'cart' | 'confirmed' | 'dashboard' | 'inventory' | 'requests'
export type Product = {
  id: string
  name: string
  category: string
  medium: number
  large: number
  bestseller?: boolean
  description?: string
  food?: boolean
  spice?: number
  options?: { label: string; price: number }[]
  flavors?: string[]
  addOnType?: 'noodle' | 'breakfast'
  quantity?: number
  stockStatus?: 'in-stock' | 'low-stock' | 'out-of-stock' | 'no-available-stock'
  availableOnMenu?: boolean
  updatedAt?: string
}
type CartItem = Product & { cartId: string; size: string; quantity: number; addOns: string[]; unitPrice: number }

export const initialProducts: Product[] = [
  ...['Classic', 'Wintermelon★', 'Strawberry', 'Okinawa★', 'Hershey★', 'Salted Caramel★', 'Ube', 'Chocolate★', 'Cookies & Cream★', 'Dark Chocolate★', 'Choco Hazelnut', 'Choco Kisses', 'Choco Strawberry', 'Choco Almond', 'Mango Cheesecake★'].map((name, i) => ({
    id: `milk-${i}`, name: name.replace('★', ''), category: 'Milk Tea', medium: 29, large: 39, bestseller: name.includes('★'),
    description: 'Taiwan milk tea with chewy pearls',
  })),
  ...['Lychee', 'Green Apple', 'Blueberry'].map((name, i) => ({
    id: `fruit-${i}`, name, category: 'Fruit Tea', medium: 29, large: 39, description: 'Bright, refreshing fruit tea',
  })),
  ...[
    ['Nutella Oreo★', 89, 99], ['Hershey Oreo★', 89, 99], ['Dark Choco Nutella★', 89, 99],
    ['Oreo', 79, 89], ['Mango★', 79, 89], ['Strawberry★', 79, 89], ['Matcha★', 79, 89], ['Ube', 79, 89],
  ].map(([raw, medium, large], i) => ({
    id: `frappe-${i}`, name: String(raw).replace('★', ''), category: 'Cheesecake Frappes', medium: Number(medium), large: Number(large),
    bestseller: String(raw).includes('★'), description: 'Creamy blended frappe with cheesecake',
  })),
  ...[
    ['Pearl Milk Tea Cheesecake★', 69, 79], ['Oreo Cheesecake★', 79, 89], ['Matcha★', 79, 89], ['Red Velvet', 79, 89],
    ['Bamboo Charcoal', 79, 89], ['Dark Chocolate Nutella', 79, 89], ['Wintermelon Oreo Cheesecake', 89, 99],
    ['Hershey Oreo Cheesecake', 89, 99], ['Nutella Oreo Cheesecake', 89, 99], ['Strawberry Oreo Cheesecake', 89, 99],
  ].map(([raw, medium, large], i) => ({
    id: `premium-${i}`, name: String(raw).replace('★', ''), category: 'Premium Milk Tea', medium: Number(medium), large: Number(large),
    bestseller: String(raw).includes('★'), description: 'Premium brewed milk tea with pearls',
  })),
  ...['Classic', 'Vietnamese★', 'Caramel', 'Mocha★', 'Vanilla★', 'Hazelnut'].map((name, i) => ({
    id: `coffee-${i}`, name: name.replace('★', ''), category: 'Ice Brewed Coffee', medium: 39, large: 49,
    bestseller: name.includes('★'), description: 'Bold, smooth ice brewed coffee',
  })),
  ...['Mochaccino★', 'Caramel Macchiato★', 'Caffè Vanilla★'].map((name, i) => ({
    id: `coffee-frappe-${i}`, name: name.replace('★', ''), category: 'Coffee Frappe', medium: 79, large: 89,
    bestseller: true, description: 'Rich and creamy coffee frappe',
  })),
  ...[
    ['Ham & Cheese★', 110], ['Hawaiian', 115], ['Pepperoni★', 115], ['Vegetarian', 115],
    ['Bacon', 120], ['Beef & Mushroom★', 125], ['4-in-1★', 140], ['Overload', 149],
  ].map(([raw, price], i) => food(`pizza-${i}`, String(raw), '10" Pizza', Number(price), 'Freshly baked 10-inch pizza', 'noodle')),
  ...[
    ['Original Solo★', 45], ['Original B1T1★', 80], ['Friesdog Solo', 55], ['Friesdog B1T1★', 100],
    ['Cheesefries Solo', 65], ['Cheesefries B1T1', 120], ['Mozadog Solo★', 65], ['Mozadog B1T1★', 120],
  ].map(([raw, price], i) => food(`corndog-${i}`, String(raw), 'Korean Corndog', Number(price), 'Crispy outside, cheesy and satisfying inside')),
  ...[
    ['Carbonara Regular★', 124, 1], ['Cheesy Regular★', 124, 2], ['Buldak Regular', 119, 3],
    ['Carbonara Overload', 159, 1], ['Cheesy Overload', 159, 2], ['Buldak Overload', 149, 3],
  ].map(([raw, price, spice], i) => ({
    ...food(`samyang-${i}`, String(raw), 'Korean Samyang', Number(price), String(raw).includes('Regular') ? 'White cheesy sauce only' : 'With Spam, egg, nori & white sauce', 'noodle'),
    spice: Number(spice),
  })),
  {
    ...food('spamcit', 'Spamcit Canton', 'Spamcit Canton', 69, 'Spam, egg and nori', 'noodle'),
    options: [{ label: 'Regular', price: 69 }, { label: 'Overload', price: 99 }],
    flavors: ['Original', 'Chili Mansi', 'Extra Hot', 'Sweet & Spicy', 'Mi Goreng'],
    bestseller: true,
  },
  ...[
    ['Overload Chickfries', 159], ['MAC n Chickfries', 199], ['MAC n Cheese', 109],
  ].map(([raw, price], i) => food(`best-${i}`, String(raw), 'The Best Seller', Number(price), 'An indulgent Super Daddy signature', 'noodle')),
  ...[
    ['Caramel', 75], ['Matcha★', 79], ['Tiramisu', 79], ['Oreo Nutella★', 89],
    ['Almond Nutella', 79], ['Biscoff Cookie★', 89], ['Almond Biscoff', 79], ["S'mores★", 89],
  ].map(([raw, price], i) => food(`waffle-${i}`, String(raw), 'Waffle Midnight', Number(price), 'Warm waffle served with cream')),
  ...[
    ['Hotsilog', 79], ['Nuggetsilog', 79], ['Siomaisilog', 79], ['Longsilog', 89], ['Tocilog', 89],
    ['Spamsilog★', 89], ['Tapsilog★', 89], ['Japsilog', 89], ['ChixFillet★', 99], ['Chixpops★', 99],
    ['Hungarian', 99], ['Porkchopsilog★', 99], ['Liemposilog★', 99], ['Shawarma Rice★', 99], ['Musubi Bowl★', 109],
  ].map(([raw, price], i) => food(`breakfast-${i}`, String(raw), 'All Day Breakfast', Number(price), 'A filling rice meal served all day', 'breakfast')),
  ...['Cheesy Garlic★', 'Teriyaki', 'Honey Butter★', 'Buffalo'].map((raw, i) => food(`poprice-${i}`, raw, 'Chicken Pop Rice', 109, 'Rice bowl with 120g crispy chicken poppers', 'breakfast')),
  ...[
    ['Overload Nachos★', 149], ['Jap Sausage 10pcs', 109], ['Nuggets 10pcs', 109], ['Chicken Poppers★', 109],
  ].map(([raw, price], i) => food(`sharing-${i}`, String(raw), 'Snacks for Sharing', Number(price), 'A generous snack made for sharing')),
  ...[
    ['Hashbrown 2pcs', 89], ['Crinkle', 89], ['Criscut★', 99], ['Buffalo★', 99], ['Potato Wedges', 99],
    ['Twister★', 109], ['Sliced Mojos★', 109], ['Freedom Fries★', 109], ['Potato Chips', 109],
  ].map(([raw, price], i) => food(`krispy-${i}`, String(raw), 'Krispy Fries', Number(price), 'Golden, crispy potato goodness')),
  ...[
    ['Large', 55], ['Jumbo★', 79], ['Cheesy Fries★', 89], ['Double Beefy Fries', 149],
  ].map(([raw, price], i) => ({
    ...food(`classic-fries-${i}`, String(raw), 'Classic Fries', Number(price), 'Classic fries, hot and freshly seasoned'),
    flavors: i < 2 ? ['Cheese', 'Sour Cream', 'BBQ'] : undefined,
  })),
  ...[
    ['Hotdog', 59], ['Hungarian', 89], ['Chicken', 99],
  ].map(([raw, price], i) => food(`sandwich-${i}`, String(raw), 'Sandwich', Number(price), 'With mayo, ketchup and cheese sauce')),
  {
    ...food('churros', 'Classic Churros', 'Churros', 79, 'Golden churros with your choice of dip'),
    options: [{ label: '5pcs + 1 dip', price: 79 }, { label: '10pcs + 2 dips', price: 149 }, { label: '20pcs Mini + 2 dips', price: 159 }],
  },
  ...['Chocolate Chip', 'Red Velvet', 'Double Chocolate', 'Matcha', 'Biscoff', 'Cookie Monster'].map((name, i) => ({
    ...food(`cookie-${i}`, name, 'Cookies', 35, 'Fresh-baked chewy cookie'),
    options: [{ label: '1 piece', price: 35 }, { label: '3 pieces', price: 100 }],
  })),
  {
    ...food('nibblers', 'Cookie Nibblers', 'Cookies', 159, '20 bite-size cookies with Nutella dip'),
    options: [{ label: 'Classic', price: 159 }, { label: 'Assorted', price: 179 }],
  },
  {
    ...food('dubai-cookie', 'Dubai Chewy Cookie', 'Dubai Chewy Cookie', 89, '45g premium filled chewy cookie'),
    options: [{ label: '1 piece', price: 89 }, { label: '2 pieces', price: 175 }, { label: '4 pieces', price: 340 }],
    flavors: ['Pistachio', 'Nutella Oreo', 'Biscoff Bomb'],
  },
  {
    ...food('dubai-bites', 'Dubai Mini Bites', 'Dubai Chewy Cookie', 109, 'Bite-size premium chewy cookies'),
    options: [{ label: '5 pieces', price: 109 }, { label: '15 pieces', price: 299 }],
    flavors: ['Pistachio', 'Nutella Oreo', 'Biscoff Bomb'],
  },
  food('cookie-cake', 'Cookie Cake', 'Dubai Chewy Cookie', 1299, '12 cookies with toppers, box and candles'),
]

function food(id: string, raw: string, category: string, price: number, description: string, addOnType?: 'noodle' | 'breakfast'): Product {
  return { id, name: raw.replace('★', ''), category, medium: price, large: price, bestseller: raw.includes('★'), description, food: true, addOnType }
}

const drinkCategories = [
  { label: 'Taiwan Milk Tea', value: 'Milk Tea' },
  { label: 'Fruit Tea', value: 'Fruit Tea' },
  { label: 'Cheesecake Frappes', value: 'Cheesecake Frappes' },
  { label: 'Premium Brewed Milk Tea', value: 'Premium Milk Tea' },
  { label: 'Ice Brewed Coffee', value: 'Ice Brewed Coffee' },
  { label: 'Coffee Frappe', value: 'Coffee Frappe' },
]
const foodCategories = [
  { label: '10-inch Pizza', value: '10" Pizza' },
  { label: 'Korean Corndog', value: 'Korean Corndog' },
  { label: 'Korean Samyang', value: 'Korean Samyang' },
  { label: 'Spamcit Canton', value: 'Spamcit Canton' },
  { label: 'The Best Seller', value: 'The Best Seller' },
  { label: 'Waffle Midnight', value: 'Waffle Midnight' },
  { label: 'All Day Breakfast', value: 'All Day Breakfast' },
  { label: 'Chicken Pop Rice', value: 'Chicken Pop Rice' },
  { label: 'Snacks for Sharing', value: 'Snacks for Sharing' },
  { label: 'Krispy Fries', value: 'Krispy Fries' },
  { label: 'Classic Fries', value: 'Classic Fries' },
  { label: 'Sandwich', value: 'Sandwich' },
  { label: 'Churros', value: 'Churros' },
  { label: 'Cookies & Nibblers', value: 'Cookies' },
  { label: 'Dubai Chewy Cookie', value: 'Dubai Chewy Cookie' },
]
const milkAddOns = [['Pearl', 10], ['Nata', 15], ['Whip Cream', 20], ['Coffee Jelly', 10], ['Oreo', 15], ['Nutella', 20], ['Cheesecake', 20]] as const
const coffeeAddOns = [['Whip Cream', 20], ['Coffee Jelly', 10]] as const
const noodleAddOns = [['Egg', 15], ['Spam', 20], ['Nori 2 sheets', 10], ['Nori pack', 40], ['Jap Sausage 5pcs', 60], ['Nuggets 5pcs', 60], ['Cheese Sauce', 40], ['Extra Canton', 30], ['Poppers 80g', 60]] as const
const breakfastAddOns = [['Egg', 15], ['Hotdog', 30], ['Chix Fillet', 60], ['Jap Sausage 5pcs', 60], ['Spam', 20], ['Longgadog', 30], ['Rice', 15]] as const

function Icon({ name, size = 22 }: { name: 'cart' | 'user' | 'menu' | 'eye' | 'eyeOff' | 'close' | 'minus' | 'plus' | 'arrow' | 'cup' | 'pin' | 'clock'; size?: number }) {
  const paths: Record<string, ReactNode> = {
    cart: <><path d="M3 4h2l2.2 10.2a2 2 0 0 0 2 1.6h7.7a2 2 0 0 0 2-1.6L20 8H6"/><circle cx="10" cy="20" r="1"/><circle cx="18" cy="20" r="1"/></>,
    user: <><circle cx="12" cy="8" r="4"/><path d="M4.5 21a7.5 7.5 0 0 1 15 0"/></>,
    menu: <><path d="M4 7h16M4 12h16M4 17h16"/></>,
    eye: <><path d="M2.5 12s3.5-6 9.5-6 9.5 6 9.5 6-3.5 6-9.5 6-9.5-6-9.5-6Z"/><circle cx="12" cy="12" r="2.5"/></>,
    eyeOff: <><path d="m3 3 18 18M10.5 6.2A10 10 0 0 1 12 6c6 0 9.5 6 9.5 6a16 16 0 0 1-2.1 2.8M6.2 6.2C3.8 7.9 2.5 12 2.5 12s3.5 6 9.5 6c1 0 1.9-.2 2.7-.4"/></>,
    close: <path d="m5 5 14 14M19 5 5 19"/>,
    minus: <path d="M5 12h14"/>,
    plus: <path d="M12 5v14M5 12h14"/>,
    arrow: <path d="m5 12 14 0m-5-5 5 5-5 5"/>,
    cup: <><path d="M6 4h11l-1 16H8L6 4Z"/><path d="M5 8h13M9 4V2h5"/></>,
    pin: <><path d="M20 10c0 5-8 12-8 12S4 15 4 10a8 8 0 1 1 16 0Z"/><circle cx="12" cy="10" r="2.5"/></>,
    clock: <><circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/></>,
  }
  return <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">{paths[name]}</svg>
}

function Logo({ small = false }: { small?: boolean }) {
  return <div className={`logo ${small ? 'logo-small' : ''}`}><span className="logo-mark"><Icon name="cup" size={small ? 22 : 29}/></span><span><b>SUPER DADDY</b><small>SD CRAVINGS</small></span></div>
}

function Button({ children, onClick, type = 'button', className = '', disabled = false }: { children: ReactNode; onClick?: () => void; type?: 'button' | 'submit'; className?: string; disabled?: boolean }) {
  return <button className={`btn ${className}`} type={type} onClick={onClick} disabled={disabled}>{children}</button>
}

function Header({ page, setPage, cartCount }: { page: Page; setPage: (p: Page) => void; cartCount: number }) {
  const [mobileOpen, setMobileOpen] = useState(false)
  const [accountOpen, setAccountOpen] = useState(false)
  const go = (p: Page) => { setPage(p); setMobileOpen(false); window.scrollTo(0, 0) }
  return <header className="header">
    <button className="plain" onClick={() => go('home')} aria-label="Go home"><Logo small /></button>
    <nav className={mobileOpen ? 'nav nav-open' : 'nav'}>
      <button className={page === 'home' ? 'active' : ''} onClick={() => go('home')}>Home</button>
      <button className={page === 'drinks' ? 'active' : ''} onClick={() => go('drinks')}>Drinks</button>
      <button className={page === 'foods' ? 'active' : ''} onClick={() => go('foods')}>Foods</button>
      <button onClick={() => { go('home'); setTimeout(() => document.getElementById('branches')?.scrollIntoView({ behavior: 'smooth' }), 20) }}>Branches</button>
    </nav>
    <div className="header-actions">
      <button className="icon-button cart-button" onClick={() => go('cart')} aria-label={`Cart with ${cartCount} items`}>
        <Icon name="cart"/><span className="cart-count">{cartCount}</span>
      </button>
      <div className="account">
        <button className="icon-button" onClick={() => setAccountOpen(!accountOpen)} aria-label="Account menu"><Icon name="user"/></button>
        {accountOpen && <div className="account-menu">
          <button onClick={() => setAccountOpen(false)}>Profile</button>
          <button onClick={() => go('login')}>Log Out</button>
        </div>}
      </div>
      <button className="mobile-menu icon-button" onClick={() => setMobileOpen(!mobileOpen)} aria-label="Toggle menu"><Icon name="menu"/></button>
    </div>
  </header>
}

function AuthShell({ children, variant }: { children: ReactNode; variant: 'login' | 'signup' }) {
  return <main className="auth-page">
    <section className="auth-brand">
      <Logo />
      <div className="auth-art">
        <div className="drink-doodle"><span/><span/><span/></div>
        <p>{variant === 'login' ? 'Good drinks. Good food. Good mood.' : 'A little joy in every cup.'}</p>
      </div>
      <small>Milk tea & cravings, made for you.</small>
    </section>
    <section className="auth-panel">{children}</section>
  </main>
}

function Field({ label, type = 'text', placeholder, prefix, password }: { label: string; type?: string; placeholder: string; prefix?: string; password?: boolean }) {
  const [visible, setVisible] = useState(false)
  return <label className="field"><span>{label}</span><div className="input-wrap">{prefix && <b>{prefix}</b>}<input required type={password ? (visible ? 'text' : 'password') : type} placeholder={placeholder}/>{password && <button type="button" onClick={() => setVisible(!visible)} aria-label={visible ? 'Hide password' : 'Show password'}><Icon name={visible ? 'eyeOff' : 'eye'} size={19}/></button>}</div></label>
}

function Login({ setPage }: { setPage: (p: Page) => void }) {
  const [role, setRole] = useState<'customer' | 'employee'>('customer')
  const [employeeId, setEmployeeId] = useState('')
  const [employeePassword, setEmployeePassword] = useState('')
  const [error, setError] = useState('')
  const submit = async (e: FormEvent) => {
    e.preventDefault()
    if (role === 'customer') return setPage('home')
    setError('')
    const response = await fetch('/api/app-auth', { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ employeeId, password: employeePassword }) })
    const result = await response.json()
    if (!response.ok) return setError(result.error ?? 'Unable to log in.')
    setPage('dashboard')
  }
  return <AuthShell variant="login"><div className="auth-form"><p className="eyebrow">WELCOME BACK</p><h1>Log in to your account</h1><p className="muted">Your next favorite cup is waiting.</p>
    <div className="role-toggle"><button className={role === 'customer' ? 'selected' : ''} onClick={() => setRole('customer')}>Customer</button><button className={role === 'employee' ? 'selected' : ''} onClick={() => setRole('employee')}>Employee</button></div>
    <form onSubmit={submit}>
      {role === 'employee' ? <><label className="field"><span>Employee ID</span><div className="input-wrap"><input required value={employeeId} onChange={e => setEmployeeId(e.target.value)} placeholder="e.g. SD-1001"/></div></label><label className="field"><span>Password</span><div className="input-wrap"><input required type="password" value={employeePassword} onChange={e => setEmployeePassword(e.target.value)} placeholder="Enter your password"/></div></label></> : <><Field label="Email or mobile number" placeholder="you@example.com"/><Field label="Password" placeholder="Enter your password" password/></>}
      {error && <p className="form-error">{error}</p>}
      <div className="form-row"><label className="check"><input type="checkbox"/><span>Remember me</span></label><button type="button" className="text-link" onClick={() => alert('Password reset instructions sent.')}>Forgot password?</button></div>
      <Button type="submit" className="wide">Log In <Icon name="arrow" size={18}/></Button>
    </form>
    {role === 'customer' && <><div className="or"><span>or</span></div><Button className="wide outline" onClick={() => setPage('home')}>Continue as Guest</Button>
    <p className="auth-switch">New to Super Daddy? <button onClick={() => setPage('signup')}>Create account</button></p></>}
  </div></AuthShell>
}

function Signup({ setPage }: { setPage: (p: Page) => void }) {
  const [success, setSuccess] = useState(false)
  const submit = (e: FormEvent) => { e.preventDefault(); setSuccess(true) }
  if (success) return <AuthShell variant="signup"><div className="success-card"><div className="success-icon">✓</div><p className="eyebrow">ALL SET</p><h1>Welcome to the family!</h1><p className="muted">Your account has been created. Log in to start your order.</p><Button className="wide" onClick={() => setPage('login')}>Continue to Log In <Icon name="arrow" size={18}/></Button></div></AuthShell>
  return <AuthShell variant="signup"><div className="auth-form signup-form"><p className="eyebrow">JOIN THE FAMILY</p><h1>Create your account</h1><p className="muted">Cravings are better with company.</p>
    <form onSubmit={submit}>
      <div className="two-fields"><Field label="Full name" placeholder="Juan Dela Cruz"/><Field label="Email" type="email" placeholder="juan@example.com"/></div>
      <Field label="Mobile number" placeholder="912 345 6789" prefix="+63"/>
      <div className="two-fields"><Field label="Password" placeholder="At least 8 characters" password/><Field label="Confirm password" placeholder="Repeat password" password/></div>
      <label className="check terms"><input required type="checkbox"/><span>I agree to the <button type="button" onClick={() => alert('Terms & Conditions')}>Terms & Conditions</button> and Privacy Policy.</span></label>
      <Button type="submit" className="wide">Create Account <Icon name="arrow" size={18}/></Button>
    </form>
    <p className="auth-switch">Have an account? <button onClick={() => setPage('login')}>Log in</button></p>
  </div></AuthShell>
}

function ImagePlaceholder({ compact = false }: { compact?: boolean }) {
  return <div className={`image-placeholder ${compact ? 'compact' : ''}`}><Icon name="cup" size={compact ? 28 : 42}/><span>Product Image</span></div>
}

function ProductCard({ product, openProduct }: { product: Product; openProduct: (p: Product) => void }) {
  const [size, setSize] = useState<'M' | 'L'>('M')
  const displayPrice = product.options?.[0].price ?? product.medium
  const unavailable = product.stockStatus === 'out-of-stock' || product.stockStatus === 'no-available-stock' || product.availableOnMenu === false
  return <article className="product-card">
    <button className={`product-image-button ${unavailable ? 'unavailable' : ''}`} onClick={() => openProduct(product)} aria-label={`View ${product.name}`}><ImagePlaceholder/>{product.bestseller && <span className="badge">Best Seller</span>}{unavailable && <span className="sold-out-label">Out of Stock</span>}</button>
    <div className="product-info"><div><p className="product-category">{product.category}</p><h3>{product.name} {product.spice ? <span className="spice" aria-label={`${product.spice} chili spice level`}>{'🌶'.repeat(product.spice)}</span> : null}</h3><p className="product-description">{product.description}</p></div>
      {product.stockStatus === 'low-stock' && <span className="few-left">Only few left</span>}
      <div className="product-bottom"><div><strong>{product.options ? 'From ' : ''}₱{product.food ? displayPrice : (size === 'M' ? product.medium : product.large)}</strong>{!product.food && <div className="size-toggle" aria-label="Choose size"><button className={size === 'M' ? 'selected' : ''} onClick={() => setSize('M')}>M</button><button className={size === 'L' ? 'selected' : ''} onClick={() => setSize('L')}>L</button></div>}</div><Button disabled={unavailable} onClick={() => openProduct(product)}>{unavailable ? 'Out of Stock' : 'Add to Cart'}</Button></div>
    </div>
  </article>
}

function ProductModal({ product, onClose, onAdd }: { product: Product; onClose: () => void; onAdd: (item: Omit<CartItem, 'cartId'>) => void }) {
  const productOptions = product.options ?? (product.food ? [{ label: 'Regular', price: product.medium }] : [{ label: 'Medium', price: product.medium }, { label: 'Large', price: product.large }])
  const [size, setSize] = useState(productOptions[0].label)
  const [quantity, setQuantity] = useState(1)
  const [addOns, setAddOns] = useState<string[]>([])
  const [flavor, setFlavor] = useState(product.flavors?.[0] ?? '')
  const addOnOptions = product.addOnType === 'noodle' ? noodleAddOns : product.addOnType === 'breakfast' ? breakfastAddOns : product.food ? [] : product.category.includes('Coffee') ? coffeeAddOns : milkAddOns
  const addOnTotal = addOnOptions.filter(([n]) => addOns.includes(n)).reduce((sum, [, p]) => sum + p, 0)
  const unitPrice = (productOptions.find(o => o.label === size)?.price ?? product.medium) + addOnTotal
  const unavailable = product.stockStatus === 'out-of-stock' || product.stockStatus === 'no-available-stock' || product.availableOnMenu === false
  const toggle = (name: string) => setAddOns(a => a.includes(name) ? a.filter(x => x !== name) : [...a, name])
  return <div className="modal-backdrop" onMouseDown={onClose}><div className="product-modal" onMouseDown={e => e.stopPropagation()} role="dialog" aria-modal="true">
    <button className="modal-close icon-button" onClick={onClose} aria-label="Close"><Icon name="close"/></button>
    <div className="modal-image"><ImagePlaceholder/>{product.bestseller && <span className="badge">Best Seller</span>}</div>
    <div className="modal-content"><p className="product-category">{product.category}</p><h2>{product.name} {product.spice ? <span className="spice">{'🌶'.repeat(product.spice)}</span> : null}</h2><p className="muted">{product.description}. Prepared fresh when you order.</p>
      <div className="option-block"><div className="option-title"><b>{product.food ? 'Choose an option' : 'Choose your size'}</b><span>Required</span></div>
        <div className={`size-cards ${productOptions.length > 2 ? 'many' : ''}`}>{productOptions.map(option => <button key={option.label} className={size === option.label ? 'selected' : ''} onClick={() => setSize(option.label)}><span>{option.label}</span><b>₱{option.price}</b></button>)}</div>
      </div>
      {product.flavors && <div className="option-block"><div className="option-title"><b>Choose a flavor</b><span>Required</span></div><select className="flavor-select" value={flavor} onChange={e => setFlavor(e.target.value)}>{product.flavors.map(f => <option key={f}>{f}</option>)}</select></div>}
      {addOnOptions.length > 0 && <div className="option-block"><div className="option-title"><b>Add something extra</b><span>Optional</span></div>
        <div className="addons">{addOnOptions.map(([name, price]) => <label key={name} className={addOns.includes(name) ? 'selected' : ''}><input type="checkbox" checked={addOns.includes(name)} onChange={() => toggle(name)}/><span>{name}</span><b>+₱{price}</b></label>)}</div>
      </div>}
      <div className="modal-footer"><div className="stepper"><button onClick={() => setQuantity(Math.max(1, quantity - 1))}><Icon name="minus" size={18}/></button><b>{quantity}</b><button onClick={() => setQuantity(quantity + 1)}><Icon name="plus" size={18}/></button></div>
        <Button disabled={unavailable} className="modal-add" onClick={() => onAdd({ ...product, size, quantity, addOns: flavor ? [`Flavor: ${flavor}`, ...addOns] : addOns, unitPrice })}><span>{unavailable ? 'Out of Stock' : 'Add to Cart'}</span><b>{!unavailable && `₱${unitPrice * quantity}`}</b></Button></div>
    </div>
  </div></div>
}

function Home({ setPage, openProduct, products }: { setPage: (p: Page) => void; openProduct: (p: Product) => void; products: Product[] }) {
  const best = products.filter(p => p.bestseller).slice(0, 4)
  return <main>
    <section className="hero"><div className="hero-copy"><p className="eyebrow">MILK TEA • COFFEE • CRAVINGS</p><h1>Your everyday<br/><em>happy place.</em></h1><p>Handcrafted drinks and satisfying bites, made fresh for every kind of craving.</p><div className="hero-buttons"><Button onClick={() => setPage('drinks')}>Order Drinks <Icon name="arrow" size={18}/></Button><Button className="outline" onClick={() => setPage('foods')}>Order Foods <Icon name="arrow" size={18}/></Button></div></div>
      <div className="hero-visual"><div className="hero-circle"/><div className="hero-cup"><span className="straw"/><div className="cup-lid"/><div className="cup-body"><Logo small/><i/><i/><i/><i/><i/></div></div><span className="scribble">Sip. Smile. Repeat.</span></div>
    </section>
    <section className="section"><div className="section-heading"><div><p className="eyebrow">CUSTOMER FAVORITES</p><h2>Meet the best sellers</h2></div><button className="text-link arrow-link" onClick={() => setPage('drinks')}>Browse drinks <Icon name="arrow" size={18}/></button></div>
      <div className="product-grid home-grid">{best.map(p => <ProductCard key={p.id} product={p} openProduct={openProduct}/>)}</div>
    </section>
    <section className="branches section" id="branches"><div className="section-heading"><div><p className="eyebrow">FIND US NEAR YOU</p><h2>Drop by, Daddy's waiting.</h2></div><p className="muted branch-intro">Two neighborhood spots. Same great taste.</p></div>
      <div className="branch-grid"><div className="branch-card"><span className="branch-number">01</span><Icon name="pin" size={30}/><h3>Project 8</h3><p>Quezon City, Metro Manila</p><div className="branch-hours"><Icon name="clock" size={19}/><span><b>1:00 PM – 10:00 PM</b><small>Open Monday – Sunday</small></span></div><Button className="outline" onClick={() => alert('Opening Project 8 directions')}>Get Directions <Icon name="arrow" size={17}/></Button></div>
        <div className="branch-card dark"><span className="branch-number">02</span><Icon name="pin" size={30}/><h3>Sangandaan</h3><p>Quezon City, Metro Manila</p><div className="branch-hours"><Icon name="clock" size={19}/><span><b>11:00 AM – 9:00 PM</b><small>Open Monday – Sunday</small></span></div><Button className="cream" onClick={() => alert('Opening Sangandaan directions')}>Get Directions <Icon name="arrow" size={17}/></Button></div></div>
    </section>
  </main>
}

function Footer({ setPage }: { setPage: (p: Page) => void }) {
  return <footer><div><Logo small/><p>Milk tea, coffee & comfort food<br/>made with a whole lot of love.</p></div><div><b>EXPLORE</b><button onClick={() => setPage('home')}>Home</button><button onClick={() => setPage('drinks')}>Drinks</button><button onClick={() => setPage('foods')}>Foods</button><button onClick={() => { setPage('home'); setTimeout(() => document.getElementById('branches')?.scrollIntoView(), 20) }}>Branches</button></div><div><b>FOLLOW THE CRAVINGS</b><button onClick={() => alert('Opening Facebook')}>Facebook</button><button onClick={() => alert('Opening Instagram')}>Instagram</button></div><small>© 2025 Super Daddy • SD Cravings</small></footer>
}

function CategoryDropdown({ options, value, onChange }: { options: { label: string; value: string }[]; value: string; onChange: (value: string) => void }) {
  const [open, setOpen] = useState(false)
  const root = useRef<HTMLDivElement>(null)
  useEffect(() => {
    const close = (event: MouseEvent) => { if (!root.current?.contains(event.target as Node)) setOpen(false) }
    document.addEventListener('mousedown', close)
    return () => document.removeEventListener('mousedown', close)
  }, [])
  const selected = options.find(option => option.value === value) ?? options[0]
  return <div className={`category-dropdown ${open ? 'open' : ''}`} ref={root}>
    <button className="dropdown-trigger" onClick={() => setOpen(!open)} aria-expanded={open} aria-haspopup="listbox"><span>{selected.label}</span><i/></button>
    {open && <div className="dropdown-options" role="listbox">{options.map(option => <button key={option.value} className={option.value === value ? 'selected' : ''} role="option" aria-selected={option.value === value} onClick={() => { onChange(option.value); setOpen(false) }}>{option.label}</button>)}</div>}
  </div>
}

function MenuPage({ type, openProduct, products }: { type: 'drinks' | 'foods'; openProduct: (p: Product) => void; products: Product[] }) {
  const options = type === 'drinks' ? drinkCategories : foodCategories
  const [category, setCategory] = useState(options[0].value)
  useEffect(() => setCategory(options[0].value), [type])
  const shown = products.filter(p => p.category === category).sort((a, b) => Number(['out-of-stock', 'no-available-stock'].includes(a.stockStatus ?? '')) - Number(['out-of-stock', 'no-available-stock'].includes(b.stockStatus ?? '')))
  const label = options.find(option => option.value === category)?.label ?? options[0].label
  return <main className="menu-page"><section className="menu-heading"><p className="eyebrow">{type === 'drinks' ? 'SUPER DADDY DRINKS' : 'SD CRAVINGS'}</p><h1>{type === 'drinks' ? 'Sip into something good.' : 'Made for every craving.'}</h1><p>{type === 'drinks' ? 'Freshly made, one happy cup at a time.' : "Pick your mood. We'll make it delicious."}</p></section>
    <section className="menu-controls"><CategoryDropdown options={options} value={category} onChange={setCategory}/></section>
    <section className="menu-products"><div className="results-line"><h2>{label}</h2><span>{shown.length} items</span></div><div className="product-grid">{shown.map(p => <ProductCard key={p.id} product={p} openProduct={openProduct}/>)}</div></section>
  </main>
}

function Cart({ items, setItems, setPage }: { items: CartItem[]; setItems: (i: CartItem[]) => void; setPage: (p: Page) => void }) {
  const [branch, setBranch] = useState('Project 8')
  const [method, setMethod] = useState<'pickup' | 'delivery'>('pickup')
  const subtotal = items.reduce((sum, i) => sum + i.unitPrice * i.quantity, 0)
  const update = (id: string, delta: number) => setItems(items.map(i => i.cartId === id ? { ...i, quantity: Math.max(1, i.quantity + delta) } : i))
  return <main className="cart-page"><div className="cart-title"><p className="eyebrow">YOUR ORDER</p><h1>Almost time to sip.</h1></div>
    {items.length === 0 ? <div className="empty-cart"><Icon name="cup" size={56}/><h2>Your cart is feeling hungry.</h2><p>Add a drink or bite and come back here.</p><Button onClick={() => setPage('drinks')}>Explore Drinks <Icon name="arrow" size={18}/></Button></div> :
    <div className="cart-layout"><section className="cart-list"><div className="cart-list-head"><h2>Your items</h2><span>{items.reduce((s, i) => s + i.quantity, 0)} items</span></div>{items.map(item => <div className="cart-item" key={item.cartId}><ImagePlaceholder compact/><div className="cart-item-info"><p className="product-category">{item.category}</p><h3>{item.name}</h3><p>{item.size}{item.addOns.length ? ` • ${item.addOns.join(', ')}` : ''}</p><button className="remove" onClick={() => setItems(items.filter(i => i.cartId !== item.cartId))}>Remove</button></div><div className="cart-item-actions"><b>₱{item.unitPrice * item.quantity}</b><div className="stepper"><button onClick={() => update(item.cartId, -1)}><Icon name="minus" size={16}/></button><span>{item.quantity}</span><button onClick={() => update(item.cartId, 1)}><Icon name="plus" size={16}/></button></div></div></div>)}
      <button className="text-link back-shopping" onClick={() => setPage('drinks')}>← Continue Shopping</button></section>
      <aside className="order-summary"><h2>Order summary</h2><div className="fulfillment"><button className={method === 'pickup' ? 'selected' : ''} onClick={() => setMethod('pickup')}>Pickup</button><button className={method === 'delivery' ? 'selected' : ''} onClick={() => setMethod('delivery')}>Delivery</button></div>
        <label className="summary-field"><span>{method === 'pickup' ? 'Pickup branch' : 'Nearest branch'}</span><select value={branch} onChange={e => setBranch(e.target.value)}><option>Project 8</option><option>Sangandaan</option></select></label>
        {method === 'delivery' && <label className="summary-field"><span>Delivery address</span><input placeholder="Enter your complete address"/></label>}
        <div className="summary-row"><span>Subtotal</span><b>₱{subtotal}</b></div><div className="summary-row"><span>{method === 'pickup' ? 'Pickup fee' : 'Delivery fee'}</span><b>{method === 'pickup' ? 'FREE' : '₱49'}</b></div><div className="summary-total"><span>Total</span><strong>₱{subtotal + (method === 'delivery' ? 49 : 0)}</strong></div>
        <Button className="wide" onClick={() => { setItems([]); setPage('confirmed') }}>Checkout <Icon name="arrow" size={18}/></Button><small>By checking out, you confirm your order details.</small>
      </aside></div>}
  </main>
}

function Confirmed({ setPage }: { setPage: (p: Page) => void }) {
  return <main className="confirmed-page"><div className="confirmation"><div className="success-icon">✓</div><p className="eyebrow">ORDER CONFIRMED</p><h1>Daddy's got it!</h1><p>Your order is being prepared with care. We'll have your drinks ready before you know it.</p><div className="order-number"><span>ORDER NUMBER</span><b>SD-{Math.floor(1000 + Math.random() * 8999)}</b></div><Button onClick={() => setPage('home')}>Back to Home <Icon name="arrow" size={18}/></Button></div></main>
}

export default function App({ inventory = [] }: { inventory?: Pick<Product, 'id' | 'quantity' | 'stockStatus' | 'availableOnMenu' | 'updatedAt'>[] }) {
  const [page, setPageState] = useState<Page>('login')
  const [cart, setCart] = useState<CartItem[]>([])
  const [modalProduct, setModalProduct] = useState<Product | null>(null)
  const [toast, setToast] = useState('')
  const [requests, setRequests] = useState<StockRequest[]>([])
  const [inventoryProducts, setInventoryProducts] = useState<Product[]>(() => initialProducts.map(product => {
    const sample: Record<string, { quantity: number; stockStatus: Product['stockStatus'] }> = {
      Wintermelon: { quantity: 40, stockStatus: 'in-stock' },
      Okinawa: { quantity: 6, stockStatus: 'low-stock' },
      Matcha: product.category === 'Cheesecake Frappes' ? { quantity: 0, stockStatus: 'out-of-stock' } : { quantity: 25, stockStatus: 'in-stock' },
      'Buldak Overload': { quantity: 0, stockStatus: 'no-available-stock' },
      'Biscoff Cookie': { quantity: 0, stockStatus: 'out-of-stock' },
    }
    const state = sample[product.name] ?? { quantity: 25, stockStatus: 'in-stock' as const }
    const stored = inventory.find(item => item.id === product.id)
    return { ...product, ...state, availableOnMenu: true, updatedAt: 'Today, 9:42 AM', ...stored }
  }))
  const setPage = (p: Page) => { setPageState(p); window.scrollTo(0, 0) }
  const showToast = (message: string) => { setToast(message); window.setTimeout(() => setToast(''), 2400) }
  const cartCount = useMemo(() => cart.reduce((sum, i) => sum + i.quantity, 0), [cart])
  const addToCart = (item: Omit<CartItem, 'cartId'>) => {
    const signature = `${item.id}-${item.size}-${item.addOns.join('-')}`
    const existing = cart.find(i => i.cartId === signature)
    setCart(existing ? cart.map(i => i.cartId === signature ? { ...i, quantity: i.quantity + item.quantity } : i) : [...cart, { ...item, cartId: signature }])
    setModalProduct(null)
  }
  if (page === 'login') return <Login setPage={setPage}/>
  if (page === 'signup') return <Signup setPage={setPage}/>
  if (page === 'dashboard' || page === 'inventory' || page === 'requests') return <EmployeePortal page={page} setPage={setPage} products={inventoryProducts} setProducts={setInventoryProducts} requests={requests} setRequests={setRequests} showToast={showToast} toast={toast}/>
  return <div className="site-shell"><Header page={page} setPage={setPage} cartCount={cartCount}/>
    {page === 'home' && <Home setPage={setPage} openProduct={setModalProduct} products={inventoryProducts}/>}
    {page === 'drinks' && <MenuPage type="drinks" openProduct={setModalProduct} products={inventoryProducts}/>}
    {page === 'foods' && <MenuPage type="foods" openProduct={setModalProduct} products={inventoryProducts}/>}
    {page === 'cart' && <Cart items={cart} setItems={setCart} setPage={setPage}/>}
    {page === 'confirmed' && <Confirmed setPage={setPage}/>}
    {(page === 'home' || page === 'drinks' || page === 'foods') && <Footer setPage={setPage}/>}
    {modalProduct && <ProductModal product={modalProduct} onClose={() => setModalProduct(null)} onAdd={addToCart}/>}
    {toast && <div className="toast">{toast}</div>}
  </div>
}
