import type { SharedData } from '@/types';
import { Head, Link, useForm, usePage } from '@inertiajs/react';
import {
    Bell,
    BriefcaseBusiness,
    Building2,
    CalendarDays,
    CheckCircle2,
    ChevronDown,
    ChevronRight,
    CircleAlert,
    Clock3,
    Headset,
    LayoutGrid,
    Plus,
    Search,
    Tag,
    Ticket,
    UserCog,
    UserRound,
    Users,
    X,
} from 'lucide-react';
import { useState } from 'react';

const navItems = [
    { label: 'Dashboard', icon: LayoutGrid },
    { label: 'Tickets', icon: Ticket },
    { label: 'Employees', icon: Users },
    { label: 'Departments', icon: BriefcaseBusiness },
    { label: 'Categories', icon: Tag },
    { label: 'Technicians', icon: UserCog },
];

type TicketFilter = 'All' | 'Open' | 'In Progress' | 'Resolved' | 'Closed' | 'High Priority';
type DashboardTicket = {
    id: number;
    employeeId?: number;
    categoryId?: number;
    technicianId?: number | null;
    category: string;
    employee?: string;
    department?: string | null;
    technician?: string | null;
    description?: string;
    resolutionNotes?: string | null;
    priority: string;
    status: string;
    createdAt: string | null;
    resolvedAt?: string | null;
};
type TicketFormData = {
    employee_id: string;
    technician_id: string;
    category_id: string;
    priority_level: string;
    ticket_description: string;
    ticket_status: string;
};
type UpdateTicketFormData = {
    technician_id: string;
    priority_level: string;
    ticket_status: string;
    resolution_notes: string;
};
type EmployeeFormData = {
    name: string;
    department_id: string;
};
type TechnicianFormData = {
    name: string;
};
type DashboardPageProps = SharedData & {
    ticketStats: {
        total: number;
        open: number;
        resolved: number;
        highPriority: number;
    };
    recentTickets: DashboardTicket[];
    allTickets: DashboardTicket[];
    employees: { id: number; name: string; department: string | null }[];
    departments: { id: number; name: string }[];
    categories: { id: number; name: string }[];
    technicians: { id: number; name: string }[];
};

const priorityStyles: Record<string, string> = {
    High: 'bg-rose-100 text-rose-700',
    Medium: 'bg-amber-100 text-amber-700',
    Low: 'bg-emerald-100 text-emerald-700',
};

const statusStyles: Record<string, string> = {
    Open: 'bg-sky-100 text-sky-700',
    Resolved: 'bg-emerald-100 text-emerald-700',
    'In Progress': 'bg-amber-100 text-amber-700',
    Closed: 'bg-slate-100 text-slate-700',
};

