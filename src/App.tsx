import { Routes, Route } from 'react-router-dom';
import { LoginForm } from './components/LoginForm';
import { LeaderboardTable } from './components/dashboard/LeaderboardTable';
import { Podium } from './components/Podium';
import { PageHeader } from './components/dashboard/PageHeader';
import type { Period } from './components/dashboard/PageHeader';
import { DashboardLayout } from './components/dashboard/DashboardLayout';
import { ProfilePage } from './pages/ProfilePage';
import { StudentProfilePage } from './pages/StudentProfilePage';
import { SettingsPage } from './pages/SettingsPage';
import { useState } from 'react';
import { ProtectedRoute } from './components/ProtectedRoute';
import { PermissionRoute } from './components/PermissionRoute';
import { ScoresheetsPage } from './pages/ScoresheetsPage';
import { ScoresheetEditorPage } from './pages/ScoresheetEditorPage';
import { EventsPage } from './pages/EventsPage';
import { EventManagePage } from './pages/EventManagePage';
import { MyDefensesPage } from './pages/MyDefensesPage';
import { DefenseRoomPage } from './pages/DefenseRoomPage';
import { DefenseEvaluatePage } from './pages/DefenseEvaluatePage';
import { EventResultsPage } from './pages/EventResultsPage';
import type { TeamRowItem } from './components/dashboard/LeaderboardRow';

const teamsData: TeamRowItem[] = [
	{
		id: 't-1',
		name: 'Система анализа кода AI',
		group: 'Программная инженерия',
		hoursWorked: 140,
		score: 1420,
	},
	{
		id: 't-2',
		name: 'Умный кампус ТПУ',
		group: 'Информационные системы',
		hoursWorked: 125,
		score: 1380,
	},
	{
		id: 't-3',
		name: 'VR-тренажер лаборатории',
		group: 'Компьютерная графика',
		hoursWorked: 110,
		score: 1290,
	},
	{
		id: 't-4',
		name: 'Чат-бот приёмной комиссии',
		group: 'Программная инженерия',
		hoursWorked: 98,
		score: 1150,
	},
	{
		id: 't-5',
		name: 'Автоматизированная система графиков',
		group: 'Прикладная информатика',
		hoursWorked: 85,
		score: 1080,
	},
	{
		id: 't-6',
		name: 'Мобильный гид по кампусу',
		group: 'Информационная безопасность',
		hoursWorked: 92,
		score: 990,
	},
	{
		id: 't-7',
		name: 'Электронная очередь в деканат',
		group: 'Программная инженерия',
		hoursWorked: 76,
		score: 940,
	},
	{
		id: 't-8',
		name: 'Поиск соседей по общежитию',
		group: 'Информационные системы',
		hoursWorked: 70,
		score: 870,
	},
];

const availablePeriods: Period[] = ['week', 'month', 'semester', 'all_time'];

function App() {
	const [period, setPeriod] = useState<Period>('month');

	const sorted = [...teamsData].sort((a, b) => b.score - a.score);
	const podiumTeams = sorted.slice(0, 3);
	const tableTeams = sorted.slice(3);

	return (
		<Routes>
			<Route path="/login" element={<LoginForm />} />
			<Route
				path="/"
				element={
					<ProtectedRoute>
						<DashboardLayout>
							<PageHeader
								period={period}
								onPeriodChange={setPeriod}
								availablePeriods={availablePeriods}
							/>

							<Podium items={podiumTeams} />
							<LeaderboardTable items={tableTeams} startRank={4} />
						</DashboardLayout>
					</ProtectedRoute>
				}
			/>
			<Route
				path="/profile"
				element={
					<ProtectedRoute>
						<DashboardLayout>
							<ProfilePage />
						</DashboardLayout>
					</ProtectedRoute>
				}
			/>

			<Route
				path="/students/:id"
				element={
					<ProtectedRoute>
						<DashboardLayout>
							<StudentProfilePage />
						</DashboardLayout>
					</ProtectedRoute>
				}
			/>

			<Route
				path="/settings"
				element={
					<ProtectedRoute>
						<DashboardLayout>
							<SettingsPage />
						</DashboardLayout>
					</ProtectedRoute>
				}
			/>
			<Route
				path="/scoresheets"
				element={
					<PermissionRoute permission="organizer">
						<DashboardLayout>
							<ScoresheetsPage />
						</DashboardLayout>
					</PermissionRoute>
				}
			/>
			<Route
				path="/scoresheets/:id"
				element={
					<PermissionRoute permission="organizer">
						<DashboardLayout>
							<ScoresheetEditorPage />
						</DashboardLayout>
					</PermissionRoute>
				}
			/>
			<Route
				path="/events"
				element={
					<PermissionRoute permission="organizer">
						<DashboardLayout>
							<EventsPage />
						</DashboardLayout>
					</PermissionRoute>
				}
			/>
			<Route
				path="/events/:id"
				element={
					<PermissionRoute permission="organizer">
						<DashboardLayout>
							<EventManagePage />
						</DashboardLayout>
					</PermissionRoute>
				}
			/>
			<Route
				path="/events/:id/results"
				element={
					<PermissionRoute permission="organizer">
						<DashboardLayout>
							<EventResultsPage />
						</DashboardLayout>
					</PermissionRoute>
				}
			/>
			<Route
				path="/defenses"
				element={
					<ProtectedRoute>
						<DashboardLayout>
							<MyDefensesPage />
						</DashboardLayout>
					</ProtectedRoute>
				}
			/>
			<Route
				path="/defenses/:eventId/room/:roomId"
				element={
					<ProtectedRoute>
						<DashboardLayout>
							<DefenseRoomPage />
						</DashboardLayout>
					</ProtectedRoute>
				}
			/>
			<Route
				path="/defenses/:eventId/room/:roomId/team/:teamId"
				element={
					<ProtectedRoute>
						<DashboardLayout>
							<DefenseEvaluatePage />
						</DashboardLayout>
					</ProtectedRoute>
				}
			/>
		</Routes>
	);
}

export default App;