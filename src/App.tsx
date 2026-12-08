import { useMemo, useState } from 'react'
import type { ReactNode } from 'react'
import Login from './Login'
import {
  Activity, AlertCircle, ArrowRight, Bell, CalendarDays, Check,
  CheckCircle2, ClipboardList, Clock3, Factory, FileText, Gauge,
  LayoutDashboard, MoreHorizontal, Plus, Search, Settings, Users,
  Wrench, X, Menu, Boxes, CircleHelp, SlidersHorizontal, LogOut
} from 'lucide-react'
import {
  Area, AreaChart, Bar, BarChart, CartesianGrid, Cell, Pie,
  PieChart, ResponsiveContainer, Tooltip, XAxis, YAxis
} from 'recharts'
import './soft-theme.css'

type AuthSession = { name: string; role: string; username: string }
type Page = 'dashboard' | 'equipment' | 'requests' | 'maintenance' | 'workorders' | 'analytics' | 'users' | 'settings'
type EquipmentStatus = 'В эксплуатации' | 'На ремонте' | 'Ожидает ТО' | 'Выведено из эксплуатации'
type RequestStatus = 'Новая' | 'В работе' | 'Ожидает запчасти' | 'Выполнена'
type Priority = 'Низкий' | 'Средний' | 'Высокий' | 'Критический'
type Equipment = { id: number; code: string; name: string; type: string; location: string; status: EquipmentStatus; condition: number; nextService: string }
type RepairRequest = { id: number; number: string; equipment: string; title: string; date: string; priority: Priority; status: RequestStatus; responsible: string }
type Maintenance = { id: number; equipment: string; title: string; date: string; responsible: string; status: 'Запланировано' | 'Выполнено' | 'Просрочено' }
type WorkOrder = { id: number; number: string; title: string; equipment: string; date: string; responsible: string; status: 'Подготовлен' | 'Выполняется' | 'Завершён' }

