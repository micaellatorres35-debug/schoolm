<?php
// Static sample data for the Community Extension Coordinator dashboard.
$summaryCards = [
    ['label'=>'Total Extension Programs','value'=>'24','icon'=>'fa-solid fa-layer-group','tone'=>'purple'],
    ['label'=>'Upcoming Activities','value'=>'8','icon'=>'fa-solid fa-calendar-days','tone'=>'blue'],
    ['label'=>'Active Partnerships','value'=>'15','icon'=>'fa-solid fa-handshake','tone'=>'green'],
    ['label'=>'Registered Volunteers','value'=>'186','icon'=>'fa-solid fa-users','tone'=>'orange']
];
$programStatus = [
    ['label'=>'Planned','value'=>7,'percent'=>29,'tone'=>'planned'], ['label'=>'Ongoing','value'=>9,'percent'=>38,'tone'=>'ongoing'],
    ['label'=>'Completed','value'=>6,'percent'=>25,'tone'=>'completed'], ['label'=>'Pending Approval','value'=>2,'percent'=>8,'tone'=>'pending']
];
$upcomingActivities = [
    ['name'=>'Mangrove Planting Day','date'=>'Nov 28, 2026','location'=>'Barangay San Roque','status'=>'Confirmed'],
    ['name'=>'Digital Literacy Workshop','date'=>'Dec 02, 2026','location'=>'Tanza Community Center','status'=>'Preparing'],
    ['name'=>'Health and Wellness Forum','date'=>'Dec 05, 2026','location'=>'Cavite State Hall','status'=>'Confirmed'],
    ['name'=>'Livelihood Skills Seminar','date'=>'Dec 10, 2026','location'=>'Rosario Civic Center','status'=>'Pending']
];
$recentActivities = [
    ['title'=>'New extension program created','detail'=>'Sustainable Livelihood Program 2026','time'=>'18 minutes ago','icon'=>'fa-solid fa-plus'],
    ['title'=>'Community needs assessment updated','detail'=>'Barangay San Jose assessment report','time'=>'1 hour ago','icon'=>'fa-solid fa-clipboard-check'],
    ['title'=>'New partnership recorded','detail'=>'Cavite Provincial Health Office','time'=>'3 hours ago','icon'=>'fa-solid fa-handshake'],
    ['title'=>'Volunteer registered','detail'=>'Maria Santos joined Coastal Clean-up','time'=>'Yesterday','icon'=>'fa-solid fa-user-plus'],
    ['title'=>'Activity completed','detail'=>'Nutrition Awareness Orientation','time'=>'Nov 24, 2026','icon'=>'fa-solid fa-circle-check'],
    ['title'=>'Report submitted','detail'=>'Monthly Activity Accomplishment Report','time'=>'Nov 23, 2026','icon'=>'fa-solid fa-file-circle-check']
];
$pendingTasks = [
    ['title'=>'Youth Skills Development Proposal','type'=>'Proposal','due'=>'Due Nov 29','tone'=>'proposal'],
    ['title'=>'Coastal Clean-up Accomplishment','type'=>'Completion Report','due'=>'Due Dec 01','tone'=>'report'],
    ['title'=>'Barangay Health Partnership','type'=>'Approval Request','due'=>'Due Dec 03','tone'=>'approval'],
    ['title'=>'Community Needs Assessment','type'=>'Report','due'=>'Due Dec 04','tone'=>'assessment']
];
$impactCards = [
    ['label'=>'Total Beneficiaries','value'=>'2,840','icon'=>'fa-solid fa-person-circle-check'],
    ['label'=>'Communities Served','value'=>'18','icon'=>'fa-solid fa-location-dot'],
    ['label'=>'Completed Activities','value'=>'64','icon'=>'fa-solid fa-calendar-check'],
    ['label'=>'Volunteer Participation','value'=>'92%','icon'=>'fa-solid fa-users-gear']
];
/* Legacy database-backed implementation (not executed).
// Dashboard Overview Page - Main analytics and summary for College Coordinator
// require_once dirname(__DIR__) . '/classes/DatabaseHelper.php';
// require_once dirname(__DIR__) . '/classes/EventManager.php';

// $helper = new DatabaseHelper();

// // Fetch upcoming appointments and events
// $upcomingEvents = $helper->getUpcomingEvents(5);

// // Fetch ALL calendar events from Events Management (cc_events table)
// require_once dirname(dirname(dirname(__DIR__))) . '/database/db.php';
// $database = new Database();
// $conn = $database->getConnection();
// $eventManager = new EventManager($conn);

// try {
//     $calendarEventsData = $eventManager->getAllEvents();
// } catch (Exception $e) {
//     $calendarEventsData = [];
// }

// // Format calendar events by date for JavaScript with full details
// $eventsByDate = [];
// foreach ($calendarEventsData as $event) {
//     $eventDate = $event['event_date'];
//     if (!isset($eventsByDate[$eventDate])) {
//         $eventsByDate[$eventDate] = [];
//     }
    
//     // Create event object with all details
//     $eventEntry = [
//         'title' => $event['event_title'],
//         'type' => $event['event_type'] ?? 'Academic',
//         'time' => $event['start_time'],
//         'endTime' => $event['end_time'],
//         'location' => $event['location'] ?? '',
//         'description' => $event['description'] ?? '',
//         'status' => $event['status'] ?? 'upcoming',
//         'audience' => $event['target_audience'] ?? ''
//     ];
    
//     $eventsByDate[$eventDate][] = $eventEntry;
// }

// // Fetch recent activities from all modules
// $recentActivities = $helper->getRecentActivities(15);

// // ===== Priority Alerts Logic (automatic priority based on time remaining) =====
// // Use Asia/Manila timezone for all event time computations
// $tz = new DateTimeZone('Asia/Manila');
// $now = new DateTime('now', $tz);
// $priorityAlerts = [];
// $notificationAlerts = [];

// $currentEmployeeId = $_SESSION['employee_id'] ?? null;
// $currentUserId = null;
// if ($currentEmployeeId !== null) {
//     $userLookup = $conn->prepare('SELECT user_id FROM cc_user_account WHERE employee_id = :employee_id LIMIT 1');
//     $userLookup->execute([':employee_id' => (int) $currentEmployeeId]);
//     $currentUserId = (int) $userLookup->fetchColumn();
// }

// $announcementNotifications = [];
// if ($currentUserId) {
//     $announcementStmt = $conn->prepare(
//         'SELECT n.notification_id, n.title, n.message, n.notification_type, n.module, n.record_id, n.created_at,
//                 a.image_file,
//                 TRIM(CONCAT_WS(" ", e.first_name, e.last_name)) AS author_name,
//                 COALESCE(r.role_name, "Admin College Coordinator") AS author_role
//          FROM cc_notifications n
//          LEFT JOIN cc_announcements a ON a.announcement_id = n.record_id
//          LEFT JOIN em_employees e ON e.employee_id = a.created_by
//          LEFT JOIN cc_roles r ON r.role_id = e.role_id
//          WHERE n.user_id = :user_id
//            AND n.module = :module
//          ORDER BY n.created_at DESC
//          LIMIT 20'
//     );
//     $announcementStmt->execute([
//         ':user_id' => $currentUserId,
//         ':module' => 'communications',
//     ]);
//     $announcementRows = $announcementStmt->fetchAll(PDO::FETCH_ASSOC);

//     foreach ($announcementRows as $row) {
//         $createdAt = new DateTime($row['created_at'], $tz);
//         $priority = strtolower((string) ($row['notification_type'] ?? 'announcement'));
//         $message = trim((string) ($row['message'] ?? ''));
//         $authorDisplay = trim((string) ($row['author_role'] ?? ''));
//         if ($authorDisplay === '') {
//             $authorDisplay = trim((string) ($row['author_name'] ?? ''));
//         }
//         if ($authorDisplay === '') {
//             $authorDisplay = 'Admin College Coordinator';
//         }

//         $imageFile = trim((string) ($row['image_file'] ?? ''));
//         $imageUrl = $imageFile !== '' ? '/schoolm/modules/college-coor-main/uploads/announcements/' . ltrim($imageFile, '/') : '';

        $announcementNotifications[] = [
            'id' => 'announcement_' . (int) $row['notification_id'],
            'title' => trim((string) $row['title']) !== '' ? $row['title'] : 'Announcement',
            'message' => $message !== '' ? $message : 'No announcement details provided.',
            'author' => $authorDisplay,
            'image_url' => $imageUrl,
            'date' => $createdAt->format('Y-m-d'),
            'day' => $createdAt->format('j'),
            'priority' => $priority === 'urgent' ? 'urgent' : 'normal',
            'icon' => '📣',
            'badgeClass' => 'bg-info',
            'remaining' => 'Announcement',
            'startTime' => $createdAt->format('g:i A'),
            'notification' => $createdAt->format('g:i A'),
            'notification_created_iso' => $createdAt->format(DateTime::ATOM),
            'start_iso' => null,
            'end_iso' => null,
        ];
    }
}

$notificationAlerts = $announcementNotifications;
usort($notificationAlerts, function ($a, $b) {
    $aTime = $a['notification_created_iso'] ?? $a['date'] ?? '';
    $bTime = $b['notification_created_iso'] ?? $b['date'] ?? '';
    return strcmp($bTime, $aTime);
});

// Remove event-driven notification entries entirely from this dashboard bell.
// Only the announcement posts from the College Coordinator Communications & Announcements module are shown here.

// Show only the latest 4 priority alerts
$priorityAlerts = array_slice($priorityAlerts, 0, 4);

// Server timestamp (Asia/Manila) for client baseline
$serverTimestampIso = $now->format(DateTime::ATOM);

// ===== Chart Data =====

// 1. Students per Program
$studentsPerProgram = $helper->getStudentsPerProgram();
$programLabels = array_map(function($item) { return $item['program_code']; }, $studentsPerProgram);
$programData = array_map(function($item) { return (int)$item['student_count']; }, $studentsPerProgram);

// 2. Faculty Load Distribution
$facultyLoad = $helper->getFacultyLoadDistribution();
$facultyLabels = array_map(function($item) { return substr($item['faculty_name'], 0, 15); }, $facultyLoad);
$facultyUnits = array_map(function($item) { return (int)$item['total_units']; }, $facultyLoad);

// 3. Student Academic Status
$studentStatusData = $helper->getStudentAcademicStatus();
$statusLabels = array_map(function($item) { return $item['status']; }, $studentStatusData);
$statusCounts = array_map(function($item) { return (int)$item['count']; }, $studentStatusData);

// Convert to JSON for JavaScript
$chartDataJson = json_encode([
    'programLabels' => $programLabels,
    'programData' => $programData,
    'facultyLabels' => $facultyLabels,
    'facultyUnits' => $facultyUnits,
    'statusLabels' => $statusLabels,
    'statusCounts' => $statusCounts
]);
*/

