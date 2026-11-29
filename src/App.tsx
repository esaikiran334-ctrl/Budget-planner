import { useEffect, useMemo, useState, type FormEvent, type ReactNode } from 'react'
import { Link, Navigate, NavLink, Route, Routes, useLocation } from 'react-router-dom'
import {
  ArrowDownRight, ArrowRight, ArrowUpRight, Bell, BookOpen, Check, CircleHelp,
  CreditCard, Home, IndianRupee, LayoutDashboard, Lightbulb, Menu, Pencil, Plus, Search, UsersRound,
  Utensils,
  ShieldCheck, Sparkles, Target, Trash2, TrendingUp, Wallet, X,
} from 'lucide-react'
import {
  Bar, BarChart, CartesianGrid, Cell, Pie, PieChart, ResponsiveContainer,
  Tooltip, XAxis, YAxis,
} from 'recharts'
import { initialData } from './data'
import { categories, categoryGroup, type AppData, type Expense } from './types'
import { formatDate, formatMoney, I18nProvider, localeByLanguage, useI18n, type Language } from './i18n'
import type { TranslationKey } from './i18n/en'

const STORAGE_KEY = 'smart-budget-planner-public-v1'
const LEGACY_STORAGE_KEY = 'kindred-budget-planner-v1'
const COLORS = ['#176B50', '#FFB36B', '#42B883', '#78A9D1', '#9BCDB4', '#E6C69F', '#A8C9E2', '#66A887']
const categoryTranslationKeys: Record<string, TranslationKey> = {
  Needs: 'needsCategory',
  Wants: 'wantsCategory',
  Savings: 'savingsCategory',
  'House rent': 'houseRent',
  Groceries: 'groceries',
  'Electricity bills': 'electricityBills',
  'Water bills': 'waterBills',
  Transportation: 'transportation',
  Healthcare: 'healthcare',
  Education: 'educationCategory',
  'Essential household expenses': 'householdEssentials',
  Shopping: 'shopping',
  Entertainment: 'entertainment',
  Restaurants: 'restaurants',
  Travel: 'travel',
  'Personal expenses': 'personalExpenses',
  Subscriptions: 'subscriptions',
  'Emergency fund': 'emergencyFund',
  'Monthly savings': 'monthlySavings',
  'Future education': 'futureEducation',
  'Retirement savings': 'retirementSavings',
  Investments: 'investments',
  'Debt repayment': 'debtRepayment',
}
const sampleExpenseTitleKeys: Record<string, TranslationKey> = {
  'Monthly rent': 'monthlyRent',
  'Weekly groceries': 'weeklyGroceries',
  'Electricity bill': 'electricityBill',
  'Metro pass': 'metroPass',
  'Dinner with friends': 'dinnerWithFriends',
  Pharmacy: 'pharmacy',
  'Music subscription': 'musicSubscription',
  'Weekend shopping': 'weekendShopping',
  'Water bill': 'waterBill',
}

function translatedCategory(category: string, t: Context['t']) {
  const key = categoryTranslationKeys[category]
  return key ? t(key) : category
}

function translatedExpenseTitle(title: string, t: Context['t']) {
  const key = sampleExpenseTitleKeys[title]
  return key ? t(key) : title
}

function formatCompact(value: number, language: Language) {
  return new Intl.NumberFormat(localeByLanguage[language], { notation: 'compact', maximumFractionDigits: 0 }).format(value)
}

function useBudgetData() {
  const [data, setData] = useState<AppData>(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEY) ?? localStorage.getItem(LEGACY_STORAGE_KEY)
      if (!saved) return initialData
      const parsed = JSON.parse(saved) as Partial<AppData>
      return {
        ...initialData,
        ...parsed,
        preferences: { ...initialData.preferences, ...parsed.preferences },
        expenses: parsed.expenses ?? initialData.expenses,
      }
    } catch (error) {
      console.error('Unable to load saved budget data.', error)
      return initialData
    }
  })
  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(data))
      localStorage.removeItem(LEGACY_STORAGE_KEY)
    } catch (error) {
      console.error('Unable to save budget data.', error)
    }
  }, [data])
  return [data, setData] as const
}

function currentMonthExpenses(expenses: Expense[]) {
  const now = new Date()
  return expenses.filter((item) => {
    const date = new Date(`${item.date}T00:00:00`)
    return date.getMonth() === now.getMonth() && date.getFullYear() === now.getFullYear()
  })
}

function App() {
  return <I18nProvider><AppShell /></I18nProvider>
}

