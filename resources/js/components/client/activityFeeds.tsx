import { Mail, Calendar, FileText } from "lucide-react";

interface FileAttachment {
  name: string;
  type: "doc" | "xlsx" | "pdf";
  color: string;
}

interface Activity {
  id: string;
  type: "email" | "task" | "appointment";
  actor: {
    name: string;
    avatar: string;
  };
  action: string;
  timestamp: string;
  details?: {
    name?: string;
    email?: string;
    description?: string;
    assignee?: {
      name: string;
      avatar: string;
    };
    files?: FileAttachment[];
    fileCount?: number;
    appointmentTime?: string;
  };
}

const SAMPLE_ACTIVITIES: Activity[] = [
  {
    id: "1",
    type: "email",
    actor: {
      name: "Raja Swarnakar",
      avatar: "https://api.dicebear.com/7.x/avataaars/svg?seed=Raja",
    },
    action: "sent an email",
    timestamp: "12 minutes ago",
    details: {
      name: "Nisha Giri Puri",
      email: "example@gmail.com",
      description:
        "Lorem ipsum dolor sit amet, consectetur adipiscing elit. Phasellus egestas nulla a ex hendrerit, sed pharetra augue lobortis. Pellentesque tincidunt nisl sit amet dictum ultrices. Vivamus lobortis quam et pulvinar dignissim.",
      files: [
        { name: "Report.doc", type: "doc", color: "#1570EF" },
        { name: "Report.xlsx", type: "xlsx", color: "#079455" },
      ],
      fileCount: 5,
    },
  },
  {
    id: "2",
    type: "task",
    actor: {
      name: "Raja Swarnakar",
      avatar: "https://api.dicebear.com/7.x/avataaars/svg?seed=Raja2",
    },
    action: "Created a task",
    timestamp: "2 hours ago",
    details: {
      name: "Task Title",
      description:
        "Lorem ipsum dolor sit amet, consectetur adipiscing elit. Phasellus egestas nulla a ex hendrerit, sed pharetra augue lobortis. Pellentesque tincidunt nisl sit amet dictum ultrices. Vivamus lobortis quam et pulvinar dignissim.",
      assignee: {
        name: "Assignee",
        avatar: "https://api.dicebear.com/7.x/avataaars/svg?seed=Assignee2",
      },
      files: [
        { name: "Report.doc", type: "doc", color: "#1570EF" },
        { name: "Report.xlsx", type: "xlsx", color: "#079455" },
      ],
      fileCount: 5,
    },
  },
  {
    id: "3",
    type: "appointment",
    actor: {
      name: "Raja Swarnakar",
      avatar: "https://api.dicebear.com/7.x/avataaars/svg?seed=Raja3",
    },
    action: "Scheduled a meeting",
    timestamp: "2 hours ago",
    details: {
      name: "Appointment Name",
      appointmentTime: "6:00pm - 8:45pm",
    },
  },
];

function ActivityItem({ activity }: { activity: Activity }) {
  return (
    <div className="flex gap-3 pb-6 border-b border-app-border last:border-b-0">
      {/* Checkbox */}
      <div className="flex-shrink-0">
        <input
          type="checkbox"
          checked={true}
          className="w-5 h-5 rounded accent-app-primary cursor-pointer"
          readOnly
        />
      </div>

      {/* Activity Icon */}
      <div className="flex-shrink-0">
        <div className="w-5 h-5 text-app-text-muted">
          {activity.type === "email" && (
            <Mail className="w-5 h-5" />
          )}
          {activity.type === "task" && (
            <FileText className="w-5 h-5" />
          )}
          {activity.type === "appointment" && (
            <Calendar className="w-5 h-5" />
          )}
        </div>
      </div>

      {/* Activity Content */}
      <div className="flex-1 min-w-0">
        {/* Actor and Action */}
        <div className="flex items-center gap-2 mb-3 flex-wrap">
          <img
            src={activity.actor.avatar}
            alt={activity.actor.name}
            className="w-6 h-6 rounded-full flex-shrink-0"
          />
          <span className="text-xs font-semibold text-app-text">
            {activity.actor.name}
          </span>
          <span className="text-xs text-app-text-secondary">
            {activity.action}
          </span>
          <span className="text-xs text-app-text-muted">
            {activity.timestamp}
          </span>
        </div>

        {/* Details */}
        {activity.details && (
          <div className="flex flex-col gap-3">
            {/* Title and Email */}
            {activity.details.name && (
              <div>
                <h4 className="text-sm font-medium text-app-text">
                  {activity.details.name}
                </h4>
                {activity.details.email && (
                  <p className="text-xs text-app-link">
                    {activity.details.email}
                  </p>
                )}
              </div>
            )}

            {/* Assignee */}
            {activity.details.assignee && (
              <div className="flex items-center gap-2">
                <img
                  src={activity.details.assignee.avatar}
                  alt={activity.details.assignee.name}
                  className="w-6 h-6 rounded-full flex-shrink-0"
                />
                <span className="text-xs font-medium text-app-text">
                  {activity.details.assignee.name}
                </span>
              </div>
            )}

            {/* Description */}
            {activity.details.description && (
              <p className="text-xs text-app-text leading-relaxed">
                {activity.details.description}
              </p>
            )}

            {/* Appointment Time */}
            {activity.details.appointmentTime && (
              <p className="text-xs text-app-text-secondary">
                {activity.details.appointmentTime}
              </p>
            )}

            {/* Files */}
            {activity.details.files && activity.details.files.length > 0 && (
              <div className="flex items-center gap-2 flex-wrap pt-2">
                {activity.details.files.map((file) => (
                  <div
                    key={file.name}
                    className="flex items-center gap-2 px-2 py-1 rounded-full border border-app-border text-xs bg-white"
                  >
                    <div
                      className="w-4 h-5 rounded-sm flex flex-col items-center justify-center text-white text-[7px] font-bold leading-none flex-shrink-0"
                      style={{ backgroundColor: file.color }}
                    >
                      <div>{file.type.toUpperCase().charAt(0)}</div>
                    </div>
                    <span className="text-app-text font-medium">
                      {file.name}
                    </span>
                  </div>
                ))}
                {activity.details.fileCount && activity.details.fileCount > activity.details.files.length && (
                  <div className="flex items-center gap-1 px-2 py-1">
                    <svg
                      className="w-2.5 h-2.5 text-app-border"
                      viewBox="0 0 10 10"
                      fill="none"
                    >
                      <path
                        d="M5.00016 2.08337V7.91671M2.0835 5.00004H7.91683"
                        stroke="currentColor"
                        strokeLinecap="round"
                        strokeLinejoin="round"
                      />
                    </svg>
                    <span className="text-app-text font-medium">
                      {activity.details.fileCount}
                    </span>
                  </div>
                )}
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
}

export default function ActivityFeed() {
  return (
    <div className="p-6 bg-app-bg">
      <div className="mb-6">
        <h2 className="text-base font-semibold text-app-text">Overview</h2>
      </div>
      <div className="space-y-0">
        {SAMPLE_ACTIVITIES.map((activity) => (
          <ActivityItem key={activity.id} activity={activity} />
        ))}
      </div>
    </div>
  );
}