const initialEquipment: Equipment[] = [
  { id: 1, code: 'нас-001', name: 'Насос центробежный НЦ-500', type: 'Насосное оборудование', location: 'Цех № 1', status: 'В эксплуатации', condition: 96, nextService: '12.02.2027' },
  { id: 2, code: 'ком-014', name: 'Компрессор К-250', type: 'Компрессорное оборудование', location: 'Компрессорная', status: 'На ремонте', condition: 42, nextService: '18.12.2026' },
  { id: 3, code: 'двг-023', name: 'Электродвигатель АИР-250', type: 'Электродвигатели', location: 'Цех № 2', status: 'Ожидает ТО', condition: 71, nextService: '10.12.2026' },
  { id: 4, code: 'клп-008', name: 'Клапан запорный DN150', type: 'Трубопроводная арматура', location: 'Узел подготовки газа', status: 'В эксплуатации', condition: 91, nextService: '20.01.2027' }
]
const initialRequests: RepairRequest[] = [
  { id: 1, number: 'ЗР-2026-014', equipment: 'Компрессор К-250', title: 'Повышенная вибрация корпуса', date: '06.12.2026', priority: 'Критический', status: 'В работе', responsible: 'И. Петров' },
  { id: 2, number: 'ЗР-2026-013', equipment: 'Электродвигатель АИР-250', title: 'Плановая диагностика узла', date: '05.12.2026', priority: 'Средний', status: 'Ожидает запчасти', responsible: 'А. Смирнов' },
  { id: 3, number: 'ЗР-2026-012', equipment: 'Насос центробежный НЦ-500', title: 'Проверка уплотнения', date: '03.12.2026', priority: 'Низкий', status: 'Новая', responsible: 'Не назначен' },
  { id: 4, number: 'ЗР-2026-011', equipment: 'Клапан запорный DN150', title: 'Замена прокладки', date: '01.12.2026', priority: 'Высокий', status: 'Выполнена', responsible: 'Д. Волков' }
]
const initialMaintenance: Maintenance[] = [
  { id: 1, equipment: 'Электродвигатель АИР-250', title: 'Плановая диагностика', date: '10.12.2026', responsible: 'А. Смирнов', status: 'Запланировано' },
  { id: 2, equipment: 'Компрессор К-250', title: 'Проверка системы смазки', date: '12.12.2026', responsible: 'И. Петров', status: 'Запланировано' },
  { id: 3, equipment: 'Насос центробежный НЦ-500', title: 'Контроль вибрации', date: '04.12.2026', responsible: 'Д. Волков', status: 'Просрочено' }
]
const initialOrders: WorkOrder[] = [
  { id: 1, number: 'НР-2026-008', title: 'Диагностика компрессора', equipment: 'Компрессор К-250', date: '06.12.2026', responsible: 'И. Петров', status: 'Выполняется' },
  { id: 2, number: 'НР-2026-007', title: 'Замена уплотнения', equipment: 'Насос центробежный НЦ-500', date: '02.12.2026', responsible: 'Д. Волков', status: 'Завершён' }
]
const navItems: { id: Page; label: string; icon: typeof LayoutDashboard }[] = [
  { id: 'dashboard', label: 'Главная', icon: LayoutDashboard },
  { id: 'equipment', label: 'Оборудование', icon: Factory },
  { id: 'requests', label: 'Заявки на ремонт', icon: ClipboardList },
  { id: 'maintenance', label: 'Плановое ТО', icon: CalendarDays },
  { id: 'workorders', label: 'Наряды на работы', icon: FileText },
  { id: 'analytics', label: 'Аналитика', icon: Activity },
  { id: 'users', label: 'Пользователи', icon: Users },
  { id: 'settings', label: 'Настройки', icon: Settings }
]
function readStore<T>(key: string, fallback: T): T {
  try { const value = localStorage.getItem(key); return value ? JSON.parse(value) as T : fallback } catch { return fallback }
}
function saveStore(key: string, value: unknown) { localStorage.setItem(key, JSON.stringify(value)) }
function statusClass(status: string) {
  if (['В эксплуатации', 'Выполнена', 'Выполнено', 'Завершён', 'Активен'].includes(status)) return 'status status-good'
  if (['На ремонте', 'Просрочено', 'Критический'].includes(status)) return 'status status-danger'
  if (['Ожидает ТО', 'Ожидает запчасти', 'Высокий'].includes(status)) return 'status status-warn'
  if (['В работе', 'Выполняется', 'Средний'].includes(status)) return 'status status-info'
  return 'status'
}
function Badge({ children }: { children: string }) { return <span className={statusClass(children)}>{children}</span> }
function SectionTitle({ eyebrow, title, description, action }: { eyebrow?: string; title: string; description?: string; action?: ReactNode }) {
  return <div className="section-title"><div>{eyebrow && <p className="eyebrow">{eyebrow}</p>}<h2>{title}</h2>{description && <p className="section-description">{description}</p>}</div>{action}</div>
}
function Panel({ title, subtitle, children, className = '' }: { title: string; subtitle?: string; children: ReactNode; className?: string }) {
  return <section className={`panel ${className}`}><div className="panel-heading"><div><h3>{title}</h3>{subtitle && <p>{subtitle}</p>}</div><button className="icon-button" aria-label="Дополнительные действия"><MoreHorizontal size={19}/></button></div>{children}</section>
}
function StatCard({ title, value, note, icon: Icon, tone = 'blue' }: { title: string; value: string | number; note: string; icon: typeof Factory; tone?: string }) {
  return <article className="stat-card"><div className="stat-top"><span>{title}</span><span className={`stat-icon ${tone}`}><Icon size={20}/></span></div><strong>{value}</strong><small>{note}</small></article>
}
function PrimaryButton({ children, onClick }: { children: string; onClick: () => void }) {
  return <button className="primary-button" onClick={onClick}><Plus size={16}/>{children}</button>
}
function EmptyState({ text }: { text: string }) { return <div className="empty-state">{text}</div> }
function Field({ label, value, onChange, placeholder }: { label: string; value: string; onChange: (value: string) => void; placeholder?: string }) {
  return <label className="form-field"><span>{label}</span><input value={value} onChange={e => onChange(e.target.value)} placeholder={placeholder}/></label>
}
function SelectField({ label, value, onChange, options }: { label: string; value: string; onChange: (value: string) => void; options: string[] }) {
  return <label className="form-field"><span>{label}</span><select value={value} onChange={e => onChange(e.target.value)}>{options.map(option => <option key={option}>{option}</option>)}</select></label>
}