function AppShell() {
  const [data, setData] = useBudgetData()
  const [menuOpen, setMenuOpen] = useState(false)
  const [notificationsOpen, setNotificationsOpen] = useState(false)
  const { language, setLanguage, t } = useI18n()
  const location = useLocation()
  const monthExpenses = currentMonthExpenses(data.expenses)
  const spend = monthExpenses.reduce((sum, item) => sum + item.amount, 0)
  const needsBudget = data.preferences.income * data.preferences.needs / 100
  const wantsBudget = data.preferences.income * data.preferences.wants / 100
  const savingsBudget = data.preferences.income * data.preferences.savings / 100
  const pageTitle = navItems.find((item) => item.path === location.pathname)?.label ?? 'dashboard'
  const ctx = { data, setData, monthExpenses, spend, needsBudget, wantsBudget, savingsBudget, language, t }

  return (
    <div className="app-shell">
      {menuOpen && <button className="mobile-backdrop" aria-label={t('closeNavigation')} onClick={() => setMenuOpen(false)} />}
      <aside className={`sidebar ${menuOpen ? 'sidebar-open' : ''}`}>
        <Link className="brand" to="/" onClick={() => setMenuOpen(false)}>
          <span className="brand-mark"><Wallet size={19} strokeWidth={2.2} /><i>₹</i></span>
          <span className="brand-name">{t('siteName')}<em>{t('tagline')}</em></span>
        </Link>
        <div className="side-label">{t('yourSpaceLabel')}</div>
        <nav className="side-nav">
          {navItems.map(({ path, label, icon: Icon }) => (
            <NavLink key={path} to={path} end={path === '/'} onClick={() => setMenuOpen(false)} className={({ isActive }) => `nav-link ${isActive ? 'active' : ''}`}>
              <Icon size={18} strokeWidth={1.8} /><span>{t(label)}</span>
              {label === 'budgetPlanner' && <span className="nav-badge">50/30/20</span>}
            </NavLink>
          ))}
        </nav>
        <div className="sidebar-bottom">
          <div className="help-card"><span className="help-icon"><CircleHelp size={17} /></span><strong>{t('needHelp')}</strong><p>{t('smallSteps')}</p><Link to="/education">{t('exploreMoneyBasics')} <ArrowRight size={13} /></Link></div>
        </div>
      </aside>
      <main className="main-area">
        <header className="topbar">
          <button className="icon-btn menu-toggle" aria-label={t('openNavigation')} onClick={() => setMenuOpen(true)}><Menu size={20} /></button>
          <div className="breadcrumb">{t('yourSpace')} <span>/</span> <strong>{t(pageTitle)}</strong></div>
          <div className="top-actions">
            <div className="month-pill"><span className="green-dot" /> {formatDate(new Date(), language, { month: 'long', year: 'numeric' })}</div>
            <label className="locale-select" title={t('language')}><span aria-hidden="true">🌐</span><select aria-label={t('language')} value={language} onChange={(event) => { const selected = event.currentTarget.value; if (selected === 'en' || selected === 'kn' || selected === 'hi') setLanguage(selected) }}><option value="en">English 🇬🇧</option><option value="kn">ಕನ್ನಡ 🇮🇳</option><option value="hi">हिंदी 🇮🇳</option></select></label>
            <label className="locale-select currency-select" title={t('displayCurrency')}><IndianRupee size={15} /><select aria-label={t('displayCurrency')} value={data.preferences.currency} onChange={(event) => setData((current) => ({ ...current, preferences: { ...current.preferences, currency: event.target.value } }))}><option value="INR">{t('indianRupee')} (₹)</option><option value="USD">{t('usDollar')} ($)</option><option value="EUR">{t('euro')} (€)</option><option value="GBP">{t('britishPound')} (£)</option><option value="CAD">{t('canadianDollar')} ($)</option><option value="AUD">{t('australianDollar')} ($)</option><option value="JPY">{t('japaneseYen')} (¥)</option></select></label>
            <div className="notification-wrap"><button className="icon-btn notification-btn" aria-label={t('notifications')} aria-expanded={notificationsOpen} onClick={() => setNotificationsOpen((open) => !open)}><Bell size={18} /><i /></button>{notificationsOpen && <div className="notification-popover" role="status"><strong>{t('notificationTitle')}</strong><p>{t('notificationText')}</p><Link to="/dashboard" onClick={() => setNotificationsOpen(false)}>{t('viewDashboard')} <ArrowRight size={13} /></Link></div>}</div>
          </div>
        </header>
        <div className="page-content">
          <Routes>
            <Route path="/" element={<HomePage ctx={ctx} />} />
            <Route path="/dashboard" element={<Dashboard ctx={ctx} />} />
            <Route path="/planner" element={<Planner ctx={ctx} />} />
            <Route path="/expenses" element={<Expenses ctx={ctx} />} />
            <Route path="/education" element={<Education ctx={ctx} />} />
            <Route path="*" element={<Navigate to="/" replace />} />
          </Routes>
          <footer className="footer-note"><ShieldCheck size={14} /> {t('siteName')} <span>·</span> {t('tagline')} <span>·</span> {t('footerText')}</footer>
        </div>
      </main>
    </div>
  )
}

const navItems = [
  { path: '/', label: 'home', icon: Home },
  { path: '/dashboard', label: 'dashboard', icon: LayoutDashboard },
  { path: '/planner', label: 'budgetPlanner', icon: Wallet },
  { path: '/expenses', label: 'expenseTracker', icon: CreditCard },
  { path: '/education', label: 'moneyBasics', icon: BookOpen },
] as const

type Context = {
  data: AppData
  setData: React.Dispatch<React.SetStateAction<AppData>>
  monthExpenses: Expense[]
  spend: number
  needsBudget: number
  wantsBudget: number
  savingsBudget: number
  language: Language
  t: (key: TranslationKey, values?: Record<string, string | number>) => string
}

function PageIntro({ eyebrow, title, description, action }: { eyebrow: string; title: string; description: string; action?: ReactNode }) {
  return <div className="page-intro"><div><div className="eyebrow">{eyebrow}</div><h1>{title}</h1><p>{description}</p></div>{action}</div>
}

function Card({ children, className = '', id }: { children: ReactNode; className?: string; id?: string }) {
  return <section id={id} className={`card ${className}`}>{children}</section>
}

function StatCard({ label, value, note, icon: Icon, tone = 'sage', trend, warning = false }: { label: string; value: string; note: string; icon: typeof Wallet; tone?: string; trend?: 'up' | 'down'; warning?: boolean }) {
  return <Card className="stat-card"><div className="stat-head"><span>{label}</span><span className={`stat-icon ${tone}`}><Icon size={18} /></span></div><strong key={value} className="stat-value">{value}</strong><div className={`stat-foot ${warning ? 'warning' : ''}`} role={warning ? 'alert' : undefined}>{trend && <span className={`trend ${trend}`}>{trend === 'up' ? <ArrowUpRight size={14} /> : <ArrowDownRight size={14} />}</span>}{note}</div></Card>
}

