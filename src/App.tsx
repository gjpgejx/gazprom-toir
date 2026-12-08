
import { useEffect, useState, type FormEvent, type ReactNode } from 'react'
import {
  Activity, AlertCircle, Bell, CalendarDays, CheckCircle2,
  ChevronRight, ClipboardList, Clock3, Factory, FileText,
  Gauge, LayoutDashboard, LogOut, Plus, Search, ShieldCheck,
  Users, Wrench, X, Zap,
} from 'lucide-react'
import {
  CartesianGrid, Line, LineChart, ResponsiveContainer,
  Tooltip, XAxis, YAxis,
} from 'recharts'

type Equipment = {
  id: string
  name: string
  location: string
  status: string
}

type RepairRequest = {
  id: string
  equipment: string
  location: string
  description: string
  priority: string
  status: string
  date: string
  responsible: string
}

const initialEquipment: Equipment[] = [
  { id: 'EQ-001', name: 'Компрессор К-101', location: 'Цех №1', status: 'В работе' },
  { id: 'EQ-002', name: 'Насос Н-205', location: 'Цех №2', status: 'На ремонте' },
  { id: 'EQ-003', name: 'Турбина Т-310', location: 'Цех №1', status: 'В работе' },
  { id: 'EQ-004', name: 'Сепаратор С-115', location: 'Цех №3', status: 'Ожидает ТО' },
]

const initialRequests: RepairRequest[] = [
  {
    id: 'ЗР-024',
    equipment: 'Компрессор К-101',
    location: 'Цех №1',
    description: 'Повышенная вибрация при работе оборудования',
    priority: 'Высокий',
    status: 'В работе',
    date: '12.11.2026',
    responsible: 'Иванов И.И.',
  },
  {
    id: 'ЗР-023',
    equipment: 'Насос Н-205',
    location: 'Цех №2',
    description: 'Необходима замена уплотнительного элемента',
    priority: 'Критический',
    status: 'На ремонте',
    date: '11.11.2026',
    responsible: 'Петров П.П.',
  },
  {
    id: 'ЗР-022',
    equipment: 'Сепаратор С-115',
    location: 'Цех №3',
    description: 'Плановая проверка технического состояния',
    priority: 'Средний',
    status: 'Новая',
    date: '10.11.2026',
    responsible: 'Сидоров А.А.',
  },
  {
    id: 'ЗР-021',
    equipment: 'Турбина Т-310',
    location: 'Цех №1',
    description: 'Диагностика системы охлаждения',
    priority: 'Низкий',
    status: 'Завершена',
    date: '08.11.2026',
    responsible: 'Иванов И.И.',
  },
]

const chartData = [
  { month: 'Июн', completed: 18, planned: 22 },
  { month: 'Июл', completed: 24, planned: 25 },
  { month: 'Авг', completed: 21, planned: 26 },
  { month: 'Сен', completed: 29, planned: 28 },
  { month: 'Окт', completed: 26, planned: 30 },
  { month: 'Ноя', completed: 34, planned: 32 },
]

const menuItems = [
  { id: 'dashboard', label: 'Главная', icon: LayoutDashboard },
  { id: 'equipment', label: 'Оборудование', icon: Factory },
  { id: 'requests', label: 'Заявки на ремонт', icon: ClipboardList },
  { id: 'maintenance', label: 'Плановое ТО', icon: CalendarDays },
  { id: 'workorders', label: 'Наряды на работы', icon: FileText },
  { id: 'analytics', label: 'Аналитика', icon: Activity },
  { id: 'users', label: 'Пользователи', icon: Users },
]

const inputClass =
  'w-full rounded-xl border border-slate-200 bg-white px-3.5 py-3 text-sm text-slate-700 outline-none transition placeholder:text-slate-400 focus:border-blue-400 focus:ring-4 focus:ring-blue-50'