export default function App() {
  const [session, setSession] = useState<AuthSession | null>(() => {
    try {
      const saved = localStorage.getItem('gazprom-session')
      return saved ? JSON.parse(saved) as AuthSession : null
    } catch {
      return null
    }
  })
  const [page, setPage] = useState<Page>('dashboard')
  const [equipment, setEquipment] = useState<Equipment[]>(() => readStore('gazprom-equipment', initialEquipment))
  const [requests, setRequests] = useState<RepairRequest[]>(() => readStore('gazprom-requests', initialRequests))
  const [maintenance, setMaintenance] = useState<Maintenance[]>(() => readStore('gazprom-maintenance', initialMaintenance))
  const [orders, setOrders] = useState<WorkOrder[]>(() => readStore('gazprom-workorders', initialOrders))
  const [search, setSearch] = useState('')
  const [filter, setFilter] = useState('Все')
  const [modal, setModal] = useState<'equipment' | 'request' | 'maintenance' | 'order' | null>(null)
  const [toast, setToast] = useState('')
  const [userName, setUserName] = useState(() => session?.name ?? 'Администратор')
  const [form, setForm] = useState<Record<string, string>>({})
  const [mobileMenu, setMobileMenu] = useState(false)

  const updateEquipment = (v: Equipment[]) => { setEquipment(v); saveStore('gazprom-equipment', v) }
  const updateRequests = (v: RepairRequest[]) => { setRequests(v); saveStore('gazprom-requests', v) }
  const updateMaintenance = (v: Maintenance[]) => { setMaintenance(v); saveStore('gazprom-maintenance', v) }
  const updateOrders = (v: WorkOrder[]) => { setOrders(v); saveStore('gazprom-workorders', v) }
  const notify = (message: string) => { setToast(message); window.setTimeout(() => setToast(''), 2600) }
  const currentTitle = navItems.find(item => item.id === page)?.label ?? 'Главная'
  const filteredEquipment = useMemo(() => equipment.filter(item => `${item.name} ${item.code} ${item.location}`.toLowerCase().includes(search.toLowerCase()) && (filter === 'Все' || item.status === filter)), [equipment, search, filter])
  const filteredRequests = useMemo(() => requests.filter(item => `${item.number} ${item.equipment} ${item.title}`.toLowerCase().includes(search.toLowerCase()) && (filter === 'Все' || item.status === filter)), [requests, search, filter])
  const openModal = (kind: 'equipment' | 'request' | 'maintenance' | 'order') => { setForm({}); setModal(kind) }

  const submitModal = () => {
    const id = Date.now()
    if (modal === 'equipment') {
      if (!form.name?.trim()) return notify('Укажите наименование оборудования')
      updateEquipment([{ id, code: form.code || `об-${String(id).slice(-4)}`, name: form.name, type: form.type || 'Промышленное оборудование', location: form.location || 'Не указано', status: 'В эксплуатации', condition: 100, nextService: form.nextService || 'Не назначено' }, ...equipment])
    }
    if (modal === 'request') {
      if (!form.title?.trim()) return notify('Укажите описание неисправности')
      updateRequests([{ id, number: `ЗР-2026-${String(requests.length + 15).padStart(3, '0')}`, equipment: form.equipment || equipment[0]?.name || 'Не указано', title: form.title, date: new Date().toLocaleDateString('ru-RU'), priority: (form.priority as Priority) || 'Средний', status: 'Новая', responsible: form.responsible || 'Не назначен' }, ...requests])
    }
    if (modal === 'maintenance') {
      if (!form.title?.trim()) return notify('Укажите вид обслуживания')
      updateMaintenance([{ id, equipment: form.equipment || equipment[0]?.name || 'Не указано', title: form.title, date: form.date || '15.12.2026', responsible: form.responsible || 'Не назначен', status: 'Запланировано' }, ...maintenance])
    }
    if (modal === 'order') {
      if (!form.title?.trim()) return notify('Укажите наименование работ')
      updateOrders([{ id, number: `НР-2026-${String(orders.length + 9).padStart(3, '0')}`, title: form.title, equipment: form.equipment || equipment[0]?.name || 'Не указано', date: new Date().toLocaleDateString('ru-RU'), responsible: form.responsible || 'Не назначен', status: 'Подготовлен' }, ...orders])
    }
    setModal(null); notify('Запись успешно добавлена')
  }

  const renderDashboard = () => {
    const inService = equipment.filter(e => e.status === 'В эксплуатации').length
    const inRepair = equipment.filter(e => e.status === 'На ремонте').length
    const waiting = equipment.filter(e => e.status === 'Ожидает ТО').length
    const monthly = [{ month: 'Июл', planned: 18, actual: 15 }, { month: 'Авг', planned: 21, actual: 19 }, { month: 'Сен', planned: 17, actual: 17 }, { month: 'Окт', planned: 24, actual: 21 }, { month: 'Ноя', planned: 22, actual: 20 }, { month: 'Дек', planned: 26, actual: 23 }]
    const distribution = [{ name: 'В эксплуатации', value: inService, color: '#78aeca' }, { name: 'На ремонте', value: inRepair, color: '#b2cfe0' }, { name: 'Ожидает ТО', value: waiting, color: '#d8e8f1' }, { name: 'Другой статус', value: Math.max(0, equipment.length - inService - inRepair - waiting), color: '#e8eef2' }].filter(x => x.value > 0)
    return <>
      <section className="welcome-card">
        <div className="welcome-copy">
          <span className="welcome-label"><span/> ЦЕНТР УПРАВЛЕНИЯ ТОИР</span>
          <h1>Управление надёжностью<br/>оборудования — в одном месте</h1>
          <p>Контролируйте состояние промышленного оборудования, планируйте техническое обслуживание и отслеживайте ремонтные работы предприятия.</p>
          <button onClick={() => setPage('equipment')} className="welcome-button">Перейти к оборудованию <ArrowRight size={17}/></button>
        </div>
        <div className="welcome-visual" aria-hidden="true">
          <div className="visual-orbit orbit-one"/><div className="visual-orbit orbit-two"/>
          <div className="visual-building"><Factory size={142} strokeWidth={1.05}/></div>
          <div className="visual-chip chip-top"><Activity size={17}/> Мониторинг 24/7</div>
          <div className="visual-chip chip-bottom"><CheckCircle2 size={17}/> Контроль состояния</div>
        </div>
        <div className="welcome-index">01 <span>/ 04</span></div>
      </section>

      <div className="dashboard-heading"><div><p className="eyebrow">ОБЗОР ПРЕДПРИЯТИЯ</p><h2>Ключевые показатели</h2><p className="section-description">Текущее состояние оборудования и ремонтной деятельности</p></div><span className="updated-label"><span/> Данные обновлены</span></div>
      <div className="stats-grid">
        <StatCard title="Всего оборудования" value={equipment.length} note="Единиц в реестре" icon={Boxes} tone="blue"/>
        <StatCard title="В эксплуатации" value={inService} note="Рабочее состояние" icon={CheckCircle2} tone="green"/>
        <StatCard title="На ремонте" value={inRepair} note="Требуют восстановления" icon={Wrench} tone="orange"/>
        <StatCard title="Ожидает ТО" value={waiting} note="Плановое обслуживание" icon={Clock3} tone="violet"/>
      </div>
      <div className="content-grid dashboard-charts">
        <Panel title="Выполнение ремонтных работ" subtitle="Плановые и фактические показатели за последние 6 месяцев">
          <div className="chart-area"><ResponsiveContainer width="100%" height="100%"><AreaChart data={monthly} margin={{ top: 8, right: 8, left: -18, bottom: 0 }}><defs><linearGradient id="plannedFill" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stopColor="#83b9d5" stopOpacity={0.28}/><stop offset="100%" stopColor="#83b9d5" stopOpacity={0.02}/></linearGradient><linearGradient id="actualFill" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stopColor="#b5d7e8" stopOpacity={0.5}/><stop offset="100%" stopColor="#b5d7e8" stopOpacity={0.02}/></linearGradient></defs><CartesianGrid stroke="#edf2f5" strokeDasharray="3 5" vertical={false}/><XAxis dataKey="month" axisLine={false} tickLine={false} tick={{ fill: '#8b9aa5', fontSize: 11 }}/><YAxis axisLine={false} tickLine={false} tick={{ fill: '#8b9aa5', fontSize: 11 }}/><Tooltip/><Area type="monotone" dataKey="planned" name="План" stroke="#83b9d5" strokeWidth={2.5} fill="url(#plannedFill)"/><Area type="monotone" dataKey="actual" name="Факт" stroke="#b0d1e2" strokeWidth={2.5} fill="url(#actualFill)"/></AreaChart></ResponsiveContainer></div>
          <div className="chart-legend"><span><i className="legend-blue"/> План</span><span><i className="legend-pale"/> Факт</span></div>
        </Panel>
        <Panel title="Техническое состояние" subtitle="Распределение оборудования по статусам">
          <div className="donut-wrap"><ResponsiveContainer width="100%" height="100%"><PieChart><Pie data={distribution} dataKey="value" nameKey="name" cx="50%" cy="50%" innerRadius={65} outerRadius={91} paddingAngle={3} stroke="none">{distribution.map((entry, index) => <Cell key={index} fill={entry.color}/>)}</Pie><Tooltip/></PieChart></ResponsiveContainer><div className="donut-center"><strong>{equipment.length}</strong><span>единиц</span></div></div>
          <div className="distribution-list">{distribution.map(item => <div key={item.name}><span><i style={{ background: item.color }}/>{item.name}</span><b>{item.value}</b></div>)}</div>
        </Panel>
      </div>
      <div className="content-grid lower-grid">
        <Panel title="Последние заявки" subtitle="Актуальные обращения по ремонту">
          <div className="activity-list">{requests.slice(0, 4).map(r => <div className="activity-row" key={r.id}><div className="activity-symbol"><ClipboardList size={17}/></div><div className="activity-main"><b>{r.title}</b><span>{r.number} · {r.equipment}</span></div><Badge>{r.status}</Badge></div>)}</div>
        </Panel>
        <Panel title="Ближайшее обслуживание" subtitle="Предстоящие технические мероприятия">
          <div className="activity-list">{maintenance.slice(0, 4).map(m => <div className="activity-row" key={m.id}><div className="activity-symbol"><CalendarDays size={17}/></div><div className="activity-main"><b>{m.title}</b><span>{m.equipment}</span></div><time>{m.date}</time></div>)}</div>
        </Panel>
      </div>
    </>
  }

  const renderEquipment = () => <>
    <SectionTitle eyebrow="РЕЕСТР АКТИВОВ" title="Оборудование" description="Управление промышленным оборудованием предприятия" action={<PrimaryButton onClick={() => openModal('equipment')}>Добавить оборудование</PrimaryButton>}/>
    <div className="toolbar"><div className="search-box"><Search size={17}/><input value={search} onChange={e => setSearch(e.target.value)} placeholder="Поиск по названию, коду или цеху"/></div><div className="filter-box"><SlidersHorizontal size={16}/><select value={filter} onChange={e => setFilter(e.target.value)}><option>Все</option>{['В эксплуатации','На ремонте','Ожидает ТО','Выведено из эксплуатации'].map(s => <option key={s}>{s}</option>)}</select></div></div>
    <Panel title="Каталог оборудования" subtitle={`Записей в реестре: ${filteredEquipment.length}`}><div className="table-scroll"><table><thead><tr><th>Наименование</th><th>Инв. код</th><th>Расположение</th><th>Состояние</th><th>Готовность</th><th>Следующее ТО</th></tr></thead><tbody>{filteredEquipment.map(e => <tr key={e.id}><td><b>{e.name}</b><small>{e.type}</small></td><td>{e.code}</td><td>{e.location}</td><td><Badge>{e.status}</Badge></td><td><div className="progress-cell"><span><i style={{ width: `${e.condition}%` }}/></span>{e.condition}%</div></td><td>{e.nextService}</td></tr>)}</tbody></table>{filteredEquipment.length === 0 && <EmptyState text="Оборудование не найдено"/>}</div></Panel>
  </>

  const renderRequests = () => <>
    <SectionTitle eyebrow="РЕМОНТНАЯ ДЕЯТЕЛЬНОСТЬ" title="Заявки на ремонт" description="Регистрация неисправностей и контроль выполнения ремонтных работ" action={<PrimaryButton onClick={() => openModal('request')}>Создать заявку</PrimaryButton>}/>
    <div className="toolbar"><div className="search-box"><Search size={17}/><input value={search} onChange={e => setSearch(e.target.value)} placeholder="Поиск по номеру, оборудованию или описанию"/></div><div className="filter-box"><SlidersHorizontal size={16}/><select value={filter} onChange={e => setFilter(e.target.value)}><option>Все</option>{['Новая','В работе','Ожидает запчасти','Выполнена'].map(s => <option key={s}>{s}</option>)}</select></div></div>
    <Panel title="Журнал заявок" subtitle={`Всего заявок: ${filteredRequests.length}`}><div className="table-scroll"><table><thead><tr><th>Заявка</th><th>Оборудование / неисправность</th><th>Дата</th><th>Приоритет</th><th>Статус</th><th>Ответственный</th><th/></tr></thead><tbody>{filteredRequests.map(r => <tr key={r.id}><td><b className="link-text">{r.number}</b></td><td><b>{r.equipment}</b><small>{r.title}</small></td><td>{r.date}</td><td><Badge>{r.priority}</Badge></td><td><select className="inline-select" value={r.status} onChange={e => updateRequests(requests.map(x => x.id === r.id ? { ...x, status: e.target.value as RequestStatus } : x))}><option>Новая</option><option>В работе</option><option>Ожидает запчасти</option><option>Выполнена</option></select></td><td>{r.responsible}</td><td><button className="icon-button" onClick={() => notify(`Открыта карточка ${r.number}`)}><MoreHorizontal size={18}/></button></td></tr>)}</tbody></table>{filteredRequests.length === 0 && <EmptyState text="Заявки не найдены"/>}</div></Panel>
  </>

  const renderMaintenance = () => <>
    <SectionTitle eyebrow="ПЛАНИРОВАНИЕ РАБОТ" title="Плановое техническое обслуживание" description="График профилактических осмотров и регламентных работ" action={<PrimaryButton onClick={() => openModal('maintenance')}>Запланировать ТО</PrimaryButton>}/>
    <div className="stats-grid three-stats"><StatCard title="Всего мероприятий" value={maintenance.length} note="В текущем плане" icon={CalendarDays}/><StatCard title="Запланировано" value={maintenance.filter(x => x.status === 'Запланировано').length} note="Предстоящие работы" icon={Clock3} tone="orange"/><StatCard title="Просрочено" value={maintenance.filter(x => x.status === 'Просрочено').length} note="Требуют внимания" icon={AlertCircle} tone="violet"/></div>
    <Panel title="График технического обслуживания" subtitle="Плановые мероприятия по оборудованию"><div className="schedule-list">{maintenance.map(m => <div className="schedule-row" key={m.id}><div className="activity-symbol"><CalendarDays size={19}/></div><div className="activity-main"><b>{m.title}</b><span>{m.equipment} · Ответственный: {m.responsible}</span></div><time>{m.date}</time><Badge>{m.status}</Badge><button className="icon-button success-action" title="Отметить выполненным" onClick={() => updateMaintenance(maintenance.map(x => x.id === m.id ? { ...x, status: 'Выполнено' } : x))}><Check size={18}/></button></div>)}</div></Panel>
  </>

  const renderOrders = () => <>
    <SectionTitle eyebrow="ОРГАНИЗАЦИЯ РЕМОНТА" title="Наряды на работы" description="Постановка задач исполнителям и контроль производственных работ" action={<PrimaryButton onClick={() => openModal('order')}>Создать наряд</PrimaryButton>}/>
    <Panel title="Реестр нарядов" subtitle={`Всего нарядов: ${orders.length}`}><div className="table-scroll"><table><thead><tr><th>Номер</th><th>Наименование работ</th><th>Оборудование</th><th>Дата</th><th>Исполнитель</th><th>Статус</th></tr></thead><tbody>{orders.map(o => <tr key={o.id}><td><b className="link-text">{o.number}</b></td><td><b>{o.title}</b></td><td>{o.equipment}</td><td>{o.date}</td><td>{o.responsible}</td><td><select className="inline-select" value={o.status} onChange={e => updateOrders(orders.map(x => x.id === o.id ? { ...x, status: e.target.value as WorkOrder['status'] } : x))}><option>Подготовлен</option><option>Выполняется</option><option>Завершён</option></select></td></tr>)}</tbody></table></div></Panel>
  </>

  const renderAnalytics = () => <>
    <SectionTitle eyebrow="ПОКАЗАТЕЛИ ЭФФЕКТИВНОСТИ" title="Аналитика" description="Сводные данные о состоянии оборудования и ремонтной деятельности"/>
    <div className="stats-grid"><StatCard title="Надёжность оборудования" value="94,2%" note="Коэффициент технической готовности" icon={Gauge} tone="green"/><StatCard title="Заявки за период" value={requests.length} note="Зарегистрировано в системе" icon={ClipboardList}/><StatCard title="Выполнено заявок" value={requests.filter(r => r.status === 'Выполнена').length} note="Успешно закрытые обращения" icon={CheckCircle2} tone="green"/><StatCard title="Открытые наряды" value={orders.filter(o => o.status !== 'Завершён').length} note="Требуют контроля" icon={FileText} tone="violet"/></div>
    <div className="content-grid"><Panel title="Динамика ремонтных работ" subtitle="Количество работ по месяцам"><div className="chart-area tall-chart"><ResponsiveContainer width="100%" height="100%"><BarChart data={[{m:'Июл',v:14},{m:'Авг',v:18},{m:'Сен',v:16},{m:'Окт',v:21},{m:'Ноя',v:19},{m:'Дек',v:23}]}><CartesianGrid stroke="#edf2f5" vertical={false}/><XAxis dataKey="m" axisLine={false} tickLine={false}/><YAxis axisLine={false} tickLine={false}/><Tooltip/><Bar dataKey="v" name="Работы" fill="#83b9d5" radius={[6,6,0,0]}/></BarChart></ResponsiveContainer></div></Panel><Panel title="Структура заявок" subtitle="Распределение по приоритетам"><div className="priority-list">{(['Критический','Высокий','Средний','Низкий'] as Priority[]).map((p,i) => { const count = requests.filter(r => r.priority === p).length; const colors = ['#9bbfd5','#b5d2e2','#c9deea','#dce9f0']; return <div key={p}><div><span>{p}</span><b>{count}</b></div><i><span style={{ width: `${requests.length ? count / requests.length * 100 : 0}%`, background: colors[i] }}/></i></div> })}</div></Panel></div>
  </>

  const renderUsers = () => {
    const demoUsers = [{ name: 'Алексей Иванов', email: 'ai@gazprom-demo.ru', role: 'Администратор', department: 'ИТ-служба' }, { name: 'Иван Петров', email: 'ip@gazprom-demo.ru', role: 'Инженер', department: 'Служба главного механика' }, { name: 'Дмитрий Волков', email: 'dv@gazprom-demo.ru', role: 'Техник', department: 'Ремонтный участок' }, { name: 'Анна Смирнова', email: 'as@gazprom-demo.ru', role: 'Руководитель', department: 'Производственный отдел' }]
    return <><SectionTitle eyebrow="АДМИНИСТРИРОВАНИЕ" title="Пользователи и роли" description="Управление доступом сотрудников к функциям системы"/><Panel title="Учётные записи" subtitle="Демонстрационные пользователи системы"><div className="table-scroll"><table><thead><tr><th>Пользователь</th><th>Роль</th><th>Подразделение</th><th>Статус</th></tr></thead><tbody>{demoUsers.map(user => <tr key={user.email}><td><b>{user.name}</b><small>{user.email}</small></td><td>{user.role}</td><td>{user.department}</td><td><Badge>Активен</Badge></td></tr>)}</tbody></table></div></Panel></>
  }

  const renderSettings = () => <>
    <SectionTitle eyebrow="ПАРАМЕТРЫ ПРИЛОЖЕНИЯ" title="Настройки" description="Общие настройки демонстрационного контура"/>
    <div className="content-grid"><Panel title="Профиль пользователя" subtitle="Данные текущей учётной записи"><Field label="Отображаемое имя" value={userName} onChange={setUserName}/><p className="settings-note">Роль: {session?.role ?? 'Не определена'}</p><button className="primary-button settings-save" onClick={() => notify('Настройки профиля сохранены')}>Сохранить изменения</button></Panel><Panel title="Данные приложения" subtitle="Локальное хранение демонстрационных данных"><div className="data-line"><span>Оборудование</span><b>{equipment.length} записей</b></div><div className="data-line"><span>Заявки на ремонт</span><b>{requests.length} записей</b></div><div className="data-line"><span>Плановое ТО</span><b>{maintenance.length} записей</b></div><button className="secondary-button settings-save" onClick={() => { if (confirm('Вернуть исходные демонстрационные данные?')) { updateEquipment(initialEquipment); updateRequests(initialRequests); updateMaintenance(initialMaintenance); updateOrders(initialOrders); notify('Демонстрационные данные восстановлены') } }}>Сбросить демонстрационные данные</button></Panel></div>
  </>

  const modalTitle = modal === 'equipment' ? 'Добавить оборудование' : modal === 'request' ? 'Создать заявку на ремонт' : modal === 'maintenance' ? 'Запланировать обслуживание' : 'Создать наряд на работы'
  const equipmentOptions = equipment.map(e => e.name)

  if (!session) {
    return (
      <Login
        onLogin={(nextSession) => {
          localStorage.setItem('gazprom-session', JSON.stringify(nextSession))
          setSession(nextSession)
          setUserName(nextSession.name)
        }}
      />
    )
  }

  return <div className="app-shell">
    <header className="top-header">
      <div className="top-header-inner">
        <div className="brand"><div className="brand-mark"><Activity size={23}/></div><div><b>ГазПром ТОиР</b><span>УПРАВЛЕНИЕ ОБОРУДОВАНИЕМ</span></div></div>
        <div className="header-right"><span className="system-state"><i/>Система активна</span><span className="demo-label">Демонстрационный режим</span><button className="header-icon" onClick={() => notify('Новых уведомлений нет')} aria-label="Уведомления"><Bell size={18}/><i/></button><div className="profile"><div className="avatar">АИ</div><div><b>{userName}</b><span>{session.role}</span></div></div><button className="logout-button" onClick={() => { localStorage.removeItem('gazprom-session'); setSession(null) }}><LogOut size={15}/> Выйти</button><button className="mobile-menu-button" onClick={() => setMobileMenu(!mobileMenu)}><Menu size={21}/></button></div>
      </div>
    </header>
    <div className="nav-shell"><nav className={`main-nav ${mobileMenu ? 'nav-open' : ''}`}>{navItems.map(item => { const Icon = item.icon; return <button key={item.id} className={page === item.id ? 'nav-item active' : 'nav-item'} onClick={() => { setPage(item.id); setSearch(''); setFilter('Все'); setMobileMenu(false) }}><Icon size={16}/><span>{item.label}</span></button> })}</nav></div>
    <main className="main-content">
      <div className="page-context"><div><span>ГАЗПРОМ ТОИР</span><b>/</b><span>{currentTitle}</span></div><button onClick={() => notify('Справочная информация доступна в демонстрационном режиме')}><CircleHelp size={16}/> Помощь</button></div>
      {page === 'dashboard' && renderDashboard()}
      {page === 'equipment' && renderEquipment()}
      {page === 'requests' && renderRequests()}
      {page === 'maintenance' && renderMaintenance()}
      {page === 'workorders' && renderOrders()}
      {page === 'analytics' && renderAnalytics()}
      {page === 'users' && renderUsers()}
      {page === 'settings' && renderSettings()}
      <footer className="app-footer"><span>ГазПром ТОиР · Учебный прототип системы управления ТОиР</span><span>Демонстрационные данные · 2026</span></footer>
    </main>
    {modal && <div className="modal-backdrop" onMouseDown={e => { if (e.target === e.currentTarget) setModal(null) }}><div className="modal-card"><div className="modal-heading"><div><span>НОВАЯ ЗАПИСЬ</span><h3>{modalTitle}</h3></div><button className="icon-button" onClick={() => setModal(null)}><X size={20}/></button></div><div className="modal-fields">
      {modal === 'equipment' && <><Field label="Наименование оборудования" value={form.name || ''} onChange={v => setForm({ ...form, name: v })} placeholder="Например, Насос НЦ-500"/><Field label="Инвентарный код" value={form.code || ''} onChange={v => setForm({ ...form, code: v })} placeholder="нас-001"/><Field label="Тип оборудования" value={form.type || ''} onChange={v => setForm({ ...form, type: v })} placeholder="Насосное оборудование"/><Field label="Расположение" value={form.location || ''} onChange={v => setForm({ ...form, location: v })} placeholder="Цех № 1"/><Field label="Дата следующего ТО" value={form.nextService || ''} onChange={v => setForm({ ...form, nextService: v })} placeholder="15.03.2027"/></>}
      {modal === 'request' && <><SelectField label="Оборудование" value={form.equipment || equipmentOptions[0] || ''} onChange={v => setForm({ ...form, equipment: v })} options={equipmentOptions}/><Field label="Описание неисправности" value={form.title || ''} onChange={v => setForm({ ...form, title: v })} placeholder="Опишите обнаруженную неисправность"/><SelectField label="Приоритет" value={form.priority || 'Средний'} onChange={v => setForm({ ...form, priority: v })} options={['Низкий','Средний','Высокий','Критический']}/><Field label="Ответственный" value={form.responsible || ''} onChange={v => setForm({ ...form, responsible: v })} placeholder="ФИО исполнителя"/></>}
      {modal === 'maintenance' && <><SelectField label="Оборудование" value={form.equipment || equipmentOptions[0] || ''} onChange={v => setForm({ ...form, equipment: v })} options={equipmentOptions}/><Field label="Вид обслуживания" value={form.title || ''} onChange={v => setForm({ ...form, title: v })} placeholder="Плановая диагностика"/><Field label="Дата проведения" value={form.date || ''} onChange={v => setForm({ ...form, date: v })} placeholder="15.12.2026"/><Field label="Ответственный" value={form.responsible || ''} onChange={v => setForm({ ...form, responsible: v })} placeholder="ФИО исполнителя"/></>}
      {modal === 'order' && <><SelectField label="Оборудование" value={form.equipment || equipmentOptions[0] || ''} onChange={v => setForm({ ...form, equipment: v })} options={equipmentOptions}/><Field label="Наименование работ" value={form.title || ''} onChange={v => setForm({ ...form, title: v })} placeholder="Укажите состав работ"/><Field label="Ответственный исполнитель" value={form.responsible || ''} onChange={v => setForm({ ...form, responsible: v })} placeholder="ФИО исполнителя"/></>}
    </div><div className="modal-actions"><button className="secondary-button" onClick={() => setModal(null)}>Отмена</button><button className="primary-button" onClick={submitModal}>Сохранить</button></div></div></div>}
    {toast && <div className="toast"><CheckCircle2 size={18}/>{toast}</div>}
  </div>
}