function HomePage({ ctx }: { ctx: Context }) {
  const { t, language } = ctx
  return <>
    <div className="home-hero redesign-hero">
      <div className="hero-copy">
        <div className="hero-kicker"><span className="hero-spark">✳</span> {t('smartMoneyEveryday')}</div>
        <h1>{t('homeTitle')}</h1>
        <p>{t('homeDescription')}</p>
        <div className="hero-actions"><Link className="button primary" to="/planner"><Wallet size={17} /> {t('planMyBudget')} <ArrowRight size={15} /></Link><Link className="button hero-outline" to="/expenses">{t('trackMyExpenses')}</Link></div>
        <div className="hero-footnote"><ShieldCheck size={15} /> {t('confidenceMonth')}</div>
        <div className="hero-greeting">{t('welcomeBack', { name: ctx.data.preferences.name })} <span>·</span> {t('yourMonthlyIncome')} <strong>{formatMoney(ctx.data.preferences.income, ctx.data.preferences.currency, language)}</strong></div>
      </div>
      <div className="hero-art finance-art" role="img" aria-label={t('heroIllustration')}>
        <div className="art-glow" /><div className="art-grid" />
        <div className="finance-coin coin-one"><IndianRupee size={19} /></div><div className="finance-coin coin-two">₹</div><div className="finance-coin coin-three">₹</div>
        <div className="growth-card"><span>{t('monthlyProgress')}</span><div className="growth-bars"><i /><i /><i /><i /><i /><i /></div><div className="growth-label"><span>{t('steadySteps')}</span><TrendingUp size={16} /></div></div>
        <div className="wallet-illustration"><div className="wallet-flap"><span><IndianRupee size={22} /></span></div><div className="wallet-pocket"><span>{t('smartSavings')}</span><strong>{t('futureInProgress')}</strong><i><Wallet size={15} /> {t('yourMoneyYourPlan')}</i></div></div>
        <div className="art-sparkle sparkle-one">✦</div><div className="art-sparkle sparkle-two">✳</div>
      </div>
    </div>
    <div className="section-heading home-section"><div><div className="eyebrow">{t('getStartedEyebrow')}</div><h2>{t('homeFeatureHeading')}</h2></div><span className="home-section-note">{t('homeFeatureNote')}</span></div>
    <div className="feature-grid">{[
      { title: 'featureTrackTitle', text: 'featureTrackText', icon: CreditCard, path: '/expenses', color: 'feature-peach' },
      { title: 'featureBudgetTitle', text: 'featureBudgetText', icon: Wallet, path: '/planner', color: 'feature-sage' },
    ].map(({ title, text, icon: Icon, path, color }) => <Link className="feature-card" to={path} key={title}><span className={`feature-icon ${color}`}><Icon size={19} /></span><h3>{t(title as TranslationKey)}</h3><p>{t(text as TranslationKey)}</p><span className="feature-link">{t('explore')} <ArrowRight size={14} /></span></Link>)}</div>
    <div className="home-bottom"><div><span className="tiny-sun">✳</span><strong>{t('goodHabitTitle')}</strong><span>{t('goodHabitText')}</span></div><Link to="/education">{t('exploreMoneyBasics')} <ArrowRight size={15} /></Link></div>
  </>
}