function App() {
  const [activePage, setActivePage] = useState('dashboard')

  const [equipment, setEquipment] = useState<Equipment[]>(() => {
    try {
      const saved = localStorage.getItem('gazprom-equipment')
      return saved ? JSON.parse(saved) as Equipment[] : initialEquipment
    } catch {
      return initialEquipment
    }
  })

  const [repairRequests, setRepairRequests] = useState<RepairRequest[]>(() => {
    try {
      const saved = localStorage.getItem('gazprom-requests')
      return saved ? JSON.parse(saved) as RepairRequest[] : initialRequests
    } catch {
      return initialRequests
    }
  })

  useEffect(() => {
    localStorage.setItem('gazprom-equipment', JSON.stringify(equipment))
  }, [equipment])

  useEffect(() => {
    localStorage.setItem('gazprom-requests', JSON.stringify(repairRequests))
  }, [repairRequests])

  const [searchQuery, setSearchQuery] = useState('')
  const [statusFilter, setStatusFilter] = useState('Все статусы')
  const [showAddForm, setShowAddForm] = useState(false)
  const [newName, setNewName] = useState('')
  const [newLocation, setNewLocation] = useState('')
  const [newStatus, setNewStatus] = useState('В работе')

  const [requestSearch, setRequestSearch] = useState('')
  const [requestFilter, setRequestFilter] = useState('Все статусы')
  const [showRequestForm, setShowRequestForm] = useState(false)
  const [requestEquipment, setRequestEquipment] = useState('')
  const [requestDescription, setRequestDescription] = useState('')
  const [requestPriority, setRequestPriority] = useState('Средний')
  const [requestResponsible, setRequestResponsible] = useState('')

  const currentPage = menuItems.find(item => item.id === activePage)

  const filteredEquipment = equipment.filter(item => {
    const query = searchQuery.toLowerCase()
    const matchesSearch =
      item.name.toLowerCase().includes(query) ||
      item.id.toLowerCase().includes(query) ||
      item.location.toLowerCase().includes(query)

    return matchesSearch &&
      (statusFilter === 'Все статусы' || item.status === statusFilter)
  })

  const filteredRequests = repairRequests.filter(item => {
    const query = requestSearch.toLowerCase()
    const matchesSearch =
      item.id.toLowerCase().includes(query) ||
      item.equipment.toLowerCase().includes(query) ||
      item.description.toLowerCase().includes(query) ||
      item.responsible.toLowerCase().includes(query)

    return matchesSearch &&
      (requestFilter === 'Все статусы' || item.status === requestFilter)
  })

  function handleAddEquipment(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    if (!newName.trim() || !newLocation.trim()) return

    const nextNumber = equipment.reduce((max, item) => {
      return Math.max(max, Number(item.id.replace('EQ-', '')))
    }, 0) + 1

    setEquipment(current => [
      ...current,
      {
        id: `EQ-${String(nextNumber).padStart(3, '0')}`,
        name: newName.trim(),
        location: newLocation.trim(),
        status: newStatus,
      },
    ])

    setNewName('')
    setNewLocation('')
    setNewStatus('В работе')
    setShowAddForm(false)
  }

  function handleAddRequest(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    if (!requestEquipment || !requestDescription.trim() || !requestResponsible.trim()) return

    const nextNumber = repairRequests.reduce((max, item) => {
      return Math.max(max, Number(item.id.replace('ЗР-', '')))
    }, 0) + 1

    const selectedEquipment = equipment.find(item => item.name === requestEquipment)

    const today = new Date()
    const date = [
      String(today.getDate()).padStart(2, '0'),
      String(today.getMonth() + 1).padStart(2, '0'),
      today.getFullYear(),
    ].join('.')

    const newRequest: RepairRequest = {
      id: `ЗР-${String(nextNumber).padStart(3, '0')}`,
      equipment: requestEquipment,
      location: selectedEquipment?.location ?? 'Не указано',
      description: requestDescription.trim(),
      priority: requestPriority,
      status: 'Новая',
      date,
      responsible: requestResponsible.trim(),
    }

    setRepairRequests(current => [newRequest, ...current])
    setRequestEquipment('')
    setRequestDescription('')
    setRequestPriority('Средний')
    setRequestResponsible('')
    setShowRequestForm(false)
  }

  function updateRequestStatus(id: string, status: string) {
    setRepairRequests(current =>
      current.map(item => item.id === id ? { ...item, status } : item)
    )
  }

  return (
    <div className="min-h-screen bg-[#f3f6fa] text-slate-800">
      <aside className="fixed inset-y-0 left-0 z-30 hidden w-[264px] flex-col bg-[#10243b] text-white lg:flex">
        <div className="flex h-[88px] items-center gap-3 border-b border-white/10 px-6">
          <BrandEmblem />
          <div>
            <div className="text-[17px] font-bold tracking-wide">ГазПром ТОиР</div>
            <div className="mt-0.5 text-[10px] font-medium uppercase tracking-[2px] text-slate-400">
              Asset management
            </div>
          </div>
        </div>

        <div className="px-4 pt-7">
          <p className="mb-3 px-3 text-[10px] font-bold uppercase tracking-[2px] text-slate-500">
            Рабочее пространство
          </p>
          <nav className="space-y-1">
            {menuItems.map(item => {
              const Icon = item.icon
              const active = activePage === item.id

              return (
                <button
                  key={item.id}
                  onClick={() => setActivePage(item.id)}
                  className={`group flex w-full items-center gap-3 rounded-xl px-3.5 py-3 text-left text-[13px] transition-all ${
                    active
                      ? 'bg-[#1769aa] font-semibold text-white shadow-lg shadow-blue-950/30'
                      : 'text-slate-400 hover:bg-white/[0.07] hover:text-white'
                  }`}
                >
                  <Icon size={18} />
                  <span className="flex-1">{item.label}</span>
                  {active && <span className="h-1.5 w-1.5 rounded-full bg-white" />}
                </button>
              )
            })}
          </nav>
        </div>

        <div className="mt-auto p-4">
          <div className="mb-4 rounded-xl border border-white/10 bg-white/[0.04] p-3.5">
            <div className="flex items-center gap-2 text-xs font-semibold text-slate-300">
              <span className="h-2 w-2 rounded-full bg-emerald-400" />
              Система активна
            </div>
            <p className="mt-2 text-[10px] leading-4 text-slate-500">
              Учебный демонстрационный контур
            </p>
          </div>

          <div className="flex items-center gap-3 border-t border-white/10 pt-4">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-gradient-to-br from-cyan-400 to-blue-600 text-xs font-bold text-white">
              АИ
            </div>
            <div className="min-w-0 flex-1">
              <p className="truncate text-xs font-semibold">Администратор</p>
              <p className="mt-1 text-[10px] text-slate-400">Системный доступ</p>
            </div>
            <LogOut size={16} className="text-slate-500" />
          </div>
        </div>
      </aside>

      <div className="lg:pl-[264px]">
        <header className="sticky top-0 z-20 flex h-[76px] items-center justify-between border-b border-slate-200/80 bg-white/90 px-5 backdrop-blur-xl md:px-9">
          <div className="flex items-center gap-3">
            <div className="hidden h-9 w-9 items-center justify-center rounded-xl bg-blue-50 text-blue-600 lg:flex">
              {currentPage && (() => {
                const Icon = currentPage.icon
                return <Icon size={19} />
              })()}
            </div>
            <div>
              <p className="text-[10px] font-medium uppercase tracking-wider text-slate-400">
                ГазПром ТОиР / Рабочая область
              </p>
              <h1 className="mt-0.5 text-[17px] font-bold text-[#10243b]">
                {currentPage?.label ?? 'Главная'}
              </h1>
            </div>
          </div>

          <div className="flex items-center gap-3">
            <div className="hidden items-center gap-2 rounded-lg bg-slate-50 px-3 py-2 text-[11px] text-slate-500 md:flex">
              <CalendarDays size={14} />
              Демонстрационный режим
            </div>
            <button className="relative rounded-xl border border-slate-200 p-2.5 text-slate-500 transition hover:bg-slate-50">
              <Bell size={18} />
              <span className="absolute right-2 top-2 h-2 w-2 rounded-full border-2 border-white bg-rose-500" />
            </button>
            <div className="hidden items-center gap-2 sm:flex">
              <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-[#eaf3fb] text-xs font-bold text-[#1769aa]">
                АИ
              </div>
              <div>
                <p className="text-xs font-semibold text-slate-700">Администратор</p>
                <p className="text-[10px] text-slate-400">Администратор системы</p>
              </div>
            </div>
          </div>
        </header>

        <main className="mx-auto max-w-[1600px] p-5 md:p-8">
          {activePage === 'dashboard' && (
            <Dashboard equipment={equipment} setActivePage={setActivePage} />
          )}

          {activePage === 'equipment' && (
            <section className="space-y-6">
              <PageHeading
                eyebrow="РЕЕСТР АКТИВОВ"
                title="Оборудование"
                description="Учет и контроль технического состояния оборудования"
                button={
                  <button
                    onClick={() => setShowAddForm(!showAddForm)}
                    className="flex items-center justify-center gap-2 rounded-xl bg-[#1769aa] px-5 py-3 text-sm font-semibold text-white transition hover:bg-[#125991]"
                  >
                    {showAddForm ? <X size={17} /> : <Plus size={17} />}
                    {showAddForm ? 'Закрыть форму' : 'Добавить оборудование'}
                  </button>
                }
              />

              <div className="grid gap-4 sm:grid-cols-3">
                <MiniStat label="Всего единиц" value={equipment.length} icon={<Factory size={19} />} />
                <MiniStat label="В эксплуатации" value={equipment.filter(item => item.status === 'В работе').length} icon={<CheckCircle2 size={19} />} />
                <MiniStat label="Требуют внимания" value={equipment.filter(item => item.status !== 'В работе').length} icon={<AlertCircle size={19} />} />
              </div>

              {showAddForm && (
                <div className="rounded-2xl border border-blue-100 bg-white p-6 shadow-sm">
                  <h3 className="mb-5 font-bold text-[#10243b]">Регистрация оборудования</h3>
                  <form onSubmit={handleAddEquipment}>
                    <div className="grid gap-4 md:grid-cols-3">
                      <FormField label="Наименование">
                        <input value={newName} onChange={e => setNewName(e.target.value)} placeholder="Компрессор К-401" required className={inputClass} />
                      </FormField>
                      <FormField label="Местоположение">
                        <input value={newLocation} onChange={e => setNewLocation(e.target.value)} placeholder="Цех №4" required className={inputClass} />
                      </FormField>
                      <FormField label="Технический статус">
                        <select value={newStatus} onChange={e => setNewStatus(e.target.value)} className={inputClass}>
                          <option>В работе</option>
                          <option>На ремонте</option>
                          <option>Ожидает ТО</option>
                        </select>
                      </FormField>
                    </div>
                    <div className="mt-5 flex justify-end">
                      <button type="submit" className="rounded-xl bg-[#1769aa] px-5 py-2.5 text-sm font-semibold text-white hover:bg-[#125991]">
                        Сохранить запись
                      </button>
                    </div>
                  </form>
                </div>
              )}

              <div className="overflow-hidden rounded-2xl border border-slate-200/80 bg-white shadow-sm">
                <div className="flex flex-col justify-between gap-3 border-b border-slate-100 p-5 md:flex-row md:items-center">
                  <div>
                    <h3 className="font-bold text-[#10243b]">Реестр оборудования</h3>
                    <p className="mt-1 text-xs text-slate-400">Всего записей: {filteredEquipment.length}</p>
                  </div>
                  <div className="flex flex-col gap-2 sm:flex-row">
                    <SearchInput value={searchQuery} onChange={setSearchQuery} placeholder="Поиск оборудования..." />
                    <select value={statusFilter} onChange={e => setStatusFilter(e.target.value)} className={selectClass}>
                      <option>Все статусы</option>
                      <option>В работе</option>
                      <option>На ремонте</option>
                      <option>Ожидает ТО</option>
                    </select>
                  </div>
                </div>
                <EquipmentTable equipment={filteredEquipment} />
              </div>
            </section>
          )}

          {activePage === 'requests' && (
            <section className="space-y-6">
              <PageHeading
                eyebrow="УПРАВЛЕНИЕ РЕМОНТАМИ"
                title="Заявки на ремонт"
                description="Регистрация, контроль и отслеживание ремонтных обращений"
                button={
                  <button
                    onClick={() => setShowRequestForm(!showRequestForm)}
                    className="flex items-center justify-center gap-2 rounded-xl bg-[#1769aa] px-5 py-3 text-sm font-semibold text-white transition hover:bg-[#125991]"
                  >
                    {showRequestForm ? <X size={17} /> : <Plus size={17} />}
                    {showRequestForm ? 'Закрыть форму' : 'Создать заявку'}
                  </button>
                }
              />

              <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
                <MiniStat label="Всего заявок" value={repairRequests.length} icon={<ClipboardList size={19} />} />
                <MiniStat label="Новые" value={repairRequests.filter(item => item.status === 'Новая').length} icon={<AlertCircle size={19} />} />
                <MiniStat label="В работе" value={repairRequests.filter(item => item.status === 'В работе' || item.status === 'На ремонте').length} icon={<Wrench size={19} />} />
                <MiniStat label="Завершено" value={repairRequests.filter(item => item.status === 'Завершена').length} icon={<CheckCircle2 size={19} />} />
              </div>

              {showRequestForm && (
                <div className="rounded-2xl border border-blue-100 bg-white p-6 shadow-sm">
                  <div className="mb-5">
                    <h3 className="font-bold text-[#10243b]">Новая заявка на ремонт</h3>
                    <p className="mt-1 text-xs text-slate-500">Укажите оборудование и описание неисправности</p>
                  </div>

                  {equipment.length === 0 ? (
                    <p className="text-sm text-slate-500">Сначала добавьте оборудование в реестр.</p>
                  ) : (
                    <form onSubmit={handleAddRequest}>
                      <div className="grid gap-4 md:grid-cols-2">
                        <FormField label="Оборудование">
                          <select value={requestEquipment} onChange={e => setRequestEquipment(e.target.value)} required className={inputClass}>
                            <option value="">Выберите оборудование</option>
                            {equipment.map(item => (
                              <option key={item.id} value={item.name}>{item.name}</option>
                            ))}
                          </select>
                        </FormField>

                        <FormField label="Приоритет">
                          <select value={requestPriority} onChange={e => setRequestPriority(e.target.value)} className={inputClass}>
                            <option>Низкий</option>
                            <option>Средний</option>
                            <option>Высокий</option>
                            <option>Критический</option>
                          </select>
                        </FormField>

                        <FormField label="Ответственный">
                          <input value={requestResponsible} onChange={e => setRequestResponsible(e.target.value)} placeholder="Например, Иванов И.И." required className={inputClass} />
                        </FormField>

                        <FormField label="Описание неисправности">
                          <input value={requestDescription} onChange={e => setRequestDescription(e.target.value)} placeholder="Опишите проблему" required className={inputClass} />
                        </FormField>
                      </div>

                      <div className="mt-5 flex justify-end">
                        <button type="submit" className="rounded-xl bg-[#1769aa] px-5 py-2.5 text-sm font-semibold text-white hover:bg-[#125991]">
                          Создать заявку
                        </button>
                      </div>
                    </form>
                  )}
                </div>
              )}

              <div className="overflow-hidden rounded-2xl border border-slate-200/80 bg-white shadow-sm">
                <div className="flex flex-col justify-between gap-3 border-b border-slate-100 p-5 md:flex-row md:items-center">
                  <div>
                    <h3 className="font-bold text-[#10243b]">Реестр ремонтных заявок</h3>
                    <p className="mt-1 text-xs text-slate-400">Найдено записей: {filteredRequests.length}</p>
                  </div>
                  <div className="flex flex-col gap-2 sm:flex-row">
                    <SearchInput value={requestSearch} onChange={setRequestSearch} placeholder="Поиск заявок..." />
                    <select value={requestFilter} onChange={e => setRequestFilter(e.target.value)} className={selectClass}>
                      <option>Все статусы</option>
                      <option>Новая</option>
                      <option>В работе</option>
                      <option>На ремонте</option>
                      <option>Завершена</option>
                    </select>
                  </div>
                </div>

                <RequestsTable requests={filteredRequests} onStatusChange={updateRequestStatus} />
              </div>
            </section>
          )}

          {activePage !== 'dashboard' && activePage !== 'equipment' && activePage !== 'requests' && (
            <PlaceholderPage title={currentPage?.label ?? 'Раздел'} />
          )}
        </main>
      </div>
    </div>
  )
}

const selectClass =
  'rounded-xl border border-slate-200 bg-white px-3 py-2.5 text-xs outline-none focus:border-blue-400'

function BrandEmblem() {
  return (
    <div className="relative flex h-12 w-12 shrink-0 items-center justify-center overflow-hidden rounded-2xl border border-cyan-300/30 bg-gradient-to-br from-[#1c83bd] to-[#104d82] shadow-lg">
      <Factory size={27} strokeWidth={1.7} className="text-white" />
      <Zap size={12} fill="#67e8f9" className="absolute bottom-1.5 right-1.5 text-cyan-200" />
    </div>
  )
}

function PageHeading({
  eyebrow, title, description, button,
}: {
  eyebrow: string
  title: string
  description: string
  button: ReactNode
}) {
  return (
    <div className="flex flex-col justify-between gap-4 md:flex-row md:items-center">
      <div>
        <p className="text-xs font-medium text-blue-600">{eyebrow}</p>
        <h2 className="mt-1 text-2xl font-bold tracking-tight text-[#10243b]">{title}</h2>
        <p className="mt-1 text-sm text-slate-500">{description}</p>
      </div>
      {button}
    </div>
  )
}

function Dashboard({
  equipment, setActivePage,
}: {
  equipment: Equipment[]
  setActivePage: (page: string) => void
}) {
  const working = equipment.filter(item => item.status === 'В работе').length
  const repair = equipment.filter(item => item.status === 'На ремонте').length
  const maintenance = equipment.filter(item => item.status === 'Ожидает ТО').length

  return (
    <div className="space-y-7">
      <div className="relative overflow-hidden rounded-2xl bg-gradient-to-r from-[#10243b] via-[#153d61] to-[#1769aa] p-6 text-white shadow-xl md:p-8">
        <div className="absolute -right-10 -top-20 h-64 w-64 rounded-full border-[35px] border-white/[0.05]" />
        <div className="relative z-10 max-w-2xl">
          <div className="mb-3 inline-flex items-center gap-2 rounded-full border border-white/20 bg-white/10 px-3 py-1.5 text-[10px] font-semibold uppercase tracking-wider text-cyan-100">
            <span className="h-1.5 w-1.5 rounded-full bg-emerald-400" />
            Центр управления ТОиР
          </div>
          <h2 className="text-2xl font-bold tracking-tight md:text-3xl">Добро пожаловать в систему</h2>
          <p className="mt-2 max-w-xl text-sm leading-6 text-blue-100/80">
            Контролируйте состояние промышленного оборудования, планируйте техническое обслуживание и отслеживайте ремонтные работы в одном месте.
          </p>
          <button onClick={() => setActivePage('equipment')} className="mt-6 inline-flex items-center gap-2 rounded-xl bg-white px-4 py-2.5 text-xs font-bold text-[#14588c] hover:bg-cyan-50">
            Открыть каталог <ChevronRight size={15} />
          </button>
        </div>
        <div className="absolute right-12 top-1/2 hidden -translate-y-1/2 opacity-20 xl:block">
          <Factory size={170} strokeWidth={0.8} />
        </div>
      </div>

      <div className="flex flex-col justify-between gap-2 sm:flex-row sm:items-end">
        <div>
          <p className="text-[10px] font-bold uppercase tracking-[2px] text-blue-600">Мониторинг показателей</p>
          <h2 className="mt-1 text-xl font-bold text-[#10243b]">Сводка по предприятию</h2>
        </div>
        <p className="text-xs text-slate-400">Демонстрационные данные</p>
      </div>

      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard title="Всего оборудования" value={equipment.length} note="Единиц в реестре" icon={<Factory size={20} />} color="blue" />
        <StatCard title="В эксплуатации" value={working} note="Рабочее состояние" icon={<CheckCircle2 size={20} />} color="green" />
        <StatCard title="На ремонте" value={repair} note="Требуют восстановления" icon={<Wrench size={20} />} color="orange" />
        <StatCard title="Ожидает ТО" value={maintenance} note="Плановое обслуживание" icon={<Clock3 size={20} />} color="purple" />
      </div>

      <div className="grid gap-5 xl:grid-cols-3">
        <div className="rounded-2xl border border-slate-200/80 bg-white p-5 shadow-sm xl:col-span-2">
          <h3 className="font-bold text-[#10243b]">Выполнение ремонтных работ</h3>
          <p className="mt-1 text-xs text-slate-400">Плановые и фактические показатели</p>
          <div className="mt-5 h-64">
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={chartData}>
                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#edf1f5" />
                <XAxis dataKey="month" axisLine={false} tickLine={false} tick={{ fill: '#94a3b8', fontSize: 11 }} />
                <YAxis axisLine={false} tickLine={false} tick={{ fill: '#94a3b8', fontSize: 11 }} />
                <Tooltip />
                <Line type="monotone" dataKey="completed" name="Выполнено" stroke="#1686c9" strokeWidth={3} dot={{ r: 4 }} />
                <Line type="monotone" dataKey="planned" name="Запланировано" stroke="#a5b4c5" strokeWidth={2} strokeDasharray="5 5" dot={false} />
              </LineChart>
            </ResponsiveContainer>
          </div>
          <div className="flex gap-5 text-[11px] text-slate-500">
            <span>● Выполнено</span>
            <span>● Запланировано</span>
          </div>
        </div>

        <div className="rounded-2xl border border-slate-200/80 bg-white p-5 shadow-sm">
          <h3 className="font-bold text-[#10243b]">Техническое состояние</h3>
          <p className="mt-1 text-xs text-slate-400">Распределение оборудования</p>
          <div className="mt-7 space-y-6">
            <StatusLine label="В эксплуатации" value={working} total={equipment.length} color="bg-emerald-500" />
            <StatusLine label="На ремонте" value={repair} total={equipment.length} color="bg-orange-500" />
            <StatusLine label="Ожидает ТО" value={maintenance} total={equipment.length} color="bg-violet-500" />
          </div>
          <button onClick={() => setActivePage('equipment')} className="mt-8 w-full rounded-xl border border-blue-100 py-3 text-xs font-bold text-blue-600 hover:bg-blue-50">
            Подробный реестр
          </button>
        </div>
      </div>

      <div className="grid gap-5 lg:grid-cols-2">
        <TaskPanel
          title="Последние заявки"
          subtitle="Текущие ремонтные обращения"
          action="Все заявки"
          onAction={() => setActivePage('requests')}
          tasks={[
            { title: 'Проверка компрессора К-101', subtitle: 'ЗР-024 · Цех №1', status: 'В работе' },
            { title: 'Ремонт насоса Н-205', subtitle: 'ЗР-023 · Цех №2', status: 'На ремонте' },
            { title: 'Осмотр сепаратора С-115', subtitle: 'ЗР-022 · Цех №3', status: 'Новая' },
          ]}
        />
        <TaskPanel
          title="Ближайшие мероприятия"
          subtitle="Плановое техническое обслуживание"
          action="Открыть график"
          onAction={() => setActivePage('maintenance')}
          tasks={[
            { title: 'Осмотр турбины Т-310', subtitle: '15 ноября · Цех №1', status: 'Запланировано' },
            { title: 'Обслуживание насоса Н-205', subtitle: '18 ноября · Цех №2', status: 'Запланировано' },
            { title: 'Проверка сепаратора С-115', subtitle: '20 ноября · Цех №3', status: 'Запланировано' },
          ]}
        />
      </div>

      <div className="flex gap-3 rounded-2xl border border-amber-200/80 bg-amber-50 p-4">
        <ShieldCheck size={20} className="mt-0.5 shrink-0 text-amber-600" />
        <div>
          <p className="text-xs font-bold text-amber-900">Демонстрационный режим</p>
          <p className="mt-1 text-xs leading-5 text-amber-800">
            Приложение является учебным прототипом. Все сведения демонстрационные; подключения к реальному промышленному оборудованию нет.
          </p>
        </div>
      </div>
    </div>
  )
}

function StatCard({
  title, value, note, icon, color,
}: {
  title: string
  value: number
  note: string
  icon: ReactNode
  color: string
}) {
  const styles: Record<string, string> = {
    blue: 'bg-blue-50 text-blue-600',
    green: 'bg-emerald-50 text-emerald-600',
    orange: 'bg-orange-50 text-orange-600',
    purple: 'bg-violet-50 text-violet-600',
  }

  return (
    <div className="rounded-2xl border border-slate-200/80 bg-white p-5 shadow-sm transition hover:-translate-y-1 hover:shadow-md">
      <div className="flex items-start justify-between">
        <div>
          <p className="text-xs font-medium text-slate-500">{title}</p>
          <p className="mt-3 text-3xl font-bold tracking-tight text-[#10243b]">{value}</p>
        </div>
        <div className={`rounded-xl p-3 ${styles[color]}`}>{icon}</div>
      </div>
      <p className="mt-4 text-[11px] text-slate-400">{note}</p>
    </div>
  )
}

function MiniStat({
  label, value, icon,
}: {
  label: string
  value: number
  icon: ReactNode
}) {
  return (
    <div className="flex items-center gap-4 rounded-2xl border border-slate-200/80 bg-white p-4 shadow-sm">
      <div className="rounded-xl bg-blue-50 p-3 text-blue-600">{icon}</div>
      <div>
        <p className="text-xs text-slate-500">{label}</p>
        <p className="mt-1 text-2xl font-bold text-[#10243b]">{value}</p>
      </div>
    </div>
  )
}

function FormField({ label, children }: { label: string; children: ReactNode }) {
  return (
    <label className="block">
      <span className="mb-2 block text-xs font-semibold text-slate-600">{label}</span>
      {children}
    </label>
  )
}

function SearchInput({
  value, onChange, placeholder,
}: {
  value: string
  onChange: (value: string) => void
  placeholder: string
}) {
  return (
    <div className="relative">
      <Search size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
      <input
        value={value}
        onChange={event => onChange(event.target.value)}
        placeholder={placeholder}
        className="w-full rounded-xl border border-slate-200 py-2.5 pl-9 pr-3 text-xs outline-none transition focus:border-blue-400 sm:w-60"
      />
    </div>
  )
}

function EquipmentTable({ equipment }: { equipment: Equipment[] }) {
  if (equipment.length === 0) {
    return <EmptyState />
  }

  return (
    <div className="overflow-x-auto">
      <table className="w-full text-left text-sm">
        <thead className="bg-[#f8fafc] text-[10px] uppercase tracking-wider text-slate-400">
          <tr>
            <th className="px-5 py-4 font-bold">Инвентарный ID</th>
            <th className="px-5 py-4 font-bold">Наименование</th>
            <th className="px-5 py-4 font-bold">Местоположение</th>
            <th className="px-5 py-4 font-bold">Состояние</th>
          </tr>
        </thead>
        <tbody className="divide-y divide-slate-100">
          {equipment.map(item => (
            <tr key={item.id} className="transition hover:bg-blue-50/40">
              <td className="whitespace-nowrap px-5 py-4">
                <span className="rounded-lg bg-blue-50 px-2.5 py-1.5 text-[11px] font-bold text-blue-700">{item.id}</span>
              </td>
              <td className="whitespace-nowrap px-5 py-4 font-semibold text-[#10243b]">{item.name}</td>
              <td className="whitespace-nowrap px-5 py-4 text-slate-500">{item.location}</td>
              <td className="whitespace-nowrap px-5 py-4"><StatusBadge status={item.status} /></td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  )
}

function RequestsTable({
  requests, onStatusChange,
}: {
  requests: RepairRequest[]
  onStatusChange: (id: string, status: string) => void
}) {
  if (requests.length === 0) {
    return <EmptyState />
  }

  return (
    <div className="overflow-x-auto">
      <table className="w-full text-left text-sm">
        <thead className="bg-[#f8fafc] text-[10px] uppercase tracking-wider text-slate-400">
          <tr>
            <th className="px-5 py-4 font-bold">Номер</th>
            <th className="px-5 py-4 font-bold">Оборудование</th>
            <th className="px-5 py-4 font-bold">Описание</th>
            <th className="px-5 py-4 font-bold">Приоритет</th>
            <th className="px-5 py-4 font-bold">Дата</th>
            <th className="px-5 py-4 font-bold">Ответственный</th>
            <th className="px-5 py-4 font-bold">Статус</th>
          </tr>
        </thead>
        <tbody className="divide-y divide-slate-100">
          {requests.map(item => (
            <tr key={item.id} className="transition hover:bg-blue-50/40">
              <td className="whitespace-nowrap px-5 py-4 font-bold text-blue-700">{item.id}</td>
              <td className="whitespace-nowrap px-5 py-4">
                <p className="font-semibold text-[#10243b]">{item.equipment}</p>
                <p className="mt-1 text-[10px] text-slate-400">{item.location}</p>
              </td>
              <td className="min-w-[200px] px-5 py-4 text-xs text-slate-600">{item.description}</td>
              <td className="whitespace-nowrap px-5 py-4"><PriorityBadge priority={item.priority} /></td>
              <td className="whitespace-nowrap px-5 py-4 text-xs text-slate-500">{item.date}</td>
              <td className="whitespace-nowrap px-5 py-4 text-xs text-slate-600">{item.responsible}</td>
              <td className="whitespace-nowrap px-5 py-4">
                <select
                  value={item.status}
                  onChange={event => onStatusChange(item.id, event.target.value)}
                  className="max-w-[145px] rounded-lg border border-slate-200 bg-white px-2 py-2 text-xs outline-none focus:border-blue-400"
                >
                  <option>Новая</option>
                  <option>В работе</option>
                  <option>На ремонте</option>
                  <option>Завершена</option>
                </select>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  )
}

function PriorityBadge({ priority }: { priority: string }) {
  const styles: Record<string, string> = {
    'Низкий': 'bg-slate-100 text-slate-600',
    'Средний': 'bg-blue-50 text-blue-700',
    'Высокий': 'bg-orange-50 text-orange-700',
    'Критический': 'bg-rose-50 text-rose-700',
  }

  return (
    <span className={`rounded-full px-2.5 py-1.5 text-[10px] font-bold ${styles[priority] ?? styles['Средний']}`}>
      {priority}
    </span>
  )
}

function StatusBadge({ status }: { status: string }) {
  const styles: Record<string, string> = {
    'В работе': 'bg-emerald-50 text-emerald-700 ring-emerald-600/10',
    'На ремонте': 'bg-orange-50 text-orange-700 ring-orange-600/10',
    'Ожидает ТО': 'bg-violet-50 text-violet-700 ring-violet-600/10',
    'Запланировано': 'bg-blue-50 text-blue-700 ring-blue-600/10',
  }

  return (
    <span className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-1.5 text-[10px] font-bold ring-1 ring-inset ${styles[status] ?? 'bg-slate-100 text-slate-600 ring-slate-200'}`}>
      <span className="h-1.5 w-1.5 rounded-full bg-current" />
      {status}
    </span>
  )
}

function StatusLine({
  label, value, total, color,
}: {
  label: string
  value: number
  total: number
  color: string
}) {
  const percent = total > 0 ? (value / total) * 100 : 0

  return (
    <div>
      <div className="mb-2 flex justify-between text-xs">
        <span className="text-slate-500">{label}</span>
        <span className="font-bold text-slate-700">{value}</span>
      </div>
      <div className="h-2 overflow-hidden rounded-full bg-slate-100">
        <div className={`h-full rounded-full transition-all ${color}`} style={{ width: `${percent}%` }} />
      </div>
    </div>
  )
}

function TaskPanel({
  title, subtitle, action, onAction, tasks,
}: {
  title: string
  subtitle: string
  action: string
  onAction: () => void
  tasks: { title: string; subtitle: string; status: string }[]
}) {
  return (
    <div className="rounded-2xl border border-slate-200/80 bg-white p-5 shadow-sm">
      <div className="flex items-start justify-between gap-3">
        <div>
          <h3 className="font-bold text-[#10243b]">{title}</h3>
          <p className="mt-1 text-[11px] text-slate-400">{subtitle}</p>
        </div>
        <button onClick={onAction} className="shrink-0 text-[11px] font-bold text-blue-600 hover:text-blue-800">
          {action}
        </button>
      </div>
      <div className="mt-3">
        {tasks.map(task => (
          <div key={task.title} className="flex items-center justify-between gap-3 border-b border-slate-100 py-4 last:border-0">
            <div className="flex min-w-0 items-start gap-3">
              <span className="mt-1.5 h-2 w-2 shrink-0 rounded-full bg-blue-500" />
              <div className="min-w-0">
                <p className="truncate text-xs font-semibold text-slate-700">{task.title}</p>
                <p className="mt-1 text-[10px] text-slate-400">{task.subtitle}</p>
              </div>
            </div>
            <span className="shrink-0 text-[10px] text-slate-500">{task.status}</span>
          </div>
        ))}
      </div>
    </div>
  )
}

function EmptyState() {
  return (
    <div className="p-12 text-center">
      <Search size={28} className="mx-auto text-slate-300" />
      <p className="mt-3 text-sm font-semibold text-slate-600">Ничего не найдено</p>
      <p className="mt-1 text-xs text-slate-400">Попробуйте изменить параметры поиска</p>
    </div>
  )
}

function PlaceholderPage({ title }: { title: string }) {
  return (
    <div className="flex min-h-[430px] flex-col items-center justify-center rounded-2xl border border-slate-200 bg-white p-8 text-center shadow-sm">
      <div className="rounded-2xl bg-blue-50 p-5 text-blue-600">
        <Gauge size={34} />
      </div>
      <h2 className="mt-5 text-xl font-bold text-[#10243b]">{title}</h2>
      <p className="mt-2 max-w-md text-sm leading-6 text-slate-500">
        Раздел подготовлен для дальнейшей разработки. Здесь будут размещены инструменты управления процессами технического обслуживания и ремонта.
      </p>
      <span className="mt-5 rounded-full bg-slate-100 px-4 py-2 text-[10px] font-bold uppercase tracking-wider text-slate-500">
        В разработке
      </span>
    </div>
  )
}

export default App
