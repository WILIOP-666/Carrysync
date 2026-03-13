import FullCalendar from '@fullcalendar/react';
import dayGridPlugin from '@fullcalendar/daygrid';
import timeGridPlugin from '@fullcalendar/timegrid';
import listPlugin from '@fullcalendar/list';
import interactionPlugin from '@fullcalendar/interaction';

interface TimelineProps {
    events: any[];
    onEventClick?: (taskId: string | number, taskData?: any) => void;
}

export default function Timeline({ events: activityEvents, onEventClick }: TimelineProps) {
    // Deduplicate task activities: Only keep the latest activity per task_id
    const latestTaskActivities = new Map();
    activityEvents.forEach(event => {
        const taskId = event.metadata?.task_id || event.subject_id;
        if (taskId) {
            const existing = latestTaskActivities.get(taskId);
            // Replace if this one is newer (higher ID or more recent)
            if (!existing || event.id > existing.id) {
                latestTaskActivities.set(taskId, event);
            }
        }
    });

    // Determine which events to actually render
    const eventsToRender = activityEvents.filter(event => {
        const taskId = event.metadata?.task_id || event.subject_id;
        if (!taskId) return true; // Not a task activity, keep it

        // For tasks, only keep it if it's the latest one we found
        const latest = latestTaskActivities.get(taskId);
        return latest && latest.id === event.id;
    });

    // Map filtered activities to FullCalendar events
    const formattedEvents = eventsToRender.map(event => {
        const isTaskCreated = event.type === 'task_created';
        const isTaskUpdated = event.type === 'task_updated';
        const isTaskCompleted = event.type === 'task_completed';
        const isTaskDeleted = event.type === 'task_deleted';

        // Hide non-task items from the calendar view
        const isTask = isTaskCreated || isTaskUpdated || isTaskCompleted || isTaskDeleted;
        if (!isTask) return { id: event.id, display: 'none' };

        // Deletion check: If the latest event is 'task_deleted', we won't render it at all
        if (isTaskDeleted) return { id: event.id, display: 'none' };

        // Process title - Remove "Created Task: " or "Updated Task: " prefixes (and variations with "a")
        let cleanTitle = event.title || '';
        cleanTitle = cleanTitle.replace(/^(Created|Updated|Deleted)\s+(a\s+)?Task:\s*/i, '');

        // Range calculation for Tasks (Bars)
        let endDate = event.end;
        if (event.end) {
            const date = new Date(event.end);
            date.setDate(date.getDate() + 1);
            endDate = date.toISOString();
        }

        // Determine priority and overdue status for coloring
        const priority = (event.metadata?.priority || 'medium').toLowerCase();
        const dueDate = event.metadata?.duedate || event.metadata?.due_date || event.metadata?.end_date;
        const now = new Date();
        now.setHours(0, 0, 0, 0);
        const isOverdue = dueDate && new Date(dueDate) < now;

        // Calculate period string for List View
        const startDate = new Date(event.start);
        const formatOptions: Intl.DateTimeFormatOptions = { month: 'short', day: 'numeric' };
        let period = startDate.toLocaleDateString('en-US', formatOptions);

        if (event.end) {
            const endObj = new Date(event.end);
            period += ` - ${endObj.toLocaleDateString('en-US', formatOptions)}`;
        }

        // Color mapping based on Priority + Overdue state
        let backgroundColor = 'var(--crm-primary-normal)'; // Default Medium (Purple)
        let borderColor = 'transparent';

        if (isOverdue) {
            period += ' (Expired)';
        }

        if (priority === 'urgent') {
            backgroundColor = isOverdue ? 'var(--crm-danger-600)' : 'var(--crm-danger-500)';
        } else if (priority === 'high') {
            backgroundColor = isOverdue ? 'var(--crm-warning-600)' : 'var(--crm-warning-400)';
        } else if (priority === 'medium') {
            backgroundColor = isOverdue ? 'var(--crm-primary-dark-hover)' : 'var(--crm-primary-normal)';
        } else if (priority === 'low') {
            backgroundColor = isOverdue ? 'var(--crm-grey-h2)' : 'var(--crm-grey-h4)';
        }

        const taskId = event.metadata?.task_id || event.subject_id;

        return {
            id: event.id,
            title: cleanTitle,
            start: event.start,
            end: endDate,
            allDay: true,
            backgroundColor: backgroundColor,
            borderColor: borderColor,
            classNames: ['timeline-bar-event', `priority-${priority}`, isOverdue ? 'is-overdue' : ''],
            extendedProps: {
                type: event.type,
                userName: event.user_name,
                isRange: true,
                priority: priority,
                isOverdue: isOverdue,
                period: period,
                task_id: taskId,
                full_task: event.full_task
            }
        };
    }).filter(e => e.display !== 'none');

    const handleEventClick = (info: any) => {
        const taskId = info.event.extendedProps.task_id;
        const taskData = info.event.extendedProps.full_task;
        if (taskId && onEventClick) {
            onEventClick(taskId, taskData);
        }
    };

    return (
        <div className="rounded-lg border border-gray-200 bg-white shadow-sm flex flex-col h-fit sticky top-[64px] z-10 transition-all duration-300">
            <style dangerouslySetInnerHTML={{
                __html: `
                .calendar-container .fc {
                    font-family: 'Instrument Sans', sans-serif;
                    --fc-border-color: var(--crm-stroke-light);
                    --fc-button-bg-color: var(--Base-White);
                    --fc-button-border-color: var(--crm-stroke-hard);
                    --fc-button-text-color: var(--crm-grey-h2);
                    --fc-button-hover-bg-color: var(--crm-grey-backdrop);
                    --fc-button-hover-border-color: var(--crm-stroke-hard);
                    --fc-button-active-bg-color: var(--crm-grey-muted-buttons);
                    --fc-button-active-border-color: var(--crm-stroke-hard);
                    --fc-today-bg-color: var(--crm-morning-light);
                    --fc-small-font-size: 10px;
                }

                /* Enhance Today highlight */
                .fc .fc-day-today {
                    background-color: var(--crm-status) !important;
                    position: relative;
                    border: 1px solid var(--crm-highlight) !important;
                    opacity: 0.9;
                }

                /* Branded Bar Events */
                .timeline-bar-event,
                .fc-daygrid-event.timeline-bar-event,
                .fc-daygrid-block-event.timeline-bar-event,
                .fc-popover .timeline-bar-event {
                    border-radius: 4px !important;
                    padding: 2px 6px !important;
                    font-size: 11px !important;
                    font-weight: 500 !important;
                    border: none !important;
                    margin: 1px 2px !important;
                    transition: transform 0.2s ease;
                    display: block !important;
                    min-height: 20px !important;
                }

                .timeline-bar-event:hover {
                    transform: scale(1.02);
                    filter: brightness(0.95);
                    cursor: pointer;
                }

                /* List View: Native dot and layout cleanup */
                /* 1. Paksa event di List View kembali menjadi baris tabel (table-row) yang membentang 100% */
                tr.fc-list-event.timeline-bar-event,
                .fc-list-view .timeline-bar-event {
                    display: table-row !important;
                    margin: 0 !important;
                }

                /* 2. Paksa isi di dalamnya kembali menjadi kolom tabel (table-cell) agar rapi dan tidak bertabrakan */
                tr.fc-list-event td,
                .fc-list-view .timeline-bar-event td {
                    display: table-cell !important;
                    vertical-align: middle !important;
                }

                .fc-list-event-graphic {
                    display: none !important;
                }

                .fc-list-table {
                    width: 100% !important;
                    table-layout: fixed !important;
                }

                .fc-list-event {
                    cursor: pointer !important;
                    transition: background-color 0.2s ease !important;
                }

                .fc-list-event:hover td {
                    background-color: var(--crm-hover-table-selection) !important;
                }

                .fc-list-event-title {
                    width: 100% !important;
                    padding: 10px 14px !important;
                    vertical-align: middle !important;
                    font-size: var(--text-sm) !important;
                    border-bottom: 1px solid var(--crm-stroke-light) !important;
                }
                .fc-list-event-time {
                    padding: 10px 14px !important;
                    vertical-align: middle !important;
                    font-weight: 600 !important;
                    color: var(--crm-grey-h3) !important;
                    font-size: var(--text-sm) !important;
                    white-space: nowrap !important;
                    border-bottom: 1px solid var(--crm-stroke-light) !important;
                }
                
                .fc-list-day-side-text {
                    font-weight: 500 !important;
                    color: var(--crm-grey-h4) !important;
                    font-size: var(--text-sm) !important;
                }
                .fc-list-day-text {
                    font-size: var(--text-sm) !important;
                    font-weight: 700 !important;
                    color: var(--crm-grey-h1) !important;
                }

                .calendar-container .fc .fc-toolbar-title {
                    font-size: var(--text-md);
                    font-weight: 600;
                    color: var(--crm-grey-h1);
                }

                .calendar-container .fc .fc-button {
                    padding: 4px 10px;
                    font-size: 10.67px;
                    font-weight: 500;
                    box-shadow: none !important;
                }

                .calendar-container .fc .fc-button-primary:not(:disabled).fc-button-active {
                    background-color: var(--crm-grey-muted-buttons);
                    color: var(--crm-grey-h1);
                    border-color: var(--crm-stroke-hard);
                }

                .calendar-container .fc .fc-col-header-cell {
                    padding: 8px 0;
                    font-size: 9px;
                    font-weight: 600;
                    color: var(--crm-grey-h4);
                    text-transform: uppercase;
                    background-color: var(--crm-grey-backdrop);
                    border-bottom: 1px solid var(--crm-stroke-light);
                }

                .calendar-container .fc .fc-daygrid-day-number {
                    font-size: 10.67px;
                    padding: 6px 8px;
                    color: var(--crm-grey-h3);
                    font-weight: 500;
                }

                .calendar-container .fc .fc-list-day-cushion {
                    background-color: var(--crm-grey-backdrop);
                    font-size: 10.67px;
                    font-weight: 600;
                }

                /* Popover / More Link Styling */
                .fc-popover {
                    position: absolute !important;
                    left: 0 !important;
                    right: 0 !important;
                    margin: 0 auto !important;
                    width: 85% !important; 
                    max-width: 600px !important;
                    
                    /* Styling Visual */
                    border-radius: 12px !important;
                    box-shadow: var(--shadow-lg) !important;
                    border: 1px solid var(--crm-stroke-hard) !important;
                    z-index: 1000 !important;
                    background: var(--Base-White) !important;
                }

                .fc-popover-header {
                    background: var(--crm-grey-backdrop) !important;
                    padding: 10px 14px !important;
                    font-weight: 700 !important;
                    font-size: 11px !important;
                    border-radius: 12px 12px 0 0 !important;
                    border-bottom: 1px solid var(--crm-stroke-hard) !important;
                    color: var(--crm-grey-h1) !important;
                }

                .fc-popover-body {
                    padding: 8px !important;
                    max-height: 400px !important;
                    overflow-y: auto !important;
                    background: var(--Base-White) !important;
                }

                /* Interactivity & Layout Fixes */
                .fc-daygrid-day-bottom,
                .fc-daygrid-more-link {
                    pointer-events: auto !important;
                    cursor: pointer !important;
                }

                .calendar-container .fc-view-harness {
                    overflow: visible !important;
                }
            `}} />
            <div className="border-b border-gray-200 px-6 py-4 flex items-center justify-between bg-[var(--crm-grey-backdrop)]">
                <h3 className="text-[12px] font-semibold text-[var(--crm-grey-h1)] font-sans">
                    Timeline Activity
                </h3>
            </div>

            <div className="p-4 flex-1 calendar-container">
                <FullCalendar
                    plugins={[dayGridPlugin, timeGridPlugin, listPlugin, interactionPlugin]}
                    initialView="dayGridMonth"
                    locale="en"
                    allDayText=""
                    headerToolbar={{
                        left: 'prev,next today',
                        center: 'title',
                        right: 'dayGridMonth,listWeek'
                    }}
                    buttonText={{
                        today: 'Today',
                        month: 'Month',
                        week: 'Week',
                        day: 'Day',
                        list: 'List'
                    }}
                    events={formattedEvents}
                    eventClick={handleEventClick}
                    height="auto"
                    contentHeight="auto"
                    handleWindowResize={true}
                    expandRows={true}
                    stickyHeaderDates={true}
                    eventDisplay="block"
                    eventContent={(arg) => {
                        const isList = arg.view.type.startsWith('list');
                        const isOverdue = arg.event.extendedProps.isOverdue;

                        if (isList) {
                            return (
                                <div className="flex items-center gap-2.5 py-1">
                                    <div
                                        className="h-2 w-2 rounded-full flex-shrink-0"
                                        style={{ backgroundColor: arg.event.backgroundColor }}
                                    />
                                    <div className="text-[var(--text-sm)] font-medium text-gray-900 truncate">
                                        {arg.event.title}
                                    </div>
                                </div>
                            );
                        }
                        return (
                            <div className="px-1.5 py-1 text-[var(--text-sm)] font-semibold text-white truncate h-full flex flex-col justify-center leading-tight overflow-hidden">
                                <div className="truncate flex items-center gap-1">
                                    <span className="truncate">{arg.event.title}</span>
                                    {isOverdue && (
                                        <span className="text-[8px] font-bold opacity-80 uppercase flex-shrink-0">(Expired)</span>
                                    )}
                                </div>
                                {arg.event.extendedProps.period && (
                                    <div className="text-[9px] opacity-90 font-medium truncate">
                                        {arg.event.extendedProps.period}
                                    </div>
                                )}
                            </div>
                        );
                    }}
                    dayMaxEvents={4}
                    moreLinkClick="popover"
                    moreLinkClassNames="text-[10px] font-bold text-crm-blue-normal hover:underline pt-1 px-1"
                    eventDidMount={(info) => {
                        // For list view, replace "all-day" with the period string
                        if (info.view.type.startsWith('list')) {
                            const timeCell = info.el.querySelector('.fc-list-event-time');
                            if (timeCell && info.event.extendedProps.period) {
                                timeCell.textContent = info.event.extendedProps.period;
                                if (info.event.extendedProps.isOverdue) {
                                    timeCell.classList.add('text-red-600', 'font-bold');
                                }
                            }
                        }
                    }}
                />
            </div>
        </div>
    );
}