function Dashboard({ ctx }: { ctx: Context }) {
  const { data, spend, monthExpenses, needsBudget, wantsBudget, savingsBudget } = ctx
  const { t, language } = ctx
  const groups = [
    { name: 'needs' as TranslationKey, budget: needsBudget, spent: monthExpenses.filter((e) => categoryGroup(e.category) === 'Needs').reduce((s, e) => s + e.amount, 0), color: '#176B50' },
    { name: 'wants' as TranslationKey, budget: wantsBudget, spent: monthExpenses.filter((e) => categoryGroup(e.category) === 'Wants').reduce((s, e) => s + e.amount, 0), color: '#FFB36B' },
    { name: 'savings' as TranslationKey, budget: savingsBudget, spent: monthExpenses.filter((e) => categoryGroup(e.category) === 'Savings').reduce((s, e) => s + e.amount, 0), color: '#42B883' },
  ]
  const savingsSpent = groups[2].spent
  const savingsProgress = savingsBudget ? Math.min(100, Math.round(savingsSpent / savingsBudget * 100)) : 0
  const categoryData = monthExpenses.reduce<{ name: string; value: number }[]>((acc, item) => {
    const current = acc.find((row) => row.name === item.category)
    if (current) current.value += item.amount
    else acc.push({ name: item.category, value: item.amount })
    return acc
  }, []).sort((a, b) => b.value - a.value).slice(0, 6)
  const displayCategoryData = categoryData.map((item) => ({ ...item, name: translatedCategory(item.name, t) }))
  const remaining = data.preferences.income - spend - savingsBudget
  const utilization = data.preferences.income ? Math.min(100, Math.round(spend / data.preferences.income * 100)) : 0
  return <>
    <PageIntro eyebrow={t('dashboardEyebrow')} title={t('dashboard')} description={`${t('welcomeBack', { name: data.preferences.name })}. ${t('dashboardDescription')}`} action={<Link className="button secondary" to="/expenses">{t('viewExpenses')} <ArrowRight size={15} /></Link>} />
    <div className="stats-grid">
      <StatCard label={t('monthlyIncome')} value={formatMoney(data.preferences.income, data.preferences.currency, language)} note={t('plannedIncome')} icon={Wallet} />
      <StatCard label={t('totalExpenses')} value={formatMoney(spend, data.preferences.currency, language)} note={t('transactionsThisMonth', { count: monthExpenses.length })} icon={CreditCard} tone="peach" />
      <StatCard label={t('monthlySavings')} value={formatMoney(savingsBudget, data.preferences.currency, language)} note={t('monthlySavingsPlanNote')} icon={Target} tone="blue" trend="up" />
      <StatCard label={t('remainingBalance')} value={formatMoney(remaining, data.preferences.currency, language)} note={remaining >= 0 ? t('remainingAfterExpensesAndSavings') : t('expensesAndSavingsExceedIncome')} icon={TrendingUp} tone="cream" warning={remaining < 0} />
    </div>
    <div className="dashboard-grid">
      <Card className="overview-card"><div className="card-title-row"><div><h3>{t('spendingOverview')}</h3><p>{t('budgetThoughtfullyDivided')}</p></div><Link className="text-link" to="/planner">{t('adjustBudget')} <ArrowRight size={14} /></Link></div>
        <div className="utilization"><div><span>{t('monthlyBudgetUsed')}</span><strong>{utilization}%</strong></div><div className="progress-track"><span style={{ width: `${utilization}%` }} /></div><small>{t('spentOfBudget', { spent: formatMoney(spend, data.preferences.currency, language), budget: formatMoney(data.preferences.income, data.preferences.currency, language) })}</small></div>
        <div className="group-list">{groups.map((group) => <div className="group-row" key={group.name}><span className="group-dot" style={{ background: group.color }} /><div className="group-info"><strong>{t(group.name)}</strong><small>{t('spentOf', { spent: formatMoney(group.spent, data.preferences.currency, language), budget: formatMoney(group.budget, data.preferences.currency, language) })}</small></div><span className="group-value">{group.budget ? Math.round(group.spent / group.budget * 100) : 0}%</span><span className="mini-track"><i style={{ width: `${Math.min(100, group.budget ? group.spent / group.budget * 100 : 0)}%`, background: group.color }} /></span></div>)}</div>
      </Card>
      <Card className="chart-card"><div className="card-title-row"><div><h3>{t('spendingByCategory')}</h3><p>{t('monthSnapshot')}</p></div><Link className="round-link" to="/expenses" aria-label={t('viewExpenses')}><ArrowRight size={15} /></Link></div>
        {categoryData.length ? <div className="pie-wrap"><div className="pie-chart"><ResponsiveContainer width="100%" height="100%"><PieChart><Pie data={displayCategoryData} dataKey="value" nameKey="name" innerRadius={58} outerRadius={82} paddingAngle={3} stroke="none" animationDuration={850}>{displayCategoryData.map((_, i) => <Cell key={i} fill={COLORS[i % COLORS.length]} />)}</Pie><Tooltip formatter={(value) => formatMoney(Number(value), data.preferences.currency, language)} /></PieChart></ResponsiveContainer><div className="pie-center"><strong>{formatMoney(spend, data.preferences.currency, language)}</strong><span>{t('totalSpent')}</span></div></div><div className="chart-legend">{displayCategoryData.slice(0, 5).map((item, i) => <div key={item.name}><i style={{ background: COLORS[i % COLORS.length] }} /><span>{item.name}</span><strong>{Math.round(item.value / (spend || 1) * 100)}%</strong></div>)}</div></div> : <EmptyState text={t('addSomeExpensesChart')} link="/expenses" label={t('addExpense')} />}
      </Card>
    </div>
    <div className="dashboard-chart-grid">
      <Card className="dashboard-plot-card"><div className="card-title-row"><div><h3>{t('monthlySpending')}</h3><p>{t('weeklySpendingDescription')}</p></div><span className="chart-caption">{t('thisMonth')}</span></div><div className="dashboard-plot"><ResponsiveContainer width="100%" height="100%"><BarChart data={weeklySpending(monthExpenses, t)} margin={{ top: 16, right: 8, left: -18, bottom: 0 }}><CartesianGrid stroke="#e8f0eb" strokeDasharray="3 4" vertical={false} /><XAxis dataKey="week" axisLine={false} tickLine={false} tick={{ fill: '#77877d', fontSize: 11 }} /><YAxis axisLine={false} tickLine={false} tick={{ fill: '#9aa79e', fontSize: 10 }} tickFormatter={(value) => formatCompact(value, language)} /><Tooltip formatter={(value) => formatMoney(Number(value), data.preferences.currency, language)} /><Bar dataKey="spending" name={t('spending')} fill="#42B883" radius={[6, 6, 0, 0]} maxBarSize={38} animationDuration={750} /></BarChart></ResponsiveContainer></div></Card>
      <Card className="dashboard-plot-card"><div className="card-title-row"><div><h3>{t('incomeVsExpenses')}</h3><p>{t('compareIncomeAndSpending')}</p></div><span className="chart-caption">{t('monthly')}</span></div><div className="dashboard-plot"><ResponsiveContainer width="100%" height="100%"><BarChart data={[{ month: t('thisMonth'), Income: data.preferences.income, Expenses: spend }]} margin={{ top: 16, right: 8, left: -18, bottom: 0 }}><CartesianGrid stroke="#e8f0eb" strokeDasharray="3 4" vertical={false} /><XAxis dataKey="month" axisLine={false} tickLine={false} tick={{ fill: '#77877d', fontSize: 11 }} /><YAxis axisLine={false} tickLine={false} tick={{ fill: '#9aa79e', fontSize: 10 }} tickFormatter={(value) => formatCompact(value, language)} /><Tooltip formatter={(value) => formatMoney(Number(value), data.preferences.currency, language)} /><Bar dataKey="Income" name={t('income')} fill="#176B50" radius={[6, 6, 0, 0]} maxBarSize={44} animationDuration={750} /><Bar dataKey="Expenses" name={t('expenses')} fill="#FFB36B" radius={[6, 6, 0, 0]} maxBarSize={44} animationDuration={850} /></BarChart></ResponsiveContainer></div><div className="chart-keys"><span><i className="key-income" /> {t('income')}</span><span><i className="key-expenses" /> {t('expenses')}</span></div></Card>
      <Card className="dashboard-plot-card savings-plot-card"><div className="card-title-row"><div><h3>{t('savingsProgress')}</h3><p>{t('monthlySavingsProgressDescription')}</p></div><span className="chart-caption">{t('monthly')}</span></div><div className="savings-plan-progress"><div><span>{t('spentOf', { spent: formatMoney(savingsSpent, data.preferences.currency, language), budget: formatMoney(savingsBudget, data.preferences.currency, language) })}</span><strong>{savingsProgress}%</strong></div><div className="progress-track"><span style={{ width: `${savingsProgress}%` }} /></div></div><Link className="text-link" to="/planner">{t('adjustBudget')} <ArrowRight size={14} /></Link></Card>
    </div>
    <div className="dashboard-grid lower-grid"><Card><div className="card-title-row"><div><h3>{t('recentActivity')}</h3><p>{t('latestMoneyMoments')}</p></div><Link className="text-link" to="/expenses">{t('seeAll')} <ArrowRight size={14} /></Link></div><div className="recent-list">{[...monthExpenses].sort((a, b) => b.date.localeCompare(a.date)).slice(0, 4).map((expense) => <ExpenseRow key={expense.id} expense={expense} currency={data.preferences.currency} language={language} t={t} />)}{!monthExpenses.length && <EmptyState text={t('noExpensesYet')} link="/expenses" label={t('addExpense')} />}</div></Card><InsightCard ctx={ctx} /></div>
  </>
}

function weeklySpending(expenses: Expense[], t: Context['t']) {
  return Array.from({ length: 5 }, (_, index) => {
    const startDay = index * 7 + 1
    const endDay = startDay + 6
    const amount = expenses.reduce((sum, expense) => {
      const day = new Date(`${expense.date}T00:00:00`).getDate()
      return day >= startDay && day <= endDay ? sum + expense.amount : sum
    }, 0)
    return { week: t('weekNumber', { number: index + 1 }), spending: amount }
  })
}