?>

<div class="module-header ced-dashboard-header">
    <div>
        <span class="ced-eyebrow">Community Extension Coordinator</span>
        <h1>Dashboard Overview</h1>
        <p>Monitor programs, activities, partnerships, and community impact.</p>
    </div>
    <div class="ced-header-date"><i class="fa-regular fa-calendar"></i> November 26, 2026</div>
</div>

<div class="module-content ced-dashboard">
    <section class="ced-summary-grid" aria-label="Dashboard summary">
        <?php foreach ($summaryCards as $card): ?>
            <article class="ced-summary-card ced-tone-<?php echo $card['tone']; ?>">
                <div class="ced-summary-icon"><i class="<?php echo $card['icon']; ?>"></i></div>
                <div>
                    <p><?php echo htmlspecialchars($card['label']); ?></p>
                    <strong><?php echo htmlspecialchars($card['value']); ?></strong>
                </div>
            </article>
        <?php endforeach; ?>
    </section>

    <section class="ced-status-panel ced-panel">
        <div class="ced-panel-header">
            <div>
                <span class="ced-section-kicker">PROGRAMS</span>
                <h2>Program Status Overview</h2>
            </div>
            <span class="ced-total-label">24 total programs</span>
        </div>
        <div class="ced-status-grid">
            <?php foreach ($programStatus as $status): ?>
                <article class="ced-status-item">
                    <div class="ced-status-heading">
                        <span class="ced-status-dot ced-dot-<?php echo $status['tone']; ?>"></span>
                        <span><?php echo htmlspecialchars($status['label']); ?></span>
                        <strong><?php echo $status['value']; ?></strong>
                    </div>
                    <div class="ced-progress"><span class="ced-progress-<?php echo $status['tone']; ?>" style="width: <?php echo $status['percent']; ?>%"></span></div>
                    <small><?php echo $status['percent']; ?>% of programs</small>
                </article>
            <?php endforeach; ?>
        </div>
    </section>

    <div class="ced-main-grid">
        <section class="ced-panel ced-upcoming">
            <div class="ced-panel-header">
                <div>
                    <span class="ced-section-kicker">SCHEDULE</span>
                    <h2>Upcoming Activities</h2>
                </div>
                <button type="button" class="ced-text-button">View calendar <i class="fa-solid fa-arrow-right"></i></button>
            </div>
            <div class="ced-table-wrap">
                <table class="ced-table">
                    <thead><tr><th>Activity Name</th><th>Date</th><th>Location</th><th>Status</th><th>Action</th></tr></thead>
                    <tbody>
                        <?php foreach ($upcomingActivities as $activity): ?>
                            <tr>
                                <td><strong><?php echo htmlspecialchars($activity['name']); ?></strong></td>
                                <td><?php echo htmlspecialchars($activity['date']); ?></td>
                                <td><?php echo htmlspecialchars($activity['location']); ?></td>
                                <td><span class="ced-status-badge ced-badge-<?php echo strtolower($activity['status']); ?>"><?php echo htmlspecialchars($activity['status']); ?></span></td>
                                <td><button type="button" class="ced-action-button" aria-label="View <?php echo htmlspecialchars($activity['name']); ?>"><i class="fa-solid fa-arrow-up-right-from-square"></i></button></td>
                            </tr>
                        <?php endforeach; ?>
                    </tbody>
                </table>
            </div>
        </section>

        <aside class="ced-panel ced-impact-panel">
            <div class="ced-panel-header">
                <div>
                    <span class="ced-section-kicker">OUTCOME</span>
                    <h2>Community Impact</h2>
                </div>
            </div>
            <div class="ced-impact-grid">
                <?php foreach ($impactCards as $impact): ?>
                    <article class="ced-impact-card">
                        <div class="ced-impact-icon"><i class="<?php echo $impact['icon']; ?>"></i></div>
                        <strong><?php echo htmlspecialchars($impact['value']); ?></strong>
                        <span><?php echo htmlspecialchars($impact['label']); ?></span>
                    </article>
                <?php endforeach; ?>
            </div>
        </aside>
    </div>

    <div class="ced-bottom-grid">
        <section class="ced-panel ced-recent">
            <div class="ced-panel-header">
                <div>
                    <span class="ced-section-kicker">ACTIVITY LOG</span>
                    <h2>Recent Activities</h2>
                </div>
            </div>
            <div class="ced-activity-list">
                <?php foreach ($recentActivities as $activity): ?>
                    <article class="ced-activity-item">
                        <div class="ced-activity-icon"><i class="<?php echo $activity['icon']; ?>"></i></div>
                        <div class="ced-activity-copy">
                            <strong><?php echo htmlspecialchars($activity['title']); ?></strong>
                            <span><?php echo htmlspecialchars($activity['detail']); ?></span>
                        </div>
                        <time><?php echo htmlspecialchars($activity['time']); ?></time>
                    </article>
                <?php endforeach; ?>
            </div>
        </section>

        <section class="ced-panel ced-pending">
            <div class="ced-panel-header">
                <div>
                    <span class="ced-section-kicker">NEEDS ATTENTION</span>
                    <h2>Pending Tasks &amp; Submissions</h2>
                </div>
                <span class="ced-count-badge">4 pending</span>
            </div>
            <div class="ced-task-list">
                <?php foreach ($pendingTasks as $task): ?>
                    <article class="ced-task-item">
                        <div class="ced-task-marker ced-task-<?php echo $task['tone']; ?>"></div>
                        <div class="ced-task-copy">
                            <strong><?php echo htmlspecialchars($task['title']); ?></strong>
                            <span><?php echo htmlspecialchars($task['type']); ?> · <?php echo htmlspecialchars($task['due']); ?></span>
                        </div>
                        <button type="button" class="ced-action-button" aria-label="Open <?php echo htmlspecialchars($task['title']); ?>"><i class="fa-solid fa-chevron-right"></i></button>
                    </article>
                <?php endforeach; ?>
            </div>
        </section>
    </div>
</div>