export default function Dashboard() {
    const { auth, ticketStats, allTickets, employees, departments, categories, technicians } = usePage<DashboardPageProps>().props;
    const user = auth.user;
    const initials = user.name
        .split(/\s+/)
        .filter(Boolean)
        .map((part) => part[0])
        .join('')
        .toUpperCase()
        .slice(0, 2);
    const [activePage, setActivePage] = useState<(typeof navItems)[number]['label']>('Dashboard');
    const [ticketFilter, setTicketFilter] = useState<TicketFilter>('All');
    const [selectedTicketId, setSelectedTicketId] = useState<number | null>(null);
    const [searchQuery, setSearchQuery] = useState('');
    const [profileMenuOpen, setProfileMenuOpen] = useState(false);
    const [addTicketOpen, setAddTicketOpen] = useState(false);
    const [addEmployeeOpen, setAddEmployeeOpen] = useState(false);
    const [addTechnicianOpen, setAddTechnicianOpen] = useState(false);
    const ticketForm = useForm<TicketFormData>({
        employee_id: '',
        technician_id: '',
        category_id: '',
        priority_level: 'Medium',
        ticket_description: '',
        ticket_status: 'Open',
    });
    const updateForm = useForm<UpdateTicketFormData>({
        technician_id: '',
        priority_level: 'Medium',
        ticket_status: 'Open',
        resolution_notes: '',
    });
    const employeeForm = useForm<EmployeeFormData>({
        name: '',
        department_id: '',
    });
    const technicianForm = useForm<TechnicianFormData>({
        name: '',
    });
    const visibleTickets = allTickets.filter((ticket) => {
        const matchesFilter =
            ticketFilter === 'All' || (ticketFilter === 'High Priority' ? ticket.priority === 'High' : ticket.status === ticketFilter);
        const searchText = [
            ticket.id,
            ticket.category,
            ticket.employee,
            ticket.department,
            ticket.technician,
            ticket.description,
            ticket.priority,
            ticket.status,
        ]
            .filter(Boolean)
            .join(' ')
            .toLowerCase();

        return matchesFilter && searchText.includes(searchQuery.trim().toLowerCase());
    });
    const selectedTicket = allTickets.find((ticket) => ticket.id === selectedTicketId);
    const dashboardTicket =
        (selectedTicket && visibleTickets.some((ticket) => ticket.id === selectedTicket.id) ? selectedTicket : null) ?? visibleTickets[0] ?? null;
    const statCards: { label: string; value: number; icon: typeof Ticket; tone: string; filter: TicketFilter }[] = [
        { label: 'Total Tickets', value: ticketStats.total, icon: Ticket, tone: 'bg-blue-50 text-blue-600', filter: 'All' },
        { label: 'Open', value: ticketStats.open, icon: Clock3, tone: 'bg-amber-50 text-amber-600', filter: 'Open' },
        { label: 'Resolved', value: ticketStats.resolved, icon: CheckCircle2, tone: 'bg-emerald-50 text-emerald-600', filter: 'Resolved' },
        {
            label: 'High Priority',
            value: ticketStats.highPriority,
            icon: CircleAlert,
            tone: 'bg-rose-50 text-rose-600',
            filter: 'High Priority',
        },
    ];
    const openTicket = (ticket: DashboardTicket) => {
        updateForm.setData({
            technician_id: ticket.technicianId?.toString() ?? '',
            priority_level: ticket.priority,
            ticket_status: ticket.status,
            resolution_notes: ticket.resolutionNotes ?? '',
        });
        setSelectedTicketId(ticket.id);
    };

    return (
        <>
            <Head title="Dashboard" />
            <div className="flex min-h-screen bg-[#f4f7fc] text-[#17233d]">
                <aside className="sticky top-0 flex h-screen w-[76px] shrink-0 flex-col bg-[#102447] px-2 py-5 text-white shadow-xl md:w-[88px] xl:w-[220px] xl:px-4">
                    <button
                        type="button"
                        onClick={() => {
                            setActivePage('Dashboard');
                            setSelectedTicketId(null);
                        }}
                        className="mb-8 flex items-center justify-center gap-3 rounded-xl px-1 py-2 text-left xl:justify-start xl:px-2"
                        aria-label="IT Helpdesk dashboard"
                    >
                        <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[#2563eb] text-white shadow-lg shadow-blue-950/25">
                            <Headset className="h-5 w-5" />
                        </div>
                        <span className="hidden text-lg font-bold tracking-tight xl:block">IT Helpdesk</span>
                    </button>

                    <nav className="space-y-1.5">
                        {navItems.map(({ label, icon: Icon }) => (
                            <button
                                key={label}
                                type="button"
                                title={label}
                                onClick={() => {
                                    setActivePage(label);
                                    setSelectedTicketId(null);
                                }}
                                className={`flex w-full items-center justify-center gap-3 rounded-xl px-2.5 py-3 text-left text-sm font-medium transition xl:justify-start xl:px-3 ${
                                    activePage === label
                                        ? 'bg-[#2563eb] text-white shadow-lg shadow-blue-950/20'
                                        : 'text-slate-300 hover:bg-white/10 hover:text-white'
                                }`}
                            >
                                <Icon className="h-[18px] w-[18px] shrink-0" />
                                <span className="hidden xl:block">{label}</span>
                            </button>
                        ))}
                    </nav>
                </aside>

                <main className="min-w-0 flex-1 p-3 sm:p-5 xl:p-6">
                    <div className="mx-auto max-w-[1680px]">
                        <header className="sticky top-0 z-20 mb-6 flex items-center gap-3 bg-[#f4f7fc]/95 py-1 backdrop-blur">
                            <label className="relative max-w-xl min-w-0 flex-1">
                                <Search className="pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-slate-400" />
                                <input
                                    type="search"
                                    aria-label="Search tickets"
                                    value={searchQuery}
                                    onChange={(event) => setSearchQuery(event.target.value)}
                                    placeholder="Search tickets, employees, or departments..."
                                    className="h-10 w-full rounded-xl border border-[#dce4f1] bg-white pr-4 pl-10 text-sm text-slate-800 shadow-sm transition outline-none placeholder:text-slate-400 focus:border-blue-400 focus:ring-4 focus:ring-blue-100"
                                />
                            </label>

                            <div className="ml-auto flex shrink-0 items-center gap-2 sm:gap-3">
                                <span aria-label="Notifications" role="img" className="relative rounded-xl p-2 text-slate-500">
                                    <Bell className="h-5 w-5" />
                                    <span className="absolute top-1 right-1 h-2 w-2 rounded-full bg-rose-500 ring-2 ring-[#f4f7fc]" />
                                </span>
                                <div className="relative">
                                    <button
                                        type="button"
                                        aria-expanded={profileMenuOpen}
                                        onClick={() => setProfileMenuOpen((open) => !open)}
                                        className="flex items-center gap-2 rounded-full border border-[#e1e8f3] bg-white px-2.5 py-1.5 shadow-sm transition hover:border-blue-200 hover:bg-blue-50 sm:gap-2.5 sm:px-3"
                                    >
                                        <div className="flex h-8 w-8 items-center justify-center rounded-full bg-[#dce8ff] text-xs font-bold text-[#23408d]">
                                            {initials}
                                        </div>
                                        <span className="hidden max-w-32 truncate text-sm font-semibold text-slate-700 sm:block">{user.name}</span>
                                        <ChevronDown className="h-4 w-4 text-slate-500" />
                                    </button>
                                    {profileMenuOpen && (
                                        <div className="absolute right-0 z-10 mt-2 w-48 rounded-xl border border-slate-200 bg-white p-2 shadow-lg">
                                            <Link
                                                href="/settings/profile"
                                                className="block rounded-lg px-3 py-2 text-sm text-slate-700 hover:bg-slate-100"
                                            >
                                                Profile settings
                                            </Link>
                                            <Link
                                                href="/settings/appearance"
                                                className="block rounded-lg px-3 py-2 text-sm text-slate-700 hover:bg-slate-100"
                                            >
                                                Appearance
                                            </Link>
                                            <Link
                                                href="/logout"
                                                method="post"
                                                as="button"
                                                className="block w-full rounded-lg px-3 py-2 text-left text-sm text-red-600 hover:bg-red-50"
                                            >
                                                Logout
                                            </Link>
                                        </div>
                                    )}
                                </div>
                            </div>
                        </header>

                        {activePage === 'Dashboard' ? (
                            <>
                                <section className="mb-5 flex flex-wrap items-end justify-between gap-3">
                                    <div>
                                        <p className="mb-1 text-xs font-bold tracking-[0.18em] text-blue-600 uppercase">IT Helpdesk</p>
                                        <h1 className="text-2xl font-bold tracking-tight text-slate-900 sm:text-3xl">Dashboard</h1>
                                        <p className="mt-1 text-sm text-slate-500">Overview of your support tickets.</p>
                                    </div>
                                    <p className="text-xs font-medium text-slate-500">
                                        Welcome, <span className="text-slate-700">{user.name}</span>
                                    </p>
                                </section>

                                <section className="mb-5 grid grid-cols-2 gap-3 xl:grid-cols-4">
                                    {statCards.map(({ label, value, icon: Icon, tone, filter }) => (
                                        <button
                                            key={label}
                                            type="button"
                                            onClick={() => {
                                                setTicketFilter(filter);
                                                setSelectedTicketId(null);
                                                setActivePage('Tickets');
                                            }}
                                            className="rounded-2xl border border-[#e1e8f3] bg-white p-4 text-left shadow-[0_3px_12px_rgba(28,55,100,0.04)] transition hover:-translate-y-0.5 hover:border-blue-200 hover:shadow-md sm:p-5"
                                        >
                                            <div className="flex items-center justify-between">
                                                <span className={`flex h-10 w-10 items-center justify-center rounded-xl ${tone}`}>
                                                    <Icon className="h-5 w-5" />
                                                </span>
                                                <span className="text-2xl font-bold tracking-tight text-slate-900 sm:text-3xl">{value}</span>
                                            </div>
                                            <p className="mt-3 text-xs font-medium text-slate-500 sm:text-sm">{label}</p>
                                        </button>
                                    ))}
                                </section>

                                <div className="grid items-start gap-4 xl:grid-cols-[minmax(0,1fr)_320px]">
                                    <section className="min-w-0 overflow-hidden rounded-2xl border border-[#e1e8f3] bg-white shadow-[0_3px_16px_rgba(28,55,100,0.05)]">
                                        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-100 px-4 py-4 sm:px-5">
                                            <div>
                                                <h2 className="flex items-center gap-2 text-base font-bold text-slate-900">
                                                    <Ticket className="h-4 w-4 text-blue-600" />
                                                    Support Tickets
                                                </h2>
                                                <p className="mt-1 text-xs text-slate-500">
                                                    Showing {visibleTickets.length} of {allTickets.length} tickets
                                                </p>
                                            </div>
                                            <button
                                                type="button"
                                                onClick={() => setAddTicketOpen(true)}
                                                className="inline-flex items-center gap-1.5 rounded-lg bg-blue-600 px-3 py-2 text-xs font-semibold text-white shadow-sm transition hover:bg-blue-700 focus:ring-4 focus:ring-blue-100"
                                            >
                                                <Plus className="h-4 w-4" />
                                                New Ticket
                                            </button>
                                        </div>

                                        <div className="flex gap-1.5 overflow-x-auto border-b border-slate-100 px-4 py-3 sm:px-5">
                                            {(['All', 'Open', 'In Progress', 'Resolved', 'Closed', 'High Priority'] as TicketFilter[]).map(
                                                (filter) => {
                                                    const count =
                                                        filter === 'All'
                                                            ? allTickets.length
                                                            : filter === 'High Priority'
                                                              ? allTickets.filter((ticket) => ticket.priority === 'High').length
                                                              : allTickets.filter((ticket) => ticket.status === filter).length;

                                                    return (
                                                        <button
                                                            key={filter}
                                                            type="button"
                                                            onClick={() => setTicketFilter(filter)}
                                                            className={`shrink-0 rounded-lg px-2.5 py-1.5 text-xs font-semibold transition ${
                                                                ticketFilter === filter
                                                                    ? 'bg-blue-600 text-white shadow-sm'
                                                                    : 'text-slate-500 hover:bg-slate-100 hover:text-slate-800'
                                                            }`}
                                                        >
                                                            {filter} <span className="ml-1 opacity-70">{count}</span>
                                                        </button>
                                                    );
                                                },
                                            )}
                                        </div>

                                        <div className="overflow-x-auto">
                                            <table className="w-full min-w-[720px] text-left text-xs">
                                                <thead className="bg-[#f8faff] text-[10px] font-bold tracking-wide text-slate-500 uppercase">
                                                    <tr>
                                                        <th className="px-4 py-3">Ticket</th>
                                                        <th className="px-4 py-3">Employee</th>
                                                        <th className="px-4 py-3">Department</th>
                                                        <th className="px-4 py-3">Priority</th>
                                                        <th className="px-4 py-3">Status</th>
                                                        <th className="px-4 py-3">Created</th>
                                                        <th className="px-4 py-3 text-right">Action</th>
                                                    </tr>
                                                </thead>
                                                <tbody className="divide-y divide-slate-100">
                                                    {visibleTickets.slice(0, 8).map((ticket) => (
                                                        <tr
                                                            key={ticket.id}
                                                            role="button"
                                                            tabIndex={0}
                                                            onClick={() => openTicket(ticket)}
                                                            onKeyDown={(event) => {
                                                                if (event.key === 'Enter' || event.key === ' ') {
                                                                    event.preventDefault();
                                                                    openTicket(ticket);
                                                                }
                                                            }}
                                                            className={`cursor-pointer transition hover:bg-blue-50/60 ${
                                                                dashboardTicket?.id === ticket.id ? 'bg-blue-50/70' : 'bg-white'
                                                            }`}
                                                        >
                                                            <td className="px-4 py-3 font-bold text-slate-800">#{ticket.id}</td>
                                                            <td className="px-4 py-3">
                                                                <span className="block max-w-32 truncate font-semibold text-slate-700">
                                                                    {ticket.employee ?? 'Unknown employee'}
                                                                </span>
                                                                <span className="mt-0.5 block max-w-40 truncate text-[10px] text-slate-400">
                                                                    {ticket.category}
                                                                </span>
                                                            </td>
                                                            <td className="px-4 py-3 text-slate-600">{ticket.department ?? '—'}</td>
                                                            <td className="px-4 py-3">
                                                                <span
                                                                    className={`rounded-full px-2 py-1 text-[10px] font-bold ${priorityStyles[ticket.priority] ?? 'bg-slate-100 text-slate-600'}`}
                                                                >
                                                                    {ticket.priority}
                                                                </span>
                                                            </td>
                                                            <td className="px-4 py-3">
                                                                <span
                                                                    className={`rounded-full px-2 py-1 text-[10px] font-bold ${statusStyles[ticket.status] ?? 'bg-slate-100 text-slate-600'}`}
                                                                >
                                                                    {ticket.status}
                                                                </span>
                                                            </td>
                                                            <td className="px-4 py-3 whitespace-nowrap text-slate-500">{ticket.createdAt ?? '—'}</td>
                                                            <td className="px-4 py-3 text-right">
                                                                <button
                                                                    type="button"
                                                                    onClick={(event) => {
                                                                        event.stopPropagation();
                                                                        openTicket(ticket);
                                                                    }}
                                                                    className="inline-flex items-center gap-1 rounded-md px-2 py-1 font-semibold text-blue-600 hover:bg-blue-100"
                                                                >
                                                                    View <ChevronRight className="h-3.5 w-3.5" />
                                                                </button>
                                                            </td>
                                                        </tr>
                                                    ))}
                                                </tbody>
                                            </table>
                                            {visibleTickets.length === 0 && (
                                                <p className="px-4 py-10 text-center text-sm text-slate-500">
                                                    {searchQuery ? 'No tickets match your search.' : 'No tickets in this view yet.'}
                                                </p>
                                            )}
                                        </div>
                                    </section>

                                    <aside className="overflow-hidden rounded-2xl border border-[#e1e8f3] bg-white shadow-[0_3px_16px_rgba(28,55,100,0.05)]">
                                        {dashboardTicket ? (
                                            <>
                                                <div className="flex items-center justify-between border-b border-slate-100 px-4 py-4">
                                                    <h2 className="flex items-center gap-2 text-sm font-bold text-slate-900">
                                                        <Ticket className="h-4 w-4 text-blue-600" />
                                                        Ticket Details
                                                    </h2>
                                                    {selectedTicketId !== null && (
                                                        <button
                                                            type="button"
                                                            aria-label="Clear selected ticket"
                                                            onClick={() => setSelectedTicketId(null)}
                                                            className="rounded-md p-1 text-slate-400 hover:bg-slate-100 hover:text-slate-700"
                                                        >
                                                            <X className="h-4 w-4" />
                                                        </button>
                                                    )}
                                                </div>
                                                <div className="space-y-4 p-4">
                                                    <div className="flex items-start justify-between gap-3">
                                                        <div>
                                                            <p className="text-xl font-extrabold tracking-tight text-slate-900">
                                                                #{dashboardTicket.id}
                                                            </p>
                                                            <p className="mt-1 text-sm font-semibold text-slate-800">{dashboardTicket.category}</p>
                                                        </div>
                                                        <span
                                                            className={`shrink-0 rounded-full px-2.5 py-1 text-[10px] font-bold ${priorityStyles[dashboardTicket.priority] ?? 'bg-slate-100 text-slate-600'}`}
                                                        >
                                                            {dashboardTicket.priority} Priority
                                                        </span>
                                                    </div>

                                                    <div className="grid grid-cols-3 gap-2">
                                                        {(['Open', 'In Progress', 'Resolved'] as const).map((stage, index) => {
                                                            const currentStage =
                                                                dashboardTicket.status === 'Closed'
                                                                    ? 2
                                                                    : ['Open', 'In Progress', 'Resolved'].indexOf(dashboardTicket.status);
                                                            const completed = index <= currentStage;

                                                            return (
                                                                <div key={stage} className="text-center">
                                                                    <div
                                                                        className={`mx-auto mb-1 flex h-6 w-6 items-center justify-center rounded-full ${
                                                                            completed ? 'bg-blue-600 text-white' : 'bg-slate-100 text-slate-400'
                                                                        }`}
                                                                    >
                                                                        <CheckCircle2 className="h-3.5 w-3.5" />
                                                                    </div>
                                                                    <span className="text-[9px] font-medium text-slate-500">{stage}</span>
                                                                </div>
                                                            );
                                                        })}
                                                    </div>

                                                    <div className="rounded-xl bg-[#f7f9fd] p-3">
                                                        <h3 className="mb-1.5 flex items-center gap-1.5 text-[10px] font-bold tracking-wide text-slate-500 uppercase">
                                                            <Ticket className="h-3.5 w-3.5" /> Description
                                                        </h3>
                                                        <p className="text-xs leading-relaxed text-slate-700">
                                                            {dashboardTicket.description || 'No description provided.'}
                                                        </p>
                                                    </div>

                                                    {dashboardTicket.resolutionNotes && (
                                                        <div className="rounded-xl bg-[#f7f9fd] p-3">
                                                            <h3 className="mb-1.5 text-[10px] font-bold tracking-wide text-slate-500 uppercase">
                                                                Resolution Notes
                                                            </h3>
                                                            <p className="text-xs leading-relaxed text-slate-700">
                                                                {dashboardTicket.resolutionNotes}
                                                            </p>
                                                        </div>
                                                    )}

                                                    <dl className="space-y-3 border-t border-slate-100 pt-4 text-xs">
                                                        <div className="flex items-center gap-2.5">
                                                            <UserRound className="h-4 w-4 shrink-0 text-slate-400" />
                                                            <div className="min-w-0">
                                                                <dt className="text-[10px] text-slate-400">Employee</dt>
                                                                <dd className="truncate font-semibold text-slate-700">
                                                                    {dashboardTicket.employee ?? 'Unknown employee'}
                                                                </dd>
                                                            </div>
                                                        </div>
                                                        <div className="flex items-center gap-2.5">
                                                            <Building2 className="h-4 w-4 shrink-0 text-slate-400" />
                                                            <div className="min-w-0">
                                                                <dt className="text-[10px] text-slate-400">Department</dt>
                                                                <dd className="truncate font-semibold text-slate-700">
                                                                    {dashboardTicket.department ?? 'Unassigned'}
                                                                </dd>
                                                            </div>
                                                        </div>
                                                        <div className="flex items-center gap-2.5">
                                                            <UserCog className="h-4 w-4 shrink-0 text-slate-400" />
                                                            <div className="min-w-0">
                                                                <dt className="text-[10px] text-slate-400">Technician</dt>
                                                                <dd className="truncate font-semibold text-slate-700">
                                                                    {dashboardTicket.technician ?? 'Unassigned'}
                                                                </dd>
                                                            </div>
                                                        </div>
                                                        <div className="flex items-center gap-2.5">
                                                            <CalendarDays className="h-4 w-4 shrink-0 text-slate-400" />
                                                            <div className="min-w-0">
                                                                <dt className="text-[10px] text-slate-400">Created</dt>
                                                                <dd className="truncate font-semibold text-slate-700">
                                                                    {dashboardTicket.createdAt ?? '—'}
                                                                </dd>
                                                            </div>
                                                        </div>
                                                        {dashboardTicket.resolvedAt && (
                                                            <div className="flex items-center gap-2.5">
                                                                <CheckCircle2 className="h-4 w-4 shrink-0 text-emerald-500" />
                                                                <div className="min-w-0">
                                                                    <dt className="text-[10px] text-slate-400">Resolved at</dt>
                                                                    <dd className="truncate font-semibold text-slate-700">
                                                                        {dashboardTicket.resolvedAt}
                                                                    </dd>
                                                                </div>
                                                            </div>
                                                        )}
                                                    </dl>

                                                    {dashboardTicket.status === 'Closed' ? (
                                                        <div className="rounded-lg bg-slate-100 px-3 py-2.5 text-[11px] font-medium text-slate-600">
                                                            This ticket is closed. Editing is disabled.
                                                        </div>
                                                    ) : (
                                                        <button
                                                            type="button"
                                                            onClick={() => {
                                                                openTicket(dashboardTicket);
                                                                setActivePage('Tickets');
                                                            }}
                                                            className="w-full rounded-lg bg-blue-600 px-4 py-2.5 text-xs font-semibold text-white transition hover:bg-blue-700 focus:ring-4 focus:ring-blue-100"
                                                        >
                                                            Manage Ticket
                                                        </button>
                                                    )}
                                                </div>
                                            </>
                                        ) : (
                                            <div className="p-8 text-center">
                                                <Ticket className="mx-auto h-8 w-8 text-slate-300" />
                                                <p className="mt-3 text-sm font-semibold text-slate-700">No ticket selected</p>
                                                <p className="mt-1 text-xs text-slate-500">Choose a ticket to view its details.</p>
                                            </div>
                                        )}
                                    </aside>
                                </div>
                            </>
                        ) : (
                            <section className="rounded-[26px] border border-[#dbe4f4] bg-white/80 p-6 shadow-[0_14px_28px_rgba(80,109,160,0.08)]">
                                {selectedTicket ? (
                                    <>
                                        <button
                                            type="button"
                                            onClick={() => setSelectedTicketId(null)}
                                            className="mb-5 text-sm font-medium text-[#2a4d92] hover:underline"
                                        >
                                            ← Back to {activePage}
                                        </button>
                                        <h1 className="text-3xl font-bold text-slate-800">Ticket {selectedTicket.id}</h1>
                                        <p className="mt-3 text-slate-600">{selectedTicket.category}</p>
                                        <div className="mt-4 flex gap-2">
                                            <span className={`rounded-full px-3 py-1 text-sm font-semibold ${statusStyles[selectedTicket.status]}`}>
                                                {selectedTicket.status}
                                            </span>
                                            <span
                                                className={`rounded-full px-3 py-1 text-sm font-semibold ${priorityStyles[selectedTicket.priority]}`}
                                            >
                                                {selectedTicket.priority} Priority
                                            </span>
                                        </div>
                                        <p className="mt-4 text-sm text-slate-500">Created {selectedTicket.createdAt}</p>
                                        <p className="mt-6 whitespace-pre-wrap text-slate-700">{selectedTicket.description}</p>
                                        <dl className="mt-6 grid gap-3 border-t border-slate-200 pt-5 text-sm sm:grid-cols-2">
                                            <div>
                                                <dt className="font-medium text-slate-500">Employee</dt>
                                                <dd className="mt-1 text-slate-800">{selectedTicket.employee}</dd>
                                            </div>
                                            <div>
                                                <dt className="font-medium text-slate-500">Assigned technician</dt>
                                                <dd className="mt-1 text-slate-800">{selectedTicket.technician ?? 'Unassigned'}</dd>
                                            </div>
                                        </dl>
                                        {selectedTicket.resolutionNotes && (
                                            <div className="mt-5 rounded-xl bg-[#f4f7ff] p-4">
                                                <h2 className="text-sm font-semibold text-slate-600">Resolution notes</h2>
                                                <p className="mt-1 whitespace-pre-wrap text-slate-800">{selectedTicket.resolutionNotes}</p>
                                            </div>
                                        )}
                                        {selectedTicket.status === 'Closed' ? (
                                            <p className="mt-6 rounded-xl bg-slate-100 p-4 text-sm text-slate-600">
                                                This ticket is closed and can no longer be edited.
                                            </p>
                                        ) : (
                                            <form
                                                onSubmit={(event) => {
                                                    event.preventDefault();
                                                    updateForm.patch(`/support-tickets/${selectedTicket.id}`, {
                                                        preserveScroll: true,
                                                    });
                                                }}
                                                className="mt-6 space-y-4 border-t border-slate-200 pt-5"
                                            >
                                                <h2 className="text-lg font-semibold text-slate-800">Update ticket</h2>
                                                <div className="grid gap-4 sm:grid-cols-3">
                                                    <label className="block text-sm font-medium text-slate-700">
                                                        Status
                                                        <select
                                                            value={updateForm.data.ticket_status}
                                                            onChange={(event) => updateForm.setData('ticket_status', event.target.value)}
                                                            className="mt-1.5 block w-full rounded-lg border border-slate-300 px-3 py-2.5 font-normal"
                                                        >
                                                            <option>Open</option>
                                                            <option>In Progress</option>
                                                            <option>Resolved</option>
                                                            <option>Closed</option>
                                                        </select>
                                                        {updateForm.errors.ticket_status && (
                                                            <span className="mt-1 block text-xs text-red-600">{updateForm.errors.ticket_status}</span>
                                                        )}
                                                    </label>
                                                    <label className="block text-sm font-medium text-slate-700">
                                                        Priority
                                                        <select
                                                            value={updateForm.data.priority_level}
                                                            onChange={(event) => updateForm.setData('priority_level', event.target.value)}
                                                            className="mt-1.5 block w-full rounded-lg border border-slate-300 px-3 py-2.5 font-normal"
                                                        >
                                                            <option>Low</option>
                                                            <option>Medium</option>
                                                            <option>High</option>
                                                        </select>
                                                        {updateForm.errors.priority_level && (
                                                            <span className="mt-1 block text-xs text-red-600">
                                                                {updateForm.errors.priority_level}
                                                            </span>
                                                        )}
                                                    </label>
                                                    <label className="block text-sm font-medium text-slate-700">
                                                        Assigned technician
                                                        <select
                                                            value={updateForm.data.technician_id}
                                                            onChange={(event) => updateForm.setData('technician_id', event.target.value)}
                                                            className="mt-1.5 block w-full rounded-lg border border-slate-300 px-3 py-2.5 font-normal"
                                                        >
                                                            <option value="">Unassigned</option>
                                                            {technicians.map((technician) => (
                                                                <option key={technician.id} value={technician.id}>
                                                                    {technician.name}
                                                                </option>
                                                            ))}
                                                        </select>
                                                        {updateForm.errors.technician_id && (
                                                            <span className="mt-1 block text-xs text-red-600">{updateForm.errors.technician_id}</span>
                                                        )}
                                                    </label>
                                                </div>
                                                <label className="block text-sm font-medium text-slate-700">
                                                    Resolution notes
                                                    <textarea
                                                        value={updateForm.data.resolution_notes}
                                                        onChange={(event) => updateForm.setData('resolution_notes', event.target.value)}
                                                        rows={3}
                                                        className="mt-1.5 block w-full resize-y rounded-lg border border-slate-300 px-3 py-2.5 font-normal"
                                                    />
                                                    {updateForm.errors.resolution_notes && (
                                                        <span className="mt-1 block text-xs text-red-600">{updateForm.errors.resolution_notes}</span>
                                                    )}
                                                </label>
                                                <button
                                                    type="submit"
                                                    disabled={updateForm.processing}
                                                    className="rounded-xl bg-[#3158a5] px-5 py-2.5 text-sm font-semibold text-white hover:bg-[#27498d] disabled:cursor-not-allowed disabled:opacity-50"
                                                >
                                                    {updateForm.processing ? 'Saving…' : 'Save Changes'}
                                                </button>
                                            </form>
                                        )}
                                    </>
                                ) : activePage === 'Tickets' ? (
                                    <>
                                        <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
                                            <div>
                                                <h1 className="text-3xl font-bold text-slate-800">Tickets</h1>
                                                <p className="mt-1 text-slate-500">Showing {ticketFilter.toLowerCase()} tickets</p>
                                            </div>
                                            {ticketFilter !== 'All' && (
                                                <button
                                                    type="button"
                                                    onClick={() => setTicketFilter('All')}
                                                    className="text-sm font-medium text-[#2a4d92] hover:underline"
                                                >
                                                    Clear filter
                                                </button>
                                            )}
                                            <button
                                                type="button"
                                                onClick={() => setAddTicketOpen(true)}
                                                className="inline-flex items-center gap-2 rounded-xl bg-[#3158a5] px-4 py-2.5 text-sm font-semibold text-white shadow-sm transition hover:bg-[#27498d]"
                                            >
                                                <Plus className="h-4 w-4" />
                                                Add Ticket
                                            </button>
                                        </div>
                                        <div className="divide-y divide-[#edf2fb]">
                                            {visibleTickets.map((ticket) => (
                                                <button
                                                    key={ticket.id}
                                                    type="button"
                                                    onClick={() => openTicket(ticket)}
                                                    className="flex w-full items-center justify-between gap-4 px-2 py-4 text-left hover:bg-[#f3f7ff]"
                                                >
                                                    <span>
                                                        <span className="block font-semibold text-slate-800">
                                                            {ticket.id} · {ticket.category}
                                                        </span>
                                                        <span className="mt-1 block text-sm text-slate-500">{ticket.createdAt}</span>
                                                    </span>
                                                    <span className={`rounded-full px-3 py-1 text-sm font-semibold ${statusStyles[ticket.status]}`}>
                                                        {ticket.status}
                                                    </span>
                                                </button>
                                            ))}
                                            {visibleTickets.length === 0 && (
                                                <p className="py-8 text-center text-slate-500">No tickets match this filter.</p>
                                            )}
                                        </div>
                                    </>
                                ) : activePage === 'Employees' ? (
                                    <>
                                        <div className="mb-5 flex flex-wrap items-end justify-between gap-3">
                                            <div>
                                                <h1 className="text-3xl font-bold text-slate-800">Employees</h1>
                                                <p className="mt-1 text-slate-500">Employees registered in the helpdesk system.</p>
                                            </div>
                                            <span className="rounded-full bg-[#dfe8ff] px-3 py-1 text-sm font-semibold text-[#2f4d93]">
                                                {employees.length} {employees.length === 1 ? 'employee' : 'employees'}
                                            </span>
                                            <button
                                                type="button"
                                                onClick={() => setAddEmployeeOpen(true)}
                                                className="inline-flex items-center gap-2 rounded-xl bg-[#3158a5] px-4 py-2.5 text-sm font-semibold text-white shadow-sm transition hover:bg-[#27498d]"
                                            >
                                                <Plus className="h-4 w-4" />
                                                Add Employee
                                            </button>
                                        </div>
                                        {employees.length > 0 ? (
                                            <div className="overflow-hidden rounded-xl border border-[#dfe8f5]">
                                                <table className="min-w-full divide-y divide-[#dfe8f5] bg-white text-left">
                                                    <thead className="bg-[#f5f8ff] text-sm font-semibold text-slate-700">
                                                        <tr>
                                                            <th className="px-4 py-3">Employee ID</th>
                                                            <th className="px-4 py-3">Name</th>
                                                            <th className="px-4 py-3">Department</th>
                                                        </tr>
                                                    </thead>
                                                    <tbody className="divide-y divide-[#edf2fb] text-sm text-slate-700">
                                                        {employees.map((employee) => (
                                                            <tr key={employee.id} className="hover:bg-[#f9fbff]">
                                                                <td className="px-4 py-3 font-medium">#{employee.id}</td>
                                                                <td className="px-4 py-3">{employee.name}</td>
                                                                <td className="px-4 py-3">{employee.department ?? 'No department assigned'}</td>
                                                            </tr>
                                                        ))}
                                                    </tbody>
                                                </table>
                                            </div>
                                        ) : (
                                            <div className="rounded-xl bg-[#f4f7ff] p-8 text-center">
                                                <p className="font-medium text-slate-700">No employee records to display.</p>
                                            </div>
                                        )}
                                    </>
                                ) : activePage === 'Technicians' ? (
                                    <>
                                        <div className="mb-5 flex flex-wrap items-end justify-between gap-3">
                                            <div>
                                                <h1 className="text-3xl font-bold text-slate-800">Technicians</h1>
                                                <p className="mt-1 text-slate-500">Technicians available to handle support tickets.</p>
                                            </div>
                                            <span className="rounded-full bg-[#dfe8ff] px-3 py-1 text-sm font-semibold text-[#2f4d93]">
                                                {technicians.length} {technicians.length === 1 ? 'technician' : 'technicians'}
                                            </span>
                                            <button
                                                type="button"
                                                onClick={() => setAddTechnicianOpen(true)}
                                                className="inline-flex items-center gap-2 rounded-xl bg-[#3158a5] px-4 py-2.5 text-sm font-semibold text-white shadow-sm transition hover:bg-[#27498d]"
                                            >
                                                <Plus className="h-4 w-4" />
                                                Add Technician
                                            </button>
                                        </div>
                                        {technicians.length > 0 ? (
                                            <div className="overflow-hidden rounded-xl border border-[#dfe8f5]">
                                                <table className="min-w-full divide-y divide-[#dfe8f5] bg-white text-left">
                                                    <thead className="bg-[#f5f8ff] text-sm font-semibold text-slate-700">
                                                        <tr>
                                                            <th className="px-4 py-3">Technician ID</th>
                                                            <th className="px-4 py-3">Name</th>
                                                        </tr>
                                                    </thead>
                                                    <tbody className="divide-y divide-[#edf2fb] text-sm text-slate-700">
                                                        {technicians.map((technician) => (
                                                            <tr key={technician.id} className="hover:bg-[#f9fbff]">
                                                                <td className="px-4 py-3 font-medium">#{technician.id}</td>
                                                                <td className="px-4 py-3">{technician.name}</td>
                                                            </tr>
                                                        ))}
                                                    </tbody>
                                                </table>
                                            </div>
                                        ) : (
                                            <div className="rounded-xl bg-[#f4f7ff] p-8 text-center">
                                                <p className="font-medium text-slate-700">No technician records to display.</p>
                                            </div>
                                        )}
                                    </>
                                ) : (
                                    <>
                                        <h1 className="text-3xl font-bold text-slate-800">{activePage}</h1>
                                        <div className="mt-6 rounded-xl bg-[#f4f7ff] p-8 text-center">
                                            <p className="font-medium text-slate-700">No {activePage.toLowerCase()} records to display.</p>
                                        </div>
                                    </>
                                )}
                            </section>
                        )}
                    </div>
                </main>
            </div>
            {addTicketOpen && (
                <div className="fixed inset-0 z-30 flex items-center justify-center overflow-y-auto bg-slate-950/40 p-4">
                    <section
                        role="dialog"
                        aria-modal="true"
                        aria-labelledby="add-ticket-title"
                        className="my-auto w-full max-w-2xl rounded-2xl bg-white p-6 shadow-2xl"
                    >
                        <div className="mb-6 flex items-start justify-between gap-4">
                            <div>
                                <h2 id="add-ticket-title" className="text-2xl font-bold text-slate-800">
                                    Create support ticket
                                </h2>
                                <p className="mt-1 text-sm text-slate-500">Describe the issue and choose who reported it.</p>
                            </div>
                            <button
                                type="button"
                                onClick={() => setAddTicketOpen(false)}
                                className="rounded-lg px-3 py-1 text-2xl leading-none text-slate-500 hover:bg-slate-100"
                                aria-label="Close form"
                            >
                                ×
                            </button>
                        </div>
                        {employees.length === 0 || categories.length === 0 ? (
                            <p role="alert" className="mb-5 rounded-xl bg-amber-50 p-4 text-sm text-amber-800">
                                Add at least one employee and one issue category before creating a ticket.
                            </p>
                        ) : null}
                        <form
                            onSubmit={(event) => {
                                event.preventDefault();
                                ticketForm.post('/support-tickets', {
                                    preserveScroll: true,
                                    onSuccess: () => {
                                        ticketForm.reset();
                                        setAddTicketOpen(false);
                                    },
                                });
                            }}
                            className="space-y-4"
                        >
                            <div className="grid gap-4 sm:grid-cols-2">
                                <label className="block text-sm font-medium text-slate-700">
                                    Employee
                                    <select
                                        value={ticketForm.data.employee_id}
                                        onChange={(event) => ticketForm.setData('employee_id', event.target.value)}
                                        className="mt-1.5 block w-full rounded-lg border border-slate-300 px-3 py-2.5 font-normal"
                                        required
                                    >
                                        <option value="">Select employee</option>
                                        {employees.map((employee) => (
                                            <option key={employee.id} value={employee.id}>
                                                {employee.name}
                                                {employee.department ? ` · ${employee.department}` : ''}
                                            </option>
                                        ))}
                                    </select>
                                    {ticketForm.errors.employee_id && (
                                        <span className="mt-1 block text-xs text-red-600">{ticketForm.errors.employee_id}</span>
                                    )}
                                </label>
                                <label className="block text-sm font-medium text-slate-700">
                                    Issue category
                                    <select
                                        value={ticketForm.data.category_id}
                                        onChange={(event) => ticketForm.setData('category_id', event.target.value)}
                                        className="mt-1.5 block w-full rounded-lg border border-slate-300 px-3 py-2.5 font-normal"
                                        required
                                    >
                                        <option value="">Select category</option>
                                        {categories.map((category) => (
                                            <option key={category.id} value={category.id}>
                                                {category.name}
                                            </option>
                                        ))}
                                    </select>
                                    {ticketForm.errors.category_id && (
                                        <span className="mt-1 block text-xs text-red-600">{ticketForm.errors.category_id}</span>
                                    )}
                                </label>
                                <label className="block text-sm font-medium text-slate-700">
                                    Priority
                                    <select
                                        value={ticketForm.data.priority_level}
                                        onChange={(event) => ticketForm.setData('priority_level', event.target.value)}
                                        className="mt-1.5 block w-full rounded-lg border border-slate-300 px-3 py-2.5 font-normal"
                                        required
                                    >
                                        <option>Low</option>
                                        <option>Medium</option>
                                        <option>High</option>
                                    </select>
                                </label>
                                <label className="block text-sm font-medium text-slate-700">
                                    Assign technician <span className="font-normal text-slate-400">(optional)</span>
                                    <select
                                        value={ticketForm.data.technician_id}
                                        onChange={(event) => ticketForm.setData('technician_id', event.target.value)}
                                        className="mt-1.5 block w-full rounded-lg border border-slate-300 px-3 py-2.5 font-normal"
                                    >
                                        <option value="">Unassigned</option>
                                        {technicians.map((technician) => (
                                            <option key={technician.id} value={technician.id}>
                                                {technician.name}
                                            </option>
                                        ))}
                                    </select>
                                </label>
                            </div>
                            <label className="block text-sm font-medium text-slate-700">
                                Ticket description
                                <textarea
                                    value={ticketForm.data.ticket_description}
                                    onChange={(event) => ticketForm.setData('ticket_description', event.target.value)}
                                    rows={4}
                                    className="mt-1.5 block w-full resize-y rounded-lg border border-slate-300 px-3 py-2.5 font-normal"
                                    required
                                />
                                {ticketForm.errors.ticket_description && (
                                    <span className="mt-1 block text-xs text-red-600">{ticketForm.errors.ticket_description}</span>
                                )}
                            </label>
                            <div className="flex justify-end gap-3 pt-2">
                                <button
                                    type="button"
                                    onClick={() => setAddTicketOpen(false)}
                                    className="rounded-xl border border-slate-300 px-4 py-2.5 text-sm font-semibold text-slate-700 hover:bg-slate-50"
                                >
                                    Cancel
                                </button>
                                <button
                                    type="submit"
                                    disabled={ticketForm.processing || employees.length === 0 || categories.length === 0}
                                    className="rounded-xl bg-[#3158a5] px-5 py-2.5 text-sm font-semibold text-white hover:bg-[#27498d] disabled:cursor-not-allowed disabled:opacity-50"
                                >
                                    {ticketForm.processing ? 'Creating…' : 'Create Ticket'}
                                </button>
                            </div>
                        </form>
                    </section>
                </div>
            )}
            {addEmployeeOpen && (
                <div className="fixed inset-0 z-30 flex items-center justify-center overflow-y-auto bg-slate-950/40 p-4">
                    <section
                        role="dialog"
                        aria-modal="true"
                        aria-labelledby="add-employee-title"
                        className="my-auto w-full max-w-lg rounded-2xl bg-white p-6 shadow-2xl"
                    >
                        <div className="mb-6 flex items-start justify-between gap-4">
                            <div>
                                <h2 id="add-employee-title" className="text-2xl font-bold text-slate-800">
                                    Add employee
                                </h2>
                                <p className="mt-1 text-sm text-slate-500">Enter the employee name and department.</p>
                            </div>
                            <button
                                type="button"
                                onClick={() => setAddEmployeeOpen(false)}
                                className="rounded-lg px-3 py-1 text-2xl leading-none text-slate-500 hover:bg-slate-100"
                                aria-label="Close form"
                            >
                                ×
                            </button>
                        </div>
                        {departments.length === 0 && (
                            <p role="alert" className="mb-5 rounded-xl bg-amber-50 p-4 text-sm text-amber-800">
                                Add a department before creating an employee record.
                            </p>
                        )}
                        <form
                            onSubmit={(event) => {
                                event.preventDefault();
                                employeeForm.post('/employees', {
                                    preserveScroll: true,
                                    onSuccess: () => {
                                        employeeForm.reset();
                                        setAddEmployeeOpen(false);
                                    },
                                });
                            }}
                            className="space-y-4"
                        >
                            <label className="block text-sm font-medium text-slate-700">
                                Employee name
                                <input
                                    type="text"
                                    value={employeeForm.data.name}
                                    onChange={(event) => employeeForm.setData('name', event.target.value)}
                                    maxLength={255}
                                    required
                                    className="mt-1.5 block w-full rounded-lg border border-slate-300 px-3 py-2.5 font-normal"
                                />
                                {employeeForm.errors.name && <span className="mt-1 block text-xs text-red-600">{employeeForm.errors.name}</span>}
                            </label>
                            <label className="block text-sm font-medium text-slate-700">
                                Department
                                <select
                                    value={employeeForm.data.department_id}
                                    onChange={(event) => employeeForm.setData('department_id', event.target.value)}
                                    required
                                    className="mt-1.5 block w-full rounded-lg border border-slate-300 px-3 py-2.5 font-normal"
                                >
                                    <option value="">Select department</option>
                                    {departments.map((department) => (
                                        <option key={department.id} value={department.id}>
                                            {department.name}
                                        </option>
                                    ))}
                                </select>
                                {employeeForm.errors.department_id && (
                                    <span className="mt-1 block text-xs text-red-600">{employeeForm.errors.department_id}</span>
                                )}
                            </label>
                            <div className="flex justify-end gap-3 pt-2">
                                <button
                                    type="button"
                                    onClick={() => setAddEmployeeOpen(false)}
                                    className="rounded-xl border border-slate-300 px-4 py-2.5 text-sm font-semibold text-slate-700 hover:bg-slate-50"
                                >
                                    Cancel
                                </button>
                                <button
                                    type="submit"
                                    disabled={employeeForm.processing || departments.length === 0}
                                    className="rounded-xl bg-[#3158a5] px-5 py-2.5 text-sm font-semibold text-white hover:bg-[#27498d] disabled:cursor-not-allowed disabled:opacity-50"
                                >
                                    {employeeForm.processing ? 'Saving…' : 'Save Employee'}
                                </button>
                            </div>
                        </form>
                    </section>
                </div>
            )}
            {addTechnicianOpen && (
                <div className="fixed inset-0 z-30 flex items-center justify-center overflow-y-auto bg-slate-950/40 p-4">
                    <section
                        role="dialog"
                        aria-modal="true"
                        aria-labelledby="add-technician-title"
                        className="my-auto w-full max-w-lg rounded-2xl bg-white p-6 shadow-2xl"
                    >
                        <div className="mb-6 flex items-start justify-between gap-4">
                            <div>
                                <h2 id="add-technician-title" className="text-2xl font-bold text-slate-800">
                                    Add technician
                                </h2>
                                <p className="mt-1 text-sm text-slate-500">Enter the technician name.</p>
                            </div>
                            <button
                                type="button"
                                onClick={() => setAddTechnicianOpen(false)}
                                className="rounded-lg px-3 py-1 text-2xl leading-none text-slate-500 hover:bg-slate-100"
                                aria-label="Close form"
                            >
                                ×
                            </button>
                        </div>
                        <form
                            onSubmit={(event) => {
                                event.preventDefault();
                                technicianForm.post('/technicians', {
                                    preserveScroll: true,
                                    onSuccess: () => {
                                        technicianForm.reset();
                                        setAddTechnicianOpen(false);
                                    },
                                });
                            }}
                            className="space-y-4"
                        >
                            <label className="block text-sm font-medium text-slate-700">
                                Technician name
                                <input
                                    type="text"
                                    value={technicianForm.data.name}
                                    onChange={(event) => technicianForm.setData('name', event.target.value)}
                                    maxLength={255}
                                    required
                                    className="mt-1.5 block w-full rounded-lg border border-slate-300 px-3 py-2.5 font-normal"
                                />
                                {technicianForm.errors.name && <span className="mt-1 block text-xs text-red-600">{technicianForm.errors.name}</span>}
                            </label>
                            <div className="flex justify-end gap-3 pt-2">
                                <button
                                    type="button"
                                    onClick={() => setAddTechnicianOpen(false)}
                                    className="rounded-xl border border-slate-300 px-4 py-2.5 text-sm font-semibold text-slate-700 hover:bg-slate-50"
                                >
                                    Cancel
                                </button>
                                <button
                                    type="submit"
                                    disabled={technicianForm.processing}
                                    className="rounded-xl bg-[#3158a5] px-5 py-2.5 text-sm font-semibold text-white hover:bg-[#27498d] disabled:cursor-not-allowed disabled:opacity-50"
                                >
                                    {technicianForm.processing ? 'Saving…' : 'Save Technician'}
                                </button>
                            </div>
                        </form>
                    </section>
                </div>
            )}
        </>
    );
}