function ExpenseRow({ expense, currency, language, t }: { expense: Expense; currency: string; language: Language; t: Context['t'] }) {
  const categoryName = translatedCategory(expense.category, t)
  const initials = categoryName.split(' ').map((word) => word[0]).slice(0, 2).join('')
  return <div className="expense-row"><span className={`expense-avatar ${categoryGroup(expense.category).toLowerCase()}`}>{initials}</span><div className="expense-name"><strong>{translatedExpenseTitle(expense.title, t)}</strong><small>{categoryName} · {formatDate(new Date(`${expense.date}T00:00:00`), language, { day: 'numeric', month: 'short' })}</small></div><strong className="expense-amount">−{formatMoney(expense.amount, currency, language)}</strong></div>
}

function InsightCard({ ctx }: { ctx: Context }) {
  const { t } = ctx
  const overspentNeeds = ctx.monthExpenses.filter((item) => categoryGroup(item.category) === 'Needs').reduce((sum, item) => sum + item.amount, 0) > ctx.needsBudget
  const overspentWants = ctx.monthExpenses.filter((item) => categoryGroup(item.category) === 'Wants').reduce((sum, item) => sum + item.amount, 0) > ctx.wantsBudget
  const message = overspentNeeds ? t('overspentNeeds') : overspentWants ? t('overspentWants') : t('onTrackSuggestion')
  return <div className="insight-card"><div className="insight-top"><span className="insight-icon"><Lightbulb size={18} /></span><span className="insight-label">{t('gentleNudge')}</span><span className="insight-spark">✳</span></div><h3>{t('noteForJourney')}</h3><p>{message}</p><small>{t('educationOnly')}</small><Link to="/education">{t('exploreMoneyBasics')} <ArrowRight size={14} /></Link></div>
}

function EmptyState({ text, link, label }: { text: string; link: string; label: string }) {
  return <div className="empty-state"><p>{text}</p><Link className="text-link" to={link}>{label} <ArrowRight size={14} /></Link></div>
}

function Planner({ ctx }: { ctx: Context }) {
  const { data, setData } = ctx
  const { t, language } = ctx
  const [incomeDraft, setIncomeDraft] = useState(String(data.preferences.income))
  const [familyMembersDraft, setFamilyMembersDraft] = useState(String(data.preferences.familyMembers))
  const [foodBudgetDraft, setFoodBudgetDraft] = useState(String(data.preferences.foodBudgetPerPerson))
  const [percentages, setPercentages] = useState({ needs: String(data.preferences.needs), wants: String(data.preferences.wants), savings: String(data.preferences.savings) })
  const [error, setError] = useState('')
  const [familyMembersError, setFamilyMembersError] = useState('')
  const [foodBudgetError, setFoodBudgetError] = useState('')
  useEffect(() => setIncomeDraft(String(data.preferences.income)), [data.preferences.income])
  useEffect(() => {
    setFamilyMembersDraft(String(data.preferences.familyMembers))
    setFamilyMembersError('')
  }, [data.preferences.familyMembers])
  useEffect(() => {
    setFoodBudgetDraft(String(data.preferences.foodBudgetPerPerson))
    setFoodBudgetError('')
  }, [data.preferences.foodBudgetPerPerson])
  useEffect(() => setPercentages({ needs: String(data.preferences.needs), wants: String(data.preferences.wants), savings: String(data.preferences.savings) }), [data.preferences.needs, data.preferences.wants, data.preferences.savings])
  const sum = Number(percentages.needs || 0) + Number(percentages.wants || 0) + Number(percentages.savings || 0)
  const savePercentages = () => {
    if (Object.values(percentages).some((value) => value === '' || !Number.isFinite(Number(value)) || Number(value) < 0 || Number(value) > 100)) return setError(t('enterValidPercentage'))
    if (sum !== 100) return setError(t('totalMustBe100', { sum }))
    setError('')
    setData((current) => ({ ...current, preferences: { ...current.preferences, needs: Number(percentages.needs), wants: Number(percentages.wants), savings: Number(percentages.savings) } }))
  }
  const updateIncome = (value: string) => {
    if (!/^\d*$/.test(value)) return
    setIncomeDraft(value)
    if (!value) return
    const income = Number(value)
    if (!Number.isSafeInteger(income)) return
    setData((current) => current.preferences.income === income
      ? current
      : { ...current, preferences: { ...current.preferences, income } })
  }
  const updateFamilyMembers = (value: string) => {
    setFamilyMembersDraft(value)
    const familyMembers = Number(value)
    if (!Number.isInteger(familyMembers) || familyMembers < 1) {
      setFamilyMembersError(t('familyMembersValidation'))
      return
    }
    setFamilyMembersError('')
    setData((current) => current.preferences.familyMembers === familyMembers
      ? current
      : { ...current, preferences: { ...current.preferences, familyMembers } })
  }
  const updateFoodBudget = (value: string) => {
    setFoodBudgetDraft(value)
    const foodBudgetPerPerson = Number(value)
    if (!Number.isSafeInteger(foodBudgetPerPerson) || foodBudgetPerPerson < 0) {
      setFoodBudgetError(t('foodBudgetValidation'))
      return
    }
    setFoodBudgetError('')
    setData((current) => current.preferences.foodBudgetPerPerson === foodBudgetPerPerson
      ? current
      : { ...current, preferences: { ...current.preferences, foodBudgetPerPerson } })
  }
  const groups = [
    { key: 'needs' as const, label: t('needs'), detail: t('needsDescription'), color: 'sage', icon: Home, list: categories.Needs },
    { key: 'wants' as const, label: t('wants'), detail: t('wantsDescription'), color: 'peach', icon: Sparkles, list: categories.Wants },
    { key: 'savings' as const, label: t('savingsAndDebt'), detail: t('savingsDescription'), color: 'blue', icon: Target, list: categories.Savings },
  ]
  const allocationChart = groups.map((group, index) => ({
    name: group.label,
    percentage: Number(percentages[group.key]) || 0,
    amount: data.preferences.income * (Number(percentages[group.key]) || 0) / 100,
    color: COLORS[index],
  }))
  const householdAllocations = groups.map((group) => ({
    key: group.key,
    label: group.label,
    amount: data.preferences.income * (Number(percentages[group.key]) || 0) / 100,
  }))
  const householdMessage = data.preferences.familyMembers === 1 ? 'householdBudgetSingle' : 'householdBudgetPlural'
  const needsAllocation = data.preferences.income * (Number(percentages.needs) || 0) / 100
  const monthlyFoodBudget = data.preferences.familyMembers * data.preferences.foodBudgetPerPerson
  const otherNeedsBudget = Math.max(0, needsAllocation - monthlyFoodBudget)
  const foodBudgetOverNeeds = monthlyFoodBudget > needsAllocation
  return <>
    <PageIntro eyebrow={t('budgetEyebrow')} title={t('budgetPlanner')} description={t('plannerDescription')} action={<div className="rule-chip"><span>✳</span> {t('rule503020')}</div>} />
    <div className="planner-top-grid"><Card className="income-card"><div className="income-icon"><Wallet size={19} /></div><div className="eyebrow">{t('takeHomeIncome')}</div><label className="income-field"><span>{currencySymbol(data.preferences.currency)}</span><input aria-label={t('takeHomeIncome')} type="text" inputMode="numeric" pattern="[0-9]*" value={incomeDraft} onChange={(event) => updateIncome(event.currentTarget.value)} /></label><output className="income-formatted" aria-live="polite">{formatMoney(data.preferences.income, data.preferences.currency, language)}</output><small>{t('changeIncomeAnytime')}</small></Card>
      <Card className="family-card"><span className="family-icon"><UsersRound size={19} /></span><h3 id="family-members-heading">{t('numberOfFamilyMembers')}</h3><p>{t('familyMembersDescription')}</p><label className="family-count-field"><input aria-labelledby="family-members-heading" type="number" min="1" step="1" value={familyMembersDraft} onChange={(event) => updateFamilyMembers(event.currentTarget.value)} onBlur={() => { if (familyMembersError) { setFamilyMembersDraft(String(data.preferences.familyMembers)); setFamilyMembersError('') } }} /></label><small className="family-count-note">{t(data.preferences.familyMembers === 1 ? 'householdCountSingle' : 'householdCountPlural', { count: data.preferences.familyMembers })}</small>{familyMembersError && <div className="form-error" role="alert">{familyMembersError}</div>}</Card>
      <Card className="custom-card"><div className="card-title-row"><div><h3>{t('makeItYours')}</h3><p>{t('adjustPercentages')}</p></div><span className={`sum-badge ${sum === 100 ? 'valid' : 'invalid'}`}>{sum}% {sum === 100 ? <Check size={13} /> : <X size={13} />}</span></div><div className="percentage-inputs">{groups.map((group) => <label key={group.key}><span>{group.label}</span><div><input aria-label={`${group.label} %`} type="number" min="0" max="100" value={percentages[group.key]} onChange={(event) => setPercentages({ ...percentages, [group.key]: event.target.value })} /><b>%</b></div></label>)}</div>{error && <div className="form-error" role="alert">{error}</div>}<button className="button small-button secondary" onClick={savePercentages}>{t('savePercentages')} <Check size={14} /></button></Card></div>
    <Card className="household-summary"><div className="household-summary-intro"><span className="household-summary-icon"><UsersRound size={19} /></span><div><h3>{t('householdBudgetTitle')}</h3><p>{t(householdMessage, { count: data.preferences.familyMembers })}</p></div></div><div className="household-summary-details"><div className="household-income"><span>{t('monthlyHouseholdIncome')}</span><strong>{formatMoney(data.preferences.income, data.preferences.currency, language)}</strong></div><div className="household-allocation"><span>{t('householdAllocationTitle')}</span><div>{householdAllocations.map((allocation) => <div key={allocation.key}><span>{allocation.label}</span><strong>{formatMoney(allocation.amount, data.preferences.currency, language)}</strong></div>)}</div></div></div></Card>
    <Card className="family-food-card"><div className="family-food-heading"><span className="family-food-icon"><Utensils size={19} /></span><div><h3>{t('familyFoodBudget')}</h3><p>{t('familyFoodBudgetDescription')}</p></div></div><div className="food-budget-metrics"><div className="food-budget-members"><span>{t('numberOfFamilyMembers')}</span><strong>{data.preferences.familyMembers}</strong></div><label className="food-budget-person"><span>{t('foodExpensePerPerson')}</span><div className="food-person-input"><span>{currencySymbol(data.preferences.currency)}</span><input aria-label={t('foodExpensePerPerson')} type="number" min="0" step="1" value={foodBudgetDraft} onChange={(event) => updateFoodBudget(event.currentTarget.value)} onBlur={() => { if (foodBudgetError) { setFoodBudgetDraft(String(data.preferences.foodBudgetPerPerson)); setFoodBudgetError('') } }} /><small>{t('perMonth')}</small></div></label><div className="food-budget-total"><span>{t('totalMonthlyFoodBudget')}</span><strong key={monthlyFoodBudget}>{formatMoney(monthlyFoodBudget, data.preferences.currency, language)}</strong></div></div><div className="food-budget-breakdown" role="group" aria-label={t('foodBudgetBreakdown')}><div><span>{t('foodBudgetFood')}</span><strong>{formatMoney(monthlyFoodBudget, data.preferences.currency, language)}</strong></div><div><span>{t('otherNeedsBudget')}</span><strong>{formatMoney(otherNeedsBudget, data.preferences.currency, language)}</strong></div><div><span>{t('totalNeedsBudget')}</span><strong>{formatMoney(needsAllocation, data.preferences.currency, language)}</strong></div></div><p className="food-budget-explanation">{t('foodBudgetExplanation', { amount: formatMoney(data.preferences.foodBudgetPerPerson, data.preferences.currency, language) })}</p>{foodBudgetError && <div className="form-error" role="alert">{foodBudgetError}</div>}{foodBudgetOverNeeds && <div className="food-budget-warning" role="alert">{t('foodBudgetWarning')}</div>}</Card>
    <div className="allocation-heading"><div><div className="eyebrow">{t('monthlyPlan')}</div><h2>{t('whereMoneyGoes')}</h2></div><span>{t('updatesLive')}</span></div>
    <Card className="planner-visual-card"><div className="planner-visual-copy"><div className="eyebrow">{t('incomeAtGlance')}</div><h3>{t('balancedPlan')}</h3><p>{t('chartUpdates')}</p><div className="planner-visual-legend">{allocationChart.map((item) => <div key={item.name}><i style={{ background: item.color }} /><span>{item.name}</span><strong>{item.percentage}%</strong><small>{formatMoney(item.amount, data.preferences.currency, language)}</small></div>)}</div></div><div className="planner-pie"><ResponsiveContainer width="100%" height="100%"><PieChart><Pie data={allocationChart} dataKey="percentage" nameKey="name" innerRadius={56} outerRadius={79} paddingAngle={4} stroke="none" animationDuration={850}>{allocationChart.map((item) => <Cell key={item.name} fill={item.color} />)}</Pie><Tooltip formatter={(value) => `${value}%`} /></PieChart></ResponsiveContainer><div className="planner-pie-center"><strong>{sum}%</strong><span>{t('allocated')}</span></div></div></Card>
    <div className="allocation-grid">{groups.map((group) => {
      const percentage = Number(percentages[group.key]) || 0
      const amount = data.preferences.income * percentage / 100
      const Icon = group.icon
      return <Card className={`allocation-card ${group.color}`} key={group.key}><div className="allocation-top"><span className={`allocation-icon ${group.color}`}><Icon size={18} /></span><span className="allocation-percent">{percentage}%</span></div><h3>{group.label}</h3><p>{group.detail}</p><strong className="allocation-amount">{formatMoney(amount, data.preferences.currency, language)}<small> {t('perMonth')}</small></strong><div className="allocation-track"><i style={{ width: `${percentage}%` }} /></div><div className="category-pills">{group.list.map((category) => <span key={category}>{translatedCategory(category, t)}</span>)}</div></Card>
    })}</div>
    <div className="planner-total"><div><span className="total-check"><Check size={15} /></span><strong>{t('wholeIncomePlanned')}</strong><span>{t('everyRupeePlanned')}</span></div><strong>{formatMoney(data.preferences.income, data.preferences.currency, language)} <small>100%</small></strong></div>
    <p className="educational-note"><Lightbulb size={15} /> {t('educationalRule')}</p>
  </>
}

function currencySymbol(currency: string) {
  return new Intl.NumberFormat('en', { style: 'currency', currency, maximumFractionDigits: 0 }).formatToParts(0).find((part) => part.type === 'currency')?.value ?? currency
}

function Expenses({ ctx }: { ctx: Context }) {
  const { data, setData } = ctx
  const { t, language } = ctx
  const [filter, setFilter] = useState('month')
  const [query, setQuery] = useState('')
  const [modal, setModal] = useState(false)
  const [editing, setEditing] = useState<Expense | null>(null)
  const filtered = useMemo(() => {
    const now = new Date()
    const start = new Date(now.getFullYear(), now.getMonth(), 1)
    if (filter === 'week') { start.setDate(now.getDate() - 6); start.setHours(0, 0, 0, 0) }
    if (filter === 'day') start.setHours(0, 0, 0, 0)
    return data.expenses.filter((item) => {
      const date = new Date(`${item.date}T00:00:00`)
      const inRange = filter === 'all' || date >= start && date <= now
      const searchableText = `${item.title} ${item.category} ${translatedExpenseTitle(item.title, ctx.t)} ${translatedCategory(item.category, ctx.t)}`
      const matches = searchableText.toLowerCase().includes(query.toLowerCase())
      return inRange && matches
    }).sort((a, b) => b.date.localeCompare(a.date))
  }, [data.expenses, filter, query, ctx.t])
  const total = filtered.reduce((sum, expense) => sum + expense.amount, 0)
  const openNew = () => { setEditing(null); setModal(true) }
  const remove = (id: string) => setData((current) => ({ ...current, expenses: current.expenses.filter((item) => item.id !== id) }))
  const filterLabels: Record<string, TranslationKey> = { day: 'today', week: 'sevenDays', month: 'thisMonth', all: 'allTime' }
  const summaryLabels: Record<string, TranslationKey> = { day: 'dailySpending', week: 'weeklySpending', month: 'monthSpending', all: 'allRecordedSpending' }
  return <>
    <PageIntro eyebrow={t('expenseSummaryEyebrow')} title={t('expenseTracker')} description={t('expenseDescription')} action={<button className="button primary" onClick={openNew}><Plus size={16} /> {t('addExpense')}</button>} />
    <div className="expense-summary"><div className="summary-icon"><CreditCard size={20} /></div><div><span>{t(summaryLabels[filter])}</span><strong>{formatMoney(total, data.preferences.currency, language)}</strong></div><div className="summary-meta"><span>{t(filtered.length === 1 ? 'expenseSingular' : 'expensePlural', { count: filtered.length })}</span><small>{t('incomePrefix')} {formatMoney(data.preferences.income, data.preferences.currency, language)}</small></div></div>
    <Card className="expense-table-card"><div className="table-toolbar"><div className="filter-tabs">{['day', 'week', 'month', 'all'].map((value) => <button key={value} className={filter === value ? 'selected' : ''} onClick={() => setFilter(value)}>{t(filterLabels[value])}</button>)}</div><label className="search-field"><Search size={16} /><input aria-label={t('searchExpenses')} placeholder={t('searchExpenses')} value={query} onChange={(event) => setQuery(event.target.value)} /></label></div>
      {filtered.length ? <div className="table-scroll"><table><thead><tr><th>{t('expenseColumn')}</th><th>{t('categoryColumn')}</th><th>{t('dateColumn')}</th><th>{t('amountColumn')}</th><th></th></tr></thead><tbody>{filtered.map((expense) => <tr key={expense.id}><td><div className="table-expense"><span className={`expense-avatar ${categoryGroup(expense.category).toLowerCase()}`}>{translatedCategory(expense.category, t).slice(0, 1)}</span><strong>{translatedExpenseTitle(expense.title, t)}</strong></div></td><td><span className={`category-tag ${categoryGroup(expense.category).toLowerCase()}`}>{translatedCategory(expense.category, t)}</span></td><td>{formatDate(new Date(`${expense.date}T00:00:00`), language, { day: 'numeric', month: 'short', year: 'numeric' })}</td><td className="table-amount">{formatMoney(expense.amount, data.preferences.currency, language)}</td><td><div className="row-actions"><button title={t('editExpense')} aria-label={t('editExpenseFor', { name: translatedExpenseTitle(expense.title, t) })} onClick={() => { setEditing(expense); setModal(true) }}><Pencil size={15} /></button><button title={t('deleteExpense')} aria-label={t('deleteExpenseFor', { name: translatedExpenseTitle(expense.title, t) })} onClick={() => remove(expense.id)}><Trash2 size={15} /></button></div></td></tr>)}</tbody></table></div> : <div className="table-empty"><div className="empty-illustration"><CreditCard size={22} /></div><h3>{t('noExpensesFound')}</h3><p>{t('tryAnotherFilter')}</p><button className="button secondary" onClick={openNew}><Plus size={15} /> {t('addExpense')}</button></div>}
    </Card>
    <div className="tip-banner"><span><Lightbulb size={17} /></span><p><strong>{t('gentleTrackingReminder')}</strong> {t('trackingAwareness')}</p></div>
    {modal && <ExpenseModal data={data} editing={editing} t={t} onClose={() => setModal(false)} onSave={(expense) => { setData((current) => ({ ...current, expenses: editing ? current.expenses.map((item) => item.id === expense.id ? expense : item) : [expense, ...current.expenses] })); setModal(false) }} />}
  </>
}

function ExpenseModal({ data, editing, t, onClose, onSave }: { data: AppData; editing: Expense | null; t: Context['t']; onClose: () => void; onSave: (expense: Expense) => void }) {
  const [title, setTitle] = useState(editing?.title ?? '')
  const [category, setCategory] = useState(editing?.category ?? categories.Needs[0])
  const [amount, setAmount] = useState(editing ? String(editing.amount) : '')
  const [date, setDate] = useState(editing?.date ?? new Date().toISOString().slice(0, 10))
  const [error, setError] = useState('')
  const save = (event: FormEvent) => {
    event.preventDefault()
    const parsedAmount = Number(amount)
    if (!title.trim()) return setError(t('expenseNameRequired'))
    if (!Number.isFinite(parsedAmount) || parsedAmount <= 0) return setError(t('amountMustBePositive'))
    if (!date || date > new Date().toISOString().slice(0, 10)) return setError(t('validPastDate'))
    onSave({ id: editing?.id ?? crypto.randomUUID(), title: title.trim(), category, amount: parsedAmount, date })
  }
  return <div className="modal-backdrop" onMouseDown={(event) => { if (event.target === event.currentTarget) onClose() }}><form className="modal" onSubmit={save}><div className="modal-head"><div><span className="eyebrow">{editing ? t('makeAChange') : t('addToTracker')}</span><h2>{editing ? t('editExpense') : t('newExpense')}</h2></div><button type="button" className="icon-btn" onClick={onClose} aria-label={t('close')}><X size={19} /></button></div><label className="form-label">{t('expenseName')}<input autoFocus value={title} onChange={(event) => setTitle(event.target.value)} placeholder={t('expenseNamePlaceholder')} maxLength={70} /></label><label className="form-label">{t('category')}<select value={category} onChange={(event) => setCategory(event.target.value)}>{Object.entries(categories).map(([group, values]) => <optgroup label={translatedCategory(group, t)} key={group}>{values.map((item) => <option key={item} value={item}>{translatedCategory(item, t)}</option>)}</optgroup>)}</select></label><div className="form-split"><label className="form-label">{t('amount')} ({currencySymbol(data.preferences.currency)})<input type="number" min="0.01" step="0.01" value={amount} onChange={(event) => setAmount(event.target.value)} placeholder="0.00" /></label><label className="form-label">{t('date')}<input type="date" max={new Date().toISOString().slice(0, 10)} value={date} onChange={(event) => setDate(event.target.value)} /></label></div>{error && <div className="form-error" role="alert">{error}</div>}<div className="modal-actions"><button type="button" className="button secondary" onClick={onClose}>{t('cancel')}</button><button type="submit" className="button primary">{editing ? t('saveChanges') : t('addExpenseAction')} <ArrowRight size={15} /></button></div></form></div>
}

const lessons: { icon: typeof Wallet; eyebrow: TranslationKey; title: TranslationKey; text: TranslationKey; action: TranslationKey; path: string; color: string }[] = [
  { icon: Wallet, eyebrow: 'lessonStartHere', title: 'budgetLessonTitle', text: 'budgetLessonText', action: 'budgetLessonAction', path: '/planner', color: 'lesson-sage' },
  { icon: Sparkles, eyebrow: 'lessonBuildBuffer', title: 'savingLessonTitle', text: 'savingLessonText', action: 'savingLessonAction', path: '/planner', color: 'lesson-peach' },
  { icon: ShieldCheck, eyebrow: 'lessonPrepared', title: 'emergencyLessonTitle', text: 'emergencyLessonText', action: 'emergencyLessonAction', path: '/planner', color: 'lesson-blue' },
  { icon: CircleHelp, eyebrow: 'lessonMakeSpace', title: 'spendingLessonTitle', text: 'spendingLessonText', action: 'spendingLessonAction', path: '/expenses', color: 'lesson-yellow' },
  { icon: Home, eyebrow: 'lessonAtHome', title: 'householdLessonTitle', text: 'householdLessonText', action: 'householdLessonAction', path: '/dashboard', color: 'lesson-peach' },
  { icon: TrendingUp, eyebrow: 'lessonLookAhead', title: 'planningLessonTitle', text: 'planningLessonText', action: 'planningLessonAction', path: '/planner', color: 'lesson-sage' },
  { icon: BookOpen, eyebrow: 'lessonKeepGoing', title: 'habitLessonTitle', text: 'habitLessonText', action: 'habitLessonAction', path: '/dashboard', color: 'lesson-blue' },
]

function Education({ ctx }: { ctx: Context }) {
  const { t } = ctx
  return <>
    <PageIntro eyebrow={t('educationPageEyebrow')} title={t('moneyBasics')} description={t('educationDescription')} />
    <div className="education-banner"><span className="education-banner-icon"><BookOpen size={22} /></span><div><strong>{t('noOneRightWay')}</strong><p>{t('simpleIdeas')}</p></div><span className="education-spark">✳</span></div>
    <div className="lesson-grid">{lessons.map(({ icon: Icon, eyebrow, title, text, action, path, color }, index) => <article className="lesson-card" key={title}><div className={`lesson-icon ${color}`}><Icon size={19} /><span>0{index + 1}</span></div><div className="eyebrow">{t(eyebrow)}</div><h3>{t(title)}</h3><p>{t(text)}</p><Link to={path}>{t(action)} <ArrowRight size={14} /></Link></article>)}</div>
    <div className="education-disclaimer"><ShieldCheck size={16} /><span>{t('lessonDisclaimer')}</span></div>
  </>
}

export default App
